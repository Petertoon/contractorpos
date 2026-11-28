// Job files: PDFs (plans, blueprints, specs) and photos attached to a job, plus
// "Estimate with Claude": sends a PDF or photo to Claude, which reads it and returns a materials list.
// The estimate is saved on the job (next to the file it came from), and lines from it can be added to the job ticket.
//
// Server settings (Render > Environment):
//   ANTHROPIC_API_KEY   from console.anthropic.com > API keys (turns on "Estimate with Claude")
//   CLAUDE_MODEL        optional; defaults to claude-sonnet-5-5
const express = require('express');

const MAX_BYTES = 20 * 1024 * 1024; // per file
const TYPES = { 'application/pdf': 'pdf', 'image/jpeg': 'photo', 'image/png': 'photo', 'image/webp': 'photo' };
const DAILY_ESTIMATES = Number(process.env.CLAUDE_DAILY_LIMIT || 40); // Claude requests per business per day, to keep the API bill predictable
const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const API = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');

module.exports = function setupJobFiles(app, { pool, wrap, fail, text, notify, log, J }) {
  const isManager = (u) => ['admin', 'owner', 'manager'].includes(u.role);
  async function jobOf(req) {
    const r = await pool.query('SELECT id, job_number, name, description, job_address FROM jobs WHERE id=$1 AND business_id=$2',
      [req.params.id, req.user.business_id]);
    return r.rows[0] || fail(404, 'Job not found');
  }
  const FILE_COLS = `f.id, f.job_id, f.crew_id, f.kind, f.name, f.mime, f.size_bytes, f.estimate, f.source_file_id, f.created_at, f.caption, f.show_customer, f.sent_by_name, u.name AS created_by_name`;

  app.get('/api/jobs/:id/files', ...J, wrap(async (req, res) => {
    const job = await jobOf(req);
    const r = await pool.query(`SELECT ${FILE_COLS} FROM job_files f LEFT JOIN users u ON u.id = f.created_by
      WHERE f.job_id=$1 ORDER BY f.created_at DESC, f.id DESC`, [job.id]);
    res.json(r.rows);
  }));

  // Upload: the file itself is the request body (Content-Type tells what it is); its name comes in ?name=
  app.post('/api/jobs/:id/files', ...J, express.raw({ type: Object.keys(TYPES), limit: MAX_BYTES }), wrap(async (req, res) => {
    const job = await jobOf(req);
    const mime = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const kind = TYPES[mime] || fail(400, 'Only PDF files and photos (JPEG, PNG, WebP) can be attached');
    const body = req.body;
    if (!Buffer.isBuffer(body) || !body.length) fail(400, 'The file was empty');
    if (kind === 'pdf' && body.subarray(0, 5).toString() !== '%PDF-') fail(400, 'That file is not a PDF');
    const name = (text(req.query.name, 'File name', { required: false, max: 140 }) || (kind === 'pdf' ? 'Plans.pdf' : 'Photo.jpg'))
      .replace(/[\\/:*?"<>|\r\n]+/g, ' ');
    const n = await pool.query('SELECT count(*)::int AS n FROM job_files WHERE job_id=$1', [job.id]);
    if (n.rows[0].n >= 200) fail(400, 'This job already has 200 files');
    // Optional: the file belongs to one crew/sub (their bid, change order, invoice, lien waiver…).
    let crew = null;
    if (req.query.crew_id) {
      crew = (await pool.query('SELECT id, trade, name FROM job_crews WHERE id=$1 AND job_id=$2', [req.query.crew_id, job.id])).rows[0] || fail(404, 'Crew not found');
    }
    const r = await pool.query(
      `INSERT INTO job_files (job_id, business_id, kind, name, mime, data, size_bytes, created_by, crew_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [job.id, req.user.business_id, kind, name, mime, body, body.length, req.user.id, crew ? crew.id : null]);
    await log(pool, job.id, req.user, `Attached ${kind === 'pdf' ? 'PDF' : 'photo'}${crew ? ` for ${crew.trade}${crew.name ? ' (' + crew.name + ')' : ''}` : ''}: ${name}`);
    notify(req.user.business_id, { type: 'job', id: job.id });
    res.json({ id: r.rows[0].id, kind, name });
  }));

  // Opens the file in the browser (PDF viewer / image).
  app.get('/api/jobs/:id/files/:fid', ...J, wrap(async (req, res) => {
    const job = await jobOf(req);
    const r = await pool.query(`SELECT name, mime, data FROM job_files WHERE id=$1 AND job_id=$2 AND data IS NOT NULL`, [req.params.fid, job.id]);
    const f = r.rows[0] || fail(404, 'File not found');
    res.set({ 'Content-Type': f.mime, 'Cache-Control': 'private, max-age=86400',
      'Content-Disposition': `${req.query.download ? 'attachment' : 'inline'}; filename="${encodeURIComponent(f.name)}"` });
    res.send(f.data);
  }));

  app.delete('/api/jobs/:id/files/:fid', ...J, wrap(async (req, res) => {
    const job = await jobOf(req);
    const r = await pool.query('SELECT id, name, kind, created_by FROM job_files WHERE id=$1 AND job_id=$2', [req.params.fid, job.id]);
    const f = r.rows[0] || fail(404, 'File not found');
    if (!isManager(req.user) && f.created_by !== req.user.id) fail(403, 'Only an owner or manager can remove files someone else added');
    await pool.query('DELETE FROM job_files WHERE id=$1', [f.id]);
    await log(pool, job.id, req.user, `Removed ${f.kind === 'estimate' ? 'estimate' : 'file'}: ${f.name}`);
    notify(req.user.business_id, { type: 'job', id: job.id });
    res.json({ ok: true });
  }));

  // ---------- Estimate with Claude ----------
  const PROMPT = (job, notes, productNames) => `You are helping a contractor estimate materials for a job.
Job: #${job.job_number} ${job.name}${job.description ? ` — ${job.description}` : ''}${job.job_address ? ` (site: ${job.job_address})` : ''}
${notes ? `What the contractor wants estimated: ${notes}\n` : ''}
Read the attached plan, blueprint, drawing or photo. Work out the building materials needed, using the dimensions and notes shown.
Round quantities up to whole purchasable units (pieces, sheets, bags, boxes, rolls, linear feet, etc.) and include a normal waste factor, saying which in the notes.
If something can't be read or measured, make a reasonable assumption and list it under "assumptions"; list anything the contractor should confirm under "questions".
${productNames.length ? `The contractor's store carries these products. When a material matches one, use the product's exact name:\n${productNames.join('\n')}\n` : ''}
Reply with JSON only (no other text), in exactly this shape:
{"summary": "one or two sentences on what was estimated",
 "materials": [{"name": "2x4x8 SPF stud", "qty": 120, "unit": "pieces", "category": "Framing", "notes": "16 in. on center, 10% waste"}],
 "assumptions": ["..."],
 "questions": ["..."]}`;

  function parseEstimate(textOut) {
    const s = String(textOut || '');
    const start = s.indexOf('{'), end = s.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('Claude did not return a materials list. Try again, or add a note about what to estimate.');
    let j;
    try { j = JSON.parse(s.slice(start, end + 1)); } catch (e) { throw new Error('Claude\'s answer could not be read. Try again.'); }
    const str = (v, max) => String(v ?? '').trim().slice(0, max);
    const materials = (Array.isArray(j.materials) ? j.materials : []).slice(0, 200).map((m) => ({
      name: str(m && m.name, 120), qty: Math.max(0, Math.round(Number(m && m.qty) * 100) / 100) || 0,
      unit: str(m && m.unit, 30), category: str(m && m.category, 40), notes: str(m && m.notes, 300),
    })).filter((m) => m.name);
    return { summary: str(j.summary, 1000), materials,
      assumptions: (Array.isArray(j.assumptions) ? j.assumptions : []).slice(0, 30).map((x) => str(x, 300)).filter(Boolean),
      questions: (Array.isArray(j.questions) ? j.questions : []).slice(0, 30).map((x) => str(x, 300)).filter(Boolean) };
  }

  // One call to the Claude Messages API. Every call is logged in claude_requests (usage per business).
  async function callClaude(req, jobId, kind, messages, maxTokens) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 240000);
    const logUse = (ok, usage) => pool.query(
      'INSERT INTO claude_requests (business_id, job_id, user_id, kind, input_tokens, output_tokens, ok) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [req.user.business_id, jobId, req.user.id, kind, usage ? usage.input_tokens : null, usage ? usage.output_tokens : null, ok]).catch(() => {});
    let r;
    try {
      r = await fetch(`${API}/v1/messages`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages }),
      });
    } catch (e) {
      await logUse(false);
      throw new Error(e.name === 'AbortError' ? 'Claude took too long to answer. Try a smaller file or fewer pages.' : 'Could not reach Claude. Try again in a minute.');
    } finally { clearTimeout(timer); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      await logUse(false);
      const msg = (data.error && data.error.message) || `error ${r.status}`;
      if (r.status === 401) throw new Error('The Claude API key is not valid. Check ANTHROPIC_API_KEY in Render.');
      if (r.status === 429 || r.status === 529) throw new Error('Claude is busy right now. Try again in a minute.');
      throw new Error('Claude could not read this file: ' + msg);
    }
    await logUse(true, data.usage);
    return { text: (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n'), usage: data.usage || null, model: data.model || MODEL };
  }
  const fileBlock = (file) => (file.kind === 'pdf'
    ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: file.data.toString('base64') } }
    : { type: 'image', source: { type: 'base64', media_type: file.mime, data: file.data.toString('base64') } });

  // Claude must be set up on the server AND switched on for this business; and each business has a daily limit.
  async function claudeReady(req) {
    if (!process.env.ANTHROPIC_API_KEY) fail(400, 'Claude is not set up yet. The platform administrator needs to add ANTHROPIC_API_KEY in Render → Environment.');
    const b = await pool.query('SELECT ai_enabled FROM businesses WHERE id=$1', [req.user.business_id]);
    if (!b.rows[0] || !b.rows[0].ai_enabled) fail(403, 'Claude is not turned on for this business. Ask the platform administrator to turn it on.');
    const used = await pool.query(
      `SELECT count(*)::int AS n FROM claude_requests WHERE business_id=$1 AND ok AND created_at > now() - interval '1 day'`, [req.user.business_id]);
    if (used.rows[0].n >= DAILY_ESTIMATES) fail(429, `This business has used its ${DAILY_ESTIMATES} Claude requests for today. Try again tomorrow.`);
  }
  async function sourceFile(req, job) {
    const r = await pool.query(`SELECT id, kind, name, mime, data FROM job_files WHERE id=$1 AND job_id=$2`, [req.params.fid, job.id]);
    const file = r.rows[0] || fail(404, 'File not found');
    if (!['pdf', 'photo'].includes(file.kind)) fail(400, 'Choose a PDF or a photo');
    if (file.kind === 'photo' && file.data.length > 3.7 * 1024 * 1024) fail(400, 'That photo is too large for Claude (about 3.7 MB max). Retake it or attach it again.');
    return file;
  }

  async function askClaude(req, file, job, notes, productNames) {
    const r = await callClaude(req, job.id, 'estimate',
      [{ role: 'user', content: [fileBlock(file), { type: 'text', text: PROMPT(job, notes, productNames) }] }], 16000);
    return { ...parseEstimate(r.text), usage: r.usage, model: r.model };
  }

  app.post('/api/jobs/:id/files/:fid/estimate', ...J, wrap(async (req, res) => {
    await claudeReady(req);
    const job = await jobOf(req);
    const file = await sourceFile(req, job);
    const notes = text(req.body.notes, 'Notes', { required: false, max: 1000 });
    const prods = await pool.query(`SELECT name FROM products WHERE business_id=$1 AND active AND NOT is_rental ORDER BY name LIMIT 400`, [req.user.business_id]);
    let est;
    try { est = await askClaude(req, file, job, notes, prods.rows.map((p) => p.name)); } catch (e) { fail(502, e.message); }
    if (!est.materials.length) fail(502, 'Claude did not find any materials in this file. Add a note about what to estimate and try again.');
    est.notes = notes || null;
    est.source_name = file.name;
    const name = `Materials estimate — ${file.name}`.slice(0, 140);
    const ins = await pool.query(
      `INSERT INTO job_files (job_id, business_id, kind, name, mime, size_bytes, estimate, source_file_id, created_by)
       VALUES ($1,$2,'estimate',$3,'application/json',0,$4,$5,$6) RETURNING id`,
      [job.id, req.user.business_id, name, JSON.stringify(est), file.id, req.user.id]);
    await log(pool, job.id, req.user, `Claude estimated materials from ${file.name}: ${est.materials.length} line(s)`);
    notify(req.user.business_id, { type: 'job', id: job.id });
    res.json({ id: ins.rows[0].id, name, estimate: est });
  }));

  // ---------- Ask Claude anything about a plan or photo (with follow-up questions) ----------
  const ASK_INTRO = (job) => `You are helping a contractor with a job.
Job: #${job.job_number} ${job.name}${job.description ? ` — ${job.description}` : ''}${job.job_address ? ` (site: ${job.job_address})` : ''}
The attached file is a plan, blueprint, drawing, spec sheet or job-site photo for this job.
Answer the contractor's request below. Be practical and specific: give measurements, counts and quantities, and show how you got them.
Say plainly when something can't be read or you had to assume it. Keep it easy to read on a phone: short headings, short bullet lists, no long paragraphs.

Contractor's request: `;
  app.post('/api/jobs/:id/files/:fid/ask', ...J, wrap(async (req, res) => {
    await claudeReady(req);
    const job = await jobOf(req);
    const file = await sourceFile(req, job);
    const question = text(req.body.question, 'Question', { max: 2000 });
    // A follow-up continues an earlier conversation about the same file.
    let rec = null, thread = [];
    if (req.body.answer_id) {
      const r = await pool.query(`SELECT id, estimate FROM job_files WHERE id=$1 AND job_id=$2 AND kind='answer' AND source_file_id=$3`,
        [req.body.answer_id, job.id, file.id]);
      rec = r.rows[0] || fail(404, 'That conversation was not found');
      thread = (rec.estimate && rec.estimate.thread) || [];
      if (thread.length >= 20) fail(400, 'This conversation is long. Start a new question so Claude stays quick.');
    }
    const messages = [];
    thread.forEach((t, i) => {
      messages.push({ role: 'user', content: i === 0 ? [fileBlock(file), { type: 'text', text: ASK_INTRO(job) + t.q }] : t.q });
      messages.push({ role: 'assistant', content: t.a });
    });
    messages.push({ role: 'user', content: thread.length ? question : [fileBlock(file), { type: 'text', text: ASK_INTRO(job) + question }] });
    let out;
    try { out = await callClaude(req, job.id, 'ask', messages, 8000); } catch (e) { fail(502, e.message); }
    const answer = out.text.trim() || 'Claude did not return an answer. Try asking a different way.';
    thread.push({ q: question, a: answer, at: new Date().toISOString(), by: req.user.name, model: out.model });
    const data = { source_name: file.name, thread };
    let id;
    if (rec) {
      await pool.query('UPDATE job_files SET estimate=$1 WHERE id=$2', [JSON.stringify(data), rec.id]);
      id = rec.id;
    } else {
      const name = `Claude: ${question.replace(/\s+/g, ' ').slice(0, 80)}${question.length > 80 ? '…' : ''}`;
      const ins = await pool.query(
        `INSERT INTO job_files (job_id, business_id, kind, name, mime, size_bytes, estimate, source_file_id, created_by)
         VALUES ($1,$2,'answer',$3,'application/json',0,$4,$5,$6) RETURNING id`,
        [job.id, req.user.business_id, name, JSON.stringify(data), file.id, req.user.id]);
      id = ins.rows[0].id;
    }
    await log(pool, job.id, req.user, `Asked Claude about ${file.name}: ${question.slice(0, 120)}${question.length > 120 ? '…' : ''}`);
    notify(req.user.business_id, { type: 'job', id: job.id });
    res.json({ id, source_file_id: file.id, ...data });
  }));

  return { callClaude, claudeReady }; // also used to read receipts (jobcosts.js)
};

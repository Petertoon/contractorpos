// v1.34 🌐 Translate — turns notes and descriptions into English, Spanish, German or Plautdietsch with the ✨ Claude add-on.
// Used by the crew link (/c), My work (/w, ShopFloorPOS), the voice page (/v answers, ContractorPOS) and the job ticket.
// The same file is used in ContractorPOS and ShopFloorPOS. Translations are kept in `translations`
// so the same note is only paid for once. Job text in the database is never changed.
const crypto = require('crypto');

const API = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
const MODEL = process.env.CLAUDE_TRANSLATE_MODEL || process.env.CLAUDE_VOICE_MODEL || 'claude-haiku-5-5';
const NAMES = { en: 'English', es: 'Spanish (as spoken in Texas and Mexico)', de: 'German', pdt: 'Plautdietsch (Mennonite Low German, common Mennonite spelling)' };
const PER_DAY = 1500; // per business (a whole board in a new language is ~100)

module.exports = function setupTranslate(app, deps) {
  const { pool, wrap, fail, requireLogin, requireBusiness } = deps;
  const canTranslate = async (businessId) => !!process.env.ANTHROPIC_API_KEY
    && !!((await pool.query('SELECT ai_enabled FROM businesses WHERE id=$1', [businessId])).rows[0] || {}).ai_enabled;

  // text → language. Throws if Claude can't be reached; callers decide what to show.
  async function translate(businessId, text, to, kind = 'translate') {
    text = String(text || '').trim().slice(0, 4000);
    if (!text || !NAMES[to]) return text;
    const key = crypto.createHash('sha256').update(to + '\n' + text).digest('hex');
    const hit = (await pool.query('SELECT out_text FROM translations WHERE key=$1', [key])).rows[0];
    if (hit) return hit.out_text;
    const n = (await pool.query(`SELECT count(*)::int AS n FROM claude_requests WHERE business_id=$1 AND kind IN ('translate','voice-reply') AND created_at > now() - interval '1 day'`, [businessId])).rows[0].n;
    if (n >= PER_DAY) fail(429, 'The daily limit for translations has been reached.');
    const prompt = `Translate the text below into ${NAMES[to]} for a construction crew. Keep it short and plain, like a foreman would say it.
Keep people's names, company names, job numbers, addresses, phone numbers, money amounts and measurements exactly as they are.
If it is already in ${NAMES[to].split(' (')[0]}, return it unchanged. Answer with ONLY the translation, no notes or quotes.

${text}`;
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 20000);
    let r, data;
    try {
      r = await fetch(`${API}/v1/messages`, { method: 'POST', signal: ctl.signal,
        headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }) });
      data = await r.json().catch(() => ({}));
    } finally { clearTimeout(timer); }
    await pool.query('INSERT INTO claude_requests (business_id, kind, input_tokens, output_tokens, ok) VALUES ($1,$2,$3,$4,$5)',
      [businessId, kind, data && data.usage ? data.usage.input_tokens : null, data && data.usage ? data.usage.output_tokens : null, !!(r && r.ok)]).catch(() => {});
    if (!r || !r.ok) throw new Error('claude');
    const out = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
    if (!out) throw new Error('claude');
    await pool.query('INSERT INTO translations (key, lang, out_text) VALUES ($1,$2,$3) ON CONFLICT (key) DO NOTHING', [key, to, out]);
    return out;
  }

  async function route(businessId, body) {
    const to = String(body.to || '');
    if (!NAMES[to]) fail(400, 'Pick a language');
    if (!(await canTranslate(businessId))) fail(403, 'Translating needs the ✨ Claude add-on. Ask the office to turn it on.');
    try { return { text: await translate(businessId, body.text, to) }; } catch (e) { if (e.status) throw e; fail(502, "Couldn't translate right now. Try again in a minute."); }
  }
  // Phone pages only send text that is on that person's own page (stops a link being used as a free translator).
  // Crew link (/c, both programs): the job name and description, the crew's part and notes, and the Claude Q&A notes.
  async function crewSheet(t) {
    if (!/^[0-9a-f]{32}$/.test(String(t || ''))) fail(404, 'Not found');
    const c = (await pool.query(`SELECT c.id, c.job_id, c.note, c.packet_note, c.packet_files, j.business_id, j.name, j.description FROM job_crews c JOIN jobs j ON j.id=c.job_id WHERE c.packet_token=$1`, [t])).rows[0] || fail(404, 'Not found');
    const qa = (await pool.query(`SELECT estimate FROM job_files WHERE job_id=$1 AND kind='answer' AND id = ANY($2)`, [c.job_id, c.packet_files || []])).rows;
    return { business_id: c.business_id, texts: [c.name, c.description, c.note, c.packet_note].concat(qa.flatMap((f) => ((f.estimate && f.estimate.thread) || []).flatMap((x) => [x.q, x.a]))) };
  }
  // My work (/w, ShopFloorPOS): the order names, descriptions and assignment notes on that person's list.
  async function workSheet(t) {
    if (!/^[0-9a-f]{32}$/.test(String(t || ''))) fail(404, 'Not found');
    const e = (await pool.query('SELECT id, business_id, active, link_on FROM employees WHERE token=$1', [t])).rows[0];
    if (!e || !e.active || !e.link_on) fail(404, 'This link has been turned off. Ask the office for a new one.');
    const rows = (await pool.query('SELECT j.name, j.description, a.note FROM job_assignments a JOIN jobs j ON j.id=a.job_id WHERE a.employee_id=$1', [e.id])).rows;
    return { business_id: e.business_id, texts: rows.flatMap((r) => [r.name, r.description, r.note]) };
  }
  // Crew calendar (/s, both programs): job names, labels and notes on that crew's schedule.
  async function schedSheet(t) {
    if (!/^[0-9a-f]{32}$/.test(String(t || ''))) fail(404, 'Not found');
    const c = (await pool.query('SELECT id, business_id, link_on, active FROM sched_crews WHERE link_token=$1', [t])).rows[0];
    if (!c || !c.link_on || !c.active) fail(404, 'This schedule link is turned off. Ask the office for a new one.');
    const rows = (await pool.query(`SELECT e.label, e.note, j.name FROM sched_entries e LEFT JOIN jobs j ON j.id=e.job_id
      WHERE e.business_id=$1 AND (e.crew_id=$2 OR e.crew_id IS NULL) AND e.shared AND e.day > now() - interval '5 days'`, [c.business_id, c.id])).rows;
    return { business_id: c.business_id, texts: rows.flatMap((r) => [r.label, r.note, r.name]) };
  }
  const onSheet = (sheet, text) => { text = String(text || '').trim(); return !!text && text.split(' — ').every((x) => sheet.texts.some((s) => s && String(s).trim() === x.trim())); };
  // Many texts at once. Each one not allowed (allowed() false) or not translatable comes back null = keep as typed.
  async function batch(businessId, list, to, max, allowed) {
    const texts = list.slice(0, max).map((x) => String(x || ''));
    to = String(to || '');
    if (!NAMES[to]) fail(400, 'Pick a language');
    if (!(await canTranslate(businessId))) fail(403, 'Translating needs the ✨ Claude add-on. Ask the office to turn it on.');
    const out = [];
    for (let i = 0; i < texts.length; i += 6) { // a few at a time
      out.push(...await Promise.all(texts.slice(i, i + 6).map(async (x) => {
        if (!x.trim() || !allowed(x)) return null;
        try { return await translate(businessId, x, to); } catch (e) { return null; }
      })));
    }
    return { texts: out };
  }
  // v1.34.1: the 🌐 English / Español button on the phone pages translates the whole page at once: { texts: [...], to }.
  // One text at a time ({ text, to }) still works. Up to 60 texts; each one is saved, so a page costs nothing the second time.
  function phoneRoutes(path, sheetOf) {
    app.get(`/api/public/${path}/:token/translate`, wrap(async (req, res) => { res.json({ on: await canTranslate((await sheetOf(req.params.token)).business_id) }); }));
    app.post(`/api/public/${path}/:token/translate`, wrap(async (req, res) => {
      const sheet = await sheetOf(req.params.token);
      if (Array.isArray(req.body.texts)) return res.json(await batch(sheet.business_id, req.body.texts, req.body.to, 60, (x) => onSheet(sheet, x)));
      if (!onSheet(sheet, req.body.text)) fail(400, 'Only text from this page can be translated here.');
      res.json(await route(sheet.business_id, req.body));
    }));
  }
  phoneRoutes('crew', crewSheet);
  phoneRoutes('schedule', schedSheet);
  if (deps.work) phoneRoutes('work', workSheet); // ShopFloorPOS passes { work: true }
  // Job board / ticket (logged in).
  // The 🌐 button on the job board sends the whole board's job text at once ({ texts: [...], to }, up to 150).
  app.get('/api/translate', requireLogin, requireBusiness, wrap(async (req, res) => { res.json({ on: await canTranslate(req.user.business_id) }); }));
  app.post('/api/translate', requireLogin, requireBusiness, wrap(async (req, res) => {
    if (Array.isArray(req.body.texts)) return res.json(await batch(req.user.business_id, req.body.texts, req.body.to, 150, () => true));
    res.json(await route(req.user.business_id, req.body));
  }));

  return { translate, canTranslate, LANG_NAMES: NAMES };
};

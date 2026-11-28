// Job costs (v1.27): receipts for money spent on a job (supply house, Home Depot, fuel, rentals…).
// Snap the receipt with a phone (logged in at /snap or on the job ticket, or a crew lead from their crew link
// when the office switches "can add receipts" on for that crew). The photo is kept with the amount.
// With the Claude add-on on, Claude reads the store, date and total from the photo; typing always works too.
// The ticket shows the costs and (owners/managers) the job price minus costs = profit.

const CATS = { materials: 'Materials', fuel: 'Fuel', rental: 'Equipment rental', tools: 'Tools', fees: 'Permits / fees', other: 'Other' };
const MAX_PHOTO = 3.5 * 1024 * 1024;
const CREW_DAILY = 30; // receipts per crew link per day (keeps a leaked link from filling the database)

const READ_PROMPT = `This is a photo of a store receipt for a contractor's job. Read it and answer with ONLY a JSON object, no other text:
{"vendor": "store name", "date": "YYYY-MM-DD or empty", "total": 123.45, "tax": 9.87, "category": "materials|fuel|rental|tools|fees|other", "summary": "a few words on what was bought"}
Use the final amount paid (grand total, after tax and discounts) for "total". Use 0 for amounts you cannot read.
If the photo is not a receipt or can't be read, answer {"vendor": "", "date": "", "total": 0, "tax": 0, "category": "other", "summary": "not readable"}.`;

module.exports = function setupJobCosts(app, deps) {
  const { pool, wrap, fail, text, notify, J, claude } = deps;
  const isManager = (u) => ['admin', 'owner', 'manager'].includes(u.role);
  const usd = (c) => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const histLog = (jobId, userId, name, action) => pool.query(
    'INSERT INTO job_history (job_id, user_id, user_name, action) VALUES ($1,$2,$3,$4)', [jobId, userId, name, action]);

  // A photo arrives as a data URL (the phone shrinks it to a JPEG first). Checks it really is an image.
  function photoOf(v, required) {
    if (!v) { if (required) fail(400, 'Take a picture of the receipt'); return null; }
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(v));
    if (!m) fail(400, 'The receipt picture must be a photo (JPEG, PNG or WebP)');
    const buf = Buffer.from(m[2], 'base64');
    if (!buf.length) fail(400, 'The receipt picture was empty');
    if (buf.length > MAX_PHOTO) fail(400, 'That picture is too large. Take it again a little farther away.');
    const ok = (m[1] === 'image/jpeg' && buf[0] === 0xff && buf[1] === 0xd8)
      || (m[1] === 'image/png' && buf.subarray(0, 4).toString('hex') === '89504e47')
      || (m[1] === 'image/webp' && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP');
    if (!ok) fail(400, 'That file is not a photo');
    return { mime: m[1], data: buf };
  }
  function fields(b) {
    const amount = Math.round(Number(b.amount_cents));
    if (!Number.isFinite(amount) || amount <= 0) fail(400, 'Type the receipt total');
    if (amount > 10000000) fail(400, 'That total is over $100,000. Check the amount.');
    let spent = String(b.spent_on || '').slice(0, 10);
    if (spent && (!/^\d{4}-\d{2}-\d{2}$/.test(spent) || isNaN(Date.parse(spent)))) fail(400, 'The receipt date is not a date');
    if (!spent) spent = null;
    return {
      vendor: text(b.vendor, 'Store', { required: false, max: 80 }) || null,
      amount, spent_on: spent,
      category: CATS[b.category] ? b.category : 'materials',
      note: text(b.note, 'Note', { required: false, max: 300 }) || null,
    };
  }
  async function jobOf(req, id) {
    const r = await pool.query('SELECT id, job_number, name FROM jobs WHERE id=$1 AND business_id=$2', [id, req.user.business_id]);
    return r.rows[0] || fail(404, 'Job not found');
  }
  const COST_COLS = `k.id, k.job_id, k.vendor, k.amount_cents, to_char(k.spent_on,'YYYY-MM-DD') AS spent_on, k.category, k.note,
    k.photo_mime IS NOT NULL AS has_photo, k.read_by_claude, k.added_by_name, k.created_by, k.crew_id, k.created_at`;
  async function costList(jobId) {
    const r = await pool.query(`SELECT ${COST_COLS} FROM job_costs k WHERE k.job_id=$1 ORDER BY COALESCE(k.spent_on, k.created_at::date) DESC, k.id DESC`, [jobId]);
    return r.rows;
  }
  const label = (f) => `${f.vendor || 'Receipt'} ${usd(f.amount)} (${CATS[f.category]})`;

  // ---------- Claude reads the receipt ----------
  async function readReceipt(fakeReq, photo) {
    await claude.claudeReady(fakeReq);
    let out;
    try {
      out = await claude.callClaude(fakeReq, null, 'receipt',
        [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: photo.mime, data: photo.data.toString('base64') } }, { type: 'text', text: READ_PROMPT }] }], 600);
    } catch (e) { fail(502, e.message); }
    const m = /\{[\s\S]*\}/.exec(out.text || '');
    let j = {};
    try { j = m ? JSON.parse(m[0]) : {}; } catch (e) { j = {}; }
    const money = (v) => { const n = Math.round(Number(v) * 100); return Number.isFinite(n) && n > 0 && n <= 10000000 ? n : 0; };
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(j.date || '')) && !isNaN(Date.parse(j.date)) ? j.date : '';
    const res = { vendor: String(j.vendor || '').slice(0, 80), spent_on: date, amount_cents: money(j.total), tax_cents: money(j.tax),
      category: CATS[j.category] ? j.category : 'materials', summary: String(j.summary || '').slice(0, 200) };
    if (!res.amount_cents && !res.vendor) fail(422, "Claude couldn't read this receipt. Type the total, or retake the picture flat and in good light.");
    return res;
  }
  app.post('/api/receipts/read', ...J, wrap(async (req, res) => {
    res.json(await readReceipt(req, photoOf(req.body.photo, true)));
  }));

  // ---------- office (logged in) ----------
  app.get('/api/jobs/:id/costs', ...J, wrap(async (req, res) => {
    const job = await jobOf(req, req.params.id);
    res.json(await costList(job.id));
  }));
  app.post('/api/jobs/:id/costs', ...J, wrap(async (req, res) => {
    const job = await jobOf(req, req.params.id);
    const f = fields(req.body);
    const photo = photoOf(req.body.photo, false);
    const n = await pool.query('SELECT count(*)::int AS n FROM job_costs WHERE job_id=$1', [job.id]);
    if (n.rows[0].n >= 500) fail(400, 'This job already has 500 receipts');
    const r = await pool.query(`INSERT INTO job_costs (business_id, job_id, vendor, amount_cents, spent_on, category, note, photo_mime, photo, photo_size, read_by_claude, created_by, added_by_name)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [req.user.business_id, job.id, f.vendor, f.amount, f.spent_on, f.category, f.note, photo ? photo.mime : null, photo ? photo.data : null,
        photo ? photo.data.length : 0, !!req.body.read_by_claude, req.user.id, req.user.name]);
    await histLog(job.id, req.user.id, req.user.name, `Receipt added: ${label(f)}`);
    notify(req.user.business_id, { type: 'job', id: job.id });
    res.json({ id: r.rows[0].id, job_number: job.job_number, job_name: job.name });
  }));
  async function costOf(req) {
    const r = await pool.query(`SELECT ${COST_COLS} FROM job_costs k WHERE k.id=$1 AND k.job_id=$2 AND k.business_id=$3`, [req.params.cid, req.params.id, req.user.business_id]);
    return r.rows[0] || fail(404, 'Receipt not found');
  }
  const mayChange = (req, k) => { if (!isManager(req.user) && k.created_by !== req.user.id) fail(403, 'Only an owner or manager can change a receipt someone else added'); };
  app.put('/api/jobs/:id/costs/:cid', ...J, wrap(async (req, res) => {
    const k = await costOf(req); mayChange(req, k);
    const f = fields(req.body);
    await pool.query('UPDATE job_costs SET vendor=$1, amount_cents=$2, spent_on=$3, category=$4, note=$5 WHERE id=$6', [f.vendor, f.amount, f.spent_on, f.category, f.note, k.id]);
    if (f.amount !== k.amount_cents) await histLog(k.job_id, req.user.id, req.user.name, `Receipt changed: ${k.vendor || 'Receipt'} ${usd(k.amount_cents)} → ${usd(f.amount)}`);
    notify(req.user.business_id, { type: 'job', id: k.job_id });
    res.json({ ok: true });
  }));
  app.delete('/api/jobs/:id/costs/:cid', ...J, wrap(async (req, res) => {
    const k = await costOf(req); mayChange(req, k);
    await pool.query('DELETE FROM job_costs WHERE id=$1', [k.id]);
    await histLog(k.job_id, req.user.id, req.user.name, `Receipt deleted: ${k.vendor || 'Receipt'} ${usd(k.amount_cents)}`);
    notify(req.user.business_id, { type: 'job', id: k.job_id });
    res.json({ ok: true });
  }));
  app.get('/api/jobs/:id/costs/:cid/photo', ...J, wrap(async (req, res) => {
    const r = await pool.query('SELECT photo_mime, photo FROM job_costs WHERE id=$1 AND job_id=$2 AND business_id=$3 AND photo IS NOT NULL',
      [req.params.cid, req.params.id, req.user.business_id]);
    const p = r.rows[0] || fail(404, 'No picture for this receipt');
    res.set({ 'Content-Type': p.photo_mime, 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.send(p.photo);
  }));
  // Jobs to pick from on the phone page: open jobs, most recently worked on first.
  app.get('/api/receipts/jobs', ...J, wrap(async (req, res) => {
    const q = String(req.query.q || '').trim().slice(0, 60);
    const args = [req.user.business_id];
    let where = ' AND j.closed_at IS NULL';
    if (q) { args.push(`%${q.replace(/[%_\\]/g, (m) => '\\' + m)}%`); where = ` AND (j.name ILIKE $2 OR j.customer_name ILIKE $2 OR j.job_address ILIKE $2 OR j.job_number::text ILIKE $2)`; }
    const r = await pool.query(`SELECT j.id, j.job_number, j.name, j.customer_name, j.job_address, j.closed_at, k.name AS column_name, k.color AS column_color
        FROM jobs j LEFT JOIN job_columns k ON k.id = j.column_id WHERE j.business_id=$1${where} ORDER BY j.updated_at DESC LIMIT 40`, args);
    res.json(r.rows);
  }));

  // ---------- crew link (/c#token), only when the office switched receipts on for that crew ----------
  async function crewOf(t) {
    if (!/^[0-9a-f]{32}$/.test(String(t || ''))) fail(404, 'Not found');
    const c = (await pool.query(`SELECT c.id, c.job_id, c.trade, c.name, c.receipts_on, j.business_id, j.closed_at, b.ai_enabled
        FROM job_crews c JOIN jobs j ON j.id = c.job_id JOIN businesses b ON b.id = j.business_id WHERE c.packet_token=$1`, [t])).rows[0] || fail(404, 'Not found');
    if (!c.receipts_on) fail(403, 'Adding receipts is turned off for this link. Ask the office.');
    if (c.closed_at) fail(400, 'This job is closed. Give the receipt to the office.');
    return c;
  }
  const crewName = (c) => `${c.trade}${c.name ? ' (' + c.name + ')' : ''}`;
  const crewReq = (c) => ({ user: { business_id: c.business_id, id: null } });
  app.post('/api/public/crew/:token/receipts/read', wrap(async (req, res) => {
    const c = await crewOf(req.params.token);
    res.json(await readReceipt(crewReq(c), photoOf(req.body.photo, true)));
  }));
  app.post('/api/public/crew/:token/receipts', wrap(async (req, res) => {
    const c = await crewOf(req.params.token);
    const f = fields(req.body);
    const photo = photoOf(req.body.photo, true);
    const n = await pool.query(`SELECT count(*)::int AS n FROM job_costs WHERE crew_id=$1 AND created_at > now() - interval '1 day'`, [c.id]);
    if (n.rows[0].n >= CREW_DAILY) fail(429, 'That is a lot of receipts for one day. Give the rest to the office.');
    await pool.query(`INSERT INTO job_costs (business_id, job_id, vendor, amount_cents, spent_on, category, note, photo_mime, photo, photo_size, read_by_claude, crew_id, added_by_name)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [c.business_id, c.job_id, f.vendor, f.amount, f.spent_on, f.category, f.note, photo.mime, photo.data, photo.data.length, !!req.body.read_by_claude, c.id, crewName(c)]);
    await histLog(c.job_id, null, crewName(c) + ' (crew link)', `Receipt added: ${label(f)}`);
    notify(c.business_id, { type: 'job', id: c.job_id });
    res.json({ ok: true });
  }));

  return { CATS, costList, crewReceipts: async (crewId) => (await pool.query(
    `SELECT vendor, amount_cents, to_char(spent_on,'YYYY-MM-DD') AS spent_on, category, created_at FROM job_costs WHERE crew_id=$1 ORDER BY id DESC LIMIT 50`, [crewId])).rows };
};

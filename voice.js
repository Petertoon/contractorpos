// Voice orders (add-on, v1.30): crew leads and the office call in jobs and move them by voice.
//
//   Voice links  — owners/managers make one per person (Board → 🎤 Voice). The link opens /v#token: a big 🎤 button
//                  (Android, any phone, laptop). iPhones can also use a Siri Shortcut that posts what was said to
//                  POST /api/public/voice/:token?format=text and speaks the answer back (hands-free while driving).
//   New job      — "New job for Tom Miller, rebuild the back deck, about 4800" → a job in the first phase, shown in
//                  the board's "📥 Called in" column (jobs.called_in) until someone checks it and clicks ✔ Put on the board.
//                  The customer is matched from the customer list; if not found it's flagged "New customer — check".
//   Move         — "Move 1024 to framing" / "Move the Miller deck next": the card really moves (same rules as the board,
//                  but never back and never into the closing column), and stays highlighted (jobs.voice_move) until
//                  someone confirms it — on the board, or on the caller's own voice page — or sends it back.
//   Where        — "Where's 1024?" says which phase it's in.
//   Read         — "Read me 1024" reads the ticket out loud (name, customer, phase, price, description, latest notes).
//   Note         — "Add a note to 1024: he wants cedar" puts a 📝 note in the ticket's history.
//   Fix details  — "Price on 1024 is 5200", "phone for 1024 is …", "address for 1024 is …", "customer for 1024 is …":
//                  only while the job is still in 📥 Called in (not checked yet); after that it becomes a note for the office.
//   "That job", "it", "the last one" = the last job this voice link talked about (voice_links.last_job_id).
//   Understanding: with the ✨ Claude add-on on, Claude reads what was said (any wording); otherwise simple patterns.

const crypto = require('crypto');
const API = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
const MODEL = process.env.CLAUDE_VOICE_MODEL || 'claude-haiku-5-5';
const LANGS = ['en', 'es', 'de', 'pdt'];
const PER_MINUTE = 12;            // per voice link
const PER_DAY = Number(process.env.VOICE_DAILY_LIMIT || 300); // per business

module.exports = function setupVoice(app, deps) {
  const { pool, wrap, fail, text, notify, log, J, feats, loadJob, columns, moveJobTo, translateApi } = deps;
  const JV = [...J, feats.needs('voice')];
  const isManager = (u) => ['admin', 'owner', 'manager'].includes(u.role);
  const needManager = (u) => { if (!isManager(u)) fail(403, 'Only an owner or manager can do that'); };
  const newToken = () => crypto.randomBytes(16).toString('hex');
  async function withTx(fn) {
    const db = await pool.connect();
    try { await db.query('BEGIN'); const r = await fn(db); await db.query('COMMIT'); return r; } catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); }
  }
  const usd = (c) => '$' + (c / 100).toFixed(c % 100 ? 2 : 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sayMoney = (c) => `${(c / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })} dollars`;

  // ---------- voice links (owners/managers) ----------
  app.get('/api/voice/links', ...JV, wrap(async (req, res) => {
    needManager(req.user);
    const r = await pool.query(`SELECT l.id, l.name, l.token, l.active, l.created_at,
        (SELECT count(*) FROM voice_log v WHERE v.link_id=l.id)::int AS uses,
        (SELECT max(created_at) FROM voice_log v WHERE v.link_id=l.id) AS last_used
      FROM voice_links l WHERE l.business_id=$1 AND l.user_id IS NULL ORDER BY l.active DESC, lower(l.name)`, [req.user.business_id]);
    res.json(r.rows);
  }));
  app.post('/api/voice/links', ...JV, wrap(async (req, res) => {
    needManager(req.user);
    const name = text(req.body.name, 'Name', { max: 60 });
    const r = await pool.query('INSERT INTO voice_links (business_id, name, token) VALUES ($1,$2,$3) RETURNING id, token', [req.user.business_id, name, newToken()]);
    res.json(r.rows[0]);
  }));
  app.put('/api/voice/links/:lid', ...JV, wrap(async (req, res) => {
    needManager(req.user);
    const l = (await pool.query('SELECT * FROM voice_links WHERE id=$1 AND business_id=$2', [req.params.lid, req.user.business_id])).rows[0] || fail(404, 'Voice link not found');
    if (req.body.renew) await pool.query('UPDATE voice_links SET token=$1, active=TRUE WHERE id=$2', [newToken(), l.id]);
    else if ('active' in req.body) await pool.query('UPDATE voice_links SET active=$1 WHERE id=$2', [!!req.body.active, l.id]);
    if (req.body.name) await pool.query('UPDATE voice_links SET name=$1 WHERE id=$2', [text(req.body.name, 'Name', { max: 60 }), l.id]);
    res.json((await pool.query('SELECT id, name, token, active FROM voice_links WHERE id=$1', [l.id])).rows[0]);
  }));
  // Recent voice commands (so the office can see what was heard).
  app.get('/api/voice/log', ...JV, wrap(async (req, res) => {
    const r = await pool.query(`SELECT v.said, v.action, v.reply, v.job_id, v.by_claude, v.created_at, l.name FROM voice_log v LEFT JOIN voice_links l ON l.id=v.link_id
      WHERE v.business_id=$1 ORDER BY v.id DESC LIMIT 50`, [req.user.business_id]);
    res.json(r.rows);
  }));

  // ---------- board: check what was called in / moved by voice ----------
  async function jobFor(db, req) { return (await loadJob(db, req.params.id, req.user.business_id, true)).job; }
  app.post('/api/jobs/:id/voice-accept', ...J, wrap(async (req, res) => {
    await withTx(async (db) => {
      const job = await jobFor(db, req);
      if (!job.called_in) fail(400, 'This job is already on the board');
      await db.query('UPDATE jobs SET called_in=FALSE, updated_at=now() WHERE id=$1', [job.id]);
      await log(db, job.id, req.user, '✔ Checked and put on the board (was called in by voice)');
    });
    notify(req.user.business_id, { type: 'job', id: Number(req.params.id) }); res.json({ ok: true });
  }));
  async function confirmMove(db, job, who) {
    if (!job.voice_move) fail(400, 'There is no voice move to confirm on this job');
    await db.query('UPDATE jobs SET voice_move=NULL WHERE id=$1', [job.id]);
    await log(db, job.id, who, `✔ Confirmed the voice move to ${job.voice_move.to_name}`);
  }
  async function sendBack(db, job, who) {
    const vm = job.voice_move || fail(400, 'There is no voice move to send back on this job');
    if (job.column_id !== vm.to_id) fail(400, 'This job has moved again since, so it can\'t be sent back from here');
    const from = (await db.query('SELECT id FROM job_columns WHERE id=$1 AND business_id=$2', [vm.from_id, job.business_id])).rows[0] || fail(400, `${vm.from_name} no longer exists`);
    await db.query('UPDATE jobs SET column_id=$1, column_entered_at=now(), status_label=NULL, voice_move=NULL, updated_at=now() WHERE id=$2', [from.id, job.id]);
    await log(db, job.id, who, `↩ Sent the voice move back: ${vm.to_name} → ${vm.from_name}`);
  }
  app.post('/api/jobs/:id/voice-confirm', ...J, wrap(async (req, res) => {
    await withTx(async (db) => confirmMove(db, await jobFor(db, req), req.user));
    notify(req.user.business_id, { type: 'job', id: Number(req.params.id) }); res.json({ ok: true });
  }));
  app.post('/api/jobs/:id/voice-undo', ...J, wrap(async (req, res) => {
    await withTx(async (db) => sendBack(db, await jobFor(db, req), req.user));
    notify(req.user.business_id, { type: 'job', id: Number(req.params.id) }); res.json({ ok: true });
  }));

  // ---------- understanding what was said ----------
  const norm = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9#$.,\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = (s) => norm(s).replace(/[#$.,-]/g, ' ').split(' ').filter((w) => w.length > 1);
  const STOP = new Set(['the', 'and', 'for', 'job', 'order', 'new', 'to', 'of', 'a', 'an', 'on', 'in', 'at', 'his', 'her', 'their', 'family', 'house', 'place']);
  const stem = (w) => w.replace(/(es|s)$/, '');
  // Best customer for some words: full name said = strong; a distinctive word (last name, company word) = weaker.
  function matchCustomer(said, customers) {
    const t = ' ' + words(said).map(stem).join(' ') + ' ';
    let best = [], top = 0;
    for (const c of customers) {
      let score = 0;
      for (const label of [c.name, c.company].filter(Boolean)) {
        const ws = words(label).map(stem).filter((w) => !STOP.has(w));
        if (!ws.length) continue;
        if (t.includes(' ' + ws.join(' ') + ' ')) score = Math.max(score, 10 + ws.length);
        else { const hit = ws.filter((w) => w.length > 2 && t.includes(' ' + w + ' ')).length; if (hit) score = Math.max(score, hit * 3 - (ws.length - hit)); }
      }
      if (score > top) { top = score; best = [c]; } else if (score === top && score > 0) best.push(c);
    }
    if (top < 2) return { customer: null };
    return best.length === 1 ? { customer: best[0] } : { customer: null, ambiguous: best.slice(0, 3) };
  }
  function matchJob(ref, jobs) {
    const digits = String(ref).replace(/[^0-9]/g, '');
    if (digits.length >= 3) { const j = jobs.find((x) => String(x.job_number) === digits); if (j) return { job: j }; }
    const ws = words(ref).map(stem).filter((w) => !STOP.has(w) && !/^\d+$/.test(w));
    if (!ws.length) return { job: null };
    let best = [], top = 0;
    for (const j of jobs) {
      const hay = ' ' + words(`${j.name} ${j.customer_name || ''} ${j.description || ''}`).map(stem).join(' ') + ' ';
      const score = ws.filter((w) => hay.includes(' ' + w + ' ')).length;
      if (score > top) { top = score; best = [j]; } else if (score === top && score) best.push(j);
    }
    if (!top) return { job: null };
    return best.length === 1 ? { job: best[0] } : { job: null, ambiguous: best.slice(0, 3) };
  }
  function matchPhase(ref, cols) {
    const r = norm(ref).replace(/\b(the|phase|column|stage|step)\b/g, '').trim();
    if (/^(next|the next|next one|next phase)$/.test(r) || r === '') return { next: true };
    const exact = cols.find((c) => norm(c.name) === r); if (exact) return { col: exact };
    const ws = words(r).map(stem);
    let best = null, top = 0;
    for (const c of cols) {
      const cw = words(c.name).map(stem);
      const score = ws.filter((w) => cw.some((x) => x === w || (w.length > 3 && (x.startsWith(w) || w.startsWith(x))))).length;
      if (score > top) { top = score; best = c; }
    }
    return best ? { col: best } : {};
  }
  // Money said out loud: "$4,800", "4800 dollars", "about 4800", "4.8k", "5 thousand", "5 grand".
  function findMoney(s) {
    const t = String(s).toLowerCase();
    let m = /\$\s?(\d[\d,]*(?:\.\d{1,2})?)\s*(k|thousand|grand)?/.exec(t)
      || /(?:about|around|roughly|quoted?|price(?:d)?(?: at| is)?|budget(?: of)?|for|bid(?: of)?)\s+(\d[\d,]*(?:\.\d{1,2})?)\s*(k|thousand|grand|dollars|bucks)?\b/.exec(t)
      || /(\d[\d,]*(?:\.\d{1,2})?)\s*(k|thousand|grand|dollars|bucks)\b/.exec(t);
    if (!m) return null;
    let n = Number(m[1].replace(/,/g, ''));
    if (!(n > 0)) return null;
    if (/^(k|thousand|grand)$/.test(m[2] || '')) n *= 1000;
    if (n > 10000000) return null;
    return { cents: Math.round(n * 100), text: m[0] };
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function rulesParse(said, ctx) {
    const s = said.trim().replace(/\s+/g, ' ');
    const low = s.toLowerCase();
    let m;
    if ((m = /^(?:hey\s+\w+[,\s]+)?(?:where(?:'s| is)|status (?:of|on)|what phase is|how(?:'s| is))\s+(.+?)[?.!]*$/i.exec(s))) return { intent: 'where', job_ref: m[1] };
    if ((m = /^(?:please\s+)?(?:read(?: me| back| out)?|tell me about|what(?:'s| is) on|open|pull up|look up|go to|details (?:of|for|on))\s+(?:the\s+)?(?:ticket\s+(?:for|on)\s+)?(.+?)[?.!]*$/i.exec(s))) return { intent: 'read', job_ref: m[1] };
    // "add a note to 1024 he wants cedar", "note on that job: gate code 4410", "add to the Miller deck, he wants cedar"
    const REF = '(?:job\\s+)?(?:#?\\d[\\d\\s-]*\\d|#?\\d+|that(?:\\s+(?:job|one|ticket))?|this(?:\\s+(?:job|one|ticket))?|it|the last (?:job|one|ticket))';
    if ((m = new RegExp(`^(?:please\\s+)?(?:add\\s+(?:a\\s+)?note|note|put a note|add)\\s+(?:to|on|for|in)\\s+(${REF})\\s*[:,.-]?\\s*(?:that\\s+|saying\\s+)?(.+)$`, 'i').exec(s))) return { intent: 'note', job_ref: m[1], note: m[2] };
    if ((m = /^(?:please\s+)?(?:add\s+(?:a\s+)?note|note|put a note|add)\s+(?:to|on|for|in)\s+(.+?)\s*[:,;]\s*(.+)$/i.exec(s))) return { intent: 'note', job_ref: m[1], note: m[2] };
    // "price on 1024 is 5200", "change the phone for that job to 555 0101", "set address for 1024 to 291 County Road 304"
    if ((m = /^(?:please\s+)?(?:change|set|make|update|fix)?\s*(?:the\s+)?(price|quote|quoted price|bid|phone(?: number)?|number|address|job site(?: address)?|location|customer(?: name)?)\s+(?:on|for|of|in)\s+(.+?)\s+(?:to|is|should be|as|=)\s+(.+?)[.!]*$/i.exec(s))) {
      const f = m[1].toLowerCase();
      return { intent: 'update', job_ref: m[2], field: /price|quote|bid/.test(f) ? 'price' : /phone|number/.test(f) ? 'phone' : /customer/.test(f) ? 'customer' : 'address', value: m[3] };
    }
    if ((m = /^(?:please\s+)?(?:move|put|send|bump|push|slide)\s+(.+?)\s+(?:to|into|over to|on to|onto|up to)\s+(.+?)[.!]*$/i.exec(s))) return { intent: 'move', job_ref: m[1], phase_ref: m[2] };
    if ((m = /^(?:please\s+)?(?:move|bump|push|slide)\s+(.+?)\s+(?:ahead|forward|along|next|on)[.!]*$/i.exec(s))) return { intent: 'move', job_ref: m[1], phase_ref: 'next' };
    if (/\b(new|add|create|start|enter|put in|write up)\b.*\b(job|order|ticket)\b/.test(low) || /^(job|order) for\b/.test(low)) {
      let rest = s.replace(/^.*?\b(?:job|order|ticket)\b\s*(?:for\s+)?/i, '').replace(/^(?:the\s+)?/i, '');
      const money = findMoney(rest);
      const { customer, ambiguous } = matchCustomer(rest, ctx.customers);
      let custName = customer ? customer.name : null, body = rest;
      if (customer) {
        // drop the customer's words from the front of what's left
        const ws = words(customer.name).concat(words(customer.company || ''));
        const parts = rest.split(/[,.;]| - /).map((x) => x.trim()).filter(Boolean);
        if (parts.length > 1 && words(parts[0]).every((w) => ws.includes(w) || STOP.has(w) || ws.map(stem).includes(stem(w)))) body = parts.slice(1).join(', ');
      } else {
        const parts = rest.split(/[,.;]| - /).map((x) => x.trim()).filter(Boolean);
        if (parts.length > 1 && words(parts[0]).length <= 4) { custName = parts[0].replace(/^(?:the\s+)/i, '').replace(/\b\w/g, (c) => c.toUpperCase()); body = parts.slice(1).join(', '); }
      }
      const clauses = body.split(/[,.;]| - /).map((x) => x.trim()).filter((x) => x && !(money && x.toLowerCase().includes(money.text.trim())));
      let name = (clauses[0] || body || 'Called-in job').replace(/^(?:to|and|they want to|he wants to|she wants to|wants to)\s+/i, '');
      if (name.length > 60) name = name.slice(0, 57).replace(/\s+\S*$/, '') + '…';
      return { intent: 'new_job', customer_id: customer ? customer.id : null, customer_name: custName, ambiguous, job_name: cap(name), description: cap(body.trim()), quoted_cents: money ? money.cents : 0 };
    }
    return { intent: 'unknown' };
  }
  // v1.34: without Claude, Spanish / German / Plautdietsch commands are turned into the English patterns above.
  // Only the command words change; names, job numbers, phases and notes stay as said.
  const FOREIGN = [
    // new job
    [/^(?:nuevo trabajo|trabajo nuevo|nueva orden|orden nueva|nuevo pedido)\s+(?:para|de)\s+/i, 'new job for '],
    [/^(?:neuer auftrag|neue arbeit|niee oabeit|nieje oabeit|niee arbeit)\s+(?:für|fa|fer)\s+/i, 'new job for '],
    // read
    [/^(?:léeme|leeme|lee|leer|abre|abrir|muéstrame|muestrame)\s+(?:el\s+)?(?:trabajo\s+)?/i, 'read me '],
    [/^(?:lies mir|lies|les mie|les mi|öffne|maak op)\s+(?:den\s+|de\s+)?(?:auftrag\s+|oabeit\s+)?(.+?)(?:\s+(?:vor|väa|vea))?[.!?]*$/i, 'read me $1'],
    // where
    [/^(?:dónde está|donde esta|dónde va|donde va|en qué fase está|en que fase esta)\s+(?:el\s+)?(?:trabajo\s+)?/i, 'where is '],
    [/^(?:wo ist|wo es|woo es|wua es)\s+(?:der\s+|de\s+)?(?:auftrag\s+|oabeit\s+)?/i, 'where is '],
    // note
    [/^(?:agrega|agregar|añade|añadir|pon|poner)\s+(?:una\s+)?nota\s+(?:a|al|en|para)\s+(?:el\s+)?(?:trabajo\s+)?/i, 'add a note to '],
    [/^nota\s+(?:para|a|al|en)\s+(?:el\s+)?(?:trabajo\s+)?/i, 'add a note to '],
    [/^(?:notiz|notiez)\s+(?:zu|für|to|fa|bie)\s+(?:dem\s+|de\s+)?(?:auftrag\s+|oabeit\s+)?/i, 'add a note to '],
    // update: "el precio de 1024 es 5200", "Preis für 1024 ist 5200"
    [/^(?:el\s+|la\s+)?(precio|teléfono|telefono|dirección|direccion|cliente)\s+(?:de|del|para)\s+(?:el\s+)?(?:trabajo\s+)?(.+?)\s+(?:es|son|a)\s+/i, (m, f, j) => `${{ precio: 'price', 'teléfono': 'phone', telefono: 'phone', 'dirección': 'address', direccion: 'address', cliente: 'customer' }[f.toLowerCase()]} for ${j} is `],
    [/^(?:der\s+|die\s+|de\s+)?(preis|pries|telefon|adresse|adress|kunde)\s+(?:für|von|fa)\s+(?:den\s+)?(?:auftrag\s+)?(.+?)\s+(?:ist|es|auf)\s+/i, (m, f, j) => `${{ preis: 'price', pries: 'price', telefon: 'phone', adresse: 'address', adress: 'address', kunde: 'customer' }[f.toLowerCase()]} for ${j} is `],
    // move: "mueve 1024 a armado", "mover 1024 al siguiente", "verschiebe 1024 nach Rohbau", "schuw 1024 no framing"
    [/^(?:mueve|mover|muévelo|pasa|pasar|manda|mandar)\s+(?:el\s+)?(?:trabajo\s+)?(.+?)\s+(?:al?|para|hacia)\s+(?:la\s+|el\s+)?(?:siguiente|próxima|proxima|próximo|proximo)(?:\s+fase)?[.!]*$/i, 'move $1 next'],
    [/^(?:mueve|mover|muévelo|pasa|pasar|manda|mandar)\s+(?:el\s+)?(?:trabajo\s+)?(.+?)\s+(?:a|al|para|hacia)\s+(?:la\s+fase\s+|la\s+|el\s+)?/i, 'move $1 to '],
    [/^(?:verschiebe|verschieb|schieb|schiebe|schuw|schuuw|schoff)\s+(?:den\s+)?(?:auftrag\s+|oabeit\s+)?(.+?)\s+(?:weiter|wieda|wiede)[.!]*$/i, 'move $1 next'],
    [/^(?:verschiebe|verschieb|schieb|schiebe|schuw|schuuw|schoff)\s+(?:den\s+)?(?:auftrag\s+|oabeit\s+)?(.+?)\s+(?:nach|zu|in|auf|no|nohm|opp)\s+/i, 'move $1 to '],
  ];
  const THAT = [[/\b(?:ese trabajo|este trabajo|el último|el ultimo|ese|eso)\b/gi, 'that job'], [/\b(?:diesen auftrag|dieser auftrag|dise oabeit|dee oabeit|den letzten)\b/gi, 'that job'],
    [/\b(?:siguiente|próxima fase|proxima fase)\b/gi, 'next'], [/\b(?:unos|como|alrededor de|cerca de|ungefähr|etwa|ohngefea)\s+(?=\$?\d)/gi, 'about ']];
  function toEnglishCommand(said, lang) {
    if (!lang || lang === 'en') return said;
    let s = said.trim();
    for (const [re, to] of FOREIGN) if (re.test(s)) { s = s.replace(re, to); break; }
    for (const [re, to] of THAT) s = s.replace(re, to);
    return s;
  }
  async function claudeParse(said, ctx, businessId) {
    const prompt = `You turn a contractor's spoken command into JSON for their job board. Answer with ONLY a JSON object, no other text.
Possible intents:
- "new_job": they are calling in a new job/order. Fields: customer_id (from the customer list, or null), customer_name (as said, if not in the list), job_name (short title, max 6 words, e.g. "Back deck rebuild"), description (what the job is, plus dates/notes they said, in plain words), quoted_dollars (number or null; only if they said a price).
- "move": move an existing job. Fields: job_id (from the open jobs list), to_phase (exact phase name from the list, or "next").
- "where": they ask where a job is. Fields: job_id.
- "read": they want the ticket read to them. Fields: job_id.
- "note": add a note to a job. Fields: job_id, note (the note in their words, tidied).
- "update": change one detail of a job. Fields: job_id, field ("price", "phone", "address" or "customer"), value (dollars as a number for price; otherwise the text).
- "unknown": anything else.
They may speak English, Spanish, German or Plautdietsch (Mennonite Low German). Whatever they speak, write job_name and description in English, and write a note in English followed by their own words in parentheses if they did not speak English. Keep names, numbers and addresses as said; to_phase must still be a phase name from the list.
"That job", "it", "the last one" mean the last job they talked about: ${ctx.lastJob ? `id ${ctx.lastJob.id}, #${ctx.lastJob.job_number} ${ctx.lastJob.name}` : 'none yet'}.
If a customer or job can't be told apart, set it to null and put the choices in "unsure" (a short sentence).
Customers (id | name | company):
${ctx.customers.slice(0, 400).map((c) => `${c.id} | ${c.name} | ${c.company || ''}`).join('\n')}
Open jobs (id | #number | name | customer | phase):
${ctx.jobs.slice(0, 250).map((j) => `${j.id} | #${j.job_number} | ${j.name} | ${j.customer_name || ''} | ${j.phase}`).join('\n')}
Phases in order:
${ctx.cols.map((c) => c.name).join(' → ')}
They said: "${said.replace(/"/g, "'")}"`;
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 25000);
    let r, data;
    try {
      r = await fetch(`${API}/v1/messages`, { method: 'POST', signal: ctl.signal,
        headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: 600, messages: [{ role: 'user', content: prompt }] }) });
      data = await r.json().catch(() => ({}));
    } finally { clearTimeout(timer); }
    await pool.query('INSERT INTO claude_requests (business_id, kind, input_tokens, output_tokens, ok) VALUES ($1,$2,$3,$4,$5)',
      [businessId, 'voice', data && data.usage ? data.usage.input_tokens : null, data && data.usage ? data.usage.output_tokens : null, !!(r && r.ok)]).catch(() => {});
    if (!r || !r.ok) throw new Error('claude');
    const txt = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    const j = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
    const out = { intent: j.intent, unsure: j.unsure || null };
    if (j.intent === 'new_job') {
      const c = ctx.customers.find((x) => x.id === Number(j.customer_id));
      Object.assign(out, { customer_id: c ? c.id : null, customer_name: c ? c.name : (j.customer_name || null), job_name: String(j.job_name || 'Called-in job').slice(0, 80),
        description: String(j.description || '').slice(0, 2000), quoted_cents: Number(j.quoted_dollars) > 0 ? Math.round(Number(j.quoted_dollars) * 100) : 0 });
    } else if (['move', 'where', 'read', 'note', 'update'].includes(j.intent)) {
      out.job = ctx.jobs.find((x) => x.id === Number(j.job_id)) || null;
      if (j.intent === 'move') out.phase_ref = j.to_phase || '';
      if (j.intent === 'note') out.note = String(j.note || '').slice(0, 1000);
      if (j.intent === 'update') { out.field = ['price', 'phone', 'address', 'customer'].includes(j.field) ? j.field : null; out.value = j.value == null ? '' : String(j.value).slice(0, 300); }
    }
    return out;
  }

  // ---------- the voice endpoint ----------
  const hits = new Map(); // link id -> timestamps (last minute)
  async function linkOf(token) {
    if (!/^[0-9a-f]{32}$/.test(String(token || ''))) fail(404, 'This voice link is not valid');
    const l = (await pool.query(`SELECT l.*, b.name AS business_name, b.voice_enabled, b.ai_enabled, b.logo_url FROM voice_links l JOIN businesses b ON b.id=l.business_id WHERE l.token=$1`, [token])).rows[0];
    if (!l || !l.active) fail(404, 'This voice link has been turned off. Ask the office for a new one.');
    if (!l.voice_enabled) fail(403, 'Voice orders are turned off for this business.');
    return l;
  }
  async function context(businessId) {
    const cols = await columns(pool, businessId);
    const customers = (await pool.query('SELECT id, name, company FROM customers WHERE business_id=$1 AND active ORDER BY name', [businessId])).rows;
    const last = cols[cols.length - 1];
    const jobs = (await pool.query(`SELECT j.id, j.job_number, j.name, j.customer_name, left(j.description, 200) AS description, j.column_id, j.called_in
      FROM jobs j WHERE j.business_id=$1 AND j.column_id IS DISTINCT FROM $2 ORDER BY j.job_number DESC LIMIT 500`, [businessId, last ? last.id : null])).rows;
    for (const j of jobs) { const c = cols.find((x) => x.id === j.column_id); j.phase = j.called_in ? 'Called in' : c ? c.name : cols[0].name; }
    return { cols, customers, jobs };
  }
  async function handleEnglish(l, said) {
    const ctx = await context(l.business_id);
    ctx.lastJob = l.last_job_id ? ctx.jobs.find((j) => j.id === l.last_job_id) || null : null;
    const who = { id: null, name: `${l.name} 🎤` };
    let p, byClaude = false;
    if (l.ai_enabled && process.env.ANTHROPIC_API_KEY) {
      try { p = await claudeParse(said, ctx, l.business_id); byClaude = true; } catch (e) { p = null; }
    }
    const plain = toEnglishCommand(said, l.lang);
    if (p && p.intent === 'unknown') { const r = rulesParse(plain, ctx); if (r.intent !== 'unknown') { p = r; byClaude = false; } } // Claude unsure: try the simple patterns too
    if (!p) p = rulesParse(plain, ctx);
    const done = (say, action, jobId) => ({ say, action, job_id: jobId || null, by_claude: byClaude });
    const PRONOUN = /^(?:job\s+)?(?:that|this|it|the last)(?:\s+(?:job|one|ticket))?$/i;
    // Which job they mean: Claude's pick, "that job" = the last one, or the number/name said.
    const findJob = (ref) => {
      if (p.job !== undefined) return { job: p.job };
      const r = String(ref || '').trim();
      if (PRONOUN.test(r) || r === '') return ctx.lastJob ? { job: ctx.lastJob } : { job: null, noLast: true };
      return matchJob(r, ctx.jobs);
    };
    const notFound = (m) => m.noLast ? 'Which job? I don\'t know which one you mean yet. Say the job number.'
      : m.ambiguous ? `Which job? I heard ${m.ambiguous.map((j) => `${j.job_number}, ${j.name}`).join(', or ')}. Say the job number.`
      : `I couldn't tell which job you meant${p.unsure ? ': ' + p.unsure : ''}. Try saying the job number.`;

    if (p.intent === 'new_job') {
      const out = await withTx(async (db) => {
        await db.query('SELECT pg_advisory_xact_lock(4243, $1)', [l.business_id]);
        const n = (await db.query('SELECT COALESCE(max(job_number), 1000) + 1 AS n FROM jobs WHERE business_id=$1', [l.business_id])).rows[0].n;
        const cust = p.customer_id ? (await db.query('SELECT id, name, phone, address FROM customers WHERE id=$1 AND business_id=$2', [p.customer_id, l.business_id])).rows[0] : null;
        const loc = (await db.query('SELECT id, tax_rate FROM locations WHERE business_id=$1 ORDER BY id LIMIT 1', [l.business_id])).rows[0];
        const r = (await db.query(`INSERT INTO jobs (business_id, location_id, job_number, name, description, customer_id, customer_name, customer_phone, job_address,
            column_id, quoted_cents, tax_rate, called_in, called_in_by, voice_said, new_customer)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,TRUE,$13,$14,$15) RETURNING id`,
          [l.business_id, loc ? loc.id : null, n, p.job_name, p.description || null, cust ? cust.id : null, cust ? cust.name : (p.customer_name || null),
            cust ? cust.phone : null, cust ? cust.address : null, ctx.cols[0].id, p.quoted_cents || 0, loc ? loc.tax_rate : 0, l.name, said, !cust])).rows[0];
        await log(db, r.id, who, `🎤 Called in by voice: “${said.slice(0, 400)}”${p.quoted_cents ? ` · quoted ${usd(p.quoted_cents)}` : ''}${cust ? '' : ' · new customer, check details'}`);
        return { id: r.id, n, cust };
      });
      notify(l.business_id, { type: 'job', id: out.id });
      const amb = p.ambiguous && p.ambiguous.length && !out.cust;
      const sayCust = out.cust ? ` for ${out.cust.name}`
        : amb ? ` for ${p.customer_name || 'the customer'}. I found more than one: ${p.ambiguous.map((c) => c.name).join(' or ')}, so the office will pick the right one`
        : p.customer_name ? ` for ${p.customer_name}. I didn't find ${p.customer_name} in your customers, so it's marked as a new customer`
        : '. I didn\'t catch the customer, so the office will need to add it';
      return done(`Got it. Job ${out.n}, ${p.job_name}${sayCust}${p.quoted_cents ? `, about ${sayMoney(p.quoted_cents)}` : ''}. It's in Called in for the office to check.${p.unsure && !amb ? ' ' + p.unsure + '.' : ''}`, 'new_job', out.id);
    }

    if (p.intent === 'read' || p.intent === 'note' || p.intent === 'update') {
      const m = findJob(p.job_ref); const job = m.job;
      if (!job) return done(notFound(m), 'ask');
      const j = (await pool.query(`SELECT j.*, k.name AS phase FROM jobs j LEFT JOIN job_columns k ON k.id=j.column_id WHERE j.id=$1`, [job.id])).rows[0];
      const phase = j.called_in ? 'Called in, waiting for the office to check it' : j.phase || ctx.cols[0].name;
      if (p.intent === 'read') {
        const notes = (await pool.query(`SELECT action, user_name FROM job_history WHERE job_id=$1 AND action LIKE '📝%' ORDER BY id DESC LIMIT 2`, [j.id])).rows;
        const desc = (j.description || '').replace(/\s+/g, ' ').trim();
        const parts = [`Job ${j.job_number}, ${j.name}${j.customer_name ? `, for ${j.customer_name}` : ''}.`, `It's in ${phase}.`,
          j.quoted_cents ? `Quoted ${sayMoney(j.quoted_cents)}.` : 'No price yet.',
          desc ? `Description: ${desc.length > 300 ? desc.slice(0, 297).replace(/\s+\S*$/, '') + '…' : desc.replace(/[.!?]?$/, '.')}` : '',
          j.job_address ? `Job site: ${j.job_address}.` : '',
          notes.length ? `Latest note${notes.length > 1 ? 's' : ''}: ${notes.map((n) => n.action.replace(/^📝\s*(?:Note(?: by [^:]+)?:\s*)?/, '')).join('. Before that: ')}` : ''];
        return done(parts.filter(Boolean).join(' '), 'read', j.id);
      }
      if (p.intent === 'note' || (p.intent === 'update' && !j.called_in)) {
        let note = String(p.note || '').trim();
        if (p.intent === 'update') {
          const label = { price: 'Price', phone: 'Phone', address: 'Job site address', customer: 'Customer' }[p.field] || 'Change';
          note = `${label} should be ${p.value}`;
        }
        if (!note) return done('What should the note say? Try: add a note to job ' + j.job_number + ', then the note.', 'ask', j.id);
        await log(pool, j.id, who, `📝 Note by ${l.name}: ${note.slice(0, 900)}`);
        notify(l.business_id, { type: 'job', id: j.id });
        return done(p.intent === 'update'
          ? `Job ${j.job_number} is already on the board, so changes are made in the office. I added it as a note: ${note}.`
          : `Added a note to job ${j.job_number}, ${j.name}: ${note}.`, 'note', j.id);
      }
      // update, still in Called in
      const v = String(p.value || '').trim();
      if (!v) return done(`What should the ${p.field || 'detail'} be?`, 'ask', j.id);
      let what, val;
      if (p.field === 'price') {
        const mo = findMoney(/^\$?[\d.,]+\s*(k|thousand|grand)?$/i.test(v) ? '$' + v.replace(/^\$/, '') : v) || (/^\d[\d,]*(\.\d+)?$/.test(v.replace(/[$\s]/g, '')) ? { cents: Math.round(Number(v.replace(/[$,\s]/g, '')) * 100) } : null);
        if (!mo || !(mo.cents > 0)) return done(`I didn't catch the price. Say it like: price on ${j.job_number} is 5200.`, 'ask', j.id);
        what = 'price'; val = sayMoney(mo.cents);
        await pool.query('UPDATE jobs SET quoted_cents=$1, updated_at=now() WHERE id=$2', [mo.cents, j.id]);
        await log(pool, j.id, who, `🎤 Price set to ${usd(mo.cents)} by voice (was ${usd(j.quoted_cents || 0)})`);
      } else if (p.field === 'phone') {
        const digits = v.replace(/[^0-9]/g, '');
        if (digits.length < 7) return done('I didn\'t catch the whole phone number. Say all the digits.', 'ask', j.id);
        const ph = digits.length === 10 ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}` : digits.length === 7 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;
        await pool.query('UPDATE jobs SET customer_phone=$1, updated_at=now() WHERE id=$2', [ph, j.id]);
        await log(pool, j.id, who, `🎤 Phone set to ${ph} by voice`); what = 'phone'; val = ph.split('').join(' ');
      } else if (p.field === 'customer') {
        const { customer } = matchCustomer(v, ctx.customers);
        if (customer) {
          const c = (await pool.query('SELECT id, name, phone, address FROM customers WHERE id=$1', [customer.id])).rows[0];
          await pool.query(`UPDATE jobs SET customer_id=$1, customer_name=$2, customer_phone=COALESCE(customer_phone, $3), job_address=COALESCE(job_address, $4), new_customer=FALSE, updated_at=now() WHERE id=$5`, [c.id, c.name, c.phone, c.address, j.id]);
          await log(pool, j.id, who, `🎤 Customer set to ${c.name} by voice`); what = 'customer'; val = c.name;
        } else {
          const nm = v.replace(/\b\w/g, (x) => x.toUpperCase()).slice(0, 100);
          await pool.query('UPDATE jobs SET customer_id=NULL, customer_name=$1, new_customer=TRUE, updated_at=now() WHERE id=$2', [nm, j.id]);
          await log(pool, j.id, who, `🎤 Customer set to ${nm} by voice (new customer, check details)`); what = 'customer'; val = `${nm}. That's not in your customers, so it's marked as a new customer`;
        }
      } else {
        await pool.query('UPDATE jobs SET job_address=$1, updated_at=now() WHERE id=$2', [v.slice(0, 300), j.id]);
        await log(pool, j.id, who, `🎤 Job site address set to ${v.slice(0, 300)} by voice`); what = 'job site address'; val = v;
      }
      notify(l.business_id, { type: 'job', id: j.id });
      return done(`Changed the ${what} on job ${j.job_number} to ${val}.`, 'update', j.id);
    }

    if (p.intent === 'move' || p.intent === 'where') {
      const fm = findJob(p.job_ref); const job = fm.job;
      if (!job) return done(notFound(fm), 'ask');
      if (p.intent === 'where') return done(`Job ${job.job_number}, ${job.name}, is in ${job.phase}.`, 'where', job.id);
      if (job.called_in) return done(`Job ${job.job_number} is still in Called in. The office has to check it and put it on the board before it can move.`, 'refused', job.id);
      const r = await withTx(async (db) => {
        const { job: full, cols } = await loadJob(db, job.id, l.business_id, true);
        const from = Math.max(0, full.column_index);
        const ph = p.phase_ref === 'next' || p.phase_ref === undefined ? { next: true } : matchPhase(p.phase_ref, cols);
        const to = ph.next ? from + 1 : ph.col ? cols.findIndex((c) => c.id === ph.col.id) : -1;
        if (to < 0) return { say: `I didn't catch which phase. Your phases are ${cols.map((c) => c.name).join(', ')}.`, action: 'ask' };
        if (to === from) return { say: `Job ${full.job_number} is already in ${cols[to].name}.`, action: 'none' };
        if (to < from) return { say: `Moving a job back has to be done on the board, with a reason. Job ${full.job_number} stays in ${cols[from].name}.`, action: 'refused' };
        if (to >= cols.length - 1) return { say: `Closing a job has to be done on the board, after the payment. Job ${full.job_number} stays in ${cols[from].name}.`, action: 'refused' };
        const keep = full.voice_move; // an earlier unconfirmed voice move keeps its starting point
        await moveJobTo(db, full, cols, to, who, to - from > 1 ? `🎤 by voice: “${said.slice(0, 300)}”` : null);
        const vm = { from_id: keep ? keep.from_id : cols[from].id, from_name: keep ? keep.from_name : cols[from].name, to_id: cols[to].id, to_name: cols[to].name,
          by: l.name, link_id: l.id, said: said.slice(0, 500), at: new Date().toISOString() };
        await db.query('UPDATE jobs SET voice_move=$1 WHERE id=$2', [JSON.stringify(vm), full.id]);
        const skipped = to - from > 1 ? `, skipping ${cols.slice(from + 1, to).map((c) => c.name).join(', ')}` : '';
        return { say: `Moved job ${full.job_number}, ${full.name}, to ${cols[to].name}${skipped}. It's highlighted until someone confirms it.`, action: 'move' };
      });
      if (r.action === 'move') notify(l.business_id, { type: 'job', id: job.id });
      return done(r.say, r.action, job.id);
    }
    return done('Sorry, I didn\'t get that. You can say: new job for a customer and what it is; move a job number to a phase; where is a job; read me a job; or add a note to a job.', 'unknown');
  }

  // v1.34: answer in the link's language. The work is done in English; the answer is translated by Claude when it's on.
  // Without Claude the answer stays in English (the page says so).
  async function handle(l, said) {
    const out = await handleEnglish(l, said);
    if (l.lang && l.lang !== 'en' && translateApi && l.ai_enabled && process.env.ANTHROPIC_API_KEY) {
      try { out.say_en = out.say; out.say = await translateApi.translate(l.business_id, out.say, l.lang, 'voice-reply'); } catch (e) { /* keep English */ }
    }
    return out;
  }

  async function voicePage(l) {
    const mine = (await pool.query(`SELECT j.id, j.job_number, j.name, j.customer_name, j.voice_move, j.called_in, k.name AS phase
      FROM jobs j LEFT JOIN job_columns k ON k.id=j.column_id WHERE j.business_id=$1 AND (j.voice_move->>'link_id')::int = $2 ORDER BY j.job_number`, [l.business_id, l.id])).rows;
    const called = (await pool.query(`SELECT j.id, j.job_number, j.name, j.customer_name, j.called_in, j.new_customer, j.created_at FROM jobs j
      WHERE j.business_id=$1 AND j.called_in_by=$2 AND j.created_at > now() - interval '7 days' ORDER BY j.id DESC LIMIT 20`, [l.business_id, l.name])).rows;
    return { name: l.name, business_name: l.business_name, logo_url: l.logo_url, lang: l.lang || 'en', smart: !!(l.ai_enabled && process.env.ANTHROPIC_API_KEY), to_confirm: mine, called_in: called };
  }
  app.get('/api/public/voice/:token', wrap(async (req, res) => { res.set('Cache-Control', 'no-store'); res.json(await voicePage(await linkOf(req.params.token))); }));
  // What was said → do it → say the answer. ?format=text answers with just the sentence (for Siri Shortcuts).
  // One command from a voice link or the board mic: limits, do it, remember the job, log it.
  async function runCommand(l, raw) {
    const said = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 1000);
    let out;
    if (!said) { out = { say: 'I didn\'t hear anything. Try again.', action: 'none' }; if (l.lang && l.lang !== 'en') out.say = { es: 'No escuché nada. Inténtalo de nuevo.', de: 'Ich habe nichts gehört. Versuch es nochmal.', pdt: 'Ekj hab nuscht jeheat. Versäakj et noch emol.' }[l.lang] || out.say; }
    else {
      const now = Date.now(); const h = (hits.get(l.id) || []).filter((t) => now - t < 60000);
      if (h.length >= PER_MINUTE) fail(429, 'Too many voice commands in a minute. Wait a moment.');
      h.push(now); hits.set(l.id, h);
      const today = (await pool.query(`SELECT count(*)::int AS n FROM voice_log WHERE business_id=$1 AND created_at > now() - interval '1 day'`, [l.business_id])).rows[0].n;
      if (today >= PER_DAY) fail(429, 'The daily limit for voice commands has been reached.');
      out = await handle(l, said);
      if (out.job_id) await pool.query('UPDATE voice_links SET last_job_id=$1 WHERE id=$2', [out.job_id, l.id]);
      await pool.query('INSERT INTO voice_log (business_id, link_id, said, action, job_id, reply, by_claude) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [l.business_id, l.id, said, out.action, out.job_id, out.say_en || out.say, !!out.by_claude]);
    }
    return out;
  }
  // 🎤 Talk on the job board (anyone logged in, Voice add-on on): same commands, done as that person.
  app.post('/api/voice/command', ...JV, wrap(async (req, res) => {
    let l = (await pool.query('SELECT * FROM voice_links WHERE business_id=$1 AND user_id=$2', [req.user.business_id, req.user.id])).rows[0];
    if (!l) l = (await pool.query(`INSERT INTO voice_links (business_id, name, token, user_id) VALUES ($1,$2,$3,$4)
      ON CONFLICT (business_id, user_id) WHERE user_id IS NOT NULL DO UPDATE SET name=EXCLUDED.name RETURNING *`, [req.user.business_id, req.user.name, newToken(), req.user.id])).rows[0];
    const b = (await pool.query('SELECT ai_enabled FROM businesses WHERE id=$1', [req.user.business_id])).rows[0];
    l.name = req.user.name; l.ai_enabled = b.ai_enabled; l.lang = LANGS.includes(req.body.lang) ? req.body.lang : 'en';
    res.json(await runCommand(l, req.body.text));
  }));
  app.post('/api/public/voice/:token', wrap(async (req, res) => {
    const l = await linkOf(req.params.token);
    const lang = String(req.body.lang || req.query.lang || '');
    if (LANGS.includes(lang) && lang !== l.lang) { await pool.query('UPDATE voice_links SET lang=$1 WHERE id=$2', [lang, l.id]); l.lang = lang; }
    const out = await runCommand(l, req.body.text || req.body.said);
    if (req.query.format === 'text') return res.type('text/plain').send(out.say);
    res.json({ ...out, page: await voicePage(l) });
  }));
  // v1.34: the 🌐 picker on the voice page saves the link's language (so Siri answers in it too).
  app.post('/api/public/voice/:token/lang', wrap(async (req, res) => {
    const l = await linkOf(req.params.token);
    const lang = String(req.body.lang || '');
    if (!LANGS.includes(lang)) fail(400, 'Pick a language');
    await pool.query('UPDATE voice_links SET lang=$1 WHERE id=$2', [lang, l.id]);
    res.json({ lang });
  }));
  // The caller confirms or sends back their own voice moves once they've stopped.
  async function ownMove(db, l, jobId) {
    const r = (await db.query('SELECT id FROM jobs WHERE id=$1 AND business_id=$2', [jobId, l.business_id])).rows[0] || fail(404, 'Job not found');
    const { job } = await loadJob(db, r.id, l.business_id, true);
    if (!job.voice_move || Number(job.voice_move.link_id) !== l.id) fail(400, 'That voice move was already confirmed or sent back');
    return job;
  }
  app.post('/api/public/voice/:token/confirm', wrap(async (req, res) => {
    const l = await linkOf(req.params.token);
    const job = await withTx(async (db) => { const j = await ownMove(db, l, req.body.job_id); await confirmMove(db, j, { id: null, name: `${l.name} 🎤` }); return j; });
    notify(l.business_id, { type: 'job', id: job.id }); res.json(await voicePage(l));
  }));
  app.post('/api/public/voice/:token/undo', wrap(async (req, res) => {
    const l = await linkOf(req.params.token);
    const job = await withTx(async (db) => { const j = await ownMove(db, l, req.body.job_id); await sendBack(db, j, { id: null, name: `${l.name} 🎤` }); return j; });
    notify(l.business_id, { type: 'job', id: job.id }); res.json(await voicePage(l));
  }));
};

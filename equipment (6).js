// Equipment Maintenance add-on (v1.29).
// Your machines (skid steer, trencher, trucks, generators…) with Daily / Weekly / Monthly checklists you write,
// service by hours or miles (oil change every 250 h…), and where each machine is: on a job, and with a crew on that job.
// Crew leads do the checks from their crew link (/c#token) when the office switches "equipment checks" on for that crew.
// A ❌ on any item flags the machine ⚠ Needs attention; the office decides: Down (out of service) or Fixed.

const FREQS = ['daily', 'weekly', 'monthly'];
const FREQ_NAME = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };
const STATUS_NAME = { ok: 'OK', attention: 'Needs attention', down: 'Down' };
const MAX_PHOTO = 3.5 * 1024 * 1024;

// Starter checklists for common machines (copied into a machine, then edited freely).
const STARTERS = {
  'Skid steer / loader': {
    daily: ['Engine oil level', 'Hydraulic fluid level', 'Coolant level', 'Walk-around: leaks, damage', 'Tires / tracks and tension', 'Lights, horn, backup alarm', 'Seat belt and safety bar', 'Bucket / attachment pins locked'],
    weekly: ['Grease all fittings', 'Air filter indicator', 'Battery terminals clean', 'Fuel / water separator drained'],
    monthly: ['Inspect hoses and fittings for wear', 'Check belts', 'Fire extinguisher charged', 'Clean radiator / cooler fins'] },
  'Excavator / trencher': {
    daily: ['Engine oil level', 'Hydraulic fluid level', 'Coolant level', 'Walk-around: leaks, damage', 'Tracks / chain and teeth', 'Boom and bucket pins', 'Lights and alarms'],
    weekly: ['Grease all fittings', 'Air filter indicator', 'Swing bearing greased', 'Battery terminals'],
    monthly: ['Inspect hoses and cylinders', 'Check belts', 'Fire extinguisher charged', 'Undercarriage wear'] },
  'Truck / trailer': {
    daily: ['Tires and lug nuts', 'Lights and turn signals', 'Brakes', 'Mirrors and windshield', 'Load secured / straps', 'Fluid leaks under truck'],
    weekly: ['Engine oil level', 'Coolant level', 'Tire pressure', 'Trailer hitch, chains, breakaway'],
    monthly: ['Wiper blades and washer fluid', 'Battery', 'First aid kit and fire extinguisher', 'Registration and insurance in truck'] },
  Generator: {
    daily: ['Oil level', 'Fuel level', 'Cords and outlets undamaged', 'Grounded properly'],
    weekly: ['Air filter clean', 'Run test under load'],
    monthly: ['Spark plug / filters', 'Battery (if electric start)'] },
};

module.exports = function setupEquipment(app, deps) {
  const { pool, wrap, fail, text, notify, feats } = deps;
  const J = [...deps.J, feats.needs('equipment')];
  const isManager = (u) => ['admin', 'owner', 'manager'].includes(u.role);
  const needManager = (u) => { if (!isManager(u)) fail(403, 'Only an owner or manager can change equipment'); };
  const histLog = (jobId, userId, name, action) => jobId && pool.query(
    'INSERT INTO job_history (job_id, user_id, user_name, action) VALUES ($1,$2,$3,$4)', [jobId, userId, name, action]);

  // ---------- dates: periods in the business's time zone ----------
  const localDay = (tz) => new Date().toLocaleDateString('en-CA', { timeZone: tz || 'America/Chicago' }); // YYYY-MM-DD
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  function periodStart(freq, today, back = 0) {
    if (freq === 'daily') return addDays(today, -back);
    if (freq === 'weekly') { const d = new Date(today + 'T00:00:00Z'); const w = (d.getUTCDay() + 6) % 7; return addDays(today, -w - 7 * back); }
    const [y, m] = today.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 - back, 1)); return d.toISOString().slice(0, 10);
  }
  // done = checked this period; due = not yet; overdue = last period missed too (and the machine existed then).
  function dueState(freq, lastDay, createdDay, today) {
    const cur = periodStart(freq, today), prev = periodStart(freq, today, 1);
    if (lastDay && lastDay >= cur) return 'done';
    if ((lastDay && lastDay >= prev) || createdDay >= cur) return 'due';
    return 'overdue';
  }
  function serviceState(s, meter) {
    if (!s.every) return 'ok';
    const next = (s.last_meter || 0) + s.every;
    if (meter >= next) return 'due';
    if (meter >= next - Math.max(1, Math.round(s.every * 0.1))) return 'soon';
    return 'ok';
  }

  // Full picture of machines (one business, optionally only some), with due states and services.
  async function machines(bizId, where = '', args = []) {
    const tz = (await pool.query('SELECT time_zone FROM businesses WHERE id=$1', [bizId])).rows[0]?.time_zone;
    const today = localDay(tz);
    const m = await pool.query(`SELECT e.*, to_char(e.created_at AT TIME ZONE $2, 'YYYY-MM-DD') AS created_day,
        j.job_number, j.name AS job_name, j.closed_at AS job_closed, c.trade AS crew_trade, c.name AS crew_name
      FROM equipment e LEFT JOIN jobs j ON j.id = e.job_id LEFT JOIN job_crews c ON c.id = e.crew_id
      WHERE e.business_id=$1 ${where} ORDER BY e.active DESC, e.position, e.id`, [bizId, tz || 'America/Chicago', ...args]);
    if (!m.rows.length) return [];
    const ids = m.rows.map((x) => x.id);
    const items = (await pool.query('SELECT id, equipment_id, freq, text, position FROM equipment_items WHERE equipment_id = ANY($1) ORDER BY position, id', [ids])).rows;
    const svcs = (await pool.query(`SELECT id, equipment_id, name, every, last_meter, to_char(last_on,'YYYY-MM-DD') AS last_on FROM equipment_services
      WHERE equipment_id = ANY($1) ORDER BY id`, [ids])).rows;
    const last = (await pool.query(`SELECT equipment_id, freq, to_char(max(created_at AT TIME ZONE $2),'YYYY-MM-DD') AS day
      FROM equipment_checks WHERE equipment_id = ANY($1) GROUP BY equipment_id, freq`, [ids, tz || 'America/Chicago'])).rows;
    return m.rows.map((e) => {
      const lists = {};
      for (const f of FREQS) {
        const its = items.filter((i) => i.equipment_id === e.id && i.freq === f);
        const l = last.find((x) => x.equipment_id === e.id && x.freq === f);
        lists[f] = { items: its.map((i) => ({ id: i.id, text: i.text })), last: l ? l.day : null, state: its.length ? dueState(f, l && l.day, e.created_day, today) : 'none' };
      }
      const services = svcs.filter((s) => s.equipment_id === e.id).map((s) => ({ ...s, next: (s.last_meter || 0) + s.every, state: serviceState(s, e.meter) }));
      return { id: e.id, name: e.name, unit_no: e.unit_no, kind: e.kind, make_model: e.make_model, meter_type: e.meter_type, meter: e.meter,
        status: e.status, status_note: e.status_note, status_at: e.status_at, notes: e.notes, active: e.active,
        job_id: e.job_closed ? null : e.job_id, job_number: e.job_closed ? null : e.job_number, job_name: e.job_closed ? null : e.job_name,
        crew_id: e.job_closed ? null : e.crew_id, crew: e.job_closed || !e.crew_id ? null : `${e.crew_trade}${e.crew_name ? ' (' + e.crew_name + ')' : ''}`,
        lists, services, today };
    });
  }

  // ---------- machines ----------
  const machineFields = (b) => ({
    name: text(b.name, 'Machine name', { max: 80 }),
    unit_no: text(b.unit_no, 'Unit #', { required: false, max: 30 }) || null,
    kind: text(b.kind, 'Type', { required: false, max: 60 }) || null,
    make_model: text(b.make_model, 'Make / model', { required: false, max: 80 }) || null,
    meter_type: ['hours', 'miles'].includes(b.meter_type) ? b.meter_type : 'none',
    meter: Math.max(0, Math.min(10000000, Math.round(Number(b.meter) || 0))),
    notes: text(b.notes, 'Notes', { required: false, max: 1000 }) || null,
  });
  async function machineOf(req, id) {
    const r = await pool.query('SELECT * FROM equipment WHERE id=$1 AND business_id=$2', [id, req.user.business_id]);
    return r.rows[0] || fail(404, 'Machine not found');
  }

  app.get('/api/equipment', ...J, wrap(async (req, res) => {
    res.json({ machines: await machines(req.user.business_id), starters: Object.fromEntries(Object.entries(STARTERS).map(([k, v]) => [k, v])) });
  }));
  app.post('/api/equipment', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const f = machineFields(req.body);
    const n = await pool.query('SELECT count(*)::int AS n, COALESCE(max(position),0) AS p FROM equipment WHERE business_id=$1', [req.user.business_id]);
    if (n.rows[0].n >= 500) fail(400, 'That is a lot of machines. Remove some you no longer have.');
    const r = await pool.query(`INSERT INTO equipment (business_id, name, unit_no, kind, make_model, meter_type, meter, notes, position)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`, [req.user.business_id, f.name, f.unit_no, f.kind, f.make_model, f.meter_type, f.meter, f.notes, n.rows[0].p + 1]);
    const id = r.rows[0].id;
    // Start with a ready-made checklist if one was picked.
    const st = STARTERS[req.body.starter];
    if (st) for (const fr of FREQS) for (const [i, t] of (st[fr] || []).entries())
      await pool.query('INSERT INTO equipment_items (equipment_id, freq, text, position) VALUES ($1,$2,$3,$4)', [id, fr, t, i + 1]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ id });
  }));
  app.put('/api/equipment/:id', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const e = await machineOf(req, req.params.id);
    const f = machineFields({ ...e, ...req.body });
    const active = 'active' in req.body ? !!req.body.active : e.active;
    await pool.query(`UPDATE equipment SET name=$1, unit_no=$2, kind=$3, make_model=$4, meter_type=$5, meter=$6, notes=$7, active=$8 WHERE id=$9`,
      [f.name, f.unit_no, f.kind, f.make_model, f.meter_type, f.meter, f.notes, active, e.id]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));
  app.delete('/api/equipment/:id', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const e = await machineOf(req, req.params.id);
    const n = await pool.query('SELECT count(*)::int AS n FROM equipment_checks WHERE equipment_id=$1', [e.id]);
    if (n.rows[0].n) fail(400, `${e.name} has ${n.rows[0].n} check${n.rows[0].n === 1 ? '' : 's'} in its history. Retire it instead, so the history stays.`);
    await pool.query('DELETE FROM equipment WHERE id=$1', [e.id]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));

  // Checklists: replace one list (daily/weekly/monthly) at once, or copy all lists from another machine.
  app.put('/api/equipment/:id/items', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const e = await machineOf(req, req.params.id);
    if (req.body.copy_from) {
      const src = await machineOf(req, req.body.copy_from);
      await pool.query('DELETE FROM equipment_items WHERE equipment_id=$1', [e.id]);
      await pool.query(`INSERT INTO equipment_items (equipment_id, freq, text, position) SELECT $1, freq, text, position FROM equipment_items WHERE equipment_id=$2`, [e.id, src.id]);
    } else if (req.body.starter) {
      const st = STARTERS[req.body.starter] || fail(404, 'Starter list not found');
      await pool.query('DELETE FROM equipment_items WHERE equipment_id=$1', [e.id]);
      for (const fr of FREQS) for (const [i, t] of (st[fr] || []).entries())
        await pool.query('INSERT INTO equipment_items (equipment_id, freq, text, position) VALUES ($1,$2,$3,$4)', [e.id, fr, t, i + 1]);
    } else {
      const fr = FREQS.includes(req.body.freq) ? req.body.freq : fail(400, 'Pick daily, weekly or monthly');
      const list = (Array.isArray(req.body.items) ? req.body.items : []).map((t) => String(t || '').trim().slice(0, 120)).filter(Boolean);
      if (list.length > 40) fail(400, 'Keep a checklist to 40 items or fewer');
      await pool.query('DELETE FROM equipment_items WHERE equipment_id=$1 AND freq=$2', [e.id, fr]);
      for (const [i, t] of list.entries()) await pool.query('INSERT INTO equipment_items (equipment_id, freq, text, position) VALUES ($1,$2,$3,$4)', [e.id, fr, t, i + 1]);
    }
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));

  // Services by hours / miles.
  app.post('/api/equipment/:id/services', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const e = await machineOf(req, req.params.id);
    if (e.meter_type === 'none') fail(400, 'Set this machine to track hours or miles first');
    const name = text(req.body.name, 'Service', { max: 80 });
    const every = Math.round(Number(req.body.every));
    if (!(every > 0 && every <= 1000000)) fail(400, `How many ${e.meter_type} between services?`);
    const lastMeter = req.body.last_meter === '' || req.body.last_meter == null ? e.meter : Math.max(0, Math.round(Number(req.body.last_meter) || 0));
    await pool.query('INSERT INTO equipment_services (equipment_id, name, every, last_meter, last_on) VALUES ($1,$2,$3,$4,CURRENT_DATE)', [e.id, name, every, lastMeter]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));
  app.delete('/api/equipment/:id/services/:sid', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const e = await machineOf(req, req.params.id);
    await pool.query('DELETE FROM equipment_services WHERE id=$1 AND equipment_id=$2', [req.params.sid, e.id]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));
  // Mark a service done (at the current reading, or the one typed).
  app.post('/api/equipment/:id/services/:sid/done', ...J, wrap(async (req, res) => {
    const e = await machineOf(req, req.params.id);
    const s = (await pool.query('SELECT * FROM equipment_services WHERE id=$1 AND equipment_id=$2', [req.params.sid, e.id])).rows[0] || fail(404, 'Service not found');
    const at = req.body.meter === '' || req.body.meter == null ? e.meter : Math.max(0, Math.round(Number(req.body.meter) || 0));
    const note = text(req.body.note, 'Note', { required: false, max: 300 }) || null;
    await pool.query('UPDATE equipment_services SET last_meter=$1, last_on=CURRENT_DATE WHERE id=$2', [at, s.id]);
    if (at > e.meter) await pool.query('UPDATE equipment SET meter=$1 WHERE id=$2', [at, e.id]);
    await pool.query(`INSERT INTO equipment_log (equipment_id, kind, text, meter, user_id, by_name) VALUES ($1,'service',$2,$3,$4,$5)`,
      [e.id, `${s.name} done${note ? ' · ' + note : ''}`, at, req.user.id, req.user.name]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));

  // Where it is: on a job, and optionally with a crew on that job. No job = in the yard.
  app.put('/api/equipment/:id/place', ...J, wrap(async (req, res) => {
    const e = await machineOf(req, req.params.id);
    let job = null, crew = null;
    if (req.body.job_id) {
      job = (await pool.query('SELECT id, job_number, name, closed_at FROM jobs WHERE id=$1 AND business_id=$2', [req.body.job_id, req.user.business_id])).rows[0] || fail(404, 'Job not found');
      if (job.closed_at) fail(400, 'That job is closed');
      if (req.body.crew_id) crew = (await pool.query('SELECT id, trade, name FROM job_crews WHERE id=$1 AND job_id=$2', [req.body.crew_id, job.id])).rows[0] || fail(404, 'That crew is not on this job');
    }
    await pool.query('UPDATE equipment SET job_id=$1, crew_id=$2 WHERE id=$3', [job ? job.id : null, crew ? crew.id : null, e.id]);
    const where = job ? `Job #${job.job_number} ${job.name}${crew ? ' · ' + crew.trade + (crew.name ? ' (' + crew.name + ')' : '') : ''}` : 'the yard';
    await pool.query(`INSERT INTO equipment_log (equipment_id, kind, text, user_id, by_name) VALUES ($1,'move',$2,$3,$4)`, [e.id, `Moved to ${where}`, req.user.id, req.user.name]);
    if (job) await histLog(job.id, req.user.id, req.user.name, `Equipment on site: ${e.name}${e.unit_no ? ' #' + e.unit_no : ''}${crew ? ' (with ' + crew.trade + ')' : ''}`);
    if (e.job_id && (!job || e.job_id !== job.id)) await histLog(e.job_id, req.user.id, req.user.name, `Equipment left the job: ${e.name}`);
    notify(req.user.business_id, { type: 'equipment' });
    if (job) notify(req.user.business_id, { type: 'job', id: job.id });
    res.json({ ok: true });
  }));

  // Office decides after a ❌: Down (out of service), Fixed / back in service, or note.
  app.put('/api/equipment/:id/status', ...J, wrap(async (req, res) => {
    needManager(req.user);
    const e = await machineOf(req, req.params.id);
    const st = ['ok', 'attention', 'down'].includes(req.body.status) ? req.body.status : fail(400, 'Pick a status');
    const note = text(req.body.note, 'Note', { required: st === 'down', max: 300 }) || null;
    await pool.query('UPDATE equipment SET status=$1, status_note=$2, status_at=now() WHERE id=$3', [st, st === 'ok' ? null : note || e.status_note, e.id]);
    await pool.query(`INSERT INTO equipment_log (equipment_id, kind, text, user_id, by_name) VALUES ($1,'status',$2,$3,$4)`,
      [e.id, st === 'ok' ? `Back in service${note ? ' · ' + note : ''}` : `${STATUS_NAME[st]}${note ? ' · ' + note : ''}`, req.user.id, req.user.name]);
    notify(req.user.business_id, { type: 'equipment' });
    res.json({ ok: true });
  }));

  // History: checks, services, moves, status changes.
  app.get('/api/equipment/:id/history', ...J, wrap(async (req, res) => {
    const e = await machineOf(req, req.params.id);
    const checks = (await pool.query(`SELECT id, freq, by_name, meter, results, problems, photo_mime IS NOT NULL AS has_photo, note, created_at
      FROM equipment_checks WHERE equipment_id=$1 ORDER BY id DESC LIMIT 200`, [e.id])).rows;
    const log = (await pool.query('SELECT kind, text, meter, by_name, created_at FROM equipment_log WHERE equipment_id=$1 ORDER BY id DESC LIMIT 200', [e.id])).rows;
    res.json({ checks, log });
  }));
  app.get('/api/equipment/:id/checks/:cid/photo', ...J, wrap(async (req, res) => {
    const e = await machineOf(req, req.params.id);
    const p = (await pool.query('SELECT photo_mime, photo FROM equipment_checks WHERE id=$1 AND equipment_id=$2 AND photo IS NOT NULL', [req.params.cid, e.id])).rows[0] || fail(404, 'No photo');
    res.set({ 'Content-Type': p.photo_mime, 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.send(p.photo);
  }));
  // Jobs and their crews to place a machine.
  app.get('/api/equipment/places', ...J, wrap(async (req, res) => {
    const jobs = (await pool.query(`SELECT j.id, j.job_number, j.name, j.customer_name FROM jobs j WHERE j.business_id=$1 AND j.closed_at IS NULL ORDER BY j.updated_at DESC LIMIT 200`,
      [req.user.business_id])).rows;
    const crews = jobs.length ? (await pool.query('SELECT id, job_id, trade, name FROM job_crews WHERE job_id = ANY($1) ORDER BY id', [jobs.map((j) => j.id)])).rows : [];
    res.json(jobs.map((j) => ({ ...j, crews: crews.filter((c) => c.job_id === j.id) })));
  }));
  // On a job ticket.
  async function forJob(bizId, jobId) {
    const b = (await pool.query('SELECT equipment_enabled FROM businesses WHERE id=$1', [bizId])).rows[0];
    if (!b || !b.equipment_enabled) return null;
    return machines(bizId, 'AND e.job_id=$3 AND e.active', [jobId]);
  }

  // ---------- crew link ----------
  async function crewOf(t) {
    if (!/^[0-9a-f]{32}$/.test(String(t || ''))) fail(404, 'Not found');
    const c = (await pool.query(`SELECT c.id, c.job_id, c.trade, c.name, c.equip_on, j.business_id, j.closed_at, b.equipment_enabled
        FROM job_crews c JOIN jobs j ON j.id = c.job_id JOIN businesses b ON b.id = j.business_id WHERE c.packet_token=$1`, [t])).rows[0] || fail(404, 'Not found');
    if (!c.equip_on || !c.equipment_enabled) fail(403, 'Equipment checks are turned off for this link. Ask the office.');
    return c;
  }
  // A crew sees the machines with them, plus machines on their job that aren't with any crew.
  const crewMachines = (c) => machines(c.business_id, 'AND e.active AND e.job_id=$3 AND (e.crew_id=$4 OR e.crew_id IS NULL)', [c.job_id, c.id]);
  async function forCrew(c) {
    if (!c.equip_on || c.closed_at) return [];
    const b = (await pool.query('SELECT equipment_enabled FROM businesses WHERE id=$1', [c.business_id])).rows[0];
    if (!b.equipment_enabled) return [];
    return (await crewMachines(c)).map((m) => ({ id: m.id, name: m.name, unit_no: m.unit_no, kind: m.kind, meter_type: m.meter_type, meter: m.meter,
      status: m.status, status_note: m.status_note, lists: m.lists, services: m.services.filter((s) => s.state !== 'ok').map((s) => ({ name: s.name, next: s.next, state: s.state })) }));
  }
  const crewName = (c) => `${c.trade}${c.name ? ' (' + c.name + ')' : ''}`;
  function photoOf(v) {
    if (!v) return null;
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(v));
    if (!m) fail(400, 'Send a photo (JPEG, PNG or WebP)');
    const buf = Buffer.from(m[2], 'base64');
    if (!buf.length || buf.length > MAX_PHOTO) fail(400, 'That photo is too large');
    if (!((m[1] === 'image/jpeg' && buf[0] === 0xff && buf[1] === 0xd8) || (m[1] === 'image/png' && buf.subarray(0, 4).toString('hex') === '89504e47')
      || (m[1] === 'image/webp' && buf.subarray(8, 12).toString() === 'WEBP'))) fail(400, 'That file is not a photo');
    return { mime: m[1], data: buf };
  }
  app.post('/api/public/crew/:token/equipment/:eid/check', wrap(async (req, res) => {
    const c = await crewOf(req.params.token);
    if (c.closed_at) fail(400, 'This job is closed');
    const m = (await crewMachines(c)).find((x) => x.id === Number(req.params.eid)) || fail(404, 'That machine is not with your crew');
    const freq = FREQS.includes(req.body.freq) ? req.body.freq : fail(400, 'Pick daily, weekly or monthly');
    const items = m.lists[freq].items;
    if (!items.length) fail(400, `${m.name} has no ${FREQ_NAME[freq].toLowerCase()} checklist`);
    const answers = Array.isArray(req.body.results) ? req.body.results : [];
    const results = items.map((it) => {
      const a = answers.find((x) => Number(x.item_id) === it.id);
      if (!a || (a.ok !== true && a.ok !== false)) fail(400, `Answer every item (missing: ${it.text})`);
      const note = String(a.note || '').trim().slice(0, 300);
      if (!a.ok && note.length < 2) fail(400, `Say what's wrong with: ${it.text}`);
      return { item_id: it.id, text: it.text, ok: !!a.ok, note: note || null };
    });
    const problems = results.filter((r) => !r.ok).length;
    let meter = null;
    if (m.meter_type !== 'none') {
      meter = Math.round(Number(req.body.meter));
      if (!(meter >= 0)) fail(400, `Type the ${m.meter_type === 'hours' ? 'hour meter' : 'odometer'} reading`);
      if (meter < m.meter) fail(400, `That reading is lower than the last one (${m.meter.toLocaleString()}). Check the ${m.meter_type === 'hours' ? 'hour meter' : 'odometer'}.`);
      if (meter > m.meter + (m.meter_type === 'hours' ? 2000 : 50000)) fail(400, 'That reading is a big jump from the last one. Check the number.');
    }
    const photo = photoOf(req.body.photo);
    const note = text(req.body.note, 'Note', { required: false, max: 500 }) || null;
    const n = await pool.query(`SELECT count(*)::int AS n FROM equipment_checks WHERE crew_id=$1 AND created_at > now() - interval '1 day'`, [c.id]);
    if (n.rows[0].n >= 60) fail(429, 'That is a lot of checks for one day.');
    await pool.query(`INSERT INTO equipment_checks (equipment_id, freq, crew_id, by_name, meter, results, problems, note, photo_mime, photo)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, [m.id, freq, c.id, crewName(c), meter, JSON.stringify(results), problems, note, photo ? photo.mime : null, photo ? photo.data : null]);
    if (meter != null && meter > m.meter) await pool.query('UPDATE equipment SET meter=$1 WHERE id=$2', [meter, m.id]);
    if (problems && m.status === 'ok') {
      const what = results.filter((r) => !r.ok).map((r) => `${r.text}: ${r.note}`).join('; ').slice(0, 300);
      await pool.query(`UPDATE equipment SET status='attention', status_note=$1, status_at=now() WHERE id=$2`, [what, m.id]);
    }
    await histLog(c.job_id, null, crewName(c) + ' (crew link)', `${FREQ_NAME[freq]} check: ${m.name}${problems ? ` · ⚠ ${problems} problem${problems === 1 ? '' : 's'}` : ' · all OK'}`);
    notify(c.business_id, { type: 'equipment' });
    notify(c.business_id, { type: 'job', id: c.job_id });
    res.json({ ok: true, problems });
  }));

  return { forJob, forCrew, FREQ_NAME };
};

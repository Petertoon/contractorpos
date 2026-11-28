// Progress photos (v1.28): crews document the work from their crew link (/c#token) when the office switches
// "can add progress photos" on for that crew. Photos go into the job's Files (kind 'photo') with the caption,
// who sent them and when. They are office-only until the office ticks "Show customer" on a photo; shown photos
// appear under "Progress photos" on the customer's job link (/j#token).

const MAX_PHOTO = 3.5 * 1024 * 1024;
const CREW_DAILY = 80; // photos per crew link per day

module.exports = function setupProgress(app, deps) {
  const { pool, wrap, fail, text, notify, J } = deps;
  const histLog = (jobId, userId, name, action) => pool.query(
    'INSERT INTO job_history (job_id, user_id, user_name, action) VALUES ($1,$2,$3,$4)', [jobId, userId, name, action]);

  function photoOf(v) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(v || ''));
    if (!m) fail(400, 'Send a photo (JPEG, PNG or WebP)');
    const buf = Buffer.from(m[2], 'base64');
    if (!buf.length) fail(400, 'The photo was empty');
    if (buf.length > MAX_PHOTO) fail(400, 'That photo is too large');
    const ok = (m[1] === 'image/jpeg' && buf[0] === 0xff && buf[1] === 0xd8)
      || (m[1] === 'image/png' && buf.subarray(0, 4).toString('hex') === '89504e47')
      || (m[1] === 'image/webp' && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP');
    if (!ok) fail(400, 'That file is not a photo');
    return { mime: m[1], data: buf };
  }

  // ---------- crew link ----------
  async function crewOf(t) {
    if (!/^[0-9a-f]{32}$/.test(String(t || ''))) fail(404, 'Not found');
    const c = (await pool.query(`SELECT c.id, c.job_id, c.trade, c.name, c.photos_on, j.business_id, j.closed_at
        FROM job_crews c JOIN jobs j ON j.id = c.job_id WHERE c.packet_token=$1`, [t])).rows[0] || fail(404, 'Not found');
    if (!c.photos_on) fail(403, 'Adding photos is turned off for this link. Ask the office.');
    return c;
  }
  const crewName = (c) => `${c.trade}${c.name ? ' (' + c.name + ')' : ''}`;

  app.post('/api/public/crew/:token/photos', wrap(async (req, res) => {
    const c = await crewOf(req.params.token);
    if (c.closed_at) fail(400, 'This job is closed. Send the photos to the office.');
    const p = photoOf(req.body.photo);
    const caption = text(req.body.caption, 'Caption', { required: false, max: 200 }) || null;
    const n = await pool.query(`SELECT count(*)::int AS n FROM job_files WHERE sent_by_crew_id=$1 AND created_at > now() - interval '1 day'`, [c.id]);
    if (n.rows[0].n >= CREW_DAILY) fail(429, 'That is a lot of photos for one day. Send the rest tomorrow or to the office.');
    const stamp = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const name = `Progress ${stamp} · ${c.trade}`.slice(0, 120) + (p.mime === 'image/png' ? '.png' : p.mime === 'image/webp' ? '.webp' : '.jpg');
    const r = await pool.query(`INSERT INTO job_files (job_id, business_id, kind, name, mime, data, size_bytes, caption, sent_by_crew_id, sent_by_name)
        VALUES ($1,$2,'photo',$3,$4,$5,$6,$7,$8,$9) RETURNING id`, [c.job_id, c.business_id, name, p.mime, p.data, p.data.length, caption, c.id, crewName(c)]);
    // One history line per batch: the phone says how many it is sending with the first photo.
    if (req.body.first) {
      const count = Math.max(1, Math.min(50, Number(req.body.count) || 1));
      await histLog(c.job_id, null, crewName(c) + ' (crew link)', `Progress photo${count === 1 ? '' : 's'} added: ${count}${caption ? ' · ' + caption : ''}`);
    }
    notify(c.business_id, { type: 'job', id: c.job_id });
    res.json({ id: r.rows[0].id });
  }));
  app.get('/api/public/crew/:token/photos/:fid', wrap(async (req, res) => {
    const c = await crewOf(req.params.token);
    const r = await pool.query('SELECT mime, data FROM job_files WHERE id=$1 AND sent_by_crew_id=$2', [req.params.fid, c.id]);
    const f = r.rows[0] || fail(404, 'Not found');
    res.set({ 'Content-Type': f.mime, 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
    res.send(f.data);
  }));

  // ---------- office: show / hide a photo on the customer's job link ----------
  app.put('/api/jobs/:id/files/:fid/customer', ...J, wrap(async (req, res) => {
    const r = await pool.query(`UPDATE job_files SET show_customer=$1 WHERE id=$2 AND job_id=$3 AND business_id=$4 AND kind='photo' RETURNING id, name`,
      [!!req.body.show, req.params.fid, req.params.id, req.user.business_id]);
    if (!r.rows.length) fail(404, 'Photo not found');
    notify(req.user.business_id, { type: 'job', id: Number(req.params.id) });
    res.json({ ok: true });
  }));
  app.put('/api/jobs/:id/files/:fid/caption', ...J, wrap(async (req, res) => {
    const caption = text(req.body.caption, 'Caption', { required: false, max: 200 }) || null;
    const r = await pool.query(`UPDATE job_files SET caption=$1 WHERE id=$2 AND job_id=$3 AND business_id=$4 RETURNING id`,
      [caption, req.params.fid, req.params.id, req.user.business_id]);
    if (!r.rows.length) fail(404, 'File not found');
    res.json({ ok: true });
  }));

  // ---------- customer link ----------
  app.get('/api/public/job/:token/photos/:fid', wrap(async (req, res) => {
    if (!/^[0-9a-f]{32}$/.test(String(req.params.token || ''))) fail(404, 'Not found');
    const r = await pool.query(`SELECT f.mime, f.data FROM job_files f JOIN jobs j ON j.id = f.job_id
        WHERE j.share_token=$1 AND f.id=$2 AND f.kind='photo' AND f.show_customer`, [req.params.token, req.params.fid]);
    const f = r.rows[0] || fail(404, 'Not found');
    res.set({ 'Content-Type': f.mime, 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.send(f.data);
  }));

  return {
    crewPhotos: async (crewId) => (await pool.query(
      'SELECT id, caption, created_at FROM job_files WHERE sent_by_crew_id=$1 ORDER BY id DESC LIMIT 60', [crewId])).rows,
    customerPhotos: async (jobId) => (await pool.query(
      `SELECT id, caption, created_at FROM job_files WHERE job_id=$1 AND kind='photo' AND show_customer ORDER BY created_at, id`, [jobId])).rows,
  };
};

// Receipt snapping, shared by the job ticket, the phone page (/snap) and the crew page (/c).
// Takes the picture with the phone camera, shrinks it to a small JPEG (fast on a weak signal),
// asks Claude to read store/date/total when that's available, and gives back the values to save.
(function () {
  const t = (s, v) => (window.I18N ? window.I18N.t(s, v) : s); // crew pages load /i18n.js; office pages stay English
  const CATS = [['materials', 'Materials'], ['fuel', 'Fuel'], ['rental', 'Equipment rental'], ['tools', 'Tools'], ['fees', 'Permits / fees'], ['other', 'Other']];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // Phone photos are 3–12 MB; a receipt reads fine at 1600 px. Returns a JPEG data URL.
  function shrink(file, max = 1600) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type || 'image/')) { reject(new Error(t('Choose a photo of the receipt'))); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        let q = 0.82, out = c.toDataURL('image/jpeg', q);
        while (out.length > 2.6e6 && q > 0.4) { q -= 0.12; out = c.toDataURL('image/jpeg', q); }
        resolve(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That picture couldn't be opened. Try taking it again.")); };
      img.src = url;
    });
  }

  function formHtml(o = {}) {
    const v = o.values || {};
    return `<div class="rk">
      <input type="file" accept="image/*" capture="environment" class="rk-file" hidden>
      <button type="button" class="rk-snap">${v.has_photo || v.photo_url ? t('📸 Retake picture') : t('📸 Take picture of receipt')}</button>
      <div class="rk-prev"${v.photo_url ? '' : ' hidden'}>${v.photo_url ? `<img src="${esc(v.photo_url)}" alt="Receipt">` : ''}</div>
      <div class="rk-msg"></div>
      <div class="rk-grid">
        <div><label>${t('Total paid')}</label><input name="rk_amount" inputmode="decimal" placeholder="0.00" value="${v.amount_cents ? (v.amount_cents / 100).toFixed(2) : ''}"></div>
        <div><label>${t('Date')}</label><input name="rk_date" type="date" value="${esc(v.spent_on || today())}"></div>
      </div>
      <label>${t('Store')}</label><input name="rk_vendor" maxlength="80" placeholder="${t('Home Depot, supply house, gas station…')}" value="${esc(v.vendor || '')}">
      <label>${t('What for')}</label><select name="rk_cat">${CATS.map(([k, n]) => `<option value="${k}" ${(v.category || 'materials') === k ? 'selected' : ''}>${t(n)}</option>`).join('')}</select>
      <label>${t('Note')}</label><input name="rk_note" maxlength="300" placeholder="${t('Extra wire for the shop, fuel for the skid steer…')}" value="${esc(v.note || '')}">
    </div>`;
  }

  // root: element holding formHtml(). opts: { readUrl, canRead, postJson(url, body) -> Promise<json> }
  function wire(root, opts) {
    const $ = (s) => root.querySelector(s);
    let photo = null, readByClaude = false, busy = false;
    const msg = (t, kind) => { const m = $('.rk-msg'); m.textContent = t || ''; m.className = 'rk-msg' + (kind ? ' ' + kind : ''); };
    $('.rk-snap').onclick = () => $('.rk-file').click();
    $('.rk-file').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        busy = true; msg(t('Getting the picture ready…'));
        photo = await shrink(f);
        $('.rk-prev').innerHTML = `<img src="${photo}" alt="Receipt">`; $('.rk-prev').hidden = false;
        $('.rk-snap').textContent = t('📸 Retake picture');
        readByClaude = false;
        if (opts.canRead && opts.readUrl) {
          msg(t('🤖 Claude is reading the receipt…'));
          try {
            const r = await opts.postJson(opts.readUrl, { photo });
            if (r.amount_cents) root.querySelector('[name=rk_amount]').value = (r.amount_cents / 100).toFixed(2);
            if (r.vendor) root.querySelector('[name=rk_vendor]').value = r.vendor;
            if (r.spent_on) root.querySelector('[name=rk_date]').value = r.spent_on;
            if (r.category) root.querySelector('[name=rk_cat]').value = r.category;
            if (r.summary && !root.querySelector('[name=rk_note]').value && r.summary !== 'not readable') root.querySelector('[name=rk_note]').value = r.summary;
            readByClaude = true;
            msg(t('✓ Claude filled it in. Check the total, then save.'), 'ok');
          } catch (err) { msg(err.message + t(' Type the total below.'), 'bad'); }
        } else msg('');
        const a = root.querySelector('[name=rk_amount]'); if (!a.value) a.focus();
      } catch (err) { msg(err.message, 'bad'); } finally { busy = false; }
    };
    return {
      get busy() { return busy; },
      hasPhoto: () => !!photo,
      values() {
        const raw = String(root.querySelector('[name=rk_amount]').value || '').replace(/[$,\s]/g, '');
        const n = Number(raw);
        if (!raw || !Number.isFinite(n) || n <= 0) throw new Error(t('Type the receipt total'));
        return { photo, amount_cents: Math.round(n * 100), spent_on: root.querySelector('[name=rk_date]').value,
          vendor: root.querySelector('[name=rk_vendor]').value.trim(), category: root.querySelector('[name=rk_cat]').value,
          note: root.querySelector('[name=rk_note]').value.trim(), read_by_claude: readByClaude };
      },
    };
  }

  // Look shared by all three screens; each page's own input styles still apply.
  const css = document.createElement('style');
  css.textContent = `.rk-snap{display:block;width:100%;padding:16px;font-size:18px;font-weight:800;border-radius:10px;border:2px dashed currentColor;background:transparent;color:inherit;cursor:pointer;margin:4px 0 8px}
  .rk-prev{text-align:center;margin-bottom:6px}.rk-prev img{max-width:100%;max-height:300px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.25)}
  .rk-msg{min-height:20px;font-size:14px;font-weight:600}.rk-msg.ok{color:#2f9a4f}.rk-msg.bad{color:#d9534f}
  .rk-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rk input,.rk select{width:100%;box-sizing:border-box}
  .rk input[name=rk_amount]{font-size:20px;font-weight:800}`;
  document.head.appendChild(css);
  window.ReceiptKit = { shrink, formHtml, wire, CATS: Object.fromEntries(CATS) };
})();

window.$ = (s, r = document) => r.querySelector(s);
window.$$ = (s, r = document) => [...r.querySelectorAll(s)];
window.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.money = (n, cur = 'USD') => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 2 }).format(n || 0); } catch { return cur + ' ' + (n || 0); } };
window.ago = (iso) => { if (!iso) return '—'; const s = (Date.now() - new Date(iso)) / 1000; if (s < 45) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'; return Math.floor(s / 86400) + 'd ago'; };
window.toast = (msg) => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2400); };
window.copy = async (text, msg = 'Copied') => { try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast(msg); };
window.countUp = (el, to, cur) => { const t0 = performance.now(), d = 800; const f = (t) => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = cur ? money(to * e, cur) : Math.round(to * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
window.COLORS = ['#0f766e', '#0369a1', '#c2410c', '#a16207', '#6d28d9', '#be123c', '#3f6212'];
window.reveal = (root = document) => {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv:not(.in)', root).forEach((el) => io.observe(el));
};
document.addEventListener('pointermove', (e) => {
  const c = e.target.closest?.('.glow'); if (!c) return;
  const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
});
window.LOGO = `<b><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12l5 5L21 6"/></svg></b>Handshake`;

window.donutSVG = function (slices, gid, center) {
  const size = 168, r = 56, cx = 84, cy = 84, C = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let off = 0;
  const arcs = slices.filter((s) => s.value > 0).map((sl, i) => {
    const len = (sl.value / total) * C;
    const gap = slices.filter((s) => s.value > 0).length > 1 ? 3 : 0;
    const dash = Math.max(0, len - gap);
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${sl.color || COLORS[i % COLORS.length]}" stroke-width="16" stroke-dasharray="${dash} ${C - dash}" stroke-dashoffset="${-off}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(sl.label)}</title></circle>`;
    off += len;
    return el;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="${esc(gid)}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(48,36,22,.08)" stroke-width="16"/>${arcs}<text class="mid" x="${cx}" y="${cy + 2}" text-anchor="middle">${esc(center || '')}</text></svg>`;
};

window.areaSVG = function (buckets, gid) {
  const w = 360, h = 132, padX = 6, base = h - 16;
  const max = Math.max(1, ...buckets.map((b) => b.n));
  const step = (w - padX * 2) / Math.max(1, buckets.length - 1);
  const xy = buckets.map((b, i) => [padX + i * step, 12 + (1 - b.n / max) * (base - 20)]);
  const line = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${xy.at(-1)[0].toFixed(1)},${base} L${xy[0][0].toFixed(1)},${base} Z`;
  const dots = xy.map((p, i) => buckets[i].n ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="#0f766e"/>` : '').join('');
  const labs = [0, buckets.length - 1].map((i) => `<text x="${xy[i][0].toFixed(1)}" y="${h}" text-anchor="${i ? 'end' : 'start'}">${esc(buckets[i].label)}</text>`).join('');
  return `<svg viewBox="0 0 ${w} ${h + 4}" class="area" role="img" aria-label="${esc(gid)}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f766e" stop-opacity=".38"/><stop offset="1" stop-color="#0f766e" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#${gid})"/><path d="${line}" fill="none" stroke="#0f766e" stroke-width="2.2"/>${dots}${labs}</svg>`;
};

window.hbars = function (rows) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return `<div class="hbars">${rows.map((r) => `<div class="hb"><div class="hb-top"><span>${esc(r.label)}</span><b>${r.display}</b></div><div class="hb-track"><i style="width:${Math.max(2, (r.value / max) * 100)}%;background:${r.color}"></i></div></div>`).join('')}</div>`;
};

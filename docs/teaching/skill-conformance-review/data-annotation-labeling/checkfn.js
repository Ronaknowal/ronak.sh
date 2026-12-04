((svg) => {
  const out = [];
  const sr = svg.getBoundingClientRect();
  if (!sr.width) return { issues: [], minFs: 99, minWhere: '' };
  const name = (svg.getAttribute('aria-label') || '').slice(0, 40);
  const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); const ctm = t.getScreenCTM(); const fs = parseFloat(getComputedStyle(t).fontSize) * (ctm ? Math.hypot(ctm.a, ctm.b) : 1); return { t, r, s: t.textContent.trim(), fs }; }).filter((x) => x.r.width > 0 && getComputedStyle(x.t).visibility !== 'hidden');
  let minFs = 99, minWhere = '';
  for (const x of texts) {
    if (x.fs < minFs) { minFs = x.fs; minWhere = `"${x.s.slice(0, 20)}" in ${name}`; }
    if (x.fs < 11.95) out.push(`small ${x.fs.toFixed(1)}px "${x.s.slice(0, 20)}" in ${name}`);
    if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside "${x.s.slice(0, 20)}" in ${name}`);
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i].r, b = texts[j].r;
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (ox > 1 && oy > 2) out.push(`overlap "${texts[i].s.slice(0, 15)}"|"${texts[j].s.slice(0, 15)}" in ${name}`);
  }
  const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter((m) => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && c.visibility !== 'hidden' && c.display !== 'none' && parseFloat(c.strokeOpacity) > 0.05 && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
  for (const m of marks) {
    let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
    const ctm = m.getScreenCTM(); if (!ctm || !len) continue;
    const scale = Math.hypot(ctm.a, ctm.b);
    const step = Math.max(0.5 / scale, len / 4000);
    const sw = parseFloat(getComputedStyle(m).strokeWidth) * scale / 2;
    const hit = new Map();
    for (let s = 0; s <= len; s += step) {
      const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
      for (const tx of texts) { const r = tx.r; const iy = r.height * 0.2; if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1); }
    }
    for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName} through "${s.slice(0, 25)}" (${n}) in ${name}`);
  }
  const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter((m) => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && c.visibility !== 'hidden' && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
  for (const m of fills) {
    const b = m.getBoundingClientRect(); if (!b.width || !b.height) continue;
    for (const tx of texts) {
      const r = tx.r; const iy = r.height * 0.2; const top = r.top + iy, bot = r.bottom - iy;
      const ox = Math.min(b.right, r.right - 1) - Math.max(b.left, r.left + 1), oy = Math.min(b.bottom, bot) - Math.max(b.top, top);
      const contains = b.left <= r.left && b.right >= r.right && b.top <= top && b.bottom >= bot;
      if (ox > 0.5 && oy > 0.5 && !contains) out.push(`fill ${m.tagName} over "${tx.s.slice(0, 25)}" (${ox.toFixed(1)}x${oy.toFixed(1)}) in ${name}`);
    }
  }
  return { issues: [...new Set(out)], minFs, minWhere };
})

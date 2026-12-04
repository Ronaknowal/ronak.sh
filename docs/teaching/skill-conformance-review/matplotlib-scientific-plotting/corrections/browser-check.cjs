// node check.cjs <outdir> [shots]
// 32px default font; at 1280/390/768: per drawing min text px (SVG + HTML, charts via 13pt*w/324),
// every select/button state of each lab: stroke-through-text, SVG text overlaps, SVG text outside viewBox,
// word breaks, page overflow; raw-token and undefined/NaN scan; screenshots of every drawing/state when [shots].
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const outdir = process.argv[2]; const shots = process.argv[3] === 'shots';
const URL = 'http://localhost:5976/learn/topic/matplotlib-scientific-plotting';
const CHECK = (root) => {
  const hits = []; const sizes = [];
  const range = document.createRange(); const textRects = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const p = n.parentElement; if (!p || p.closest('button, select, option, pre, .nt-lab-label')) continue;
    const cs = getComputedStyle(p); if (cs.visibility === 'hidden') continue;
    let px = parseFloat(cs.fontSize);
    if (p instanceof SVGElement) { const m = p.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
    sizes.push([+px.toFixed(2), n.textContent.trim().slice(0, 20)]);
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) if (r.width > 2 && r.height > 2) textRects.push({ r, s: n.textContent.trim().slice(0, 24), svg: p instanceof SVGElement, el: p });
    // word breaks
    const t = n.textContent; const re = /\S+/g; let m;
    while ((m = re.exec(t))) { if (m[0].length < 2) continue; const tops = new Set();
      for (let i = m.index; i < m.index + m[0].length; i++) { range.setStart(n, i); range.setEnd(n, i + 1); const rr = range.getClientRects()[0]; if (rr && rr.width) tops.add(Math.round(rr.top / 4)); }
      if (tops.size > 1) hits.push('word-broken:' + m[0].slice(0, 30)); }
  }
  // strokes through text
  root.querySelectorAll('svg path, svg line, svg polyline').forEach((g) => {
    const cs = getComputedStyle(g);
    if (cs.stroke === 'none' || parseFloat(cs.strokeWidth) === 0 || g.closest('marker, pattern')) return;
    let len = 0; try { len = g.getTotalLength(); } catch (e) { return; }
    const m = g.getScreenCTM(); if (!m || !len) return;
    const n = Math.max(30, Math.ceil(len / 2)); const seen = new Set();
    for (let k = 0; k <= n; k++) { const p = g.getPointAtLength((len * k) / n); const x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f;
      textRects.forEach((t, i) => { if (x > t.r.left + 1.5 && x < t.r.right - 1.5 && y > t.r.top + t.r.height * 0.22 && y < t.r.bottom - t.r.height * 0.18) seen.add(i); }); }
    seen.forEach((i) => hits.push('stroke-through:' + textRects[i].s + ' <' + g.tagName + '>'));
  });
  // SVG shapes (rect/circle) through SVG text, excluding the text's own container rect drawn behind it
  const svgTexts = textRects.filter(t => t.svg);
  root.querySelectorAll('svg circle, svg rect').forEach((s) => {
    if (s.closest('marker, pattern')) return; const cs = getComputedStyle(s); if (cs.fill === 'none' && cs.stroke === 'none') return;
    const b = s.getBoundingClientRect(); if (b.width > 120 || b.height > 120) return;
    svgTexts.forEach(t => { const ix = Math.min(b.right, t.r.right - 1.5) - Math.max(b.left, t.r.left + 1.5), iy = Math.min(b.bottom, t.r.bottom - t.r.height * 0.18) - Math.max(b.top, t.r.top + t.r.height * 0.22);
      if (ix > 0 && iy > 0) { const inside = b.left <= t.r.left && b.right >= t.r.right && b.top <= t.r.top && b.bottom >= t.r.bottom; if (!inside) hits.push('shape-over-text:' + t.s + ' <' + s.tagName + '>'); } });
  });
  // SVG text overlap and outside svg box
  for (let i = 0; i < svgTexts.length; i++) {
    const a = svgTexts[i]; const svg = a.el.ownerSVGElement.getBoundingClientRect();
    if (a.r.left < svg.left - 1 || a.r.right > svg.right + 1 || a.r.top < svg.top - 1 || a.r.bottom > svg.bottom + 1) hits.push('outside-svg:' + a.s);
    for (let j = i + 1; j < svgTexts.length; j++) { const b = svgTexts[j];
      const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ix > 1 && iy > 2) hits.push('text-overlap:' + a.s + ' / ' + b.s); }
  }
  const txt = root.innerText || '';
  for (const w of ['undefined', 'null', 'NaN', 'Infinity']) if (new RegExp('\\b' + w + '\\b').test(txt)) hits.push('literal:' + w);
  sizes.sort((x, y) => x[0] - y[0]);
  return { hits: [...new Set(hits)], min: sizes[0] };
};
(async () => {
  fs.mkdirSync(outdir, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const report = [];
  for (const [w, h] of [[1280, 900], [390, 844], [768, 1024]]) {
    const page = await ctx.newPage(); const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
    await page.setViewportSize({ width: w, height: h });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(40); if (done) break; }
    await page.waitForTimeout(800);
    await page.evaluate(async () => { for (const i of document.querySelectorAll('.lesson-plot img')) { i.loading = 'eager'; i.scrollIntoView(); try { await i.decode(); } catch (e) {} } });
    const meta = await page.evaluate(() => {
      const main = document.querySelector('main'); const t = main.innerText;
      const raw = (t.match(/[_^{}]|\\[a-z]+/g) || []);
      const ctx = []; const re = /\S*[_^{}\\]\S*/g; let m; while ((m = re.exec(t))) ctx.push(m[0]);
      const imgs = [...document.querySelectorAll('.lesson-plot img')].map(i => ({ src: i.getAttribute('src').split('/').pop(), w: +i.getBoundingClientRect().width.toFixed(1), minPx: +(13 * i.getBoundingClientRect().width / 324).toFixed(2), complete: i.complete && i.naturalWidth > 0 }));
      return { html: getComputedStyle(document.documentElement).fontSize, prose: getComputedStyle(document.querySelector('main p')).fontSize, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, rawTokenContexts: [...new Set(ctx)].slice(0, 60), imgs };
    });
    const roots = await page.$$('main figure.plot-fig, main [data-live-exploration]');
    const rootsOut = [];
    for (let ri = 0; ri < roots.length; ri++) {
      const root = roots[ri]; if (await root.evaluate(e => !!e.parentElement.closest('[data-live-exploration], figure.plot-fig'))) continue;
      await root.scrollIntoViewIfNeeded(); await page.waitForTimeout(100);
      const name = await root.evaluate(e => e.getAttribute('data-investigation') || (e.getAttribute('aria-label') || '').slice(0, 30));
      const selects = await root.$$('select'); const opts = [];
      for (const s of selects) opts.push(await s.evaluate(e => [...e.options].map(o => o.value)));
      let combos = [[]]; for (const o of opts) combos = combos.flatMap(c => o.map(v => [...c, v]));
      const buttons = (await root.$$('button')); const btnNames = []; for (const b of buttons) btnNames.push((await b.textContent()).trim());
      const states = [];
      const rec = async (label) => { await page.waitForTimeout(80); const r = await root.evaluate(CHECK); const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); states.push({ label, min: r.min, hits: r.hits, overflow: ov });
        if (shots) await root.screenshot({ path: path.join(outdir, `w${w}-${String(ri).padStart(2, '0')}-${name.replace(/[^a-z0-9]+/gi, '_').slice(0, 24)}-${label.replace(/[^a-z0-9]+/gi, '_').slice(0, 30)}.png`) }); };
      for (const combo of combos) {
        let ok = true; for (let k = 0; k < selects.length; k++) { try { await selects[k].selectOption(combo[k], { timeout: 1500 }); } catch (e) { ok = false; } }
        if (!ok) continue;
        const toggles = btnNames.filter(n => !/^reset/i.test(n));
        if (toggles.length) { for (const t of toggles) { await root.$$('button').then(bs => bs[btnNames.indexOf(t)].click()); await rec(combo.join(',') + ' ' + t); } }
        else await rec(combo.join(',') || 'static');
      }
      const reset = btnNames.findIndex(n => /^reset/i.test(n)); if (reset >= 0) { await (await root.$$('button'))[reset].click(); await rec('after-reset'); }
      const mins = states.map(s => s.min && s.min[0]).filter(Boolean);
      rootsOut.push({ name, states: states.length, minPx: Math.min(...mins), minText: states.find(s => s.min && s.min[0] === Math.min(...mins))?.min[1], problems: states.filter(s => s.hits.length || s.overflow > 0).map(s => ({ label: s.label, hits: s.hits, overflow: s.overflow })) });
    }
    report.push({ w, ...meta, errors, roots: rootsOut });
    if (shots) { const imgs = await page.$$('.lesson-plot'); for (let k = 0; k < imgs.length; k++) { await imgs[k].scrollIntoViewIfNeeded().catch(() => {}); if (await imgs[k].isVisible()) await imgs[k].screenshot({ path: path.join(outdir, `w${w}-chart-${k}.png`) }); } }
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(outdir, 'check.json'), JSON.stringify(report, null, 1));
  for (const r of report) { console.log(`== ${r.w}px html ${r.html} prose ${r.prose} overflow ${r.overflow} errors ${r.errors.length}`); console.log('  charts min px:', r.imgs.map(i => i.src.replace('.svg', '') + ' ' + i.minPx + (i.complete ? '' : ' (not loaded)')).join(', '));
    for (const o of r.roots) { console.log(`  ${o.name} states ${o.states} min ${o.minPx} (${o.minText})`); for (const p of o.problems) console.log('     !', p.label, p.overflow ? 'overflow ' + p.overflow : '', p.hits.join(' ; ')); } }
  console.log('raw-token contexts (1280):', JSON.stringify(report[0].rawTokenContexts));
})();

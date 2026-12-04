// node sweep.cjs <outdir> [shots]
// Every figure and lab of arrays-strings-hash-maps at 1280/390/768 with a real 32 px default font.
// States: every select-option combination, every Next step to the end, every other button once, plus the
// longest parity input. Checks: smallest rendered label, SVG text vs text / rect edges / strokes, text
// outside its SVG, HTML text crossing its bordered box, horizontal overflow, literal undefined/NaN/etc.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [outdir, shots] = process.argv.slice(2);
const URL = 'http://localhost:5979/learn/topic/arrays-strings-hash-maps';
const ROOTS = '.am-figure, .lesson-lab, .bitwise-lab, .bitwise-figure';

const CHECK = (root) => {
  const hits = [];
  let min = 1e9, minS = '';
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const p = n.parentElement; if (!p || p.closest('select, option, pre, .am-sr, .nt-lab-label')) continue;
    const r = p.getBoundingClientRect(); if (!r.width) continue;
    let px = parseFloat(getComputedStyle(p).fontSize);
    if (p.closest('svg')) { const m = p.getScreenCTM && p.getScreenCTM(); if (m) px = px * Math.hypot(m.a, m.b); }
    if (px < min) { min = px; minS = n.textContent.trim().slice(0, 24); }
    if (px < 12) hits.push('below-12px:' + n.textContent.trim().slice(0, 24) + ' ' + px.toFixed(1));
    if (!p.closest('svg')) {
      let box = null;
      for (let a = p; a && a !== root.parentElement; a = a.parentElement) { const cs = getComputedStyle(a); if (parseFloat(cs.borderRightWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0) { box = a; break; } }
      if (box) { const br = box.getBoundingClientRect(); range.selectNodeContents(n); for (const t of range.getClientRects()) { if (t.width < 2) continue; if (t.right > br.right + 0.5 || t.left < br.left - 0.5) hits.push('html-text-crosses-box:' + n.textContent.trim().slice(0, 24)); } }
    }
  }
  for (const svg of root.querySelectorAll('svg')) {
    const sb = svg.getBoundingClientRect();
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && getComputedStyle(t).visibility !== 'hidden').map(t => ({ t, r: t.getBoundingClientRect(), s: t.textContent.trim().slice(0, 22) }));
    const rects = [...svg.querySelectorAll('rect')].map(e => e.getBoundingClientRect());
    const shrink = (r, d) => ({ left: r.left + d, right: r.right - d, top: r.top + d, bottom: r.bottom - d });
    const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    for (const a of texts) {
      if (a.r.left < sb.left - 1 || a.r.right > sb.right + 1 || a.r.top < sb.top - 1 || a.r.bottom > sb.bottom + 1) hits.push('text-outside-svg:' + a.s);
      const g = shrink(a.r, 2);
      for (const b of texts) if (a !== b && a.t.compareDocumentPosition(b.t) & Node.DOCUMENT_POSITION_FOLLOWING && !a.t.contains(b.t) && !b.t.contains(a.t) && inter(g, shrink(b.r, 2)) > 1) hits.push('text-text:' + a.s + ' / ' + b.s);
      const cx = (a.r.left + a.r.right) / 2, cy = (a.r.top + a.r.bottom) / 2;
      for (const r of rects) {
        const inside = cx > r.left && cx < r.right && cy > r.top && cy < r.bottom;
        if (inside && (g.left < r.left || g.right > r.right || g.top < r.top || g.bottom > r.bottom)) hits.push('text-crosses-own-rect:' + a.s);
        if (!inside && inter(g, r) > 2) hits.push('text-overlaps-rect:' + a.s);
      }
    }
    for (const el of svg.querySelectorAll('path, line, polyline')) {
      if (el.closest('marker, defs')) continue;
      const cs = getComputedStyle(el); if (cs.stroke === 'none' || !el.getTotalLength) continue;
      const m = el.getScreenCTM(); const L = el.getTotalLength();
      for (let d = 0; d <= L; d += 2) {
        const pt = el.getPointAtLength(d); const x = m.a * pt.x + m.c * pt.y + m.e, y = m.b * pt.x + m.d * pt.y + m.f;
        const hit = texts.find(a => { const g = shrink(a.r, 1.5); return x > g.left && x < g.right && y > g.top && y < g.bottom; });
        if (hit) { hits.push('stroke-through-text:' + hit.s); break; }
      }
    }
  }
  if (root.scrollWidth > root.clientWidth + 1) hits.push('root-overflow ' + root.scrollWidth + '>' + root.clientWidth);
  if (document.documentElement.scrollWidth > window.innerWidth + 1) hits.push('page-overflow');
  const txt = root.innerText;
  for (const w of ['undefined', 'NaN', 'Infinity', 'null']) if (new RegExp('\\b' + w + '\\b').test(txt)) hits.push('literal:' + w);
  hits.push('MIN ' + min.toFixed(1) + ' ' + minS);
  return [...new Set(hits)];
};

(async () => {
  fs.mkdirSync(outdir, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile'), { channel: 'msedge' });
  const out = [], mins = {};
  for (const [w, h] of [[1280, 900], [390, 844], [768, 1024]]) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width: w, height: h });
    await page.goto(URL, { waitUntil: 'load' });
    const fontSize = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(40); if (done) break; }
    await page.waitForTimeout(600);
    await page.addStyleTag({ content: 'header, .site-header, [class*="header"] { position: static !important; }' });
    const roots = await page.$$(ROOTS);
    for (let ri = 0; ri < roots.length; ri++) {
      const root = roots[ri];
      const name = await root.evaluate(e => e.id || e.dataset.investigation || (e.querySelector('svg') || e).getAttribute('aria-label')?.slice(0, 30) || e.className);
      const key = `${ri + 1}:${name}`;
      await root.scrollIntoViewIfNeeded();
      await page.waitForTimeout(120);
      let n = 0;
      const record = async (label) => {
        await page.waitForTimeout(60); n++;
        const hits = await root.evaluate(CHECK);
        const minLine = hits.find(x => x.startsWith('MIN'));
        const v = parseFloat(minLine.split(' ')[1]);
        if (!mins[key] || v < mins[key][w]?.v || !mins[key][w]) { mins[key] = mins[key] || {}; if (!mins[key][w] || v < mins[key][w].v) mins[key][w] = { v, s: minLine, state: label }; }
        const real = hits.filter(x => !x.startsWith('MIN'));
        if (real.length) { out.push({ w, root: key, state: label, hits: real }); if (out.filter(o => o.root === key && o.w === w).length <= 2) { try { await root.screenshot({ path: path.join(outdir, `hit-R${ri + 1}-w${w}-${n}.png`) }); } catch (e) {} } }
      };
      if (shots) { try { await root.screenshot({ path: path.join(outdir, `R${ri + 1}-${w}.png`) }); } catch (e) {} }
      const selects = await root.$$('select');
      const opts = [];
      for (const s of selects) opts.push(await s.evaluate(e => [...e.options].filter(o => o.value !== 'custom').map(o => o.value)));
      let combos = [[]];
      for (const o of opts) combos = combos.flatMap(c => o.map(v => [...c, v]));
      for (const combo of combos) {
        let ok = true;
        for (let k = 0; k < selects.length; k++) { try { const has = await selects[k].evaluate((e, v) => [...e.options].some(o => o.value === v), combo[k]); if (!has) { ok = false; break; } await selects[k].selectOption(combo[k]); } catch (e) { ok = false; } }
        if (!ok) continue;
        await record('open ' + combo.join(','));
        const btns = await root.$$('button');
        for (const b of btns) {
          const t = (await b.textContent()).trim();
          if (/^(copy|download)/i.test(t) || /^reset|^restart/i.test(t)) continue;
          if (/^(next|next step)$/i.test(t)) { for (let s = 0; s < 40; s++) { if (await b.isDisabled()) break; await b.click(); await record(combo.join(',') + ' next ' + s); } }
          else if (!/^(back|previous)$/i.test(t) && combo === combos[0]) { if (!(await b.isDisabled())) { await b.click(); await record(combo.join(',') + ' click ' + t.slice(0, 16)); } }
        }
      }
      const input = await root.$('input');
      if (input) {
        await input.fill('255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0');
        await (await root.$('button[type=submit]')).click();
        await record('longest parity input');
        const next = await root.$('xpath=.//button[normalize-space()="Next"]');
        for (let s = 0; s < 14 && next && !(await next.isDisabled()); s++) await next.click();
        await record('longest parity input end');
      }
    }
    out.push({ w, fontSize, errors });
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(outdir, 'sweep.json'), JSON.stringify({ mins, out }, null, 1));
  for (const [k, v] of Object.entries(mins)) console.log(k, Object.entries(v).map(([w, m]) => `${w}:${m.v.toFixed(1)}`).join(' '));
  console.log(out.filter(o => o.hits).map(o => `${o.w} ${o.root} [${o.state}] ${o.hits.join(' ; ')}`).slice(0, 80).join('\n') || 'no hits');
  console.log(out.filter(o => o.fontSize).map(o => `${o.w} font ${o.fontSize} errors ${o.errors.length}`).join('\n'));
})();

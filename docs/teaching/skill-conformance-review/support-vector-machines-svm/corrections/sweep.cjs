// node sweep.cjs <port> <widths e.g. 1280,390,768> [jobs comma list] [--states]
// Per SVM drawing: page overflow, inner scroll, smallest SVG label px, text/text overlap,
// stroke-through-text, text outside its SVG, literal NaN/undefined/null/Infinity.
// With --states it also drives every select option and both ends of every range.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, widthArg = '1280,390,768', jobArg = '', flag] = process.argv.slice(2);
const sizes = { 1280: 900, 390: 844, 768: 1024 };
const only = jobArg && jobArg !== 'all' ? new Set(jobArg.split(',')) : null;
const CHECK = (root) => {
  const issues = [];
  const rr = root.getBoundingClientRect();
  root.querySelectorAll('.svm-flow-table, .svm-flow-fit, .svm-flow-paired, .flow-controls').forEach(el => { if (el.scrollWidth > el.clientWidth + 1) issues.push('scrolls:' + el.className + ' ' + el.scrollWidth + '>' + el.clientWidth); });
  if (root.scrollWidth > root.clientWidth + 1) issues.push('root-scroll ' + root.scrollWidth + '>' + root.clientWidth);
  let min = 99, minText = '';
  root.querySelectorAll('svg.svm-flow-scene').forEach((svg, si) => {
    const sr = svg.getBoundingClientRect();
    if (sr.right > rr.right + 1 || sr.left < rr.left - 1) issues.push(`svg${si}-outside-root`);
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const boxes = texts.map(t => { const r = t.getBoundingClientRect(); return { t: t.textContent.trim().slice(0, 28), r }; });
    texts.forEach((t, i) => { const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (px < min) { min = px; minText = boxes[i].t; }
      const r = boxes[i].r; if (r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) issues.push(`svg${si} text-outside:${boxes[i].t}`);
      if (/NaN|undefined|Infinity|null/.test(t.textContent)) issues.push(`svg${si} literal:${boxes[i].t}`); });
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i].r, b = boxes[j].r, pad = 1;
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > pad && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2 + a.height * .15) issues.push(`svg${si} overlap:${boxes[i].t} | ${boxes[j].t}`); }
    svg.querySelectorAll('line, path, polyline').forEach(g => {
      const cs = getComputedStyle(g); if (cs.stroke === 'none' || parseFloat(cs.strokeWidth) === 0) return; if (g.closest('clipPath, defs')) return;
      let len = 0; try { len = g.getTotalLength(); } catch (e) { return; } const m = g.getScreenCTM(); if (!m || !len) return;
      const n = Math.max(30, Math.ceil(len / 2)), seen = new Set();
      for (let k = 0; k <= n; k++) { const p = g.getPointAtLength(len * k / n), x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f;
        boxes.forEach((b, i) => { const r = b.r; if (x > r.left + 1.5 && x < r.right - 1.5 && y > r.top + r.height * .22 && y < r.bottom - r.height * .18) seen.add(i); }); }
      seen.forEach(i => issues.push(`svg${si} stroke-through:${boxes[i].t}`));
    });
  });
  root.querySelectorAll('p, td, th, dd, dt, .flow-readout, output, label, caption').forEach(el => { if (/\bNaN\b|\bundefined\b|\bInfinity\b|\bnull\b/.test(el.textContent)) issues.push('literal-html:' + el.textContent.slice(0, 60)); });
  return { issues: [...new Set(issues)], min: +min.toFixed(1), minText };
};
(async () => {
  const outdir = path.join(__dirname, 'sweep');
  fs.mkdirSync(outdir, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge', headless: true });
  const results = [];
  for (const w of widthArg.split(',').map(Number)) {
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width: w, height: sizes[w] || 900 });
    await page.goto(`http://localhost:${port}/learn/topic/support-vector-machines-svm`, { waitUntil: 'load' });
    for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (done) break; }
    await page.waitForTimeout(500);
    const fontPx = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    const bodyOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const jobs = await page.$$eval('[data-svm-drawing]', els => els.map(e => e.getAttribute('data-svm-drawing')));
    const record = { w, fontPx, bodyOverflow, drawings: [], errors };
    for (const job of jobs) {
      if (only && !only.has(job)) continue;
      const root = await page.$(`[data-svm-drawing="${job}"]`);
      await root.scrollIntoViewIfNeeded(); await page.waitForTimeout(60);
      const base = await root.evaluate(CHECK);
      const entry = { job, open: base, states: [] };
      if (flag === '--states') {
        const ranges = await root.$$('input[type=range]');
        for (let ri = 0; ri < ranges.length; ri++) for (const end of ['min', 'max']) {
          await ranges[ri].evaluate((el, end) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, el[end]); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, end);
          await page.waitForTimeout(40); const r = await root.evaluate(CHECK); if (r.issues.length || r.min < 12) entry.states.push({ state: `range${ri}=${end}`, ...r });
        }
        const selects = await root.$$('select');
        for (let si = 0; si < selects.length; si++) { const opts = await selects[si].evaluate(e => [...e.options].map(o => o.value));
          for (const o of opts) { const sel = (await root.$$('select'))[si]; if (!sel) break; await sel.selectOption(o); await page.waitForTimeout(40); const r = await root.evaluate(CHECK); if (r.issues.length || r.min < 12) entry.states.push({ state: `select${si}=${o}`, ...r }); } }
        for (const b of await root.$$('button')) { const t = (await b.textContent()).trim(); if (/^(Reset|Apply|Show)/.test(t)) continue; if (/Commit/.test(t)) { for (let k = 0; k < 16 && !(await b.isDisabled()); k++) { await b.click(); await page.waitForTimeout(30); const r = await root.evaluate(CHECK); if (r.issues.length || r.min < 12) entry.states.push({ state: `commit${k}`, ...r }); } } }
        for (const b of await root.$$('button')) { const t = (await b.textContent()).trim(); if (/^Reset/.test(t)) { try { await b.click(); } catch (e) {} } }
      }
      record.drawings.push(entry);
    }
    results.push(record);
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(outdir, `sweep-${widthArg.replace(/,/g, '-')}${flag ? '-states' : ''}.json`), JSON.stringify(results, null, 1));
  for (const r of results) {
    console.log(`== ${r.w}px font ${r.fontPx} bodyOverflow ${r.bodyOverflow} errors ${r.errors.length}`); r.errors.slice(0, 5).forEach(e => console.log('  ERR', e.slice(0, 160)));
    for (const d of r.drawings) { const bad = d.open.issues.length || d.open.min < 12 || d.states.length; if (bad) { console.log(` ${d.job} min ${d.open.min} (${d.open.minText})`); d.open.issues.slice(0, 12).forEach(i => console.log('    ' + i)); d.states.slice(0, 8).forEach(s => console.log(`    [${s.state}] min ${s.min} ${s.issues.slice(0, 6).join(' ; ')}`)); } else console.log(` ${d.job} ok min ${d.open.min}`); }
  }
})();

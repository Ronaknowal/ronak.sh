// node shots.cjs [widths] : screenshots of every NumPy drawing and lab, page overflow, console errors,
// and a sweep of every lab state (selects x buttons x clickable cells) for text outside its svg,
// SVG text overlapping other SVG text, and literal undefined/NaN/null/Infinity in drawings or readouts.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const path = require('path');
const fs = require('fs');
const out = path.join(__dirname, 'shots');
const widths = (process.argv[2] || '1280,390,768').split(',').map(Number);
const URL = 'http://localhost:5974/learn/topic/numpy-arrays-broadcasting-vectorization';
const CHECK = root => {
  const hits = [];
  root.querySelectorAll('svg.np-svg').forEach(svg => {
    const vb = svg.viewBox.baseVal;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const boxes = texts.map(t => { const b = t.getBBox(); return { b, s: t.textContent.trim() }; });
    boxes.forEach(({ b, s }) => { if (b.x < vb.x - 0.5 || b.y < vb.y - 0.5 || b.x + b.width > vb.x + vb.width + 0.5 || b.y + b.height > vb.y + vb.height + 0.5) hits.push('outside-svg:' + s); });
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].b, c = boxes[j].b;
      const ox = Math.min(a.x + a.width, c.x + c.width) - Math.max(a.x, c.x), oy = Math.min(a.y + a.height, c.y + c.height) - Math.max(a.y, c.y);
      if (ox > 1 && oy > 2) hits.push('text-overlap:' + boxes[i].s + ' | ' + boxes[j].s);
    }
  });
  const txt = root.innerText + ' ' + [...root.querySelectorAll('svg')].map(s => s.getAttribute('aria-label') || '').join(' ');
  for (const w of ['undefined', 'null', 'NaN', 'Infinity']) {
    const re = new RegExp('\\b' + w + '\\b', 'g');
    const n = (txt.match(re) || []).length;
    if (n && !(w === 'NaN' && root.closest('[data-np-figure="validity"], [data-np-figure="report"]'))) hits.push('literal:' + w);
  }
  if (/[_^{}]/.test(root.innerText.replace(/X\[[^\]]*\]/g, ''))) { const m = root.innerText.match(/.{0,12}[_^{}].{0,12}/); if (m && !/shares_memory|keepdims|t\[:, None\]/.test(m[0])) hits.push('raw-token:' + m[0]); }
  return [...new Set(hits)];
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const report = [];
  for (const w of widths) {
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : w === 768 ? 1024 : 900 });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelectorAll('body *').forEach(el => { const p = getComputedStyle(el).position; if (p === 'fixed' || p === 'sticky') el.style.position = 'static'; }));
    const base = await page.evaluate(() => ({ html: getComputedStyle(document.documentElement).fontSize, docWidth: document.documentElement.scrollWidth, figures: document.querySelectorAll('.np-fig').length, labs: document.querySelectorAll('[data-investigation^="numpy-"]').length }));
    const entry = { w, ...base, errors, states: 0, hits: [] };
    const figs = await page.$$('.np-fig');
    for (let i = 0; i < figs.length; i++) {
      const name = await figs[i].getAttribute('data-np-figure');
      await figs[i].scrollIntoViewIfNeeded();
      await figs[i].screenshot({ path: path.join(out, `fig-${name}-${w}.png`) });
      const h = await figs[i].evaluate(CHECK); if (h.length) entry.hits.push({ fig: name, h });
    }
    const labs = await page.$$('[data-investigation^="numpy-"]');
    for (const lab of labs) {
      const id = await lab.getAttribute('data-investigation');
      await lab.scrollIntoViewIfNeeded();
      await lab.screenshot({ path: path.join(out, `lab-${id}-${w}-open.png`) });
      const selects = await lab.$$('select');
      const opts = [];
      for (const s of selects) opts.push(await s.evaluate(e => [...e.options].map(o => o.value)));
      let combos = [[]];
      for (const o of opts) combos = combos.flatMap(c => o.map(v => [...c, v]));
      const toggles = await lab.$$('.np-controls button');
      const toggleSets = toggles.length ? [...Array(1 << Math.min(toggles.length, 4)).keys()] : [0];
      for (const combo of combos) {
        for (let k = 0; k < selects.length; k++) await selects[k].selectOption(combo[k]);
        for (const t of toggleSets) {
          if (toggles.length) for (let b = 0; b < toggles.length; b++) if (t & (1 << b)) await toggles[b].click();
          const picks = await lab.$$('.np-pick');
          const n = Math.max(1, picks.length);
          for (let p = 0; p < n; p++) {
            const live = await lab.$$('.np-pick');
            if (live[p]) await live[p].click();
            await page.waitForTimeout(20);
            entry.states++;
            const h = await lab.evaluate(CHECK);
            const dw = await page.evaluate(() => document.documentElement.scrollWidth);
            if (dw > w) h.push('page-overflow:' + dw);
            if (h.length) { entry.hits.push({ lab: id, state: combo.join(',') + ' t' + t + ' p' + p, h }); await lab.screenshot({ path: path.join(out, `hit-${id}-${w}-${entry.hits.length}.png`) }); }
          }
        }
      }
    }
    report.push(entry);
    console.log(JSON.stringify({ ...entry, hits: entry.hits.slice(0, 12) }, null, 1));
    await page.close();
  }
  fs.writeFileSync(path.join(out, 'shots-report.json'), JSON.stringify(report, null, 1));
  await ctx.close();
})();

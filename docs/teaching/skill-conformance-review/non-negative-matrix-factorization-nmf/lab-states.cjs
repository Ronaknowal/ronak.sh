// node states.cjs <width> <out.json>: sweep every lab control (product of each figure's ranges/selects, then Step chains),
// record each reachable state's text, and check every state for marks outside its SVG, label overlaps inside SVGs,
// non-finite words, page overflow and errors. Also saves the learner body text without the practice section.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2] || 390);
const out = process.argv[3] || 'states.json';
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage();
  await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  await page.goto('http://localhost:' + (process.env.PORT || 7018) + '/learn/topic/non-negative-matrix-factorization-nmf', { waitUntil: 'load' });
  await page.waitForTimeout(4000);
  const body = await page.evaluate(() => {
    const art = document.querySelector('.nmf-reader').cloneNode(true);
    art.querySelectorAll('[data-lesson-ending="practice"], .katex-mathml').forEach(e => e.remove());
    art.querySelectorAll('p, li, figcaption, h2, h3, h4, td, th, caption, div, label, output, text').forEach(e => e.append(' \n'));
    return art.textContent;
  });
  fs.writeFileSync(out.replace('.json', '-body.txt'), body);
  const figs = await page.$$eval('figure.nmf-figure', fs_ => fs_.map((f, i) => ({ i, id: f.dataset.nmfFigure, n: f.querySelectorAll('input[type=range],select,button').length })).filter(x => x.n));
  const states = {}; const problems = [];
  const check = async (fi) => page.evaluate((fi) => {
    const f = document.querySelectorAll('figure.nmf-figure')[fi];
    const issues = [];
    const W = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > W + 1) issues.push('page overflow ' + document.documentElement.scrollWidth);
    for (const e of f.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1 && !e.closest('.katex')) { issues.push('wide ' + e.tagName + ' ' + Math.round(r.right)); break; } }
    for (const svg of f.querySelectorAll('svg')) {
      const sr = svg.getBoundingClientRect();
      const texts = [...svg.querySelectorAll('text')].map(t => ({ t: t.textContent, r: t.getBoundingClientRect() })).filter(x => x.r.width);
      for (const x of texts) if (x.r.left < sr.left - 2 || x.r.right > sr.right + 2 || x.r.top < sr.top - 2 || x.r.bottom > sr.bottom + 2) issues.push('text outside svg: ' + x.t);
      for (const m of svg.querySelectorAll('circle,path,polyline,rect,line')) { const r = m.getBoundingClientRect(); if (!r.width && !r.height) continue; if (r.left < sr.left - 8 || r.right > sr.right + 8 || r.top < sr.top - 8 || r.bottom > sr.bottom + 8) { issues.push('mark outside svg ' + m.tagName); break; } }
      for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) { const p = texts[a].r, q = texts[b].r; const ox = Math.min(p.right, q.right) - Math.max(p.left, q.left), oy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (ox > 2 && oy > 2) issues.push('label overlap: ' + texts[a].t + ' / ' + texts[b].t); }
    }
    const text = f.innerText + ' ' + [...f.querySelectorAll('svg text')].map(t => t.textContent).join(' ');
    if (/\b(NaN|undefined|Infinity|null)\b/.test(text)) issues.push('nonfinite word: ' + text.match(/.{0,30}\b(NaN|undefined|Infinity|null)\b.{0,20}/)[0]);
    return { text, issues };
  }, fi);
  for (const fig of figs) {
    if (process.env.ONLY && !process.env.ONLY.split(",").includes(fig.id)) continue;
    const controls = await page.evaluate((fi) => {
      const f = document.querySelectorAll('figure.nmf-figure')[fi];
      return [...f.querySelectorAll('input[type=range],select')].map((c, k) => c.tagName === 'SELECT' ? { k, kind: 'select', values: [...c.options].map(o => o.value), init: c.value } : { k, kind: 'range', values: (() => { const min = +c.min, max = +c.max, st = +c.step || 1; const n = Math.round((max - min) / st); const vals = []; const every = Math.max(1, Math.ceil(n / 40)); for (let i = 0; i <= n; i += every) vals.push(+(min + i * st).toFixed(10)); if (vals[vals.length - 1] !== max) vals.push(max); return vals; })(), init: c.value });
    }, fig.i);
    let combos = [[]];
    for (const c of controls) { const next = []; for (const combo of combos) for (const v of c.values) next.push([...combo, v]); combos = next; if (combos.length > 600) { combos = combos.filter((_, i) => i % Math.ceil(combos.length / 600) === 0); } }
    const set = (vals) => page.evaluate(([fi, vals]) => {
      const f = document.querySelectorAll('figure.nmf-figure')[fi];
      [...f.querySelectorAll('input[type=range],select')].forEach((c, k) => {
        if (vals[k] === undefined || String(c.value) === String(vals[k])) return;
        if (c.tagName === 'SELECT') { c.value = vals[k]; c.dispatchEvent(new Event('change', { bubbles: true })); }
        else { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(c, String(vals[k])); c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }
      });
    }, [fig.i, vals]);
    const seen = new Set();
    const record = async (label) => { const { text, issues } = await check(fig.i); if (!seen.has(text)) { seen.add(text); (states[fig.id] ||= []).push(text); } for (const is of issues) problems.push(fig.id + ' [' + label + '] ' + is); };
    if (controls.length) for (const combo of combos) { await set(combo); await page.waitForTimeout(15); await record(combo.join(',')); }
    else await record('default');
    // Step chains
    const steps = await page.evaluate((fi) => [...document.querySelectorAll('figure.nmf-figure')[fi].querySelectorAll('button')].filter(b => /^step/i.test(b.textContent)).length, fig.i);
    if (steps) {
      for (let s = 0; s < 12; s++) {
        const clicked = await page.evaluate((fi) => { const b = [...document.querySelectorAll('figure.nmf-figure')[fi].querySelectorAll('button')].find(b => /^step/i.test(b.textContent)); if (!b || b.disabled) return false; b.click(); return true; }, fig.i);
        if (!clicked) break; await page.waitForTimeout(30); await record('step' + s);
      }
    }
    await page.evaluate((fi) => { const b = [...document.querySelectorAll('figure.nmf-figure')[fi].querySelectorAll('button')].find(b => /^reset/i.test(b.textContent)); if (b) b.click(); }, fig.i);
    console.log(fig.id, 'states', (states[fig.id] || []).length);
  }
  const uniq = [...new Set(problems)];
  fs.writeFileSync(out, JSON.stringify({ width: w, errors, problems: uniq, states }, null, 1));
  console.log('errors', errors.length, 'problems', uniq.length);
  uniq.slice(0, 80).forEach(p => console.log('  ', p));
  await ctx.close();
})();

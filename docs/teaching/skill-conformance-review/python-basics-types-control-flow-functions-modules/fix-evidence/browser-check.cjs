// Browser check for the Python basics fixes: figure/lab captures, label size vs prose, lab sweeps.
// Usage: node check.cjs <base> <outdir> <profileRoot>
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot] = process.argv.slice(2);
const route = '/learn/topic/python-basics-types-control-flow-functions-modules';
fs.mkdirSync(out, { recursive: true });

const inspect = () => {
  const res = { problems: [] };
  const segs = d => { const m = d.match(/^M[\d.,\s L-]+$/) ? d : null; if (!m) return []; const pts = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(x => [+x[1], +x[2]]); const s = []; for (let i = 1; i < pts.length; i++) s.push([pts[i - 1], pts[i]]); return s; };
  for (const svg of document.querySelectorAll('.python-foundations .pyf-svg')) {
    const host = svg.closest('[data-pyf-figure],[data-python-figure],[data-pyf-lab]');
    const name = host ? (host.dataset.pyfFigure || host.dataset.pythonFigure || host.dataset.pyfLab) : '?';
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), scale = r.width / vb.width;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const boxes = texts.map(t => { const b = t.getBBox(); const ctm = t.getCTM(); const rot = ctm && Math.abs(ctm.b) > 0.5; return { t: t.textContent, rot, x: b.x, y: b.y, w: b.width, h: b.height, el: t }; });
    for (const b of boxes) { if (b.rot) continue; if (b.x < -1 || b.y < -1 || b.x + b.w > vb.width + 1 || b.y + b.h > vb.height + 1) res.problems.push(`${name}: text outside viewBox "${b.t}"`); }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; if (a.rot || c.rot) continue; const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ox > 1 && oy > 2) res.problems.push(`${name}: text overlap "${a.t}" / "${c.t}"`); }
    for (const p of svg.querySelectorAll('path.pyf-ln, path.pyf-tick')) for (const [[x1, y1], [x2, y2]] of segs(p.getAttribute('d'))) for (const b of boxes) { if (b.rot) continue; const minx = Math.min(x1, x2), maxx = Math.max(x1, x2), miny = Math.min(y1, y2), maxy = Math.max(y1, y2); if (maxx > b.x + 1 && minx < b.x + b.w - 1 && maxy > b.y + 2 && miny < b.y + b.h - 2) res.problems.push(`${name}: line through text "${b.t}"`); }
    const sizes = texts.map(t => parseFloat(getComputedStyle(t).fontSize) * scale);
    res[name] = res[name] || []; res[name].push({ min: Math.min(...sizes).toFixed(1), max: Math.max(...sizes).toFixed(1) });
  }
  const prose = [...document.querySelectorAll('.python-foundations > p')][2];
  res.prosePx = prose ? getComputedStyle(prose).fontSize : null;
  res.html = getComputedStyle(document.documentElement).fontSize;
  res.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('.pyf-fig, .pyf-lab')) { const r = el.getBoundingClientRect(); for (const c of el.querySelectorAll('*')) { const q = c.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1) && !c.closest('.pyf-code, .pyf-console')) { res.problems.push(`element outside ${el.dataset.pyfLab || el.dataset.pyfFigure || el.dataset.pythonFigure}: ${c.tagName}.${c.className.baseVal ?? c.className}`); break; } } }
  const txt = [...document.querySelectorAll('.pyf-lab, .pyf-fig')].map(e => e.innerText + ' ' + [...e.querySelectorAll('svg')].map(s => s.textContent + ' ' + s.getAttribute('aria-label')).join(' ')).join(' ');
  for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) res.problems.push(`literal ${w} in figure/lab text`);
  return res;
};

(async () => {
  const report = {};
  for (const [mode, size, widths] of [['real32', 32, [[1280, 900], [768, 1024], [390, 844]]], ['default', null, [[1280, 900], [390, 844]]]]) {
    const dir = path.join(profileRoot, mode); fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    if (size) fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: size } } }));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge' });
    for (const [w, h] of widths) {
      const key = `${mode}-${w}`; const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: h });
      const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(base + route, { waitUntil: 'networkidle' }); await page.waitForSelector('.pyf-lab'); await page.waitForTimeout(600);
      const r = await page.evaluate(inspect); r.errors = errors;
      // captures
      const els = await page.$$('.pyf-fig, .pyf-lab');
      let i = 0; for (const el of els) { i++; const n = await el.evaluate(e => e.dataset.pyfLab || e.dataset.pyfFigure || e.dataset.pythonFigure); if (mode === 'real32' || w === 1280) await el.screenshot({ path: path.join(out, `${key}-${String(i).padStart(2, '0')}-${n}.png`) }); }
      // sweep labs: every select combo x every step
      const sweep = [];
      for (const lab of await page.$$('.pyf-lab')) {
        const name = await lab.evaluate(e => e.dataset.pyfLab);
        const sels = await lab.$$('select'); const opts = []; for (const s of sels) opts.push(await s.evaluate(e => [...e.options].map(o => o.value)));
        const combos = opts.reduce((acc, o) => acc.flatMap(a => o.map(v => [...a, v])), [[]]);
        for (const combo of combos) {
          for (let k = 0; k < sels.length; k++) await sels[k].selectOption(combo[k]);
          const back = await lab.$('button:has-text("Back")');
          let n = 0; while (await back.isEnabled()) { await back.click(); n++; if (n > 40) break; }
          const next = await lab.$('button:has-text("Next step")');
          for (let s = 0; s <= n; s++) { const q = await page.evaluate(inspect); if (q.problems.length) sweep.push({ name, combo, step: s, problems: q.problems }); if (s < n) await next.click(); }
          if (w === 390 && mode === 'real32' && combo.join() === combos.at(-1).join()) await lab.screenshot({ path: path.join(out, `${key}-sweep-${name}-${combo.join('_')}-end.png`) });
        }
      }
      // module toggle
      await page.click('button:has-text("python check_import.py")'); const mod = await page.evaluate(inspect);
      if (mode === 'real32') await (await page.$('[data-pyf-figure="module-namespaces"]')).screenshot({ path: path.join(out, `${key}-module-imported.png`) });
      r.sweepProblems = sweep; r.moduleImportedProblems = mod.problems; r.errors = errors;
      if (key === 'real32-1280') fs.writeFileSync(path.join(out, 'text.txt'), await page.evaluate(() => document.querySelector('.python-foundations').innerText));
      report[key] = r; await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, { html: v.html, prose: v.prosePx, overflow: v.overflow, problems: v.problems, sweep: v.sweepProblems.length, sweepSample: v.sweepProblems.slice(0, 4), mod: v.moduleImportedProblems, errors: v.errors.slice(0, 3) }])), null, 1));
})();

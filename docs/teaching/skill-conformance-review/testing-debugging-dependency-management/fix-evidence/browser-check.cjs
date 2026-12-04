// Browser check for the testing lesson fixes: label size vs prose, overlaps, lines through labels,
// page overflow, literal undefined/NaN/null/Infinity, and full sweeps of the three labs.
// Usage: node browser-check.cjs <base> <outdir> <profileRoot>
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot] = process.argv.slice(2);
const route = '/learn/topic/testing-debugging-dependency-management';
fs.mkdirSync(out, { recursive: true });

const inspect = () => {
  const res = { problems: [], sizes: {} };
  const segs = d => { if (!/^M[\d.,\s L-]+$/.test(d)) return []; const pts = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(x => [+x[1], +x[2]]); const s = []; for (let i = 1; i < pts.length; i++) s.push([pts[i - 1], pts[i]]); return s; };
  for (const svg of document.querySelectorAll('.testing-lesson .tdd-svg')) {
    const host = svg.closest('[data-tdd-figure],[data-tdd-lab]');
    const name = host ? (host.dataset.tddFigure || host.dataset.tddLab) : '?';
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), scale = r.width / vb.width;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const boxes = texts.map(t => { const b = t.getBBox(); const ctm = t.getCTM(); const rot = ctm && Math.abs(ctm.b) > 0.5; return { t: t.textContent, rot, x: b.x, y: b.y, w: b.width, h: b.height }; });
    for (const b of boxes) { if (b.rot) continue; if (b.x < -1 || b.y < -1 || b.x + b.w > vb.width + 1 || b.y + b.h > vb.height + 1) res.problems.push(`${name}: text outside viewBox "${b.t}"`); }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; if (a.rot || c.rot) continue; const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ox > 1 && oy > 2) res.problems.push(`${name}: text overlap "${a.t}" / "${c.t}"`); }
    // A text must also stay inside the box (rect) it is drawn in: check right edges against enclosing rects.
    const rects = [...svg.querySelectorAll('rect')].map(q => ({ x: +q.getAttribute('x'), y: +q.getAttribute('y'), w: +q.getAttribute('width'), h: +q.getAttribute('height') }));
    for (const b of boxes) { if (b.rot) continue; const cy = b.y + b.h / 2, cx = b.x + 2; const inner = rects.filter(q => cx > q.x && cx < q.x + q.w && cy > q.y && cy < q.y + q.h).sort((p, q) => p.w * p.h - q.w * q.h)[0]; if (inner && b.x + b.w > inner.x + inner.w + 0.5) res.problems.push(`${name}: text past its box edge "${b.t}"`); }
    for (const p of svg.querySelectorAll('path.tdd-ln')) for (const [[x1, y1], [x2, y2]] of segs(p.getAttribute('d'))) for (const b of boxes) { let bx = b.x, by = b.y, bw = b.w, bh = b.h; if (b.rot) { const el = [...svg.querySelectorAll('text')].find(t => t.textContent === b.t); const q = el.getBoundingClientRect(), s = svg.getBoundingClientRect(); bx = (q.left - s.left) / scale; by = (q.top - s.top) / scale; bw = q.width / scale; bh = q.height / scale; } let hit = false; for (let k = 0; k <= 60; k++) { const px = x1 + (x2 - x1) * k / 60, py = y1 + (y2 - y1) * k / 60; if (px > bx + 1 && px < bx + bw - 1 && py > by + 2 && py < by + bh - 2) hit = true; } if (hit) res.problems.push(`${name}: line through text "${b.t}"`); }
    const sizes = texts.map(t => parseFloat(getComputedStyle(t).fontSize) * scale);
    (res.sizes[name] = res.sizes[name] || []).push([+Math.min(...sizes).toFixed(1), +Math.max(...sizes).toFixed(1)]);
  }
  const prose = [...document.querySelectorAll('.testing-lesson > p')][1];
  res.prosePx = prose ? getComputedStyle(prose).fontSize : null;
  res.html = getComputedStyle(document.documentElement).fontSize;
  res.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('.tdd-fig, .tdd-lab')) { const r = el.getBoundingClientRect(); for (const c of el.querySelectorAll('*')) { const q = c.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1) && !c.closest('.tdd-code, .tdd-console')) { res.problems.push(`element outside ${el.dataset.tddLab || el.dataset.tddFigure}: ${c.tagName}.${c.className.baseVal ?? c.className}`); break; } } }
  const txt = [...document.querySelectorAll('.tdd-lab, .tdd-fig')].map(e => e.innerText + ' ' + [...e.querySelectorAll('svg')].map(s => s.textContent + ' ' + s.getAttribute('aria-label')).join(' ')).join(' ');
  for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) res.problems.push(`literal ${w} in figure/lab text`);
  // Paragraphs that are wider than the column (unwrapped inline code).
  for (const p of document.querySelectorAll('.testing-lesson p')) if (p.scrollWidth > p.clientWidth + 1 && !p.closest('pre, .tdd-code') && !p.classList.contains('nt-lab-label')) res.problems.push(`paragraph scrolls: "${p.innerText.slice(0, 50)}"`);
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
      await page.goto(base + route, { waitUntil: 'networkidle' }); await page.waitForSelector('.tdd-lab'); await page.waitForTimeout(600); await page.addStyleTag({ content: 'header { visibility: hidden !important; }' });
      const r = await page.evaluate(inspect);
      const shoot = (mode === 'real32' && w !== 1280) || (mode === 'default' && w === 1280);
      if (shoot) for (const el of await page.$$('.tdd-fig, .tdd-lab')) { const n = await el.evaluate(e => e.dataset.tddLab || e.dataset.tddFigure); await el.screenshot({ path: path.join(out, `${key}-${n}.png`) }); }
      const sweep = []; let states = 0;
      const check = async (name, state) => { states++; const q = await page.evaluate(inspect); if (q.problems.length) sweep.push({ name, state, problems: q.problems }); };
      // Execution lab: every input x placement, every step.
      const ex = await page.$('[data-tdd-lab="execution"]'); const exSel = await ex.$$('select');
      for (const input of ['pair', 'single', 'zero']) for (const early of ['true', 'false']) {
        await exSel[0].selectOption(input); await exSel[1].selectOption(early);
        await (await ex.$('button:has-text("Replay from start")')).click();
        const next = await ex.$('button:has-text("Next step")'); let s = 0;
        while (true) { await check('execution', `${input}/${early}/${s}`); if (!(await next.isEnabled())) break; await next.click(); s++; }
      }
      // Discrimination lab: all 16 subsets of the four checks.
      const dl = await page.$('[data-tdd-lab="discrimination"]'); const boxes = await dl.$$('input[type=checkbox]');
      for (let mask = 0; mask < 16; mask++) { for (let i = 0; i < 4; i++) await boxes[i].setChecked(Boolean(mask & (1 << i))); await check('discrimination', mask); }
      if (shoot && w === 390) { for (let i = 0; i < 4; i++) await boxes[i].setChecked(i === 0 || i === 3); await dl.screenshot({ path: path.join(out, `${key}-discrimination-zero-and-property.png`) }); }
      // Dependency lab: all 16 bound pairs.
      const dep = await page.$('[data-tdd-lab="dependencies"]'); const ds = await dep.$$('select');
      for (const lo of ['1', '2', '3', '4']) for (const hi of ['2', '3', '4', '5']) { await ds[0].selectOption(lo); await ds[1].selectOption(hi); await check('dependencies', `${lo}-${hi}`); }
      if (shoot && w !== 1280) { await ds[0].selectOption('1'); await ds[1].selectOption('5'); await dep.screenshot({ path: path.join(out, `${key}-dependencies-1-5.png`) }); }
      r.sweepStates = states; r.sweepProblems = sweep; r.errors = errors;
      if (key === 'real32-1280') fs.writeFileSync(path.join(out, 'page-text.txt'), await page.evaluate(() => { document.querySelectorAll('details').forEach(d => d.open = true); return document.querySelector('.testing-lesson').innerText; }));
      report[key] = r; await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-check-results.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, { html: v.html, prose: v.prosePx, overflow: v.overflow, sizes: v.sizes, problems: v.problems, states: v.sweepStates, sweep: v.sweepProblems.length, sweepSample: v.sweepProblems.slice(0, 3), errors: v.errors.slice(0, 3) }])), null, 1));
})();

// Browser check for the iterators lesson fixes: figure/lab captures, label size against prose,
// geometry checks and a sweep of every lab state.
// Usage: PLAYWRIGHT_PACKAGE=... node browser-check.cjs <base> <capture-dir> <profile-root> <results.json>
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot, resultsPath] = process.argv.slice(2);
const route = '/learn/topic/iterators-iterables-generators';
fs.mkdirSync(out, { recursive: true });

const inspect = () => {
  const res = { problems: [], sizes: {} };
  const segs = d => { if (!/^M[\d.,\s L-]+$/.test(d)) return []; const pts = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(x => [+x[1], +x[2]]); const s = []; for (let i = 1; i < pts.length; i++) s.push([pts[i - 1], pts[i]]); return s; };
  for (const svg of document.querySelectorAll('.iterators-lesson .itg-svg')) {
    const host = svg.closest('[data-itg-figure],[data-itg-lab]');
    const name = host ? (host.dataset.itgFigure || host.dataset.itgLab) : '?';
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), scale = r.width / vb.width;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const boxes = texts.map(t => { const b = t.getBBox(); return { t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height }; });
    for (const b of boxes) if (b.x < -1 || b.y < -1 || b.x + b.w > vb.width + 1 || b.y + b.h > vb.height + 1) res.problems.push(`${name}: text outside viewBox "${b.t}"`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], c = boxes[j]; const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ox > 1 && oy > 2) res.problems.push(`${name}: text overlap "${a.t}" / "${c.t}"`); }
    // Straight lines and arrows through labels.
    for (const p of svg.querySelectorAll('path.itg-ln, path.itg-rule')) for (const [[x1, y1], [x2, y2]] of segs(p.getAttribute('d'))) for (const b of boxes) { let hit = false; for (let k = 0; k <= 60 && !hit; k++) { const x = x1 + (x2 - x1) * k / 60, y = y1 + (y2 - y1) * k / 60; hit = x > b.x + 1 && x < b.x + b.w - 1 && y > b.y + 2 && y < b.y + b.h - 2; } if (hit) res.problems.push(`${name}: line through text "${b.t}"`); }
    // Curved arrows: sample the path and test each sample point against the labels.
    for (const p of svg.querySelectorAll('path.itg-ln')) { if (segs(p.getAttribute('d')).length) continue; const L = p.getTotalLength(); for (let k = 2; k < 40; k++) { const q = p.getPointAtLength(L * k / 40); for (const b of boxes) if (q.x > b.x + 1 && q.x < b.x + b.w - 1 && q.y > b.y + 2 && q.y < b.y + b.h - 2) { res.problems.push(`${name}: curve through text "${b.t}"`); k = 40; break; } } }
    // Text against boxes it does not belong to: a label must not straddle a rect edge.
    for (const rect of svg.querySelectorAll('rect')) { const rb = rect.getBBox(); for (const b of boxes) { const inside = b.x >= rb.x - 1 && b.y >= rb.y - 1 && b.x + b.w <= rb.x + rb.width + 1 && b.y + b.h <= rb.y + rb.height + 1; const apart = b.x + b.w <= rb.x + 1 || b.x >= rb.x + rb.width - 1 || b.y + b.h <= rb.y + 1 || b.y >= rb.y + rb.height - 1; const contains = rb.x >= b.x && rb.x + rb.width <= b.x + b.w; if (!inside && !apart && !contains && !rect.closest('.itg-line') && !rect.classList.contains('itg-region')) res.problems.push(`${name}: text crosses a box edge "${b.t}"`); } }
    const sizes = texts.map(t => parseFloat(getComputedStyle(t).fontSize) * scale);
    (res.sizes[name] = res.sizes[name] || []).push([+Math.min(...sizes).toFixed(1), +Math.max(...sizes).toFixed(1)]);
  }
  const prose = document.querySelector('.iterators-lesson > p');
  res.prosePx = prose ? getComputedStyle(prose).fontSize : null;
  res.html = getComputedStyle(document.documentElement).fontSize;
  res.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('.itg-fig, .itg-lab')) { const r = el.getBoundingClientRect(); for (const c of el.querySelectorAll('*')) { const q = c.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) { res.problems.push(`element outside ${el.dataset.itgLab || el.dataset.itgFigure}: ${c.tagName}.${c.className.baseVal ?? c.className}`); break; } } }
  const txt = [...document.querySelectorAll('.itg-lab, .itg-fig')].map(e => e.innerText + ' ' + [...e.querySelectorAll('svg')].map(s => s.textContent + ' ' + s.getAttribute('aria-label')).join(' ')).join(' ');
  for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) res.problems.push(`literal ${w} in figure/lab text`);
  res.labText = txt;
  return res;
};

(async () => {
  const report = {}; let labStates = '';
  for (const [mode, size, widths] of [['real32', 32, [[1280, 900], [768, 1024], [390, 844]]], ['default', null, [[1280, 900], [390, 844]]]]) {
    const dir = path.join(profileRoot, mode); fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    if (size) fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: size } } }));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge' });
    for (const [w, h] of widths) {
      const key = `${mode}-${w}`; const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: h });
      const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(base + route, { waitUntil: 'networkidle' }); await page.waitForSelector('.itg-lab'); await page.waitForTimeout(600);
      const r = await page.evaluate(inspect); r.errors = errors; delete r.labText;
      // Captures only: hide the sticky site header and drop focus so nothing covers the drawings.
      await page.evaluate(() => { document.activeElement && document.activeElement.blur(); for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if ((p === 'fixed' || p === 'sticky') && !e.closest('.iterators-lesson')) e.style.visibility = 'hidden'; } });
      let i = 0; for (const el of await page.$$('.itg-fig, .itg-lab')) { i++; const n = await el.evaluate(e => e.dataset.itgLab || e.dataset.itgFigure); await el.screenshot({ path: path.join(out, `${key}-${String(i).padStart(2, '0')}-${n}.png`) }); }
      const sweep = []; let states = 0;
      const record = async (name, desc) => { const q = await page.evaluate(inspect); states++; if (key === 'real32-1280') labStates += `\n${q.labText}`; if (q.problems.length) sweep.push({ name, desc, problems: q.problems }); };
      for (const lab of await page.$$('.itg-lab[data-itg-lab]:not([data-itg-lab="tee-buffer"])')) {
        const name = await lab.evaluate(e => e.dataset.itgLab);
        const sels = await lab.$$('select'); const opts = []; for (const s of sels) opts.push(await s.evaluate(e => [...e.options].map(o => o.value)));
        const combos = opts.reduce((acc, o) => acc.flatMap(a => o.map(v => [...a, v])), [[]]);
        for (const combo of combos) {
          for (let k = 0; k < sels.length; k++) await sels[k].selectOption(combo[k]);
          const back = await lab.$('button:has-text("Back")'); let n = 0; while (await back.isEnabled()) { await back.click(); n++; if (n > 40) break; }
          const next = await lab.$('button:has-text("Next step")'); let s = 0;
          while (true) { await record(name, `${combo.join('/')} step ${s}`); if (!(await next.isEnabled())) break; await next.click(); s++; if (s > 40) break; }
          if (mode === 'real32' && w !== 1280) await lab.screenshot({ path: path.join(out, `${key}-sweep-${name}-${combo.join('_')}-end.png`) });
        }
      }
      const tee = await page.$('[data-itg-lab="tee-buffer"]');
      for (const seq of ['', 'aaaaaaaa', 'abababababababab', 'bbbbbbbbaaaaaaaa', 'aaaaaaaabbbbbbbb', 'aabb']) {
        await (await tee.$('button:has-text("Start again")')).click().catch(() => {});
        let k = 0; for (const c of seq) { const btn = await tee.$(`button:has-text("next(${c})")`); if (await btn.isEnabled()) await btn.click(); await record('tee-buffer', `${seq.slice(0, ++k)}`); }
        if (mode === 'real32' && w === 390 && seq === 'aaaaaaaa') await tee.screenshot({ path: path.join(out, `${key}-sweep-tee-a8.png`) });
      }
      r.sweepStates = states; r.sweepProblems = sweep;
      if (key === 'real32-1280') {
        const body = await page.evaluate(() => { const root = document.querySelector('.iterators-lesson').cloneNode(true); root.querySelectorAll('.lesson-check, [data-lesson-ending]').forEach(e => e.remove()); return root.innerText; });
        fs.writeFileSync(path.join(out, 'leak-scan-text.txt'), body + '\n' + labStates);
        fs.writeFileSync(path.join(out, 'full-text.txt'), await page.evaluate(() => document.querySelector('.iterators-lesson').innerText));
      }
      report[key] = r; await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(resultsPath, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, { html: v.html, prose: v.prosePx, overflow: v.overflow, problems: v.problems, sizes: v.sizes, states: v.sweepStates, sweep: v.sweepProblems.length, sweepSample: v.sweepProblems.slice(0, 5), errors: v.errors.slice(0, 3) }])), null, 1));
})();

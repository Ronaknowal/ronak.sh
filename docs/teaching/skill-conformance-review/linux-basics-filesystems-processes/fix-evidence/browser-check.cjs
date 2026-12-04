// Browser check for the Linux lesson corrections: SVG label size vs prose, text overlaps, lines through
// labels, text past its box, page overflow, literal undefined/NaN/null/Infinity, practice phrases in the
// body or any reachable lab state, and full sweeps of the seven labs.
// Usage: node browser-check.cjs <base> <outdir> <profileRoot>   (PLAYWRIGHT_PACKAGE must point at playwright)
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot] = process.argv.slice(2);
const route = '/learn/topic/linux-basics-filesystems-processes';
fs.mkdirSync(out, { recursive: true });

// Phrases that set up or answer a practice item; none may appear outside section 12.
const practicePhrases = ['results 2024', '2024.csv', 'cannot stat', 'mode 300', 'drafts', 'plan.txt', 'train.sh', 'accuracy=0.91', 'slow epoch', 'metrics.txt', 'warnings.txt is empty', 'WARN reviewed', '2, 4 and 5', 'cannot sort lines'];

const inspect = (phrases) => {
  const res = { problems: [], sizes: {}, text: '' };
  const segs = d => { if (!/^M[\d.,\s L-]+$/.test(d)) return []; const pts = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(x => [+x[1], +x[2]]); const s = []; for (let i = 1; i < pts.length; i++) s.push([pts[i - 1], pts[i]]); return s; };
  for (const svg of document.querySelectorAll('.linux-lesson .lx-svg')) {
    const host = svg.closest('[data-lx-figure],[data-lx-lab]');
    const name = host ? (host.dataset.lxLab || host.dataset.lxFigure) : '?';
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), scale = r.width / vb.width;
    // Port digits sit on box edges by design (a descriptor is drawn on the process boundary).
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('.lx-port'));
    const boxes = texts.map(t => { const b = t.getBBox(); return { t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height }; });
    for (const b of boxes) if (b.x < -1 || b.y < -1 || b.x + b.w > vb.width + 1 || b.y + b.h > vb.height + 1) res.problems.push(`${name}: text outside viewBox "${b.t}"`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], c = boxes[j];
      if (texts[j].parentNode === texts[i] || texts[i].contains(texts[j])) continue;
      const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
      if (ox > 1 && oy > 2) res.problems.push(`${name}: text overlap "${a.t}" / "${c.t}"`);
    }
    const rects = [...svg.querySelectorAll('rect')].map(q => ({ x: +q.getAttribute('x'), y: +q.getAttribute('y'), w: +q.getAttribute('width'), h: +q.getAttribute('height') }));
    for (const b of boxes) {
      const cy = b.y + b.h / 2, cx = b.x + 2;
      const inner = rects.filter(q => cx > q.x && cx < q.x + q.w && cy > q.y && cy < q.y + q.h).sort((p, q) => p.w * p.h - q.w * q.h)[0];
      if (inner && b.x + b.w > inner.x + inner.w + 0.5) res.problems.push(`${name}: text past its box edge "${b.t}"`);
      // Text that starts outside every box must not run into one.
      if (!inner) for (const q of rects) { const ox = Math.min(b.x + b.w, q.x + q.w) - Math.max(b.x, q.x), oy = Math.min(b.y + b.h, q.y + q.h) - Math.max(b.y, q.y); if (ox > 1.5 && oy > 2.5 && q.w > 30) { res.problems.push(`${name}: text runs into a box "${b.t}"`); break; } }
    }
    for (const p of svg.querySelectorAll('path.lx-ln, rect.lx-pipe')) {
      const d = p.tagName === 'rect' ? (() => { const x = +p.getAttribute('x'), y = +p.getAttribute('y'), w = +p.getAttribute('width'), h = +p.getAttribute('height'); return `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} L${x},${y}`; })() : p.getAttribute('d');
      for (const [[x1, y1], [x2, y2]] of segs(d)) for (const b of boxes) {
        let hit = false;
        for (let k = 0; k <= 60; k++) { const px = x1 + (x2 - x1) * k / 60, py = y1 + (y2 - y1) * k / 60; if (px > b.x + 1 && px < b.x + b.w - 1 && py > b.y + 2 && py < b.y + b.h - 2) hit = true; }
        if (hit) res.problems.push(`${name}: line through text "${b.t}"`);
      }
    }
    const sizes = texts.map(t => parseFloat(getComputedStyle(t).fontSize) * scale);
    (res.sizes[name] = res.sizes[name] || []).push([+Math.min(...sizes).toFixed(1), +Math.max(...sizes).toFixed(1)]);
    texts.forEach((t, i) => { if (sizes[i] < 11.95) res.problems.push(`${name}: label below 12px (${sizes[i].toFixed(1)}) "${t.textContent}"`); });
  }
  const prose = document.querySelector('.linux-lesson .lesson-prose, .linux-lesson > p') || [...document.querySelectorAll('.linux-lesson p')][3];
  res.prosePx = prose ? getComputedStyle(prose).fontSize : null;
  res.html = getComputedStyle(document.documentElement).fontSize;
  res.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('.lx-fig, .lx-lab')) {
    const r = el.getBoundingClientRect();
    for (const c of el.querySelectorAll('*')) { const q = c.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) { res.problems.push(`element outside ${el.dataset.lxLab || el.dataset.lxFigure}: ${c.tagName}.${c.className.baseVal ?? c.className}`); break; } }
    if (el.scrollWidth > el.clientWidth + 1) res.problems.push(`${el.dataset.lxLab || el.dataset.lxFigure} scrolls sideways`);
  }
  // Mid-word breaks in HTML text inside figures and labs (words up to 30 characters; typed paths may be longer).
  for (const root of document.querySelectorAll('.lx-fig, .lx-lab')) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement.closest('svg, input, select, option, .lx-sr-only')) continue;
      // A zero-width space marks an allowed break; a token wider than its line has to break and is skipped.
      for (const m of n.textContent.matchAll(/[^\s​]+/g)) {
        if (m[0].length > 30) continue;
        const range = document.createRange(); range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const rects = [...range.getClientRects()].filter(q => q.width > 0);
        const tops = new Set(rects.map(q => Math.round(q.top)));
        const line = n.parentElement.closest('p, li, div, output').getBoundingClientRect().width;
        if (rects.reduce((t, q) => t + q.width, 0) > line - 2) continue;
        if (tops.size > 1) res.problems.push(`word broken across lines in ${root.dataset.lxLab || root.dataset.lxFigure}: "${m[0]}"`);
      }
    }
  }
  const labText = [...document.querySelectorAll('.lx-lab, .lx-fig')].map(e => e.innerText + ' ' + [...e.querySelectorAll('svg')].map(s => s.textContent + ' ' + s.getAttribute('aria-label')).join(' ')).join(' ');
  for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(labText)) res.problems.push(`literal ${w} in figure/lab text`);
  for (const p of document.querySelectorAll('.linux-lesson p')) if (p.scrollWidth > p.clientWidth + 1 && !p.closest('pre') && !p.classList.contains('lx-sr-only')) res.problems.push(`paragraph scrolls: "${p.innerText.slice(0, 50)}"`);
  // Everything outside the practice ending, including the current lab states.
  const practice = document.querySelector('[data-lesson-ending="practice"]');
  const body = [...document.querySelectorAll('.linux-lesson *')].filter(e => !practice.contains(e) && e.children.length === 0 && e.textContent.trim()).map(e => e.textContent).join(' ') + ' ' + [...document.querySelectorAll('.linux-lesson svg')].map(s => s.getAttribute('aria-label')).join(' ');
  for (const phrase of phrases) if (body.includes(phrase)) res.problems.push(`practice phrase in body or lab state: "${phrase}"`);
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
      await page.goto(base + route, { waitUntil: 'networkidle' }); await page.waitForSelector('.lx-lab'); await page.waitForTimeout(600);
      await page.addStyleTag({ content: 'header, .site-skip, .skip-link, a[href="#main-content"], a[href="#main"] { visibility: hidden !important; }' });
      const r = await page.evaluate(inspect, practicePhrases);
      for (const el of await page.$$('.lx-fig[data-lx-figure], .lx-lab')) { const n = await el.evaluate(e => e.dataset.lxLab || e.dataset.lxFigure); await el.screenshot({ path: path.join(out, `${key}-${n}.png`) }); }
      const sweep = []; let states = 0;
      const check = async (name, state) => { states++; const q = await page.evaluate(inspect, practicePhrases); if (q.problems.length) sweep.push({ name, state, problems: q.problems }); };
      const lab = id => page.$(`[data-lx-lab="${id}"]`);

      // Path lab: every example, then every start directory x operation for typed extremes; step through each.
      const pathLab = await lab('path');
      const exampleButtons = await pathLab.$$('.lx-examples button');
      const stepAll = async (name) => {
        const first = await pathLab.$('button:has-text("First step")'); if (await first.isEnabled()) await first.click();
        await check(name, 'step 1');
        const next = await pathLab.$('button:has-text("Next step")'); let s = 1;
        while (await next.isEnabled() && s < 40) { await next.click(); s++; await check(name, `step ${s}`); }
      };
      for (let i = 0; i < exampleButtons.length; i++) { await (await pathLab.$$('.lx-examples button'))[i].click(); await stepAll(`path example ${i + 1}`); }
      const selects = await pathLab.$$('select'); const input = await pathLab.$('input');
      const dirs = await selects[0].evaluate(s => [...s.options].map(o => o.value));
      const typed = ['/', '../../../../../..', './run 1.csv/..', 'missing/..', '', '././././data//raw/', 'x'.repeat(160), '..\\data', '~/project', 'reports/summary.txt/'];
      for (const cwd of dirs) for (const op of ['cd', 'locate']) for (const value of typed) {
        await selects[0].selectOption(cwd); await selects[1].selectOption(op); await input.fill(value);
        await check('path typed', `${cwd} ${op} "${value.slice(0, 20)}"`);
      }
      await (await pathLab.$$('.lx-examples button'))[0].click();

      const streams = await lab('streams');
      for (const b of await streams.$$('button')) { await b.click(); await check('streams', await b.innerText()); }
      await (await streams.$$('button'))[1].click();
      const order = await lab('redirect-order');
      for (const b of await order.$$('button')) { await b.click(); await check('redirect order', await b.innerText()); }
      await (await order.$$('button'))[0].click();
      const status = await lab('pipeline-status'); const statusBoxes = await status.$$('input');
      for (let m = 0; m < 4; m++) { await statusBoxes[0].setChecked(!!(m & 1)); await statusBoxes[1].setChecked(!!(m & 2)); await check('pipeline status', `mask ${m}`); }
      await statusBoxes[0].setChecked(false); await statusBoxes[1].setChecked(false);
      const perm = await lab('permission-path'); const permBoxes = await perm.$$('input');
      for (let m = 0; m < 8; m++) { for (let b = 0; b < 3; b++) await permBoxes[b].setChecked(!!(m & (1 << b))); await check('permission path', `mask ${m}`); }
      await permBoxes[0].setChecked(true); await permBoxes[1].setChecked(false); await permBoxes[2].setChecked(true);
      const modeLab = await lab('permission-mode'); const modeSelects = await modeLab.$$('select');
      for (const m of ['600', '640', '700', '750', '755', '047']) for (const s of ['owner', 'group', 'other']) for (const k of ['file', 'directory']) {
        await modeSelects[0].selectOption(m); await modeSelects[1].selectOption(s); await modeSelects[2].selectOption(k); await check('permission mode', `${m} ${s} ${k}`);
      }
      await modeSelects[0].selectOption('640'); await modeSelects[1].selectOption('owner'); await modeSelects[2].selectOption('file');
      const proc = await lab('process');
      const press = async label => { await (await proc.$(`button:has-text("${label}")`)).click(); await check('process', label); };
      for (const seq of [['Start child', 'Pause child', 'Continue child', 'End child', 'Collect exit status', 'Reset'], ['Start child', 'End child', 'Collect exit status', 'Reset'], ['Start child', 'Pause child']]) for (const label of seq) await press(label);
      if (mode === 'real32' && w !== 1280) { await proc.screenshot({ path: path.join(out, `${key}-process-stopped.png`) }); await (await proc.$('button:has-text("Reset")')).click(); }
      report[key] = { html: r.html, prosePx: r.prosePx, overflow: r.overflow, svgLabelPx: r.sizes, problems: r.problems, sweptStates: states, sweepProblems: sweep, errors };
      console.log(key, 'html', r.html, 'prose', r.prosePx, 'overflow', r.overflow, 'problems', r.problems.length, 'states', states, 'sweepProblems', sweep.length, 'errors', errors.length);
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-check-results.json'), JSON.stringify(report, null, 2));
})();

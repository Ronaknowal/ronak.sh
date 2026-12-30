// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab control driven through its range.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import os from 'os';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(os.tmpdir(), `pc-profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/predictive-coding-free-energy-principle', { waitUntil: 'load' }); await p.waitForSelector('.pc-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.pc-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.pc-lesson .lesson-code-source__pending').count());

// `only` = a lab id: the lab-state re-check tests only that lab's own drawings (the opening state tests all).
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.pc-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (only ? lesson.querySelectorAll(`#${only} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].filter(e => { const f = e.getAttribute('fill'); return f && f !== 'none' && Number(e.getAttribute('fill-opacity') ?? 1) > 0; }).map(e => e.getBoundingClientRect());
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      if (shapes.some(z => z.left < q.right - 1 && q.left + 1 < z.right && z.top < q.bottom - 4 && q.top + 4 < z.bottom)) bad.push(`${name}: mark on “${t.textContent}”`);
      if (q.left < box.left - 1 || q.right > box.right + 1 || q.top < box.top - 2 || q.bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (q.left < r[j].right - 1 && r[j].left < q.right - 1 && q.top + 3 < r[j].bottom - 3 && r[j].top + 3 < q.bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`);
    });
    s.querySelectorAll('circle, rect').forEach(e => { const z = e.getBoundingClientRect(); if (z.left < box.left - 2 || z.right > box.right + 2 || z.top < box.top - 2 || z.bottom > box.bottom + 2) bad.push(`${name}: a mark outside the drawing`); });
  });
  lesson.querySelectorAll('.neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre, code, .lesson-code, [class*=code-block]').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object', '_']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); if (s.textContent.includes('_')) bad.push('raw underscore in drawing ' + s.getAttribute('aria-label').slice(0, 20)); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, only ?? null);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.pc-lesson .flow-lab')].map(l => {
  // distance from every control to every drawing and to the readout (0 when they overlap vertically)
  const gap = (a, b) => Math.round(Math.max(0, a.top - b.bottom, b.top - a.bottom));
  const ctrls = [...l.querySelectorAll('.flow-controls input, .flow-controls .flow-choice')].map(e => e.getBoundingClientRect());
  const targets = [...l.querySelectorAll('.pc-canvas'), l.querySelector('.flow-readout')].map(e => e.getBoundingClientRect());
  const worst = Math.max(...ctrls.flatMap(c => targets.map(q => gap(c, q))));
  return `${l.id}: largest control-to-drawing-or-readout distance ${worst} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const labIds = await p.evaluate(() => [...document.querySelectorAll('.flow-lab')].map(l => l.id).filter(Boolean)), opening = {};
for (const id of labIds) opening[id] = await check(id);
const fresh = async lab => (await check(lab)).filter(x => !(opening[lab] ?? before).includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.evaluate(([l, k]) => document.querySelectorAll(`#${l} .flow-choice button`)[k].click(), [lab, i]);
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(40); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };
if (shots === 'shots') for (const f of await p.locator('.pc-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Lab A: each slider through its range (others at their opening values), then corners.
let l = 'pc-onecause-lab'; await report(l, 'onecause-open', true); await shot('#' + l, 'onecause-open');
const A = [[0.1, 3, 0.1], [0.02, 2, 0.02], [0.2, 4, 0.02]], A0 = [1, 0.2, 1.78];
for (let i = 0; i < 3; i += 1) { for (let v = A[i][0]; v <= A[i][1] + 1e-9; v += A[i][2] * (i === 0 ? 1 : 3)) { await set(l, i, v.toFixed(2)); await report(l, `onecause-${i}-${v.toFixed(2)}`, false); } await set(l, i, A0[i]); }
for (const a of [0, 1]) for (const c of [0, 1]) for (const d of [0, 1]) { await set(l, 0, A[0][a]); await set(l, 1, A[1][c]); await set(l, 2, A[2][d]); await report(l, `onecause-corner-${a}${c}${d}`, true); if (shots === 'shots' && a === c && c === d) await shot('#' + l, `onecause-corner-${a}`); }
for (let i = 0; i < 3; i += 1) await set(l, i, A0[i]);
// Lab B
l = 'pc-hierarchy-lab'; await report(l, 'hier-open', true); await shot('#' + l, 'hier-open');
for (let v = 0; v <= 10; v += 0.5) { await set(l, 0, v); await report(l, `hier-t-${v}`, false); }
for (const vp of [0.1, 1, 4]) for (const vy of [0.1, 1, 4]) { await set(l, 1, vp); await set(l, 2, vy); await set(l, 0, 0); await report(l, `hier-${vp}-${vy}-0`, false); await set(l, 0, 10); await report(l, `hier-${vp}-${vy}-10`, vp === vy); if (shots === 'shots' && vp === 4 && vy === 0.1) await shot('#' + l, 'hier-corner'); }
// Lab C: every choice
l = 'pc-spread-lab'; await report(l, 'spread-open', true); await shot('#' + l, 'spread-open');
for (let k = 0; k < 6; k += 1) { await press(l, k); await report(l, `spread-${k}`, true); if (shots === 'shots' && (k === 0 || k === 5)) await shot('#' + l, `spread-${k}`); }
// Lab D: every combination
l = 'pc-design-lab'; await report(l, 'design-open', true); await shot('#' + l, 'design-open');
for (const d of [0, 1, 2]) for (const s of [3, 4, 5]) for (const c of [6, 7, 8, 9]) for (const k of [10, 11, 12, 13]) { await press(l, d); await press(l, s); await press(l, c); await press(l, k); await report(l, `design-${d}-${s}-${c}-${k}`, false); }
for (const d of [0, 1, 2]) { await press(l, d); await shot('#' + l, `design-${d}`); }
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));

const keys = [];
for (const lab of ['pc-onecause-lab', 'pc-hierarchy-lab']) {
  await set(lab, 0, lab === 'pc-hierarchy-lab' ? 5 : 1);
  const slider = p.locator(`#${lab} input[type=range]`).first(); await slider.focus(); const before0 = await slider.inputValue();
  await p.keyboard.press('ArrowRight'); const moved = await slider.inputValue(); await p.keyboard.press('ArrowLeft');
  keys.push(`${lab} slider ${before0} -> ${moved} -> ${await slider.inputValue()} ${moved !== before0 && await slider.inputValue() === before0 ? 'ok' : 'FAIL'}`);
}
console.log('keyboard', keys);

if (shots === 'text') { await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.pc-lesson');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.pc-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const l = document.querySelector('.pc-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    const links = [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    return { text, labels, links }; });
  fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

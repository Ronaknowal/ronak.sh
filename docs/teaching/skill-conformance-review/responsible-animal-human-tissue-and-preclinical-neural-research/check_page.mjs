// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab state driven.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
const ROOT = '.neuro-lesson';
const load = async () => {
  await p.goto(base + '/learn/topic/responsible-animal-human-tissue-and-preclinical-neural-research', { waitUntil: 'load' }); await p.waitForSelector(ROOT);
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
  await p.evaluate(r => document.querySelectorAll(r + ' details').forEach(d => { d.open = true; }), ROOT); await p.waitForTimeout(400);
};
await load();
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
console.log('programs still loading:', await p.locator(ROOT + ' .lesson-code-source__pending').count());

// scope: when given (a lab's id), only that lab's drawings get the costly label tests; the opening state checks every drawing.
const check = scope => p.evaluate(([R, scope]) => {
  const bad = [], lesson = document.querySelector(R), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (scope ? document.querySelectorAll(`#${scope} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    s.querySelectorAll('path').forEach(e => { const d = e.getAttribute('d') || ''; if (!d || /NaN|undefined/.test(d)) bad.push(name + ': empty or broken path ' + d.slice(0, 40)); });
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => { try { return e.getTotalLength() > 0; } catch { return false; } }).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].map(e => e.getBoundingClientRect());
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      if (shapes.some(z => z.left < q.right - 1 && q.left + 1 < z.right && z.top < q.bottom - 4 && q.top + 4 < z.bottom && !(z.left <= q.left && z.right >= q.right))) bad.push(`${name}: mark on “${t.textContent}”`);
      if (q.left < box.left - 1 || q.right > box.right + 1 || q.top < box.top - 2 || q.bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (q.left < r[j].right - 1 && r[j].left < q.right - 1 && q.top + 3 < r[j].bottom - 3 && r[j].top + 3 < q.bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`);
    });
    s.querySelectorAll('circle, rect').forEach(e => { const z = e.getBoundingClientRect(); if (z.left < box.left - 2 || z.right > box.right + 2 || z.top < box.top - 2 || z.bottom > box.bottom + 2) bad.push(`${name}: a mark outside the drawing`); });
  });
  lesson.querySelectorAll('.neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, [ROOT, scope]);
// Control distance: the gap from each control to the nearest edge of the drawing it changes, under one window height.
const spans = () => p.evaluate(R => [...document.querySelectorAll(R + ' .flow-lab')].map(l => {
  const c = l.querySelector('.neuro-canvas').getBoundingClientRect();
  const gaps = [...l.querySelectorAll('.flow-slider, .flow-choice')].map(k => { const q = k.getBoundingClientRect(); return Math.round(Math.max(0, q.top - c.bottom)); });
  return `${l.id}: drawing ${Math.round(c.height)} px; gaps control to drawing ${gaps.join(', ')} px; largest ${Math.max(...gaps)} ${Math.max(...gaps) < innerHeight ? 'ok' : 'TOO FAR'}; window ${innerHeight} px`; }), ROOT);
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async lab => (await check(lab)).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = async (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const readouts = new Set();
const report = async (lab, name, show) => { await p.waitForTimeout(40); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  readouts.add(text + ' || ' + (await p.locator(`#${lab} svg[role=img]`).first().getAttribute('aria-label')));
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };
if (shots) for (const f of await p.locator('.neuro-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Lab A: every bias, drawer, effect and record.
let l = 'responsible-record-lab'; await report(l, 'record-open', true); await shot('#' + l, 'record-open');
for (let bi = 0; bi < 4; bi += 1) for (let ci = 0; ci < 2; ci += 1) for (let ei = 0; ei < 2; ei += 1) {
  await press(l, 0, bi); await press(l, 1, ci); await press(l, 2, ei);
  for (let r = 1; r <= 8; r += 1) { await set(l, 0, r); await report(l, `record-${bi}-${ci}-${ei}-${r}`, false); }
  if (shots && ((bi === 3 && ci === 0 && ei === 0) || (bi === 0 && ci === 1 && ei === 1))) await shot('#' + l, `record-${bi}-${ci}-${ei}`);
}
// Lab B: every bias, share, drawer and bar.
l = 'responsible-go-plane-lab'; await report(l, 'plane-open', true); await shot('#' + l, 'plane-open');
for (let bi = 0; bi < 4; bi += 1) for (let si = 0; si < 2; si += 1) for (let ci = 0; ci < 2; ci += 1) {
  await press(l, 0, bi); await press(l, 1, si); await press(l, 2, ci);
  for (let k = 0; k <= 10; k += 1) { await set(l, 0, (k * 0.05).toFixed(2)); await report(l, `plane-${bi}-${si}-${ci}-${k}`, false); }
  if (shots && ((bi === 3 && si === 1 && ci === 0) || (bi === 0 && si === 0 && ci === 1))) await shot('#' + l, `plane-${bi}-${si}-${ci}`);
}
console.log('lab states tried', states, 'new faults in them', faults);
fs.writeFileSync(path.join(out, `lab-states-${tag}.txt`), [...readouts].join('\n'));

const keys = [];
for (const lab of ['responsible-record-lab', 'responsible-go-plane-lab']) {
  const slider = p.locator(`#${lab} input[type=range]`).first(); await slider.focus(); await p.keyboard.press('Home'); const before0 = await slider.inputValue();
  await p.keyboard.press('ArrowRight'); const moved = await slider.inputValue(); await p.keyboard.press('ArrowLeft');
  keys.push(`${lab} slider ${before0} -> ${moved} -> ${await slider.inputValue()} ${moved !== before0 && await slider.inputValue() === before0 ? 'ok' : 'FAIL'}`);
  const bt = p.locator(`#${lab} .flow-choice button`).nth(1); await bt.focus(); await p.keyboard.press('Enter');
  keys.push(`${lab} choice by Enter: ${await bt.getAttribute('aria-pressed') === 'true' ? 'ok' : 'FAIL'}`);
}
console.log('keyboard', keys);

if (shots === 'text') { await load();
  const r = await p.evaluate(R => { const l = document.querySelector(R);
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href')) }; }, ROOT);
  fs.writeFileSync(path.join(out, 'rendered-page.txt'), r.text); fs.writeFileSync(path.join(out, 'rendered-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'rendered-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

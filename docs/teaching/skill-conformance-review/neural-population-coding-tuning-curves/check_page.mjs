// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Neural Population Coding & Tuning Curves.
// Layout checks of the built page at ONE size, with every lab control driven to both ends.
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
await p.goto(base + '/learn/topic/neural-population-coding-tuning-curves', { waitUntil: 'load' }); await p.waitForSelector('.pop-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.pop-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.pop-lesson .lesson-code-source__pending').count());

// `only` = a lab id: the lab-state re-check tests only that lab's own drawings (the opening state tests all).
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.pop-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (only ? lesson.querySelectorAll(`#${only} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    // every stroke, whether drawn above or below the label, sampled densely
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].map(e => e.getBoundingClientRect());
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
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, only ?? null);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.pop-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.pop-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const labIds = await p.evaluate(() => [...document.querySelectorAll('.flow-lab')].map(l => l.id).filter(Boolean)), opening = {};
for (const id of labIds) opening[id] = await check(id);
const fresh = async lab => (await check(lab)).filter(x => !(opening[lab] ?? before).includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.locator(`#${lab} .flow-choice button`).nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };

if (shots) for (const f of await p.locator('.pop-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots === 'shots') for (const [i, t] of (await p.locator('.pop-lesson .pop-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });

// keyboard: every range input and every choice button takes focus and answers to keys
const keys = await p.evaluate(() => [...document.querySelectorAll('.pop-lesson .flow-lab input[type=range], .pop-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
{ const e = p.locator('#pop-readout-lab input[type=range]').first(); await e.focus(); const a = await e.inputValue(); await p.keyboard.press('ArrowRight'); const b2 = await e.inputValue(); await p.keyboard.press('ArrowLeft');
  console.log('meters slider by keyboard:', a, '->', b2, '->', await e.inputValue());
  const c = p.locator('#pop-shared-noise-lab .flow-choice button').nth(0); await c.focus(); await p.keyboard.press('Enter'); console.log('noise button by keyboard pressed:', await c.getAttribute('aria-pressed')); await p.locator('#pop-shared-noise-lab .flow-choice button').nth(2).click(); }

let l = 'pop-readout-lab'; await report(l, 'readout-open', true); await shot('#' + l, 'readout-open');
if (shots !== 'quick') {
const ranges = [[0, 6, 1], [0, 7, 1], [0.05, 0.5, 0.05], [0, 0.8, 0.1], [1, 50, 1]], start = ['3', '1', '0.25', '0', '1'];
for (let k = 0; k < 5; k += 1) { for (let v = ranges[k][0]; v <= ranges[k][1] + 1e-9; v += ranges[k][2]) { await set(l, k, v.toFixed(2)); await report(l, `readout-${k}-${v.toFixed(2)}`, false); } await set(l, k, start[k]); }
for (const n of ['0', '3', '6']) for (const nu of ['0', '3', '7']) for (const dt of ['0.05', '0.25', '0.5']) for (const u of ['0', '0.4', '0.8']) for (const t of ['1', '50']) {
  await set(l, 0, n); await set(l, 1, nu); await set(l, 2, dt); await set(l, 3, u); await set(l, 4, t);
  await report(l, `readout-${n}-${nu}-${dt}-${u}-${t}`, t === '1' && u !== '0.4' && dt !== '0.25' && n !== '3' && nu !== '3');
  if (shots && t === '1' && dt === '0.05' && u === '0.8' && n === '6' && nu === '7') await shot('#' + l, 'readout-extreme');
}
for (const k of ['0', '1', '2', '3', '4']) await set(l, Number(k), start[Number(k)]);
}
l = 'pop-shared-noise-lab'; await report(l, 'noise-open', true); await shot('#' + l, 'noise-open');
if (shots !== 'quick') for (const kind of [0, 1, 2]) {
  await press(l, kind); await p.waitForTimeout(80);
  const nIdx = kind === 0 ? 0 : 1;
  const sizes = kind === 1 ? Array.from({ length: 13 }, (_, i) => (i * 0.05).toFixed(2)) : kind === 2 ? Array.from({ length: 21 }, (_, i) => (i * 0.5).toFixed(1)) : [null];
  for (const sz of sizes) for (let n = 0; n <= 6; n += 1) {
    if (sz !== null) await set(l, 0, sz); await set(l, nIdx, String(n));
    await report(l, `noise-${kind}-${sz}-${n}`, (n === 0 || n === 6) && (sz === null || sz === sizes[0] || sz === sizes[sizes.length - 1]));
    if (shots && n === 6 && sz === sizes[sizes.length - 1]) await shot('#' + l, `noise-${kind}-max`);
  }
}
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.pop-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text|fig|x] [nolabs]
// Whole-Brain Emulation & Connectomics. Layout checks of the built page at ONE size, with every lab control driven
// through its range. PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call. Nothing is filtered.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/whole-brain-emulation-connectomics', { waitUntil: 'load' }); await p.waitForSelector('.cx-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.cx-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.cx-lesson .lesson-code-source__pending').count());

// scope: when given (a lab's id), only that lab's drawings get the costly label tests; the opening state checks every drawing.
const check = scope => p.evaluate(scope => {
  const bad = [], lesson = document.querySelector('.cx-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (scope ? document.querySelectorAll(`#${scope} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (texts.length && parseFloat(getComputedStyle(texts[0]).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].map(e => e.getBoundingClientRect());
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      const inside = z => q.left + 1 >= z.left && q.right - 1 <= z.right && q.top + 4 >= z.top && q.bottom - 4 <= z.bottom;
      if (shapes.some(z => z.left < q.right - 1 && q.left + 1 < z.right && z.top < q.bottom - 4 && q.top + 4 < z.bottom && !inside(z))) bad.push(`${name}: mark on “${t.textContent}”`);
      if (q.left < box.left - 1 || q.right > box.right + 1 || q.top < box.top - 2 || q.bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (q.left < r[j].right - 1 && r[j].left < q.right - 1 && q.top + 3 < r[j].bottom - 3 && r[j].top + 3 < q.bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`);
    });
    s.querySelectorAll('circle, rect').forEach(e => { const z = e.getBoundingClientRect(); if (z.left < box.left - 2 || z.right > box.right + 2 || z.top < box.top - 2 || z.bottom > box.bottom + 2) bad.push(`${name}: a mark outside the drawing`); });
  });
  lesson.querySelectorAll('.neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  if (/\bnull\b/.test(text)) bad.push('rendered text holds a bare null');
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, scope);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.cx-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.cx-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; gap drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async lab => (await check(lab)).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.locator(`#${lab} .flow-choice button`).nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show, wait = 80) => { await p.waitForTimeout(wait); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity|null/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };

if (shots) for (const f of await p.locator('.cx-figure').all()) { const id = await f.getAttribute('data-figure'); await f.screenshot({ path: `${out}/${tag}-fig-${id}.png` }); }
if (shots === 'shots') for (const [i, t] of (await p.locator('.cx-lesson .cx-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });
const keys = await p.evaluate(() => [...document.querySelectorAll('.cx-lesson .flow-lab input[type=range], .cx-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);

const labs = !process.argv.includes('nolabs');
if (labs) {
// Lab 1: both strengths over their whole range at quarter steps (13 values), both tiring times; corners shown.
let l = 'cx-hub-lab'; await report(l, 'hub-open', true); await shot('#' + l, 'hub-open');
for (const t of [0, 1]) { await press(l, t);
  for (let i = 0; i <= 12; i += 1) for (const j of [0, 4, 8, 12]) { await set(l, 0, i * 0.25); await set(l, 1, j * 0.25); await report(l, `hub-${t}-${i}-${j}`, (i === 0 || i === 12) && (j === 0 || j === 12), 120); }
  for (const j of [1, 2, 3, 5, 6, 7, 9, 10, 11]) { await set(l, 0, 1.5); await set(l, 1, j * 0.25); await report(l, `hub-${t}-6-${j}`, false, 120); }
  await set(l, 0, 0); await set(l, 1, 3); await shot('#' + l, `hub-${t}-0-12`); await set(l, 0, 3); await set(l, 1, 0); await shot('#' + l, `hub-${t}-12-0`); }
await press(l, 0); await set(l, 0, 0.5); await set(l, 1, 0);
// Lab 2: every stimulation with every arm.
l = 'cx-response-lab'; await report(l, 'response-open', true); await shot('#' + l, 'response-open');
for (let a = 0; a < 6; a += 1) { await press(l, a); for (let k = 1; k <= 12; k += 1) { await set(l, 0, k); await report(l, `response-${a}-${k}`, k === 1 || k === 12); } if (shots) await shot('#' + l, `response-${a}-12`); }
await press(l, 3); await set(l, 0, 1);
// Lab 3: every map.
l = 'cx-error-lab'; await report(l, 'error-open', true); await shot('#' + l, 'error-open');
for (let a = 0; a < 6; a += 1) { await press(l, a); await report(l, `error-${a}`, true); await shot('#' + l, `error-${a}`); }
await press(l, 4);
}
console.log(labs ? `lab states tried ${states}, new faults in them ${faults}` : 'labs not swept in this run (nolabs)');
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.cx-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Neural Population Dynamics & Latent-State Models.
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
await p.goto(base + '/learn/topic/neural-population-dynamics-latent-state-models', { waitUntil: 'load' }); await p.waitForSelector('.pd-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.pd-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.pd-lesson .lesson-code-source__pending').count());

const check = () => p.evaluate(() => {
  const bad = [], lesson = document.querySelector('.pd-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  lesson.querySelectorAll('svg[role=img]').forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    // every stroke, whether drawn above or below the label, sampled densely
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength && !e.closest('clipPath, defs'))   /* clip outlines are not painted */.map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].filter(e => !e.closest('clipPath, defs')).map(e => e.getBoundingClientRect());
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      // a shape on a label: they overlap and the label is not wholly inside the shape (a label inside its own box is
      // fine; a box edge, a band edge or a dot crossing the label is not)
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
  if (/\bnull\b(?! whose)/.test(text.replace(/(a|the|slid|other) null/gi, ''))) bad.push('rendered text holds a bare null');
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
});
const spans = () => p.evaluate(() => [...document.querySelectorAll('.pd-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.pd-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.locator(`#${lab} .flow-choice button`).nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity|null/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };

if (shots) for (const f of await p.locator('.pd-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots === 'shots') for (const [i, t] of (await p.locator('.pd-lesson .pd-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });

// keyboard: every range input and every choice button takes focus
const keys = await p.evaluate(() => [...document.querySelectorAll('.pd-lesson .flow-lab input[type=range], .pd-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
{ const e = p.locator('#pd-forecast-lab input[type=range]').first(); await e.focus(); const a = await e.inputValue(); await p.keyboard.press('ArrowLeft'); const b2 = await e.inputValue(); await p.keyboard.press('ArrowRight');
  console.log('horizon slider by keyboard:', a, '->', b2, '->', await e.inputValue()); }
let l = 'pd-hidden-lab'; await report(l, 'hidden-open', true); await shot('#' + l, 'hidden-open');
for (const a of [0, 1]) for (const v of [2, 3]) { await press(l, a); await press(l, v); await report(l, `hidden-${a}-${v}`, true); await shot('#' + l, `hidden-${a}-${v}`); }
await press(l, 0); await press(l, 2);
l = 'pd-forecast-lab'; await report(l, 'forecast-open', true); await shot('#' + l, 'forecast-open');
for (const g of [0, 1, 2]) { await press(l, g); for (let h = 1; h <= 20; h += 1) { await set(l, 0, String(h)); await report(l, `forecast-${g}-${h}`, h === 1 || h === 20); }
  if (shots) { await set(l, 0, '20'); await shot('#' + l, `forecast-${g}-20`); await set(l, 0, '1'); await shot('#' + l, `forecast-${g}-1`); } }
await press(l, 1); await set(l, 0, '10');
l = 'pd-who-lab'; await report(l, 'who-open', true); await shot('#' + l, 'who-open');
for (const w of [0, 1]) for (const n of [2, 3, 4]) { await press(l, w); await press(l, n); await report(l, `who-${w}-${n}`, true); await shot('#' + l, `who-${w}-${n}`); }
await press(l, 0); await press(l, 4);
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.pd-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

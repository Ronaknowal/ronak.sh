// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab control driven through its range.
// The same tests as the other neuroscience checkers: page overflow, labels under 12 px, any stroke
// through a label, any rect or circle on a label, labels or marks outside their drawing, labels on
// labels, equations that scroll, wide text, KaTeX errors, undefined/NaN in text or drawings, empty
// table cells; then every reflex step and every bench state, reporting faults that are new against
// the opening state, and console errors. PLAYWRIGHT_PACKAGE names the playwright folder.
// Writes every reachable lab readout to <out>/lab-states-<w>-<root>.txt, in the form
// check_claims.py reads (REFLEX n: … / BENCH kind/design/zeta/example: …); with `text`, also the
// page text, the drawing labels and the links (page.txt, labels.txt, links.json).
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/comparative-neural-systems-model-organisms-and-translation', { waitUntil: 'load' }); await p.waitForSelector('.ncomp-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.ncomp-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.ncomp-lesson .lesson-code-source__pending').count());

// `only` = a lab id: test only that lab's own drawings (the opening state tests all of them).
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.ncomp-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  const svgs = only ? lesson.querySelectorAll(`#${only} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]');
  svgs.forEach(s => {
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
  lesson.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary, figcaption').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, only ?? null);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.ncomp-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.ncomp-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const opening = {};
for (const lab of ['ncomp-reflex-lab', 'ncomp-bench-lab']) opening[lab] = await check(lab);
const fresh = async lab => (await check(lab)).filter(x => !opening[lab].includes(x));
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) { let k = 0; for (const f of await p.locator('.ncomp-lesson figure').all()) { await f.scrollIntoViewIfNeeded(); await f.screenshot({ path: `${out}/${tag}-fig-${String(k++).padStart(2, '0')}.png` }); } }
const keys = await p.evaluate(() => [...document.querySelectorAll('.ncomp-lesson .flow-lab input[type=range], .ncomp-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
const minFont = () => p.evaluate(() => Math.min(...[...document.querySelectorAll('.ncomp-lesson svg[role=img] text')].map(t => t.getBoundingClientRect().height ? parseFloat(getComputedStyle(t).fontSize) : 99)));
let smallest = await minFont(), states = 0, faults = 0;
const lines = [];
const report = async (lab, name, show) => { await p.waitForTimeout(40); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text.slice(0, 160), f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); }
  smallest = Math.min(smallest, await minFont()); return text; };
// the reflex lab: every step of its slider
let l = 'ncomp-reflex-lab';
await p.locator(`#${l}`).scrollIntoViewIfNeeded();
const steps = await p.evaluate(x => { const e = document.querySelector(`#${x} input[type=range]`); return [Number(e.min), Number(e.max), Number(e.step || 1)]; }, l);
for (let v = steps[0]; v <= steps[1] + 1e-9; v += steps[2]) {
  await p.evaluate(([x, val]) => { const e = document.querySelector(`#${x} input[type=range]`); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, val); e.dispatchEvent(new Event('input', { bubbles: true })); }, [l, String(v)]);
  const text = await report(l, `reflex ${v}`, v === steps[0] || v + steps[2] > steps[1]);
  lines.push(`REFLEX ${v}: ${text}`);
  if (v === steps[0] || v + steps[2] > steps[1]) await shot(`#${l}`, `reflex-${v}`);
}
// the bench lab: every kind, design, scatter and example quantity
l = 'ncomp-bench-lab';
await p.locator(`#${l}`).scrollIntoViewIfNeeded();
const btn = (group, i) => p.locator(`#${l} .flow-choice`).nth(group).locator('button').nth(i);
const counts = await p.evaluate(x => [...document.querySelectorAll(`#${x} .flow-choice`)].map(g => g.querySelectorAll('button').length), l);
for (let kd = 0; kd < counts[0]; kd += 1) for (let d = 0; d < counts[1]; d += 1) for (let z = 0; z < counts[2]; z += 1) for (let e = 0; e < counts[3]; e += 1) {
  await btn(0, kd).click(); await btn(1, d).click(); await btn(2, z).click(); await btn(3, e).click();
  const name = `${kd}/${d}/${z}/${e}`, text = await report(l, `bench ${name}`, z === 3 && e === 0 && d === counts[1] - 1);
  lines.push(`BENCH ${name}: ${text}`);
  if (z === 3 && e === 0) await shot(`#${l}`, `bench-${kd}-${d}`);
}
console.log('lab states tried', states, 'new faults in them', faults, 'smallest drawing label px', smallest);
fs.writeFileSync(`${out}/lab-states-${tag}.txt`, lines.join('\n') + '\n');
if (shots === 'text') { const r = await p.evaluate(() => { const lesson = document.querySelector('.ncomp-lesson');
    const labels = [...lesson.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    return { text: lesson.innerText, labels, links: [...new Set([...lesson.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();
fs.rmSync(profile, { recursive: true, force: true });

// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// State Estimation and System Identification for Neural Dynamics (written for the full pass, Dec 2026, from the
// manifolds lesson's checker). Layout checks of the built page at ONE size; every lab slider swept over its range.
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
await p.goto(base + '/learn/topic/state-estimation-and-system-identification-for-neural-dynamics', { waitUntil: 'load' }); await p.waitForSelector('.sest-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.sest-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.sest-lesson .lesson-code-source__pending').count());

const check = () => p.evaluate(() => {
  const bad = [], lesson = document.querySelector('.sest-lesson'), column = lesson.getBoundingClientRect();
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
  for (const word of ['undefined', 'NaN', 'Infinity', '[object']) if (text.replace('A reading given as NaN is treated as missing', '').includes(word)) bad.push('rendered text holds ' + word);   /* the one sentence that names NaN on purpose */
  if (/\bnull\b(?! whose)/.test(text.replace(/(a|the|slid|other) null/gi, ''))) bad.push('rendered text holds a bare null');
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
});
const before = await check(); console.log('opening state', before);
const fresh = async () => (await check()).filter(x => !before.includes(x));
let states = 0, faults = 0;
const labs = await p.evaluate(() => [...document.querySelectorAll('.sest-lesson .flow-lab')].map(l => ({ id: l.id, ranges: [...l.querySelectorAll('input[type=range]')].map(e => [e.min, e.max, e.step, e.value]), buttons: l.querySelectorAll('.flow-choice button, .flow-controls button').length })));
console.log('labs', JSON.stringify(labs));
const keys = await p.evaluate(() => [...document.querySelectorAll('.sest-lesson .flow-lab input[type=range], .sest-lesson .flow-lab button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [lab, i, String(v)]); };
const report = async (lab, name) => { await p.waitForTimeout(50); states += 1; const f = await fresh(); faults += f.length;
  const t = await p.locator(`#${lab}`).innerText(); if (f.length) console.log(name, f); if (/undefined|NaN|Infinity/.test(t)) { faults += 1; console.log(name, 'BAD TEXT IN LAB'); } };
for (const lab of labs) {
  if (!lab.id) continue;
  for (const [i, [mn, mx, st, v0]] of lab.ranges.entries()) {
    const a = Number(mn), z = Number(mx), n = 8;
    for (let k = 0; k <= n; k += 1) { const step = Number(st) || (z - a) / 100; const v = Math.round((a + (z - a) * k / n) / step) * step; await set(lab.id, i, v.toFixed(6)); await report(lab.id, `${lab.id} range ${i} = ${v}`); }
    await set(lab.id, i, v0);
  }
  for (let k = 0; k < lab.buttons; k += 1) { await p.locator(`#${lab.id} .flow-choice button, #${lab.id} .flow-controls button`).nth(k).click(); await report(lab.id, `${lab.id} button ${k}`); }
  if (lab.ranges.length >= 2) {   // both ends of the first two sliders together
    const [[a0, z0], [a1, z1]] = lab.ranges;
    for (const v of [a0, z0]) for (const w of [a1, z1]) { await set(lab.id, 0, v); await set(lab.id, 1, w); await report(lab.id, `${lab.id} corners ${v},${w}`); }
    await set(lab.id, 0, lab.ranges[0][3]); await set(lab.id, 1, lab.ranges[1][3]);
  }
}
console.log('lab states tried', states, 'new faults in them', faults);
if (shots) for (const f of await p.locator('.sest-lesson figure').all()) { await f.evaluate(e => { const r = e.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.top - 140); }); await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` }); }
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.sest-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); }
console.log('errors', errors); await b.close();

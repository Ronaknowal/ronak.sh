// node check_page.mjs (Spectral and Time-Frequency Analysis of Neural Signals) <base url> <width> <root 16|32> <out folder> [shots|text]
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
await p.goto(base + '/learn/topic/spectral-and-time-frequency-analysis-of-neural-signals', { waitUntil: 'load' }); await p.waitForSelector('.spx-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.spx-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.spx-lesson .lesson-code-source__pending').count());

const check = () => p.evaluate(() => {
  const bad = [], lesson = document.querySelector('.spx-lesson'), column = lesson.getBoundingClientRect();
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
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
});
const spans = () => p.evaluate(() => [...document.querySelectorAll('.spx-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.spx-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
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
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };
if (shots) for (const f of await p.locator('.spx-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Every lab control over its range, and every choice.
if (process.env.QUICK && shots !== 'text') { for (const lab of ['spx-triptych-lab', 'spx-shake-lab', 'spx-background-lab', 'spx-coherence-lab']) await shot('#' + lab, lab.slice(4) + '-open'); console.log('quick: no sweep; console errors', errors.length, errors.slice(0, 3)); await b.close(); process.exit(0); }
if (process.env.EXTRA) {
  // The remaining lab steps: lab C every offset step x every peak step at both ends of the exponent;
  // lab D every trial step x three shares x three draws, and every share step at 5 and 200 trials x three draws.
  let x = 'spx-background-lab';
  for (const k of ['1.40', '2.60']) for (let o = -3; o <= 3; o += 0.5) for (let h = 0; h <= 1.0001; h += 0.05) {
    await set(x, 0, k); await set(x, 1, o); await set(x, 2, h.toFixed(2)); await report(x, `background-${k}-${o}-${h.toFixed(2)}`, false);
  }
  x = 'spx-coherence-lab';
  for (let n = 5; n <= 200; n += 5) for (const m of [0, 0.45, 0.9]) for (const dr of [0, 1, 2]) { await set(x, 0, n); await set(x, 1, m); await press(x, dr); await report(x, `coherence-${n}-${m}-${dr}`, false); }
  for (const n of [5, 200]) for (let m = 0; m <= 0.9001; m += 0.05) for (const dr of [0, 1, 2]) { await set(x, 0, n); await set(x, 1, m.toFixed(2)); await press(x, dr); await report(x, `coherence-${n}-${m.toFixed(2)}-${dr}`, false); }
  console.log('extra lab states tried', states, 'new faults in them', faults, 'console errors', errors.length, errors.slice(0, 3));
  await b.close(); process.exit(0);
}
if (!process.env.QUICK) {
let l = 'spx-triptych-lab'; await report(l, 'triptych-open', true); await shot('#' + l, 'triptych-open');
for (const d of [0, 1, 2, 3, 4, 5]) for (const c of [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) for (const g of [0, 1, 2]) {
  await press(l, d); await press(l, 6 + g); await set(l, 0, c);
  await report(l, `triptych-${d}-${c}-${g}`, false);
  if (shots && ((d === 0 && c === 3 && g === 2) || (d === 5 && c === 15 && g === 0))) await shot('#' + l, `triptych-${d}-${c}-${g}`);
}
l = 'spx-shake-lab'; await report(l, 'shake-open', true); await shot('#' + l, 'shake-open');
for (let a = 0; a < 11; a += 1) { await press(l, a); await report(l, `shake-${a}`, false); if (shots && (a === 1 || a === 4)) await shot('#' + l, `shake-${a}`); }
l = 'spx-background-lab'; await report(l, 'background-open', true); await shot('#' + l, 'background-open');
for (let k = 0; k <= 24; k += 1) for (const o of [-3, -1.5, 0, 1.5, 3]) for (const h of [0, 0.25, 0.5, 0.75, 1]) {
  await set(l, 0, (1.4 + 0.05 * k).toFixed(2)); await set(l, 1, o); await set(l, 2, h);
  await report(l, `background-${k}-${o}-${h}`, false);
  if (shots && ((k === 0 && o === -3 && h === 0) || (k === 24 && o === 3 && h === 1))) await shot('#' + l, `background-${k}-${o}-${h}`);
}
l = 'spx-coherence-lab'; await report(l, 'coherence-open', true); await shot('#' + l, 'coherence-open');
for (const n of [5, 10, 20, 50, 100, 150, 200]) for (const m of [0, 0.2, 0.45, 0.7, 0.9]) for (const dr of [0, 1, 2]) {
  await set(l, 0, n); await set(l, 1, m); await press(l, dr);
  await report(l, `coherence-${n}-${m}-${dr}`, false);
  if (shots && ((n === 5 && m === 0 && dr === 0) || (n === 200 && m === 0.9 && dr === 2))) await shot('#' + l, `coherence-${n}-${m}-${dr}`);
}
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));

} // end of the sweep (skipped with QUICK=1 in text mode)
// Keyboard: a slider moves with an arrow key, a choice is pressed with Enter or Space.
const keys = [];
for (const lab of ['spx-triptych-lab', 'spx-background-lab', 'spx-coherence-lab']) {
  const slider = p.locator(`#${lab} input[type=range]`).first(); await slider.focus(); const before0 = await slider.inputValue();
  await p.keyboard.press('ArrowLeft'); const moved = await slider.inputValue(); await p.keyboard.press('ArrowRight');
  keys.push(`${lab} slider ${before0} -> ${moved} -> ${await slider.inputValue()} ${moved !== before0 && await slider.inputValue() === before0 ? 'ok' : 'FAIL'}`);
}
for (const [lab, i, key] of [['spx-shake-lab', 3, 'Enter'], ['spx-shake-lab', 5, 'Space']]) {
  const b = p.locator(`#${lab} .flow-choice button`).nth(i); await b.focus(); await p.keyboard.press(key);
  keys.push(`${lab} choice ${i} by ${key}: pressed=${await b.getAttribute('aria-pressed')} ${await b.getAttribute('aria-pressed') === 'true' ? 'ok' : 'FAIL'}`);
}
const focusable = await p.evaluate(() => [...document.querySelectorAll('.spx-lesson .flow-lab input, .spx-lesson .flow-lab button')].filter(e => e.tabIndex < 0).length);
console.log('keyboard', keys, 'controls outside the tab order:', focusable);

// The text is saved from a fresh load, so every lab shows its opening state, not the last state driven above.
if (shots === 'text') { await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.spx-lesson');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.spx-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const l = document.querySelector('.spx-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    const links = [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    return { text, labels, links, readouts: [...l.querySelectorAll('.flow-readout')].map(e => e.innerText) }; });
  fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

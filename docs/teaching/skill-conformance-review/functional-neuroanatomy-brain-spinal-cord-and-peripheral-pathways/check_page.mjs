// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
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
await p.goto(base + '/learn/topic/functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways', { waitUntil: 'load' }); await p.waitForSelector('.nanat-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.nanat-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.nanat-lesson .lesson-code-source__pending').count());

const check = () => p.evaluate(() => {
  const bad = [], lesson = document.querySelector('.nanat-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  lesson.querySelectorAll('svg[role=img]').forEach(s => {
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
});
const spans = () => p.evaluate(() => [...document.querySelectorAll('.nanat-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.nanat-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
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
if (shots) for (const f of await p.locator('.nanat-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Every lab control at both ends of its range, and every choice.
let l = 'nanat-ladder-lab'; await report(l, 'ladder-open', true); await shot('#' + l, 'ladder-open');
for (const h of [145, 170, 197]) for (const a of [18, 87]) for (const male of [0, 1]) for (const mm of [20, 175, 300]) {
  await set(l, 0, h); await set(l, 1, a); await press(l, male); await set(l, 2, mm);
  const end = h !== 170; await report(l, `ladder-${h}-${a}-${male}-${mm}`, end && (mm === 20 || mm === 300) && a === 87 && male === 1);
  const text = await p.locator(`#${l} .flow-readout`).innerText(); if (/−\d|-\d/.test(text.replace(/\d+ − \d/g, ''))) { faults += 1; console.log('NEGATIVE REMAINDER', text); }
  if (shots && ((h === 197 && a === 87 && male === 1 && mm === 20) || (h === 145 && a === 18 && male === 0 && mm === 300))) await shot('#' + l, `ladder-${h}-${mm}`);
}
l = 'nanat-leg-lab'; await report(l, 'leg-open', true); await shot('#' + l, 'leg-open');
for (const r of [0, 1, 2]) for (const e of [0, 1, 2]) for (const s of [0, 1, 2, 3, 4, 5]) {
  await press(l, r); await press(l, 3 + e); await press(l, 6 + s);
  await report(l, `leg-${r}-${e}-${s}`, (s === 0 || s === 5) && e !== 1 && r !== 1);
  if (shots && ((r === 2 && e === 2 && s === 5) || (r === 0 && e === 0 && s === 0))) await shot('#' + l, `leg-${r}-${e}-${s}`);
}
l = 'nanat-depth-lab'; await report(l, 'depth-open', true); await shot('#' + l, 'depth-open');
for (const place of [0, 1]) for (const b of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
  await press(l, place); await set(l, 0, b); await report(l, `depth-${place}-${b}`, b === 0 || b === 0.8);
  if (shots && (b === 0.8 || (b === 0 && place === 0))) await shot('#' + l, `depth-${place}-${b}`);
}
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));

// Keyboard: a slider moves with an arrow key, a choice is pressed with Enter or Space.
const keys = [];
for (const lab of ['nanat-ladder-lab', 'nanat-depth-lab']) {
  const slider = p.locator(`#${lab} input[type=range]`).first(); await slider.focus(); const before0 = await slider.inputValue();
  await p.keyboard.press('ArrowLeft'); const down = await slider.inputValue(); await p.keyboard.press('ArrowRight');
  keys.push(`${lab} slider ${before0} -> ${down} -> ${await slider.inputValue()} ${down !== before0 && await slider.inputValue() === before0 ? 'ok' : 'FAIL'}`);
}
for (const [lab, i, key] of [['nanat-leg-lab', 0, 'Enter'], ['nanat-leg-lab', 8, 'Space'], ['nanat-ladder-lab', 1, 'Enter'], ['nanat-depth-lab', 0, 'Space']]) {
  const b = p.locator(`#${lab} .flow-choice button`).nth(i); await b.focus(); await p.keyboard.press(key);
  keys.push(`${lab} choice ${i} by ${key}: pressed=${await b.getAttribute('aria-pressed')} ${await b.getAttribute('aria-pressed') === 'true' ? 'ok' : 'FAIL'}`);
}
const focusable = await p.evaluate(() => [...document.querySelectorAll('.nanat-lesson .flow-lab input, .nanat-lesson .flow-lab button')].filter(e => e.tabIndex < 0).length);
console.log('keyboard', keys, 'controls outside the tab order:', focusable);

if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.nanat-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    const links = [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    return { text, labels, links, readouts: [...l.querySelectorAll('.flow-readout')].map(e => e.innerText) }; });
  fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

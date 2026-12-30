// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab control driven to both ends.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import os from 'os';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(os.tmpdir(), `hebb-profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/hebbian-learning-synaptic-plasticity', { waitUntil: 'load' }); await p.waitForSelector('.hebb-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.hebb-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.hebb-lesson .lesson-code-source__pending').count());

// `only` (a lab's id) limits the drawing tests to that lab's own drawings, for the lab-state re-checks;
// the opening state tests every drawing.
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.hebb-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  const svgRoot = only ? document.getElementById(only) : lesson;
  svgRoot.querySelectorAll('svg[role=img]').forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    // every stroke, whether drawn above or below the label, sampled densely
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
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, only);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.hebb-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.hebb-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async lab => (await check(lab)).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.evaluate(([l, k]) => document.querySelectorAll(`#${l} .flow-choice button`)[k].click(), [lab, i]);
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };
if (shots === 'shots') for (const f of await p.locator('.hebb-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Every reachable state of every lab: each choice against every slider step.
let l = 'hebb-brakes-lab'; await report(l, 'brakes-open', true); await shot('#' + l, 'brakes-open');
for (const r of [0, 1, 2, 3, 4, 5, 6]) { await press(l, r); for (let k = 0; k < 20; k += 1) { await set(l, 0, k); await report(l, `brakes-${r}-${k}`, k === 0); if (shots === 'shots' && k === 0 && (r === 0 || r === 4 || r === 6)) await shot('#' + l, `brakes-${r}`); } }
l = 'hebb-window-lab'; await report(l, 'window-open', true); await shot('#' + l, 'window-open');
for (const r of [0, 1, 2, 3]) { await press(l, r); for (let v = -60; v <= 60; v += 2) { await set(l, 0, v); await report(l, `window-${r}-${v}`, v === -60 || v === 60); } if (shots === 'shots') await shot('#' + l, `window-${r}`); }
l = 'hebb-echo-lab'; await report(l, 'echo-open', true); await shot('#' + l, 'echo-open');
for (const d of [0, 1, 2, 3]) for (const bn of [4, 5, 6, 7, 8]) { await press(l, d); await press(l, bn); await report(l, `echo-${d}-${bn}`, false); if (shots === 'shots' && bn === 4) await shot('#' + l, `echo-${d}-5ms`); }
l = 'hebb-nod-lab'; await report(l, 'nod-open', true); await shot('#' + l, 'nod-open');
for (const t of [0, 1, 2, 3, 4]) for (const d of [5, 6, 7]) { await press(l, t); await press(l, d); await report(l, `nod-${t}-${d}`, false); if (shots === 'shots' && (t === 0 || t === 4) && d === 7) await shot('#' + l, `nod-${t}-${d}`); }
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));

// Keyboard: a slider moves with an arrow key, a choice is pressed with Enter or Space.
const keys = [];
for (const lab of ['hebb-brakes-lab', 'hebb-window-lab']) {
  const slider = p.locator(`#${lab} input[type=range]`).first(); await slider.focus(); const before0 = await slider.inputValue();
  await p.keyboard.press('ArrowLeft'); const moved = await slider.inputValue(); await p.keyboard.press('ArrowRight');
  keys.push(`${lab} slider ${before0} -> ${moved} -> ${await slider.inputValue()} ${moved !== before0 && await slider.inputValue() === before0 ? 'ok' : 'FAIL'}`);
}
const focusable = await p.evaluate(() => [...document.querySelectorAll('.hebb-lesson .flow-lab input, .hebb-lesson .flow-lab button')].filter(e => e.tabIndex < 0).length);
console.log('keyboard', keys, 'controls outside the tab order:', focusable);

// The text is saved from a fresh load, so every lab shows its opening state, not the last state driven above.
if (shots === 'text') { await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.hebb-lesson');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.hebb-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const l = document.querySelector('.hebb-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    const links = [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    return { text, labels, links, readouts: [...l.querySelectorAll('.flow-readout')].map(e => e.innerText) }; });
  fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

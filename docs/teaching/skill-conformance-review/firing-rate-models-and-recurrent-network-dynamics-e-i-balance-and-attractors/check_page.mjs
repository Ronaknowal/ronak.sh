// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page Firing-Rate Models at ONE size, with every lab control driven to both ends.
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
await p.goto(base + '/learn/topic/firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors', { waitUntil: 'load' }); await p.waitForSelector('.rnt-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.rnt-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('ring units, width / height of their bounding box:', await p.evaluate(() => {
  const all = [...document.querySelectorAll('[data-figure=ring] svg circle')], r = all.map(c => c.getAttribute('r'));
  const unit = r.find(v => r.filter(w => w === v).length === 32), cs = all.filter(c => c.getAttribute('r') === unit).map(c => c.getBoundingClientRect());
  const xs = cs.map(z => (z.left + z.right) / 2), ys = cs.map(z => (z.top + z.bottom) / 2);
  return `${cs.length} units, ${((Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))).toFixed(3)}`;
}));
console.log('programs still loading:', await p.locator('.rnt-lesson .lesson-code-source__pending').count());

// scope: when given (a lab's id), only that lab's drawings get the costly label tests; the opening state checks every drawing.
const check = scope => p.evaluate(scope => {
  const bad = [], lesson = document.querySelector('.rnt-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (scope ? document.querySelectorAll(`#${scope} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    const vb = s.viewBox.baseVal; if (vb && vb.height && Math.abs(box.width / box.height - vb.width / vb.height) > 0.01 * vb.width / vb.height) bad.push(name + ': drawing stretched');
    // every stroke, whether drawn above or below the label, sampled densely
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    // A filled shape may not cover a label; an outlined box or ring may hold one only if the label lies wholly inside it.
    const dark = c => !c || c === 'none' || /^(#0a0a0a|#141311|rgb\(10, 10, 10\)|rgb\(20, 19, 17\))$/i.test(c);
    const shapes = [...s.querySelectorAll('rect, circle')].map(e => ({ z: e.getBoundingClientRect(), filled: !dark(e.getAttribute('fill')) && Number(e.getAttribute('fill-opacity') ?? 1) > 0.05 }));
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      if (shapes.some(({ z, filled }) => { const meet = z.left < q.right - 1 && q.left + 1 < z.right && z.top < q.bottom - 4 && q.top + 4 < z.bottom;
        const inside = q.left >= z.left - 1 && q.right <= z.right + 1 && q.top >= z.top - 3 && q.bottom <= z.bottom + 3; return meet && (filled || !inside); })) bad.push(`${name}: mark on “${t.textContent}”`);
      if (q.left < box.left - 1 || q.right > box.right + 1 || q.top < box.top - 2 || q.bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (q.left < r[j].right - 1 && r[j].left < q.right - 1 && q.top + 3 < r[j].bottom - 3 && r[j].top + 3 < q.bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`);
    });
    s.querySelectorAll('circle, rect').forEach(e => { const z = e.getBoundingClientRect(); if (z.left < box.left - 2 || z.right > box.right + 2 || z.top < box.top - 2 || z.bottom > box.bottom + 2) bad.push(`${name}: a mark outside the drawing`); });
  });
  lesson.querySelectorAll('.neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + word.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, scope);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.rnt-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.rnt-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async lab => (await check(lab)).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.locator(`#${lab} .flow-choice button`).nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };
if (shots) for (const f of await p.locator('.rnt-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Every lab control at both ends of its range and in between.
let l = 'rnt-phase-lab'; await report(l, 'phase-open', true); await shot('#' + l, 'phase-open');
for (const dv of [0.1, 0.3, 0.45, 0.6]) for (const tau of [3, 10, 14, 30]) for (const dr of [0, 1, 2]) {
  await set(l, 0, dv); await set(l, 1, tau); await set(l, 2, dr); await p.waitForTimeout(120);
  await report(l, `phase-${dv}-${tau}-${dr}`, (dv === 0.1 || dv === 0.6) && (tau === 3 || tau === 30) && dr !== 1);
  if (shots && ((dv === 0.6 && tau === 30 && dr === 2) || (dv === 0.1 && tau === 3 && dr === 0) || (dv === 0.45 && tau === 14 && dr === 0))) await shot('#' + l, `phase-${dv}-${tau}-${dr}`);
}
l = 'rnt-step-lab'; await report(l, 'step-open', true); await shot('#' + l, 'step-open');
for (const c of [0, 1]) { await press(l, c); for (const tau of [0, 3.5, 10, 20, 40]) { await set(l, 0, tau); await report(l, `step-${c}-${tau}`, tau === 0 || tau === 40); if (shots && tau === 40) await shot('#' + l, `step-${c}-${tau}`); } }
l = 'rnt-ring-lab'; await report(l, 'ring-open', true); await shot('#' + l, 'ring-open');
for (const sd of [0, 3]) { await press(l, sd); for (const u of [0, 2.5, 5]) for (const n of [0, 0.05, 0.1]) {
  await set(l, 0, u); await set(l, 1, n); await p.waitForTimeout(150);
  await report(l, `ring-${sd}-${u}-${n}`, (u === 0 || u === 5) && (n === 0 || n === 0.1));
  if (shots && u === 5 && n === 0.1) await shot('#' + l, `ring-${sd}-${u}-${n}`);
} }
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));

// Keyboard: a slider moves with an arrow key, a choice is pressed with Enter or Space.
const keys = [];
for (const lab of ['rnt-phase-lab', 'rnt-step-lab', 'rnt-ring-lab']) {
  const slider = p.locator(`#${lab} input[type=range]`).first(); await slider.focus(); const before0 = await slider.inputValue();
  await p.keyboard.press('ArrowLeft'); const moved = await slider.inputValue(); await p.keyboard.press('ArrowRight');
  keys.push(`${lab} slider ${before0} -> ${moved} -> ${await slider.inputValue()} ${moved !== before0 && await slider.inputValue() === before0 ? 'ok' : 'FAIL'}`);
}
const focusable = await p.evaluate(() => [...document.querySelectorAll('.rnt-lesson .flow-lab input, .rnt-lesson .flow-lab button')].filter(e => e.tabIndex < 0).length);
console.log('keyboard', keys, 'controls outside the tab order:', focusable);

// The text is saved from a fresh load, so every lab shows its opening state, not the last state driven above.
if (shots === 'text') { await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.rnt-lesson');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.rnt-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const l = document.querySelector('.rnt-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    const links = [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    return { text, labels, links, readouts: [...l.querySelectorAll('.flow-readout')].map(e => e.innerText) }; });
  fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

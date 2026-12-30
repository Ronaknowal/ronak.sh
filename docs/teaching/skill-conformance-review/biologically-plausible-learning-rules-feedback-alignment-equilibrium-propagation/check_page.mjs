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
await p.goto(base + '/learn/topic/biologically-plausible-learning-rules-feedback-alignment-equilibrium-propagation', { waitUntil: 'load' }); await p.waitForSelector('.credit-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.credit-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.credit-lesson .lesson-code-source__pending').count());

const check = () => p.evaluate(() => {
  const bad = [], lesson = document.querySelector('.credit-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  lesson.querySelectorAll('svg[role=img]').forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    // every stroke, whether drawn above or below the label, sampled densely
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength && !e.closest('clipPath, defs'))   /* clip outlines are not painted */.map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].filter(e => !e.closest('clipPath, defs')).map(e => e.getBoundingClientRect()); // a box that holds a label whole is its container, not a mark on it
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      if (shapes.some(z => z.left < q.right - 1 && q.left + 1 < z.right && z.top < q.bottom - 4 && q.top + 4 < z.bottom && !(z.left <= q.left + 1 && z.right >= q.right - 1 && z.top <= q.top + 1 && z.bottom >= q.bottom - 1))) bad.push(`${name}: mark on “${t.textContent}”`);
      if (q.left < box.left - 1 || q.right > box.right + 1 || q.top < box.top - 2 || q.bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (q.left < r[j].right - 1 && r[j].left < q.right - 1 && q.top + 3 < r[j].bottom - 3 && r[j].top + 3 < q.bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`);
    });
    s.querySelectorAll('circle, rect').forEach(e => { const z = e.getBoundingClientRect(); if (z.left < box.left - 2 || z.right > box.right + 2 || z.top < box.top - 2 || z.bottom > box.bottom + 2) bad.push(`${name}: a mark outside the drawing`); });
  });
  // every label a drawing must show, at every size: a missing or shortened one is a fault
  const EXPECT = { 'The experiment': ['settings', 'frozen', 'ten final', 'linear readout', 'random features (32, 1024)', 'pairwise rule', 'backprop, FA, SS, KP', 'EP, exact gradient', 'limit', 'nothing', 'pairs matter', 'feed-forward network', 'settling network', 'the directions'],
    'Three panels': ['backprop:', 'feedback alignment:', 'equilibrium propagation:', 'editor’s sheet copied downstairs', 'a fixed, random routing slip', 'talk both ways, settle, lean'],
    'Two training loops': ['minibatch of 32', 'forward pass', 'output error δ', 'hidden signal', 'update weights', 'free, 40 steps', 'nudged, 10 steps', 'products ÷ β'],
    'Feed-forward network': ['Feed-forward network', 'backprop', 'Kolen–Pollack', 'FA, locked', 'BP, locked'], 'Settling network': ['Settling network', 'EP, one-sided', 'EP, symmetric', 'exact (guarded)'] };
  lesson.querySelectorAll('svg[role=img]').forEach(s => { const name = s.getAttribute('aria-label'), texts = [...s.querySelectorAll('text')].map(t => t.textContent);
    for (const [k, want] of Object.entries(EXPECT)) if (name.startsWith(k)) want.forEach(w => { if (!texts.some(t => t.includes(w))) bad.push(`${name.slice(0, 28)}: label missing “${w}”`); });
    texts.forEach(t => { if (t.includes('…')) bad.push(`${name.slice(0, 28)}: shortened label “${t}”`); }); });
  lesson.querySelectorAll('.neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  lesson.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const text = (() => { const c = lesson.cloneNode(true); c.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); return c.textContent; })();
  for (const word of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('svg[role=img]').forEach(s => { for (const word of ['undefined', 'NaN', 'Infinity']) if ((s.getAttribute('aria-label') + s.textContent).includes(word)) bad.push('drawing holds ' + word); });
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  // a label inside a box must keep clear of its sides
  lesson.querySelectorAll('svg[role=img]').forEach(s => { const name = s.getAttribute('aria-label').slice(0, 28), boxes = [...s.querySelectorAll('rect')].map(e => e.getBoundingClientRect()).filter(z => z.width > 4 && z.height > 4);
    s.querySelectorAll('text').forEach(t => { const q = t.getBoundingClientRect(); boxes.forEach(z => { if (z.left <= q.left + 0.5 && z.right >= q.right - 0.5 && z.top <= q.top + 1 && z.bottom >= q.bottom - 1 && Math.min(q.left - z.left, z.right - q.right) < 2) bad.push(`${name}: “${t.textContent}” touches its box`); }); }); });
  // a word broken across two lines
  const walker = document.createTreeWalker(lesson, NodeFilter.SHOW_TEXT); let node;
  while ((node = walker.nextNode())) { if (node.parentElement.closest('svg, pre, code, .katex, script, style')) continue;
    const re = /[A-Za-z0-9.,−+%]{4,}/g; let m;
    while ((m = re.exec(node.data))) { const rg = document.createRange(); rg.setStart(node, m.index); rg.setEnd(node, m.index + m[0].length);
      const rects = [...rg.getClientRects()].filter(x => x.width > 0); if (rects.length > 1 && Math.abs(rects[0].top - rects[rects.length - 1].top) > 4) bad.push(`split word “${m[0]}” in ${node.parentElement.tagName}.${node.parentElement.className}: ${node.parentElement.textContent.slice(0, 40)}`); } }
  return bad;
});
const spans = () => p.evaluate(() => [...document.querySelectorAll('.credit-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.credit-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };
if (shots) for (const f of await p.locator('.credit-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

// Every lab state: every combination of every choice group, each slider at the listed values.
const groups = lab => p.evaluate(l => [...document.querySelectorAll(`#${l} .flow-choice`)].map(g => g.querySelectorAll('button').length), lab);
const pressIn = (lab, g, i) => p.locator(`#${lab} .flow-choice`).nth(g).locator('button').nth(i).click();
const SLIDERS = { 'credit-synapse-lab': [[1, 2, 3, 4]], 'credit-alignment-lab': [[1, 2, 50, 100, 150, 199, 200]], 'credit-nudge-lab': [], 'credit-settle-lab': [Array.from({ length: 20 }, (_, i) => Math.round((0.05 + 0.05 * i) * 100) / 100)] };
for (const lab of Object.keys(SLIDERS)) {
  await report(lab, lab + '-open', true); await shot('#' + lab, lab + '-open');
  const n = await groups(lab);
  const combos = n.reduce((acc, k) => acc.flatMap(c => Array.from({ length: k }, (_, i) => [...c, i])), [[]]);
  for (const c of combos) { for (let g = 0; g < c.length; g += 1) await pressIn(lab, g, c[g]); await p.waitForTimeout(80);
    const vals = SLIDERS[lab][0] ?? [null];
    for (const v of vals) { if (v !== null) await set(lab, 0, v);
      const edge = c.every((x, g) => x === 0 || x === n[g] - 1) && (v === null || v === vals[0] || v === vals[vals.length - 1]);
      await report(lab, `${lab}-${c.join('-')}-${v}`, false); if (shots && edge) await shot('#' + lab, `${lab}-${c.join('-')}-${v}`); } }
}
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));
const focusable = await p.evaluate(() => [...document.querySelectorAll('.credit-lesson .flow-lab input, .credit-lesson .flow-lab button')].filter(e => e.tabIndex < 0).length);
console.log('controls outside the tab order:', focusable);

// The text is saved from a fresh load, so every lab shows its opening state, not the last state driven above.
if (shots === 'text') { await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.credit-lesson');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.credit-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const l = document.querySelector('.credit-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    const links = [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    return { text, labels, links, readouts: [...l.querySelectorAll('.flow-readout')].map(e => e.innerText) }; });
  fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n')); }
console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();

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
await p.goto(base + '/learn/topic/plasticity-sensory-systems-motor-systems', { waitUntil: 'load' }); await p.waitForSelector('.plast-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.plast-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.plast-lesson .lesson-code-source__pending').count());

// The opening state tests every drawing; after a lab control moves, only that lab's own drawings are
// tested again (the full pass's speed-up; every test is the same).
const check = (scope) => p.evaluate((scope) => {
  const bad = [], lesson = document.querySelector('.plast-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (scope ? document.querySelector(scope) : lesson).querySelectorAll('svg[role=img]').forEach(s => {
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
}, scope);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.plast-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.plast-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async (lab) => (await check(lab ? '#' + lab : undefined)).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.locator(`#${lab} .flow-choice button`).nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };

if (shots) for (const f of await p.locator('.plast-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots === 'shots') for (const [i, t] of (await p.locator('.plast-lesson .plast-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });

// keyboard: every range input and every choice button takes focus and answers to keys
const keys = await p.evaluate(() => [...document.querySelectorAll('.plast-lesson .flow-lab input[type=range], .plast-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
{ const e = p.locator('#plast-clock-lab input[type=range]').first(); await e.focus(); const a = await e.inputValue(); await p.keyboard.press('ArrowLeft'); const b2 = await e.inputValue(); await p.keyboard.press('ArrowRight');
  console.log('clock slider by keyboard:', a, '->', b2, '->', await e.inputValue());
  const c = p.locator('#plast-policy-lab .flow-choice button').nth(1); await c.focus(); await p.keyboard.press('Enter'); console.log('policy button by keyboard pressed:', await c.getAttribute('aria-pressed')); await p.locator('#plast-policy-lab .flow-choice button').nth(0).click(); }

let l = 'plast-clock-lab'; await report(l, 'clock-open', true); await shot('#' + l, 'clock-open');
for (const v of [0, 1, 3, 10, 20, 27, 40, 52, 60, 78, 84]) { await set(l, 0, v); await report(l, `clock-${v}`, v === 0 || v === 84 || v === 40); if (v === 0 || v === 40) await shot('#' + l, `clock-${v}`); }
l = 'plast-loop-lab'; await report(l, 'loop-open', true); await shot('#' + l, 'loop-open');
for (const u of [0, 0.05, 0.9, 1.6]) for (const w of [0, 0.02, 1.3, 2.04, 2.4]) for (const c of [0, 1.5, 3]) for (const seed of (u === 0.05 && w === 0.02 ? [1, 2, 10, 20] : [1, 20])) {
  await set(l, 0, u); await set(l, 1, w); await set(l, 2, c); await set(l, 3, seed);
  const end = (u === 0 || u === 1.6) && (w === 0 || w === 2.4) && c !== 1.5 && seed === 1; await report(l, `loop-${u}-${w}-${c}-${seed}`, end || (u === 0.9 && w === 1.3 && c === 1.5 && seed === 1));
  if (shots && seed === 1 && ((u === 0 && w === 0 && c === 3) || (u === 1.6 && w === 2.4 && c === 3) || (u === 0.9 && w === 1.3 && c === 1.5) || (u === 0.05 && w === 2.04 && c === 0))) await shot('#' + l, `loop-${u}-${w}-${c}`);
}
l = 'plast-policy-lab'; await report(l, 'policy-open', true); await shot('#' + l, 'policy-open');
for (const pol of [0, 1, 2, 3, 4]) for (const ch of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) { await press(l, pol); await set(l, 0, ch);
  await report(l, `policy-${pol}-${ch}`, ch === 0 || ch === 11); if (shots && ((pol === 0 && (ch === 0 || ch === 11)) || (pol === 4 && ch === 11))) await shot('#' + l, `policy-${pol}-${ch}`); }
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.plast-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

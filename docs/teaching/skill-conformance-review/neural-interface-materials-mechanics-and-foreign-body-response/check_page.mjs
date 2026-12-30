// node check_page.mjs (lesson: Neural Interface Materials, Mechanics and Foreign-Body Response)
// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab control driven to both ends.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: W === 768 ? 1024 : 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/neural-interface-materials-mechanics-and-foreign-body-response', { waitUntil: 'load' }); await p.waitForSelector('.mat-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.mat-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.mat-lesson .lesson-code-source__pending').count());

// `only` = a lab id: the lab-state re-check tests only that lab's own drawings (the opening state tests all).
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.mat-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (only ? lesson.querySelectorAll(`#${only} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    // every stroke, whether drawn above or below the label, sampled densely
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    // Filled shapes count with their whole area; an unfilled rectangle (an outline) counts with its four edges,
    // so a label inside a box passes and a label crossed by an edge fails.
    const filled = e => { const f = e.getAttribute('fill'), o = e.getAttribute('fill-opacity'); return !(f === 'none' || o === '0'); };
    const shapes = [...s.querySelectorAll('rect, circle')].filter(filled).map(e => e.getBoundingClientRect());
    [...s.querySelectorAll('rect')].filter(e => !filled(e)).forEach(e => { const z = e.getBoundingClientRect(), t = 0.6;
      shapes.push({ left: z.left - t, right: z.right + t, top: z.top - t, bottom: z.top + t }, { left: z.left - t, right: z.right + t, top: z.bottom - t, bottom: z.bottom + t },
        { left: z.left - t, right: z.left + t, top: z.top, bottom: z.bottom }, { left: z.right - t, right: z.right + t, top: z.top, bottom: z.bottom }); });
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
}, only ?? null);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.mat-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.mat-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of controls ${Math.round(k.bottom - c.top)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const labIds = await p.evaluate(() => [...document.querySelectorAll('.flow-lab')].map(l => l.id).filter(Boolean)), opening = {};
for (const id of labIds) opening[id] = await check(id);
const fresh = async lab => (await check(lab)).filter(x => !(opening[lab] ?? before).includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, i) => p.locator(`#${lab} .flow-choice button`).nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
let states = 0, faults = 0;
const report = async (lab, name, show) => { await p.waitForTimeout(60); states += 1; const f = await fresh(lab); faults += f.length;
  const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ');
  if (f.length || show) console.log(name, '|', text, f); if (/undefined|NaN|Infinity/.test(text)) { faults += 1; console.log(name, 'BAD READOUT'); } };

if (shots) for (const f of await p.locator('.mat-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots === 'shots') for (const [i, t] of (await p.locator('.mat-lesson .mat-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });

// keyboard: every range input and every choice button takes focus and answers to keys
const keys = await p.evaluate(() => [...document.querySelectorAll('.mat-lesson .flow-lab input[type=range], .mat-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
{ const e = p.locator('#mat-bend-lab input[type=range]').first(); await e.focus(); const a = await e.inputValue(); await p.keyboard.press('ArrowRight'); const b2 = await e.inputValue(); await p.keyboard.press('ArrowLeft');
  console.log('thickness slider by keyboard:', a, '->', b2, '->', await e.inputValue()); }

// lab 1: buttons 0-4 material, 5-6 tethered; sliders: thickness (or diameter), width (rectangles only), length
let l = 'mat-bend-lab'; await report(l, 'bend-open', true); await shot('#' + l, 'bend-open');
for (const m of [0, 1, 2, 3, 4]) { await press(l, m);
  const rect = m < 3, nS = rect ? 3 : 2;
  for (const h of [5, 20, 35, 60]) for (const w of rect ? [20, 100, 200] : [null]) for (const len of [1, 2.5, 4]) for (const t of [5, 6]) {
    await set(l, 0, h); if (rect) await set(l, 1, w); await set(l, nS - 1, len); await press(l, t);
    await report(l, `bend-${m}-${h}-${w}-${len}-${t}`, (h === 5 || h === 60) && len === 4 && t === 5 && (w === null || w === 200));
    if (shots && m === 0 && h === 60 && len === 1 && t === 5 && w === 200) await shot('#' + l, 'bend-stiff'); if (shots && m === 2 && h === 5 && len === 4 && t === 5 && w === 20) await shot('#' + l, 'bend-soft'); }
  await press(l, 5); }
await press(l, 1); await set(l, 0, 15); await set(l, 1, 100); await set(l, 2, 2);
// lab 2: buttons 0-2 encapsulation, 3-6 crack, 7-9 roughening
l = 'mat-spectrum-lab'; await report(l, 'spectrum-open', true); await shot('#' + l, 'spectrum-open');
for (const e of [0, 1, 2]) for (const c of [3, 4, 5, 6]) for (const r of [7, 8, 9]) { await press(l, e); await press(l, c); await press(l, r);
  await report(l, `spectrum-${e}${c}${r}`, (e === 0 && c === 3 && r === 7) || (e === 2 && c === 6 && r === 9)); if (shots && e === 1 && c === 5 && r === 7) await shot('#' + l, 'spectrum-crack'); }
console.log('lab states tried', states, 'new faults in them', faults);
console.log((await spans()).join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.mat-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

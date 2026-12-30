// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab control state visited.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call.
// Also writes every reachable lab readout to <out>/lab-states-<size>.txt for the practice leak check.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/internally-generated-states-neural-correlates-of-behavior', { waitUntil: 'load' }); await p.waitForSelector('.nst-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
await p.evaluate(() => document.querySelectorAll('.nst-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.nst-lesson .lesson-code-source__pending').count());

// scope: when given (a lab's id), only that lab's drawings get the costly label tests; the opening state checks every drawing.
const check = scope => p.evaluate(scope => {
  const bad = [], lesson = document.querySelector('.nst-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (scope ? document.querySelectorAll(`#${scope} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
    const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')].filter(t => t.textContent.trim()), r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ': label smaller than 12 px');
    const strokes = [...s.querySelectorAll('line, path, polyline')].filter(e => e.getTotalLength).map(e => { const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(40, Math.ceil(n / 2)); return Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m)); });
    const shapes = [...s.querySelectorAll('rect, circle')].map(e => e.getBoundingClientRect());
    texts.forEach((t, i) => {
      const q = r[i], inX = x => x > q.left + 1 && x < q.right - 1, inY = y => y > q.top + 4 && y < q.bottom - 4;
      if (strokes.some(points => points.some(z => inX(z.x) && inY(z.y)))) bad.push(`${name}: line through “${t.textContent}”`);
      if (shapes.some(z => z.left < q.right - 1 && q.left + 1 < z.right && z.top < q.bottom - 4 && q.top + 4 < z.bottom && !(z.left <= q.left && z.right >= q.right && z.top <= q.top && z.bottom >= q.bottom))) bad.push(`${name}: mark on “${t.textContent}”`);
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
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, scope);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.nst-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.nst-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const fresh = async lab => (await check(lab)).filter(x => !before.includes(x));
let states = 0, faults = 0;
const lab = [];
const minFont = () => p.evaluate(() => Math.min(...[...document.querySelectorAll('.nst-lesson svg[role=img] text')].map(t => t.getBoundingClientRect().height ? parseFloat(getComputedStyle(t).fontSize) : 99)));
let smallest = await minFont();
const clickBy = async (l, group, text) => { await p.locator(`#${l} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click(); };
const report = async (l, name, show) => {
  await p.waitForTimeout(60); states += 1; const f = await fresh(l); faults += f.length;
  const t = (await p.locator(`#${l}`).innerText()).replace(/\s+/g, ' ');
  const svg = await p.evaluate(x => [...document.querySelectorAll(`#${x} svg text`)].map(e => e.textContent).join(' | ') + ' || ' + [...document.querySelectorAll(`#${x} svg`)].map(s => s.getAttribute('aria-label')).join(' '), l);
  lab.push(`${name}\t${t}\t${svg}`);
  if (f.length || show) console.log(name, f);
  if (/undefined|NaN|Infinity/.test(t)) { faults += 1; console.log(name, 'BAD READOUT'); }
  smallest = Math.min(smallest, await minFont());
  if (shots === 'shots' && show) await p.locator('#' + l).screenshot({ path: `${out}/${tag}-${name}.png` });
};
if (shots === 'shots') for (const f of await p.locator('.nst-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

let l = 'nst-stack-lab';
for (const s of ['trial order', 'pupil', 'running', 'face motion', 'hidden arousal']) { await clickBy(l, 'Sort trials by', s); await report(l, `stack-${s}`, s === 'trial order' || s === 'hidden arousal'); }
await clickBy(l, 'Sort trials by', 'other cells');
for (const c of ['5', '20', '80', '320']) { await p.locator(`#${l} .flow-choice[aria-label="Cells recorded"] button`, { hasText: new RegExp(`^${c}$`) }).first().click(); await report(l, `stack-peers-${c}`, c === '5' || c === '320'); }
l = 'nst-wiring-lab';
for (const w of ['A: common cause', 'B: face drives cell', 'C: cell drives face']) for (const v of ['observe', 'set the face']) {
  await clickBy(l, 'Wiring', w); await clickBy(l, 'Experiment', v);
  if (w.startsWith('A')) for (const s of ['camera 10', 'camera 5', 'camera 2', 'equal', 'cell 2', 'cell 5', 'cell 10']) { await clickBy(l, 'Slower path (bins)', s); await report(l, `wiring-${w[0]}-${v}-${s}`, s === 'camera 10' || s === 'cell 10'); }
  else await report(l, `wiring-${w[0]}-${v}`, true);
}
l = 'nst-regress-lab';
for (const c of ['lick-only', 'grating', 'decision', 'grating + uninstructed']) for (const a of ['nothing', 'pupil, before', 'uninstructed movement', 'lick', 'pupil + lick']) {
  await p.locator(`#${l} .flow-choice[aria-label="Cell"] button`, { hasText: new RegExp(`^${c.replace('+', '\\+')}$`) }).first().click();
  await p.locator(`#${l} .flow-choice[aria-label="Regressed out"] button`, { hasText: new RegExp(`^${a.replace('+', '\\+')}$`) }).first().click();
  await report(l, `regress-${c}-${a}`, a === 'lick');
}
l = 'nst-drift-lab';
for (const t of ['0', '2', '5', '20', '100']) for (const k of ['1', '2', '3', '4', '5']) {
  await p.locator(`#${l} .flow-choice[aria-label="Time constant (bins)"] button`, { hasText: new RegExp(`^${t}$`) }).first().click();
  await p.locator(`#${l} .flow-choice[aria-label="Pair"] button`, { hasText: new RegExp(`^${k}$`) }).first().click();
  await report(l, `drift-${t}-${k}`, k === '1' && (t === '0' || t === '100'));
}
console.log('lab states tried', states, 'new faults in them', faults, 'smallest drawing label px', smallest);
fs.writeFileSync(`${out}/lab-states-${tag}.txt`, lab.join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.nst-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

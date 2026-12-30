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
await p.goto(base + '/learn/topic/neural-oscillations-attention-in-the-brain', { waitUntil: 'load' }); await p.waitForSelector('.osc-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
await p.evaluate(() => document.querySelectorAll('.osc-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.osc-lesson .lesson-code-source__pending').count());

// `only` = a lab id: the lab-state re-check tests only that lab's own drawings (the opening state tests all).
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.osc-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (only ? lesson.querySelectorAll(`#${only} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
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
  for (const word of ['undefined', 'NaN', 'Infinity', '[object']) if (text.includes(word)) bad.push('rendered text holds ' + word);
  lesson.querySelectorAll('td, dd').forEach(e => { if (!e.textContent.trim()) bad.push('empty cell'); });
  return bad;
}, only ?? null);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.osc-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.osc-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  return `${l.id}: drawing ${Math.round(c.height)} px; drawing bottom to last control ${Math.round(k.bottom - c.bottom)} px; drawing top to end of result ${Math.round(f.bottom - c.top)} px; window ${innerHeight} px`; }));
const before = await check(); console.log('opening state', before);
console.log((await spans()).join('\n'));
const labIds = await p.evaluate(() => [...document.querySelectorAll('.flow-lab')].map(l => l.id).filter(Boolean)), opening = {};
for (const id of labIds) opening[id] = await check(id);
const fresh = async lab => (await check(lab)).filter(x => !(opening[lab] ?? before).includes(x));
let states = 0, faults = 0;
const lab = [];
const minFont = () => p.evaluate(() => Math.min(...[...document.querySelectorAll('.osc-lesson svg[role=img] text')].map(t => t.getBoundingClientRect().height ? parseFloat(getComputedStyle(t).fontSize) : 99)));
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
if (shots === 'shots') for (const f of await p.locator('.osc-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

const pick = async (l, group, text) => { await p.locator(`#${l} .flow-choice[aria-label="${group}"] button`, { hasText: new RegExp(`^${text.replace(/[.+()]/g, '\\$&')}$`) }).first().click(); };
let l = 'osc-regime-lab';
for (const d of ['0.8', '0.95', '1.05', '1.2']) for (const s2 of ['.05', '.1', '.2', '.3']) { await pick(l, 'Drive', d); await pick(l, 'Noise SD', s2); await report(l, `regime-${d}-${s2}`, s2 === '.1'); }
l = 'osc-wiring-lab';
for (const w of ['1', '2', '3', '4', '5']) for (const q of ['off', 'on']) { await pick(l, 'Wiring', w); await pick(l, 'Pulses into A', q); await report(l, `wiring-${w}-${q}`, q === 'on'); }
l = 'osc-attention-lab';
for (const c of ['rate +20 %', 'power +69 %', 'both', 'timing']) for (const n of ['1', '4']) { await pick(l, 'Change from base', c); await pick(l, 'Field noise rms', n); await report(l, `attention-${c}-${n}`, n === '4'); }
l = 'osc-behaviour-lab';
for (const c of ['no course', 'ρAR 0', 'ρAR .5', 'ρAR .8', 'ρAR .9']) for (const r of ['none', '.15', '.25', '.5']) {
  await p.locator(`#${l} .flow-choice[aria-label="Each person's own course"] button`).filter({ hasText: c.replace('ρAR ', '') === 'no course' ? 'no course' : c.replace('ρAR ', '') }).last().click();
  await pick(l, '6 Hz rhythm (only with .8)', r); await report(l, `behaviour-${c}-${r}`, r === 'none' || c === 'ρAR .8');
}
console.log('lab states tried', states, 'new faults in them', faults, 'smallest drawing label px', smallest);
fs.writeFileSync(`${out}/lab-states-${tag}.txt`, lab.join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.osc-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

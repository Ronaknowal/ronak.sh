// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at ONE size, with every lab control driven to both ends.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run one size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
// Also writes every reachable lab readout to <out>/lab-states.txt for the practice leak check.
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/neuroscience-experimental-design-pseudoreplication-and-statistical-power', { waitUntil: 'load' }); await p.waitForSelector('.xdes-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.xdes-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('programs still loading:', await p.locator('.xdes-lesson .lesson-code-source__pending').count());

// `only` = a lab id: the lab-state re-check tests only that lab's own drawings (the opening state tests all).
const check = only => p.evaluate(only => {
  const bad = [], lesson = document.querySelector('.xdes-lesson'), column = lesson.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  (only ? lesson.querySelectorAll(`#${only} svg[role=img]`) : lesson.querySelectorAll('svg[role=img]')).forEach(s => {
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
}, only ?? null);
const spans = () => p.evaluate(() => [...document.querySelectorAll('.xdes-lesson .flow-lab')].map(l => {
  const c = l.querySelector('.xdes-canvas').getBoundingClientRect(), k = l.querySelector('.flow-controls').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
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


if (shots) for (const f of await p.locator('.xdes-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const keys = await p.evaluate(() => [...document.querySelectorAll('.xdes-lesson .flow-lab input[type=range], .xdes-lesson .flow-lab .flow-choice button')].filter(e => e.tabIndex < 0 || e.disabled).length);
console.log('lab controls that cannot take keyboard focus:', keys);
const minFont = () => p.evaluate(() => Math.min(...[...document.querySelectorAll('.xdes-lesson svg[role=img] text')].map(t => t.getBoundingClientRect().height ? parseFloat(getComputedStyle(t).fontSize) : 99)));
let smallest = await minFont();
const lab = [];
const grab = async (l, name) => { const t = (await p.locator(`#${l}`).innerText()).replace(/\s+/g, ' '); const svg = await p.evaluate(x => [...document.querySelectorAll(`#${x} svg text`)].map(t => t.textContent).join(' | ') + ' || ' + [...document.querySelectorAll(`#${x} svg`)].map(s => s.getAttribute('aria-label')).join(' '), l); lab.push(`${name}\t${t}\t${svg}`); };
const clickBy = async (l, group, text) => { await p.locator(`#${l} .flow-choice[aria-label="${group}"] button`, { hasText: new RegExp(`^${text}$`) }).first().click(); };
let l = 'xdes-nested-lab';
for (const icc of ['0', '.05', '.2', '.35', '.5', '.8']) for (const c of ['1', '2', '5', '10', '20', '50', '100', '200', '500']) for (const r of ['3', '6', '12']) {
  await clickBy(l, 'ICC', icc); await clickBy(l, 'Cells per rat', c); await clickBy(l, 'Rats per arm', r);
  const name = `nested-${icc}-${c}-${r}`; await report(l, name, (icc === '0' || icc === '.8') && (c === '1' || c === '500') && r !== '6'); await grab(l, name);
  smallest = Math.min(smallest, await minFont());
  if (shots && ((icc === '.2' && c === '50' && r === '3') || (icc === '.8' && c === '500' && r === '12') || (icc === '0' && c === '1' && r === '3'))) await shot('#' + l, name);
}
l = 'xdes-planner-lab';
for (const a of [4, 6, 8, 12, 20, 22, 30, 40]) for (const c of ['5', '10', '20', '50', '100', '200']) for (const d of ['split arms', 'both arms per animal']) {
  await set(l, 0, a); await clickBy(l, 'Cells per animal (per shank)', c); await clickBy(l, 'Design', d);
  const wob = d === 'split arms' ? [null] : ['0', '5', '10', '20'];
  for (const w of wob) { if (w !== null) await clickBy(l, 'Shank wobble (µV)', w);
    const name = `planner-${a}-${c}-${d}-${w}`; await report(l, name, (a === 4 || a === 40) && (c === '5' || c === '200') && (w === null || w === '20')); await grab(l, name);
    smallest = Math.min(smallest, await minFont());
    if (shots && ((a === 6 && c === '20' && w === null) || (a === 40 && c === '200' && w === '0') || (a === 4 && c === '5' && w === '20'))) await shot('#' + l, name); }
}
// every animal count once more, at the default other settings, both designs
for (const d of ['split arms', 'both arms per animal']) { await clickBy(l, 'Design', d); await clickBy(l, 'Cells per animal (per shank)', '20'); if (d !== 'split arms') await clickBy(l, 'Shank wobble (µV)', '10');
  for (let a = 4; a <= 40; a += 2) { await set(l, 0, a); const name = `planner-all-${a}-${d}`; await report(l, name, false); await grab(l, name); } }
l = 'xdes-trap-lab';
for (let i = 0; i <= 18; i += 1) { const v = 6 + 0.5 * i; await set(l, 0, v); const name = `trap-${v}`; await report(l, name, i === 0 || i === 18); await grab(l, name); smallest = Math.min(smallest, await minFont()); if (shots && (i === 0 || i === 6 || i === 18)) await shot('#' + l, name); }
console.log('lab states tried', states, 'new faults in them', faults, 'smallest drawing label px', smallest);
console.log((await spans()).join('\n'));
fs.writeFileSync(`${out}/lab-states-${tag}.txt`, lab.join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const l = document.querySelector('.xdes-lesson');
    const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
    const hidden = [...l.querySelectorAll('.katex-mathml, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
    return { text, labels, links: [...new Set([...l.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links, null, 1)); }
console.log('errors', errors); await b.close();

// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text] : layout checks and pictures, one size per call.
// PLAYWRIGHT_PACKAGE names the playwright folder. Adapted from the signalling lesson's check.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/signals-and-systems-for-neuroengineering', { waitUntil: 'load' }); await p.waitForSelector('.sys-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.sys-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { s.querySelectorAll('line, path, polyline, rect').forEach(e => { if (!e.getTotalLength || e.closest('defs')) return; const q = e.getBoundingClientRect(); if (q.right < r[i].left || q.left > r[i].right || q.bottom < r[i].top || q.top > r[i].bottom) return; const n = e.getTotalLength(), m = e.getScreenCTM(), hit = Array.from({ length: 81 }, (_, k) => e.getPointAtLength(n * k / 80).matrixTransform(m)).some(z => z.x > r[i].left + 1 && z.x < r[i].right - 1 && z.y > r[i].top + 5 && z.y < r[i].bottom - 5); if (hit) bad.push(`${name}: line through “${t.textContent}”`); }); if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    s.querySelectorAll('circle, path, rect').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.left < box.left - 3 || q.right > box.right + 3 || q.top < box.top - 3 || q.bottom > box.bottom + 3)) bad.push(`${name}: mark outside the drawing`); }); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .neural-equation').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.sys-canvas').getBoundingClientRect(); l.querySelectorAll('.flow-slider, .flow-choice').forEach(k => { const q = k.getBoundingClientRect(); const gap = Math.max(0, q.top - c.bottom); if (gap > innerHeight) bad.push(`lab ${l.id}: control ${Math.round(gap)} px below its drawing`); }); if (/NaN|undefined|Infinity/.test(l.querySelector('.flow-readout').textContent)) bad.push(`lab ${l.id}: bad number in the result`); });
  if (/NaN|undefined|Infinity/.test(root.innerText)) bad.push('bad number in the text');
  return [...new Set(bad)]; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots === 'shots') for (const f of await p.locator('.sys-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots === 'shots') for (const [i, t] of (await p.locator('.sys-lesson .sys-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });
let states = 0, faults = 0; const readouts = [];
const report = async (lab, name, picture) => { await p.waitForTimeout(80); const f = await fresh(); states += 1; faults += f.length; const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' '); readouts.push(text); console.log(name, '|', text, f.length ? f : ''); if (picture) await shot('#' + lab, name); };
let l = 'sys-convolution-lab'; await report(l, 'conv-open', true);
for (let a = 0; a < 3; a += 1) for (let r = 0; r < 3; r += 1) { await press(l, 0, a); await press(l, 1, r); const mx = await p.evaluate(x => Number(document.querySelector(`#${x} input[type=range]`).max), l); for (let u = 0; u <= mx; u += 1) { await set(l, 0, u); await report(l, `conv-${a}-${r}-${u}`, u === mx && (a + r) % 2 === 0); } }
l = 'sys-band-lab'; await report(l, 'band-open', true);
for (let w = 0; w < 3; w += 1) for (let c = 0; c < 3; c += 1) for (let o = 0; o < 3; o += 1) for (let a = 0; a < 3; a += 1) { await press(l, 0, w); await press(l, 1, c); await press(l, 2, o); await press(l, 3, a); await report(l, `band-${w}${c}${o}${a}`, (w === 2 && c === 2 && o === 2 && a === 0) || (w === 0 && c === 0 && o === 0 && a === 2)); }
l = 'sys-carry-lab'; await report(l, 'carry-open', true);
for (let r = 0; r < 5; r += 1) for (let a = 0; a < 5; a += 1) { await press(l, 0, r); await press(l, 1, a); await report(l, `carry-${r}${a}`, (r === 0 && a === 0) || (r === 4 && a === 4)); }
console.log('lab states tried', states, 'new faults in them', faults);
fs.writeFileSync(`${out}/readouts-${tag}.json`, JSON.stringify(readouts));
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.sys-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, labels: [...document.querySelectorAll('.sys-lesson svg[role=img], .sys-lesson section[aria-label]')].map(e => e.getAttribute('aria-label')), links: [...document.querySelectorAll('.sys-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.json`, JSON.stringify(r.labels, null, 1)); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

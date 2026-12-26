// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]  : layout checks and pictures, one size per call.
// PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/neurons-synapses-neural-signaling', { waitUntil: 'load' }); await p.waitForSelector('.signal-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), 'built text present:', await p.evaluate(() => document.body.innerText.includes('That expectation failed')));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.signal-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { s.querySelectorAll('line, path, polyline').forEach(e => { if (!e.getTotalLength || e.closest('defs')) return; const q = e.getBoundingClientRect(); if (q.right < r[i].left || q.left > r[i].right || q.bottom < r[i].top || q.top > r[i].bottom) return; const n = e.getTotalLength(), m = e.getScreenCTM(), hit = Array.from({ length: 61 }, (_, k) => e.getPointAtLength(n * k / 60).matrixTransform(m)).some(z => z.x > r[i].left + 1 && z.x < r[i].right - 1 && z.y > r[i].top + 5 && z.y < r[i].bottom - 5); if (hit) bad.push(`${name}: line through “${t.textContent}”`); }); if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    s.querySelectorAll('circle, path, rect').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.left < box.left - 3 || q.right > box.right + 3 || q.top < box.top - 3 || q.bottom > box.bottom + 3)) bad.push(`${name}: mark outside the drawing`); }); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.signal-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); if (/NaN|undefined|Infinity/.test(l.querySelector('.flow-readout').textContent)) bad.push(`lab ${l.id}: bad number in the result`); });
  return [...new Set(bad)]; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.signal-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots) for (const [i, t] of (await p.locator('.signal-lesson .signal-table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });
let states = 0, faults = 0;
const report = async (lab, name, picture) => { await p.waitForTimeout(90); const f = await fresh(); states += 1; faults += f.length; console.log(name, '|', (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' '), f.length ? f : ''); if (picture) await shot('#' + lab, name); };
let l = 'signal-microphone-lab'; await report(l, 'lab-microphone-open', true);
for (const d of [5, 15, 30, 150]) for (const a of [0, 1, 2]) for (const t of [40, 220, 300]) { await set(l, 0, d); await press(l, 0, a); await set(l, 1, t); await report(l, `lab-microphone-${d}-${a}-${t}`, (d === 5 && a === 2 && t === 300) || (d === 150 && a === 0 && t === 40)); }
l = 'signal-relay-lab'; await report(l, 'lab-relay-open', true);
for (const q of [0, 0.14, 0.6]) for (const n of [1, 5, 30]) { await set(l, 0, q); await set(l, 1, n); await report(l, `lab-relay-${q}-${n}`, (q === 0 && n === 1) || (q === 0.6 && n === 30)); }
l = 'signal-merge-lab'; await report(l, 'lab-merge-open', true);
for (const u of [0.1, 0.5, 1]) for (const r of [0.5, 5, 20]) for (const m of [1, 60]) { await set(l, 0, u); await set(l, 1, r); await set(l, 2, m); await report(l, `lab-merge-${u}-${r}-${m}`, (u === 0.1 && r === 20 && m === 60) || (u === 1 && r === 0.5 && m === 1)); }
l = 'signal-reading-lab'; await report(l, 'lab-reading-open', true);
for (const k of [0, 1, 2]) { await press(l, 0, k); const n = await p.locator(`#${l} .flow-choice`).nth(1).locator('button').count(); for (let i = 0; i < n; i += 1) { await press(l, 1, i); await report(l, `lab-reading-${k}-${i}`, i === n - 1 || i === 0); } }
console.log('lab states tried', states, 'new faults in them', faults);
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.signal-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, labels: [...document.querySelectorAll('.signal-lesson svg[role=img], .signal-lesson section[aria-label]')].map(e => e.getAttribute('aria-label')), links: [...document.querySelectorAll('.signal-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.json`, JSON.stringify(r.labels, null, 1)); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

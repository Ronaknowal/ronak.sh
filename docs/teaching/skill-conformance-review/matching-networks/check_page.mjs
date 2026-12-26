// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots]  : layout checks and pictures. PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/matching-networks', { waitUntil: 'load' }); await p.waitForSelector('.mat-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.mat-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.mat-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.mat-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.mat-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
for (const l of ['leaf', 'crowd', 'third', 'dial']) await shot(`#mat-${l}-lab`, `lab-${l}-open`);
const report = async (lab, name) => { await p.waitForTimeout(150); console.log(name, await p.locator(`#${lab} .flow-readout`).innerText(), await fresh()); await shot('#' + lab, name); };
const press = async (lab, text) => { const x = p.locator(`#${lab} button`, { hasText: new RegExp(`^${text}$`) }); if (await x.count()) await x.first().click(); };
for (const l of ['leaf', 'crowd', 'third', 'dial']) { await press(`mat-${l}-lab`, 'Pause'); await press(`mat-${l}-lab`, 'Reset'); await report(`mat-${l}-lab`, `lab-${l}-reset`); }
for (const [t, x, y] of [[-10, 2, 6], [13, 2, 6], [14, 2, 6], [50, 2, 6], [0, 0, 4], [20, 10, 13], [50, 10, 4], [-10, 0, 13], [12, 8.5, 11]]) { await set('mat-leaf-lab', 0, t); await set('mat-leaf-lab', 1, x); await set('mat-leaf-lab', 2, y); await report('mat-leaf-lab', `lab-leaf-${t}-${x}-${y}`); }
await press('mat-leaf-lab', 'Reset'); await press('mat-leaf-lab', 'a stray neighbour'); for (const t of [-10, 12]) { await set('mat-leaf-lab', 0, t); await report('mat-leaf-lab', `lab-leaf-stray-${t}`); }
await press('mat-leaf-lab', 'Reset'); await p.locator('#mat-leaf-lab svg[role=img]').scrollIntoViewIfNeeded(); const area = await p.locator('#mat-leaf-lab svg[role=img]').boundingBox(), kx = area.height / 148;
const spot = [area.x + (10 + 0.2 * (area.width / kx - 18)) * kx, area.y + (98 - (6 - 4) / 9 * 92) * kx]; await p.mouse.move(...spot); await p.mouse.down(); await p.mouse.move(spot[0] + 60, spot[1] - 40, { steps: 5 }); await p.mouse.up(); await report('mat-leaf-lab', 'lab-leaf-dragged');
for (const [n, t] of [[1, 18], [2, 18], [3, 18], [4, 18], [6, 18], [6, -6], [6, 40], [1, 40]]) { await set('mat-crowd-lab', 0, n); await set('mat-crowd-lab', 1, t); await report('mat-crowd-lab', `lab-crowd-${n}-${t}`); }
for (const [x, y] of [[8, 6], [3, 14], [0, 4], [10, 14], [10, 4], [4, 8], [2, 7]]) { await set('mat-third-lab', 0, x); await set('mat-third-lab', 1, y); await report('mat-third-lab', `lab-third-${x}-${y}`); }
for (const e of ['1 form', '2 forms', '4 forms', '5-way 5-shot', '20-way 5-shot']) for (const s of ['linear map', 'tilt undone', 'stroke directions', 'centred pixels', 'raw pixels']) { await press('mat-dial-lab', e); await press('mat-dial-lab', s); await report('mat-dial-lab', `lab-dial-${e.replace(/ /g, '')}-${s.replace(/ /g, '')}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.mat-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.mat-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

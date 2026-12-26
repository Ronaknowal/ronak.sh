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
await p.goto(base + '/learn/topic/prototypical-networks', { waitUntil: 'load' }); await p.waitForSelector('.pro-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.pro-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.pro-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.pro-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.pro-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
for (const l of ['standin', 'line', 'club', 'uneven']) await shot(`#pro-${l}-lab`, `lab-${l}-open`);
const report = async (lab, name) => { await p.waitForTimeout(150); console.log(name, await p.locator(`#${lab} .flow-readout`).innerText(), await fresh()); await shot('#' + lab, name); };
const press = async (lab, text) => { const x = p.locator(`#${lab} button`, { hasText: new RegExp(`^${text}$`) }); if (await x.count()) await x.first().click(); };
const stop = async lab => { await press(lab, 'Pause'); await press(lab, 'Reset'); };
let l = 'pro-standin-lab'; await stop(l);
for (const [a, x] of [[4, [1, 2, 9]], [10, [0, 0, 0]], [0, [10, 10, 10]], [5, [0, 5, 10]], [2.5, [9.5, 0.5, 9.5]]]) { for (const i of [0, 1, 2]) await set(l, i + 1, x[i]); await set(l, 0, a); await report(l, `lab-standin-${a}-${x.join('_')}`); }
l = 'pro-line-lab'; await stop(l); await report(l, 'lab-line-start');
for (const [x, y] of [[5, 1], [9, 9], [5, 9], [9, 1], [5, 8]]) { await set(l, 0, x); await set(l, 1, y); await report(l, `lab-line-${x}-${y}`); }
l = 'pro-club-lab'; await stop(l);
for (const kept of ['one average', 'two averages']) for (const y of [2, 4.5, 6, 7.5, 9]) { await press(l, kept); await set(l, 0, y); await report(l, `lab-club-${kept.split(' ')[0]}-${y}`); }
l = 'pro-uneven-lab'; await stop(l);
for (const rule of ['nothing', 'bias', 'pull']) for (const K of [1, 3, 10]) { await press(l, rule); await set(l, 0, K); await report(l, `lab-uneven-${rule.replace(' ', '')}-${K}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.pro-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.pro-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

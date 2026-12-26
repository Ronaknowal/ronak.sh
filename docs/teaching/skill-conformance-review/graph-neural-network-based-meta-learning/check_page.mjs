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
await p.goto(base + '/learn/topic/graph-neural-network-based-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.gm-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.gm-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.gm-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.gm-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.gm-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const labs = ['rounds', 'mix', 'light'];
for (const l of labs) await shot(`#gm-${l}-lab`, `lab-${l}-open`);
const report = async (lab, name) => { await p.waitForTimeout(150); console.log(name, await p.locator(`#${lab} .flow-readout`).innerText(), await fresh()); await shot('#' + lab, name); };
const press = async (lab, text) => { const x = p.locator(`#${lab} button`, { hasText: new RegExp(`^${text}$`) }); if (await x.count()) await x.first().click(); };
for (const l of labs) { await press(`gm-${l}-lab`, 'Pause'); await press(`gm-${l}-lab`, 'Reset'); await report(`gm-${l}-lab`, `lab-${l}-reset`); }
for (const way of ['pass names on', 'renew averages']) for (const far of ['on the table', 'taken away']) { await press('gm-rounds-lab', way); await press('gm-rounds-lab', far); await press('gm-rounds-lab', 'Pause');
  for (const [round, middle] of [[0, 5], [1, 5], [3, 5], [5, 5], [5, 2], [5, 8], [2, 3], [2, 4], [2, 6.9]]) { await set('gm-rounds-lab', 1, middle); await set('gm-rounds-lab', 0, round); await report('gm-rounds-lab', `lab-rounds-${way.slice(0, 5).trim()}-${far.slice(0, 2)}-${round}-${middle}`); } }
for (const rule of ['class average', 'renewed', 'equal totals']) for (const c of [[8, 8, 8], [1, 1, 1], [8, 3, 1], [0, 8, 0], [0, 0, 8], [8, 0, 0]]) { await press('gm-mix-lab', rule); for (const k of [0, 1, 2]) await set('gm-mix-lab', k, 1); for (const k of [0, 1, 2]) await set('gm-mix-lab', k, c[k]); await report('gm-mix-lab', `lab-mix-${rule.slice(0, 5)}-${c.join('')}`); }
for (const [shift, h] of [[0, 4], [2, 4], [4, 4], [0, 8], [4, 8], [0, 0], [4, 0], [1, 6]]) { await set('gm-light-lab', 0, shift); await set('gm-light-lab', 1, h); await report('gm-light-lab', `lab-light-${shift}-${h}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.gm-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.gm-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text] : layout checks and pictures. PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/meta-networks-metanet-hypernetworks-for-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.hyn-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.hyn-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.hyn-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.hyn-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.hyn-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const paper = 'hyn-paper-lab', counts = 'hyn-count-lab', start = 'hyn-start-lab', bill = 'hyn-bill-lab', states = { n: 0 };
const look = async (lab, name, keep) => { states.n += 1; await p.waitForTimeout(20); const f = await fresh(); if (f.length || keep) console.log(name, (await say(lab)).slice(0, 170), f); if (keep) await shot('#' + lab, 'lab-' + name.replace(/[^a-z0-9.-]+/gi, '_')); };
for (const way of ['nothing', 'shifts', 'scales and shifts', 'a table and shifts']) { await p.locator(`#${paper} .flow-choice[aria-label="Written"] button`, { hasText: new RegExp(`^${way}$`) }).click();
  for (const b of [0, 0.3, 0.6]) for (const t of [-0.4, 0, 0.4]) for (const d of [0.6, 1, 1.6]) { await set(paper, 0, b); await set(paper, 1, t); await set(paper, 2, d); await look(paper, `paper ${way} ${b} ${t} ${d}`, b === 0.6 && t === d - 1.2 || (b === 0.6 && t === -0.4 && d === 1.6)); } }
for (const way of ['everything', 'in chunks', 'two thin tables', 'scales and shifts']) { await click(counts, 'Write', way); for (let w = 10; w <= 150; w += 5) { await set(counts, 0, w); await look(counts, `count ${way} ${w}`, w === 150); } }
for (const way of ['usual', 'repaired', 'shared table']) { await click(start, 'Start', way); for (const w of [2, 3, 4, 5]) for (const l of [1, 2, 3]) { await set(start, 0, w); await set(start, 1, l); await p.waitForTimeout(120); await look(start, `start ${way} ${w} ${l}`, l === 3 && w !== 3); } }
for (let n = 0; n <= 9; n += 1) { await set(bill, 0, n); await look(bill, `bill ${n}`, n === 0 || n === 1 || n === 9); }
console.log('lab states', states.n);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.hyn-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.hyn-lesson .katex-mathml, .hyn-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.hyn-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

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
await p.goto(base + '/learn/topic/learned-optimizers-learning-to-optimize', { waitUntil: 'load' }); await p.waitForSelector('.lopt-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.lopt-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.lopt-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.lopt-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.lopt-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const report = async (lab, name) => { await p.waitForTimeout(120); console.log(name, (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' '), await fresh()); if (/open|1.5--0.5-2$|4-1-0$/.test(name)) await shot("#" + lab, name); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
let l = 'lopt-turns-lab'; await report(l, 'lab-turns-open');
for (const a of [0, 1, 1.5]) for (const q of [-0.5, 0.5]) for (const h of [0.5, 2]) { await set(l, 0, a); await set(l, 1, q); await set(l, 2, h); await report(l, `lab-turns-${a}-${q}-${h}`); }
l = 'lopt-early-lab'; await report(l, 'lab-early-open');
for (const j of [0, 1, 2, 3, 4]) for (const h of [0.05, 1]) for (const n of [0, 0.5]) { await press(l, 0, j); await set(l, 0, h); await set(l, 1, n); await report(l, `lab-early-${j}-${h}-${n}`); }
l = 'lopt-pairs-lab'; await report(l, 'lab-pairs-open');
for (const w of [0, 1, 2, 3]) for (const k of [0, 1, 2]) for (const d of [1, 20]) { await press(l, 0, w); await press(l, 1, k); await set(l, 0, d); await report(l, `lab-pairs-${w}-${k}-${d}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.lopt-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.lopt-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
if (shots) await p.locator('.lopt-lesson').screenshot({ path: `${out}/${tag}-page.png` }).catch(e => console.log('no page picture', String(e).slice(0, 80)));
console.log('errors', errors); await b.close();

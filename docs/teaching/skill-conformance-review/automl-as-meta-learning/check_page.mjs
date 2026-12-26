// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots]  : layout checks and pictures. PLAYWRIGHT_PACKAGE names the playwright folder; LATE_FONTS=1 delays every font by 6 seconds.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
let late = 0; if (process.env.LATE_FONTS) await p.route(/\.(woff2?|ttf|otf)(\?|$)/, async r => { late += 1; await new Promise(f => setTimeout(f, 6000)); await r.continue().catch(() => {}); }); // fonts arrive after the first layout
await p.goto(base + '/learn/topic/automl-as-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.amet-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.amet-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.amet-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.amet-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before, 'late fonts', late, 'tables as cards', await p.evaluate(() => document.querySelectorAll('.amet-table > ul').length), 'as tables', await p.evaluate(() => document.querySelectorAll('.amet-table > table').length)); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.amet-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const report = async (lab, name) => { await p.waitForTimeout(120); console.log(name, (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' '), await fresh()); if (/open|-4$|averages/.test(name)) await shot("#" + lab, name); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
let l = 'amet-averages-lab'; await report(l, 'lab-averages-open');
for (const e of [0, 1]) for (const k of [0, 1, 2]) { await press(l, 1, e); await press(l, 0, k); await report(l, `lab-averages-${e}-${k}`); }
l = 'amet-cover-lab'; await report(l, 'lab-cover-open');
for (const w of [0, 1]) for (const n of [1, 2, 3, 4, 5, 6]) { await press(l, 0, w); await set(l, 0, n); await report(l, `lab-cover-${w}-${n}`); }
l = 'amet-tries-lab'; await report(l, 'lab-tries-open');
for (const m of [0, 1, 2, 3]) for (const w of [0, 1, 2]) for (const t of (Number(root) === 32 ? [1, 4, 8] : [1, 2, 3, 4, 8])) { await press(l, 0, m); await press(l, 1, w); await set(l, 0, t); await report(l, `lab-tries-${m}-${w}-${t}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.amet-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.amet-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

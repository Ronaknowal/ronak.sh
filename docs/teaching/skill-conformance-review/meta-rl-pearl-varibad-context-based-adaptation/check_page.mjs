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
const late = process.env.LATE_FONTS === '1'; let held = 0; if (late) await p.route('**/*', async r => { if (r.request().resourceType() === 'font') { held++; await new Promise(ok => setTimeout(ok, 9000)); } await r.continue().catch(() => {}); });
await p.goto(base + '/learn/topic/meta-rl-pearl-varibad-context-based-adaptation', { waitUntil: 'load' }); await p.waitForSelector('.brl-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
if (!late) await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.brl-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.brl-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.brl-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
if (late) { console.log('before the fonts', held, 'held back:', await check()); await p.waitForTimeout(10000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); console.log('fonts loaded:', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length)); }
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.brl-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const week = 'brl-week-lab', see = 'brl-look-lab', learn = 'brl-learn-lab'; let states = 0;
const look = async (lab, name, print) => { states++; await p.waitForTimeout(15); const f = await fresh(); if (f.length || print) console.log(name, '|', await say(lab), f); };
for (const [k, t] of [['held', 'guess drawn, held'], ['dropped', 'guess drawn, dropped'], ['list', 'list by share'], ['map', 'wall map first']]) { await click(week, 'Plan', t); for (const d of [1, 2, 3, 4]) { await set(week, 0, d); for (const w of k === 'held' || k === 'dropped' ? [1, 2, 5, 7, 12] : [0]) { if (w) await set(week, 1, w); await look(week, `${t}, door ${d}, week ${w}`, w < 2 && d === 3); } } await set(week, 0, 4); await shot('#' + week, 'lab-week-' + k); }
for (const t of ['all equal', '4, 3, 2, 1']) { await click(see, 'Shares of the doors', t); for (const e of [0, 1, 2, 4]) for (const m of [3, 4, 8, 12]) for (const n of [1, 2, 5]) { await set(see, 0, e); await set(see, 1, m); await set(see, 2, n); await look(see, `${t}, +${e}, ${m} min, ${n} breaks`, (m === 3 || m === 8) && n !== 5 && e < 3); } await set(see, 0, 0); await set(see, 1, 12); await set(see, 2, 5); await shot('#' + see, 'lab-look-' + t[0]); }
for (const [k, t] of [['all', 'at every moment'], ['late', 'only after two'], ['week', 'list, doors of']]) { await click(learn, 'Scored', t); for (const r of ['nothing yet', 'door 1 empty', 'doors 1, 2', 'door 3']) { await click(learn, 'Record so far', r); for (let i = 0; i < 9; i++) { await set(learn, 0, i); await look(learn, `${t}, ${r}, ${i}`, i === 8); } } await click(learn, 'Record so far', 'nothing yet'); await shot('#' + learn, 'lab-learn-' + k); }
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.brl-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.brl-lesson .katex-mathml, .brl-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.brl-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

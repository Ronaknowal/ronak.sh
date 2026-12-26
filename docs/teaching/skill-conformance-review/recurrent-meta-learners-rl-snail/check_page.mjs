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
await p.goto(base + '/learn/topic/recurrent-meta-learners-rl-snail', { waitUntil: 'load' }); await p.waitForSelector('.rcm-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
if (!late) await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.rcm-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.rcm-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.rcm-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
if (late) { console.log('before the fonts', held, 'held back:', await check()); await p.waitForTimeout(10000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); console.log('fonts loaded:', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length)); }
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.rcm-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const test = 'rcm-test-lab', cat = 'rcm-cat-lab', wipe = 'rcm-wipe-lab'; let states = 0;
for (const lovers of [3, 33, 60]) for (const dry of [0.3, 0.6, 0.9]) { await set(test, 1, lovers); await set(test, 2, dry); for (const m of [1, 3, 4, 11, 12, 20]) { await set(test, 0, m); await p.waitForTimeout(20); states++; const f = await fresh(); if (f.length || m === 4) console.log(lovers, dry, m, await say(test), f); }
  if (dry === 0.6 || lovers === 60) await shot('#' + test, `lab-test-${lovers}-${dry}`); }
const tell = async name => { states++; await p.waitForTimeout(20); const f = await fresh(); console.log(name, await say(cat), f); };
await tell('opening'); await shot('#' + cat, 'lab-cat-opening'); await click(cat, 'Memory', 'emptied'); await tell('emptied'); await click(cat, 'Memory', 'kept'); await click(cat, 'Go back', 'new cat'); await tell('new cat');
for (const [i, name] of ['fish, refused', 'dry, eaten', 'dry, refused', 'fish, eaten', 'fish, eaten'].entries()) { await click(cat, 'Next meal', name); await tell(`${i + 1} ${name}`); }
for (let i = 0; i < 15; i++) await click(cat, 'Next meal', 'dry, eaten'); await tell('full'); await shot('#' + cat, 'lab-cat-full');
for (const m of ['for the next cat', 'every morning', 'after every look']) { await click(wipe, 'Empty the memory', m); for (let k = 0; k < 12; k++) { await click(wipe, 'Another cat', 'another cat'); states++; await p.waitForTimeout(20); const f = await fresh(); if (f.length || !k) console.log(m, await say(wipe), f); } await shot('#' + wipe, 'lab-wipe-' + m.replace(/ /g, '-')); }
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.rcm-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.rcm-lesson .katex-mathml, .rcm-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.rcm-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

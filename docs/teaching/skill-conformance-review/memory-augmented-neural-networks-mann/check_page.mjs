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
// Fonts arrive 4 seconds late, after the first layout; the checks run when they are in.
let fonts = 0; await p.route(/\.(woff2?|ttf)(\?|$)/, async r => { fonts += 1; await new Promise(f => setTimeout(f, 4000)); await r.continue().catch(() => {}); });
await p.goto(base + '/learn/topic/memory-augmented-neural-networks-mann', { waitUntil: 'load' }); await p.waitForSelector('.mann-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(4500); await p.evaluate(() => document.fonts.ready);
console.log('late fonts', fonts, 'loaded', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length), 'still loading', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loading').length));
await p.evaluate(() => document.querySelectorAll('.mann-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.mann-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.mann-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.mann-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const day = 'mann-day-lab', wipe = 'mann-wipe-lab', ways = { new: 'a new line', old: 'their old line' };
for (const which of ['1', '2', '3', '4']) for (const rule of ['best line', 'best line or “new”', 'evidence']) {
  await click(day, 'Day', which); await p.locator(`#${day} .flow-choice[aria-label="Rule"] button`).getByText(rule, { exact: true }).click();
  for (const n of [1, 2, 6, 10, 19, 25]) { await set(day, 0, n); await p.waitForTimeout(25); const f = await fresh(); if (f.length || n === 25) console.log(which, rule, n, await say(day), f); if (which === '1' && [1, 6, 25].includes(n)) await shot('#' + day, `lab-day-${rule.slice(0, 4) + rule.length}-${n}`); } }
for (const own of ['new', 'old']) for (const come of ['evenly', 'favourites', 'visits']) for (const who of ['5', '10']) {
  await click(wipe, 'A known customer gets', ways[own]); await click(wipe, 'Customers come', come); await click(wipe, 'Customers', who);
  for (const n of [2, 6, 12]) { await set(wipe, 0, n); await p.waitForTimeout(40); const f = await fresh(); console.log(own, come, who, n, await say(wipe), f); }
  await set(wipe, 0, 6); await shot('#' + wipe, `lab-wipe-${own}-${come.slice(0, 4)}-${who}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.mann-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.mann-lesson .katex-mathml, .mann-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.mann-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

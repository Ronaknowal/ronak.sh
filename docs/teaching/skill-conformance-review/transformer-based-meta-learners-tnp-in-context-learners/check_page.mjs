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
await p.goto(base + '/learn/topic/transformer-based-meta-learners-tnp-in-context-learners', { waitUntil: 'load' }); await p.waitForSelector('.trd-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
if (!late) await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.trd-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.trd-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.trd-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
if (late) { console.log('before the fonts', held, 'held back:', await check()); await p.waitForTimeout(10000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); console.log('fonts loaded:', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length)); }
await p.waitForFunction(() => !document.querySelector('#trd-read-lab .flow-readout').innerText.includes('loading')); const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.trd-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
let states = 0; const count = 'trd-count-lab', look = 'trd-look-lab', read = 'trd-read-lab';
const tell = async (lab, name, loud) => { states++; await p.waitForTimeout(25); const f = await fresh(); if (loud || f.length) console.log(lab, name, '|', await say(lab), f); };
await tell(count, 'opening', 1); await shot('#' + count, 'lab-count-opening');
for (const [i, t] of ['ringing, not', 'dull, sweet', 'dull, not', 'ringing, sweet', 'ringing, sweet'].entries()) { await click(count, 'Cut a melon', t); await tell(count, `${i + 2} ${t}`, 1); } await shot('#' + count, 'lab-count-full');
for (let i = 0; i < 6; i++) { await click(count, 'Go back', 'one back'); await tell(count, 'back ' + i, i === 5); }
for (let i = 0; i < 6; i++) await click(count, 'Cut a melon', 'dull, not'); await tell(count, 'six dull', 1);
for (const known of ['A and B', 'A twice', 'A six times']) for (const order of ['A first', 'B first']) for (const place of ['none', 'added']) for (const extra of ['nobody else', 'a blank row', 'its own row']) {
  await click(look, 'Known rows', known); await click(look, 'Order', order); await click(look, 'Place numbers', place); await click(look, 'The closed melon also looks at', extra); await tell(look, [known, order, place, extra].join(', '), place === 'none'); if (order === 'A first' && place === 'none') await shot('#' + look, `lab-look-${known}-${extra}`.replace(/ /g, '-')); }
await p.waitForFunction(() => !document.querySelector('#trd-read-lab .flow-readout').innerText.includes('loading')); await tell(read, 'opening', 1); await shot('#' + read, 'lab-read-opening');
for (const kind of ['a ring', 'a step', 'a slope']) for (const cut of ['6', '12', '40']) for (const list of ['steps and slopes', 'slopes only', 'rings too']) { await click(read, 'The real field is', kind); await click(read, 'Melons cut', cut); await click(read, 'Carts made up for the list', list); await p.waitForTimeout(120); await tell(read, [kind, cut, list].join(', '), 1); if (list === 'steps and slopes') await shot('#' + read, `lab-read-${kind}-${cut}`.replace(/ /g, '-')); }
for (let i = 0; i < 40; i++) { await click(read, 'Another field', 'another field'); await p.waitForTimeout(60); await tell(read, 'field ' + (i + 2)); }
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.trd-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.trd-lesson .katex-mathml, .trd-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.trd-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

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
await p.goto(base + '/learn/topic/in-context-learning-as-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.icl-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
if (!late) await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.icl-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.icl-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.icl-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
if (late) { console.log('before the fonts', held, 'held back:', await check()); await p.waitForTimeout(10000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); console.log('fonts loaded:', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length)); }
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.icl-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
let states = 0; const ask = 'icl-ask-lab', race = 'icl-race-lab', train = 'icl-train-lab', kind = 'icl-kind-lab';
const tell = async (lab, name, loud) => { states++; await p.waitForTimeout(20); const f = await fresh(); if (loud || f.length) console.log(lab, name, '|', await say(lab), f); };
for (const who of ['the stranger, again', 'Bo, first time', 'Ana, again', 'an unknown guest']) for (const had of ['tea, her usual', 'juice']) { await click(ask, 'At the counter', who); await click(ask, 'Ana had tonight', had); await tell(ask, who + ', ' + had, 1); await shot('#' + ask, `lab-ask-${who}-${had}`.replace(/[ ,]+/g, '-')); }
for (const look of ['must be learned first', 'works from the start']) for (let c = 6; c <= 14; c++) for (let q = 0; q <= 10; q++) { if (look[0] === 'w' && q % 5) continue; await click(race, 'Finding the right line', look); await set(race, 0, c); await set(race, 1, q / 10); await tell(race, `${look} 2^${c} p ${q / 10}`, q === 5); if (q === 5 && c % 4 === 2) await shot('#' + race, `lab-race-${look[0]}-${c}`); }
for (const [i, town] of ['1,024 regulars', '4,096', '16,384', 'few come often', 'no 2nd', 'few 2nd', '1 in 5', 'drawn afresh'].entries()) { await click(train, 'Town', town); for (let m = 0; m <= 33; m++) { await set(train, 0, m); await tell(train, town + ' mark ' + m, m === 33 || m === 18); } if (i < 3 || i === 6) await shot('#' + train, 'lab-train-' + i); }
for (let i = 0; i < 9; i++) { await click(kind, 'Next order', 'beer'); await tell(kind, 'beer ' + i, i > 6); } /* the lab opens with one beer and holds ten orders */ await shot('#' + kind, 'lab-kind-full');
for (let i = 0; i < 12; i++) if (await p.locator('#icl-kind-lab button', { hasText: 'one back' }).isEnabled()) await click(kind, 'Next order', 'one back'); await tell(kind, 'empty', 1);
for (const [i, t] of ['beer', 'beer', 'tea', 'tea', 'tea', 'beer', 'tea', 'tea', 'tea', 'tea'].entries()) { await click(kind, 'Next order', t); await tell(kind, `${i + 1} ${t}`, i < 3 || i > 8); } await shot('#' + kind, 'lab-kind-mixed');
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.icl-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.icl-lesson .katex-mathml, .icl-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.icl-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

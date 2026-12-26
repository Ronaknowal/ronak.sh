// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots]  : layout checks and pictures. PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
// LATE=4000 holds every font file back so long; the drawings are first laid out with the fallback font.
let held = 0; if (process.env.LATE) await p.route(/\.(woff2?|ttf|otf)(\?|$)/, async r => { held += 1; await new Promise(done => { setTimeout(done, Number(process.env.LATE)); }); await r.continue(); });
await p.goto(base + '/learn/topic/neural-turing-machines-differentiable-memory', { waitUntil: process.env.LATE ? 'commit' : 'load' }); await p.waitForSelector('.ntm-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
const families = () => p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length); if (process.env.LATE) console.log('fonts loaded at first', await families());
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.ntm-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.ntm-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.ntm-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
if (process.env.LATE) console.log('fonts held back', held, 'loaded now', await families());
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.ntm-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const labs = ['write', 'dials', 'walk', 'full-rack', 'trace'], say = lab => p.locator(`#${lab} .flow-readout`).innerText();
for (const l of ['write', 'dials']) await shot(`#ntm-${l}-lab`, `lab-${l}-open`);
const states = [['ntm-write-lab', [[0, 0.9], [1, 0]]], ['ntm-write-lab', [[0, 0.5], [1, 1]]], ['ntm-write-lab', [[0, 0], [1, 0]]], ['ntm-write-lab', [[0, 1], [1, 1]]],
  ['ntm-dials-lab', [[0, 0], [1, 1], [2, 0], [3, 1]]], ['ntm-dials-lab', [[0, 20], [1, 0], [2, 1], [3, 6]]], ['ntm-dials-lab', [[0, 5], [1, 0.5], [2, 0.5], [3, 1]]],
  ['ntm-walk-lab', [[0, 40], [1, 0.9], [2, 1]]], ['ntm-walk-lab', [[0, 40], [1, 0.9], [2, 2]]], ['ntm-walk-lab', [[0, 40], [1, 0.5], [2, 1]]], ['ntm-walk-lab', [[0, 40], [1, 0.5], [2, 3]]], ['ntm-walk-lab', [[0, 0], [1, 1], [2, 1]]], ['ntm-walk-lab', [[0, 1], [1, 1], [2, 3]]]];
for (const [i, [lab, values]] of states.entries()) { for (const [k, v] of values) await set(lab, k, v); await p.waitForTimeout(120); console.log(lab, JSON.stringify(values), await say(lab), await fresh()); await shot(`#${lab}`, `lab-${i}`); }
const rack = 'ntm-full-rack-lab';
for (const k of [1, 6, 8]) { await p.locator('#' + rack).scrollIntoViewIfNeeded(); await set(rack, 0, k === 6 ? 5 : 2); await p.waitForTimeout(60); await set(rack, 0, k); await p.waitForFunction(() => document.querySelector('#ntm-full-rack-lab .flow-readout').textContent.startsWith('200 '), null, { timeout: 60000 }); console.log(k, await say(rack), await fresh()); await shot('#' + rack, `lab-rack-${k}`); }
const trace = 'ntm-trace-lab';
if (await p.locator('#' + trace).count()) for (const r of await p.locator(`#${trace} .flow-choice`).first().locator('button').allInnerTexts()) for (const n of ['10', '20', '30']) { await click(trace, r); await p.locator(`#${trace} .flow-choice`).nth(1).locator('button', { hasText: n }).click(); await p.waitForTimeout(80); console.log(r, n, await say(trace), await fresh()); await shot('#' + trace, `lab-trace-${r.replace(/\W+/g, '-')}-${n}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.ntm-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.ntm-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

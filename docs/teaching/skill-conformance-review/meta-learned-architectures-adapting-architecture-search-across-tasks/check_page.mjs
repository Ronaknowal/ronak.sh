// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// One size per call. Layout checks, both ends of every control, keyboard, pictures.
// PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/meta-learned-architectures-adapting-architecture-search-across-tasks', { waitUntil: 'load' }); await p.waitForSelector('.armt-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.armt-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.armt-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    // a line through a label: any stroked path or circle whose box meets the inner part of a label's box.
    // Boxes of sheet nodes are exempt (they frame their own label).
    const marks = [...s.querySelectorAll('path, circle')].filter(m => getComputedStyle(m).stroke !== 'none');
    texts.forEach((t, i) => { const q = r[i]; marks.forEach(m => { const g = m.getBoundingClientRect(); if (!g.width && !g.height) return;
      const thin = g.width < 3 || g.height < 3;      // an axis-parallel line; slanted lines are sampled below
      if (thin) { if (g.left < q.right - 2 && g.right > q.left + 2 && g.top < q.bottom - 3 && g.bottom > q.top + 3) bad.push(`${name}: line through “${t.textContent}”`); return; }
      if (m.tagName === 'circle') { if (g.left < q.right - 1 && g.right > q.left + 1 && g.top < q.bottom - 3 && g.bottom > q.top + 3) bad.push(`${name}: mark on “${t.textContent}”`); return; }
      const n = m.getTotalLength?.() ?? 0, ctm = m.getScreenCTM(); if (!n || !ctm) return;
      for (let k = 0; k <= 60; k += 1) { const pt = m.getPointAtLength(n * k / 60), x = pt.x * ctm.a + ctm.e, y = pt.y * ctm.d + ctm.f; if (x > q.left + 2 && x < q.right - 2 && y > q.top + 3 && y < q.bottom - 3) { bad.push(`${name}: line through “${t.textContent}”`); break; } } }); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.armt-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return [...new Set(bad)]; });
let before = await check(); console.log('opening state', before, 'tables as cards', await p.evaluate(() => document.querySelectorAll('.armt-table > ul').length), 'as tables', await p.evaluate(() => document.querySelectorAll('.armt-table > table').length));
const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.armt-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const readouts = {};
const report = async (lab, name, picture) => { await p.waitForTimeout(120); const text = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' '); readouts[name] = text + ' | ' + (await p.locator(`#${lab} .armt-key`).innerText()).replace(/\s+/g, ' '); const bad = await fresh(); console.log(name, text.slice(0, 90), bad); if (picture) await shot('#' + lab, name); };
let l = 'armt-search-lab'; await report(l, 'search open', true);
for (const book of [0, 1, 2, 3, 4, 5]) for (const i of [0, 5, 12]) { await press(l, 0, book); await set(l, 0, i); await report(l, `search ${book} ${i}`, (book === 4 && i === 0) || (book === 5 && i === 12) || (book === 0 && i === 12)); }
// keyboard: the slider answers to arrow keys, Home and End; the buttons to Enter
await p.locator(`#${l} input[type=range]`).focus(); await p.keyboard.press('Home'); await report(l, 'search keyboard Home'); await p.keyboard.press('ArrowRight'); await report(l, 'search keyboard Right'); await p.keyboard.press('End'); await report(l, 'search keyboard End');
await p.locator(`#${l} .flow-choice button`).nth(1).focus(); await p.keyboard.press('Enter'); await report(l, 'search keyboard Enter on 0.5');
console.log('keyboard works', readouts['search keyboard Home'] !== readouts['search keyboard Right'] && readouts['search keyboard Right'] !== readouts['search keyboard End']);
l = 'armt-bill-lab'; await report(l, 'bill open', true);
for (const like of [0, 1, 2]) for (const paid of [0, 1]) for (const n of [1, 56, 120]) { await press(l, 0, like); await press(l, 1, paid); await set(l, 0, n); await report(l, `bill ${like} ${paid} ${n}`, (n === 120 && paid === 0 && like === 0) || (n === 1 && paid === 1)); }
await p.locator(`#${l} input[type=range]`).focus(); await p.keyboard.press('Home'); await report(l, 'bill keyboard Home'); await p.keyboard.press('End'); await report(l, 'bill keyboard End');
console.log('bill keyboard works', readouts['bill keyboard Home'] !== readouts['bill keyboard End']);
fs.writeFileSync(`${out}/readouts-${tag}.json`, JSON.stringify(readouts, null, 1));
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.armt-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.armt-lesson a')].map(a => a.getAttribute('href')), labels: [...document.querySelectorAll('.armt-lesson svg[role=img]')].map(s => s.getAttribute('aria-label')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); fs.writeFileSync(`${out}/labels.json`, JSON.stringify(r.labels, null, 1)); }
console.log('errors', errors); await b.close();

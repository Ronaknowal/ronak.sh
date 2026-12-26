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
await p.goto(base + '/learn/topic/few-shot-learning-n-way-k-shot-setup', { waitUntil: 'load' }); await p.waitForSelector('.fsl-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.fsl-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.fsl-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.fsl-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.fsl-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
for (const l of ['deal', 'plan', 'ways', 'boxes']) await shot(`#fsl-${l}-lab`, `lab-${l}-open`);
const report = async (lab, name) => { await p.waitForTimeout(150); console.log(name, await p.locator(`#${lab} .flow-readout`).innerText(), await fresh()); await shot('#' + lab, name); };
const done = lab => p.waitForFunction(id => [...document.querySelectorAll(`#${id} button`)].some(x => x.textContent === 'Play again'), lab, { timeout: 120000 });
for (const q of ['1', '5', '15']) { await p.locator('#fsl-deal-lab .flow-choice').nth(1).locator('button', { hasText: new RegExp(`^${q}$`) }).click(); await done('fsl-deal-lab'); await report('fsl-deal-lab', `lab-deal-${q}-full`); }
await click('fsl-deal-lab', 'Another first card'); await click('fsl-deal-lab', '+ the signs'); await report('fsl-deal-lab', 'lab-deal-by-hand');
for (const [n, q, r] of [[0, 1, 0], [10, 1, 'pixels, mean'], [10, 60, 'strokes'], [1000, 60, 'pixels, 1 shot'], [1000, 1, 'strokes']]) { await set('fsl-plan-lab', 0, n || 10); await set('fsl-plan-lab', 1, q); if (r) await click('fsl-plan-lab', r); await report('fsl-plan-lab', `lab-plan-${n}-${q}`); }
for (const [n, k] of [[2, '1'], [20, '1'], [2, '10'], [20, '10'], [12, '2']]) { await set('fsl-ways-lab', 0, n); await p.locator('#fsl-ways-lab .flow-choice button', { hasText: new RegExp(`^${k}$`) }).click(); await report('fsl-ways-lab', `lab-ways-${n}-${k}`); }
for (const [n, t] of [[0, 'the mean of its'], [11, 'the mean of its'], [11, 'the average'], [6, 'the average'], [0, 'the average']]) { await set('fsl-boxes-lab', 0, n); await click('fsl-boxes-lab', t); await report('fsl-boxes-lab', `lab-boxes-${n}-${t.length}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.fsl-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.fsl-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

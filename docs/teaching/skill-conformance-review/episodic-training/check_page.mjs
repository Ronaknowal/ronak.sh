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
await p.goto(base + '/learn/topic/episodic-training', { waitUntil: 'load' }); await p.waitForSelector('.epi-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.epi-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.epi-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.epi-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.epi-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
for (const l of ['pull', 'deal', 'fight']) await shot(`#epi-${l}-lab`, `lab-${l}-open`);
const report = async (lab, name) => { await p.waitForTimeout(150); console.log(name, await p.locator(`#${lab} .flow-readout`).innerText(), await fresh()); await shot('#' + lab, name); };
const press = async (lab, text) => { const x = p.locator(`#${lab} button`, { hasText: new RegExp(`^${text}$`) }); if (await x.count()) await x.first().click(); };
await press('epi-pull-lab', 'Pause'); await press('epi-pull-lab', 'Reset');
for (const [x, y] of [[2.5, 3], [0, 0], [10, 10], [10, 0], [0, 10], [2, 2], [1, 2], [1, 10], [3, 10], [2, 1], [1.5, 1.5], [1.5, 3]]) { await set('epi-pull-lab', 0, x); await set('epi-pull-lab', 1, y); await report('epi-pull-lab', `lab-pull-${x}-${y}`); }
await press('epi-pull-lab', 'Reset'); await press('epi-pull-lab', 'caraway'); await report('epi-pull-lab', 'lab-pull-caraway-off'); await press('epi-pull-lab', 'mustard'); await press('epi-pull-lab', 'vanilla'); await report('epi-pull-lab', 'lab-pull-all-off'); await press('epi-pull-lab', 'Reset');
await p.locator('#epi-pull-lab svg[role=img]').scrollIntoViewIfNeeded(); const area = await p.locator('#epi-pull-lab svg[role=img]').boundingBox(), kx = area.height / 194;
const jar = [area.x + (16 + 0.25 * (area.width / kx - 28)) * kx, area.y + (174 - (3 + 1.6) / 11.6 * 154) * kx]; await p.mouse.move(...jar); await p.mouse.down(); await p.mouse.move(jar[0] + 60, jar[1] - 40, { steps: 5 }); await p.mouse.up(); await report('epi-pull-lab', 'lab-pull-dragged');
for (const [n, k, q, m] of [[5, 1, 7, 3], [2, 1, 15, 1], [60, 1, 1, 3], [60, 1, 1, 20], [7, 10, 7, 20], [5, 5, 3, 3], [37, 1, 2, 1], [3, 10, 15, 3], [12, 1, 4, 3]]) { await set('epi-deal-lab', 0, n); await set('epi-deal-lab', 1, k); await set('epi-deal-lab', 2, q); await set('epi-deal-lab', 3, m); await p.waitForTimeout(1500); await press('epi-deal-lab', 'Pause'); await report('epi-deal-lab', `lab-deal-${n}-${k}-${q}-${m}`); }
await press('epi-deal-lab', 'Reset'); await p.locator('#epi-deal-lab button', { hasText: 'Deal again' }).waitFor({ timeout: 120000 }); await report('epi-deal-lab', 'lab-deal-full');
for (const c of ['bare', 'tuned', '3 × the steps', '100 writers, bare']) for (const e of ['20-way 1-shot', '5-way 1-shot', '20-way 5-shot', 'new writers']) { await press('epi-fight-lab', c); await press('epi-fight-lab', e); await report('epi-fight-lab', `lab-fight-${c.replace(/[^a-z0-9]/g, '')}-${e.replace(/[^a-z0-9]/g, '')}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.epi-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.epi-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

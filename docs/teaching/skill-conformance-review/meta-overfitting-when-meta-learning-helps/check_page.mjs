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
await p.goto(base + '/learn/topic/meta-overfitting-when-meta-learning-helps', { waitUntil: 'load' }); await p.waitForSelector('.mover-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(9000); // the labs play once when they come into view
await p.evaluate(() => document.querySelectorAll('.mover-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.mover-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('svg[role=img]').forEach(s => { const name = s.getAttribute('aria-label').slice(0, 24), boxes = [...s.querySelectorAll('text')].map(t => [t.textContent, t.getBoundingClientRect()]);
    s.querySelectorAll('path').forEach(q => { const c = q.getAttribute('stroke'); if (!c || c === 'none') return; const n = q.getTotalLength(), m = q.getScreenCTM(), hit = new Set();
      for (let d = 0; d <= n; d += 2) { const z = q.getPointAtLength(d), x = z.x * m.a + m.e, y = z.y * m.d + m.f; for (const [t, r] of boxes) if (x > r.left + 1 && x < r.right - 1 && y > r.top + 4 && y < r.bottom - 4) hit.add(t); }
      hit.forEach(t => bad.push(`${name}: line ${c} through “${t}”`)); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.mover-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let count = 0, before = await check(); console.log('opening state', before); console.log('after the labs played once', await p.locator('.flow-readout').allInnerTexts());
if (shots) { let i = 0; for (const t of await p.locator('.mover-table').all()) { await t.screenshot({ path: `${out}/${tag}-table-${i}.png` }); i += 1; } } const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.mover-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const report = async (lab, name) => { await p.waitForTimeout(shots ? 150 : 40); { const t = await p.locator(`#${lab} .flow-readout`).innerText(), bad = await fresh(); if (shots || bad.length || /NaN|undefined|Infinity/.test(t)) console.log(name, t, bad); count += 1; } await shot('#' + lab, name); };
const choose = async (lab, group, text) => { const g = p.locator(`#${lab} .flow-choice`).nth(group); await g.locator('button').filter({ hasText: new RegExp(`^${text}$`) }).click(); };
const sweep = (lo, hi, step, ends) => (shots ? ends : Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => Math.round((lo + i * step) * 100) / 100));
for (const kind of ['by heart', 'list 10', 'list 200', 'average', 'pull']) { await choose('mover-exchange-lab', 0, kind); for (const at of sweep(-100, 100, 5, [-100, 0, 100])) { await set('mover-exchange-lab', 0, at); await report('mover-exchange-lab', `exchange-${kind.replaceAll(' ', '')}-${at}`); } }
for (const judge of ['held-out', 'seen']) for (const past of ['10', '40', '200']) for (const tells of ['nothing', 'half', 'all']) { await choose('mover-judge-lab', 0, judge); await choose('mover-judge-lab', 1, past); await choose('mover-judge-lab', 2, tells); await report('mover-judge-lab', `judge-${judge.split(' ')[0]}-${past}-${tells}`); }
for (const tau of sweep(0, 3, 0.05, [0, 0.2, 0.35, 1, 3])) { await set('mover-imagined-lab', 0, tau); await report('mover-imagined-lab', `imagined-${tau}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.mover-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.mover-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('lab states', count, 'errors', errors); await b.close();

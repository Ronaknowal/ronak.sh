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
await p.goto(base + '/learn/topic/meta-learning-evaluation-task-shift-adaptation-baselines', { waitUntil: 'load' }); await p.waitForSelector('.meval-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.meval-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.meval-lesson'), column = root.getBoundingClientRect();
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
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.meval-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let count = 0, before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.meval-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const report = async (lab, name) => { await p.waitForTimeout(shots ? 150 : 40); { const t = await p.locator(`#${lab} .flow-readout`).innerText(), bad = await fresh(); if (shots || bad.length || /NaN|undefined|Infinity/.test(t)) console.log(name, t, bad); count += 1; } await shot('#' + lab, name); };
const choose = async (lab, group, text) => { const g = p.locator(`#${lab} .flow-choice`).nth(group); await g.locator('button').filter({ hasText: new RegExp(`^${text}$`) }).click(); };
for (const kind of ['busier', 'cold days', 'hot days']) for (const n of ['5', '10']) for (const size of [0, 1, 2, 3]) { await choose('meval-move-lab', 0, kind); await choose('meval-move-lab', 1, n); await set('meval-move-lab', 0, size); await report('meval-move-lab', `move-${kind.replaceAll(' ', '')}-${n}-${size}`); }
for (const m of ['learned habit', 'pull to the average']) for (const c of ['parks', 'drill', 'warm drill']) { await choose('meval-dial-lab', 1, m); await choose('meval-dial-lab', 0, c); await report('meval-dial-lab', `dial-${m.split(' ')[0]}-${c.replace(' ', '')}-pick`); for (const at of shots ? [0, 29] : Array.from({ length: 30 }, (_, i) => i)) { await set('meval-dial-lab', 0, at); await report('meval-dial-lab', `dial-${m.split(' ')[0]}-${c.replace(' ', '')}-${at}`); } }
for (const size of [0, 1.5, 3]) for (const [x, y] of [[4, 20], [0, 0], [30, 30], [12, 20], [9, 20], [2, 5], [0, 30], [16, 22]]) { await set('meval-alarm-lab', 0, x); await set('meval-alarm-lab', 1, y); await set('meval-alarm-lab', 2, size); await report('meval-alarm-lab', `alarm-${x}-${y}-${size}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.meval-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.meval-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('lab states', count, 'errors', errors); await b.close();

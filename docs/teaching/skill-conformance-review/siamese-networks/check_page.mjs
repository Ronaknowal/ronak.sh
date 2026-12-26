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
await p.goto(base + '/learn/topic/siamese-networks', { waitUntil: 'load' }); await p.waitForSelector('.sia-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.sia-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.sia-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  // Lines and marks over letters: points every 2 px along each drawn shape against the inside of each label.
  root.querySelectorAll('svg[role=img]').forEach(s => { const name = s.getAttribute('aria-label').slice(0, 30), hit = new Set(), r = [...s.querySelectorAll('text')].map(t => [t.textContent, t.getBoundingClientRect()]);
    s.querySelectorAll('path, line, polyline, polygon, circle, rect').forEach(g => { if (g.closest('defs, clipPath') || !g.getTotalLength) return; const m = g.getScreenCTM(), n = g.getTotalLength(); if (!n || getComputedStyle(g).stroke === 'none' && getComputedStyle(g).fill === 'none') return;
      for (let q = 0; q <= n; q += 2) { const v = g.getPointAtLength(q).matrixTransform(m); r.forEach(([t, b]) => { const h = b.height * 0.22; if (v.x > b.left && v.x < b.right && v.y > b.top + h && v.y < b.bottom - h) hit.add(t); }); } });
    hit.forEach(t => bad.push(`${name}: line or mark over “${t}”`)); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.sia-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.sia-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const states = [['strangers', [[0, 0]], ['all']], ['strangers', [[0, 3]], ['all']], ['strangers', [[0, 3]], ['nearest']], ['strangers', [[0, 0]], ['separate']], ['strangers', [[0, 3]], ['separate']], ['pond', [[0, 0.2]], []], ['pond', [[0, 1]], []], ['pond', [[0, 0.5]], ['Another']], ['pick', [[0, 2]], []], ['pick', [[0, 99]], ['no']], ['pick', [[0, 99]], ['yes', 'Next']], ['pick', [[0, 2]], ['no', 'Next', 'Next']]];
for (const l of ['strangers', 'pond', 'pick']) await shot(`#sia-${l}-lab`, `lab-${l}-open`);
for (const [i, [l, values, buttons]] of states.entries()) { const lab = `sia-${l}-lab`; for (const [k, v] of values) await set(lab, k, v); for (const t of buttons) await p.locator(`#${lab} button`).filter({ hasText: new RegExp('^' + t) }).first().click(); await p.waitForTimeout(120); console.log(lab, JSON.stringify(values), buttons.join('+'), await p.locator(`#${lab} .flow-readout`).innerText(), await fresh()); await shot(`#${lab}`, `lab-${i}-${l}`); }
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.sia-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.sia-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
// Control: a label moved onto a line must be reported.
await p.evaluate(() => { const s = document.querySelector('[data-figure=trap] svg'), t = s.querySelector('text'), g = [...s.querySelectorAll('path, polyline, line')][0].getBoundingClientRect(), b = t.getBoundingClientRect(); t.setAttribute('y', Number(t.getAttribute('y')) + g.top + g.height / 2 - b.top - b.height / 2); });
console.log('control reported:', (await check()).some(x => x.includes('line or mark over “newt A”')));
console.log('errors', errors); await b.close();

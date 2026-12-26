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
await p.goto(base + '/learn/topic/meta-reinforcement-learning', { waitUntil: 'load' }); await p.waitForSelector('.mrl-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
if (!late) await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.mrl-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.mrl-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    // A line through a label: every line is walked in steps of about 2 px; a point well inside a label's box counts (also in the gap of a dashed line).
    s.scrollIntoView({ block: 'center' }); const q = texts.map(t => t.getBoundingClientRect());
    s.querySelectorAll('line, path, polyline').forEach(e => { if (!e.getTotalLength || e.closest('defs') || getComputedStyle(e).stroke === 'none') return; const n = e.getTotalLength(), m = e.getScreenCTM(), k = Math.max(2, Math.ceil(n / 2)); window.__walked = (window.__walked ?? 0) + k;
      const pts = Array.from({ length: k + 1 }, (_, i) => e.getPointAtLength(n * i / k).matrixTransform(m));
      texts.forEach((t, i) => { const hit = pts.find(z => z.x > q[i].left + 1 && z.x < q[i].right - 1 && z.y > q[i].top + 4 && z.y < q[i].bottom - 4); if (hit) bad.push(`${name}: line through “${t.textContent}”${document.elementFromPoint(hit.x, hit.y) === e ? ' (on top)' : ''}`); }); });
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.mrl-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
if (late) { console.log('before the fonts', held, 'held back:', await check()); await p.waitForTimeout(10000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800); console.log('fonts loaded:', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length)); }
const before = await check(); console.log('opening state', before, 'line points walked', await p.evaluate(() => window.__walked)); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots' || shots === 'figs') for (const f of await p.locator('.mrl-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
const plan = 'mrl-plan-lab', one = 'mrl-step-lab', credit = 'mrl-credit-lab'; let states = 0;
const look = async (lab, name, print) => { states++; await p.waitForTimeout(15); const f = await fresh(); if (f.length || print) console.log(name, '|', await say(lab), f); };
for (const n of [1, 2, 3, 4, 5, 8]) for (const e of [1, 2, 3, 4, 8]) { await set(plan, 1, n); await set(plan, 0, e); await look(plan, `north ${n}, ${e} mornings`, e === 4 || e === 1); }
await set(plan, 1, 2); await set(plan, 0, 4); await shot('#' + plan, 'lab-plan');
for (const t of ['north, nothing', 'north, 2 fish', 'east, nothing', 'the hill, 0 fish', 'east, 2 fish']) { await click(one, 'First morning', t); for (const b of [-1, 0, 1, 2]) for (const a of [0, 4, 12]) { await set(one, 0, b); await set(one, 1, a); await look(one, `${t}, base ${b}, step ${a}`, a === 4); } await set(one, 0, 1); await set(one, 1, 4); await shot('#' + one, 'lab-step-' + t.replace(/[^a-z0-9]+/g, '-')); }
for (const [t, k] of [['without credit', 'without'], ['with credit', 'with'], ['without, but', 'sent']]) { await click(credit, 'Training', t); for (const r of [1, 2, 7, 18, 20, 40]) for (const s of [0, 200, 1000]) { await set(credit, 1, r); await set(credit, 0, s); await look(credit, `${k}, run ${r}, step ${s}`, r === 2); } await set(credit, 1, 2); await shot('#' + credit, 'lab-credit-' + k); }
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.mrl-lesson a')].map(a => a.getAttribute('href')); document.querySelectorAll('.mrl-lesson .katex-mathml, .mrl-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.mrl-lesson').innerText, links }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
console.log('errors', errors); await b.close();

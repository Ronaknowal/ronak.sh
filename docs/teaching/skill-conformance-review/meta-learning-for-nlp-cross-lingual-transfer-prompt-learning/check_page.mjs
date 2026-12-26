// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built page at one size, every lab control at both ends and by keyboard, and (text) the rendered text and links.
// PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, mode] = process.argv, W = Number(width), tag = `${width}-${root}`;
const TOPIC = 'meta-learning-for-nlp-cross-lingual-transfer-prompt-learning', LESSON = '.nlpm-lesson';
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(`${base}/learn/topic/${TOPIC}`, { waitUntil: 'load' }); await p.waitForSelector(LESSON);
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 1500) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(sel => document.querySelectorAll(sel + ' details').forEach(d => { d.open = true; }), LESSON); await p.waitForTimeout(400);
const check = () => p.evaluate(sel => {
  const bad = [], root = document.querySelector(sel), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 28), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label ' + getComputedStyle(s).fontSize);
    if (box.right > column.right + 2) bad.push(name + ' drawing wider than the column');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    // a line or bar drawn through a label: any path, rect edge or circle whose box crosses the middle band of a text box
    const marks = [...s.querySelectorAll('path, circle')].map(m => [m, m.getBoundingClientRect()]);
    texts.forEach((t, i) => marks.forEach(([m, q]) => { const thin = q.width < 3 || q.height < 3;
      if (thin && q.left < r[i].right - 2 && q.right > r[i].left + 2 && q.top < r[i].bottom - 4 && q.bottom > r[i].top + 4) bad.push(`${name}: a line through “${t.textContent}”`); })); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, dt, h2, h3, button, summary, label').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.nlpm-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  root.querySelectorAll('pre').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && e.closest('[data-code-kind=output]')) bad.push('output scrolls sideways'); });
  return bad; }, LESSON);
const before = await check(); console.log('opening state', before);
const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const press = async (lab, text) => { const btn = p.locator(`#${lab} button`).filter({ hasText: new RegExp(`^${text}$`) }); await btn.click(); await p.waitForTimeout(80);
  if (await btn.getAttribute('aria-pressed') !== 'true') { console.log('FAILED: choice not pressed', lab, text); } };
const states = [];
const shot = async (sel, name) => { if (mode === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const report = async (lab, name) => { await p.waitForTimeout(120); const readout = await p.locator(`#${lab} .flow-readout`).innerText(), label = await p.locator(`#${lab} svg[role=img]`).first().getAttribute('aria-label');
  states.push(`${name} | ${readout} | ${label}`); console.log(name, '|', readout.slice(0, 150), await fresh()); await shot('#' + lab, name); };
if (mode === 'shots') for (const f of await p.locator('.nlpm-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
// Lab A: every new shop
const shops = await p.locator('#nlpm-who-lab .flow-choice button').count();
for (let i = 0; i < shops; i += 1) { await p.locator('#nlpm-who-lab .flow-choice button').nth(i).click(); await report('nlpm-who-lab', `who-${i}`); }
// Lab B: every number of bags, both kinds
for (const kind of ['known style', 'own style']) { await press('nlpm-bags-lab', kind); for (let k = 0; k <= 6; k += 1) { await set('nlpm-bags-lab', 0, k); await report('nlpm-bags-lab', `bags-${kind[0]}-${k}`); } }
// Lab C: every corner of the three sliders, both kinds
for (const kind of ['known style', 'own style']) { await press('nlpm-seen-lab', kind);
  for (const n of [0, 1, 2, 3, 4]) for (const bags of [0, 1, 2]) for (const rho of [0, 1, 2]) { await set('nlpm-seen-lab', 0, n); await set('nlpm-seen-lab', 1, bags); await set('nlpm-seen-lab', 2, rho); await report('nlpm-seen-lab', `seen-${kind[0]}-${n}-${bags}-${rho}`); } }
fs.writeFileSync(`${out}/lab-states-${tag}.txt`, states.join('\n')); console.log('lab states', states.length);
// keyboard: a slider moves with the arrow keys, a choice with Enter
const slider = p.locator('#nlpm-bags-lab input[type=range]').first(); await set('nlpm-bags-lab', 0, 3); await slider.focus(); const was = await slider.inputValue();
await p.keyboard.press('ArrowRight'); const now = await slider.inputValue(); await p.keyboard.press('End'); const end = await slider.inputValue(); await p.keyboard.press('Home'); const home = await slider.inputValue();
console.log('keyboard slider', was, '->', now, 'End', end, 'Home', home, now === String(Number(was) + 1) && end === '6' && home === '0' ? 'ok' : 'FAILED');
const choice = p.locator('#nlpm-who-lab .flow-choice button').nth(2); await choice.focus(); await p.keyboard.press('Enter');
console.log('keyboard choice', await choice.getAttribute('aria-pressed') === 'true' ? 'ok' : 'FAILED');
const focusable = await p.evaluate(sel => [...document.querySelectorAll(sel + ' .flow-lab input, ' + sel + ' .flow-lab button')].filter(e => e.tabIndex < 0).length, LESSON);
console.log('lab controls outside the tab order:', focusable);
if (mode === 'text') {
  const r = await p.evaluate(sel => { const c = document.querySelector(sel).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach(e => e.remove());
    const labels = [...document.querySelectorAll(sel + ' svg[role=img]')].map(s => s.getAttribute('aria-label'));
    c.querySelectorAll('svg').forEach(e => e.remove());
    return { text: c.innerText ?? c.textContent, labels, links: [...document.querySelectorAll(sel + ' a')].map(a => a.getAttribute('href')), katex: [...document.querySelectorAll(sel + ' .katex')].map(k => k.textContent).join(' ') }; }, LESSON);
  fs.writeFileSync(`${out}/page-text.txt`, r.text); fs.writeFileSync(`${out}/page-labels.txt`, r.labels.join('\n')); fs.writeFileSync(`${out}/page-links.txt`, r.links.join('\n'));
  console.log('text', r.text.length, 'characters;', r.links.length, 'links; stray TeX words in formulas:', (r.katex.match(/\b(kappa|cdot|times|lambda|rho|text|frac|top|bar)\b/g) ?? []).join(' ') || 'none');
}
console.log('errors', errors); await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(0);

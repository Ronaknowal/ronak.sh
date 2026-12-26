// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text] : layout checks, every lab state, pictures. PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 }, reducedMotion: 'reduce' });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/task-agnostic-unsupervised-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.unsm-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
await p.evaluate(() => document.querySelectorAll('.unsm-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.unsm-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    // a line through a label: sample every stroked path and test the inside of every label box
    const m = s.getScreenCTM();
    s.querySelectorAll('path').forEach(q => { if (getComputedStyle(q).fill !== 'none' && q.getAttribute('fill') !== 'none') return; const n = q.getTotalLength();
      for (let d = 0; d <= n; d += 2) { const pt = q.getPointAtLength(d), x = pt.x * m.a + m.e, y = pt.y * m.d + m.f;
        const k = r.findIndex(c => x > c.left + 1 && x < c.right - 1 && y > c.top + 4 && y < c.bottom - 4); if (k >= 0) { bad.push(`${name}: a line through “${texts[k].textContent}”`); break; } } });
    s.querySelectorAll('rect, circle').forEach(q => { const c = q.getBoundingClientRect(); if (c.right > box.right + 2 || c.left < box.left - 2 || c.bottom > box.bottom + 2 || c.top < box.top - 2) bad.push(`${name}: a mark outside the drawing`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null', '\\mathcal', '\\tfrac']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.unsm-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.unsm-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
let states = 0; const sheet = 'unsm-sheet-lab', differ = 'unsm-differ-lab', start = 'unsm-start-lab';
const tell = async (lab, name, loud) => { states++; await p.waitForTimeout(25); const f = await fresh(); if (loud || f.length) console.log(lab, name, '|', await say(lab), f); };
for (const naming of ['groups as classes', 'groups as what to ignore', 'changed copies', 'the true pots']) for (let gap = 0; gap <= 10; gap++) { await click(sheet, 'Named by', naming); await set(sheet, 0, gap); await tell(sheet, `${naming}, gap ${gap}`, gap === 0 || gap === 7 || gap === 10); if (gap === 0 || gap === 7 || gap === 10) await shot('#' + sheet, `lab-sheet-${naming.replace(/ /g, '-')}-${gap}`); }
const pressed = async c => (await p.locator(`#${differ} .flow-choice button`, { hasText: c }).first().getAttribute('aria-pressed')) === 'true';
for (let mask = 0; mask < 8; mask++) { for (const [i, c] of ['stain', 'part', 'glaze'].entries()) if ((await pressed(c)) !== !!(mask & (1 << i))) await p.locator(`#${differ} .flow-choice button`, { hasText: c }).first().click(); await tell(differ, 'mask ' + mask, 1); await shot('#' + differ, 'lab-differ-' + mask); }
for (let w = 0; w <= 5; w++) for (const c of [0, 0.35, 0.5, 1]) { await set(start, 0, w); await set(start, 1, c); await tell(start, `weight index ${w}, crocks ${c}`, c === 0 || c === 1); if (c === 0 || c === 1) await shot('#' + start, `lab-start-${w}-${c}`); }
// by keyboard: every slider to both ends, every button by Enter
for (const lab of [sheet, start]) { const n = await p.locator(`#${lab} input[type=range]`).count(); for (let i = 0; i < n; i++) { const e = p.locator(`#${lab} input[type=range]`).nth(i); await e.focus(); await p.keyboard.press('Home'); await tell(lab, `keyboard slider ${i} Home`, 1); await p.keyboard.press('End'); await tell(lab, `keyboard slider ${i} End`, 1); await p.keyboard.press('ArrowLeft'); await tell(lab, `keyboard slider ${i} ArrowLeft`); } }
for (const lab of [sheet, differ, start]) { const n = await p.locator(`#${lab} button`).count(); for (let i = 0; i < n; i++) { const e = p.locator(`#${lab} button`).nth(i); await e.focus(); await p.keyboard.press('Enter'); await tell(lab, `keyboard button ${i} (${await e.innerText()})`, 1); } }
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.unsm-lesson a')].map(a => a.getAttribute('href')); const labels = [...document.querySelectorAll('.unsm-lesson [aria-label]')].map(e => e.getAttribute('aria-label')); document.querySelectorAll('.unsm-lesson .katex-mathml').forEach(e => e.remove()); return { text: document.querySelector('.unsm-lesson').innerText, links, labels }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); fs.writeFileSync(`${out}/labels.json`, JSON.stringify(r.labels, null, 1)); }
console.log('errors', errors); await b.close();

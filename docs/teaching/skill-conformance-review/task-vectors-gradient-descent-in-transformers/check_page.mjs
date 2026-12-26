// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text|keys] : layout checks, every lab state, pictures. PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, mode] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/task-vectors-gradient-descent-in-transformers', { waitUntil: 'load' }); await p.waitForSelector('.tvg-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), 'has new text:', await p.evaluate(() => document.body.innerText.includes('Noor works for a week')));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.tvg-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.tvg-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    s.querySelectorAll('path, circle, rect').forEach(m => { const q = m.getBoundingClientRect(); if (q.width + q.height > 0 && (q.left < box.left - 4 || q.right > box.right + 4 || q.top < box.top - 4 || q.bottom > box.bottom + 4)) bad.push(`${name}: a mark outside the drawing`); });
    // a line through a label: any path segment box that crosses the middle of a text box (thin lines only)
    s.querySelectorAll('path').forEach(m => { const q = m.getBoundingClientRect(); if (q.height > 3 && q.width > 3) return; texts.forEach((t, i) => { const cy = (r[i].top + r[i].bottom) / 2, cx = (r[i].left + r[i].right) / 2;
      if (q.height <= 3 && q.top < cy + 3 && q.bottom > cy - 3 && q.left < r[i].right - 2 && q.right > r[i].left + 2) bad.push(`${name}: a line through “${t.textContent}”`);
      if (q.width <= 3 && q.left < cx + 3 && q.right > cx - 3 && q.top < r[i].bottom - 3 && q.bottom > r[i].top + 3 && q.left > r[i].left + 2 && q.right < r[i].right - 2) bad.push(`${name}: a line through “${t.textContent}”`); }); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null', '\\alpha', '\\frac', '\\mathbf', '−0.00', '-0.00']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.tvg-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (mode === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (mode === 'shots') for (const f of await p.locator('.tvg-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
let states = 0; const said = [];
const tell = async (lab, name, loud) => { states++; await p.waitForTimeout(15); const f = await fresh(), s = await say(lab); said.push(`${lab} | ${name} | ${s} | ${await p.locator(`#${lab} svg[role=img]`).getAttribute('aria-label')}`); if (loud || f.length) console.log(lab, name, '|', s, f); };
const step = 'tvg-step-lab', mach = 'tvg-machines-lab', rec = 'tvg-receipts-lab', swap = 'tvg-swap-lab';
// one step: every set of receipts, both ends of both sliders
const press = async i => p.locator(`#${step} .flow-choice[aria-label="Receipts in use"] button`).nth(i).click();
let on = [true, true, false];
for (let m = 0; m < 8; m++) { const want = [m & 1, m & 2, m & 4].map(Boolean); for (let i = 0; i < 3; i++) if (want[i] !== on[i]) { await press(i); on[i] = want[i]; }
  for (const size of [0.05, 0.5, 1]) for (const J of [1, 2, 12]) { await set(step, 0, size); await set(step, 1, J); await tell(step, `receipts ${m} size ${size} steps ${J}`, size === 1 && J === 12); } if (m === 3 || m === 7 || m === 4) await shot('#' + step, 'lab-step-' + m); }
// machines
for (const [m, n] of [['in place', 2], ['note at the arrow', 2], ['note at the ride', 3]]) { await click(mach, 'Machine', m);
  for (const what of ['nothing', 'arrow', 'asked ride', ...(n === 3 ? ['note slots'] : [])]) for (let k = 1; k <= n; k++) { await p.locator(`#${mach} .flow-choice[aria-label="Swap in from town A"] button`, { hasText: what }).first().click(); await p.locator(`#${mach} .flow-choice[aria-label="After block"] button`).nth(k - 1).click(); await tell(mach, `${m}, ${what}, block ${k}`, 1); }
  await shot('#' + mach, 'lab-machines-' + n + m[0]); }
await click(mach, 'Machine', 'note at the ride'); await p.locator(`#${mach} .flow-choice[aria-label="Swap in from town A"] button`, { hasText: 'note slots' }).click(); await click(mach, 'Machine', 'in place'); await tell(mach, 'slots then another machine', 1);
// receipts
for (let i = 0; i < 8; i++) { await set(rec, 0, i); await tell(rec, 'K index ' + i, i === 0 || i === 7 || i === 5); if (i === 0 || i === 5 || i === 7) await shot('#' + rec, 'lab-receipts-' + i); }
// swaps
for (const kind of ['free', 'read-first']) for (const test of ['without receipts', 'arrow, into town B', 'asked ride']) for (let k = 0; k <= 4; k++) { await p.locator(`#${swap} .flow-choice[aria-label="Networks"] button`, { hasText: kind }).first().click(); await p.locator(`#${swap} .flow-choice[aria-label="Swap in from town A"] button`, { hasText: test }).first().click(); await set(swap, 0, k); await tell(swap, `${kind}, ${test}, block ${k}`, k === 2); if (k === 1 || k === 2) await shot('#' + swap, `lab-swap-${kind}-${test.replace(/[ ,]+/g, '-')}-${k}`); }
console.log('states', states); fs.writeFileSync(`${out}/lab-states-${tag}.txt`, said.join('\n'));
if (mode === 'keys') {   // every control by keyboard
  const names = await p.evaluate(() => [...document.querySelectorAll('.tvg-lesson .flow-lab button, .tvg-lesson .flow-lab input')].map(e => e.id || e.textContent.slice(0, 20)));
  let reached = 0; for (const lab of [step, mach, rec, swap]) { const first = p.locator(`#${lab} button, #${lab} input`).first(); await first.focus(); const count = await p.locator(`#${lab} button, #${lab} input`).count();
    for (let i = 0; i < count; i++) { const tagName = await p.evaluate(() => document.activeElement.tagName + ':' + (document.activeElement.type || '')); const beforeText = await say(lab); await p.keyboard.press(tagName.startsWith('INPUT') ? 'ArrowRight' : 'Space'); await p.waitForTimeout(30); const ring = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' || s.boxShadow !== 'none'; }); if (!ring) console.log('no focus ring', lab, i); if ((await say(lab)) !== beforeText || tagName.startsWith('BUTTON')) reached++; await p.keyboard.press('Tab'); } }
  console.log('controls', names.length, 'worked by keyboard', reached, 'bad after keys', await fresh());
}
if (mode === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.tvg-lesson a')].map(a => a.getAttribute('href')); const labels = [...document.querySelectorAll('.tvg-lesson [aria-label]')].map(e => e.getAttribute('aria-label')); const pre = [...document.querySelectorAll('.tvg-lesson pre')].map(e => e.innerText); document.querySelectorAll('.tvg-lesson .katex-mathml, .tvg-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.tvg-lesson').innerText, links, labels, pre }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); fs.writeFileSync(`${out}/labels.json`, JSON.stringify(r.labels)); fs.writeFileSync(`${out}/pre.json`, JSON.stringify(r.pre)); }
console.log('errors', errors); await b.close();

// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text] : layout checks, lab sweeps (mouse and keyboard) and pictures.
// PLAYWRIGHT_PACKAGE names the playwright folder. Run through the browser queue, one size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/compositional-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.cml-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.cml-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.cml-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); });
    // a label inside a square of the first lab must stay inside its square
    s.querySelectorAll('g.cml-square').forEach(g => { const q = g.querySelector('rect').getBoundingClientRect(); g.querySelectorAll('text').forEach(t => { const u = t.getBoundingClientRect(); if (u.left < q.left - 0.5 || u.right > q.right + 0.5) bad.push(`${name}: “${t.textContent}” leaves its square`); }); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, .katex').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  for (const w of ['undefined', 'NaN', 'Infinity', '@@', 'null', 'not run not run']) if (root.innerText.includes(w)) bad.push('word ' + w);
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.cml-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
const before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const click = (lab, group, text) => p.locator(`#${lab} .flow-choice[aria-label="${group}"] button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const say = lab => p.locator(`#${lab} .flow-readout`).innerText();
if (shots === 'shots') for (const f of await p.locator('.cml-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
let states = 0; const fill = 'cml-fill-lab', shelf = 'cml-shelf-lab';
const tell = async (lab, name, loud) => { states++; await p.waitForTimeout(20); const f = await fresh(); if (loud || f.length) console.log(lab, name, '|', (await say(lab)).replace(/\s+/g, ' '), f); };
const squares = p.locator(`#${fill} g.cml-square`), pressed = () => squares.evaluateAll(list => list.map(g => (g.getAttribute('aria-pressed') === 'true' ? 1 : 0)).join(''));
await tell(fill, 'opening', 1); await shot('#' + fill, 'lab-fill-opening');
for (const rule of ['one', 'two']) for (const curtain of ['off', 'on']) {
  await click(fill, 'Crews', rule); await click(fill, 'Curtain', curtain); await click(fill, 'Start again', 'start again'); await tell(fill, `${rule}, ${curtain}, start ${await pressed()}`, 1);
  await shot('#' + fill, `lab-fill-${rule}-${curtain}`.replace(/ /g, '-'));
  for (let k = 0; k < 16; k++) { await squares.nth(k).click(); await tell(fill, `${rule}, ${curtain}, square ${k} pressed`, k === 12 && rule === 'one'); await squares.nth(k).click(); }
  for (let k = 0; k < 16; k++) if ((await pressed())[k] === '0') await squares.nth(k).click(); await tell(fill, `${rule}, ${curtain}, all timed`, 1); await shot('#' + fill, `lab-fill-${rule}-${curtain}-all`.replace(/ /g, '-'));
  for (let k = 0; k < 16; k++) await squares.nth(k).click(); await tell(fill, `${rule}, ${curtain}, none timed`, 1); await shot('#' + fill, `lab-fill-${rule}-${curtain}-none`.replace(/ /g, '-'));
}
// keyboard: squares take Enter and the space bar, buttons take Enter
await click(fill, 'Start again', 'start again'); const was = await pressed();
await squares.nth(12).focus(); await p.keyboard.press('Enter'); const afterEnter = await pressed(); await p.keyboard.press(' '); const afterSpace = await pressed();
console.log('keyboard on a square:', was, '-> Enter', afterEnter, '-> space', afterSpace, afterEnter !== was && afterSpace === was ? 'ok' : 'FAILED');
await p.locator(`#${fill} .flow-choice[aria-label="Crews"] button`, { hasText: 'two' }).focus(); await p.keyboard.press('Enter');
console.log('keyboard on a choice:', await p.locator(`#${fill} .flow-choice[aria-label="Crews"] button[aria-pressed="true"]`).innerText());
await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await shot('#' + fill, 'lab-fill-focus');
await click(fill, 'Crews', 'one'); await click(fill, 'Curtain', 'off'); await click(fill, 'Start again', 'start again');
await tell(shelf, 'opening', 1); await shot('#' + shelf, 'lab-shelf-opening');
for (const pair of ['A+C', 'A+D', 'B+C', 'B+D']) for (const taken of ['0', '1', '2', '3']) for (const never of ['yes', 'never']) {
  await click(shelf, 'Tonight', pair); await click(shelf, 'Timings', taken); await click(shelf, 'Worked together before', never); await tell(shelf, [pair, taken, never].join(', '), pair === 'A+D' && taken !== '3');
  if (pair === 'A+D' && never === 'never') await shot('#' + shelf, `lab-shelf-AD-${taken}-never`); }
await p.locator(`#${shelf} .flow-choice[aria-label="Timings"] button`, { hasText: '3' }).focus(); await p.keyboard.press(' ');
console.log('keyboard on the shelf:', await p.locator(`#${shelf} .flow-choice[aria-label="Timings"] button[aria-pressed="true"]`).innerText());
console.log('states', states);
if (shots === 'text') { const r = await p.evaluate(() => { const links = [...document.querySelectorAll('.cml-lesson a')].map(a => a.getAttribute('href')); const pre = [...document.querySelectorAll('.cml-lesson .lesson-code[data-code-kind="output"] pre')].map(e => e.innerText); const labels = [...document.querySelectorAll('.cml-lesson svg[role=img]')].map(s => s.getAttribute('aria-label')); document.querySelectorAll('.cml-lesson .katex-mathml, .cml-lesson svg').forEach(e => e.remove()); return { text: document.querySelector('.cml-lesson').innerText, links, pre, labels }; });
  fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)], null, 1)); fs.writeFileSync(`${out}/outputs.json`, JSON.stringify(r.pre)); fs.writeFileSync(`${out}/labels.json`, JSON.stringify(r.labels, null, 1)); }
console.log('errors', errors); await b.close();

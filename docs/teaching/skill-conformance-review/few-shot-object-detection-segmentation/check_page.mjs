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
await p.goto(base + '/learn/topic/few-shot-object-detection-segmentation', { waitUntil: 'load' }); await p.waitForSelector('.fsd-lesson');
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.fsd-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.fsd-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => { const box = s.getBoundingClientRect(), name = s.getAttribute('aria-label').slice(0, 30), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => { s.querySelectorAll('line, path, polyline').forEach(e => { if (!e.getTotalLength || e.closest('defs')) return; const n = e.getTotalLength(), m = e.getScreenCTM(), hit = Array.from({ length: 41 }, (_, k) => e.getPointAtLength(n * k / 40).matrixTransform(m)).some(z => z.x > r[i].left + 1 && z.x < r[i].right - 1 && z.y > r[i].top + 5 && z.y < r[i].bottom - 5 && document.elementFromPoint(z.x, z.y) === e); if (hit) bad.push(`${name}: line through “${t.textContent}”`); }); if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      // outlines and markers: elementFromPoint does not see a rectangle's outline or a hollow marker, so compare boxes
      const q = { l: r[i].left + 1, r: r[i].right - 1, t: r[i].top + 3, b: r[i].bottom - 3 }, over = z => z.left < q.r && q.l < z.right && z.top < q.b && q.t < z.bottom, inside = z => z.left <= q.l && q.r <= z.right && z.top <= q.t && q.b <= z.bottom;
      s.querySelectorAll('rect').forEach(e => { if (e.closest('defs') || e.getAttribute('stroke') === 'none' || !e.getAttribute('stroke')) return; const z = e.getBoundingClientRect(); if (over(z) && !inside(z)) bad.push(`${name}: outline through “${t.textContent}”`); });
      s.querySelectorAll('circle, path').forEach(e => { if (e.closest('defs')) return; const z = e.getBoundingClientRect(); if (e.tagName === 'path' && (z.width > 30 || z.height > 30)) return; if (over(z)) bad.push(`${name}: marker on “${t.textContent}”`); });
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`); }); });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30) + ` ${e.scrollWidth}>${e.clientWidth}`); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('.flow-lab').forEach(l => { const c = l.querySelector('.fsd-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect(); if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`); });
  return bad; });
let before = await check(); console.log('opening state', before); const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => { await p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]); };
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots) for (const f of await p.locator('.fsd-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots === 'shots') for (const [i, t] of (await p.locator('.fsd-lesson table').all()).entries()) await t.screenshot({ path: `${out}/${tag}-table-${i}.png` });
const report = async (lab, name) => { await p.waitForTimeout(120); console.log(name, (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' '), await fresh()); if (/open|3-0-30$|4-12-12-0$|0-12-0.5-0$/.test(name)) await shot("#" + lab, name); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
const seen = new Set(); const note = async (lab, name) => { await p.waitForTimeout(90); const t = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' '), f = await fresh(); seen.add(t); if (f.length || /open|end/.test(name)) console.log(name, t, f); if (/open|end/.test(name)) await shot('#' + lab, name); };
let l = 'fsd-failures-lab'; await note(l, 'lab-failures-open');
for (const f of [0, 1, 2, 3, 4]) for (const n of [0, 2, 4]) for (const e of [0, 1, 3, 6]) { await set(l, 0, f); await set(l, 1, n); await set(l, 2, e); await note(l, `lab-failures-${f}-${n}-${e}${f === 4 && n === 4 && e === 6 ? '-end' : ''}`); }
l = 'fsd-swap-lab'; await note(l, 'lab-swap-open');
for (const f of [0, 1, 2, 3]) for (const n of [0, 1, 2, 3]) for (const q of [0, 1]) for (const sh of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) { await press(l, 0, f); await press(l, 1, n); await press(l, 2, q); await set(l, 0, sh); await note(l, `lab-swap-${f}-${n}-${q}-${sh}${f === 3 && n === 3 && q === 1 && sh === 12 ? '-end' : ''}`); }
for (const sh of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) { await press(l, 0, 2); await press(l, 1, 0); await press(l, 2, 0); await set(l, 0, sh); await note(l, `lab-swap-sheet-${sh}`); }
l = 'fsd-draws-lab'; await note(l, 'lab-draws-open');
for (const a of [0, 1, 2, 3]) for (const c of [0, 1, 2, 3]) for (const w of [0, 1]) for (const n of [1, 5, 10]) { await press(l, 0, a); await press(l, 1, c); await press(l, 2, w); await set(l, 0, n); await note(l, `lab-draws-${a}-${c}-${w}-${n}${a === 3 && c === 2 && w === 1 && n === 10 ? '-end' : ''}`); }
l = 'fsd-prototype-lab'; await note(l, 'lab-prototype-open');
for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) { await set(l, 0, n); await note(l, `lab-prototype-${n}${n === 8 ? '-end' : ''}`); }
// keyboard: a slider by arrow keys, a choice by Enter
await p.locator('#fsd-prototype-lab input[type=range]').focus(); await p.keyboard.press('Home'); const k1 = await p.locator('#fsd-prototype-lab .flow-readout').innerText(); await p.keyboard.press('End'); const k2 = await p.locator('#fsd-prototype-lab .flow-readout').innerText(); await p.keyboard.press('ArrowLeft'); const k3 = await p.locator('#fsd-prototype-lab .flow-readout').innerText();
await p.locator('#fsd-swap-lab .flow-choice').nth(0).locator('button').nth(1).focus(); await p.keyboard.press('Enter'); const k4 = await p.locator('#fsd-swap-lab .flow-choice').nth(0).locator('button').nth(1).getAttribute('aria-pressed');
console.log('keyboard: slider Home/End/ArrowLeft give three states', new Set([k1, k2, k3]).size === 3, '| Enter presses a choice', k4);
console.log('distinct lab sentences', seen.size);
if (shots === 'text') fs.writeFileSync(`${out}/lab-states.txt`, [...seen].join('\n'));
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.fsd-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.fsd-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)])); }
if (shots) await p.locator('.fsd-lesson').screenshot({ path: `${out}/${tag}-page.png` }).catch(e => console.log('no page picture', String(e).slice(0, 80)));
console.log('errors', errors); await b.close();

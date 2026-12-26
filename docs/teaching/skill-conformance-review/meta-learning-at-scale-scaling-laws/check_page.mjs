// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots]
// Layout and lab checks for Meta-Learning at Scale & Scaling Laws. One size per call.
// PLAYWRIGHT_PACKAGE names the playwright folder. Writes only into <out folder>.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [], problems = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/meta-learning-at-scale-scaling-laws', { waitUntil: 'load' });
await p.waitForSelector('.mscale-flow');
console.log(tag, 'root font', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
await p.evaluate(() => document.querySelectorAll('.mscale-flow details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
console.log('stylesheet applied (key is a flex row):', await p.evaluate(() => getComputedStyle(document.querySelector('.mscale-key')).display));

const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.mscale-flow'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => {
    const box = s.getBoundingClientRect(), name = (s.getAttribute('aria-label') || '').slice(0, 30);
    const texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    texts.forEach((t, i) => {
      if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside "${t.textContent}"`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: "${t.textContent}" on "${texts[j].textContent}"`);
    });
    const boxes = texts.map((t, i) => [t.textContent, r[i]]);
    // a stroke drawn through a label
    s.querySelectorAll('path, line, polyline').forEach(q => {
      const c = getComputedStyle(q).stroke; if (!c || c === 'none') return;
      let n = 0; try { n = q.getTotalLength(); } catch { return; }
      const m = q.getScreenCTM(), hit = new Set();
      if (!m || !n) return;
      const step = Math.max(0.5, n / 400);
      for (let d = 0; d <= n; d += step) { const z = q.getPointAtLength(d), x = z.x * m.a + z.y * m.c + m.e, y = z.x * m.b + z.y * m.d + m.f; for (const [t, rr] of boxes) if (x > rr.left + 1 && x < rr.right - 1 && y > rr.top + 4 && y < rr.bottom - 4) hit.add(t); }
      hit.forEach(t => bad.push(`${name}: line through "${t}"`));
    });
    // a mark (a reading, a dot) lying on a label
    s.querySelectorAll('circle').forEach(q => { const qb = q.getBoundingClientRect(); if (qb.width < 1 || qb.width > 60) return; for (const [t, rr] of boxes) if (qb.left < rr.right - 2 && rr.left < qb.right - 2 && qb.top < rr.bottom - 4 && rr.top + 4 < qb.bottom) bad.push(`${name}: mark over "${t}"`); });
  });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, caption').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2 || q.left < column.left - 2)) bad.push('wide: ' + e.tagName + e.textContent.slice(0, 30)); });
  root.querySelectorAll('*').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && /auto|scroll/.test(getComputedStyle(e).overflowX) && !e.closest('.lesson-code, .lesson-code-source')) bad.push('scrolls sideways: ' + e.tagName + '.' + String(e.className).slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  const words = root.innerText || '';
  ['undefined', 'NaN', 'Infinity', 'null'].forEach(w => { if (new RegExp(`\\b${w}\\b`).test(words)) bad.push('literal ' + w); });
  root.querySelectorAll('.flow-lab').forEach(l => {
    const canvas = l.querySelector('.mscale-canvas'), readout = l.querySelector('.flow-readout');
    if (!canvas || !readout) return;
    const c = canvas.getBoundingClientRect(), f = readout.getBoundingClientRect();
    if (f.bottom - c.top > innerHeight) bad.push(`lab ${l.id} spans ${Math.round(f.bottom - c.top)} of ${innerHeight}`);
  });
  return [...new Set(bad)];
});

let count = 0; const before = await check(); console.log('opening state', before);
const states = {};
const fresh = async () => (await check()).filter(x => !before.includes(x));
const set = async (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const choose = async (lab, group, text) => { const g = p.locator(`#${lab} .flow-choice`).nth(group); await g.locator('button').filter({ hasText: new RegExp(`^${text}$`) }).click(); };
const shot = async (sel, name) => { if (shots) await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
const report = async (lab, name, picture = true) => {
  await p.waitForTimeout(shots ? 120 : 40);
  const t = (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\s+/g, ' ').trim(), bad = await fresh();
  states[name] = t;
  if (bad.length || /NaN|undefined|Infinity/.test(t)) { console.log(name, '|', t.slice(0, 160), bad); problems.push(name); }
  count += 1; if (picture) await shot('#' + lab, name);
};
if (shots) for (const f of await p.locator('.mscale-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });
if (shots) { let i = 0; for (const t of await p.locator('.mscale-table').all()) { await t.screenshot({ path: `${out}/${tag}-tbl-${i}.png` }); i += 1; } }

// lab 1: every cloth; every reading dragged to both ends, each moving only itself; then the keys
const cloths = ['nap up the table', 'nap down the table', 'nap up, a fast cloth', 'nap down, a slow cloth'];
const places = () => p.evaluate(() => [...document.querySelectorAll('#one-table-lab [role=slider]')].map(e => Number(e.getAttribute('aria-valuenow'))));
const reset = () => p.locator('#one-table-lab button', { hasText: 'Put the readings back' }).click();
for (const c of cloths) {
  await choose('one-table-lab', 0, c); await report('one-table-lab', `table-${cloths.indexOf(c)}`);
  const start = await places();
  for (let i = 0; i < 3; i += 1) for (const [end, want] of [['top', 520], ['bottom', -80]]) {
    await reset();
    const dot = p.locator(`#one-table-lab [data-reading="${i}"]`);
    await p.evaluate(() => document.querySelector('#one-table-lab svg').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(350);
    const box = await dot.boundingBox(), svg = await p.locator('#one-table-lab svg').first().boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down();
    await p.mouse.move(box.x + box.width / 2, end === 'top' ? svg.y - 30 : svg.y + svg.height + 30, { steps: 5 }); await p.mouse.up();
    const now = await places();
    const others = now.every((v, k) => k === i || v === start[k]);
    if (now[i] !== want || !others) { console.log(`DRAG WRONG cloth ${cloths.indexOf(c)} reading ${i} ${end}:`, start, '->', now); problems.push('drag'); }
    await report('one-table-lab', `table-${cloths.indexOf(c)}-reading-${i}-${end}`, cloths.indexOf(c) % 3 === 0);
  }
  await reset();
  for (let i = 0; i < 3; i += 1) {
    await p.locator(`#one-table-lab [data-reading="${i}"]`).focus();
    await p.keyboard.press('ArrowUp'); const up = await places();
    await p.keyboard.press('End'); const top = await places();
    await p.keyboard.press('Home'); const low = await places();
    await p.keyboard.press('PageUp'); const page = await places();
    const fine = up[i] === start[i] + 5 && top[i] === 520 && low[i] === -80 && page[i] === -30 && [up, top, low, page].every(v => v.every((x, k) => k === i || x === start[k]));
    if (!fine) { console.log(`KEYS WRONG cloth ${cloths.indexOf(c)} reading ${i}:`, start, up, top, low, page); problems.push('keys'); }
    if (shots && i === 1 && cloths.indexOf(c) === 0) await shot('#one-table-lab', 'table-0-focus');
    count += 1; await reset();
  }
}
await choose('one-table-lab', 0, cloths[0]);

// lab 2: every number of kinds
const kindSteps = Number(await p.locator('#kinds-lab input[type=range]').first().getAttribute('max'));
for (let i = 0; i <= kindSteps; i += 1) { await set('kinds-lab', 0, i); await report('kinds-lab', `kinds-${i}`); }

// lab 3: every number of tables to come against every size of notebook
const fMax = Number(await p.locator('#money-lab input[type=range]').first().getAttribute('max'));
const nMax = Number(await p.locator('#money-lab input[type=range]').nth(1).getAttribute('max'));
for (let f = 0; f <= fMax; f += 1) for (let n = 0; n <= nMax; n += 1) { await set('money-lab', 0, f); await set('money-lab', 1, n); await report('money-lab', `money-${f}-${n}`, n === 0 || n === nMax || n === 4); }

const text = await p.evaluate(() => { const c = document.querySelector('.mscale-flow').cloneNode(true); c.querySelectorAll('svg').forEach(e => e.remove()); return { text: c.innerText ?? c.textContent, links: [...document.querySelectorAll('.mscale-flow a')].map(a => a.getAttribute('href')) }; });
fs.writeFileSync(`${out}/${tag}-page.txt`, text.text); fs.writeFileSync(`${out}/${tag}-links.json`, JSON.stringify([...new Set(text.links)], null, 1));
fs.writeFileSync(`${out}/${tag}-states.json`, JSON.stringify(states, null, 1));
console.log('lab states', count, 'problems', problems.length, 'console errors', errors);
await b.close();

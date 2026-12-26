// node check_page.mjs <base url> <width> <root 16|32> <out folder> [shots|text]
// Layout checks of the built lesson at one width and one default font size, every lab control at both ends.
// PLAYWRIGHT_PACKAGE names the playwright folder. One size per call.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, width, root, out, shots] = process.argv, W = Number(width), tag = `${width}-${root}`;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, `profile-${W}-${root}`); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
const p = b.pages()[0] ?? await b.newPage(), errors = [];
p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
await p.goto(base + '/learn/topic/foundation-models-as-few-shot-learners', { waitUntil: 'load' }); await p.waitForSelector('.fmf-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(50); }
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
console.log(tag, 'root', await p.evaluate(() => getComputedStyle(document.documentElement).fontSize),
  'paragraph', await p.evaluate(() => getComputedStyle(document.querySelector('.fmf-lesson p')).fontSize),
  'column', await p.evaluate(() => Math.round(document.querySelector('.fmf-lesson').getBoundingClientRect().width)),
  'drawing label', await p.evaluate(() => getComputedStyle(document.querySelector('.fmf-lesson svg[role=img]')).fontSize),
  'mono font loaded', await p.evaluate(() => document.fonts.check('12px "JetBrains Mono"')));
await p.evaluate(() => document.querySelectorAll('.fmf-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const check = () => p.evaluate(() => {
  const bad = [], root = document.querySelector('.fmf-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => {
    const box = s.getBoundingClientRect(), name = (s.closest('[data-figure]')?.dataset.figure ?? s.closest('.flow-lab')?.id ?? '?'), texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label');
    if (box.right > column.right + 1 || box.left < column.left - 1) bad.push(name + ' drawing wider than the column');
    texts.forEach((t, i) => {
      s.querySelectorAll('line, path, polyline, circle, rect').forEach(e => {
        if (!e.getTotalLength || e.closest('defs') || e.tagName === 'rect' || e.tagName === 'circle') return;
        const n = e.getTotalLength(), m = e.getScreenCTM();
        const hit = Array.from({ length: 61 }, (_, k) => e.getPointAtLength(n * k / 60).matrixTransform(m)).some(z => z.x > r[i].left + 1 && z.x < r[i].right - 1 && z.y > r[i].top + 4 && z.y < r[i].bottom - 4);
        if (hit) bad.push(`${name}: line through “${t.textContent}”`);
      });
      s.querySelectorAll('rect, circle').forEach(e => {
        const q = e.getBoundingClientRect();
        // a label may stand inside a box drawn for it, but not across the edge of a bar or a mark
        const inside = q.left <= r[i].left + 1 && q.right >= r[i].right - 1 && q.top <= r[i].top + 3 && q.bottom >= r[i].bottom - 3;
        const apart = q.right < r[i].left + 1 || q.left > r[i].right - 1 || q.bottom < r[i].top + 4 || q.top > r[i].bottom - 4;
        if (!inside && !apart) bad.push(`${name}: “${t.textContent}” across a bar, box or mark`);
      });
      if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside “${t.textContent}”`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: “${t.textContent}” on “${texts[j].textContent}”`);
    });
  });
  root.querySelectorAll('.lesson-math-display, .neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 30)); });
  root.querySelectorAll('p, li, td, th, dd, dt, h2, h3, button, label, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > column.right + 2)) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 30)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  root.querySelectorAll('pre').forEach(e => { if (e.closest('[data-code-kind=output]') && e.scrollWidth > e.clientWidth + 1) bad.push('output scrolls sideways'); });
  return bad;
});
// distance between a control and what it changes: drawing top to result sentence bottom, and the control farthest from the drawing
const distances = lab => p.evaluate(id => {
  const l = document.getElementById(id), c = l.querySelector('.fmf-canvas').getBoundingClientRect(), f = l.querySelector('.flow-readout').getBoundingClientRect();
  const controls = [...l.querySelectorAll('.flow-controls button, .flow-controls input')].map(e => e.getBoundingClientRect());
  return { drawingToSentence: Math.round(f.bottom - c.top), farthestControlBelowDrawing: Math.round(Math.max(...controls.map(q => q.bottom)) - c.bottom), sentenceBelowLastControl: Math.round(f.bottom - Math.max(...controls.map(q => q.bottom))), viewport: innerHeight };
}, lab);
const before = await check(); console.log('opening state', JSON.stringify(before));
const fresh = async () => (await check()).filter(x => !before.includes(x));
const all = new Set(before), tallest = {};
const report = async (lab, name) => { await p.waitForTimeout(90); const now = await fresh(); const d = await distances(lab); tallest[lab] = Math.max(tallest[lab] ?? 0, d.drawingToSentence); if (d.drawingToSentence > d.viewport) now.push(`${lab}: drawing to result sentence ${d.drawingToSentence} px, more than the ${d.viewport} px of the screen (${name})`); now.forEach(x => all.add(x)); console.log(name, '|', (await p.locator(`#${lab} .flow-readout`).innerText()).replace(/\n/g, ' ').slice(0, 150), JSON.stringify(now)); };
const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const shot = async (sel, name) => { if (shots === 'shots') await p.locator(sel).first().screenshot({ path: `${out}/${tag}-${name}.png` }); };
if (shots === 'shots') for (const f of await p.locator('.fmf-figure').all()) await f.screenshot({ path: `${out}/${tag}-fig-${await f.getAttribute('data-figure')}.png` });

let l = 'write-a-rule'; console.log(l, JSON.stringify(await distances(l))); await report(l, 'rule open'); await shot('#' + l, 'lab-rule-open');
for (const n of [0, 1]) { await press(l, 0, n);
  for (const rule of [[0, 0, 0, 0], [3, 3, 3, 3], [1, 2, 3, 0], [1, 0, 1, 0], [0, 3, 0, 3], [3, 0, 3, 0], [2, 2, 2, 2]]) { for (let k = 0; k < 4; k += 1) await set(l, k, rule[k]); await report(l, `rule labels-${n ? 20 : 4} ${rule.join('')}`); } }
await shot('#' + l, 'lab-rule-end'); console.log(l, JSON.stringify(await distances(l)));
l = 'how-many-labels'; console.log(l, JSON.stringify(await distances(l))); await report(l, 'labels open');
for (const [q, counts] of [[0, 3], [1, 1], [2, 2]]) { await press(l, 0, q); for (let c = 0; c < counts; c += 1) { await press(l, 1, c); await report(l, `labels q${q} n${c}`); if (q === 2 && c === 0) await shot('#' + l, 'lab-labels-B20'); } }
await press(l, 0, 0); await press(l, 1, 0); await report(l, 'labels A4'); await shot('#' + l, 'lab-labels-A4'); console.log(l, JSON.stringify(await distances(l)));
l = 'where-you-read-the-description'; console.log(l, JSON.stringify(await distances(l))); await report(l, 'place open');
for (let c = 0; c < 5; c += 1) { await press(l, 0, c); await report(l, `place cell ${c}`); } await shot('#' + l, 'lab-place-B60');
l = 'the-answer-page'; console.log(l, JSON.stringify(await distances(l))); await report(l, 'leak open');
for (const page of [0, 1, 2]) for (const door of [0, 1, 2]) { await press(l, 0, page); await press(l, 1, door); const worlds = await p.locator(`#${l} .flow-choice`).nth(2).locator('button').count();
  for (let w = 0; w < worlds; w += 1) { await press(l, 2, w); await report(l, `leak page${page} door${door} world${w}`); } if (page === 2 && door === 0) await shot('#' + l, 'lab-leak-tossed'); if (page === 2 && door === 1) await shot('#' + l, 'lab-leak-unusable'); }
console.log(l, JSON.stringify(await distances(l)));
if (shots === 'text') { const r = await p.evaluate(() => { const c = document.querySelector('.fmf-lesson').cloneNode(true); c.querySelectorAll('.katex-mathml, .lesson-code, .lesson-code-source').forEach(e => e.remove()); c.querySelectorAll('p, h2, h3, li, td, th, dd, dt, caption, summary, button, label, output').forEach(e => e.after('\n')); const labels = [...c.querySelectorAll('svg[role=img]')].map(s => s.getAttribute('aria-label')); c.querySelectorAll('svg').forEach(e => e.remove()); return { text: c.textContent, labels, links: [...document.querySelectorAll('.fmf-lesson a')].map(a => a.getAttribute('href')) }; }); fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/labels.txt`, r.labels.join('\n')); fs.writeFileSync(`${out}/links.json`, JSON.stringify([...new Set(r.links)], null, 1)); }
console.log('TALLEST drawing-to-sentence per lab, px, over every state tried', JSON.stringify(tallest), 'screen 844'); console.log('ALL PROBLEMS', JSON.stringify([...all])); console.log('errors', JSON.stringify(errors)); await b.close();

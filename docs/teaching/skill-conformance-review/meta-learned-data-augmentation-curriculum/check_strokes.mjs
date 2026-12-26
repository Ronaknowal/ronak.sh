// node check_strokes.mjs <base url> <out folder> : no line, axis or mark runs through a label, at every setting of lab 1 and at the ends of labs 2 and 3, for five window and font sizes.
// Needs PLAYWRIGHT_PACKAGE (a folder with playwright) and Microsoft Edge.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE), [base, out] = process.argv.slice(2);
const hits = where => { const bad = []; document.querySelectorAll(where).forEach(svg => { const shapes = [...svg.querySelectorAll('path, circle, rect, line')], texts = [...svg.querySelectorAll('text')], frame = svg.getBoundingClientRect(), box = t => t.getBoundingClientRect();
  texts.forEach((t, i) => { const b = box(t), size = parseFloat(getComputedStyle(t).fontSize), pt = svg.createSVGPoint(), top = b.top + (b.height - size) / 2;
    if (b.left < frame.left - 1 || b.right > frame.right + 1 || b.top < frame.top - 3 || b.bottom > frame.bottom + 3) bad.push(`outside: ${t.textContent}`);
    texts.slice(i + 1).forEach(u => { const c = box(u); if (Math.min(b.right, c.right) - Math.max(b.left, c.left) > 1 && Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top) > size * 0.35) bad.push(`${t.textContent} on ${u.textContent}`); });
    shapes.forEach(s => { const cs = getComputedStyle(s), m = s.getScreenCTM().inverse(); if (cs.stroke === 'none') return; let n = 0;
      for (let a = 0; a <= 24; a += 1) for (let c = 0; c <= 8; c += 1) { pt.x = b.left + b.width * a / 24; pt.y = top + size * c / 8; if (s.isPointInStroke(pt.matrixTransform(m))) n += 1; }
      if (n) bad.push(`line through “${t.textContent}”: ${n} points`); }); }); }); return bad; };
for (const [w, h, root] of [[390, 844, 16], [390, 844, 32], [768, 1024, 32], [1280, 900, 16], [1280, 900, 32]]) {
  const dir = `${out}/strokes-${w}-${root}`; fs.mkdirSync(`${dir}/Default`, { recursive: true }); fs.writeFileSync(`${dir}/Default/Preferences`, JSON.stringify({ webkit: { webprefs: { default_font_size: root } } }));
  const b = await chromium.launchPersistentContext(dir, { channel: 'msedge', headless: true, viewport: { width: w, height: h } }), p = await b.newPage(), errors = [], seen = {}; let states = 0;
  p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(`${base}/learn/topic/meta-learned-data-augmentation-curriculum`); await p.waitForSelector('#ldat-step-lab');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(30); }
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const look = async (name, where) => { states += 1; for (const f of await p.evaluate(hits, where)) (seen[f] ??= []).push(name); };
  const set = (lab, i, v) => p.evaluate(([l, k, x]) => new Promise(done => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); requestAnimationFrame(() => requestAnimationFrame(done)); }), [lab, i, String(v)]);
  const press = (lab, group, i) => p.locator(`#${lab} .flow-choice`).nth(group).locator('button').nth(i).click();
  await look('open', '.ldat-canvas svg'); let l = 'ldat-step-lab';
  const shot = name => p.locator(`#${l} .ldat-canvas`).screenshot({ path: `${out}/strokes-${w}-${root}-${name}.png` });
  for (const a of [0.3, 0.1, 0.2, 0.4, 0.5, 0.6]) { await set(l, 2, a); for (let y = 0; y <= 5; y += 0.5) { await set(l, 0, y); for (let f = 0; f <= 3; f += 0.25) { await set(l, 1, f); await look(`${y}, ${f}, ${a}`, `#${l} svg`); if (w === 390 && root === 16 && [0, 1, 3, 5].includes(y) && a === 0.3 && [0, 1, 3].includes(f)) await shot(`${y}-${f}`); } } }
  l = 'ldat-judge-lab'; for (let f = 0; f < 6; f += 1) for (const k of [0, 1, 2]) { await press(l, 1, f); await press(l, 0, k); for (const n of [0, 100]) { await set(l, 0, n); await look(`judge ${f} ${k} ${n}`, `#${l} svg`); } }
  l = 'ldat-policy-lab'; for (let f = 0; f < 6; f += 1) { await press(l, 0, f); for (const a of [0, 2]) for (const c of [0, 2]) for (const d of [0, 2]) { await set(l, 0, a); await set(l, 1, c); await set(l, 2, d); await look(`policy ${f} ${a} ${c} ${d}`, `#${l} svg`); } }
  if (w === 390 && root === 16) for (const f of ['judge', 'order']) await p.locator(`.ldat-figure[data-figure="${f}"]`).screenshot({ path: `${out}/strokes-fig-${f}.png` });
  console.log(w, root, await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), states, 'states', Object.entries(seen).map(([k, v]) => `${k} (${v.length}: ${v.slice(0, 4).join(' | ')})`), 'errors', errors); await b.close();
}

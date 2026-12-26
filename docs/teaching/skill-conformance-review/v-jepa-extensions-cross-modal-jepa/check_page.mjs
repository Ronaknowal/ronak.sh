// node check_page.mjs <base url> <out folder>   : layout checks at six sizes, one process.
// PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
// node check_page.mjs <base> <out> <width> <root> [sweep] [distances]  : one size a call.
const [, , base, out, width, rootArg, ...flags] = process.argv;
const TOPIC = '/learn/topic/v-jepa-extensions-cross-modal-jepa';
const SIZES = [[Number(width), Number(rootArg)]];
const SWEEP = flags.includes('sweep'), DISTANCES = flags.includes('distances');
fs.mkdirSync(out, { recursive: true });

const check = p => p.evaluate(() => {
  const bad = [], root = document.querySelector('.jext-lesson'), column = root.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow ' + document.documentElement.scrollWidth);
  root.querySelectorAll('svg[role=img]').forEach(s => {
    const box = s.getBoundingClientRect(), name = (s.getAttribute('aria-label') || '').slice(0, 26);
    const texts = [...s.querySelectorAll('text')], r = texts.map(t => t.getBoundingClientRect());
    if (parseFloat(getComputedStyle(s).fontSize) < 12) bad.push(name + ' small label ' + getComputedStyle(s).fontSize);
    texts.forEach((t, i) => {
      if (r[i].left < box.left - 1 || r[i].right > box.right + 1 || r[i].top < box.top - 2 || r[i].bottom > box.bottom + 3) bad.push(`${name}: outside "${t.textContent}"`);
      for (let j = i + 1; j < texts.length; j += 1) if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top + 3 < r[j].bottom - 3 && r[j].top + 3 < r[i].bottom - 3) bad.push(`${name}: "${t.textContent}" on "${texts[j].textContent}"`);
    });
  });
  root.querySelectorAll('.neural-equation, .katex-display').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) bad.push('equation scrolls: ' + e.textContent.slice(0, 26)); });
  root.querySelectorAll('p, li, td, th, dd, h2, h3, button, summary').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > column.right + 2) bad.push('wide: ' + e.tagName + ' ' + e.textContent.slice(0, 26)); });
  root.querySelectorAll('.katex-error').forEach(e => bad.push('katex ' + e.textContent));
  [...root.querySelectorAll('*')].forEach(e => { if (/\bundefined\b|\bNaN\b|\[object/.test(e.childNodes.length === 1 && e.firstChild?.nodeType === 3 ? e.textContent : '')) bad.push('bad text: ' + e.textContent.slice(0, 26)); });
  return bad;
});

for (const [W, root] of SIZES) {
  const tag = `${W}-${root}`, profile = path.join(out, `profile-${root}`);
  fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
  fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(root) } } }));
  const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: W, height: 844 } });
  const p = b.pages()[0] ?? await b.newPage(), errors = [];
  p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + TOPIC, { waitUntil: 'load' });
  await p.waitForSelector('.jext-lesson');
  const real = await p.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll('.jext-lesson details').forEach(d => { d.open = true; }));
  await p.waitForTimeout(300);
  const opening = await check(p);
  // sweep every control of every lab
  const swept = [];
  const labs = SWEEP ? await p.$$eval('.jext-lesson .flow-lab', ls => ls.map(l => l.id)) : [];
  for (const lab of labs) {
    const buttons = await p.$$(`#${lab} .flow-choice button`);
    for (let i = 0; i < buttons.length; i += 1) {
      await buttons[i].click().catch(() => {}); await p.waitForTimeout(90);
      swept.push(...(await check(p)).filter(x => !opening.includes(x)).map(x => `${lab} choice ${i}: ${x}`));
    }
    const ranges = await p.$$(`#${lab} input[type=range]`);
    for (let k = 0; k < ranges.length; k += 1) {
      const span = await ranges[k].evaluate(e => [Number(e.min), Number(e.max), Number(e.step || 1)]);
      for (let v = span[0]; v <= span[1]; v += span[2]) {
        await p.evaluate(([l, j, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[j]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, k, String(v)]);
        await p.waitForTimeout(60);
        swept.push(...(await check(p)).filter(x => !opening.includes(x)).map(x => `${lab} slider ${k}=${v}: ${x}`));
      }
    }
  }
  if (flags.includes('shots')) {
    for (const id of ['machine', 'loop', 'kept', 'results', 'account']) {
      const f = await p.$(`[data-figure="${id}"]`); if (!f) continue;
      await f.screenshot({ path: path.join(out, `${tag}-${id}.png`) });
      const hall = await f.$$('.flow-choice button');
      if (hall.length) { await hall[0].click(); await p.waitForTimeout(150); await f.screenshot({ path: path.join(out, `${tag}-${id}-calm.png`) }); await hall[1].click(); await p.waitForTimeout(150); }
    }
    for (const id of ['jext-draught-lab', 'jext-keep-lab']) { const l = await p.$('#' + id); if (l) await l.screenshot({ path: path.join(out, `${tag}-${id}.png`) }); }
  }
  const tall = await p.evaluate(() => [...document.querySelectorAll('.jext-lesson .flow-lab')].map(l => [l.id, Math.round(l.getBoundingClientRect().height)]));
  // How far is each control from the nearest edge of everything it changes? A change
  // and its effect have to fit on one screen, so this is the number that matters,
  // not the height of the whole lab.
  const reach = DISTANCES ? await p.evaluate(() => [...document.querySelectorAll('.jext-lesson .flow-lab')].map(lab => {
    const targets = [...lab.querySelectorAll('svg[role=img], .flow-readout, .jext-key')].map(e => e.getBoundingClientRect());
    const worst = [...lab.querySelectorAll('.flow-controls button, .flow-controls input')].map(c => {
      const q = c.getBoundingClientRect();
      return Math.round(Math.max(...targets.map(t => Math.max(0, Math.max(q.top - t.bottom, t.top - q.bottom)))));
    });
    return [lab.id, worst.length ? Math.max(...worst) : 0, Math.round(innerHeight)];
  })) : [];
  console.log(tag, 'root', real, '| opening', JSON.stringify(opening), '| swept', JSON.stringify([...new Set(swept)].slice(0, 8)), '| errors', JSON.stringify([...new Set(errors)].slice(0, 4)), '| lab heights', JSON.stringify(tall), '| control reach', JSON.stringify(reach));
  fs.writeFileSync(path.join(out, `look-${tag}.json`), JSON.stringify({ tag, real, opening, swept: [...new Set(swept)], errors: [...new Set(errors)], tall, reach }, null, 1));
  await b.close();
}
console.log('done');

const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
const fs = require('fs');
const [width, font, mode = 'page'] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const out = __dirname + '/shots'; fs.mkdirSync(out, { recursive: true });
const inspect = () => { // every svg: label size, labels outside, label/label and label/stroke collisions
  const problems = []; let min = 99;
  for (const svg of document.querySelectorAll('.aa-canvas svg')) {
    const name = svg.closest('[data-figure]')?.dataset?.figure || svg.closest('[id]')?.id, box = svg.getBoundingClientRect();
    const texts = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(), f = parseFloat(getComputedStyle(t).fontSize); min = Math.min(min, f); return { s: t.textContent, x0: r.left, x1: r.right, y0: r.top + r.height * 0.22, y1: r.bottom - r.height * 0.22 }; });
    for (const a of texts) {
      if (/NaN|undefined|null|Infinity/.test(a.s)) problems.push([name, 'bad text', a.s]);
      if (a.x0 < box.left - 1 || a.x1 > box.right + 1 || a.y0 < box.top - 1 || a.y1 > box.bottom + 1) problems.push([name, 'outside', a.s]);
      for (const b of texts) if (a !== b && a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1 && a.s < b.s) problems.push([name, 'labels', a.s + ' | ' + b.s]);
    }
    for (const p of svg.querySelectorAll('path,rect,circle')) {
      const st = p.getAttribute('stroke'); if (!st || st === 'none') continue;
      if (p.tagName === 'rect' && Number(p.getAttribute('width')) < 9) continue;
      const m = p.getScreenCTM(), len = p.getTotalLength(), n = Math.min(400, Math.ceil(len / 2));
      for (let i = 0; i <= n; i++) {
        const q = p.getPointAtLength(len * i / n).matrixTransform(m), hit = texts.find(a => q.x > a.x0 && q.x < a.x1 && q.y > a.y0 && q.y < a.y1);
        if (hit) { problems.push([name, 'stroke through', hit.s]); break; }
      }
    }
  }
  const de = document.documentElement; if (de.scrollWidth > innerWidth + 1) problems.push(['page', 'overflow', de.scrollWidth]);
  for (const e of document.querySelectorAll('.aa-lesson .katex-display, .aa-lesson .neural-equation, .aa-lesson table, .aa-lesson pre')) if (e.scrollWidth > e.clientWidth + 1) problems.push(['scroll', e.className || e.tagName, e.textContent.slice(0, 40)]);
  for (const e of document.querySelectorAll('.aa-lesson .katex-error')) problems.push(['katex', e.textContent]);
  for (const e of document.querySelectorAll('.aa-lesson p, .aa-lesson li, .aa-lesson button, .aa-lesson dd, .aa-lesson td, .aa-lesson th, .aa-lesson code, .aa-lesson h2, .aa-lesson h3')) {
    const r = e.getBoundingClientRect(); if (e.closest('pre')) continue;
    if (r.width && (r.right > innerWidth + 1 || r.left < -1)) problems.push(['wide', e.tagName, e.textContent.slice(0, 40)]);
    if (/NaN|undefined|Infinity/.test(e.textContent)) problems.push(['text', e.textContent.slice(0, 60)]);
  }
  return { min, problems };
};
(async () => {
  const dir = `${__dirname}/profile-${font}`; fs.mkdirSync(dir + '/Default', { recursive: true });
  if (!fs.existsSync(dir + '/Default/Preferences')) fs.writeFileSync(dir + '/Default/Preferences', JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
  const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge', headless: true, viewport: { width, height: 900 } });
  const page = ctx.pages()[0] || await ctx.newPage(); const logs = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => logs.push('ERR ' + e.message.slice(0, 200)));
  await page.goto('http://localhost:7395/learn/topic/any-to-any-models-unified-multimodal-generation', { waitUntil: 'load' });
  await page.waitForSelector('.aa-lesson .aa-canvas svg', { timeout: 60000 });
  const H = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += 700) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(60); }
  await page.evaluate(() => document.querySelectorAll('.aa-lesson details').forEach(d => { d.open = true; })); await page.waitForTimeout(500);
  const rem = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), seen = new Set();
  const note = (r, state) => { for (const p of r.problems) { const k = JSON.stringify(p); if (!seen.has(k)) { seen.add(k); console.log(state, k); } } };
  const base = await page.evaluate(inspect); console.log(`${width}/${font} root ${rem} smallest label ${base.min}`); note(base, 'base');
  if (mode === 'shots') { let i = 0; for (const f of await page.$$('.aa-lesson [data-figure], .aa-lesson .flow-lab')) await f.screenshot({ path: `${out}/${width}-${font}-${i++}.png` }); }
  if (mode === 'shots' || mode === 'words') { let i = 0; for (const t of ['seldom comes', 'signal codes', 'MetaMorph’s gain', 'first stage with captions', 'do not cover a new training', 'mostly wrote words', 'cured one half', 'which gate, state and ships', 'can only repeat', 'after a board, the horn call falls', 'made in one run', 'simplest repair', 'opening story. Neither', 'Sale this weekend', '72%', 'Qwen3.8', 'three cards', 'one model or a chain?', 'is another word for open', 'settle it.']) {
    const h = await page.evaluateHandle(q => [...document.querySelectorAll('.aa-lesson p, .aa-lesson li, .aa-lesson td, .aa-lesson dd')].filter(e => e.textContent.includes(q)).sort((a, b) => a.textContent.length - b.textContent.length)[0], t); const e = h.asElement(); if (!e) { console.log('MISSING', t); continue; }
    await page.evaluate(x => { const s = [...document.querySelectorAll('*')].filter(y => getComputedStyle(y).position === 'fixed' || getComputedStyle(y).position === 'sticky'); s.forEach(y => { y.style.visibility = 'hidden'; }); }, 0);
    await e.screenshot({ path: `${out}/w-${width}-${i++}.png` }); } }
  if (mode === 'text') fs.writeFileSync(`${out}/text.txt`, await page.evaluate(() => document.querySelector('.aa-lesson').innerText));
  if (mode === 'labs') {
    let n = 0;
    const slide = (lab, i, v) => page.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, v]);
    const press = (lab, i) => page.evaluate(([l, k]) => document.querySelectorAll(`#${l} button`)[k].click(), [lab, i]);
    const one = async state => { n++; note(await page.evaluate(inspect), state); };
    const max = await page.evaluate(() => Number(document.querySelector('#aa-follow-lab input[type=range]').max));
    for (const b of [0, 1]) { await press('aa-follow-lab', b); for (let p = 1; p <= max; p += width === 390 ? 1 : 5) { await slide('aa-follow-lab', 0, p); await one(`follow ${b} ${p}`); } }
    for (const c of [0, 1, 2]) { await press('aa-mix-lab', c); for (const sh of [10, 50, 90]) for (const w of [1, 5, 10]) { await slide('aa-mix-lab', 0, sh); await slide('aa-mix-lab', 1, w); await one(`mix ${c} ${sh} ${w}`); } }
    for (const g of [0, 1]) for (const h of [2, 3]) { await press('aa-check-lab', g); await press('aa-check-lab', h); for (const w of [1, 2, 3, 4]) for (const v of [1, 2, 3, 4]) { await slide('aa-check-lab', 0, w); await slide('aa-check-lab', 1, v); await one(`check ${g} ${h} ${w} ${v}`); } }
    console.log(n, 'lab states');
  }
  console.log('console:', [...new Set(logs)]); await ctx.close();
})();

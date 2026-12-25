// node browser_check.cjs <base url> <width> <root font px> <folder for pictures>   (PLAYWRIGHT = folder of the package; Edge)
// Checks labels, overflow and word breaks of the page; drives the lab controls; measures the way from a control to what it changes.
const { chromium } = require(process.env.PLAYWRIGHT);
const fs = require('fs');
const path = require('path');
const [base, W, FONT, OUT] = process.argv.slice(2);
const w = Number(W);

/* Runs in the page: labels too small, outside their drawing, on top of each other, or crossed by a stroke. */
function checkRoot(root) {
  const out = [];
  for (const svg of root.querySelectorAll('.rmo-canvas svg')) {
    const sr = svg.getBoundingClientRect();
    const name = (svg.getAttribute('aria-label') || '').slice(0, 40);
    const texts = [...svg.querySelectorAll('text')].map(t => ({ r: t.getBoundingClientRect(), s: t.textContent.trim(), px: parseFloat(getComputedStyle(t).fontSize) })).filter(t => t.r.width > 0);
    for (const t of texts) {
      if (t.px < 11.95) out.push(`small ${t.px} "${t.s}" in ${name}`);
      if (t.r.left < sr.left - 1 || t.r.right > sr.right + 1 || t.r.top < sr.top - 2 || t.r.bottom > sr.bottom + 2) out.push(`outside "${t.s}" in ${name}`);
    }
    texts.forEach((a, i) => texts.slice(i + 1).forEach(b => {
      const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ox > 1 && oy > 3) out.push(`overlap "${a.s}" | "${b.s}" in ${name}`);
    }));
    for (const m of svg.querySelectorAll('path,rect,circle')) {
      const len = m.getTotalLength(), ctm = m.getScreenCTM(), dash = m.getAttribute('stroke-dasharray') ? 'dashed ' : '';
      if (!len || !ctm || getComputedStyle(m).stroke === 'none') continue;
      const hit = {};
      for (let s = 0; s <= len; s += Math.max(0.7, len / 3000)) {
        const p = m.getPointAtLength(s), x = ctm.a * p.x + ctm.e, y = ctm.d * p.y + ctm.f;
        for (const t of texts) if (x > t.r.left + 1 && x < t.r.right - 1 && y > t.r.top + t.r.height * 0.25 && y < t.r.bottom - t.r.height * 0.25) hit[t.s] = (hit[t.s] || 0) + 1;
      }
      for (const [s, n] of Object.entries(hit)) if (n >= 3) out.push(`${dash}stroke through "${s}" (${n}) in ${name}`);
    }
  }
  for (const k of ['undefined', 'NaN', 'Infinity', '[object']) if ((root.innerText + [...root.querySelectorAll('svg')].map(s => s.textContent + s.getAttribute('aria-label')).join(' ')).includes(k)) out.push('literal ' + k);
  return out;
}

/* Runs in the page: sideways overflow and words broken in the middle. */
function checkWidth() {
  const L = document.querySelector('.rmo-lesson'), x = L.getBoundingClientRect();
  const out = [`root ${getComputedStyle(document.documentElement).fontSize}, page ${document.documentElement.scrollWidth} of ${innerWidth}`];
  L.querySelectorAll('*').forEach(e => {
    if (e.closest('.katex-mathml')) return;
    if (e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)) out.push(`scrolls: ${e.tagName}.${e.className} ${e.textContent.slice(0, 40)}`);
    const r = e.getBoundingClientRect();
    if (r.width && r.right > x.right + 2 && !e.closest('pre, .katex-html, svg')) out.push(`sticks out: ${e.tagName} ${e.textContent.slice(0, 40)}`);
  });
  const walk = document.createTreeWalker(L, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    if (n.parentElement.closest('pre, .katex, svg, code') || n.parentElement.closest('details:not([open])')) continue;
    for (const m of n.textContent.matchAll(/[\p{L}\d]{2,}/gu)) {
      const g = document.createRange();
      g.setStart(n, m.index);
      g.setEnd(n, m.index + m[0].length);
      const q = [...g.getClientRects()].filter(z => z.width > 1);
      if (q.length > 1 && Math.abs(q[0].top - q[q.length - 1].top) > 4) out.push('broken word: ' + m[0]);
    }
  }
  return out;
}

const setValue = (e, v) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(v));
  e.dispatchEvent(new Event('input', { bubbles: true }));
};

async function main() {
  const profile = path.join(OUT, `profile${FONT}-${w}`);
  fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
  fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: Number(FONT) } } }));
  const tall = { 390: 844, 768: 1024 }[w] || 900;
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: w, height: tall } });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  // LATE=1: fonts arrive three seconds after the page, as on a slow line.
  if (process.env.LATE) await page.route(/\.(woff2?|ttf)(\?|$)/, async route => { await new Promise(go => setTimeout(go, 3000)); await route.continue(); });
  await page.goto(base + '/learn/topic/learning-from-comparisons-reward-models-kl-control-over-optimization', { waitUntil: 'load' });
  await page.waitForSelector('.rmo-lesson');
  for (let i = 0; i < 400; i++) {
    const end = await page.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; });
    await page.waitForTimeout(40);
    if (end && i > 10) break;
  }
  await page.waitForTimeout(process.env.LATE ? 6000 : 1200);
  if (process.env.LATE) console.log('fonts loaded', await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length), 'tables wider than their box', await page.evaluate(() => [...document.querySelectorAll('.rmo-table')].filter(t => t.scrollWidth > t.clientWidth + 1).length));
  await page.evaluate(() => document.querySelectorAll('.rmo-lesson details').forEach(d => { d.open = true; }));
  console.log('==', w, FONT, (await page.evaluate(checkWidth)).join('\n   '));

  const figures = await page.$$('.rmo-lesson figure.rmo-figure');
  for (let k = 0; k < figures.length; k++) {
    (await figures[k].evaluate(checkRoot)).forEach(b => console.log('  FIG', b));
    await figures[k].screenshot({ path: path.join(OUT, `f${k}-${w}-${FONT}.png`) });
  }
  const labs = await page.$$('.rmo-lesson .flow-lab');
  let states = 0; const said = [];
  for (let i = 0; i < labs.length; i++) {
    const lab = labs[i], see = new Map();
    await lab.screenshot({ path: path.join(OUT, `lab${i}-${w}-${FONT}.png`) });
    const record = async what => {
      await page.waitForTimeout(60);
      states++;
      said.push(`lab ${i} | ${what} | ${(await lab.$eval('.flow-readout', e => e.innerText)).replace(/\n/g, ' ')}`);
      for (const b of await lab.evaluate(checkRoot)) if (!see.has(b)) see.set(b, what);
    };
    const ways = await lab.evaluate(r => {
      const svg = r.querySelector('.rmo-canvas svg').getBoundingClientRect(), text = r.querySelector('.flow-readout').getBoundingClientRect();
      return [...r.querySelectorAll('.flow-controls input, .flow-controls button')].map(e => e.getBoundingClientRect()).map(c => [c.top - svg.bottom, text.top - c.bottom, c.bottom - svg.top].map(Math.round));
    });
    console.log(`  lab ${i}: control to drawing at most ${Math.max(...ways.map(x => x[0]))}, to the text ${Math.max(...ways.map(x => x[1]))}, top of drawing to last control ${Math.max(...ways.map(x => x[2]))}; window ${tall}`);
    const groups = await lab.$$eval('.flow-choice', g => g.map(x => x.querySelectorAll('button').length));
    const pick = async (g, b) => { const choice = (await lab.$$('.flow-choice'))[g]; await (await choice.$$('button'))[b].click(); };
    const combos = groups.reduce((acc, n) => acc.flatMap(c => Array.from({ length: n }, (_, j) => [...c, j])), [[]]);
    for (const c of combos) {
      for (let g = 0; g < c.length; g++) await pick(g, c[g]);
      await record(`choice ${c}`);
      if (c.every(v => v === 0) || (i === 1 && c[1] === 1)) await lab.screenshot({ path: path.join(OUT, `lab${i}-${c.join('')}-${w}-${FONT}.png`) });
      for (const slider of await lab.$$('input[type=range]')) {
        const [lo, hi, step, at] = await slider.evaluate(e => [+e.min, +e.max, +e.step, +e.value]);
        const n = Math.round((hi - lo) / step), jump = Math.max(1, Math.floor(n / 11));
        for (let q = 0; q <= n; q += jump) { await slider.evaluate(setValue, +(lo + q * step).toFixed(4)); await record(`${c} at ${(lo + q * step).toFixed(2)}`); }
        await slider.evaluate(setValue, at);
      }
    }
    see.forEach((what, b) => console.log('  LAB', i, b, ' <-', what));
  }
  console.log('  figures', figures.length, 'lab states', states, 'page errors', errors.length, [...new Set(errors)].slice(0, 5));
  fs.writeFileSync(path.join(OUT, `said-${w}-${FONT}.txt`), [...new Set(said)].join('\n'));
  await ctx.close();
}
main().catch(e => { console.error(e); process.exit(1); });

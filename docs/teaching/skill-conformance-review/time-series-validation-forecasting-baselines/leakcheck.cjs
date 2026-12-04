// node leakcheck.cjs <port> <out.json>
// Practice-leak check for the forecasting lesson. Collects the rendered page text outside the practice
// section (prose, captions, tables, SVG labels, programme output) plus the text of every lab at every
// grid state (each select option x each slider at 0, 1/4, 1/2, 3/4, 1), and searches it for each
// practice's answers and distinctive setup phrases. Needs PLAYWRIGHT_PACKAGE and an Edge profile dir in PROFILE.
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, out] = process.argv.slice(2);
const NEEDLES = {
  'P1 answer 20–25': /20\s*[–-]\s*25/,
  'P1 answer 20–28': /20\s*[–-]\s*28/,
  'P1 setup hours 20–30': /hours?\s*20\s*[–-]\s*30/i,
  'P2 setup history': /5, 8, 2, 7, 6, 9, 3, 8/,
  'P2 forecasts': /6, 9, 3, 8, 6, 9/,
  'P2 changed forecasts': /6, 12, 3, 8, 6, 12/,
  'P3 setup hospital/census': /census|bed occupancy|06:00/i,
  'P4 profile A': /0, 0, 0, 6/,
  'P4 profile B': /1\.5, 1\.5, 1\.5, 1\.5/,
  'P6 setup weekly gap': /week 7|weeks? 1[–-]6/i,
  'P7 five-day sum': /five-day sum|next five days/i,
  'P7 answer s ≤ 23 / cutoff 30': /s\s*≤\s*23|cutoff 30/,
  'P8 setup 2, 4, 3, 5': /2, 4, 3, 5/,
  'P8 answer 5/3': /(^|[^.\d])5\/3/,
};
(async () => {
  const ctx = await chromium.launchPersistentContext(process.env.PROFILE, { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://localhost:${port}/learn/topic/time-series-validation-forecasting-baselines`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1000);
  const body = await page.evaluate(() => {
    const root = document.querySelector('main .ts-lesson');
    const clone = root.cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending="practice"] .lesson-exercise').forEach((e) => e.remove());
    const svgText = [...root.querySelectorAll('svg')].map((s) => s.textContent + ' ' + (s.getAttribute('aria-label') || '')).join('\n');
    return clone.textContent + '\n' + svgText;
  });
  const texts = [{ where: 'body', text: body }];
  const labs = await page.$$('main section.lesson-lab');
  for (let li = 0; li < labs.length; li++) {
    const root = labs[li];
    await root.scrollIntoViewIfNeeded().catch(() => {});
    const setVal = async (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    const sl = await root.$$('select'); const rg = await root.$$('input[type=range]');
    const dims = [];
    for (const s of sl) dims.push(await s.evaluate((e) => [...e.options].map((o) => o.value)));
    for (const r of rg) dims.push(await r.evaluate((e) => { const mn = +e.min, mx = +e.max; const all = []; for (let v = mn; v <= mx; v += 1) all.push(String(v)); return all; }));
    let combos = [[]];
    for (const d of dims) { const nx = []; for (const c of combos) for (const v of d) nx.push([...c, v]); combos = nx; }
    for (const c of combos) {
      for (let k = 0; k < sl.length; k++) await sl[k].selectOption(c[k]).catch(() => {});
      for (let k = 0; k < rg.length; k++) await setVal(rg[k], c[sl.length + k]);
      await page.waitForTimeout(15);
      const t = await root.evaluate((r) => r.textContent + ' ' + [...r.querySelectorAll('svg')].map((s) => s.getAttribute('aria-label') || '').join(' '));
      texts.push({ where: `lab ${li} [${c.join(',')}]`, text: t });
    }
  }
  const hits = [];
  for (const [name, re] of Object.entries(NEEDLES)) {
    const found = texts.filter((x) => re.test(x.text)).map((x) => x.where);
    hits.push({ name, count: found.length, where: [...new Set(found)].slice(0, 5) });
  }
  const states = texts.length - 1;
  fs.writeFileSync(out, JSON.stringify({ states, hits }, null, 1));
  console.log('lab states scanned', states);
  hits.forEach((h) => console.log(h.count ? 'HIT ' : 'ok  ', h.name, h.count ? h.where.join(' | ') : ''));
  await ctx.close();
})();

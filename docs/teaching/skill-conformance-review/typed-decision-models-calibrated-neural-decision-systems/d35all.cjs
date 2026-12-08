// node d35all.cjs <width> : D35 slider set to every value 0..23 (and seed select every option at each value);
// after each change the control is re-found and the gap to the nearest edge of every changed element is measured.
const path = require('path'); const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = +process.argv[2]; const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  await page.goto('http://localhost:7146/learn/topic/typed-decision-models-calibrated-neural-decision-systems', { waitUntil: 'load' });
  await page.locator('[data-typed-figure=D35] input[type=range]').first().scrollIntoViewIfNeeded({ timeout: 120000 }).catch(async () => {
    for (let i = 0; i < 300; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(40); if (await page.locator('[data-typed-figure=D35] input[type=range]').count()) break; }
  });
  await page.waitForSelector('[data-typed-figure=D35] input[type=range]', { timeout: 120000 });
  const res = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const fig = () => document.querySelector('[data-typed-figure=D35]');
    const set = (e, v) => { Object.getOwnPropertyDescriptor(e.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    const blocks = () => [...fig().querySelectorAll('svg, p, tr, figcaption, div, span')].filter(e => !(e.tagName === 'svg' && e.parentElement.closest('svg')) && !((e.tagName === 'DIV' || e.tagName === 'SPAN') && e.querySelector('div,p,table,svg')));
    const snap = () => new Map(blocks().map(e => [e, e.outerHTML]));
    const gapTo = (ctl, e) => { const c = ctl.getBoundingClientRect(), r = e.getBoundingClientRect(); return Math.round(r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0); };
    const out = [];
    const measure = async (which, value) => {
      const before = new Set(blocks().map(e => e.outerHTML));
      const ctl = which === 'range' ? fig().querySelector('input[type=range]') : fig().querySelector('select');
      set(ctl, String(value)); await wait(200);
      const again = which === 'range' ? fig().querySelector('input[type=range]') : fig().querySelector('select');
      let worst = { gap: 0 };
      for (const e of blocks()) { if (before.has(e.outerHTML)) continue; const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue; const g = gapTo(again, e); if (g > worst.gap) worst = { gap: g, el: e.tagName, txt: (e.getAttribute('aria-label') || e.textContent || '').slice(0, 40) }; }
      return worst;
    };
    for (let v = 0; v <= 23; v++) {
      const r = await measure('range', v === 0 ? 1 : v); // force a change from the previous value
      const r0 = v === 0 ? await measure('range', 0) : r;
      const seeds = [];
      for (const s of ['seed-29', 'seed-43', 'seed-17']) seeds.push((await measure('select', s)).gap);
      out.push({ value: v, rangeGap: (v === 0 ? r0 : r).gap, worst: (v === 0 ? r0 : r), seedMaxGap: Math.max(...seeds) });
    }
    return out;
  });
  const maxR = Math.max(...res.map(r => r.rangeGap)), maxS = Math.max(...res.map(r => r.seedMaxGap));
  console.log(JSON.stringify({ width: w, viewport: H, maxRangeGap: maxR, maxSeedGap: maxS, worst: res.filter(r => r.rangeGap > H * .75 || r.seedMaxGap > H * .75) }));
  await ctx.close();
})();

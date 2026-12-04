// node shot.cjs <port> <width> <font 16|32> <out-prefix> <id1,id2,...> : element screenshots of figures/labs by data-drawing or lab id
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, w, font, out, ids] = process.argv.slice(2);
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile' + font), { channel: 'msedge', viewport: { width: Number(w), height: 900 } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${port}/learn/topic/cross-validation-hyperparameter-tuning`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForSelector('.cv-lesson', { timeout: 180000 });
  await page.waitForTimeout(1500);
  console.log('html font', await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), 'article width', await page.evaluate(() => (document.querySelector('.cv-lesson') || {}).clientWidth));
  for (const id of ids.split(',')) {
    const sel = id.startsWith('L') ? `[data-lab="${id}"]` : `[data-drawing="${id}"]`;
    const el = await page.$(sel);
    if (!el) { console.log('missing', id); continue; }
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    await el.screenshot({ path: `${out}-${id}-${w}-${font}.png` });
    console.log('shot', id);
  }
  console.log('errors', JSON.stringify(errors));
  await ctx.close();
})();

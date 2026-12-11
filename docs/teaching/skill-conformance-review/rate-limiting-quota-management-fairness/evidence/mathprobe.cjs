const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
(async () => {
  const font = process.argv[2];
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'p' + font), { channel: 'msedge' });
  for (const w of [390, 768, 1280]) {
    const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: 900 });
    await page.goto('http://localhost:7170/learn/topic/rate-limiting-quota-management-fairness', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => [...document.querySelectorAll('.rlq-math')].map(m => {
      const box = m.getBoundingClientRect();
      let right = 0;
      m.querySelectorAll('.katex-html .base').forEach(b => { right = Math.max(right, b.getBoundingClientRect().right); });
      const scrollers = [m, ...m.querySelectorAll('*')].filter(e => /(auto|scroll)/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1).map(e => e.className + ':' + (e.scrollWidth - e.clientWidth));
      return m.getAttribute('aria-label') + ' content ' + Math.round(right - box.left) + ' / box ' + Math.round(box.width) + (scrollers.length ? ' SCROLLS ' + scrollers.join(',') : '');
    }));
    console.log(w, JSON.stringify(r, null, 0));
    await page.close();
  }
  await ctx.close();
})();

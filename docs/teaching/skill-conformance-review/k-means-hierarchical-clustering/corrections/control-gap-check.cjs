// node ctrlgap.cjs <port> <topic> <width>: for each figure with controls, gap (px and viewport heights) between the first picture (svg or table) and the control row
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, topic, w] = process.argv.slice(2);
(async () => {
  const ctx = await chromium.launchPersistentContext('' + (process.env.EDGE_PROFILE_32 || 'profile32') + '', { channel: 'msedge' });
  const page = await ctx.newPage();
  await page.setViewportSize({ width: Number(w), height: 844 });
  await page.goto(`http://localhost:${port}/learn/topic/${topic}`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 20) break; }
  await page.waitForTimeout(600);
  const rows = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('main section.flow-lab').forEach((f) => {
      const ctl = f.querySelector('.rec-flow-controls, .flow-controls, [class*="controls"]');
      if (!ctl) return;
      const pics = [...f.querySelectorAll('svg, table, [role="table"]')].filter((e) => !e.closest('button') && e.getBoundingClientRect().width > 40 && !ctl.contains(e));
      if (!pics.length) return;
      const first = pics[0].getBoundingClientRect(); const c = ctl.getBoundingClientRect();
      const lastPicBottom = Math.max(...pics.filter((e) => e.getBoundingClientRect().top < c.top).map((e) => e.getBoundingClientRect().bottom));
      const between = pics.filter((e) => e.getBoundingClientRect().top < c.top).length;
      out.push({ id: f.id || '', label: (f.getAttribute('aria-label') || f.querySelector('[aria-label]')?.getAttribute('aria-label') || '').slice(0, 60), gap: Math.round(c.top - first.bottom), vh: +((c.top - first.bottom) / innerHeight).toFixed(2), picsAbove: between, picsBelow: pics.length - between });
    });
    return out;
  });
  rows.sort((a, b) => b.gap - a.gap);
  for (const r of rows) console.log(r.vh, r.gap, 'above', r.picsAbove, 'below', r.picsBelow, '|', r.id, '|', r.label);
  await ctx.close();
})();

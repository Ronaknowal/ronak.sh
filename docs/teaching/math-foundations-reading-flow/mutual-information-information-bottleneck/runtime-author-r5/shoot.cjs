// Capture each [data-mechanism] figure of the MI lesson at one layout.
// usage: node shoot.cjs <base> <outdir> <layout: desktop|phone|tablet200> [ids...]
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const [base, out, layout, ...only] = process.argv.slice(2);
const layouts = { desktop: { w: 1280, h: 900, root: null }, phone: { w: 390, h: 844, root: null }, tablet200: { w: 768, h: 1024, root: '32px' } };
(async () => {
  const L = layouts[layout];
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: L.w, height: L.h } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + '/learn/topic/mutual-information-information-bottleneck', { waitUntil: 'networkidle', timeout: 240000 });
  if (L.root) await page.addStyleTag({ content: `html{font-size:${L.root} !important}` });
  await page.waitForSelector('[data-mechanism]', { timeout: 240000 });
  const ids = only.length ? only : await page.$$eval('[data-mechanism]', ns => [...new Set(ns.map(n => n.getAttribute('data-mechanism')))]);
  const report = [];
  for (const id of ids) {
    const loc = page.locator(`[data-mechanism="${id}"]`).first();
    await loc.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    const info = await loc.evaluate(n => {
      const scrollers = [...n.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 8 && getComputedStyle(e).overflowX !== 'visible');
      return { w: n.getBoundingClientRect().width, h: n.getBoundingClientRect().height, scrollers: scrollers.length };
    });
    await loc.screenshot({ path: `${out}/${layout}-${id}.png` });
    report.push({ id, ...info });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  fs.writeFileSync(`${out}/${layout}-report.json`, JSON.stringify({ layout, overflow, errors, report }, null, 1));
  console.log(layout, 'figures', report.length, 'overflow', overflow, 'errors', errors.length, 'scrolling', report.filter(r => r.scrollers).map(r => r.id).join(' '));
  await browser.close();
})();

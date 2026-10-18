// Capture every f-divergence drawing at three layouts and report errors and overflow.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const path = require('path');
const [base, outDir, onlyIds] = process.argv.slice(2);
const route = '/learn/topic/f-divergences-integral-probability-metrics';
const ids = onlyIds ? onlyIds.split(',') : Array.from({ length: 55 }, (_, i) => 'D' + String(i + 1).padStart(2, '0'));
const layouts = [
  { name: 'desktop', width: 1280, height: 900, root: 100 },
  { name: 'phone', width: 390, height: 844, root: 100 },
  { name: 'tablet200', width: 768, height: 1024, root: 200 },
];
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const report = [];
  for (const layout of layouts) {
    const page = await browser.newPage({ viewport: { width: layout.width, height: layout.height } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + route, { waitUntil: 'networkidle', timeout: 240000 });
    if (layout.root !== 100) await page.addStyleTag({ content: `html{font-size:${layout.root}%}` });
    await page.evaluate(() => document.querySelectorAll('body *').forEach(el => { const pos = getComputedStyle(el).position; if ((pos === 'fixed' || pos === 'sticky') && !el.closest('.divergence-reading')) el.style.visibility = 'hidden'; }));
    const heading = await page.locator('h1').first().textContent();
    const pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const figures = [];
    for (const id of ids) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      try {
        await loc.scrollIntoViewIfNeeded({ timeout: 15000 });
        await page.waitForTimeout(120);
        const info = await loc.evaluate(el => {
          const over = [...el.querySelectorAll('*')].filter(n => n.scrollWidth > n.clientWidth + 2 && getComputedStyle(n).overflowX !== 'visible').length;
          const r = el.getBoundingClientRect();
          return { width: Math.round(r.width), height: Math.round(r.height), scrollers: over, wider: el.scrollWidth > el.clientWidth + 2 };
        });
        await loc.screenshot({ path: path.join(outDir, `${layout.name}-${id}.png`) });
        figures.push({ id, ...info });
      } catch (e) {
        figures.push({ id, missing: String(e).slice(0, 120) });
      }
    }
    report.push({ layout: layout.name, heading, pageOverflow, errors, figures });
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'capture-report.json'), JSON.stringify(report, null, 1));
  for (const r of report) {
    console.log(r.layout, '| heading:', r.heading, '| page overflow:', r.pageOverflow, '| errors:', r.errors.length, r.errors.slice(0, 3));
    console.log('  missing:', r.figures.filter(f => f.missing).map(f => f.id).join(',') || 'none');
    console.log('  internal scroll:', r.figures.filter(f => f.scrollers || f.wider).map(f => f.id).join(',') || 'none');
  }
})();

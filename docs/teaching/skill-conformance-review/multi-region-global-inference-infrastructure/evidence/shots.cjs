// node shots.cjs <width> <profile> <outdir> : screenshot each figure/lab, report page overflow and errors
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [w, prof, out] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, prof), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: Number(w), height: 1000 });
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('http://localhost:7172/learn/topic/multi-region-global-inference-infrastructure', { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 10) break; }
  await page.waitForTimeout(800);
  const info = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, font: getComputedStyle(document.documentElement).fontSize,
    mech: [...document.querySelectorAll('[data-mechanism]')].map(e => e.dataset.mechanism),
    wide: [...document.querySelectorAll('main *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !e.closest('pre, .mrg-math, .katex-display, .katex')).slice(0, 8).map(e => e.tagName + '.' + String(e.className).slice(0, 30)),
    mathW: [...document.querySelectorAll('.lesson-math-display, .mrg-math')].map(e => [e.className.slice(0, 20), e.scrollWidth, e.clientWidth]).filter(x => x[1] > x[2] + 1) }));
  console.log(JSON.stringify(info));
  const els = await page.$$('[data-mechanism]');
  for (const el of els) {
    const name = await el.evaluate(e => e.dataset.mechanism);
    const target = await el.evaluateHandle(e => e.closest('figure, section.flow-lab') || e);
    await target.asElement().screenshot({ path: path.join(out, `${name}-${w}.png`) });
  }
  console.log('errors', JSON.stringify(errs));
  await ctx.close();
})();

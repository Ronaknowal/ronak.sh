// Report SVG labels that paint outside their figure, and label pairs that overlap, at three layouts.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base] = process.argv.slice(2);
const layouts = [[1280, 900, 100], [390, 844, 100], [768, 1024, 200]];
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const [width, height, root] of layouts) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(base + '/learn/topic/f-divergences-integral-probability-metrics', { waitUntil: 'networkidle', timeout: 240000 });
    if (root !== 100) await page.addStyleTag({ content: `html{font-size:${root}%}` });
    await page.waitForTimeout(1500);
    const found = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('[data-mechanism]').forEach(fig => {
        const f = fig.getBoundingClientRect();
        const boxes = [...fig.querySelectorAll('svg text')].filter(t => t.textContent.trim()).map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() }));
        for (const b of boxes) {
          if (b.r.right > f.right + 1 || b.r.left < f.left - 1) out.push(`${fig.dataset.mechanism} outside: "${b.t}" (${Math.round(b.r.left - f.left)}..${Math.round(b.r.right - f.left)} of ${Math.round(f.width)})`);
        }
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].r, c = boxes[j].r;
          const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left);
          const oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
          if (ox > 2 && oy > 2) out.push(`${fig.dataset.mechanism} overlap: "${boxes[i].t}" / "${boxes[j].t}"`);
        }
      });
      return out;
    });
    console.log(`== ${width}px @${root}%: ${found.length}`);
    found.forEach(line => console.log('  ' + line));
    await page.close();
  }
  await browser.close();
})();

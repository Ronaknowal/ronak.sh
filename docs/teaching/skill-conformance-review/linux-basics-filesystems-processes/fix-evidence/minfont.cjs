// Copied from the closure reviewer's minfont.cjs; base URL and profile come from LX_BASE and LX_PROFILE.
// node minfont.cjs <topic> [widths] : per figure/lab, rendered size (px) of the smallest visible text, with 32px default font; lists every text below 12px at 390
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const S = 'C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/';
const topic = process.argv[2];
const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
(async () => {
  const ctx = await chromium.launchPersistentContext(process.env.LX_PROFILE, { channel: 'msedge' });
  for (const w of widths) {
    const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: 1000 });
    await page.goto((process.env.LX_BASE || 'http://localhost:5968') + '/learn/topic/' + topic, { waitUntil: 'load' });
    for (let i = 0; i < 300; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await page.waitForTimeout(30); }
    const r = await page.evaluate(() => {
      const prose = parseFloat(getComputedStyle(document.querySelector('main .reader-article p, main p')).fontSize);
      const out = [];
      document.querySelectorAll('main figure, main [data-live-exploration], main section[aria-label]').forEach((root, i) => {
        if (root.parentElement && root.parentElement.closest('figure, [data-live-exploration], section[aria-label]')) return;
        const sizes = [];
        root.querySelectorAll('*').forEach((el) => {
          if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
          if (el.closest('select, button, pre, label, [class*="sr-only"], [class*="visually-hidden"]')) return;
          const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
          const rr = el.getBoundingClientRect(); if (rr.width < 2 || rr.height < 2) return;
          let hidden = false; for (let a = el; a && a !== root.parentElement; a = a.parentElement) { const c = getComputedStyle(a); if ((c.clip && c.clip !== 'auto') || (c.clipPath && c.clipPath !== 'none') || c.position === 'absolute' && parseFloat(c.width) <= 1) hidden = true; }
          if (hidden) return;
          let px = parseFloat(cs.fontSize);
          if (el instanceof SVGElement) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
          sizes.push([px, (el.textContent || '').trim().slice(0, 24)]);
        });
        if (!sizes.length) return;
        sizes.sort((a, b) => a[0] - b[0]);
        out.push({ i, label: (root.getAttribute('aria-label') || root.getAttribute('data-visual') || root.className || '').toString().slice(0, 50), min: sizes[0][0].toFixed(1), minText: sizes[0][1], median: sizes[Math.floor(sizes.length / 2)][0].toFixed(1), under12: sizes.filter((s) => s[0] < 11.95).length, n: sizes.length });
      });
      return { prose, out };
    });
    console.log(w, 'prose', r.prose); for (const o of r.out) console.log('  ', o.i, o.label, '| min', o.min, `(${o.minText})`, 'median', o.median, '| <12px:', o.under12 + '/' + o.n);
    await page.close();
  }
  await ctx.close();
})();

// Label-bounds check for the Itô lesson: for every drawing at three layouts, report SVG text that is
// clipped by the drawing's visible box and pairs of text labels that overlap.
// node ito-labels.cjs <base> <out.json> [figure ids...]
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const [base, outPath, ...only] = process.argv.slice(2);
const ids = only.length ? only : Array.from({ length: 61 }, (_, i) => 'D' + String(i + 1).padStart(2, '0'));
const route = '/learn/topic/it-calculus-stochastic-differential-equations';
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const report = {};
  for (const vp of [{ name: 'desktop', w: 1280, h: 900, z: 1 }, { name: 'phone', w: 390, h: 844, z: 1 }, { name: 'tablet200', w: 768, h: 1024, z: 2 }]) {
    const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (vp.z !== 1) await page.addStyleTag({ content: `html{font-size:${vp.z * 100}%}` });
    const rows = {};
    for (const id of ids) {
      const fig = page.locator(`[data-mechanism="${id}"]`).first();
      if (!(await fig.count())) { rows[id] = { missing: true }; continue; }
      await fig.scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      rows[id] = await fig.evaluate(el => {
        const out = { clipped: [], overlaps: [] };
        for (const svg of el.querySelectorAll('svg[viewBox]')) {
          const canvas = svg.closest('.ito-canvas') || svg.parentElement;
          const box = svg.getBoundingClientRect();
          // The visible horizontal extent is the SVG's own box (scrolling reveals the rest of the SVG,
          // but nothing outside the SVG box). Vertically, text outside the SVG box escapes the drawing.
          const texts = [...svg.querySelectorAll('text')].map(t => ({ t, r: t.getBoundingClientRect(), s: (t.textContent || '').trim() }))
            .filter(x => x.r.width > 0 && x.s);
          const inside = x => !(getComputedStyle(svg).overflow === 'hidden' && (x.r.right <= box.left || x.r.left >= box.right));
          const cropped = getComputedStyle(svg).overflow === 'hidden';
          for (const { r, s } of texts) {
            // In a cropped (stacked) canvas, text wholly outside it belongs to the other panel.
            if (cropped && (r.right <= box.left || r.left >= box.right)) continue;
            const over = Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom);
            if (over > 1.5) out.clipped.push(`${s.slice(0, 40)} (${Math.round(over)}px)`);
          }
          for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
            if (!inside(texts[i]) || !inside(texts[j])) continue;
            const a = texts[i].r, b = texts[j].r;
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            // Ignore glyph-box slivers: require a real overlap of both width and height.
            if (w > 3 && h > Math.min(a.height, b.height) * 0.35) out.overlaps.push(`${texts[i].s.slice(0, 28)} × ${texts[j].s.slice(0, 28)}`);
          }
          void canvas;
        }
        return out;
      });
    }
    report[vp.name] = rows;
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(report, null, 1));
  for (const [layout, rows] of Object.entries(report)) {
    const bad = Object.entries(rows).filter(([, r]) => r.missing || r.clipped.length || r.overlaps.length);
    console.log(`${layout}: ${bad.length} figures with issues`);
    for (const [id, r] of bad) console.log(`  ${id}${r.missing ? ' MISSING' : ''} clipped=${r.clipped?.length || 0} overlaps=${r.overlaps?.length || 0} ${[...(r.clipped || []), ...(r.overlaps || [])].slice(0, 3).join(' | ')}`);
  }
})();

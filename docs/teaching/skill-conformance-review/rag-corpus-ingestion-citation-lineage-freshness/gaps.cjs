// node gaps.cjs : vertical gap from every lab control to each element it changes, 32 px font, 390/768/1280
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const H = { 390: 844, 768: 1024, 1280: 900 };
const LABS = {
  '#lineage-sync-lab': ['[data-mechanism="lineage-sync"]', '.flow-readout', '.rgi-answers'],
  '#permission-filter-lab': ['[data-mechanism="permission-ranking"]', '.flow-readout'],
  '#freshness-clocks-lab': ['[data-mechanism="freshness-clocks"]', '.flow-readout'],
};
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  for (const w of [390, 768, 1280]) {
    const page = await ctx.newPage();
    await page.setViewportSize({ width: w, height: H[w] });
    await page.goto('http://localhost:7244/learn/topic/rag-corpus-ingestion-citation-lineage-freshness', { waitUntil: 'load' });
    for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d) break; }
    await page.waitForTimeout(600);
    const r = await page.evaluate(([LABS]) => {
      const out = [];
      for (const [lab, targets] of Object.entries(LABS)) {
        const root = document.querySelector(lab);
        let worst = 0, worstDesc = '';
        root.querySelectorAll('.flow-controls input, .flow-controls button, .flow-controls select').forEach(c => {
          const cr = c.getBoundingClientRect();
          for (const t of targets) {
            const tr = root.querySelector(t).getBoundingClientRect();
            const gap = Math.max(0, cr.top - tr.bottom, tr.top - cr.bottom);
            if (gap > worst) { worst = gap; worstDesc = `${c.tagName}:${(c.textContent || c.type).slice(0, 20)} -> ${t}`; }
          }
        });
        out.push(`${lab}: worst gap ${Math.round(worst)} px (${worstDesc})`);
      }
      return out;
    }, [LABS]);
    console.log(w, `(screen ${H[w]})`); r.forEach(x => console.log('  ' + x));
    await page.close();
  }
  await ctx.close();
})();

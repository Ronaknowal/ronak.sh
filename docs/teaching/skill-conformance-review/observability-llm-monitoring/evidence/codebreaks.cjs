// node codebreaks.cjs <font> <width> : list every inline code element (outside pre) that wraps, with the text
// either side of each line break, so a reader can confirm each break falls at a separator. Writes codebreaks-<font>-<width>.json.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [font, width] = [process.argv[2] || '32', Number(process.argv[3] || 390)];
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(process.env.OBS_PROFILES, 'p' + font), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width, height: 900 });
  await page.goto(process.env.OBS_URL, { waitUntil: 'load' }); await page.waitForTimeout(2500);
  const out = await page.evaluate(() => {
    const codes = [...document.querySelectorAll('.obs-flow code')].filter(el => !el.closest('pre'));
    const wrapped = [], bad = [];
    codes.forEach(el => {
      const text = el.textContent; const r = document.createRange(); let lastTop = null, pos = 0; const breaks = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let node;
      while ((node = walker.nextNode())) for (let i = 0; i < node.length; i++) { r.setStart(node, i); r.setEnd(node, i + 1); const t = r.getBoundingClientRect().top; if (lastTop !== null && t > lastTop + 2) breaks.push(pos); lastTop = t; pos += 1; }
      if (breaks.length) { const shown = breaks.map(b => text.slice(Math.max(0, b - 8), b) + '|' + text.slice(b, b + 8)); wrapped.push(shown.join('  ')); breaks.forEach(b => { if (!/[._:\/(,\s-]/.test(text[b - 1]) && !/\s/.test(text[b])) bad.push(text + ' @' + b); }); }
    });
    return { codes: codes.length, wrapped, bad };
  });
  fs.writeFileSync(path.join(__dirname, `codebreaks-${font}-${width}.json`), JSON.stringify(out, null, 1));
  console.log(`${font}px ${width}: ${out.codes} inline code elements, ${out.wrapped.length} wrap, ${out.bad.length} mid-word breaks`);
  out.wrapped.forEach(w => console.log('   ' + w));
  await ctx.close();
})();

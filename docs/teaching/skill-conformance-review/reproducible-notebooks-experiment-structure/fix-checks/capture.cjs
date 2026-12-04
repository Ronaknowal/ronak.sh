// node capture.cjs <outdir> [widths] : screenshots of every notebook drawing and lab, page overflow, scrolling tables,
// literal undefined/null/NaN/Infinity, raw notation, svg marks outside their viewBox, and text-vs-text overlap inside each svg.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const out = process.argv[2]; const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
const URL = 'http://localhost:5972/learn/topic/reproducible-notebooks-experiment-structure';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const report = [];
  const errors = [];
  for (const w of widths) {
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(w + ' ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(w + ' console ' + m.text()); });
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 1000 });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const res = {};
      res.htmlFont = getComputedStyle(document.documentElement).fontSize;
      res.docWidth = document.documentElement.scrollWidth; res.viewport = innerWidth;
      const main = document.querySelector('main');
      res.colEm = (main.querySelector('p').getBoundingClientRect().width / parseFloat(getComputedStyle(main.querySelector('p')).fontSize)).toFixed(2);
      res.wide = [...main.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre') && getComputedStyle(e).position !== 'fixed').slice(0, 8).map(e => e.tagName + '.' + e.className + ' ' + (e.textContent || '').slice(0, 30));
      res.scrollers = [...main.querySelectorAll('table, .lesson-table, [class*=table]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.tagName + ' ' + e.scrollWidth + '/' + e.clientWidth);
      const text = main.innerText;
      res.badWords = (text.match(/.{0,30}\b(undefined|null|NaN|Infinity)\b.{0,30}/g) || []);
      res.rawNotation = (text.match(/.{0,20}(\\[a-z]+\{|\^\{|_\{|\$\$).{0,20}/g) || []);
      res.svgs = [...main.querySelectorAll('svg.nbd-svg')].map(svg => {
        const vb = svg.viewBox.baseVal, m = svg.getScreenCTM(), rect = svg.getBoundingClientRect();
        const toScr = (x, y) => [m.a * x + m.e, m.d * y + m.f];
        const [l, t] = toScr(vb.x, vb.y), [rr, b] = toScr(vb.x + vb.width, vb.y + vb.height);
        const outside = []; const texts = [];
        svg.querySelectorAll('text, rect, path, circle').forEach(el => { const q = el.getBoundingClientRect(); if (q.width === 0 && q.height === 0) return; if (q.left < l - 1 || q.right > rr + 1 || q.top < t - 1 || q.bottom > b + 1) outside.push(el.tagName + ' ' + (el.textContent || '').slice(0, 20)); });
        svg.querySelectorAll('text').forEach(el => { const q = el.getBoundingClientRect(); texts.push({ q, s: el.textContent, px: parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.a, m.b) }); });
        const overlaps = [];
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i].q, c = texts[j].q; const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 1 && oy > 2) overlaps.push(texts[i].s + ' / ' + texts[j].s); }
        return { visual: svg.dataset.visual, width: Math.round(rect.width), minPx: Math.min(...texts.map(x => x.px)).toFixed(1), outside, overlaps };
      });
      return res;
    });
    report.push({ w, ...r });
    const shots = await page.$$('figure.nbd-figure, section.wc-lab[data-investigation^="notebook-"]');
    for (let i = 0; i < shots.length; i++) { await shots[i].scrollIntoViewIfNeeded(); await page.waitForTimeout(80); const name = await shots[i].evaluate(e => e.dataset.investigation || e.dataset.visual || 'fig'); await shots[i].screenshot({ path: path.join(out, `${w}-${i}-${name}.png`) }); }
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(out, 'capture.json'), JSON.stringify({ report, errors }, null, 1));
  for (const r of report) { console.log(r.w, 'font', r.htmlFont, 'doc', r.docWidth, '/', r.viewport, 'col', r.colEm, 'em', 'wide', r.wide.length, 'scrollers', r.scrollers.join(','), 'bad', r.badWords.length, 'raw', r.rawNotation.length); for (const s of r.svgs) console.log('   ', s.visual, s.width + 'px', 'min', s.minPx, 'out', s.outside.length, s.outside.slice(0, 3).join('|'), 'ov', s.overlaps.join(' ; ')); if (r.wide.length) console.log('  wide:', r.wide.join(' || ')); if (r.badWords.length) console.log('  bad:', r.badWords.join(' || ')); }
  console.log('errors', errors.length, errors.slice(0, 5).join(' | '));
})();

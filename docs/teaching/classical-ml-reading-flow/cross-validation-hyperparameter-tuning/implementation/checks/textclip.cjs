// node textclip.cjs <topic> <width> [open]: words whose rect is cut by the viewport or by a hidden/clip ancestor
// (words inside an auto/scroll ancestor are skipped: those are sideways scrollers, reported separately).
// Also reports text nodes with letter/digit run-on across element boundaries is not done here (see runon.py).
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [topic, w, open] = process.argv.slice(2);
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage();
  await page.setViewportSize({ width: Number(w), height: 1000 });
  await page.goto('http://127.0.0.1:7020/learn/topic/' + topic, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  if (open) await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(600);
  const res = await page.evaluate(() => {
    const W = document.documentElement.clientWidth; const out = []; let scrolled = 0;
    const main = document.querySelector('main') || document.body;
    const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      if (!n.textContent.trim()) continue;
      const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.sr-only,.visually-hidden')) continue;
      const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      let scroller = null; const clips = [];
      for (let a = p; a && a !== document.documentElement; a = a.parentElement) {
        const c = getComputedStyle(a);
        if (/(auto|scroll)/.test(c.overflowX)) { scroller = a; break; }
        if (/(hidden|clip)/.test(c.overflowX) || /(hidden|clip)/.test(c.overflowY)) clips.push(a);
        if (a.tagName === 'svg' || a.tagName === 'SVG') clips.push(a);
      }
      if (scroller) { scrolled++; continue; }
      const re = /\S+/g; let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect(); if (!b.width) continue;
        let why = '';
        if (b.right > W + 0.5) why = 'viewport right ' + Math.round(b.right);
        else if (b.left < -0.5) why = 'viewport left ' + Math.round(b.left);
        else for (const c of clips) { const cr = c.getBoundingClientRect(); if (b.right > cr.right + 1 || b.left < cr.left - 1 || (c.tagName.toLowerCase() !== 'svg' && (b.bottom > cr.bottom + 2 || b.top < cr.top - 2))) { why = 'clipped by ' + c.tagName + '.' + String(c.className.baseVal ?? c.className).slice(0, 30) + ' ' + Math.round(b.right) + '>' + Math.round(cr.right); break; } }
        if (why) { const own = p.closest('figure, table, section, [class]'); out.push({ word: m[0].slice(0, 40), why, y: Math.round(b.top + scrollY), el: p.tagName + '.' + String(p.className.baseVal ?? p.className).slice(0, 30), owner: own ? own.tagName + '.' + String(own.className.baseVal ?? own.className).slice(0, 40) : '' }); }
      }
    }
    return { W, sw: document.documentElement.scrollWidth, bodyOverflow: getComputedStyle(document.body).overflowX, scrolled, n: out.length, out: out.slice(0, 60) };
  });
  console.log(JSON.stringify(res, null, 0));
  await ctx.close();
})();

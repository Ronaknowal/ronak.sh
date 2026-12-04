// node leakcheck.cjs <out.json>: search the changed exercises' setup and answer phrases in every
// part of the rendered lesson outside the practice sections (body, figures, readouts, programme output
// shown on the page), and read the rendered practice solutions back.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const phrases = {
  1: ['0,1,6,8', '[1,6,8]', '[6,8]', '3.75', '= 74', '= 26'],
  7: ['[0,1,2,2]', '[2,0,1,1]'],
  12: ['x=5', '6.5', '2.5', '1.25', 'C1=4', 'lower bound 3'],
  15: ['{2,7}', '{0,3}', '−.7', '.56', '.58', '.44', '.51', '.55'],
  17: ['{1,5}', '10⁹', '1, 4, 6, 12', '{4,6}', '= 26', 'about 3.4', '16 versus 49'],
  18: ['9.2', '8.9', '12.5', '1.9', 'ID3', '0, 6 and 12'],
};
(async () => {
  const ctx = await chromium.launchPersistentContext(process.env.EDGE_PROFILE_32 || path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('http://localhost:7008/learn/topic/k-means-hierarchical-clustering', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.body.scrollHeight - 2; }); if (done) break; await page.waitForTimeout(20); }
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(500);
  const r = await page.evaluate((phrases) => {
    const root = document.querySelector('.km-lesson');
    const clone = root.cloneNode(true); clone.querySelectorAll('.lesson-exercise').forEach((e) => e.remove());
    document.body.appendChild(clone); const body = clone.innerText; clone.remove();
    const hits = {};
    for (const [n, list] of Object.entries(phrases)) hits[n] = list.filter((p) => body.includes(p)).map((p) => { const i = body.indexOf(p); return p + ' … ' + body.slice(Math.max(0, i - 70), i + 50).replace(/\s+/g, ' '); });
    const ex = [...root.querySelectorAll('.lesson-exercise')].map((s) => s.innerText);
    return { hits, solutions: Object.fromEntries([1, 7, 12, 15, 17, 18].map((n) => [n, ex[n - 1]])) };
  }, phrases);
  fs.writeFileSync(process.argv[2], JSON.stringify(r, null, 1));
  console.log(JSON.stringify(r.hits, null, 1));
  await ctx.close();
})();

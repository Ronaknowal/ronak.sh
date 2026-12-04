// Section index, the wide TH, practice text with disclosures open, leak phrases in the rendered body, and clean evidence screenshots.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const out = process.argv[2];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:5972/learn/topic/reproducible-notebooks-experiment-structure', { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const res = {};
    res.h2 = [...document.querySelectorAll('main h2')].map(h => h.id);
    res.indexLinks = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href') + ' ' + a.textContent.trim()).slice(0, 30);
    const th = [...document.querySelectorAll('main th')].find(t => t.textContent.includes('Failure to catch'));
    if (th) { const q = th.getBoundingClientRect(); const cs = getComputedStyle(th); res.th = { right: q.right, width: q.width, display: cs.display, clip: cs.clipPath, pos: cs.position, vis: cs.visibility }; }
    const main = document.querySelector('main');
    const practiceStart = [...main.querySelectorAll('h2')].find(h => h.textContent.includes('Practise'));
    const range = document.createRange(); range.setStartBefore(main.firstChild); range.setEndBefore(practiceStart);
    const body = range.toString();
    res.bodyLeaks = ['[12,18,27]', '16.0', '[11,19,27]', 'calibration', 'greenhouse', '[2,12,22]', '12.0', 'offset 8'].filter(p => body.includes(p));
    document.querySelectorAll('details').forEach(d => d.open = true);
    res.practice = practiceStart.closest('section').innerText.slice(0, 6000);
    res.badWords = (main.innerText.match(/.{0,30}\b(undefined|null|NaN|Infinity)\b.{0,30}/g) || []);
    res.docWidth = document.documentElement.scrollWidth;
    return res;
  });
  fs.writeFileSync(path.join(out, 'probe.json'), JSON.stringify(r, null, 1));
  console.log(JSON.stringify({ h2: r.h2, indexLinks: r.indexLinks, th: r.th, bodyLeaks: r.bodyLeaks, bad: r.badWords, doc: r.docWidth }, null, 1));
  console.log(r.practice);
  await page.close(); await ctx.close();
})();

// node pagetext.cjs <out-prefix> : rendered text (practice removed, and full with solutions open) plus scans
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const out = process.argv[2];
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile16'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('http://localhost:7172/learn/topic/multi-region-global-inference-infrastructure', { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const body = await page.evaluate(() => {
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('[data-lesson-ending="practice"]').forEach(e => e.remove());
    main.querySelectorAll('.katex-mathml').forEach(e => e.remove());
    document.body.appendChild(main); main.style.position = 'absolute'; main.style.left = '-99999px';
    const t = main.innerText; main.remove(); return t;
  });
  fs.writeFileSync(out + '-body.txt', body);
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true)));
  const full = await page.evaluate(() => { const m = document.querySelector('main').cloneNode(true); m.querySelectorAll('.katex-mathml, pre').forEach(e => e.remove()); document.body.appendChild(m); m.style.position = 'absolute'; m.style.left = '-99999px'; const t = m.innerText; m.remove(); return t; });
  fs.writeFileSync(out + '-full.txt', full);
  const scan = {};
  scan.words = (full.match(/\b(undefined|null|NaN|Infinity)\b/g) || []);
  scan.tex = (full.match(/\\[a-z]+|\b\w+_\{?\w|\^\{/g) || []).slice(0, 20);
  scan.process = (full.match(/\b(recorded|unrecorded|retained|canonical|historical|original|revised|supplied|fixture|witness|receipt|conserved|freeze|preserved|unchanged|accepted)\b/gi) || []);
  scan.runon = (full.match(/[a-z][0-9]|[0-9][a-z]{3,}|[a-z]\.[A-Z]/g) || []).slice(0, 40);
  scan.links = await page.evaluate(() => [...document.querySelectorAll('main a[href^="/learn"]')].map(a => a.getAttribute('href')));
  console.log(JSON.stringify(scan, null, 1));
  await ctx.close();
})();

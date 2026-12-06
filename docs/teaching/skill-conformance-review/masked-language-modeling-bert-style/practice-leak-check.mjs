// node practice-leak-check.mjs [url]
// 1) Every reachable MaskRateLab state (eligible 0..200, rate 0..100%) against the practice 1 and 5 answers.
// 2) With a URL: rendered page text outside the practice section against practice setup and answer phrases.
import { expectedCounts } from '../../../../src/learn/data/masked-language-models.js';

const fmt = (v, d = 6) => Number(v.toFixed(d)).toString().replace(/-/g, '−');
const answers = ['253.2', '202.56', '25.32', '590.8', '28.26', '0.6699', '0.4488', '1.53125', '0.65625'];
const hits = [];
for (let e = 0; e <= 200; e++) for (let r = 0; r <= 100; r++) {
  const n = expectedCounts(e, r / 100);
  const printed = [n.selected, n.mask, n.random, n.keep, n.unselected, n.emptyProbability].map((v) => fmt(v));
  for (const a of answers) if (printed.includes(a)) hits.push(`eligible ${e}, rate ${r}%: ${a}`);
}
console.log('MaskRateLab states checked: 201 × 101; hits:', hits.length ? hits : 'none');

const url = process.argv[2];
if (url) {
  const { createRequire } = await import('module');
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'load' });
  for (let i = 0; i < 200; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(1000);
  const body = await page.evaluate(() => {
    const clone = document.querySelector('main').cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending="practice"]').forEach((e) => e.remove());
    const labels = [...clone.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
    return clone.textContent + ' ' + labels;
  });
  const phrases = ['844', '896', '253.2', '202.56', '25.32', '590.8', '28.26', '112 positions', 'le … grand', 'la … grande', 'grande', '0.49', '0.21', '0.09', '0.42', '−2.408', '0.6699', '0.4488', '1.53125', '0.65625', '0.875', '0.125', 'ids.copy', 'in place', '2, 2, 2', 'lumps'];
  const found = phrases.filter((p) => body.includes(p));
  console.log('Body/caption/label hits:', found.length ? found : 'none');
  await browser.close();
}

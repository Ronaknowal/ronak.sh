// node practice-leak-check.cjs <base-url>
// Checks that the answers and setup phrases of practice 3, 4 and 5 appear nowhere on the page outside the
// practice section: in prose, captions, drawing labels, programme output, or any reachable lab state
// (every measure button, every slice side with the cutoff at 0, 3.5, 7, 10.5 and 14, and the acceptance
// lab's threshold and wrong-answer cost on a 5 x 5 grid).
// Needs PLAYWRIGHT_PACKAGE pointing at a playwright install; uses the msedge channel.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const base = process.argv[2] || 'http://localhost:7038';
const PATTERNS = [
  // practice 4: the flavanoid >= 2 slice and its counts
  /flavanoid[^.]{0,40}(at least 2|≥ ?2|>= ?2)/i,
  /three\[valid, ?2\]/,
  /\b19\b[^.]{0,60}flavanoid/i,
  // practice 3: a threshold tuned on the test set
  /test F1/i, /50 (candidate )?(decision )?thresholds/i, /spam/i,
  // practice 5: its counts and its answer
  /60 of 80/, /40 and makes 2/, /\b100\b[^.]{0,30}\b100\b/,
];
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/learn/topic/end-to-end-supervised-learning-error-analysis`, { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { await page.evaluate(() => window.scrollBy(0, innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(800);
  const texts = [];
  const grab = async (what) => texts.push([what, await page.evaluate(() => {
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('[data-lesson-ending="practice"]').forEach((n) => n.remove());
    const labels = [...main.querySelectorAll('svg')].map((s) => s.getAttribute('aria-label') || '').join('\n');
    return main.textContent + '\n' + labels;
  })]);
  await grab('default');
  const set = (h, v) => h.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  for (const lab of await page.$$('section[data-investigation]')) {
    const id = await lab.getAttribute('data-investigation');
    const buttons = await lab.$$('.ete-choice button');
    const ranges = await lab.$$('input[type=range]');
    for (const b of buttons.length ? buttons : [null]) {
      if (b) await b.click();
      if (ranges.length === 1) for (const v of ['0', '3.5', '7', '10.5', '14']) { await set(ranges[0], v); await grab(`${id} ${v}`); }
      else if (ranges.length === 2) for (const t of ['0.5', '0.63', '0.76', '0.88', '1.01']) for (const c of ['0', '5', '10', '15', '20']) { await set(ranges[0], t); await set(ranges[1], c); await grab(`${id} ${t}/${c}`); }
      else await grab(`${id} ${b ? await b.textContent() : ''}`);
    }
  }
  const hits = [];
  for (const [what, text] of texts) for (const re of PATTERNS) { const m = text.match(re); if (m) hits.push(`${what}: ${re} -> "${m[0]}"`); }
  console.log(JSON.stringify({ states: texts.length, hits: [...new Set(hits)] }, null, 1));
  await browser.close();
})();

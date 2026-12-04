// Practice-leak check for the TensorFlow & Keras lesson.
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node practice-leak-check.cjs <port>
// Collects all rendered learner text outside the practice section (prose, captions, SVG text,
// aria labels, code blocks and the downloads list) and the text of every reachable state of both
// investigations (tape: every w step x both branch modes; metric: every value of each control,
// plus a grid of counts and losses), then searches it for each practice answer and setup phrase.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || '7041';

const needles = {
  A: ['1.728', '4.32', '2.88', '−1.2', 'w² · w', 'frozen factor', 'stop_gradient(w)'],
  B: ['15.75', '1.969', '1.96875', '3.583', '0.25', '4, 1 and 3', '1.5, 9'],
  C: ['2x₁ − x₂ + 1', '[−1, 3, 2, 0]', '[−1, 0.5]', '[0.1, −0.05]', '−0.05'],
  D: ['1.3149', '1.5888', '0.5673', '0.0149', '1.7127', '0.5888', '0.9756', '1.5165', '1.4862', '1.5299', 'momentum=0.9', 'eleventh'],
};

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`http://localhost:${port}/learn/topic/tensorflow-keras`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) {
    const done = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; });
    await page.waitForTimeout(25);
    if (done && i > 10) break;
  }
  await page.waitForTimeout(1500);
  const body = await page.evaluate(() => {
    const main = document.querySelector('main');
    const clone = main.cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending="practice"]').forEach(e => e.remove());
    const aria = [...clone.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('\n');
    const svg = [...clone.querySelectorAll('svg text')].map(e => e.textContent).join(' ');
    return [clone.textContent, aria, svg].join('\n');
  });
  const states = [];
  const grab = async id => states.push(await page.$eval(`section[data-investigation="${id}"]`, r => r.textContent + '\n' + [...r.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('\n')));
  const setVal = async (h, v) => h.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
  const tape = 'section[data-investigation="tensorflow-tape"]';
  for (const mode of ['Connected', 'Detached']) {
    await page.click(`${tape} button:has-text("${mode}")`);
    for (let v = 0.5; v <= 4.0001; v += 0.5) { await setVal((await page.$$(`${tape} input[type=range]`))[0], v.toFixed(1)); await page.waitForTimeout(30); await grab('tensorflow-tape'); }
  }
  const metric = 'section[data-investigation="tensorflow-metric"]';
  const ranges = () => page.$$(`${metric} input[type=range]`);
  const specs = [[1, 6, 1], [0, 10, 0.5], [1, 6, 1], [0, 10, 0.5]];
  for (let k = 0; k < 4; k++) {
    for (let v = specs[k][0]; v <= specs[k][1] + 1e-9; v += specs[k][2]) { await setVal((await ranges())[k], Number(v.toFixed(2))); await page.waitForTimeout(20); await grab('tensorflow-metric'); }
  }
  for (const ca of [1, 3, 4, 6]) for (const cb of [1, 3, 5]) for (const ma of [0, 1.5, 9, 10]) for (const mb of [0, 0.5, 9]) {
    const r = await ranges(); await setVal(r[0], ca); await setVal(r[2], cb); await setVal(r[1], ma); await setVal(r[3], mb);
    await page.waitForTimeout(20); await grab('tensorflow-metric');
  }
  const report = {};
  for (const [task, list] of Object.entries(needles)) {
    report[task] = list.map(n => ({ needle: n, body: body.split(n).length - 1, labStates: states.filter(s => s.includes(n)).length }))
      .filter(r => r.body || r.labStates);
  }
  console.log(JSON.stringify({ labStates: states.length, hits: report }, null, 1));
  for (const [task, hits] of Object.entries(report)) for (const h of hits) {
    const i = body.indexOf(h.needle);
    if (i >= 0) console.log(task, JSON.stringify(h.needle), 'body context:', JSON.stringify(body.slice(Math.max(0, i - 60), i + 60)));
  }
  await browser.close();
})();

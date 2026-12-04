// Practice leak check for the feature-selection lesson.
// node practice-leak-check.cjs <port> [width]
// Collects the rendered page text outside the practice section, plus the text of
// every lab state reachable by choosing each option of each select and each end
// of each slider, and searches it for the answers and setup phrases of the
// rewritten practice tasks 1, 2, 3, 4 and 6. Needs PLAYWRIGHT_PACKAGE.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, width = '1280'] = process.argv.slice(2);
const NEEDLES = [
  // 1: three-valued colour test
  '0.714286', '0.285714', '5/7', '2/7', 'colour test', 'medium reading', 'fourteen samples',
  // 2: three-input parity
  'parity', 'A ⊕ B ⊕ C', 'three-input', 'I((A, B, C)', 'third addition',
  // 3: probe pair
  'temperature probe', '(0, 0), (2, 2)', '(4, 4)', '(1, 2, 0)', '1, 2, 0',
  // 4: 2a + b + ab at (2, 1)
  '2a+b+ab', '2a + b', 'f(2, 1)', 'f(2, 0) = 4', '0, 4, 1, 7',
  // 6: proline decrease as rows
  '7.2 rows', '7.2', 'a little over seven',
];
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: Number(width), height: 1000 } });
  await page.goto(`http://localhost:${port}/learn/topic/feature-selection-importance-shap-permutation-mutual-info`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (done && i > 10) break; }
  await page.waitForTimeout(800);
  const texts = [];
  texts.push({ where: 'body outside practice', text: await page.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    const clone = main.cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending="practice"]').forEach(n => n.remove());
    return clone.innerText + '\n' + [...clone.querySelectorAll('svg')].map(s => (s.getAttribute('aria-label') || '') + ' ' + s.textContent).join('\n');
  }) });
  const labs = await page.$$('section.flow-lab');
  for (let index = 0; index < labs.length; index++) {
    const lab = (await page.$$('section.flow-lab'))[index];
    const name = await lab.evaluate(n => n.getAttribute('aria-label'));
    const record = async label => texts.push({ where: `${name} · ${label}`, text: await lab.evaluate(n => n.innerText + '\n' + [...n.querySelectorAll('svg')].map(s => (s.getAttribute('aria-label') || '') + ' ' + s.textContent).join('\n')) });
    const selects = await lab.$$('select');
    for (const select of selects) {
      const values = await select.evaluate(s => [...s.options].map(o => o.value));
      const start = await select.inputValue();
      for (const value of values) { await select.selectOption(value); await page.waitForTimeout(40); await record(`select=${value}`); }
      await select.selectOption(start);
    }
    for (const slider of await lab.$$('input[type=range]')) {
      const [min, max] = await slider.evaluate(s => [s.min, s.max]);
      for (const value of [min, max]) { await slider.evaluate((s, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(s, v); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }, value); await page.waitForTimeout(40); await record(`range=${value}`); }
    }
  }
  const hits = [];
  for (const { where, text } of texts) for (const needle of NEEDLES) if (text.includes(needle)) hits.push(`${needle}  @  ${where}`);
  console.log(JSON.stringify({ states: texts.length, hits: [...new Set(hits)] }, null, 1));
  await browser.close();
})();

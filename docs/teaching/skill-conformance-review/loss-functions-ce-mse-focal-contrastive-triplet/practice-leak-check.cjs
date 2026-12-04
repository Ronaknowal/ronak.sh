// node practice-leak-check.cjs <base-url> : searches the rendered lesson body (everything outside the
// practice section), every figure and every reachable lab state for the setups and answers of the
// practice tasks. Lab sweep: every slider step of every lab, crossed with every button choice.
// Needs PLAYWRIGHT_PACKAGE pointing at a Playwright install (Edge channel).
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const base = process.argv[2] || 'http://localhost:7060';
const tokens = {
  'margin practice': ['−2.4', '3.6, 1.5', '(3.6', '15.21', '−4.71', '6.21', '3.9 <', '= 3.9'],
  'candidates practice': ['.5, .6, .1', '1.1709', '1.0059', '2.1270', '.3101', '.3657', '.1192', '1.003'],
  'gamma-0 practice': ['focal_gamma_0', '1.8 × 10', '6.0 × 10', '7.5 × 10'],
  'diagnose practice': ['1.7918', 'log 6', 'N = 6', '(1, 2)'],
  'softmax practice': ['(0, 1, 3)', '2.1698', '.8438', '23.804'],
  'units practice': ['3600'],
  'cost practice': ['.8/(.8+.8)', '1/(1+4)'],
  'crowd practice': ['25.65', '1.282', '.0641', '.0817'],
};
const find = (text, where, hits) => { for (const [task, list] of Object.entries(tokens)) for (const t of list) if (text.includes(t)) hits.push(`${task}: "${t}" in ${where}`); };
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/learn/topic/loss-functions-ce-mse-focal-contrastive-triplet`, { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done && i > 20) break; }
  await page.waitForTimeout(1200);
  const hits = [];
  const body = await page.evaluate(() => {
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('[data-lesson-ending="practice"]').forEach(n => n.remove());
    const labels = [...main.querySelectorAll('[aria-label]')].map(n => n.getAttribute('aria-label')).join('\n');
    const svgText = [...main.querySelectorAll('svg text')].map(n => n.textContent).join('\n');
    return main.innerText + '\n' + labels + '\n' + svgText;
  });
  find(body, 'body/figures', hits);
  const labs = await page.$$eval('section.flow-lab', ls => ls.map(l => l.id));
  let states = 0;
  for (const id of labs) {
    const lab = `section.flow-lab#${id}`;
    const choices = await page.$$eval(`${lab} .flow-choice`, groups => groups.map(g => g.querySelectorAll('button').length));
    const combos = choices.reduce((acc, n) => acc.flatMap(c => Array.from({ length: n }, (_, k) => [...c, k])), [[]]);
    const sliders = await page.$$eval(`${lab} input[type=range]`, rs => rs.map(r => ({ min: +r.min, max: +r.max, step: +r.step || 1 })));
    for (const combo of combos) {
      for (let g = 0; g < combo.length; g++) await page.locator(`${lab} .flow-choice`).nth(g).locator('button').nth(combo[g]).click();
      for (let s = 0; s < sliders.length; s++) {
        const { min, max, step } = sliders[s];
        const n = Math.round((max - min) / step);
        const others = sliders.length > 1 ? [0, 0.5, 1] : [null];
        for (const other of others) {
          if (other !== null) for (let t = 0; t < sliders.length; t++) if (t !== s) {
            const o = sliders[t]; const v = o.min + Math.round(other * (o.max - o.min) / o.step) * o.step;
            await page.locator(`${lab} input[type=range]`).nth(t).evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
          }
          const texts = await page.locator(`${lab} input[type=range]`).nth(s).evaluate(async (e, { min, step, n, lab }) => {
            const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const out = [];
            for (let k = 0; k <= n; k++) { set.call(e, String(+(min + k * step).toFixed(6))); e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 0)); const root = document.querySelector(lab); out.push(root.innerText + '\n' + [...root.querySelectorAll('[aria-label]')].map(x => x.getAttribute('aria-label')).join('\n') + '\n' + [...root.querySelectorAll('svg text')].map(x => x.textContent).join(' ')); }
            return out;
          }, { min, step, n, lab });
          states += texts.length;
          texts.forEach((t, k) => find(t, `${id} choices ${combo.join('/')} slider ${s} step ${k}`, hits));
        }
      }
    }
    const buttons = await page.$$eval(`${lab} .flow-controls > button`, bs => bs.length);
    for (let b = 0; b < buttons; b++) { await page.locator(`${lab} .flow-controls > button`).nth(b).click(); states++; find(await page.locator(lab).innerText(), `${id} button ${b}`, hits); }
  }
  console.log(JSON.stringify({ base, labs, states, hits: [...new Set(hits)] }, null, 1));
  await browser.close();
})();

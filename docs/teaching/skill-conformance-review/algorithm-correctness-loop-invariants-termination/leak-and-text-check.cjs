// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node leak-and-text-check.cjs <base-url> <out.json>
// Renders the lesson, steps every lab to both ends for every select option, and checks:
// - closing-practice answers and setup phrases do not appear outside the practice ending;
// - no raw TeX/sub/superscript markers and no undefined/null/NaN/Infinity in learner text or any lab state.
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base = 'http://localhost:5985', out = 'leak-and-text-check.json'] = process.argv.slice(2);
const PHRASES = [
  /isqrt|integer square root/i, /low²|\(low\+1\)²|high²/, /n\s*=\s*15\b/, /\bn=15\b/,
  /best\s*=\s*0/, /best is an element/i, /wholly negative/i,
  /\bbreak\b/, /\bcontinue\b(?! to)/
];
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  await page.goto(base + '/learn/topic/algorithm-correctness-loop-invariants-termination', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const states = [];
  const grab = async label => states.push({ label, text: await page.evaluate(() => [...document.querySelectorAll('main [data-investigation]')].map(lab => lab.innerText + ' ' + [...lab.querySelectorAll('svg')].map(svg => svg.getAttribute('aria-label') + ' ' + svg.textContent).join(' ')).join('\n')) });
  await grab('open');
  const labs = await page.$$('main [data-investigation]');
  for (let li = 0; li < labs.length; li++) {
    const lab = labs[li];
    const selects = await lab.$$('select');
    const options = [];
    for (const select of selects) options.push(await select.evaluate(el => [...el.options].map(o => o.value)));
    let combos = [[]];
    for (const list of options) combos = combos.flatMap(combo => list.map(value => [...combo, value]));
    for (const combo of combos) {
      for (let k = 0; k < selects.length; k++) await selects[k].selectOption(combo[k]);
      const next = await lab.$('button:has-text("Next step")');
      for (let s = 0; next && s < 40 && !(await next.isDisabled()); s++) { await next.click(); await grab(`lab ${li} ${combo.join(',')} step ${s + 1}`); }
      await grab(`lab ${li} ${combo.join(',')} end`);
      const reset = await lab.$('button:has-text("Reset")');
      if (reset) await reset.click();
    }
  }
  const body = await page.evaluate(() => {
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('[data-lesson-ending="practice"], details, [data-dsa-practice], .dsa-practice, pre, code').forEach(el => el.remove());
    return main.innerText + ' ' + [...main.querySelectorAll('svg')].map(svg => svg.getAttribute('aria-label') + ' ' + svg.textContent).join(' ');
  });
  const learner = await page.evaluate(() => document.querySelector('main').innerText.replace(/```[\s\S]*?```/g, ''));
  const report = {
    statesChecked: states.length,
    leaksInBody: PHRASES.filter(re => re.test(body)).map(String),
    leaksInLabStates: PHRASES.filter(re => states.some(s => re.test(s.text))).map(String),
    rawNotationInBody: (body.match(/\\[a-z]+|\$[^$\s]|[A-Za-z]_[A-Za-z0-9{]|\^\{|\^[0-9]/g) || []).slice(0, 10),
    badWordsInLabStates: states.filter(s => /\b(undefined|null|NaN|Infinity)\b/.test(s.text)).map(s => s.label),
    badWordsInPage: ['undefined', 'null', 'NaN', 'Infinity'].filter(word => new RegExp(`\\b${word}\\b`).test(learner))
  };
  fs.writeFileSync(out, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})();

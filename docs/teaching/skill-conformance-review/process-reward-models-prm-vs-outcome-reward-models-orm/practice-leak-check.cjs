// Practice leak check for the PRM/ORM lesson.
// node practice-leak-check.cjs <port> : loads the built lesson with a 32 px profile-free browser,
// operates every lab control across a grid of values, and searches all visible text outside the
// practice section (body, captions, drawing labels, readouts, tables) plus the shown programs and
// lab data for each practice's distinctive setup and answer strings.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || '7140';
const repo = path.resolve(__dirname, '../../../..');
const needles = {
  1: ['√x = x − 2', 'x² − 5x + 4', '−(x − 2)'],
  3: ['SEP d SEP', 'boundary 7', '0–7', 'positions 1, 4 and 6'],
  4: ['.125', '2.079', '0.9808', '.980829', '1.530', '0.875', '.4375', '0.4375', '.3125', 'ln 8'],
  5: ['(.12,.28', '0.88', '.510826', '0.5108'],
  6: ['(.7,.7)', '.4096', '0.4096', '0.512'],
  7: ['7/20', '.011375', '0.011375', '0.0114'],
  8: ['30/53', '.566038', '0.566'],
  11: ['.598', '0.598', '.0654', '.0956', '.0368', '.07068', '.02112', 'pC'],
  12: ['.3072', '.2048', '.0952', '.184464', '(.3,.5,.8,.4,0)', '0.1845'],
};
const texts = [];
(async () => {
  const ctx = await chromium.launch({ channel: 'msedge' });
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://localhost:${port}/learn/topic/process-reward-models-prm-vs-outcome-reward-models-orm`, { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { await page.evaluate(() => window.scrollBy(0, innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(1500);
  const grab = (label) => page.evaluate((label) => {
    const out = [];
    document.querySelectorAll('main figure, main p, main li, main td, main th, main dd, main dt, main caption, main text, main output, main .prm-output').forEach((el) => {
      if (el.closest('.prm-practice')) return;
      out.push(el.textContent);
    });
    return label + '\n' + out.join('\n');
  }, label);
  texts.push(await grab('default'));
  // Operate every slider at a grid of positions and every select option, figure by figure.
  const figures = await page.$$('figure.prm-figure');
  for (const figure of figures) {
    const sliders = await figure.$$('input[type=range]');
    const selects = await figure.$$('select');
    const toggles = await figure.$$('input[type=checkbox]');
    const setRange = (el, fraction) => el.evaluate((input, fraction) => {
      const min = Number(input.min), max = Number(input.max), step = Number(input.step) || 1;
      const value = Math.round((min + fraction * (max - min)) / step) * step;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, String(value));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, fraction);
    const optionLists = [];
    for (const select of selects) optionLists.push(await select.evaluate((s) => [...s.options].map((o) => o.value)));
    const fractions = [0, 0.25, 0.5, 0.75, 1];
    const combos = Math.max(1, ...optionLists.map((o) => o.length));
    for (let c = 0; c < combos; c++) {
      for (let s = 0; s < selects.length; s++) {
        const options = optionLists[s];
        await selects[s].evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }, options[c % options.length]);
      }
      for (const toggleState of [false, true]) {
        for (const t of toggles) { const checked = await t.isChecked(); if (checked !== toggleState) await t.click(); }
        for (const a of fractions) {
          for (const b of sliders.length > 1 ? fractions : [0]) {
            if (sliders[0]) await setRange(sliders[0], a);
            if (sliders[1]) await setRange(sliders[1], b);
            if (sliders[2]) await setRange(sliders[2], (a + b) / 2);
            await page.waitForTimeout(15);
            texts.push(await figure.evaluate((f) => f.textContent));
          }
        }
      }
    }
  }
  await ctx.close();
  const files = fs.readdirSync(path.join(repo, 'public/learn-code/process-reward-models')).filter((f) => f.endsWith('.py') || f.endsWith('.md'));
  const programs = files.map((f) => fs.readFileSync(path.join(repo, 'public/learn-code/process-reward-models', f), 'utf8')).join('\n');
  const data = fs.readFileSync(path.join(repo, 'public/learn-data/process-reward-models/observations.json'), 'utf8');
  const page_text = texts.join('\n');
  let hits = 0;
  for (const [practice, list] of Object.entries(needles)) {
    for (const needle of list) {
      const where = [page_text.includes(needle) && 'page', programs.includes(needle) && 'programs', data.includes(needle) && 'lab data'].filter(Boolean);
      if (where.length) { hits++; console.log(`practice ${practice}: "${needle}" found in ${where.join(', ')}`); }
    }
  }
  console.log(`states captured ${texts.length}; leak hits ${hits}`);
})();

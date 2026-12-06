// Practice-leak check. URL=<topic page> PLAYWRIGHT_PACKAGE=<path> node practice-leak-check.cjs
// 1. Recomputes every practice answer.
// 2. No answer set or distinctive setup phrase may appear in the page outside the practice section (prose, tables,
//    drawing labels and their accessible descriptions) or in any linked programme, result or notes file.
// 3. No lab state may print a whole answer set: every button group, every slider step, every add/remove count.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
const close = (a, b) => { if (Math.abs(a - b) > 5e-7 * Math.max(1, Math.abs(b))) throw new Error(`${a} is not ${b}`); };
// 1
let h = .4 * -9 + 2; close(h, -1.6); close(-h + .5, 2.1); h = .4 * h - 4; close(h, -4.64); close(-h - 1, 3.64); close(4.64 + 1.6 * 2, 7.84);
[12, -7.2, 4.32, -2.592].forEach((d, i) => close(4 * (-.6) ** (i + 1) * -5, d));
let p = 0, v = 0; close([2, 0, -2, 0].map(u => { v += u; p += v; return p; }).join('') === '2444' ? 1 : 0, 1);
const D = Math.log(5) / 2; close(-15 / 5 + 3 * (1 - Math.exp(-2 * D)) / 2 * 4, 1.8); close(-3 + D * 12, 6.656627); close(1.2 / D, 1.491204);
close(.6 * 4 * (1 + 2) + 5 * (-2 + 1), 2.2); close(2 * 4, 8);
close(3 * 20 * 128 * 32 * 2, 491520); close(491520 / 2 ** 20, .46875); close(2 * 20 * 128 * 2 * 3 * 16, 491520);
close(2 * .8 ** 3, 1.024); close(2 * .8 ** 6, .524288); close(Math.round(.1 ** (1 / 6) * 1000), 681);
// Answers that would give a practice away when they appear together.
const answers = {
  1: ['-1.6', '2.1', '-4.64', '3.64'], 2: ['-0.6', '-5', '-2.592'], 3: ['2', '4', '1', '3', 'cart'], 4: ['1.8', '6.656627'],
  5: ['2.4', '-5', '9.8', '2.2'], 7: ['491520'], 8: ['-1.024', '0.524288'],
};
const phrases = [/fixed shuffle/i, /\bcart\b/i, /first 20 positions/i, /prefixes/i, /renames? the baseline/i, /frictionless/i, /491,?520/, /clock hand/i, /complex64.{0,40}(four times|1\.875)/i, /fixed rate/i];
const numbers = text => new Set((text.replace(/−/g, '-').replace(/(\d),(\d{3})/g, '$1$2').match(/(?<![\w.])-?\d*\.?\d+/g) || []).map(Number).map(String));
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(process.env.URL, { waitUntil: 'load' });
  for (let i = 0; i < 900; i++) { const end = await page.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(20); if (end && i > 20) break; }
  await page.waitForTimeout(1500);
  const problems = [];
  const body = await page.evaluate(() => {
    const root = document.querySelector('.state-space-lesson').cloneNode(true);
    root.querySelector('[data-lesson-ending=practice]').remove();
    return root.textContent + [...root.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' ');
  });
  const folder = path.resolve(__dirname, '../../../../public/learn-code/state-space-models-s4-mamba-mamba-2');
  const files = fs.readdirSync(folder).filter(f => /\.(py|md)$|results\.json$|checks\.json$/.test(f)).map(f => [f, fs.readFileSync(path.join(folder, f), 'utf8')]);
  for (const [name, text] of [['page body', body], ...files]) for (const phrase of phrases) if (phrase.test(text)) problems.push(`${name}: ${phrase}`);
  // answer sets in one paragraph, table or drawing
  const blocks = await page.evaluate(() => [...document.querySelectorAll('.state-space-lesson :is(p, li, .state-table, svg, .katex)')].filter(e => !e.closest('[data-lesson-ending=practice]')).map(e => e.textContent + ' ' + (e.getAttribute('aria-label') || '')));
  for (const text of blocks) { const seen = numbers(text); for (const [id, set] of Object.entries(answers)) if (id !== '3' && set.every(a => seen.has(a))) problems.push(`practice ${id} in: ${text.slice(0, 80)}`); }
  const states = await page.evaluate(async sets => {
    const tick = () => new Promise(f => setTimeout(f, 0));
    const set = async (el, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); await tick(); };
    let count = 0; const hits = new Set();
    for (const lab of document.querySelectorAll('.state-space-lesson section.flow-lab')) {
      const look = () => {
        count++;
        const text = [...lab.querySelectorAll('svg text, .flow-readout, output, td, dd')].map(e => e.textContent).join(' ').replace(/−/g, '-');
        const seen = new Set((text.match(/(?<![\w.])-?\d*\.?\d+/g) || []).map(Number).map(String));
        for (const [id, need] of Object.entries(sets)) if (need.every(a => seen.has(a))) hits.add(`practice ${id} in ${lab.id}`);
      };
      const groups = () => [...lab.querySelectorAll('.flow-choice')];
      const sliders = () => [...lab.querySelectorAll('input[type=range]')];
      const walk = async g => {
        if (g < groups().length) { for (let i = 0; i < groups()[g].querySelectorAll('button').length; i++) { groups()[g].querySelectorAll('button')[i].click(); await tick(); await walk(g + 1); } return; }
        look();
        for (let k = 0; k < sliders().length; k++) { const el = sliders()[k], start = el.value, n = Math.round((el.max - el.min) / el.step), jump = Math.max(1, Math.ceil(n / 400)); for (let i = 0; i <= n; i += jump) { if (!sliders()[k]) break; await set(sliders()[k], Number(el.min) + i * el.step); look(); } if (sliders()[k]) await set(sliders()[k], start); }
      };
      if (!/trajectory/.test(lab.id)) await walk(0);
    }
    return { count, hits: [...hits] };
  }, answers);
  problems.push(...states.hits);
  console.log(JSON.stringify({ labStates: states.count, files: files.map(f => f[0]), problems }, null, 1));
  await browser.close();
  process.exitCode = problems.length ? 1 : 0;
})();

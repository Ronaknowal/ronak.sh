// Practice-leak check for weight-initialization-xavier-kaiming-p.
// node leak-check.cjs <port> [profileDir]   (PLAYWRIGHT_PACKAGE points at a playwright install; Edge channel)
// Collects the rendered page text outside the practice section, then drives every lab through
// every combination of its choice buttons and every slider step (and the symmetry lab's 30
// gradient steps), collecting readouts and drawing labels. Each practice answer and setup token
// is searched in that text; any hit is printed with where it was found.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || '7063';
const profile = process.argv[3];

const num = s => new RegExp(`(^|[^0-9.])${s.replace(/[.+]/g, m => '\\' + m).replace(/-/g, '[-−]')}(?![0-9])`);
const tokens = {
  'practice 1': ['0.03960', '0.0396', '0.1990', '0.199', '0.3447', '0.5556', '1.444', '0.01111', '0.01523', '50.5'].map(num).concat([/5\/9/, /13\/9/, /50 inputs/, /130 outputs/, /slope 0\.1\b/]),
  'practice 3': ['1.288', '0.584', '0.00461', '0.004615', '12.56', '0.352', '0.936'].map(num),
  'practice 4': ['-0.95', '-0.7125', '0.4275', '-1.9'].map(num).concat([/sigmoid/i]),
  'practice 5': ['0.0005', '384', '0.006'].map(num).concat([/m = 12\b/, /=\s*12\b/]),
};

(async () => {
  const ctx = profile
    ? await chromium.launchPersistentContext(profile, { channel: 'msedge' })
    : await chromium.launch({ channel: 'msedge' }).then(b => b.newContext());
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://localhost:${port}/learn/topic/weight-initialization-xavier-kaiming-p`, { waitUntil: 'load' });
  for (let i = 0; i < 200; i++) { const done = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(20); if (done && i > 5) break; }
  await page.waitForTimeout(800);
  const body = await page.evaluate(() => {
    const main = document.querySelector('main');
    const clone = main.cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending="practice"]').forEach(node => node.remove());
    const svgText = [...clone.querySelectorAll('svg text')].map(t => t.textContent).join(' | ');
    return clone.innerText + '\n' + svgText;
  });
  const stateTexts = [];
  const labs = await page.$$('section.flow-lab');
  for (let li = 0; li < labs.length; li++) {
    const root = (await page.$$('section.flow-lab'))[li];
    await root.scrollIntoViewIfNeeded();
    const name = await root.getAttribute('aria-label');
    const collect = async tag => stateTexts.push({ lab: name, state: tag, text: await root.evaluate(r => r.innerText + ' | ' + [...r.querySelectorAll('svg text')].map(t => t.textContent).join(' | ')) });
    const groups = await root.$$eval('.flow-choice', gs => gs.map(g => g.querySelectorAll('button').length));
    const sliders = await root.$$eval('input[type=range]', rs => rs.map(r => ({ min: +r.min, max: +r.max, step: +r.step || 1 })));
    const combos = groups.reduce((acc, n) => acc.flatMap(c => Array.from({ length: n }, (_, k) => [...c, k])), [[]]);
    const setSlider = (k, v) => root.evaluate((r, [k, v]) => { const e = r.querySelectorAll('input[type=range]')[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [k, v]);
    for (const combo of combos) {
      for (let g = 0; g < combo.length; g++) await root.evaluate((r, [g, k]) => r.querySelectorAll('.flow-choice')[g].querySelectorAll('button')[k].click(), [g, combo[g]]);
      if (!sliders.length) {
        await collect(combo.join(','));
        const step = await root.$('button:not(.flow-choice button)');
        const label = step ? await step.textContent() : '';
        if (/gradient step/i.test(label)) for (let s = 0; s < 30; s++) { await step.click(); await collect(`${combo.join(',')} step ${s + 1}`); }
        continue;
      }
      // Every value of the first slider; the others at every value too when the grid stays small.
      const values = sliders.map(s => { const n = Math.round((s.max - s.min) / s.step); return Array.from({ length: n + 1 }, (_, i) => +(s.min + i * s.step).toFixed(6)); });
      const grid = values.reduce((acc, vs) => acc.flatMap(c => vs.map(v => [...c, v])), [[]]);
      for (const point of grid) { for (let k = 0; k < point.length; k++) await setSlider(k, point[k]); await collect(`${combo.join(',')} @ ${point.join(',')}`); }
    }
  }
  const report = { labs: labs.length, states: stateTexts.length, hits: [] };
  for (const [practice, list] of Object.entries(tokens)) for (const re of list) {
    const m = body.match(re); if (m) report.hits.push({ practice, token: String(re), where: 'body', context: body.slice(Math.max(0, m.index - 60), m.index + 60).replace(/\s+/g, ' ') });
    const state = stateTexts.find(s => re.test(s.text));
    if (state) { const t = state.text, i = t.search(re); report.hits.push({ practice, token: String(re), where: `${state.lab} [${state.state}]`, context: t.slice(Math.max(0, i - 60), i + 60).replace(/\s+/g, ' ') }); }
  }
  console.log(JSON.stringify(report, null, 1));
  if (process.env.LEAK_DUMP) require('fs').writeFileSync(process.env.LEAK_DUMP, JSON.stringify({ body, stateTexts }));
  await ctx.close();
})();

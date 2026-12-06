// Practice leak check for causal-language-modeling-next-token-prediction.
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node leakcheck.cjs <base-url> [profile-dir]
// Collects the body text outside the practice section plus the text of every lab
// state reachable by the lab controls (every slider step, every choice, checkbox
// subsets, buttons), then searches it for each practice's answer phrases.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base = 'http://localhost:7109', profile] = process.argv.slice(2);
const url = `${base}/learn/topic/causal-language-modeling-next-token-prediction`;

const answers = {
  'P1 pairs': ['stars', 'fade', 'dawn'],
  'P2 units': ['1/20', 'ln 100', '4.60517', 'ln 10', '2.302585', '2.995732', '3.321928', '27.713734', '4.321928'],
  'P3 rows': ['cumulative mean', 'full-sequence mean', 'Version F', 'version C'],
  'P4 labels': ['[BOS, a, EOS, -100, -100]', 'BOS,a,EOS,PAD,PAD'],
  'P5 denominator': ['4.0552', '14 nats', '1.4 nats', 'mean loss 3'],
  'P6 packing': ['p₁', 'q₁', 'r₁', '10 + 15 + 6', '31 allowed', '0,1,2,3, 0,1,2,3,4'],
  'P7 window': ['limit 3', 'limit three', '[1, 2, 3]', '[2, 3, 4]'],
};

(async () => {
  const ctx = profile
    ? await chromium.launchPersistentContext(profile, { channel: 'msedge' })
    : await chromium.launch({ channel: 'msedge' }).then(b => b.newContext());
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url, { waitUntil: 'load' });
  for (let i = 0; i < 200; i++) {
    const done = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; });
    await page.waitForTimeout(40);
    if (done && i > 10) break;
  }
  await page.waitForSelector('[data-clm-figure="study"]', { timeout: 30000 });
  const texts = new Set();
  const body = await page.evaluate(() => {
    const main = document.querySelector('.causal-language-flow');
    const clone = main.cloneNode(true);
    clone.querySelectorAll('.lesson-ending--practice').forEach(node => node.remove());
    const svgText = [...main.querySelectorAll('svg')].map(svg => [...svg.querySelectorAll('text')].map(t => t.textContent).join(' ')).join('\n');
    return clone.innerText + '\n' + svgText + '\n' + [...main.querySelectorAll('[aria-label]')].map(n => n.getAttribute('aria-label')).join('\n');
  });
  texts.add(body);
  const labText = () => page.evaluate(() => [...document.querySelectorAll('.causal-language-flow .flow-lab')].map(lab => lab.innerText).join('\n'));
  const labs = await page.$$('.causal-language-flow .flow-lab');
  for (const lab of labs) {
    const sliders = await lab.$$('input[type=range]');
    const radios = await lab.$$('input[type=radio], [role=radio], .flow-choice button');
    const checks = await lab.$$('input[type=checkbox]:not([disabled])');
    const numbers = await lab.$$('input[type=number]');
    // grid over choices x every step of each slider
    const choiceCount = Math.max(1, radios.length);
    for (let c = 0; c < choiceCount; c++) {
      if (radios[c]) await radios[c].click().catch(() => {});
      for (const slider of sliders) {
        const [min, max, step] = await slider.evaluate(s => [Number(s.min), Number(s.max), Number(s.step || 1)]);
        for (let v = min; v <= max + 1e-9; v += step) {
          await slider.evaluate((s, value) => {
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
            setter.call(s, String(value)); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));
          }, Number(v.toFixed(4)));
          texts.add(await labText());
        }
      }
      texts.add(await labText());
    }
    // every checkbox subset
    if (checks.length && checks.length <= 6) {
      for (let mask = 0; mask < 1 << checks.length; mask++) {
        for (let i = 0; i < checks.length; i++) {
          const want = Boolean(mask & (1 << i));
          if ((await checks[i].isChecked()) !== want) await checks[i].click();
        }
        texts.add(await labText());
      }
    }
    // number inputs: a few probes
    for (const input of numbers) {
      for (const value of ['-20', '0', '20', '2.0794']) { await input.fill(value); texts.add(await labText()); }
    }
    for (const button of await lab.$$('button')) { await button.click().catch(() => {}); texts.add(await labText()); }
  }
  const all = [...texts].join('\n');
  const hits = [];
  for (const [practice, phrases] of Object.entries(answers)) for (const phrase of phrases) if (all.includes(phrase)) hits.push(`${practice}: "${phrase}"`);
  console.log(JSON.stringify({ states: texts.size, hits }, null, 1));
  await ctx.close();
})();

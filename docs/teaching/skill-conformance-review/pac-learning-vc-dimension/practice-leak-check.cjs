// node practice-leak-check.cjs <port>
// Practice answers and distinctive setup phrases must not appear in the rendered body (outside the practice
// section), in figure text, in programme output shown on the page, or in any reachable lab state.
// Lab reach: the witness lab is driven through every select combination and the strip lab through its
// slider ends, the failure-probability lab through n = 0..24 and the four-input lab through three draw streams;
// their text is added to the searched body.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || '7033';
const needles = {
  'P3 answer 57 labellings': /\b57\b/,
  'P3 three-run patterns': /010101|100101|101001|101011|101101|110101/,
  'P3 pipe/sensor setup': /moisture|metres|15 − x/i,
  'P4 either-direction setup': /1\[x ≤ a\]|either direction.*VC dimension (is )?2|points 2, 5, 8/i,
  'P7 2^40 lookup family': /2⁴⁰|2\^40|1\.144093|0\.572046/,
  'P8 target [.15, .55]': /\[\.15, \.55\]|\[0\.15, 0\.55\]|valve|density 1\.6/i,
  'P8 answers': /\b0\.11\b|0\.110000|(?<![\d.])\.18\b/,
  'P8 fitted interval [.2, .45]': /\[\.2, \.45\]|\[0\.2, 0\.45\]/,
  'P9 spam/nearest neighbour table': /spam|nearest neighbour|152\/200|170\/200|168\/200/i,
  'P6 ceiling .23/.24': /\.23\b|\.24\b/,
  'P2 radius': /0\.06656/,
};
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`http://localhost:${port}/learn/topic/pac-learning-vc-dimension`, { waitUntil: 'load' });
  for (let i = 0; i < 300; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(20); if (d && i > 10) break; }
  await page.waitForTimeout(800);
  const body = await page.evaluate(() => {
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('[data-lesson-ending="practice"], .lesson-exercise, .pac-practice, svg').forEach(e => e.remove());
    const labels = [...document.querySelectorAll('main svg')].map(s => (s.getAttribute('aria-label') || '') + ' ' + [...s.querySelectorAll('text')].map(t => t.textContent).join(' ')).join('\n');
    document.body.appendChild(main); const t = main.innerText; main.remove();
    return t + '\n' + labels;
  });
  let reach = '';
  const witness = await page.$('[data-investigation="witness"]');
  const sels = await witness.$$('select');
  const opts = await Promise.all(sels.map(s => s.evaluate(e => [...e.options].map(o => o.value))));
  for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) {
    await sels[0].selectOption(a); await sels[1].selectOption(b); await sels[2].selectOption(c);
    reach += await witness.evaluate(e => '\n' + e.innerText + '\n' + (e.querySelector('svg').getAttribute('aria-label') || ''));
  }
  const strip = await page.$('[data-investigation="interval-strip"]');
  const range = await strip.$('input[type=range]');
  for (const v of ['0', '0.25', '0.5', '0.75', '1']) {
    await range.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    const add = (await strip.$$('button'))[0]; await add.click();
    reach += await strip.evaluate(e => '\n' + e.innerText + '\n' + (e.querySelector('svg').getAttribute('aria-label') || ''));
  }
  const setN = async (sel, v) => page.evaluate(([s, v]) => { const e = document.querySelector(s); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, v]);
  for (let n = 0; n <= 24; n++) {
    await setN('[data-investigation="failure-probability"] input[type=range]', String(n));
    reach += '\n' + await page.$eval('[data-investigation="failure-probability"]', e => e.innerText + '\n' + (e.querySelector('svg').getAttribute('aria-label') || ''));
  }
  const world = await page.$('[data-investigation="finite-world"]');
  for (let stream = 0; stream < 3; stream++) {
    for (let q = 0; q < 25; q++) {
      const [draw] = await world.$$('button'); if (await draw.isDisabled()) break; await draw.click();
      reach += '\n' + await world.evaluate(e => e.innerText + '\n' + (e.querySelector('svg').getAttribute('aria-label') || ''));
    }
    await (await world.$$('button'))[1].click();
  }
  const text = body + '\n' + reach;
  const hits = Object.entries(needles).filter(([, re]) => re.test(text)).map(([name, re]) => `${name}: "${text.match(re)[0]}"`);
  console.log(JSON.stringify({ searchedChars: text.length, witnessStates: opts[0].length * opts[1].length * opts[2].length, hits }, null, 1));
  await browser.close();
})();

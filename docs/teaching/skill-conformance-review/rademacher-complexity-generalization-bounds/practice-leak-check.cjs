// node practice-leak-check.cjs <port> <edge-profile-dir>
// Practice-leak check for the Rademacher lesson: every practice setup and answer token must be absent from
// the rendered body outside the practice section, from every drawing, and from every reachable lab state
// (each slider at 0, 1/4, 1/2, 3/4, 1 and every grid point of 0.05 steps, every toggle combination, every choice).
// Needs PLAYWRIGHT_PACKAGE pointing at a playwright install (channel msedge).
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, profile] = process.argv.slice(2);
const TOKENS = {
  'practice 1': ['1, 4 and 4', '7/12', '0.5833'],
  'practice 2': ['5/3', '1.6667', '4/3'],
  'practice 3': ['(0, 2)', '(0,2)', '2.4142', '√2+1', '2.4495', '√6', '3.4641'],
  'practice 4': ['150 observations', '0.1546', '0.182', 'twelve distinct'],
  'practice 5': ['−.05', '-.05', '0.515625', '0.4375', '.625', 'ρ = 0.8'],
  'practice 6': ['40 values', 'bandwidth', '0.201', '8000', 'δ/200', '2,000'],
  'practice 7': ['0.62', '0.71', '0.588'],
  'practice 8': ['0.21', '0.263', '0.526', '500 draws', 'π/2'],
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const find = (text) => {
  const hits = [];
  for (const [name, tokens] of Object.entries(TOKENS)) for (const t of tokens) {
    const re = new RegExp((/^[\d.−-]/.test(t) ? '(^|[^\\d.])' : '') + esc(t) + (/[\d]$/.test(t) ? '(?![\\d])' : ''), 'g');
    let m; while ((m = re.exec(text))) hits.push(`${name}: "${t}" in …${text.slice(Math.max(0, m.index - 40), m.index + t.length + 40).replace(/\s+/g, ' ')}…`);
  }
  return hits;
};
(async () => {
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://localhost:${port}/learn/topic/rademacher-complexity-generalization-bounds`, { waitUntil: 'load' });
  for (let i = 0; i < 500; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(15); if (d && i > 10) break; }
  await page.waitForTimeout(800);
  const body = await page.evaluate(() => {
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('[data-lesson-ending="practice"], script, style, .katex-mathml').forEach((e) => e.remove());
    const svgText = [...document.querySelectorAll('main svg.rad-svg')].map((s) => s.textContent + ' ' + (s.getAttribute('aria-label') || '')).join(' ');
    return main.textContent + ' ' + svgText;
  });
  const hits = new Set(find(body));
  const ids = await page.$$eval('main section[data-investigation]', (s) => s.map((x) => x.getAttribute('data-investigation')));
  let states = 0;
  for (const id of ids) {
    const sel = `main section[data-investigation="${id}"]`;
    const sliders = await page.$$eval(`${sel} input[type=range]`, (s) => s.map((x) => ({ min: +x.min, max: +x.max, step: +x.step })));
    const groups = await page.$$eval(`${sel} .rad-toggles`, (g) => g.map((x) => ({ n: x.querySelectorAll('button').length, choice: !x.querySelector('.is-positive,.is-negative') })));
    const sliderVals = sliders.map((s) => { const v = []; for (let x = s.min; x <= s.max + 1e-9; x += s.step) v.push(+x.toFixed(4)); return v; });
    const groupStates = groups.map((g) => (g.choice ? [...Array(g.n).keys()].map((i) => ({ choice: i })) : [...Array(2 ** g.n).keys()].map((mask) => ({ mask }))));
    let combos = [[]];
    for (const vals of sliderVals) combos = combos.flatMap((c) => vals.map((v) => [...c, { s: v }]));
    for (const st of groupStates) combos = combos.flatMap((c) => st.map((v) => [...c, v]));
    for (const combo of combos) {
      let si = 0, gi = 0;
      for (const part of combo) {
        if ('s' in part) { const k = si++; await page.evaluate(({ sel, k, v }) => { const el = document.querySelectorAll(`${sel} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, { sel, k, v: part.s }); continue; }
        const g = gi++;
        await page.evaluate(({ sel, g, part }) => { const btns = [...document.querySelectorAll(`${sel} .rad-toggles`)[g].querySelectorAll('button')]; if ('choice' in part) btns[part.choice].click(); else btns.forEach((b, i) => { const want = !((part.mask >> i) & 1); if ((b.getAttribute('aria-pressed') === 'true') !== want) b.click(); }); }, { sel, g, part });
      }
      await page.waitForTimeout(10);
      const text = await page.$eval(sel, (s) => s.textContent + ' ' + [...s.querySelectorAll('svg')].map((x) => x.getAttribute('aria-label') || '').join(' '));
      find(text).forEach((h) => hits.add(`[lab ${id} ${JSON.stringify(combo)}] ${h}`));
      states++;
    }
  }
  console.log(JSON.stringify({ labStates: states, hits: [...hits] }, null, 1));
  await ctx.close();
})();

// Leak check: practice answer values and setup phrases against the rendered body (outside practice),
// drawing labels, the programme files and saved outputs, and lab readouts and labels over a grid.
// Env: PLAYWRIGHT_PACKAGE, PROFILES (folder holding the p16 browser profile). Server on port 7170.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const CODE = path.resolve(__dirname, '../../../../../public/learn-code/disaggregation') + '/';
const answers = {
  1: ['1.573', '62.9', '0.98', '14.06', '1,258', '19.66', '372', '41%', '131,072', '12,000', '900 ms', '200 Gb/s', '10 Gb/s', '64 layers'],
  2: ['400 TFLOP', '1.6 TB/s', '250', '97.7', '163,840', '8-billion', '8 billion'],
  3: ['220 ms', '45 ms', '232', '270', '18 ms', '6,000', '40 requests', '12 ms'],
  4: ['0.19 s', '1.71', '50.4', '5.6 s', '86%', '84%', '29%', '21%', '24%', '28%', '5,000', '9 requests', '60 requests'],
  5: ['12 s', '3 s', '22 s', '11 s', '15 s', '2 s lease'],
  6: ['274.4', '2.97', '19,197', '11,586', '13.8', 'shared link', 'one link'],
  7: ['13.5%', '2–3', '2-3'],
};
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(process.env.PROFILES, 'p16'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('http://localhost:7170/learn/topic/disaggregated-prefill-decode', { waitUntil: 'load' });
  for (let i = 0; i < 200; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(2000);
  const body = await page.evaluate(() => { const root = document.querySelector('.dg-flow').cloneNode(true); root.querySelectorAll('[data-lesson-ending="practice"]').forEach(e => e.remove()); return root.innerText + '\n' + [...root.querySelectorAll('svg text')].map(t => t.textContent).join('\n'); });
  const outputs = fs.readdirSync(CODE).filter(f => /\.(txt|md|py|sh)$/.test(f)).map(f => fs.readFileSync(CODE + f, 'utf8')).join('\n');
  let labs = '';
  const setRange = (lab, idx, v) => page.evaluate(([lab, idx, v]) => { const el = document.querySelectorAll(`#${lab} input[type=range]`)[idx]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, idx, v]);
  const choose = (lab, label, text) => page.evaluate(([lab, label, text]) => { const g = [...document.querySelectorAll(`#${lab} [role=group]`)].find(x => x.getAttribute('aria-label') === label); [...g.querySelectorAll('button')].find(b => b.textContent.trim() === text).click(); }, [lab, label, text]);
  const grab = lab => page.evaluate(lab => { const el = document.getElementById(lab); return el.innerText + '\n' + [...el.querySelectorAll('svg text')].map(t => t.textContent).join('\n'); }, lab);
  let states = 0;
  for (let n = 500; n <= 32000; n += 500) for (const l of ['25', '100', '400', '1,600']) for (const b of ['BF16, 2 bytes', 'FP8, 1 byte']) {
    await setRange('pipeline-lab', 0, n); await choose('pipeline-lab', 'link, Gb/s', l); await choose('pipeline-lab', 'KV values', b); labs += await grab('pipeline-lab'); states += 1;
  }
  for (const rate of [4, 8, 12, 14, 16, 20, 24]) for (const pr of [500, 1500, 3000, 5000, 6500, 8000]) for (const sp of [1, 2, 3, 4, 5, 7]) for (const l of ['25', '100', '400', '1,600']) {
    await setRange('serving-lab', 0, rate); await setRange('serving-lab', 1, pr); await setRange('serving-lab', 2, sp); await choose('serving-lab', 'link, Gb/s', l);
    await page.waitForFunction(() => !document.querySelector('#serving-lab .dg-pending'), null, { timeout: 30000 }).catch(() => {});
    labs += await grab('serving-lab'); states += 1;
  }
  const hits = [];
  for (const [task, list] of Object.entries(answers)) for (const a of list) {
    const re = new RegExp('(^|[^0-9.,])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9])');
    for (const [where, text] of [['body', body], ['programmes', outputs], ['labs', labs]]) { const m = text.match(re); if (m) hits.push(`task ${task} "${a}" in ${where}: …${text.slice(Math.max(0, m.index - 50), m.index + 50).replace(/\n/g, ' ')}…`); }
  }
  fs.writeFileSync(path.join(__dirname, 'leak.json'), JSON.stringify({ labStates: states, hits }, null, 1));
  console.log(states + ' lab states; ' + hits.length + ' hits'); hits.forEach(h => console.log(h));
  await ctx.close();
})();

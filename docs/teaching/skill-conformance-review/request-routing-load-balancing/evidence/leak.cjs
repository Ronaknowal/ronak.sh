// Leak check: practice answer values and setup phrases against the rendered body (outside practice),
// drawing labels, saved programme output and every reachable lab readout on a grid.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const CODE = 'C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/request-routing/';
const answers = {
  1: ['1.92', '12.928', '9.2416', '1.583', '1.753', '7.86', '4.48', '20%', '8 s', '0.4 s'],
  2: ['9.0 s', '0.4 s', '10.0, 11.0', '12.0 s', '4.2 s', '3.2 s'],
  3: ['0.72', '0.373', '0.269', '0.100', '0.0072', '1.67', '3.57', '0.518', '0.139'],
  4: ['30 instances', '1/31', '3.2%', '61,440', '3,840', '480 KB', '16,384'],
  5: ['58%', '120 s', '25 s', '0 to 52', '81%', 'tenant ID'],
  6: ['1,500 tokens', '20,000', '60,000', '70%', '30%'],
  7: ['doc-', '12,000', '1.279', '1.361', '12.9%', '16.0%', '1.100', '2,200', '1,886', '1,714', '1.10'],
};
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'p16'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('http://localhost:7167/learn/topic/request-routing-load-balancing', { waitUntil: 'load' });
  for (let i = 0; i < 200; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(1500);
  const body = await page.evaluate(() => { const root = document.querySelector('.rr-flow').cloneNode(true); root.querySelectorAll('[data-lesson-ending="practice"]').forEach(e => e.remove()); return root.innerText + '\n' + [...root.querySelectorAll('svg text')].map(t => t.textContent).join('\n'); });
  const outputs = fs.readdirSync(CODE).filter(f => /\.(txt|md|py)$/.test(f)).map(f => fs.readFileSync(CODE + f, 'utf8')).join('\n');
  // lab readouts over a grid
  let labs = '';
  const setRange = (lab, idx, v) => page.evaluate(([lab, idx, v]) => { const el = document.querySelectorAll(`#${lab} input[type=range]`)[idx]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, idx, v]);
  const grab = lab => page.evaluate(lab => { const el = document.getElementById(lab); return el.innerText + '\n' + [...el.querySelectorAll('svg text')].map(t => t.textContent).join('\n'); }, lab);
  for (let n = 10; n <= 200; n += 10) for (const lam of [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]) { await setRange('choices-lab', 0, n); await setRange('choices-lab', 1, lam); labs += await grab('choices-lab'); }
  for (const v of ['1', '4', '16', '64']) for (const j of ['A–D', 'E joins']) { await page.evaluate(([v, j]) => { const b = [...document.querySelectorAll('#ring-lab button')]; b.find(x => x.textContent.trim() === v).click(); b.find(x => x.textContent.trim() === j).click(); }, [v, j]); labs += await grab('ring-lab'); }
  for (const hot of [0, 0.3, 0.6, 0.9]) for (const f of [100, 125, 150, 175, 200]) for (const rate of [1, 1.5, 2, 2.5, 3, 3.5]) {
    await setRange('affinity-lab', 0, hot); await setRange('affinity-lab', 1, f); await setRange('affinity-lab', 2, rate);
    for (const p of ['round_robin', 'least_requests', 'consistent_hash', 'bounded_hash', 'cost_aware']) { await page.evaluate(v => { const el = document.querySelector('#affinity-lab select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('change', { bubbles: true })); }, p); labs += await grab('affinity-lab'); }
  }
  const hits = [];
  for (const [task, list] of Object.entries(answers)) for (const a of list) {
    const re = new RegExp('(^|[^0-9.])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9])');
    for (const [where, text] of [['body', body], ['programmes', outputs], ['labs', labs]]) { const m = text.match(re); if (m) hits.push(`task ${task} "${a}" in ${where}: …${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\n/g, ' ')}…`); }
  }
  fs.writeFileSync(path.join(__dirname, 'leak.json'), JSON.stringify(hits, null, 1));
  console.log(hits.length + ' hits'); hits.forEach(h => console.log(h));
  await ctx.close();
})();

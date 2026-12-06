// Practice leak check for mini-batches-training-loops-gradient-accumulation.
// node practice-leak-check.cjs <port>  (PLAYWRIGHT_PACKAGE must point at playwright; a 32 px profile is not needed)
// 1. Static: every lesson source, data module and public file other than the practice section itself.
// 2. Rendered: the page text outside the practice section, with every drawing label, after visiting
//    every lab state reachable through selects and buttons (each lab's own state).
// Each practice lists answer and setup phrases that must not appear outside the practice section.
const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '../../../..');
const port = process.argv[2] || '7098';
const needles = {
  p2: ['[2, 6, 1]', '[1, 1, 3]', '11/60', '13/80', '−11/3', '-11/3', '−13/4', '-13/4', '0.183333', '0.1625', '−3.25', 'sensor'],
  p3: ['16/5', '17/4', '4.25', 'utterance', 'loss sum 10', 'loss sum 6', '16/12'],
  p4: ['10, 10, 10, 2', '10, 10, 4', '9, 9, 9, 1', 'train(10)', 'limit 28', 'groups of 28', '340 in', '300 in'],
  p5: ['1.08', '3072', '0.075', 'coefficient is 0.2', '0.8×0.6', '0.8\\times0.6'],
  retired: ['−10/3', '-10/3', '11/4', '7/2', 'practice_'],
};
const files = [
  'src/learn/components/lesson-labs/MinibatchLoopFlowFigures.jsx', 'src/learn/components/lesson-labs/MinibatchLoopFlowLabs.jsx',
  'src/learn/components/lesson-labs/MinibatchLoopBoundaryFigures.jsx', 'src/learn/components/lesson-labs/MinibatchLoopFlowStudy.jsx',
  'src/learn/data/minibatch-loop-flow-models.js', 'src/learn/data/minibatch-loop-models.js', 'src/learn/data/minibatch-loop-study.js',
  ...fs.readdirSync(path.join(root, 'public/learn-assets/mini-batches-training-loops-gradient-accumulation')).map(f => 'public/learn-assets/mini-batches-training-loops-gradient-accumulation/' + f),
];
const has = (text, n) => new RegExp('(?<![0-9./])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (/[0-9]$/.test(n) ? '(?![0-9])' : '')).test(text);
const hits = [];
for (const file of files) { const text = fs.readFileSync(path.join(root, file), 'utf8'); for (const [p, list] of Object.entries(needles)) for (const n of list) if (has(text, n)) hits.push(`static ${p} "${n}" in ${file}`); }
const topic = fs.readFileSync(path.join(root, 'src/learn/data/topics/mini-batches-training-loops-gradient-accumulation.jsx'), 'utf8');
const body = topic.slice(0, topic.indexOf('data-lesson-ending="practice"'));
for (const [p, list] of Object.entries(needles)) for (const n of list) if (has(body, n)) hits.push(`static ${p} "${n}" in topic body`);
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
  const browser = await chromium.launch({ channel: 'msedge' }); const page = await browser.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://localhost:${port}/learn/topic/mini-batches-training-loops-gradient-accumulation`, { waitUntil: 'load' });
  for (let i = 0; i < 500; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(20); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const seen = new Set();
  const collect = async () => { const t = await page.evaluate(() => { const main = document.querySelector('main'); const practice = main.querySelector('[data-lesson-ending="practice"]'); let s = ''; main.querySelectorAll('p, li, td, th, caption, figcaption, text, .flow-readout, h2, h3').forEach(e => { if (practice && practice.contains(e)) return; s += ' ' + e.textContent; }); return s; }); seen.add(t); };
  await collect();
  const labs = await page.$$('section.flow-lab'); let states = 0;
  for (let li = 0; li < labs.length; li++) {
    const lab = (await page.$$('section.flow-lab'))[li];
    for (const s of await lab.$$('select')) { for (const v of await s.evaluate(e => [...e.options].map(o => o.value))) { await s.selectOption(v).catch(() => {}); await page.waitForTimeout(60); await collect(); states++; } }
    for (const b of await lab.$$('.flow-controls button')) { for (let q = 0; q < 12; q++) { if (await b.isDisabled()) break; await b.click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(60); await collect(); states++; } }
  }
  const all = [...seen].join(' ');
  for (const [p, list] of Object.entries(needles)) for (const n of list) if (has(all, n)) { const k = all.indexOf(n); hits.push(`rendered ${p} "${n}" near "${all.slice(Math.max(0, k - 70), k + 30).replace(/\s+/g, ' ')}"`); }
  await browser.close();
  console.log(JSON.stringify({ states, hits }, null, 1));
  fs.writeFileSync(path.join(__dirname, 'practice-leak-check.json'), JSON.stringify({ checkedAt: new Date().toISOString(), states, hits }, null, 1));
})();

// Saves the numbers the page shows (readouts, spoken labels, key lines, table) to evidence/displayed.json.
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto('http://localhost:7365/learn/topic/multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer'); await p.waitForSelector('#xlng-pairs-lab');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
const P = '#xlng-pairs-lab', out = { pairs: [] };
for (let k = 0; k < 4; k++) { await p.locator(P + ' .flow-choice button').nth(k).click(); const s = p.locator(P + ' input'); await s.focus(); await p.keyboard.press('Home');
  for (const n of [0, 20, 50, 100, 300, 600]) { out.pairs.push({ kind: k, n, readout: await p.locator(P + ' .flow-readout').textContent(), label: await p.locator(P + ' svg[role=img]').getAttribute('aria-label') }); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(40); } }
out.wrong = await p.locator('[data-figure=wrong] svg[role=img]').getAttribute('aria-label'); out.labels = await p.locator('[data-figure=labels] svg[role=img]').getAttribute('aria-label');
out.labelTable = await p.evaluate(() => [...document.querySelectorAll('.xlng-table')].find(t => t.textContent.startsWith('The same results')).querySelectorAll('tbody tr').values().map(r => [...r.children].map(c => c.textContent)).toArray());
out.floors = await p.evaluate(() => [...document.querySelectorAll('.xlng-key li')].map(l => l.textContent.match(/most common topic \(([\d.]+)\)/)?.[1]).filter(Boolean));
fs.writeFileSync(new URL('./evidence/displayed.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(out.pairs.length, 'lab states,', out.floors.length, 'key lines'); await b.close();

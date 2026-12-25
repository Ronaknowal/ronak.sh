// Text, maths, outputs and labs on the served page. PLAYWRIGHT=<folder> node check_page.mjs http://localhost:7516 text.txt
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT);
const m = await import('../../../../src/learn/data/ddpg-td3-model.js');
const url = process.argv[2] + '/learn/topic/ddpg-td3-continuous-action-spaces';
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('.dtd-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(1000);
const r = await p.evaluate(() => {
  const L = document.querySelector('.dtd-lesson'), c = L.cloneNode(true);
  c.querySelectorAll('.katex-mathml,pre,svg').forEach(e => e.remove());
  return { text: c.textContent, math: [...L.querySelectorAll('.katex-html')].map(e => e.textContent).join(' | '), errs: L.querySelectorAll('.katex-error').length,
    heads: [...L.querySelectorAll('h2,h3')].map(h => h.id + ' :: ' + h.textContent), code: [...L.querySelectorAll('pre')].map(e => e.textContent.length + ' ' + e.textContent.slice(0, 40)),
    outputs: [...L.querySelectorAll('[data-code-kind=output] pre')].map(e => e.textContent), links: [...new Set([...L.querySelectorAll('a')].map(a => a.getAttribute('href')))],
    openDetails: L.querySelectorAll('details[open]').length };
});
fs.writeFileSync(process.argv[3], r.text);
console.log('katex errors', r.errs, 'leftovers', r.math.match(/imes|rac|cdot|text|begin/g), 'words', r.text.split(/\s+/).length);
console.log(r.heads.join('\n')); console.log(r.code); console.log(r.links.join('\n'));
const O = 'public/learn-code/ddpg-td3/', saved = fs.readdirSync(O).filter(f => f.endsWith('.stdout.txt')).map(f => [f, fs.readFileSync(O + f, 'utf8').replace(/\r/g, '').trimEnd()]);
for (const t of r.outputs) console.log('output', JSON.stringify(t.slice(0, 30)), 'equals', saved.filter(([, s]) => s === t.trimEnd()).map(x => x[0]));
for (const w of ['TODO', 'undefined', 'NaN', 'next lesson', 'previous lesson', 'this module', 'green', 'left', 'right', 'above', 'below']) for (const x of r.text.matchAll(new RegExp('\\b' + w + '\\b', 'g'))) console.log(w, '…', r.text.slice(Math.max(0, x.index - 45), x.index + 45).replace(/\n/g, ' '));
// labs: the slider moves the reading, and the reading equals the model
const back = p.locator('#dtd-back-lab');
for (const u of [1, 2.5, 4]) {
  await back.locator('input[type=range]').fill(String(u)); await p.waitForTimeout(400);
  const t = await back.innerText(), n = m.wayBack(u, 'tanh').length - 1;
  console.log('back', u, n, t.includes(n.toLocaleString('en-US') + ' update'));
}
const slope = p.locator('#dtd-slope-lab');
for (const k of [0, 0.4, 0.628, 1]) {
  await slope.locator('input[type=range]').fill(String(k)); await p.waitForTimeout(200);
  console.log('slope', k, m.journeySlope(k, 4).toFixed(2), (await slope.innerText()).split('Whole journey:')[1]);
}
const promise = p.locator('#dtd-promise-lab');
await promise.getByText('none', { exact: true }).click(); await p.waitForTimeout(1200);
console.log('promise, no noise:', (await promise.innerText()).split('Over 200')[1]);
const pair = p.locator('#dtd-pair-lab');
await pair.getByText('the same answers', { exact: true }).click(); await p.waitForTimeout(1200);
console.log('pair, shared:', (await pair.innerText()).split('Mean errors')[1]);
await b.close();

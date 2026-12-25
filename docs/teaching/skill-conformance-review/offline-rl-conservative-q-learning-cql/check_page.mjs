// Text, maths, outputs and labs on the served page. PLAYWRIGHT=<folder> node check_page.mjs http://localhost:7523 text.txt
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT);
const url = process.argv[2] + '/learn/topic/offline-rl-conservative-q-learning-cql';
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('.ofl-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(1000);
const r = await p.evaluate(() => {
  const L = document.querySelector('.ofl-lesson'), c = L.cloneNode(true);
  c.querySelectorAll('.katex-mathml,pre,svg').forEach(e => e.remove());
  return { text: c.textContent, math: [...L.querySelectorAll('.katex-html')].map(e => e.textContent).join(' | '), errs: L.querySelectorAll('.katex-error').length,
    heads: [...L.querySelectorAll('h2,h3')].map(h => h.id + ' :: ' + h.textContent), code: [...L.querySelectorAll('pre')].map(e => e.textContent.length + ' ' + e.textContent.slice(0, 40)),
    outputs: [...L.querySelectorAll('[data-code-kind=output] pre')].map(e => e.textContent), links: [...new Set([...L.querySelectorAll('a')].map(a => a.getAttribute('href')))],
    openDetails: L.querySelectorAll('details[open]').length };
});
fs.writeFileSync(process.argv[3], r.text);
console.log('katex errors', r.errs, 'leftovers', r.math.match(/imes|rac|cdot|text|begin/g), 'words', r.text.split(/\s+/).length);
console.log(r.heads.join('\n')); console.log(r.code); console.log(r.links.join('\n'));
const O = 'public/learn-code/offline-rl/', saved = fs.readdirSync(O).filter(f => f.endsWith('.stdout.txt')).map(f => [f, fs.readFileSync(O + f, 'utf8').replace(/\r/g, '').trimEnd()]);
for (const t of r.outputs) console.log('output', JSON.stringify(t.slice(0, 30)), 'equals', saved.filter(([, s]) => s === t.trimEnd()).map(x => x[0]));
for (const w of ['TODO', 'undefined', 'NaN', 'next lesson', 'previous lesson', 'this module', 'green', 'left', 'right', 'above', 'below']) for (const x of r.text.matchAll(new RegExp('\\b' + w + '\\b', 'g'))) console.log(w, '…', r.text.slice(Math.max(0, x.index - 45), x.index + 45).replace(/\n/g, ' '));
await b.close();

// Text checks on the served page. Usage: node check_page.mjs http://localhost:7602 [file]: writes the text of the page, by default to page.txt here, after the sha256 of ssl-pretext.jsx   (needs playwright; set PLAYWRIGHT to its folder)
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT);
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(process.argv[2] + '/learn/topic/ssl-pretext-tasks-historical-methods-jigsaw-rotation-colorization', { waitUntil: 'load' }); await p.waitForSelector('.sslp-lesson'); 
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(800);
const r = await p.evaluate(() => { const L = document.querySelector('.sslp-lesson'), c = L.cloneNode(true); c.querySelectorAll('.katex-mathml,pre,svg').forEach(e => e.remove());
  return { text: c.textContent, math: [...L.querySelectorAll('.katex-html')].map(e => e.textContent).join(' | '), errs: L.querySelectorAll('.katex-error').length, heads: [...L.querySelectorAll('h2')].map(h => h.id + ' :: ' + h.textContent), code: [...L.querySelectorAll('pre')].map(e => e.textContent.slice(0, 50)), links: [...L.querySelectorAll('a')].map(a => a.getAttribute('href')), files: [...document.body.innerText.matchAll(/[\w]+-example-\d+/g)].map(m => m[0]) }; });
await b.close(); const page = new URL('../../../../src/learn/data/topics/ssl-pretext.jsx', import.meta.url);
fs.writeFileSync(process.argv[3] ?? new URL('page.txt', import.meta.url), require('crypto').createHash('sha256').update(fs.readFileSync(page)).digest('hex') + '\n' + r.text);
console.log('katex errors', r.errs, 'leftovers', r.math.match(/imes|rac|cdot|text|underbrace/g)); console.log(r.heads.join('\n')); console.log(r.code); console.log([...new Set(r.links)].join('\n')); console.log('bad filenames', r.files);
const words = ['recorded', 'unrecorded', 'retained', 'canonical', 'historical', 'original', 'revised', 'supplied', 'fixture', 'witness', 'receipt', 'conserved', 'freeze', 'previous lesson', 'next in this module', 'leverage', 'crucial', 'delve', 'upper', 'lower', 'left', 'right side', 'earlier', 'accepted', 'unchanged', 'planned', 'pilot'];
for (const w of words) for (const m of r.text.matchAll(new RegExp('\\b' + w + '\\b', 'gi'))) console.log(w, '…', r.text.slice(Math.max(0, m.index - 45), m.index + 45).replace(/\n/g, ' '));
console.log('words', r.text.split(/\s+/).length);

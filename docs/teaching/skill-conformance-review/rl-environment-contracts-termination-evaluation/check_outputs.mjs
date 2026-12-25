// Rendered outputs against the saved ones, link anchors, and control remount. PLAYWRIGHT=... node check_outputs.mjs http://localhost:7507
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT); const base = process.argv[2];
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(base + '/learn/topic/rl-environment-contracts-termination-evaluation', { waitUntil: 'load' }); await p.waitForSelector('.rlc-lesson'); await p.evaluate(() => document.querySelectorAll('.rlc-lesson details').forEach(d => { d.open = true; }));
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(1000);
const pres = await p.evaluate(() => [...document.querySelectorAll('.rlc-lesson [data-code-kind=output] pre')].map(e => e.textContent));
const O = 'public/learn-code/rl-contracts/', txt = fs.readdirSync(O).filter(f => f.endsWith('.txt')).map(f => [f, fs.readFileSync(O + f, 'utf8').replace(/\r/g, '')]);
for (const t of pres) console.log(JSON.stringify(t.slice(0, 40)), '->', txt.filter(([, s]) => s.includes(t.replace(/\n+$/, ''))).map(x => x[0]));
console.log('programs', await p.evaluate(() => [...document.querySelectorAll('.rlc-lesson pre')].map(e => e.textContent.length)));
const links = [...new Set(await p.evaluate(() => [...document.querySelectorAll('.rlc-lesson a')].map(a => a.getAttribute('href')).filter(h => h.startsWith('/learn/') && h.includes('#'))))];
console.log(await p.evaluate(() => [...document.querySelectorAll('.rlc-lesson h2')].map(h => h.id)));
for (const l of links) { const src = fs.readFileSync('src/learn/data/' + JSON.parse(fs.readFileSync('src/learn/data/lesson-manifest.json'))[l.split('#')[0].split('?')[0].split('/').pop()].slice(2), 'utf8'); await p.goto(base + l, { waitUntil: 'load' }); await p.waitForTimeout(1500); console.log(l, await p.evaluate(h => !!document.getElementById(h), l.split('#')[1]), src.length); }
await b.close();

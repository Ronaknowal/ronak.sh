// Rendered outputs against the saved ones, link anchors, and control remount. PLAYWRIGHT=... node check_outputs.mjs http://localhost:7525
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT); const base = process.argv[2];
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(base + '/learn/topic/decision-transformer-sequence-modeling-for-rl', { waitUntil: 'load' }); await p.waitForSelector('.dtr-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(1000);
const pres = await p.evaluate(() => [...document.querySelectorAll('.dtr-lesson [data-code-kind=output] pre')].map(e => e.textContent));
const O = 'public/learn-code/decision-transformer/', txt = fs.readdirSync(O).filter(f => f.endsWith('.txt')).map(f => [f, fs.readFileSync(O + f, 'utf8').replace(/\r/g, '')]);
for (const t of pres) console.log(JSON.stringify(t.slice(0, 40)), '->', txt.filter(([, s]) => s.includes(t.replace(/\n+$/, ''))).map(x => x[0]));
console.log('programs', await p.evaluate(() => [...document.querySelectorAll('.dtr-lesson pre')].map(e => e.textContent.length)));
console.log(await p.evaluate(() => [...document.querySelectorAll('.dtr-lesson h2')].map(h => h.id)));
// anchors: the heading must stand in the linked lesson's source
const slug = t => t.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
const links = [...new Set(await p.evaluate(() => [...document.querySelectorAll('.dtr-lesson a')].map(a => a.getAttribute('href')).filter(h => h.startsWith('/learn/') && h.includes('#'))))];
const all = []; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(d + '/' + e.name) : /\.jsx$/.test(e.name) && all.push(d + '/' + e.name); }; walk('src/learn/data/topics'); walk('src/learn/components/lesson-labs');
for (const l of links) { const want = l.split('#')[1]; console.log(l, all.filter(f => [...fs.readFileSync(f, 'utf8').matchAll(/<H2>\{?["'`]?(.*?)["'`]?\}?<\/H2>/g)].some(m => slug(m[1]) === want))); }
await b.close();

// Rendered outputs against the programs, structure, list numbers, green, layout with every solution open.
import { createRequire } from 'module'; import { execFileSync } from 'child_process'; const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(), err = [];
p.on('pageerror', e => err.push(String(e))); p.on('console', m => m.type() === 'error' && err.push(m.text()));
await p.goto('http://localhost:7369/learn/topic/information-extraction-knowledge-graphs'); await p.waitForSelector('.ikgr-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.waitForTimeout(1000); const pres = await p.evaluate(() => [...document.querySelectorAll('.ikgr-lesson pre')].map(e => e.innerText.trim()));
for (const f of ['one_day.py', 'build_graph.py', 'query_graph.py']) { const out = execFileSync('python', ['-B', 'public/learn-code/knowledge-graphs/' + f], { encoding: 'utf8' }).replaceAll('\r\n', '\n').trim(); console.log(f, pres.some(t => out.startsWith(t) && t.split('\n').length > 1)); }
console.log(await p.evaluate(() => { const L = document.querySelector('.ikgr-lesson'); L.querySelectorAll('details').forEach(d => { d.open = true; });
  const hue = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return g > r + 25 && g > b + 25; };
  return { h2: [...L.querySelectorAll('h2')].map(h => h.id), exercises: L.querySelectorAll('[data-lesson-exercise]').length, figures: L.querySelectorAll('[data-figure]').length, labs: L.querySelectorAll('.flow-lab').length, unloaded: L.querySelectorAll('.lesson-code-source__pending').length,
    listPad: [...L.querySelectorAll('ol')].map(o => getComputedStyle(o).paddingLeft + getComputedStyle(o).listStyleType), overflow: document.documentElement.scrollWidth - innerWidth,
    green: [...L.querySelectorAll('*')].filter(e => !e.closest('pre') && [getComputedStyle(e).color, getComputedStyle(e).fill, getComputedStyle(e).stroke].some(c => /^rgb/.test(c) && hue(c))).length,
    explore: [...document.querySelectorAll('summary')].map(s => s.innerText).slice(0, 3), story: document.body.innerText.includes('Seven short texts from two years'), dead: [...L.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.hash.slice(1))).length }; }), err);
await b.close();

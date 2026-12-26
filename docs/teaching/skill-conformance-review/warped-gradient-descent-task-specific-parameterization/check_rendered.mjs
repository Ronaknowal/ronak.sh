// node check_rendered.mjs <base url> : printed programs and outputs on the built page against the files, and every link of the site against the navigation.
// Run from the repository root; PLAYWRIGHT = folder of the package.
import { createRequire } from 'module'; import fs from 'fs'; import { pathToFileURL } from 'url'; import path from 'path';
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT);
const nav = fs.readFileSync('src/learn/data/generated/navigation.js', 'utf8');
await import(pathToFileURL(path.resolve('src/learn/data/generated/navigation.js')));
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(process.argv[2] + '/learn/topic/warped-gradient-descent-task-specific-parameterization', { waitUntil: 'load' }); await p.waitForSelector('.wgd-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(60); }
await p.waitForTimeout(1000);
const r = await p.evaluate(() => ({ pres: [...document.querySelectorAll('.wgd-lesson pre')].map(e => e.textContent), links: [...new Set([...document.querySelectorAll('.wgd-lesson a')].map(a => a.getAttribute('href')))], ids: [...document.querySelectorAll('.wgd-lesson h2')].map(h => h.id) }));
const tidy = s => s.replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
for (const f of ['two_valves.py', 'try_street.py', 'two_valves.stdout.txt', 'try_street.stdout.txt']) { const want = tidy(fs.readFileSync('public/learn-code/warped-steps/' + f, 'utf8')); console.log(f, r.pres.some(x => tidy(x) === want) ? 'same on the page' : 'DIFFERENT'); }
for (const l of r.links) {
  if (l.startsWith('/learn/topic/')) console.log(nav.includes(`"${l.split('/').pop()}"`) ? 'topic ok ' : 'TOPIC MISSING', l);
  else if (l.startsWith('/learn-code/')) console.log(fs.existsSync('public' + l) ? 'file ok  ' : 'FILE MISSING', l);
  else console.log('outside  ', l);
}
const src = fs.readFileSync('src/learn/data/topics/warpgrad.jsx', 'utf8'), listed = [...src.match(/export const sections = (\[\[.*?\]\]);/s)[1].matchAll(/\['([^']+)',/g)].map(m => m[1]);
console.log('section ids', JSON.stringify(listed) === JSON.stringify(r.ids) ? 'agree' : 'DIFFER ' + r.ids.join(' '));
await b.close();

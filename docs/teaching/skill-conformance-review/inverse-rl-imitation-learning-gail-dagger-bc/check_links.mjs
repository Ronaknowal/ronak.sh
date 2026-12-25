// Every link of the served page: lesson ids against the navigation, files against public/. Usage: PLAYWRIGHT=... node check_links.mjs http://localhost:7526
import { createRequire } from 'module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
import { allTopicsOrdered } from '../../../../src/learn/data/generated/navigation.js';
const ids = new Set(allTopicsOrdered.map(t => t.id)), b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage();
await p.goto(process.argv[2] + '/learn/topic/inverse-rl-imitation-learning-gail-dagger-bc'); await p.waitForSelector('.imi-lesson');
const links = await p.$$eval('.imi-lesson a', a => [...new Set(a.map(x => x.getAttribute('href')))]); await b.close();
let bad = 0;
for (const l of links) { const t = l.match(/^\/learn\/topic\/([^#]+)$/), ok = t ? ids.has(t[1]) : l.startsWith('/learn-code/') ? fs.existsSync(new URL('../../../../public' + l, import.meta.url)) : /^https?:\/\//.test(l); bad += !ok; console.log(ok ? 'ok ' : 'BAD', l); }
console.log(links.length, 'links,', bad, 'bad');

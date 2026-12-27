// node page_text.mjs <base url> <out folder> : saves the rendered text, drawing labels and links of a fresh load (390 px, 32 px font).
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, out] = process.argv;
fs.mkdirSync(out, { recursive: true });
const profile = path.join(out, 'profile-text'); fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
fs.writeFileSync(path.join(profile, 'Default/Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: 32 } } }));
const b = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, viewport: { width: 390, height: 844 } });
const p = b.pages()[0] ?? await b.newPage();
await p.goto(base + '/learn/topic/biopotential-amplifiers-analog-front-ends-and-adc-design', { waitUntil: 'load' }); await p.waitForSelector('.nfe-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 800) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.nfe-lesson details').forEach(d => { d.open = true; })); await p.waitForTimeout(400);
const r = await p.evaluate(() => { const l = document.querySelector('.nfe-lesson');
  const labels = [...l.querySelectorAll('svg[role=img]')].map(s => [s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].map(t => t.textContent)].join('\n'));
  const hidden = [...l.querySelectorAll('.katex-mathml, pre, svg')]; hidden.forEach(e => { e.style.display = 'none'; }); const text = l.innerText; hidden.forEach(e => { e.style.display = ''; });
  return { text, labels, links: [...l.querySelectorAll('a[href]')].map(a => a.getAttribute('href')) }; });
fs.writeFileSync(path.join(out, 'page-text.txt'), r.text); fs.writeFileSync(path.join(out, 'page-labels.txt'), r.labels.join('\n\n')); fs.writeFileSync(path.join(out, 'page-links.txt'), r.links.join('\n'));
console.log('saved', r.text.length, 'characters,', r.labels.length, 'drawings,', r.links.length, 'links');
await b.close();

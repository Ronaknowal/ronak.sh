// node dump_cells.mjs <base url> <out.json> : saves every rendered table row and every drawing's labels, for check_cells.py. PLAYWRIGHT_PACKAGE names the playwright folder.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PACKAGE);
const [, , base, out] = process.argv;
const b = await chromium.launch({ channel: 'msedge', headless: true }); const p = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await p.goto(base + '/learn/topic/task-agnostic-unsupervised-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.unsm-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(800);
const r = await p.evaluate(() => ({
  tables: [...document.querySelectorAll('.unsm-lesson table')].map(t => ({ caption: t.querySelector('caption')?.innerText ?? '', rows: [...t.querySelectorAll('tbody tr')].map(tr => [...tr.querySelectorAll('th, td')].map(c => c.innerText.trim())) })),
  figures: [...document.querySelectorAll('.unsm-lesson .unsm-figure')].map(f => ({ name: f.getAttribute('data-figure'), labels: [...f.querySelectorAll('svg[role=img]')].map(s => s.getAttribute('aria-label')), texts: [...f.querySelectorAll('svg text')].map(t => t.textContent) })),
}));
fs.writeFileSync(out, JSON.stringify(r, null, 1)); console.log('tables', r.tables.length, 'figures', r.figures.length); await b.close();

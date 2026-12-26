// node check_page.mjs <base url> <out folder>  : page text, links and far lab states. PLAYWRIGHT = folder of the package.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const [, , base, out] = process.argv;
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(base + '/learn/topic/conditional-neural-processes-cnp-neural-processes', { waitUntil: 'load' }); await p.waitForSelector('.np-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(800);
const r = await p.evaluate(() => { const L = document.querySelector('.np-lesson'), c = L.cloneNode(true); c.querySelectorAll('.katex-mathml, pre, svg').forEach(e => e.remove()); return { text: c.textContent, bad: L.querySelectorAll('.katex-error').length, links: [...new Set([...L.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links)); console.log('katex errors', r.bad, 'links', r.links.length);
await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(500);
const tall = await p.evaluate(() => document.documentElement.scrollHeight); for (let k = 0; k * 4000 < tall; k += 1) await p.screenshot({ path: `${out}/part${k}.png`, fullPage: true, clip: { x: 0, y: k * 4000, width: 900, height: Math.min(4000, tall - k * 4000) } }); await p.setViewportSize({ width: 390, height: 844 });
const labels = new Set(), hear = async () => { for (const t of await p.locator('.np-lesson [aria-label]').evaluateAll(all => all.map(e => e.getAttribute('aria-label')))) labels.add(t); }; await hear();
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, text) => p.locator(`#${lab} button`).getByText(text, { exact: true }).click();
const show = async (lab, name) => { await p.waitForTimeout(150); await hear(); console.log(name, '|', await p.locator(`#${lab} .flow-readout`).innerText()); await p.locator(`#${lab}`).screenshot({ path: `${out}/state-${name}.png` }); };
for (const [v, order, times] of [[7, '1, 2, 3', 'once'], [10, '3, 1, 2', 'once'], [7, '1, 2, 3', '10 times'], [10, '1, 2, 3', '10 times'], [0, '1, 2, 3', '10 times']]) { await set('np-averages-lab', 0, v); await click('np-averages-lab', order); await click('np-averages-lab', times); await show('np-averages-lab', `averages-${v}-${times}`.replaceAll(' ', '')); }
for (const way of ['CNP', 'attentive', 'exact']) for (const world of ['steady', 'with a fault']) for (const [n, k] of [[1, 3], [10, 3], [20, 8]]) {
  await click('np-tonight-lab', way); await click('np-tonight-lab', world); await set('np-tonight-lab', 0, n); await set('np-tonight-lab', 1, k); await show('np-tonight-lab', `tonight-${way}-${world}-${n}`.replaceAll(' ', '-'));
}
for (const way of ['place by place', 'whole']) for (const world of ['steady', 'with a fault']) for (const v of [4, 5.5, 6.5]) {
  await click('np-flowers-lab', way); await click('np-flowers-lab', world); await set('np-flowers-lab', 0, v); await set('np-flowers-lab', 1, v); await show('np-flowers-lab', `flowers-${way}-${world}-${v}`.replaceAll(' ', '-'));
}
fs.writeFileSync(`${out}/labels.txt`, [...labels].join('\n'));
await b.close();

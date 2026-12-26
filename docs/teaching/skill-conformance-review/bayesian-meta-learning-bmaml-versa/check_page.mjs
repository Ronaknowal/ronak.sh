// node check_page.mjs <base url> <out folder>  : page text, links and far lab states. PLAYWRIGHT = folder of the package.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const [, , base, out] = process.argv;
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(base + '/learn/topic/bayesian-meta-learning-bmaml-versa', { waitUntil: 'load' }); await p.waitForSelector('.mbay-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(800);
const r = await p.evaluate(() => { const L = document.querySelector('.mbay-lesson'), c = L.cloneNode(true); c.querySelectorAll('.katex-mathml, pre, svg').forEach(e => e.remove()); return { text: c.textContent, bad: L.querySelectorAll('.katex-error').length, links: [...new Set([...L.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links)); console.log('katex errors', r.bad, 'links', r.links.length);
await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(500);
const tall = await p.evaluate(() => document.documentElement.scrollHeight); for (let k = 0; k * 4000 < tall; k += 1) await p.screenshot({ path: `${out}/part${k}.png`, fullPage: true, clip: { x: 0, y: k * 4000, width: 900, height: Math.min(4000, tall - k * 4000) } }); await p.setViewportSize({ width: 390, height: 844 });
const labels = new Set(), hear = async () => { for (const t of await p.locator('.mbay-lesson [aria-label]').evaluateAll(all => all.map(e => e.getAttribute('aria-label')))) labels.add(t); }; await hear();
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, text) => p.locator(`#${lab} button`).getByText(text, { exact: true }).click();
const show = async (lab, name) => { await p.waitForTimeout(150); await hear(); console.log(name, '|', await p.locator(`#${lab} .flow-readout`).innerText()); await p.locator(`#${lab}`).screenshot({ path: `${out}/state-${name}.png` }); };
for (const [name, values] of Object.entries({ 'belief-single': [1, 2, 2, 0], 'belief-alike': [3, 0.25, 2, 4], 'belief-apart': [3, 4, 2, 4], 'belief-tomorrow': [3, 2, 2, 0], 'belief-ten': [10, 2, 2, 4], 'belief-calm': [3, 2, 0.25, 5] })) { for (const [i, v] of values.entries()) await set('mbay-belief-lab', i, v); await show('mbay-belief-lab', name); }
for (const shop of ['one maker', 'two makers']) for (const way of ['one answer', 'one bell', 'the book itself']) for (const who of ['all clocks', 'unclear ones']) {
  await click('mbay-play-lab', shop); await click('mbay-play-lab', way); await click('mbay-play-lab', who); await show('mbay-play-lab', `play-${shop}-${way}-${who}`.replaceAll(' ', '-'));
}
for (const count of ['1', '5', '20']) for (const push of ['on', 'off']) for (const [mean, steps] of [[0, 200], [2.5, 200], [0, 0]]) {
  await click('mbay-particles-lab', count); await click('mbay-particles-lab', push); await set('mbay-particles-lab', 0, steps); await set('mbay-particles-lab', 1, mean); await show('mbay-particles-lab', `particles-${count}-${push}-${mean}-${steps}`);
}
fs.writeFileSync(`${out}/labels.txt`, [...labels].join('\n'));
await b.close();

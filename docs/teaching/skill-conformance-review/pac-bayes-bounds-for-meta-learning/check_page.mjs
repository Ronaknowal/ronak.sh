// node check_page.mjs <base url> <out folder>  : page text, links and far lab states. PLAYWRIGHT = folder of the package.
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const [, , base, out] = process.argv;
const b = await chromium.launch({ channel: 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(base + '/learn/topic/pac-bayes-bounds-for-meta-learning', { waitUntil: 'load' }); await p.waitForSelector('.mpb-lesson');
for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 600) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
await p.waitForTimeout(800);
const r = await p.evaluate(() => { const L = document.querySelector('.mpb-lesson'), c = L.cloneNode(true); c.querySelectorAll('.katex-mathml, pre, svg').forEach(e => e.remove()); return { text: c.textContent, bad: L.querySelectorAll('.katex-error').length, links: [...new Set([...L.querySelectorAll('a')].map(a => a.getAttribute('href')))] }; });
fs.writeFileSync(`${out}/page.txt`, r.text); fs.writeFileSync(`${out}/links.json`, JSON.stringify(r.links)); console.log('katex errors', r.bad, 'links', r.links.length);
await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(500);
const tall = await p.evaluate(() => document.documentElement.scrollHeight); for (let k = 0; k * 4000 < tall; k += 1) await p.screenshot({ path: `${out}/part${k}.png`, fullPage: true, clip: { x: 0, y: k * 4000, width: 900, height: Math.min(4000, tall - k * 4000) } }); await p.setViewportSize({ width: 390, height: 844 });
const set = (lab, i, v) => p.evaluate(([l, k, x]) => { const e = document.querySelectorAll(`#${l} input[type=range]`)[k]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
const click = (lab, text) => p.locator(`#${lab} button`, { hasText: text }).first().click();
const show = async (lab, name) => { await p.waitForTimeout(120); console.log(name, '|', await p.locator(`#${lab} .flow-readout`).innerText()); await p.locator(`#${lab}`).screenshot({ path: `${out}/state-${name}.png` }); };
for (const [name, values] of Object.entries({ 'price-none': [3, 0, 0], 'price-best': [3, 4, 16], 'price-wrong': [0, 4, 16], 'price-mild': [3, 0, 1] })) { for (const [i, v] of values.entries()) await set('mpb-price-lab', i, v); await show('mpb-price-lab', name); }
for (const [name, [d, w, who]] of Object.entries({ 'gaps-few': [0, 0, 'strong'], 'gaps-many-dogs': [9, 1, 'strong'], 'gaps-both': [9, 4, 'strong'], 'gaps-walks': [1, 5, 'mild'], 'gaps-none': [9, 5, 'does not adapt'] })) { await set('mpb-gaps-lab', 0, d); await set('mpb-gaps-lab', 1, w); await click('mpb-gaps-lab', who); await show('mpb-gaps-lab', name); }
for (const way of ['the bound', 'one vote a dog', 'one vote a walk']) for (const dogs of ['20', '100']) {
  await click('mpb-kennels-lab', way); await click('mpb-kennels-lab', dogs);
  await p.waitForFunction(() => document.querySelector('#mpb-kennels-lab .flow-readout').textContent.includes('of 400'), null, { timeout: 40000 });
  await show('mpb-kennels-lab', `kennels-${way.replaceAll(' ', '-')}-${dogs}`);
}
await b.close();

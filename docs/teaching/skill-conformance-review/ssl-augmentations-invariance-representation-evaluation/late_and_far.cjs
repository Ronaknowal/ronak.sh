// node late_and_far.cjs <base url> <width> <folder> : fonts that arrive 2.5 s late, then lab states far from the opening one
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const path = require('path');
const [base, width, OUT] = process.argv.slice(2);
const set = (e, v) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, String(v));
  e.dispatchEvent(new Event('input', { bubbles: true }));
};

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
  let late = 0;
  await page.route('**/*.woff2', async route => {
    late += 1;
    await new Promise(done => setTimeout(done, 2500));
    await route.continue().catch(() => {});
  });
  await page.goto(base + '/learn/topic/ssl-augmentations-invariance-representation-evaluation', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.sslv-lesson');
  for (let i = 0; i < 60; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(30); }
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  await page.waitForTimeout(3500);
  const wide = await page.evaluate(() => {
    const edge = document.querySelector('.sslv-lesson').getBoundingClientRect().right + 1;
    const tables = [...document.querySelectorAll('.sslv-lesson table')];
    return { page: [document.documentElement.scrollWidth, innerWidth], tables: tables.length, cut: tables.filter(t => t.getBoundingClientRect().right > edge).length };
  });
  console.log(width, 'late fonts', late, JSON.stringify(wide));
  const labs = await page.$$('.sslv-lesson .flow-lab');
  const shot = (i, name) => labs[i].screenshot({ path: path.join(OUT, `far-${width}-${name}.png`) });
  const click = async (i, text) => {
    for (const b of await labs[i].$$('button')) if ((await b.innerText()).trim() === text) { await b.click(); return; }
    throw new Error('no button ' + text);
  };
  await click(0, 'holes'); await click(0, 'size'); await shot(0, 'merge-all');
  await click(0, 'colour'); await click(0, 'size'); await shot(0, 'merge-holes');
  const slider = await labs[1].$('input[type=range]');
  for (const v of [0, 120, 180]) { await slider.evaluate(set, v); await page.waitForTimeout(80); await shot(1, `dial-${v}`); }
  await click(2, 'button'); await click(2, 'Toss all coins again'); await shot(2, 'coin-button');
  await click(2, 'number of holes'); await shot(2, 'holes-button');
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });

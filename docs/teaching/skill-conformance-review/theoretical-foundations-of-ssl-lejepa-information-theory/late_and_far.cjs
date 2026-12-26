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
  await page.goto(base + '/learn/topic/theoretical-foundations-of-ssl-lejepa-information-theory', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.sslt-lesson');
  for (let i = 0; i < 60; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(30); }
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  await page.waitForTimeout(3500);
  const wide = await page.evaluate(() => {
    const edge = document.querySelector('.sslt-lesson').getBoundingClientRect().right + 1;
    const tables = [...document.querySelectorAll('.sslt-lesson table')];
    return { page: [document.documentElement.scrollWidth, innerWidth], tables: tables.length, cut: tables.filter(t => t.getBoundingClientRect().right > edge).length };
  });
  console.log(width, 'late fonts', late, JSON.stringify(wide));
  const labs = await page.$$('.sslt-lesson .flow-lab');
  const shot = (i, name) => labs[i].screenshot({ path: path.join(OUT, `far-${width}-${name}.png`) });
  const click = async (i, text) => {
    for (const b of await labs[i].$$('button')) if ((await b.innerText()).trim() === text) { await b.click(); return; }
    throw new Error('no button ' + text);
  };
  const slide = async (i, n, v) => { await (await labs[i].$$('input[type=range]'))[n].evaluate(set, v); await page.waitForTimeout(80); };
  await click(0, 'shuffle inside each island'); await shot(0, 'inside');
  await click(1, 'every other place?'); await click(1, '0'); await slide(1, 0, 2); await shot(1, 'own-tie');
  await click(1, 'far side of C?'); await slide(1, 0, 8); await shot(1, 'far-k8');
  await slide(2, 0, 4); await slide(2, 2, 0); await shot(2, 'ferry-0'); await slide(2, 0, 2); await shot(2, 'ferry-0-k2');
  await click(2, 'every other place?'); await slide(2, 0, 3); await slide(2, 1, 0.2); await slide(2, 2, 0.1); await shot(2, 'other');
  await slide(3, 0, 90); await shot(3, 'square-90'); await click(3, 'three clumps'); await slide(3, 0, 60); await shot(3, 'islands-60'); await click(3, 'round bell'); await shot(3, 'bell-60');
  await slide(4, 0, 0.99); await slide(4, 1, 0); await shot(4, 'rates-99-0'); await slide(4, 1, 0.99); await shot(4, 'rates-99-99'); await slide(4, 0, 0.5); await shot(4, 'rates-50');
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });

// node late_and_far.cjs <base url> <width> <folder> : fonts that arrive 2.5 s late, then lab states far from the opening one
// (PLAYWRIGHT = folder of the package; Edge)
const { chromium } = require(process.env.PLAYWRIGHT);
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
  await page.goto(base + '/learn/topic/ssl-pretext-tasks-historical-methods-jigsaw-rotation-colorization', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.sslp-lesson');
  for (let i = 0; i < 60; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(30); }
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  await page.waitForTimeout(3500);
  const wide = await page.evaluate(() => {
    const edge = document.querySelector('.sslp-lesson').getBoundingClientRect().right + 1;
    const tables = [...document.querySelectorAll('.sslp-lesson table')];
    return { page: [document.documentElement.scrollWidth, innerWidth], tables: tables.length, cut: tables.filter(t => t.getBoundingClientRect().right > edge).length };
  });
  console.log(width, 'late fonts', late, JSON.stringify(wide));
  const labs = await page.$$('.sslp-lesson .flow-lab');
  const shot = (i, name) => labs[i].screenshot({ path: path.join(OUT, `far-${width}-${name}.png`) });
  const press = async (lab, group, text) => {
    const groups = await labs[lab].$$('.flow-choice');
    for (const b of await groups[group].$$('button')) if ((await b.innerText()).trim() === text) { await b.click(); return; }
    throw new Error('no button ' + text);
  };
  const only = async (print, cue, more) => { // one cue alone, turned `more` quarters further
    await press(0, 2, print);
    await press(0, 1, cue);
    for (let i = 0; i < more; i++) await press(0, 0, cue);
  };
  await only('house', 'date', 1); await shot(0, 'date-alone');
  await only('boat', 'thing', 0); await shot(0, 'boat-alone');
  await only('lamp', 'light', 3); await shot(0, 'nothing');
  const seam = await labs[1].$('input[type=range]'), paint = await labs[2].$('input[type=range]');
  await press(1, 0, 'yes'); await seam.evaluate(set, 6); await page.waitForTimeout(80); await shot(1, 'seam-6');
  await press(1, 2, 'Another print'); await shot(1, 'seam-6-next');
  for (const v of [0, 50]) { await paint.evaluate(set, v); await page.waitForTimeout(80); await shot(2, `paint-${v}`); }
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });

// node late_and_far.cjs <base url> <width> <folder> : fonts that arrive 2.5 s late, then lab states far from the opening one
const { chromium } = require(process.env.PLAYWRIGHT);
const fs = require('fs');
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
  await page.goto(base + '/learn/topic/self-distillation-byol-dino-dinov2', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.sdst-lesson');
  for (let i = 0; i < 60; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(30); }
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  await page.waitForTimeout(3500);
  const wide = await page.evaluate(() => {
    const edge = document.querySelector('.sdst-lesson').getBoundingClientRect().right + 1;
    const tables = [...document.querySelectorAll('.sdst-lesson table')];
    return { page: [document.documentElement.scrollWidth, innerWidth], tables: tables.length, cut: tables.filter(t => t.getBoundingClientRect().right > edge).map(t => t.caption?.textContent.slice(0, 50) + ' ' + Math.round(t.getBoundingClientRect().right - edge)) };
  });
  console.log(width, 'late fonts', late, JSON.stringify(wide));
  // text and links of the page, for check_claims.py; opened details included, drawings and hidden formulas left out
  const got = await page.evaluate(() => {
    const words = [], walk = document.createTreeWalker(document.querySelector('.sdst-lesson'), NodeFilter.SHOW_TEXT);
    let last = null;
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n.parentElement.closest('.katex-mathml, svg')) continue;
      const block = n.parentElement.closest('p, li, td, th, h2, h3, pre, summary, figcaption, .neural-equation');
      if (last && block !== last) words.push('\n');
      last = block;
      words.push(n.textContent);
    }
    return { text: words.join(''), links: [...new Set([...document.querySelectorAll('.sdst-lesson a')].map(a => a.getAttribute('href')))] };
  });
  fs.writeFileSync(path.join(OUT, 'page.txt'), got.text);
  fs.writeFileSync(path.join(OUT, 'links.json'), JSON.stringify(got.links));
  const lab = id => page.locator(`#sdst-${id}-lab`);
  const say = async (id, name) => {
    await page.waitForTimeout(100);
    console.log(name, '|', (await lab(id).locator('.flow-readout').innerText()).replace(/\s+/g, ' '));
    await lab(id).screenshot({ path: path.join(OUT, `far-${width}-${name}.png`) });
  };
  const press = (id, text) => lab(id).locator('button', { hasText: text }).first().click();
  const slide = (id, k, v) => lab(id).locator('input[type=range]').nth(k).evaluate(set, v);
  await say('numbers', 'numbers-open');
  await press('numbers', 'one-sided'); await say('numbers', 'numbers-both-sides'); await press('numbers', 'one-sided');
  await press('numbers', 'forecast'); await say('numbers', 'numbers-no-forecast');
  await press('numbers', 'slow copy'); await say('numbers', 'numbers-no-forecast-no-slow'); await press('numbers', 'forecast'); await press('numbers', 'slow copy');
  await slide('numbers', 3, -0.3); await slide('numbers', 2, 0.1); await say('numbers', 'numbers-bad-start');
  await slide('numbers', 3, 0.1); await slide('numbers', 1, 0.1); await slide('numbers', 0, 0.9); await say('numbers', 'numbers-small-start');
  await slide('numbers', 2, 0.2); await slide('numbers', 3, 0.2); await say('numbers', 'numbers-large-enough');
  await slide('numbers', 1, 0.25); await say('numbers', 'numbers-too-much-decay');
  await slide('numbers', 1, 0); await slide('numbers', 0, 1); await press('numbers', 'forecast'); await say('numbers', 'numbers-perfect-agreement');
  for (const id of ['parts', 'pushes']) {
    const n = await lab(id).locator('.flow-choice button').count();
    for (let k = 0; k < n; k++) { await lab(id).locator('.flow-choice button').nth(k).click(); await say(id, `${id}-${k}`); }
  }
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });

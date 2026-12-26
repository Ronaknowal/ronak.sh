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
  await page.goto(base + '/learn/topic/barlow-twins-vicreg-redundancy-reduction-methods', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.ssld-lesson');
  for (let i = 0; i < 60; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(30); }
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  await page.waitForTimeout(3500);
  const wide = await page.evaluate(() => {
    const edge = document.querySelector('.ssld-lesson').getBoundingClientRect().right + 1;
    const tables = [...document.querySelectorAll('.ssld-lesson table')];
    return { page: [document.documentElement.scrollWidth, innerWidth], tables: tables.length, cut: tables.filter(t => t.getBoundingClientRect().right > edge).map(t => t.caption?.textContent.slice(0, 50) + ' ' + Math.round(t.getBoundingClientRect().right - edge)) };
  });
  console.log(width, 'late fonts', late, JSON.stringify(wide));
  // text and links of the page, for check_claims.py; opened details included, drawings and hidden formulas left out
  const got = await page.evaluate(() => {
    const words = [], walk = document.createTreeWalker(document.querySelector('.ssld-lesson'), NodeFilter.SHOW_TEXT);
    let last = null;
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n.parentElement.closest('.katex-mathml, svg')) continue;
      const block = n.parentElement.closest('p, li, td, th, h2, h3, pre, summary, figcaption, .neural-equation');
      if (last && block !== last) words.push('\n');
      last = block;
      words.push(n.textContent);
    }
    return { text: words.join(''), links: [...new Set([...document.querySelectorAll('.ssld-lesson a')].map(a => a.getAttribute('href')))] };
  });
  fs.writeFileSync(path.join(OUT, 'page.txt'), got.text);
  fs.writeFileSync(path.join(OUT, 'links.json'), JSON.stringify(got.links));
  const lab = id => page.locator(`#ssld-${id}-lab`);
  const say = async (id, name) => {
    await page.waitForTimeout(100);
    console.log(name, '|', (await lab(id).locator('.flow-readout').innerText()).replace(/\s+/g, ' '));
    await lab(id).screenshot({ path: path.join(OUT, `far-${width}-${name}.png`) });
  };
  const press = (id, text) => lab(id).locator('button', { hasText: text }).first().click();
  await press('rules', 'must vary'); await say('rules', 'rules-101');
  await press('rules', 'alike'); await say('rules', 'rules-100');
  await press('rules', 'must match'); await say('rules', 'rules-000');
  await press('rules', 'must vary'); await say('rules', 'rules-010');
  await press('rules', 'alike'); await say('rules', 'rules-011');
  await press('rules', 'must match'); await press('rules', 'alike'); await say('rules', 'rules-110');
  await press('table', 'copies'); await say('table', 'table-copy');
  await press('table', 'always 1'); await say('table', 'table-constant');
  await press('table', 'start again');
  await lab('table').locator('input[type=range]').evaluate(set, -3); await say('table', 'table-changed');
  for (const [w, o] of [[0, 0], [5, 0], [5, 10], [0, 10], [2, 5]]) {
    await lab('width').locator('input[type=range]').nth(0).evaluate(set, w);
    await lab('width').locator('input[type=range]').nth(1).evaluate(set, o);
    await say('width', `width-${w}-${o}`);
  }
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });

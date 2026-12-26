// node late_and_far.cjs <base url> <width> <folder for pictures> : fonts arrive 2.5 s late; pictures of far lab states and of the tables
const { chromium } = require(process.env.PLAYWRIGHT);
const [base, W, OUT] = process.argv.slice(2);
const measure = () => {
  const o = [];
  if (document.documentElement.scrollWidth > innerWidth) o.push('page scrolls sideways');
  for (const s of document.querySelectorAll('.sslc-canvas svg')) {
    const r = s.getBoundingClientRect();
    for (const t of s.querySelectorAll('text')) {
      const q = t.getBoundingClientRect();
      if (q.width && (q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 2 || q.bottom > r.bottom + 2)) o.push('outside ' + t.textContent);
    }
  }
  return o;
};
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: +W, height: 900 } });
  let late = 0;
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.route(u => /woff|ttf/.test(u.href), async r => { late++; await new Promise(k => setTimeout(k, 2500)); await r.continue().catch(() => {}); });
  await p.goto(base + '/learn/topic/contrastive-learning-simclr-moco-infonce-loss', { waitUntil: 'load', timeout: 60000 });
  await p.waitForSelector('.sslc-canvas svg');
  await p.waitForTimeout(6000);
  console.log('width', W, 'late files', late, 'faults', await p.evaluate(measure));
  const ranges = await p.$$('input[type=range]');
  const set = async (i, key) => { await ranges[i].focus(); await p.keyboard.press(key); };
  await set(0, 'End');
  await p.getByRole('button', { name: 'too timid', exact: true }).click();
  await p.getByRole('button', { name: 'look-alikes out', exact: true }).click();
  await set(1, 'Home');
  await set(2, 'End');
  await p.getByRole('button', { name: '0', exact: true }).click();
  await p.waitForTimeout(400);
  console.log('far states, faults', await p.evaluate(measure));
  let n = 0;
  for (const r of [ranges[0], ranges[1]]) {
    const box = await r.evaluateHandle(e => { let q = e; while (q.parentElement && !q.querySelector('.sslc-canvas')) q = q.parentElement; return q; });
    await box.asElement().screenshot({ path: `${OUT}/far${n++}-${W}.png` });
  }
  n = 0;
  await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  for (const e of await p.$$('table')) if (await e.isVisible()) await e.screenshot({ path: `${OUT}/table${n++}-${W}.png` });
  console.log('tables', n, 'errors', errors);
  await b.close();
})();

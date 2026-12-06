// Extra checks: caret context, rental count extremes (CHECK from tcheck.cjs), and screenshots at 390.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const src = fs.readFileSync(path.join(__dirname, 'tcheck.cjs'), 'utf8');
const CHECK = src.slice(src.indexOf('const CHECK = `') + 15, src.indexOf('}`;') + 1);
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:7097/learn/topic/titans-multi-memory-architecture', { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { await page.evaluate(() => scrollBy(0, innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(1500);
  const out = {};
  out.caret = await page.evaluate(() => { const t = document.querySelector('main').innerText; const r = []; let i = -1; while ((i = t.indexOf('^', i + 1)) >= 0) r.push(t.slice(Math.max(0, i - 40), i + 20)); return r; });
  const lab = await page.$('#titans-rental-edit'); await lab.scrollIntoViewIfNeeded();
  out.rental = {};
  for (const v of ['0', '20000', '1']) {
    await lab.evaluate((e, v) => { const n = e.querySelector('input[type=number]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(n, v); n.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    for (const opt of [0, 1, 183, 365]) {
      await lab.evaluate((e, o) => { const s = e.querySelector('select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, s.options[o].value); s.dispatchEvent(new Event('change', { bubbles: true })); }, opt);
      await lab.evaluate((e, v) => { const n = e.querySelector('input[type=number]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(n, v); n.dispatchEvent(new Event('input', { bubbles: true })); }, v);
      await page.waitForTimeout(300);
      const r = await lab.evaluate((e, s) => (0, eval)(s)(e), CHECK);
      const text = await lab.evaluate(e => e.innerText);
      out.rental[`${v}@${opt}`] = { issues: r, bad: (text.match(/\b(undefined|NaN|Infinity|null|nonfinite)\b/) || [])[0] || null };
    }
  }
  const insp = await page.$('#titans-rental-inspect'); await insp.scrollIntoViewIfNeeded();
  out.inspect = {};
  for (const v of ['365', '372', '548', '730']) {
    await insp.evaluate((e, v) => { const n = e.querySelector('input[type=number]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(n, v); n.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await page.waitForTimeout(200);
    out.inspect[v] = await insp.evaluate((e, s) => (0, eval)(s)(e), CHECK);
  }
  fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  const figs = await page.$$('main figure');
  for (let i = 0; i < figs.length; i++) { await figs[i].scrollIntoViewIfNeeded(); await figs[i].screenshot({ path: path.join(__dirname, 'shots', `390-${String(i).padStart(2, '0')}.png`) }).catch(() => {}); }
  out.figures = figs.length;
  fs.writeFileSync(path.join(__dirname, 'extra.json'), JSON.stringify(out, null, 1));
  await ctx.close();
})();

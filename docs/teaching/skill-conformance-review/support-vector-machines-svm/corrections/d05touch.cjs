// D05 (and D02) label boxes expanded by 2 px must not intersect, across the angle/offset/scale extremes, at three widths.
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2];
const CHECK = (root) => { const out = []; root.querySelectorAll('svg.svm-flow-scene').forEach((svg, si) => { const b = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() }));
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const a = b[i].r, c = b[j].r, g = 2; if (Math.min(a.right, c.right) + g > Math.max(a.left, c.left) && Math.min(a.bottom, c.bottom) + g > Math.max(a.top, c.top) && Math.min(a.right, c.right) - Math.max(a.left, c.left) > -g && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > -g) { const gx = Math.max(a.left, c.left) - Math.min(a.right, c.right), gy = Math.max(a.top, c.top) - Math.min(a.bottom, c.bottom); out.push(`svg${si} ${b[i].t}|${b[j].t} gap ${Math.max(gx, gy).toFixed(1)}`); } } }); return out; };
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge', headless: true });
  for (const [w, h] of [[390, 844], [768, 1024], [1280, 900]]) {
    const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: h });
    await page.goto(`http://localhost:${port}/learn/topic/support-vector-machines-svm`, { waitUntil: 'load' });
    for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(20); if (d) break; }
    await page.waitForSelector('[data-svm-drawing="D42"]', { timeout: 60000 });
    const d02 = await page.$('[data-svm-drawing="D02"]'), d05 = await page.$('[data-svm-drawing="D05"]');
    const ranges = await d02.$$('input[type=range]'); const vals = [];
    for (const r of ranges) vals.push(await r.evaluate(e => [e.min, e.max, e.value, e.step]));
    const set = async (i, v) => ranges[i].evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
    let states = 0; const bad = new Set();
    const grid = i => { const [mn, mx, df, st] = vals[i].map(Number); return [mn, mx, df, ...(i === 1 ? [-.4, .4] : i === 0 ? [-20, 20] : [])]; };
    for (const a of grid(0)) for (const o of grid(1)) for (const s of grid(2)) { await set(0, a); await set(1, o); await set(2, s); await page.waitForTimeout(30); states++;
      for (const [name, root] of [['D02', d02], ['D05', d05]]) for (const x of await root.evaluate(CHECK)) bad.add(`${name} a=${a} o=${o} s=${s}: ${x}`); }
    console.log(w, 'states', states, 'touching', bad.size); const kinds = {}; for (const x of bad) { const k = x.replace(/^.*?: svg0 /, '').replace(/ gap.*/, ''); kinds[k] = (kinds[k] || 0) + 1; } console.log('  ', JSON.stringify(kinds)); [...bad].filter(x => !x.includes('x₂|3')).forEach(x => console.log('  ', x));
    await page.close();
  }
  await ctx.close();
})();

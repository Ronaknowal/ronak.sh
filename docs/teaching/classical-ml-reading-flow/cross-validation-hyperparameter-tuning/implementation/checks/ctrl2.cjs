// node ctrl2.cjs <width> <out.json> : for every control in every figure.an-figure: operate it (number -> max, or min if already max; select -> another option; checkbox/button -> click),
// find svgs / .an-drawing elements in the SAME figure whose markup changed, distance from the control to the nearest changed one. Restores number/select values.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [wArg, outFile] = process.argv.slice(2); const w = Number(wArg); const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:7020/learn/topic/cross-validation-hyperparameter-tuning', { waitUntil: 'load' });
  for (let i = 0; i < 500; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d) break; }
  await page.waitForTimeout(1000);
  const ids = await page.evaluate(() => [...document.querySelectorAll('[data-lab], figure.cv-figure')].filter((f) => f.querySelector('.flow-controls, .cv-excerpt')).map((f) => f.dataset.lab || f.dataset.drawing));
  const results = [];
  for (const id of ids) {
    const sel = id.startsWith('L') ? `[data-lab="${id}"]` : `figure.cv-figure[data-drawing="${id}"]`;
    const n = await page.evaluate((sel) => document.querySelectorAll(`${sel} .flow-controls input, ${sel} .flow-controls select, ${sel} .flow-controls button, ${sel} .cv-excerpt button`).length, sel);
    for (let k = 0; k < n; k++) {
      const snap = () => page.evaluate((sel) => [...document.querySelector(sel).querySelectorAll('svg')].map((s) => s.innerHTML), sel);
      const before = await snap();
      const info = await page.evaluate(([sel, k]) => {
        const el = document.querySelectorAll(`${sel} .flow-controls input, ${sel} .flow-controls select, ${sel} .flow-controls button, ${sel} .cv-excerpt button`)[k];
        el.setAttribute('data-c2', 'x');
        return { tag: el.tagName, type: el.type, label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40), value: el.value, min: el.getAttribute('min'), max: el.getAttribute('max'), disabled: el.disabled };
      }, [sel, k]);
      const h = await page.$('[data-c2="x"]');
      if (info.disabled || /^(copy|download)/i.test(info.label)) { await h.evaluate((e) => e.removeAttribute('data-c2')); continue; }
      let restore = null;
      try {
        if (info.tag === 'SELECT') { const o = await h.evaluate((e) => [...e.options].find((o) => o.value !== e.value && !o.disabled)?.value); if (o != null) await h.selectOption(o); restore = async () => h.selectOption(info.value).catch(() => {}); }
        else if (info.type === 'number') { const v = info.max !== null && info.value !== info.max ? info.max : (info.min ?? '0'); await h.fill(String(v)); restore = async () => h.fill(info.value).catch(() => {}); }
        else if (info.tag === 'BUTTON' && /^reset/i.test(info.label)) {
          const first = await page.$(`${sel} .flow-controls input[type=number]`); if (first) { const fv = await first.evaluate((e) => [e.value, e.getAttribute('max'), e.getAttribute('min')]); await first.fill(String(fv[1] && fv[0] !== fv[1] ? fv[1] : fv[2] ?? '0')); await page.waitForTimeout(150); before.splice(0, before.length, ...(await snap())); }
          await h.click();
        } else await h.click();
      } catch (e) { results.push({ id, ...info, note: 'fail ' + String(e).slice(0, 60) }); continue; }
      await page.waitForTimeout(200);
      const m = await page.evaluate(([sel, before]) => {
        const f = document.querySelector(sel); const el = document.querySelector('[data-c2="x"]');
        const c = el ? el.getBoundingClientRect() : null; if (!c) return { distance: null, note: 'control gone' };
        const all = [...f.querySelectorAll('svg')];
        const changed = all.length === before.length ? all.filter((d, i) => d.innerHTML !== before[i]) : all.filter((d) => !before.includes(d.innerHTML));
        if (!changed.length) return { distance: null, changed: 0 };
        const best = changed.map((d) => { const r = d.getBoundingClientRect(); return { d: r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0, what: d.tagName + '.' + String(d.className.baseVal ?? d.className).slice(0, 24) + ' ' + (d.getAttribute('aria-label') || '').slice(0, 30) }; }).sort((a, b) => a.d - b.d)[0];
        return { distance: Math.round(best.d), changed: changed.length, nearest: best.what };
      }, [sel, before]);
      results.push({ id, ...info, ...m });
      if (restore) { await restore(); await page.waitForTimeout(100); }
      await page.evaluate(() => document.querySelectorAll('[data-c2]').forEach((e) => e.removeAttribute('data-c2')));
    }
  }
  fs.writeFileSync(outFile, JSON.stringify({ w, H, errors, results }, null, 1));
  const over = results.filter((r) => r.distance > H), none = results.filter((r) => r.distance == null);
  console.log('width', w, 'figures', ids.length, 'controls', results.length, 'over', over.length, 'none', none.length, 'errors', errors.length);
  over.forEach((r) => console.log(' OVER', r.id, r.label, r.distance, r.nearest));
  none.forEach((r) => console.log(' NONE', r.id, r.label, r.note || ''));
  results.filter((r) => r.distance != null).sort((a, b) => b.distance - a.distance).slice(0, 6).forEach((r) => console.log(' top', r.id, r.label, r.distance, r.nearest));
  await ctx.close();
})();

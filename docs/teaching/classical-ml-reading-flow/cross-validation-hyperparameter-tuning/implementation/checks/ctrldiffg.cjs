// Generalized from ens/ctrldiff.cjs.
// node ctrldiffg.cjs <topic> <width> <figureSel> <controlSel> <drawingSel> <out.json>
// For every control inside every figure: operate it, diff the markup of every drawing on the page,
// and measure the control's vertical distance to the nearest drawing whose markup changed
// (preferring changed drawings inside the same figure). Reports controls over one screen and controls that changed no drawing.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [topic, wArg, FIG, CTRL, DRAW, outFile] = process.argv.slice(2);
const w = Number(wArg);
const screen = w === 390 ? 844 : w === 768 ? 1024 : 900;
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: screen });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto('http://127.0.0.1:7020/learn/topic/' + topic, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 20) break; }
  await page.waitForTimeout(1000);
  const snapshot = () => page.evaluate((D) => [...document.querySelectorAll(D)].map((e) => e.innerHTML), DRAW);
  const results = [];
  const figures = await page.$$(FIG);
  for (const figure of figures) {
    const job = await figure.evaluate((f) => (f.getAttribute('aria-label') || [...f.attributes].filter((a) => a.name.startsWith('data-')).map((a) => a.value).join(' ') || (f.querySelector('figcaption,p,h3') || {}).textContent || f.className || '').toString().slice(0, 50));
    const count = (await figure.$$(CTRL)).length;
    for (let k = 0; k < count; k++) {
      const control = (await figure.$$(CTRL))[k];
      if (!control) continue;
      const info = await control.evaluate((el) => ({ original: el.value, tag: el.tagName, type: el.type, disabled: el.disabled, label: (el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent || el.type || '').trim().slice(0, 40) }));
      if (info.disabled) { results.push({ job, ...info, distance: null, note: 'disabled' }); continue; }
      if (/^(copy|download)/i.test(info.label)) continue;
      const rect0 = await control.evaluate((el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; });
      const before = await snapshot();
      try {
        if (info.tag === 'SELECT') {
          await control.evaluate((el) => { const options = [...el.options].filter((o) => !o.disabled); const next = options.find((o) => o.value !== el.value); if (next) { el.value = next.value; el.dispatchEvent(new Event('change', { bubbles: true })); } });
        } else if (info.type === 'range') {
          await control.evaluate((el) => { const target = Number(el.value) === Number(el.max) ? el.min : el.max; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, target); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
        } else if (info.type === 'checkbox' || info.type === 'radio' || info.tag === 'BUTTON') {
          if (/^reset/i.test(info.label)) {
            // change the first non-button control first so that Reset has something to undo
            const first = (await figure.$$(CTRL + ':not(button)'))[0];
            if (first) await first.evaluate((el) => { if (el.tagName === 'SELECT') { const o = [...el.options].find((x) => !x.disabled && x.value !== el.value); if (o) { el.value = o.value; el.dispatchEvent(new Event('change', { bubbles: true })); } } else if (el.type === 'range') { const t = Number(el.value) === Number(el.max) ? el.min : el.max; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, t); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } else if (el.type === 'checkbox' || el.type === 'radio') el.click(); else { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String((Number(el.value) || 0) + 1)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } });
            await page.waitForTimeout(150);
            const b2 = await snapshot(); before.splice(0, before.length, ...b2);
          }
          await control.evaluate((el) => el.click());
        } else {
          const value = await control.inputValue();
          const changed = /\d/.test(value) ? value.replace(/-?\d+(\.\d+)?/, (m) => String(Number(m) / 2 || 0.1)) : value + ', B';
          await control.fill(changed); await control.press('Tab').catch(() => {});
        }
      } catch (e) { results.push({ job, ...info, distance: null, note: 'could not operate: ' + String(e).slice(0, 60) }); continue; }
      await page.waitForTimeout(200);
      const measured = await page.evaluate(([el, before, D, F, figEl, rect0]) => {
        const all = [...document.querySelectorAll(D)];
        const fig = (el.isConnected && el.closest(F)) || figEl;
        const c = el.isConnected ? el.getBoundingClientRect() : { top: rect0.top - scrollY, bottom: rect0.bottom - scrollY };
        let changed = all.length === before.length ? all.filter((d, i) => d.innerHTML !== before[i]) : all.filter((d) => !before.includes(d.innerHTML));
        const own = changed.filter((d) => fig.contains(d));
        if (own.length) changed = own;
        if (!changed.length) return { distance: null, changed: 0 };
        const best = changed.map((d) => { const r = d.getBoundingClientRect(); return { d: r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0, top: r.top, tag: d.tagName + '.' + String(d.className.baseVal ?? d.className).slice(0, 20) }; }).sort((a, b) => a.d - b.d)[0];
        return { distance: Math.round(best.d), changed: changed.length, nearest: best.tag };
      }, [control, before, DRAW, FIG, figure, rect0]);
      results.push({ job, ...info, ...measured });
      if (info.tag === 'SELECT') { await control.evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }, info.original); await page.waitForTimeout(100); }
      if (info.type === 'range') { await control.evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, info.original); await page.waitForTimeout(100); }
    }
  }
  const over = results.filter((r) => r.distance !== null && r.distance > screen);
  const none = results.filter((r) => r.distance === null);
  fs.writeFileSync(outFile, JSON.stringify({ topic, width: w, screen, errors, results }, null, 1));
  console.log('width', w, 'screen', screen, 'controls', results.length, 'over one screen', over.length, 'changed no drawing', none.length, 'errors', errors.length);
  over.forEach((r) => console.log('  OVER', r.job, '|', r.label, r.distance));
  none.forEach((r) => console.log('  NONE', r.job, '|', r.label, r.note || ''));
  results.filter((r) => r.distance !== null).sort((a, b) => b.distance - a.distance).slice(0, 8).forEach((r) => console.log('  top', r.job, '|', r.label, '|', r.distance, r.nearest));
  await ctx.close();
})();

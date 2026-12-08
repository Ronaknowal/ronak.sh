// node ctrlgap2.cjs <topic> <width> <out.json> [profile32|profile16]
// Control-distance rule: for every control inside a figure, operate it (select: every option; range: both ends; checkbox/radio/button: click),
// and measure, AFTER operating, the gap from the control to the nearest edge of EVERY element that changed:
// top-level svg, table, tr, figcaption, p, li, output, [aria-live], pre, dd, and leaf div/span blocks with text.
const fs = require('fs'), path = require('path'); const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [topic, wArg, out, prof] = process.argv.slice(2); const w = +wArg; const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, prof || 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await page.goto('http://localhost:7142/learn/topic/' + topic, { waitUntil: 'load' });
  for (let i = 0; i < 500; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2 }); await page.waitForTimeout(60); if (d && i > 20) break }
  await page.waitForTimeout(1500);
  for (let k = 0; k < 40; k++) {
    const left = await page.evaluate(async () => { const els = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && /^Loading recorded|^Loading/.test((e.textContent||'').trim())); for (const e of els) { e.scrollIntoView(); await new Promise(r => setTimeout(r, 700)); } return els.length; });
    if (!left) break; await page.waitForTimeout(800);
  }
  const font = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  console.log('debug', await page.evaluate(() => [location.href, document.querySelectorAll('main figure').length, document.querySelectorAll('main input,main select,main button').length, document.documentElement.scrollHeight].join(' ')));
  const n = await page.evaluate(() => {
    const c = [...document.querySelectorAll('main input, main select, main button, main textarea, main [role=slider]')]
      .filter(e => e.getBoundingClientRect().height > 0 && e.closest('figure') && !/^(copy|download)/i.test((e.textContent || e.getAttribute('aria-label') || '').trim()) && !e.closest('pre,[class*=code],details,nav,header,footer,summary,[class*=lesson-opening],[class*=ending],[class*=toc]'));
    c.forEach((e, i) => e.setAttribute('data-rv', i)); return c.length;
  });
  const res = [];
  for (let i = 0; i < n; i++) {
    const r = await page.evaluate(async (i) => {
      const SEL = 'main svg, main .rlvr-table-wrap, main figcaption, main p, main .rlvr-bars, main .rlvr-tokens, main .rlvr-raw, main .rlvr-grid, main .rlvr-subsets, main summary, main .rlvr-columns';
      const blocks = () => [...document.querySelectorAll(SEL)].filter(e => {
        if (e.tagName === 'svg' && e.parentElement.closest('svg')) return false;
        if (e.tagName === 'svg' && !e.classList.contains('rlvr-svg')) return false;
        if (e.parentElement.closest('.rlvr-table-wrap, .rlvr-bars, .rlvr-tokens, .rlvr-grid, .rlvr-subsets')) return false;
        if (e.tagName === 'P' && e.closest('.rlvr-table-wrap')) return false;
        return true;
      });
      const el = document.querySelector(`[data-rv="${i}"]`); if (!el) return { i, gone: true };
      const lab = el.closest('figure') || el.closest('section,div');
      const figTitle = (lab && (lab.getAttribute('aria-label') || (lab.querySelector('figcaption') || {}).textContent || lab.id)) || '';
      const label = (el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent || el.type || '').trim().replace(/\s+/g, ' ').slice(0, 50);
      if (el.disabled) return { i, fig: figTitle.slice(0, 60), label, disabled: true };
      const norm = s => s.replace(/ data-rv="\d+"/g, '');
      const snap = () => { const b = blocks(); return { b, h: b.map(e => norm(e.outerHTML)) }; };
      const set = (e, v) => { Object.getOwnPropertyDescriptor((e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : e.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement).prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })) };
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const tag = el.tagName; const orig = el.value;
      const actions = [];
      if (tag === 'SELECT') { for (const o of el.options) if (!o.disabled && o.value !== orig) actions.push(() => set(el, o.value)); }
      else if (el.type === 'range' || el.getAttribute('role') === 'slider') { if (el.type === 'range') { actions.push(() => set(el, el.min)); actions.push(() => set(el, el.max)); } }
      else if (el.type === 'number') { actions.push(() => set(el, el.min !== '' ? el.min : String(-1e3))); actions.push(() => set(el, el.max !== '' ? el.max : String(1e3))); }
      else if (tag === 'BUTTON' || el.type === 'checkbox' || el.type === 'radio') actions.push(() => el.click());
      else if (tag === 'TEXTAREA' || el.type === 'text') actions.push(() => set(el, orig + ' x'));
      let worst = { gap: 0 }; const all = []; let changedAny = 0;
      for (const act of actions) {
        const s0 = snap();
        act(); await wait(250);
        if (!el.isConnected) { all.push({ note: 'control removed' }); break; }
        const s1 = snap();
        const c = el.getBoundingClientRect();
        const before = new Set(s0.h);
        s1.b.forEach((e, k) => {
          if (before.has(s1.h[k])) return;
          const r = e.getBoundingClientRect(); if (!r.height && !r.width) return;
          changedAny++;
          const gap = Math.round(r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0);
          const item = { gap, k: e.tagName + '.' + String(e.getAttribute('class') || '').slice(0, 30), own: !!(lab && lab.contains(e)), txt: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').slice(0, 50) };
          if (gap > worst.gap) worst = item; if (gap >= innerHeight * 0.75) all.push(item);
        });
      }
      // restore
      if (el.isConnected) { if (tag === 'SELECT' || el.type === 'range' || el.type === 'number' || el.type === 'text' || tag === 'TEXTAREA') set(el, orig); else if (el.type === 'checkbox') el.click(); }
      await wait(150);
      return { i, fig: figTitle.trim().slice(0, 60), label, tag: tag + (el.type ? ':' + el.type : ''), actions: actions.length, changed: changedAny, worst, far: all.slice(0, 8) };
    }, i).catch(e => ({ i, err: String(e).slice(0, 120) }));
    res.push(r);
  }
  fs.writeFileSync(out, JSON.stringify({ width: w, font, errors: errs, res }, null, 1));
  console.log('width', w, 'font', font, 'controls', n, 'pageerrors', errs.length, errs[0] || '');
  for (const r of res) {
    if (r.err || r.gone) { console.log('  ??', JSON.stringify(r)); continue }
    if (r.disabled) continue;
    const flag = !r.changed ? 'NOCHANGE' : r.worst.gap >= H ? 'FAR' : r.worst.gap >= H * 0.75 ? 'near-limit' : '';
    if (flag) console.log(`  ${flag} [${r.i}] "${r.fig}" | ${r.label} | worst ${r.worst.gap} ${r.worst.k} "${r.worst.txt || ''}"`);
  }
  const mx = res.filter(r => r.worst).reduce((a, r) => r.worst.gap > a.worst.gap ? r : a, { worst: { gap: 0 } });
  console.log('max gap', mx.worst.gap, mx.fig, '|', mx.label);
  await ctx.close();
})();

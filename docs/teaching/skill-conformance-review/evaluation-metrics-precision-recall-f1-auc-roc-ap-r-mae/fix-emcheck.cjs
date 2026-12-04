// node labelcheck.cjs <width> : stroke-through-label, label overlap, label size and label-outside checks
// on every topic SVG at default, then every lab driven through select options, slider ends, typed extremes and buttons.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]);
const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg')];
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width) continue;
    if (svg.closest('button')) continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 50);
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM() ? Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b) : 1); return { t, r, s: t.textContent.trim(), fs }; }).filter((x) => x.r.width > 0 && getComputedStyle(x.t).visibility !== 'hidden' && getComputedStyle(x.t).opacity !== '0');
    for (const x of texts) {
      if (x.fs < 11.95) out.push(`small ${x.fs.toFixed(1)}px "${x.s.slice(0, 20)}" in ${name}`);
      if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside "${x.s.slice(0, 20)}" in ${name}`);
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push(`overlap "${texts[i].s.slice(0, 15)}"|"${texts[j].s.slice(0, 15)}" in ${name}`);
    }
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter((m) => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && c.visibility !== 'hidden' && c.display !== 'none' && parseFloat(c.strokeOpacity) > 0.05 && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
    for (const m of marks) {
      let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
      const ctm = m.getScreenCTM(); if (!ctm || !len) continue;
      const scale = Math.hypot(ctm.a, ctm.b);
      const step = Math.max(0.5 / scale, len / 4000);
      const sw = parseFloat(getComputedStyle(m).strokeWidth) * scale / 2;
      const hit = new Map();
      for (let s = 0; s <= len; s += step) {
        const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
        for (const tx of texts) {
          const r = tx.r; const iy = r.height * 0.2; // core glyph band: drop 20% top/bottom of em box
          if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1);
        }
      }
      for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName}${m.getAttribute('class') ? '.' + m.getAttribute('class') : ''} through "${s.slice(0, 25)}" (${n}) in ${name}`);
    }
    // filled shapes over text: any filled rect/circle/path/polygon whose box overlaps a label's core glyph band,
    // unless the shape fully contains the label (a box drawn behind its own text)
    const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter((m) => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && c.visibility !== 'hidden' && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
    for (const m of fills) {
      const b = m.getBoundingClientRect(); if (!b.width || !b.height) continue;
      for (const tx of texts) {
        const r = tx.r; const iy = r.height * 0.2; const top = r.top + iy, bot = r.bottom - iy;
        const ox = Math.min(b.right, r.right - 1) - Math.max(b.left, r.left + 1), oy = Math.min(b.bottom, bot) - Math.max(b.top, top);
        const contains = b.left <= r.left && b.right >= r.right && b.top <= top && b.bottom >= bot;
        if (ox > 0.5 && oy > 0.5 && !contains) out.push(`fill ${m.tagName} over "${tx.s.slice(0, 25)}" (${ox.toFixed(1)}x${oy.toFixed(1)}) in ${name}`);
      }
    }
  }
  const text = root.innerText || '';
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return [...new Set(out)];
};
// Appended to check-core.cjs (the labelcheck-fill CHECK).
// node emcheck.cjs <width> [profile]: page-level label/stroke/fill checks on every drawing, then each lab swept
// as a grid (every select option x slider at 0, 1/4, 1/2, 3/4, 1; step buttons through every block; every swap),
// smallest label size, marks outside their svg, sideways scrollers, drawing-to-controls gap and per-control
// distance to the drawing it changes.
const TOPIC = 'evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae';
(async () => {
  const prof = process.argv[3] || 'profile32';
  const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, prof), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto('http://localhost:7032/learn/topic/' + TOPIC, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const src = '(' + CHECK.toString() + ')';
  const EXTRA = `((root) => {
    const out = []; let min = 99;
    const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg')];
    for (const svg of svgs) {
      const sr = svg.getBoundingClientRect(); if (sr.width < 40 || svg.closest('button')) continue;
      svg.querySelectorAll('text').forEach((t) => { if (!t.textContent.trim()) return; const c = t.getScreenCTM(); min = Math.min(min, parseFloat(getComputedStyle(t).fontSize) * (c ? Math.hypot(c.a, c.b) : 1)); });
      svg.querySelectorAll('circle,rect,path,line,polyline,polygon').forEach((m) => { const r = m.getBoundingClientRect(); if (r.left < sr.left - 1.5 || r.right > sr.right + 1.5 || r.top < sr.top - 1.5 || r.bottom > sr.bottom + 1.5) out.push('mark outside ' + m.tagName + ' in ' + (svg.getAttribute('aria-label') || '').slice(0, 40)); });
    }
    return { out: [...new Set(out)], min };
  })`;
  const res = { width: w, page: {}, labs: [], gaps: [], controls: [], scrollers: [], errors };
  res.page = await page.evaluate(([src, EXTRA]) => {
    const f = eval(src), g = eval(EXTRA); const all = []; let n = 0, min = 99;
    document.querySelectorAll('main svg').forEach((s) => {
      if (s.parentElement.closest('svg') || s.closest('button') || s.getBoundingClientRect().width < 40) return;
      n++; all.push(...f(s).filter((x) => !x.startsWith('literal'))); const e = g(s); all.push(...e.out); min = Math.min(min, e.min);
    });
    return { svgs: n, minLabel: +min.toFixed(2), issues: [...new Set(all)], pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  }, [src, EXTRA]);
  res.scrollers = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0; }).map((e) => (e.className && e.className.baseVal === undefined ? e.className : e.tagName) + ' ' + e.scrollWidth + '/' + e.clientWidth));
  console.log(w, 'page svgs', res.page.svgs, 'minLabel', res.page.minLabel, 'issues', res.page.issues.length, 'overflow', res.page.pageOverflow, 'scrollers', res.scrollers.length);
  res.page.issues.forEach((s) => console.log('   ', s));
  res.scrollers.forEach((s) => console.log('   scroller', s));
  const setVal = async (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const nLabs = (await page.$$('main section.lesson-lab')).length;
  for (let li = 0; li < nLabs; li++) {
    const root = () => page.$$('main section.lesson-lab').then((l) => l[li]);
    await (await root()).scrollIntoViewIfNeeded().catch(() => {});
    const label = await (await root()).evaluate((r) => r.dataset.investigation);
    const issues = []; let states = 0, min = 99; const readouts = new Set();
    const rec = async (what) => {
      await page.waitForTimeout(120); states++;
      const r = await (await root()).evaluate((r, [src, EXTRA]) => { const a = eval(src)(r); const e = eval(EXTRA)(r); return { a, e, txt: (r.querySelector('.em-readout') || {}).innerText || '' }; }, [src, EXTRA]);
      r.a.filter((s) => !(s === 'literal:undefined' && /undefined: no predicted positives|precision is undefined|0\/0, undefined/i.test(r.txt))).forEach((s) => issues.push(what + ' -> ' + s));
      r.e.out.forEach((s) => issues.push(what + ' -> ' + s)); min = Math.min(min, r.e.min); readouts.add(r.txt);
    };
    const sel = await (await root()).$('select');
    const options = sel ? await sel.evaluate((e) => [...e.options].map((o) => o.value)) : [null];
    for (const opt of options) {
      if (opt !== null) await (await (await root()).$('select')).selectOption(opt);
      const rng = await (await root()).$('input[type=range]');
      if (rng) {
        const [mn, mx, st] = await rng.evaluate((e) => [Number(e.min), Number(e.max), Number(e.step)]);
        for (const fr of [0, 0.25, 0.5, 0.75, 1]) { const v = Math.round((mn + fr * (mx - mn)) / st) * st; await setVal(rng, +v.toFixed(4)); await rec(`opt=${opt} range=${v.toFixed(2)}`); }
      }
      const next = await (await root()).$('button:has-text("Admit the next block")');
      if (next) {
        await (await (await root()).$('button:has-text("Back")')).click(); await rec(`opt=${opt} step0`);
        for (let q = 1; q < 12; q++) { const b = await (await root()).$('button:has-text("Admit the next block")'); if (await b.isDisabled()) break; await b.click(); await rec(`opt=${opt} step${q + 1}`); }
      }
      const swap = await (await root()).$('button:has-text("Swap")');
      if (swap) { await swap.click(); await rec(`swap ${opt}`); }
    }
    if (label === 'retrieval-shelf') { await (await (await root()).$('button:has-text("Reset")')).click(); for (const o of ['1', '2', '3', '4', '1', '3']) { await (await (await root()).$('select')).selectOption(o); await (await (await root()).$('button:has-text("Swap")')).click(); await rec('chain swap ' + o); } }
    const reset = await (await root()).$('button:has-text("Reset")'); if (reset) await reset.click();
    await page.waitForTimeout(150);
    // drawing-to-controls gap (first drawing above the controls)
    const gap = await (await root()).evaluate((r) => { const c = r.querySelector('.em-controls').getBoundingClientRect(); const pics = [...r.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 40 && s.getBoundingClientRect().top < c.top); const first = pics[0].getBoundingClientRect(); const last = Math.max(...pics.map((p) => p.getBoundingClientRect().bottom)); return { firstToControls: Math.round(c.top - first.bottom), lastToControls: Math.round(c.top - last), vh: +((c.top - first.bottom) / innerHeight).toFixed(2) }; });
    res.gaps.push({ lab: label, ...gap });
    res.labs.push({ lab: label, states, minLabel: +min.toFixed(2), issues: [...new Set(issues)], readoutSamples: [...readouts].slice(0, 4) });
    console.log(w, 'lab', label, 'states', states, 'minLabel', min.toFixed(2), 'issues', new Set(issues).size, 'gap', JSON.stringify(gap));
    [...new Set(issues)].slice(0, 15).forEach((s) => console.log('     ', s.slice(0, 200)));
  }
  // per-control: operate it, find drawings anywhere on the page whose markup changed, distance to the nearest one
  const controls = await page.$$('main section.lesson-lab .em-controls :is(input, select, button)');
  for (let k = 0; k < controls.length; k++) {
    const c = (await page.$$('main section.lesson-lab .em-controls :is(input, select, button)'))[k];
    await c.scrollIntoViewIfNeeded().catch(() => {});
    const before = await page.$$eval('main svg', (s) => s.map((e) => e.innerHTML));
    const info = await c.evaluate((e) => ({ tag: e.tagName, type: e.type, text: (e.innerText || e.getAttribute('aria-label') || e.closest('label')?.innerText || '').trim().slice(0, 30), disabled: e.disabled }));
    if (info.disabled) { res.controls.push({ ...info, note: 'disabled at default' }); continue; }
    if (info.tag === 'INPUT') { await setVal(c, await c.evaluate((e) => (Number(e.value) === Number(e.min) ? e.max : e.min))); }
    else if (info.tag === 'SELECT') { const v = await c.evaluate((e) => [...e.options].map((o) => o.value).find((v) => v !== e.value)); await c.selectOption(v); if (/swap/i.test(info.text)) await (await c.evaluateHandle((e) => e.closest('.em-controls').querySelector('button'))).click(); }
    else await c.click();
    await page.waitForTimeout(200);
    const after = await page.$$eval('main svg', (s) => s.map((e) => e.innerHTML));
    const changed = after.map((h, i) => (h !== before[i] ? i : -1)).filter((i) => i >= 0);
    const dist = await page.evaluate(([idx, k]) => { const ctl = [...document.querySelectorAll('main section.lesson-lab .em-controls :is(input, select, button)')][k].getBoundingClientRect(); const el = [...document.querySelectorAll('main section.lesson-lab .em-controls :is(input, select, button)')][k]; const sec = el.closest('section.lesson-lab'); const svgs = [...document.querySelectorAll('main svg')]; let best = Infinity; for (const i of idx) { if (!sec.contains(svgs[i])) continue; const r = svgs[i].getBoundingClientRect(); const d = r.bottom <= ctl.top ? ctl.top - r.bottom : r.top >= ctl.bottom ? r.top - ctl.bottom : 0; best = Math.min(best, d); } return best; }, [changed, k]);
    res.controls.push({ ...info, changedDrawings: changed.length, distance: Number.isFinite(dist) ? Math.round(dist) : null, screens: Number.isFinite(dist) ? +(dist / H).toFixed(2) : null });
    const rs = await c.evaluate((e) => { const b = e.closest('section').querySelector('.em-controls button:last-child'); return b ? b.textContent : ''; });
    await (await c.evaluateHandle((e) => [...e.closest('section').querySelectorAll('.em-controls button')].find((b) => /reset/i.test(b.textContent)))).click().catch(() => {});
    await page.waitForTimeout(100);
  }
  res.controls.forEach((c) => console.log(w, 'control', c.tag, c.text.replace(/\s+/g, ' '), 'changed', c.changedDrawings, 'distance', c.distance, c.screens, c.note || ''));
  console.log('errors', errors.length, errors.slice(0, 5));
  fs.writeFileSync(path.join(__dirname, `emcheck-${w}${prof === 'profile32' ? '-32' : ''}.json`), JSON.stringify(res, null, 1));
  await ctx.close();
})();

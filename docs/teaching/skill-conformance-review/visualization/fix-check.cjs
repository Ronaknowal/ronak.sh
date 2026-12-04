// node fix-check.cjs <width> [quick]
// Closure-style sweep of the Visualization lesson on http://localhost:7049 with a 32 px default font
// (persistent Edge profile in $PROFILE32 whose Default/Preferences sets default_font_size 32).
// Page: every drawing (label size, outside, overlap, stroke-through, fill-over), layout overflow,
// scrolling elements, mid-word breaks, clipped words, select option widths, author words, run-ons,
// raw notation, literal undefined/NaN, code file names, practice-leak phrases.
// Labs: every reachable state (histogram: eighth value 0..8 by 0.25 x both bin sets = 66;
// scales: 1..100 by 0.5 = 199), each checked with the same drawing checks and readout scans.
// Controls: operate each control, diff every drawing's markup, and measure the control against the
// drawing(s) it actually changed.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]);
const quick = process.argv[3] === 'quick';
const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
const CHECK = fs.readFileSync(path.join(__dirname, 'checkfn.js'), 'utf8');
const URL = 'http://localhost:7049/learn/topic/visualization';
const LEAKS = ['1, 3, 3, 6, 9', 'pandas.cut', '(0, 3]', '(3, 9]', '1000', 'decade', '√25', '2.064', '4.13', 'Twenty-five', '1/15', '2/15', '3/5', '4/5', 'mean ± SD”', '± 2 ', 'standard error of the mean'];

(async () => {
  const ctx = await chromium.launchPersistentContext(process.env.PROFILE32, { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelectorAll('main details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(500);
  const res = { width: w, errors };
  res.rootFont = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  res.page = await page.evaluate((src) => {
    const f = eval(src); const all = []; let n = 0, nt = 0, minFs = 99, minWhere = ''; const per = [];
    document.querySelectorAll('main svg').forEach((s) => { if (s.parentElement.closest('svg') || s.closest('.vz-key') || s.closest('button')) return; n++; nt += s.querySelectorAll('text').length; const r = f(s); all.push(...r.issues); per.push({ svg: (s.getAttribute('aria-label') || '').slice(0, 30), minFs: +r.minFs.toFixed(2) }); if (r.minFs < minFs) { minFs = r.minFs; minWhere = r.minWhere; } });
    return { svgs: n, texts: nt, minFs, minWhere, per, issues: [...new Set(all)] };
  }, CHECK);
  res.layout = await page.evaluate(() => {
    const out = { docScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrollers: [], wideSvg: [] };
    document.querySelectorAll('main *').forEach((e) => {
      const c = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && /(auto|scroll)/.test(c.overflowX)) out.scrollers.push(`${e.tagName}.${String(e.className.baseVal ?? e.className)}`.slice(0, 60) + ` ${e.scrollWidth}>${e.clientWidth}`);
    });
    document.querySelectorAll('main svg').forEach((s) => { const r = s.getBoundingClientRect(); if (r.right > document.documentElement.clientWidth + 0.5 || r.left < -0.5) out.wideSvg.push((s.getAttribute('aria-label') || '').slice(0, 40)); });
    out.tables = [...document.querySelectorAll('.vz-table-wrap')].map((t) => (t.querySelector('table') ? 'table' : 'cards') + ' sw ' + (t.querySelector('table') ? t.querySelector('table').scrollWidth : t.scrollWidth) + '/' + t.clientWidth);
    out.column = document.querySelector('.vz-lesson') ? Math.round(document.querySelector('.vz-lesson').getBoundingClientRect().width) : 0;
    out.svgSizes = [...document.querySelectorAll('main .vz-canvas svg')].map((s) => { const r = s.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
    return out;
  });
  res.wordBreaks = await page.evaluate(() => {
    const out = []; const main = document.querySelector('main');
    const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      const p = n.parentElement; if (!p || p.closest('pre,script,style,svg,.katex-mathml,.sr-only,.visually-hidden,.nt-lab-label')) continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)));
        if (tops.size > 1 && !/[-–—/]/.test(m[0])) out.push(m[0]);
      }
    }
    return [...new Set(out)];
  });
  res.clipped = await page.evaluate(() => {
    const W = document.documentElement.clientWidth; const out = [];
    const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (!n.textContent.trim()) continue;
      const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.nt-lab-label,option')) continue;
      const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      let scroller = null; const clips = [];
      for (let a = p; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll)/.test(c.overflowX)) { scroller = a; break; } if (/(hidden|clip)/.test(c.overflowX) || /(hidden|clip)/.test(c.overflowY)) clips.push(a); }
      if (scroller) continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect(); if (!b.width) continue;
        let why = '';
        if (b.right > W + 0.5 || b.left < -0.5) why = 'viewport';
        else for (const c of clips) { const cr = c.getBoundingClientRect(); if (b.right > cr.right + 1 || b.left < cr.left - 1 || (c.tagName.toLowerCase() !== 'svg' && (b.bottom > cr.bottom + 2 || b.top < cr.top - 2))) { why = 'clip ' + c.tagName + '.' + String(c.className.baseVal ?? c.className).slice(0, 30); break; } }
        if (why) out.push(m[0].slice(0, 30) + ' ' + why);
      }
    }
    return out.slice(0, 40);
  });
  res.selects = await page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d'); const out = []; let checked = 0;
    document.querySelectorAll('main select').forEach((sel) => {
      const cs = getComputedStyle(sel);
      canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const inner = sel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1.1 * parseFloat(cs.fontSize);
      for (const o of sel.options) { checked++; const tw = canvas.measureText(o.text).width; out.push({ option: o.text, text: Math.round(tw), room: Math.round(inner), fits: tw <= inner }); }
    });
    return { checked, options: out };
  });
  res.text = await page.evaluate((LEAKS) => {
    const main = document.querySelector('main'); const t = main.innerText;
    const banned = ['new', 'original', 'earlier', 'unchanged', 'retained', 'preserved', 'witness', 'supplied', 'accepted', 'fixture', 'fixtures', 'owns', 'own', 'author', 'manuscript', 'reviewed', 'executed', 'native', 'declared'];
    const hits = {}; banned.forEach((b) => { const m = t.match(new RegExp('[^\\n]{0,50}\\b' + b + '\\b[^\\n]{0,30}', 'gi')); if (m) hits[b] = m; });
    const hyphenMinus = [...t.matchAll(/(^|[\s(=,\[])-\d[\d.]*/g)].map((m) => m[0]);
    const lit = ['undefined', 'NaN', 'Infinity', 'null', '[object'].map((k) => [k, (t.match(new RegExp('[^\\n]{0,40}(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)[^\\n]{0,20}', 'g')) || [])]).filter((x) => x[1].length);
    const runons = [...t.matchAll(/\b[A-Za-z]*[a-z]{2,}\d+[A-Za-z]*\b|\d[a-z]{3,}\b|[,=+−][a-zA-Z0-9]|[a-z][A-Z][a-z]/g)].map((m) => t.slice(Math.max(0, m.index - 8), m.index + 8));
    const raw = [...t.matchAll(/[_^]|\\[a-z]+|\{[^}]*\}/g)].map((m) => t.slice(Math.max(0, m.index - 20), m.index + 20));
    const fileNames = [...document.querySelectorAll('main .lesson-code__filename, main [class*="filename"]')].map((e) => e.textContent.trim());
    const clone = main.cloneNode(true); clone.querySelectorAll('.lesson-ending--practice, pre, .lesson-code').forEach((e) => e.remove());
    document.body.appendChild(clone); clone.style.cssText = 'position:absolute;left:-99999px;width:800px';
    const body = clone.innerText + '\n' + [...document.querySelectorAll('main svg')].map((s) => (s.getAttribute('aria-label') || '') + ' ' + [...s.querySelectorAll('text')].map((x) => x.textContent).join(' ')).join('\n');
    clone.remove();
    const leaks = LEAKS.filter((p) => body.includes(p)).map((p) => [p, body.slice(Math.max(0, body.indexOf(p) - 40), body.indexOf(p) + 40)]);
    return { hits, hyphenMinus: [...new Set(hyphenMinus)], lit, runons: [...new Set(runons)].slice(0, 60), raw: raw.slice(0, 40), fileNames, leaks };
  }, LEAKS);

  // ------------------------------------------------------------ labs
  const setControl = (sel, value) => page.evaluate(([sel, value]) => {
    const el = document.querySelector(sel);
    const proto = Object.getPrototypeOf(el);
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }, [sel, value]);
  const labState = async (lab, what, issues, readouts, leakHits) => {
    await page.waitForTimeout(quick ? 15 : 25);
    const r = await page.evaluate(([lab, src, LEAKS]) => {
      const rt = document.querySelector(`[data-investigation="${lab}"]`); const f = eval(src); const all = []; let minFs = 99;
      rt.querySelectorAll('svg').forEach((s) => { if (s.closest('.vz-key')) return; const q = f(s); all.push(...q.issues); minFs = Math.min(minFs, q.minFs); });
      const t = rt.innerText; const svgText = [...rt.querySelectorAll('svg')].map((s) => (s.getAttribute('aria-label') || '') + ' ' + [...s.querySelectorAll('text')].map((x) => x.textContent).join(' ')).join(' ');
      const all2 = t + ' ' + svgText;
      const hm = [...all2.matchAll(/(^|[\s(=,\[])-\d[\d.]*/g)].map((m) => m[0]);
      const lit = ['undefined', 'NaN', 'Infinity', 'null', '[object'].filter((k) => new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(all2));
      const leaks = LEAKS.filter((p) => all2.includes(p));
      const doc = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return { issues: all, minFs, hm, lit, leaks, doc, readout: (rt.querySelector('.vz-readout') || {}).innerText };
    }, [lab, CHECK, LEAKS]);
    r.issues.forEach((s) => issues.push(what + ' -> ' + s));
    if (r.minFs < 12) issues.push(what + ' -> minFs ' + r.minFs);
    r.hm.forEach((s) => issues.push(what + ' -> hyphen-minus ' + s));
    r.lit.forEach((s) => issues.push(what + ' -> literal ' + s));
    if (r.doc > 0) issues.push(what + ' -> page overflow ' + r.doc);
    r.leaks.forEach((s) => leakHits.add(s));
    readouts.add(r.readout);
    return r;
  };
  res.labs = [];
  // histogram
  {
    const lab = 'visual-histogram'; const issues = []; const readouts = new Set(); const leakHits = new Set(); let n = 0; let minFs = 99;
    await page.$eval(`[data-investigation="${lab}"]`, (e) => e.scrollIntoView());
    const range = `[data-investigation="${lab}"] input[type=range]`; const select = `[data-investigation="${lab}"] select`;
    for (const widths of ['unequal', 'equal']) {
      await setControl(select, widths);
      for (let v = 0; v <= 8 + 1e-9; v += quick ? 1 : 0.25) { await setControl(range, v); const r = await labState(lab, `widths=${widths} last=${v}`, issues, readouts, leakHits); n++; minFs = Math.min(minFs, r.minFs); }
    }
    res.labs.push({ lab, states: n, minFs, distinct: readouts.size, issues: [...new Set(issues)], leaks: [...leakHits], sample: [...readouts].slice(0, 2) });
  }
  // scales
  {
    const lab = 'visual-scales'; const issues = []; const readouts = new Set(); const leakHits = new Set(); let n = 0; let minFs = 99;
    await page.$eval(`[data-investigation="${lab}"]`, (e) => e.scrollIntoView());
    const range = `[data-investigation="${lab}"] input[type=range]`;
    for (let k = 2; k <= 200; k += quick ? 11 : 1) { const v = k / 2; await setControl(range, v); const r = await labState(lab, `value=${v}`, issues, readouts, leakHits); n++; minFs = Math.min(minFs, r.minFs); }
    res.labs.push({ lab, states: n, minFs, distinct: readouts.size, issues: [...new Set(issues)], leaks: [...leakHits], sample: [...readouts].slice(0, 2) });
  }

  // ------------------------------------------------------------ controls against the drawings they change
  await page.evaluate(() => document.querySelectorAll('[data-investigation] .vz-reset').forEach((b) => b.click()));
  await setControl('[data-investigation="visual-histogram"] select', 'unequal');
  await setControl('[data-investigation="visual-histogram"] input[type=range]', 8);
  await page.waitForTimeout(200);
  const snap = () => page.evaluate(() => [...document.querySelectorAll('main .vz-canvas svg')].map((s) => s.innerHTML));
  const controls = [
    { name: 'histogram slider', sel: '[data-investigation="visual-histogram"] input[type=range]', act: ['set', 3.5] },
    { name: 'histogram number', sel: '[data-investigation="visual-histogram"] input[type=number]', act: ['set', 5] },
    { name: 'histogram select', sel: '[data-investigation="visual-histogram"] select', act: ['set', 'equal'] },
    { name: 'scale slider', sel: '[data-investigation="visual-scales"] input[type=range]', act: ['set', 50] },
    { name: 'scale number', sel: '[data-investigation="visual-scales"] input[type=number]', act: ['set', 3] },
    { name: 'scale reset', sel: '[data-investigation="visual-scales"] .vz-reset', act: ['click'] },
  ];
  res.controls = [];
  for (const c of controls) {
    if (c.name.endsWith('reset')) { /* put the lab into a non-default state first */
      const lab = c.sel.split(' ')[0];
      await setControl(`${lab} input[type=range]`, c.name.startsWith('histogram') ? 1.5 : 70);
      await page.waitForTimeout(80);
    }
    const before = await snap();
    if (c.act[0] === 'set') await setControl(c.sel, c.act[1]); else await page.$eval(c.sel, (b) => b.click());
    await page.waitForTimeout(120);
    const after = await snap();
    const changed = before.map((h, i) => (h !== after[i] ? i : -1)).filter((i) => i >= 0);
    const m = await page.evaluate(([sel, changed]) => {
      const svgs = [...document.querySelectorAll('main .vz-canvas svg')];
      const el = document.querySelector(sel); el.scrollIntoView({ block: 'center' });
      const cr = el.getBoundingClientRect();
      return changed.map((i) => { const r = svgs[i].getBoundingClientRect(); return { drawing: (svgs[i].getAttribute('aria-label') || '').slice(0, 28), gapBelowDrawing: Math.round(cr.top - r.bottom), drawingTopToControlBottom: Math.round(cr.bottom - r.top), screen: innerHeight }; });
    }, [c.sel, changed]);
    res.controls.push({ control: c.name, changedDrawings: changed.length, m });
  }

  res.svgTextAll = await page.evaluate(() => [...document.querySelectorAll('main svg')].map((s) => [...s.querySelectorAll('text')].map((t) => t.textContent).join(' ')).join('\n'));
  fs.writeFileSync(path.join(process.env.OUTDIR || __dirname, `fix-check-${w}.json`), JSON.stringify(res, null, 1));
  console.log(w, 'root', res.rootFont, 'column', res.layout.column, 'svgs', res.page.svgs, 'texts', res.page.texts, 'minFs', res.page.minFs.toFixed(2), res.page.minWhere, 'pageIssues', res.page.issues.length, 'errors', errors.length, JSON.stringify(errors.slice(0, 3)));
  console.log(' layout', JSON.stringify(res.layout));
  console.log(' wordBreaks', JSON.stringify(res.wordBreaks), 'clipped', JSON.stringify(res.clipped));
  console.log(' selects', JSON.stringify(res.selects));
  console.log(' text', JSON.stringify({ hits: res.text.hits, hm: res.text.hyphenMinus, lit: res.text.lit, raw: res.text.raw, files: res.text.fileNames, leaks: res.text.leaks }));
  console.log(' runons', JSON.stringify(res.text.runons));
  res.page.issues.slice(0, 30).forEach((s) => console.log('  P', s));
  res.labs.forEach((l) => { console.log(' lab', l.lab, 'states', l.states, 'minFs', l.minFs.toFixed(2), 'distinct', l.distinct, 'issues', l.issues.length, 'leaks', JSON.stringify(l.leaks)); l.issues.slice(0, 20).forEach((s) => console.log('   ', s)); });
  res.controls.forEach((c) => console.log(' control', c.control, 'changed', c.changedDrawings, JSON.stringify(c.m)));
  await ctx.close();
})();

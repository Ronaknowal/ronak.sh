// node check.cjs <width> <out.json>: page and lab-state checks for the GP lesson on port 7029 (32 px default font).
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]); const outFile = process.argv[3];
const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
const TEXTCLIP = () => {
  const W = document.documentElement.clientWidth; const out = [];
  const main = document.querySelector('main') || document.body;
  const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) {
    if (!n.textContent.trim()) continue;
    const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.sr-only,.visually-hidden,.nt-lab-label')) continue;
    const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let scroller = null; const clips = [];
    for (let a = p; a && a !== document.documentElement; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (/(auto|scroll)/.test(c.overflowX)) { scroller = a; break; }
      if (/(hidden|clip)/.test(c.overflowX) || /(hidden|clip)/.test(c.overflowY)) clips.push(a);
      if (a.tagName.toLowerCase() === 'svg') clips.push(a);
    }
    if (scroller) continue;
    const re = /\S+/g; let m;
    while ((m = re.exec(n.textContent))) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const b = r.getBoundingClientRect(); if (!b.width) continue;
      let why = '';
      if (b.right > W + 0.5) why = 'viewport right'; else if (b.left < -0.5) why = 'viewport left';
      else for (const c of clips) { const cr = c.getBoundingClientRect(); if (b.right > cr.right + 1 || b.left < cr.left - 1 || (c.tagName.toLowerCase() !== 'svg' && (b.bottom > cr.bottom + 2 || b.top < cr.top - 2))) { why = 'clipped by ' + c.tagName + '.' + String(c.className.baseVal ?? c.className).slice(0, 20); break; } }
      if (why) out.push(m[0].slice(0, 30) + ' :: ' + why);
    }
  }
  return out;
};
const SCROLLERS = () => [...document.querySelectorAll('.gpf-lesson *')].filter((e) => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1 && !e.closest('.gpf-equation, pre, .lesson-code'); }).map((e) => e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 30) + ' ' + e.scrollWidth + '>' + e.clientWidth);
const MINFONT = (root) => { const res = []; (root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg')]).forEach((s) => { if (s.closest('button') || s.closest('.gpf-key') || s.parentElement.closest('svg')) return; const sizes = [...s.querySelectorAll('text, tspan')].filter((t) => t.textContent.trim()).map((t) => parseFloat(getComputedStyle(t).fontSize) * Math.hypot(t.getScreenCTM()?.a || 1, t.getScreenCTM()?.b || 0)); if (sizes.length) res.push({ svg: (s.getAttribute('aria-label') || '').slice(0, 40), min: +Math.min(...sizes).toFixed(1) }); }); return res; };
(async () => {
  const CHECK = fs.readFileSync(path.join(__dirname, 'check-fn.cjs'), 'utf8').replace(/^const CHECK = /, '').replace(/;\s*$/, '');
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto('http://localhost:7029/learn/topic/gaussian-processes-gp', { waitUntil: 'load' });
  for (let i = 0; i < 600; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const res = { width: w, errors };
  res.rootFont = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  res.overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, height: document.documentElement.scrollHeight }));
  res.page = await page.evaluate((src) => { const f = eval('(' + src + ')'); const all = []; let n = 0; document.querySelectorAll('.gpf-lesson svg').forEach((s) => { if (s.parentElement.closest('svg') || s.closest('.gpf-key')) return; n++; all.push(...f(s)); }); return { svgs: n, issues: [...new Set(all)] }; }, CHECK);
  res.minfont = await page.evaluate((src) => eval('(' + src + ')')(document.querySelector('.gpf-lesson')), MINFONT.toString());
  res.textclip = await page.evaluate(TEXTCLIP);
  res.scrollers = await page.evaluate(SCROLLERS);
  await page.evaluate(() => document.querySelectorAll('.gpf-lesson details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(800);
  res.textclipOpen = await page.evaluate(TEXTCLIP);
  res.scrollersOpen = await page.evaluate(SCROLLERS);
  res.text = await page.evaluate(() => {
    const main = document.querySelector('.gpf-lesson').cloneNode(true);
    main.querySelectorAll('pre, .lesson-code, .katex-mathml, script, style').forEach((e) => e.remove());
    document.body.appendChild(main); main.style.cssText = 'position:absolute;left:-99999px;width:800px';
    const t = main.innerText; main.remove();
    const svgText = [...document.querySelectorAll('.gpf-lesson svg text')].map((e) => e.textContent).join(' | ');
    const all = t + ' ' + svgText;
    const words = ['new', 'original', 'earlier', 'unchanged', 'retained', 'preserved', 'witness', 'supplied', 'accepted', 'fixture', 'author', 'previous', 'saved', 'baseline'];
    const hits = {}; for (const wd of words) { const re = new RegExp('[^.\\n]{0,50}\\b' + wd + '\\b[^.\\n]{0,30}', 'gi'); hits[wd] = [...all.matchAll(re)].map((m) => m[0].trim()); }
    return {
      rawNotation: [...all.matchAll(/[^\s]{0,12}(?:[_^{}]|\\[a-z]+)[^\s]{0,12}/g)].map((m) => m[0]).slice(0, 40),
      literals: ['undefined', 'NaN', 'Infinity', 'null', '[object'].filter((k) => new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(all)),
      runons: [...new Set([...t.matchAll(/\b[A-Za-z]*[a-z]{2,}\d+[A-Za-z]*\b|\d[a-z]{3,}\b/g)].map((m) => m[0]))],
      signs: [...t.matchAll(/[a-z,][+−-]\.?\d|=[−-]?\.\d/g)].map((m) => m[0]).slice(0, 20),
      words: hits,
    };
  });
  const labIds = await page.$$eval('.gpf-lesson section.lesson-lab', (s) => s.map((e) => e.dataset.investigation));
  res.labs = [];
  for (const id of labIds) {
    const sel = `section.lesson-lab[data-investigation="${id}"]`;
    const root = await page.$(sel); await root.scrollIntoViewIfNeeded();
    const issues = []; const minfonts = []; let states = 0;
    const rec = async (what) => {
      await page.waitForTimeout(120); states++;
      const iss = await page.evaluate(([sel, src]) => eval('(' + src + ')')(document.querySelector(sel)), [sel, CHECK]); iss.forEach((s) => issues.push(what + ' -> ' + s));
      const mf = await page.evaluate(([sel, src]) => eval('(' + src + ')')(document.querySelector(sel)), [sel, MINFONT.toString()]); minfonts.push(...mf.map((m) => m.min));
      const clip = await page.evaluate(TEXTCLIP); clip.forEach((c) => issues.push(what + ' -> clip ' + c));
      const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (sw > 0) issues.push(what + ' -> page overflow ' + sw);
      const txt = await page.$eval(sel, (e) => e.innerText); for (const k of ['undefined', 'NaN', 'Infinity', 'null']) if (new RegExp('(^|[^A-Za-z])' + k + '([^A-Za-z]|$)').test(txt)) issues.push(what + ' -> literal ' + k);
    };
    await rec('default');
    const ranges = await page.$$(`${sel} input[type=range]`);
    const info = await Promise.all(ranges.map((r) => r.evaluate((e) => ({ min: +e.min, max: +e.max, step: +e.step, label: e.getAttribute('aria-label') }))));
    const fr = [0, 0.25, 0.5, 0.75, 1];
    const setVal = async (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    const val = (i, f) => { const raw = info[i].min + f * (info[i].max - info[i].min); return +(Math.round(raw / info[i].step) * info[i].step).toFixed(6); };
    const combos = info.length === 2 ? fr.flatMap((a) => fr.map((b) => [a, b])) : fr.map((a) => [a]);
    for (const combo of combos) {
      for (let i = 0; i < combo.length; i++) { const hs = await page.$$(`${sel} input[type=range]`); await setVal(hs[i], val(i, combo[i])); }
      await rec(combo.map((f, i) => `${info[i].label}=${val(i, f)}`).join(','));
    }
    if (id === 'gp-next-measurement') { for (const z of [-0.25, 2.25, -0.85, 2.85]) { const hs = await page.$$(`${sel} input[type=range]`); await setVal(hs[0], z); await rec('z=' + z); } }
    if (id === 'gp-one-reading') { const hs = await page.$$(`${sel} input[type=range]`); await setVal(hs[0], 0); await setVal(hs[1], 2); await rec('rho=0 exact'); }
    const handles = await page.$$(`${sel} .gpf-handle`);
    if (handles.length) {
      const press = async (k, key, n) => { const hs = await page.$$(`${sel} .gpf-handle`); await hs[k].focus(); for (let j = 0; j < n; j++) await page.keyboard.press(key); };
      for (const ell of [0.2, 1, 4]) {
        const hs = await page.$$(`${sel} input[type=range]`); await setVal(hs[0], ell);
        await press(0, 'Shift+ArrowLeft', 8); await press(0, 'Shift+ArrowUp', 14); await rec(`l=${ell} r1 top-left`);
        await press(1, 'Shift+ArrowRight', 12); await press(1, 'Shift+ArrowDown', 14); await rec(`l=${ell} r2 bottom-right`);
        await press(0, 'Shift+ArrowRight', 20); await press(0, 'Shift+ArrowDown', 30); await rec(`l=${ell} both bottom-right same point`);
        await press(1, 'Shift+ArrowLeft', 30); await press(1, 'Shift+ArrowUp', 30); await press(0, 'Shift+ArrowLeft', 30); await rec(`l=${ell} both left, opposite`);
        await page.click(`${sel} button.gpf-reset`); await page.waitForTimeout(100);
      }
      const h0 = (await page.$$(`${sel} .gpf-handle circle.gpf-ring`))[0]; const b = await h0.boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + 80, b.y + 60, { steps: 6 }); await page.mouse.up();
      res.dragReadout = await page.$eval(`${sel} .gpf-readout`, (e) => e.innerText.slice(0, 90)); await rec('pointer drag');
      await page.click(`${sel} button.gpf-reset`);
    }
    const ctrl = [];
    const ctrlSel = `${sel} .gpf-controls input, ${sel} .gpf-controls button, ${sel} .gpf-handle`;
    const count = (await page.$$(ctrlSel)).length;
    for (let k = 0; k < count; k++) {
      const h = (await page.$$(ctrlSel))[k];
      let before = await page.$$eval(`${sel} svg`, (s) => s.map((e) => e.innerHTML));
      const meta = await h.evaluate((e) => ({ tag: e.tagName, type: e.type, label: (e.getAttribute('aria-label') || e.textContent || '').slice(0, 30), min: e.min, max: e.max, value: e.value }));
      if (meta.tag === 'BUTTON') { const r = await page.$(`${sel} input[type=range]`); await setVal(r, await r.evaluate((e) => (e.value === e.max ? e.min : e.max))); await page.waitForTimeout(120); before = await page.$$eval(`${sel} svg`, (s) => s.map((e) => e.innerHTML)); await h.click(); }
      else if (meta.type === 'range') await setVal(h, meta.value === meta.max ? meta.min : meta.max);
      else if (meta.type === 'number') await h.fill(String(meta.value === meta.max ? meta.min : meta.max));
      else { await h.focus(); await page.keyboard.press('Shift+ArrowUp'); }
      await page.waitForTimeout(150);
      const m = await page.evaluate(([sel, before, k]) => { const lab = document.querySelector(sel); const el = lab.querySelectorAll('.gpf-controls input, .gpf-controls button, .gpf-handle')[k]; const c = el.getBoundingClientRect(); const svgs = [...lab.querySelectorAll('svg')]; const changed = svgs.filter((s, i) => s.innerHTML !== before[i] && !s.closest('.gpf-key')); if (!changed.length) return { d: null }; const ds = changed.map((s) => { const r = s.getBoundingClientRect(); return r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0; }); return { d: Math.round(Math.min(...ds)), changed: changed.length }; }, [sel, before, k]);
      ctrl.push({ ...meta, ...m, screens: m.d == null ? null : +(m.d / H).toFixed(2) });
      await page.click(`${sel} button.gpf-reset`); await page.waitForTimeout(80);
    }
    const gap = await page.evaluate((sel) => { const lab = document.querySelector(sel); const c = lab.querySelector('.gpf-controls').getBoundingClientRect(); const above = [...lab.querySelectorAll('svg')].filter((s) => !s.closest('.gpf-key') && s.getBoundingClientRect().bottom <= c.top + 1); const first = above[0].getBoundingClientRect(); const last = above[above.length - 1].getBoundingClientRect(); return { lastToControls: Math.round(c.top - last.bottom), firstDrawingTopToControls: Math.round(c.top - first.top) }; }, sel);
    res.labs.push({ id, states, issues: [...new Set(issues)], minLabel: Math.min(...minfonts), controls: ctrl, gap, H });
  }
  fs.writeFileSync(outFile, JSON.stringify(res, null, 1));
  console.log('w', w, 'root', res.rootFont, 'overflow', JSON.stringify(res.overflow), 'errors', errors.length);
  console.log('page svgs', res.page.svgs, 'issues', res.page.issues.length); res.page.issues.slice(0, 40).forEach((s) => console.log('  ', s));
  console.log('minfont', Math.min(...res.minfont.map((m) => m.min)), JSON.stringify(res.minfont.filter((m) => m.min < 12)));
  console.log('textclip', res.textclip.length, JSON.stringify(res.textclip.slice(0, 10)), 'open', res.textclipOpen.length, JSON.stringify(res.textclipOpen.slice(0, 10)));
  console.log('scrollers', JSON.stringify(res.scrollers), JSON.stringify(res.scrollersOpen));
  console.log('raw', JSON.stringify(res.text.rawNotation), 'literals', res.text.literals, 'runons', JSON.stringify(res.text.runons), 'signs', JSON.stringify(res.text.signs));
  for (const [k, v] of Object.entries(res.text.words)) if (v.length) console.log('word', k, v.length, JSON.stringify(v.slice(0, 8)));
  for (const l of res.labs) { console.log('LAB', l.id, 'states', l.states, 'minLabel', l.minLabel, 'gap', JSON.stringify(l.gap), 'issues', l.issues.length); l.issues.slice(0, 25).forEach((s) => console.log('    ', s)); l.controls.forEach((c) => console.log('    ctrl', c.label, c.d, c.screens)); }
  if (res.dragReadout) console.log('drag readout', res.dragReadout);
  errors.forEach((e) => console.log('ERR', e));
  await ctx.close();
})();

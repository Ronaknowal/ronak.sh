// node check.cjs <width> <out.json> [sweep]
// Page-level and drawing-level checks on the k-means lesson with a real 32 px default font.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [w, out, sweep] = process.argv.slice(2);
const URL = 'http://localhost:7008/learn/topic/k-means-hierarchical-clustering';
const profile = process.env.EDGE_PROFILE_32 || path.join(__dirname, 'profile32');

const DRAWING_CHECK = (root) => {
  const issues = [];
  const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const rr = root.getBoundingClientRect();
  root.querySelectorAll('*').forEach((el) => {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    if (r.right > rr.right + 1 || r.left < rr.left - 1) issues.push('outside:' + el.tagName + ':' + (el.textContent || '').trim().slice(0, 25));
  });
  root.querySelectorAll('.km-scroll, .km-table-wrap').forEach((el) => { if (el.scrollWidth > el.clientWidth + 2) issues.push('hscroll:' + (el.querySelector('caption')?.textContent || '').slice(0, 40)); });
  let minFont = 1e9;
  root.querySelectorAll('svg').forEach((svg) => {
    const texts = [...svg.querySelectorAll('text')].map((t) => {
      const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (px < minFont) minFont = px;
      return { r: t.getBoundingClientRect(), s: t.textContent };
    }).filter((t) => t.r.width > 0);
    const sr = svg.getBoundingClientRect();
    texts.forEach((a, i) => {
      if (a.r.left < sr.left - 1 || a.r.right > sr.right + 1 || a.r.top < sr.top - 1 || a.r.bottom > sr.bottom + 1) issues.push('svgtext-outside:' + a.s);
      for (let j = i + 1; j < texts.length; j++) if (inter(a.r, texts[j].r)) issues.push('svgtext-overlap:' + a.s + '|' + texts[j].s);
    });
    // stroked geometry sampled against text boxes (shrunk by 2 px to tolerate the halo edge)
    const shapes = [...svg.querySelectorAll('line, path, polyline, polygon, rect')].filter((s) => { const cs = getComputedStyle(s); return cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && !s.closest('defs, marker'); });
    for (const s of shapes) {
      let len = 0; try { len = s.getTotalLength(); } catch (e) { continue; }
      const m = s.getScreenCTM(); if (!m || !len) continue;
      const steps = Math.min(400, Math.ceil(len / 3));
      for (let k = 0; k <= steps; k++) {
        const p = s.getPointAtLength(len * k / steps); const x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f;
        const hit = texts.find((t) => x > t.r.left + 2 && x < t.r.right - 2 && y > t.r.top + 3 && y < t.r.bottom - 3);
        if (hit) { if (s.tagName === 'rect' && hit.s.length) { /* text inside its own box: check border only */ } issues.push('line-through-text:' + s.tagName + ':' + hit.s); break; }
      }
    }
  });
  const text = root.innerText;
  for (const k of ['undefined', 'NaN', 'Infinity', '[object']) if (text.includes(k)) issues.push('literal:' + k);
  return { issues: [...new Set(issues)], minFont: minFont === 1e9 ? null : Math.round(minFont * 10) / 10 };
};

(async () => {
  fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
  fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: 32 } } }));
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewportSize({ width: Number(w), height: 1000 });
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.body.scrollHeight - 2; }); if (done) break; await page.waitForTimeout(25); }
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(800);
  const result = await page.evaluate((check) => {
    const CHECK = eval('(' + check + ')');
    const root = document.querySelector('.km-lesson');
    const W = document.documentElement.clientWidth;
    const pageInfo = { html: getComputedStyle(document.documentElement).fontSize, scrollWidth: document.documentElement.scrollWidth, clientWidth: W };
    const pans = [];
    document.querySelectorAll('.km-lesson *').forEach((el) => { const cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2 && el.tagName !== 'PRE' && !el.closest('pre')) pans.push((el.className.baseVal ?? el.className) + ':' + el.scrollWidth + '/' + el.clientWidth + ':' + (el.textContent || '').slice(0, 50)); });
    const wide = [];
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      let skip = false; for (let a = n.parentElement; a && a !== root; a = a.parentElement) { if (/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowX)) { skip = true; break; } } if (skip) continue;
      const re = /\S+/g; let m; while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); if (b.width && b.right > W + .5) wide.push(m[0].slice(0, 40) + ' @ ' + (n.parentElement.closest('[class]')?.className || '') + ' ' + (n.parentElement.closest('figure')?.dataset.mechanism || '')); }
    }
    const clone = root.cloneNode(true); clone.querySelectorAll('pre, code, .katex, .lesson-code, script, style').forEach((e) => e.remove());
    document.body.appendChild(clone); const text = clone.innerText; clone.remove();
    const notation = [...new Set((text.match(/[A-Za-zμ]_[\w(]|\^\{|\\[a-z]+|\*[a-z]+\*/g) || []))];
    const runs = [...new Set((text.match(/\b[a-z]{3,}\d[\d.]*\b/g) || []).filter((s) => !/^(k|log|top|sha|utf|x|row|ids?)\d/.test(s)))].slice(0, 80);
    const process = [...new Set((text.match(/[^.]*\b(retained|N\d{1,2}\b|Contextual excerpt|new execution|preceding version|successor)[^.]*\./g) || []))].map((s) => s.trim().slice(0, 160));
    const figures = [...root.querySelectorAll('.km-picture')].map((f) => ({ id: f.dataset.mechanism, ...CHECK(f) }));
    const leadless = [...root.querySelectorAll('.flow-lab')].filter((lab) => { const prev = lab.previousElementSibling; return !prev || !/\?\s*$/.test(prev.textContent.trim()); }).map((lab) => lab.id);
    return { pageInfo, pans, wide: [...new Set(wide)], notation, runs, process, leadless, figures, tables: root.querySelectorAll('.km-table-wrap').length, stacked: root.querySelectorAll('.km-table-wrap[data-stacked]').length };
  }, DRAWING_CHECK.toString());
  if (sweep) {
    const states = []; const labs = await page.$$('.km-lesson .flow-lab');
    for (const lab of labs) {
      const id = await lab.getAttribute('id');
      const record = async (name) => { await page.waitForTimeout(60); const r = await lab.evaluate((el, check) => eval('(' + check + ')')(el.querySelector('.km-picture') || el), DRAWING_CHECK.toString()); if (r.issues.length) states.push({ id, name, ...r }); };
      const selects = await lab.$$('.flow-controls select');
      for (let si = 0; si < selects.length; si++) {
        const options = await selects[si].evaluate((s) => [...s.options].map((o) => o.value));
        for (const v of options) { await selects[si].selectOption(v); await record(`select${si}=${v}`); }
        await selects[si].selectOption(options[0]);
      }
      const inputs = await lab.$$('.flow-controls input[type=number]');
      for (let ii = 0; ii < inputs.length; ii++) {
        const [mn, mx, val] = await inputs[ii].evaluate((e) => [e.min, e.max, e.value]);
        for (const v of [mn, mx]) { if (v === '') continue; await inputs[ii].fill(String(v)); await record(`input${ii}=${v}`); }
        await inputs[ii].fill(String(val));
      }
      const buttons = await lab.$$('.flow-controls button');
      for (const b of buttons) { const t = (await b.textContent()).trim(); if (t === 'Reset') continue; for (let k = 0; k < 8; k++) { if (await b.isDisabled()) break; await b.click(); } await record('button:' + t); }
      const reset = await lab.$('.flow-controls button:has-text("Reset")'); if (reset) await reset.click();
    }
    result.sweep = states;
  }
  result.errors = errors;
  fs.writeFileSync(out, JSON.stringify(result, null, 1));
  const bad = result.figures.filter((f) => f.issues.length);
  console.log(JSON.stringify({ ...result.pageInfo, pans: result.pans.length, wide: result.wide.length, notation: result.notation, runs: result.runs.length, process: result.process.length, leadless: result.leadless.length, figsWithIssues: bad.length, minFont: Math.min(...result.figures.map((f) => f.minFont ?? 1e9)), tables: result.tables, stacked: result.stacked, sweepIssues: result.sweep?.length, errors: errors.length }));
  await ctx.close();
})();

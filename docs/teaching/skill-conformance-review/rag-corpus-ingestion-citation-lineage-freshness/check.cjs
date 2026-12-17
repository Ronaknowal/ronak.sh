// node check.cjs <font 16|32> <widths> [full]  -- page-level and per-state checks for the RAG ingestion lesson on port 7244
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const font = process.argv[2] || '32';
const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
const full = process.argv[4] === 'full';
const URL = 'http://localhost:7244/learn/topic/rag-corpus-ingestion-citation-lineage-freshness';
const HEIGHT = { 390: 844, 768: 1024, 1280: 900 };

// In-page checker for one root: fonts, label/label and label/stroke overlap, marks outside the svg, bad words.
const ROOT_CHECK = (sel) => {
  const out = { min: 99, minText: '', overlaps: [], strokes: [], outside: [], words: [] };
  const roots = [...document.querySelectorAll(sel)];
  for (const root of roots) {
    const texts = [];
    root.querySelectorAll('*').forEach(el => {
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
      if (el.closest('button, select, option, label, .flow-controls')) return;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const r = el.getBoundingClientRect(); if (r.width < 1) return;
      let px = parseFloat(cs.fontSize);
      if (el instanceof SVGElement) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
      if (px < out.min) { out.min = px; out.minText = el.textContent.trim().slice(0, 30); }
      if (/\b(undefined|NaN|null|Infinity)\b/.test(el.textContent)) out.words.push(el.textContent.trim().slice(0, 40));
      if (el instanceof SVGTextElement) texts.push({ el, r, t: el.textContent.trim() });
    });
    for (const svg of root.querySelectorAll('svg')) {
      const sr = svg.getBoundingClientRect();
      const st = texts.filter(x => svg.contains(x.el));
      for (let i = 0; i < st.length; i++) {
        const a = st[i].r;
        if (a.left < sr.left - 2 || a.right > sr.right + 2 || a.top < sr.top - 2 || a.bottom > sr.bottom + 2) out.outside.push(st[i].t);
        for (let j = i + 1; j < st.length; j++) {
          const b = st[j].r;
          const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ix > 1 && iy > 2) out.overlaps.push(`${st[i].t} / ${st[j].t}`);
        }
      }
      // strokes: sample lines, paths and rect edges; a text's own enclosing rect edges are allowed only if not crossing the glyph box interior
      const pts = [];
      const m0 = svg.getScreenCTM();
      const P = (x, y, el) => { const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM()); pts.push([p.x, p.y, el]); };
      svg.querySelectorAll('line').forEach(l => { const x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1'), x2 = +l.getAttribute('x2'), y2 = +l.getAttribute('y2'); for (let k = 0; k <= 40; k++) P(x1 + (x2 - x1) * k / 40, y1 + (y2 - y1) * k / 40, l); });
      svg.querySelectorAll('path').forEach(p => { const L = p.getTotalLength(); for (let k = 0; k <= 20; k++) { const q = p.getPointAtLength(L * k / 20); P(q.x, q.y, p); } });
      svg.querySelectorAll('rect').forEach(rc => { const x = +rc.getAttribute('x'), y = +rc.getAttribute('y'), w = +rc.getAttribute('width'), h = +rc.getAttribute('height'); if (!w || !h) return; for (let k = 0; k <= 30; k++) { P(x + w * k / 30, y, rc); P(x + w * k / 30, y + h, rc); } for (let k = 0; k <= 10; k++) { P(x, y + h * k / 10, rc); P(x + w, y + h * k / 10, rc); } });
      void m0;
      for (const t of st) {
        const r = t.r; const pad = 0.5;
        const hit = pts.find(([x, y]) => x > r.left + pad && x < r.right - pad && y > r.top + r.height * 0.25 && y < r.bottom - r.height * 0.2);
        if (hit) out.strokes.push(`${t.t} x ${hit[2].tagName}`);
      }
    }
  }
  out.overlaps = [...new Set(out.overlaps)]; out.strokes = [...new Set(out.strokes)]; out.outside = [...new Set(out.outside)]; out.words = [...new Set(out.words)];
  return out;
};

const PAGE_CHECK = () => {
  const res = { overflow: [], tex: [], math: [], mono: [], breaks: [], words: [] };
  const main = document.querySelector('main') || document.body;
  const W = document.documentElement.clientWidth;
  main.querySelectorAll('*').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width && r.right > W + 1 && !el.closest('pre, .rgi-math, [class*="sr-only"]')) {
      const cs = getComputedStyle(el); if (cs.position !== 'absolute' || parseFloat(cs.width) > 1) res.overflow.push(`${el.tagName}.${el.className && el.className.baseVal === undefined ? el.className : ''} ${Math.round(r.right)}`);
    }
    if (getComputedStyle(el).fontFamily.trim() === 'monospace') res.mono.push(el.tagName + ' ' + (el.textContent || '').slice(0, 20));
  });
  res.selects = [];
  const cv = document.createElement('canvas').getContext('2d');
  main.querySelectorAll('select').forEach(sel => { const cs = getComputedStyle(sel); cv.font = `${cs.fontSize} ${cs.fontFamily}`; [...sel.options].forEach(o => { const need = cv.measureText(o.text).width + 28; const inner = sel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 28; if (need > inner + 1 && o.selected) res.selects.push(`${o.text} ${Math.round(need)}>${Math.round(inner)}`); if (need > inner + 1 && !o.selected) res.selects.push(`(other) ${o.text}`); }); });
  main.querySelectorAll('.lesson-math-display, .katex-display').forEach(m => { if (m.scrollWidth > m.clientWidth + 1) res.math.push(m.textContent.slice(0, 30)); });
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent; if (!t.trim()) continue;
    const p = n.parentElement; if (!p || p.closest('pre, .katex, script, style, option, title')) continue;
    if (/[_^]|\\[a-z]+|[{}]/.test(t) && !p.closest('code')) res.tex.push(t.trim().slice(0, 50));
    if (/\b(undefined|NaN|Infinity)\b/.test(t)) res.words.push(t.trim().slice(0, 50));
    const re = /\S+/g; let m;
    while ((m = re.exec(t))) {
      if (m[0].length < 2) continue;
      let prevTop = null, bad = false;
      for (let i = m.index; i < m.index + m[0].length; i++) {
        range.setStart(n, i); range.setEnd(n, i + 1); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
        const top = Math.round(r.top / 4);
        if (prevTop !== null && top !== prevTop && !'-/‑–'.includes(t[i - 1])) bad = true;
        prevTop = top;
      }
      if (bad) res.breaks.push(m[0].slice(0, 40));
    }
  }
  res.tex = res.tex.filter(x => !/^(Download )?[a-z_.]+$/.test(x)); for (const k of Object.keys(res)) res[k] = [...new Set(res[k])].slice(0, 40);
  return res;
};

async function setRange(page, labSel, idx, value) {
  await page.evaluate(([labSel, idx, value]) => {
    const input = document.querySelectorAll(`${labSel} input[type=range]`)[idx];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, String(value)); input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
  }, [labSel, idx, value]);
}
async function clickChoice(page, labSel, group, text) {
  await page.evaluate(([labSel, group, text]) => {
    const g = [...document.querySelectorAll(`${labSel} .flow-choice`)].find(x => x.getAttribute('aria-label') === group);
    [...g.querySelectorAll('button')].find(b => b.textContent === text).click();
  }, [labSel, group, text]);
}
async function selectOpt(page, labSel, value) {
  await page.evaluate(([labSel, value]) => {
    const s = document.querySelector(`${labSel} select`);
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(s, value); s.dispatchEvent(new Event('change', { bubbles: true }));
  }, [labSel, value]);
}

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, `profile${font}`), { channel: 'msedge' });
  const report = {};
  for (const w of widths) {
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width: w, height: HEIGHT[w] });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (done) break; }
    await page.waitForTimeout(800);
    const r = { prose: await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p')).fontSize)), page: await page.evaluate(PAGE_CHECK), figures: {}, labs: {} };
    for (const id of ['opening', 'lineage-map', 'version-diff', 'filter-placement']) r.figures[id] = await page.evaluate(ROOT_CHECK, `[data-rgi-figure="${id}"]`);
    const agg = (acc, x, state) => { if (x.min < acc.min) { acc.min = x.min; acc.minText = x.minText; acc.minState = state; } for (const k of ['overlaps', 'strokes', 'outside', 'words']) x[k].forEach(v => acc[k].add(`${v} @${state}`)); };
    const fresh = () => ({ min: 99, minText: '', minState: '', overlaps: new Set(), strokes: new Set(), outside: new Set(), words: new Set(), readouts: new Set(), states: 0 });
    // Lab 1
    let acc = fresh(); const L1 = '#lineage-sync-lab';
    for (const step of ['0', '1', '2']) for (const p of ['reconcile', 'append', 'nodelete']) {
      await page.evaluate(([step, p]) => { const set = (sel, v) => { const s = document.querySelector(sel); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); }; set('[data-rgi-control=step]', step); set('[data-rgi-control=pipeline]', p); }, [step, p]);
      agg(acc, await page.evaluate(ROOT_CHECK, L1), `${step}|${p}`); acc.states++;
      acc.readouts.add(await page.evaluate(s => document.querySelector(`${s} .flow-readout`).textContent, L1));
    }
    r.labs.lineage = acc;
    // Lab 2
    acc = fresh(); const L2 = '#permission-filter-lab';
    for (const q of ['q3', 'q4', 'q7', 'q8', 'q6']) for (const u of ['dana', 'sam', 'priya']) for (const m of ['A: filter first', 'B: after top-k', 'no filter']) for (let k = 1; k <= 5; k++) {
      await selectOpt(page, L2, q); await clickChoice(page, L2, 'User', u); await clickChoice(page, L2, 'Filter', m); await setRange(page, L2, 0, k);
      agg(acc, await page.evaluate(ROOT_CHECK, L2), `${q}|${u}|${m}|${k}`); acc.states++;
      acc.readouts.add(await page.evaluate(s => document.querySelector(`${s} .flow-readout`).textContent, L2));
    }
    r.labs.permission = acc;
    // Lab 3
    acc = fresh(); const L3 = '#freshness-clocks-lab';
    const Ts = full ? Array.from({ length: 49 }, (_, i) => i) : [0, 1, 5, 12, 24, 25, 37, 47, 48];
    for (const inv of ['expires by time only', 'or when a cited version changes']) for (let s = 1; s <= 24; s++) for (const t of Ts) {
      await clickChoice(page, L3, 'Cache', inv); await setRange(page, L3, 0, s); await setRange(page, L3, 1, t);
      agg(acc, await page.evaluate(ROOT_CHECK, L3), `${inv.slice(0, 4)}|S${s}|T${t}`); acc.states++;
      acc.readouts.add(await page.evaluate(s => document.querySelector(`${s} .flow-readout`).textContent, L3));
    }
    r.labs.freshness = acc;
    for (const k of Object.keys(r.labs)) { const a = r.labs[k]; for (const f of ['overlaps', 'strokes', 'outside', 'words', 'readouts']) a[f] = [...a[f]]; a.readoutCount = a.readouts.length; a.readouts = a.readouts.filter(x => /undefined|NaN|Infinity|null/.test(x)); }
    r.pageAfter = await page.evaluate(PAGE_CHECK);
    r.errors = errors;
    report[w] = r;
    await page.close();
  }
  await ctx.close();
  const file = path.join(__dirname, `check-${font}.json`);
  fs.writeFileSync(file, JSON.stringify(report, null, 1));
  for (const [w, r] of Object.entries(report)) {
    console.log(`== ${w} px, font ${font}, prose ${r.prose}px; errors ${r.errors.length}`);
    console.log('  page:', JSON.stringify(r.page));
    for (const [id, f] of Object.entries(r.figures)) console.log(`  fig ${id}: min ${f.min.toFixed(1)} (${f.minText}) overlaps ${f.overlaps.length} strokes ${f.strokes.length} outside ${f.outside.length}`, f.overlaps.concat(f.strokes, f.outside).slice(0, 6).join(' | '));
    for (const [id, a] of Object.entries(r.labs)) console.log(`  lab ${id}: ${a.states} states, min ${a.min.toFixed(1)} (${a.minText} @${a.minState}) overlaps ${a.overlaps.length} strokes ${a.strokes.length} outside ${a.outside.length} badwords ${a.words.length} badreadouts ${a.readouts.length}`, a.overlaps.concat(a.strokes, a.outside).slice(0, 6).join(' | '));
    console.log('  pageAfter overflow:', r.pageAfter.overflow.length, r.pageAfter.overflow.slice(0, 4).join(' | '));
  }
})();

// Rendered checks for the tensor-contract lesson (adapted from the agent-workflow fixer's checker).
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node tsh-check.cjs <origin> <profileDir> <out.json> [widths]
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [origin, profile, outFile, widthArg] = process.argv.slice(2);
const widths = (widthArg || '390,768,1280').split(',').map(Number);
const URL = `${origin}/learn/topic/tensor-shapes-autograd-graphs-device-boundaries`;

const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('.tb-canvas svg')];
  let min = Infinity;
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width) continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 40);
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t, r: t.getBoundingClientRect(), s: t.textContent.trim(), fs: parseFloat(getComputedStyle(t).fontSize) })).filter(x => x.r.width > 0);
    for (const x of texts) {
      min = Math.min(min, x.fs);
      if (x.fs < 11.95) out.push(`small ${x.fs.toFixed(1)}px "${x.s.slice(0, 20)}" in ${name}`);
      if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside "${x.s.slice(0, 20)}" in ${name}`);
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push(`overlap "${texts[i].s.slice(0, 15)}"|"${texts[j].s.slice(0, 15)}" in ${name}`);
    }
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter(m => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && !m.closest('text,defs,marker'); });
    for (const m of marks) {
      let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
      const ctm = m.getScreenCTM(); if (!ctm || !len) continue;
      const sw = parseFloat(getComputedStyle(m).strokeWidth) / 2;
      const hit = new Map();
      for (let s = 0; s <= len; s += Math.max(0.5, len / 4000)) {
        const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
        for (const tx of texts) { const r = tx.r, iy = r.height * 0.2; if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1); }
      }
      for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName} through "${s.slice(0, 25)}" in ${name}`);
    }
    const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter(m => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && !m.closest('text,defs,marker'); });
    for (const m of fills) {
      const b = m.getBoundingClientRect(); if (!b.width || !b.height) continue;
      for (const tx of texts) {
        const r = tx.r, iy = r.height * 0.2, top = r.top + iy, bot = r.bottom - iy;
        const ox = Math.min(b.right, r.right - 1) - Math.max(b.left, r.left + 1), oy = Math.min(b.bottom, bot) - Math.max(b.top, top);
        const contains = b.left <= r.left && b.right >= r.right && b.top <= top && b.bottom >= bot;
        if (ox > 0.5 && oy > 0.5 && !contains) out.push(`fill ${m.tagName} over "${tx.s.slice(0, 25)}" in ${name}`);
      }
    }
  }
  const text = (root.innerText || '') + [...root.querySelectorAll('svg text')].map(t => t.textContent).join(' ');
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return { issues: [...new Set(out)], min };
};


async function load(page, w) {
  await page.setViewportSize({ width: w, height: w === 390 ? 844 : w === 768 ? 1024 : 900 });
  await page.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1200);
}

(async () => {
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  const report = { url: URL, widths: {} };
  for (const w of widths) {
    await load(page, w);
    const r = {};
    Object.assign(r, await page.evaluate(() => ({ htmlFont: getComputedStyle(document.documentElement).fontSize, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, column: document.querySelector('.tb-lesson').clientWidth })));
    r.cut = await page.evaluate(() => {
      document.querySelectorAll('details').forEach(d => { d.open = true; });
      const W = document.documentElement.clientWidth, out = [], breaks = []; let scrolled = 0;
      const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) {
        if (!n.textContent.trim()) continue; const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.nt-lab-label,.sr-only,.visually-hidden,svg')) continue;
        let scroller = null; const clips = [];
        for (let a = p; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll)/.test(c.overflowX)) { scroller = a; break; } if (/(hidden|clip)/.test(c.overflowX)) clips.push(a); }
        if (scroller) { scrolled++; continue; }
        const re = /\S+/g; let m;
        while ((m = re.exec(n.textContent))) {
          const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const b = g.getBoundingClientRect(); if (!b.width) continue;
          const tops = [...new Set([...g.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top)))];
          if (tops.length > 1 && !/[\/\-–—]/.test(m[0])) breaks.push(m[0].slice(0, 30));
          let why = ''; if (b.right > W + 0.5 || b.left < -0.5) why = 'viewport'; else for (const c of clips) { const cr = c.getBoundingClientRect(); if (b.right > cr.right + 1 || b.left < cr.left - 1) { why = 'clipped by ' + c.tagName + '.' + c.className; break; } } if (why) out.push(`${m[0].slice(0, 30)} (${why})`); }
      }
      document.querySelectorAll('details').forEach(d => { d.open = false; });
      return { words: out.slice(0, 40), midWordBreaks: breaks.slice(0, 40), wordsInScrollers: scrolled };
    });
    r.tables = await page.evaluate(() => [...document.querySelectorAll('.tb-table-wrap')].map(t => ({ mode: t.querySelector('table') ? 'table' : 'cards', overflow: t.scrollWidth - t.clientWidth })));
    const page0 = await page.evaluate(src => eval(src)(document.querySelector('main')), '(' + CHECK.toString() + ')');
    r.drawings = await page.evaluate(() => [...document.querySelectorAll('.tb-canvas svg')].map(s => ({ name: s.getAttribute('aria-label').slice(0, 50), width: Math.round(s.getBoundingClientRect().width), height: Math.round(s.getBoundingClientRect().height), minLabel: Math.min(...[...s.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize))) })));
    r.defaultIssues = page0.issues; r.minLabel = page0.min;
    r.labs = [];
    const nLabs = await page.$$eval('section.lesson-lab', s => s.length);
    for (let li = 0; li < nLabs; li++) {
      const root = (await page.$$('section.lesson-lab'))[li];
      await root.scrollIntoViewIfNeeded();
      const res = await page.evaluate(async ([li, src]) => {
        const root = document.querySelectorAll('section.lesson-lab')[li];
        const tick = () => new Promise(r => setTimeout(r, 25));
        const setRange = (e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
        const groups = () => [...root.querySelectorAll('.tb-choice')].map(g => [...g.querySelectorAll('button')]);
        const sliders = () => [...root.querySelectorAll('.tb-controls input[type=range]')];
        const defaults = groups().map(g => g.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
        const sDefaults = sliders().map(s => Number(s.value));
        const combos = groups().reduce((acc, g) => acc.flatMap(a => g.map((_, k) => [...a, k])), [[]]);
        const issues = []; let min = Infinity; const heights = []; let states = 0;
        const steps = s => { const a = Number(s.min), b = Number(s.max), st = Number(s.step); const out = []; for (let v = a; v <= b + 1e-9; v += st) out.push(Number(v.toFixed(6))); return out; };
        const quarter = s => { const a = Number(s.min), b = Number(s.max), st = Number(s.step); return [0, .25, .5, .75, 1].map(f => Number((Math.round((a + f * (b - a)) / st) * st).toFixed(6))); };
        const check = async tag => {
          await tick(); states++;
          const r = eval(src)(root); min = Math.min(min, r.min);
          heights.push(Math.round(root.querySelector('.tb-canvas svg').getBoundingClientRect().height));
          r.issues.forEach(s => issues.push(tag + ': ' + s));
          const ro = root.querySelector('.tb-readout').innerText;
          for (const k of ['undefined', 'NaN', 'Infinity', 'null']) if (ro.includes(k)) issues.push(tag + ': readout ' + k);
          if (/(^|[\s(\[=,:])-\d/.test(ro)) issues.push(tag + ': hyphen-minus in readout');
          const svgText = [...root.querySelectorAll('svg text')].map(t => t.textContent).join(' ');
          if (/(^|[\s(\[=,:])-\d/.test(svgText)) issues.push(tag + ': hyphen-minus in drawing');
        };
        for (const combo of combos) {
          for (let g = 0; g < combo.length; g++) { groups()[g][combo[g]].click(); await tick(); }
          const S = sliders();
          for (let i = 0; i < S.length; i++) {
            for (const v of steps(S[i])) { setRange(sliders()[i], v); await check(`${combo.join(',')} s${i}=${v}`); }
            setRange(sliders()[i], sDefaults[i]);
          }
          const grid = S.reduce((acc, s) => acc.flatMap(a => quarter(s).map(v => [...a, v])), [[]]);
          for (const vals of grid) { vals.forEach((v, i) => setRange(sliders()[i], v)); await check(`${combo.join(',')} grid=${vals.join('/')}`); }
          sDefaults.forEach((v, i) => setRange(sliders()[i], v));
        }
        for (let g = 0; g < defaults.length; g++) { groups()[g][defaults[g]].click(); await tick(); }
        return { states, issues, min, maxHeight: Math.max(...heights), minHeight: Math.min(...heights), defaults };
      }, [li, '(' + CHECK.toString() + ')']);
      const controls = await page.evaluate(async li => {
        const root = document.querySelectorAll('section.lesson-lab')[li];
        const tick = () => new Promise(r => setTimeout(r, 60));
        const setRange = (e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
        const snap = () => [...document.querySelectorAll('.tb-canvas svg')].map(s => s.outerHTML);
        const out = [];
        const sel = '.tb-controls input[type=range], .tb-controls button';
        const count = root.querySelectorAll(sel).length;
        for (let k = 0; k < count; k++) {
          const c = root.querySelectorAll(sel)[k];
          const label = c.tagName === 'INPUT' ? c.closest('label').textContent.trim() : c.textContent.trim();
          let undo = null;
          if (/^Reset/.test(label)) { const s = root.querySelectorAll('.tb-controls input[type=range]')[0]; if (s) { setRange(s, Number(s.min)); await tick(); } }
          if (c.tagName === 'BUTTON' && c.getAttribute('aria-pressed') === 'true') { const sib = [...c.parentElement.children].find(b => b !== c); sib.click(); await tick(); }
          const before = snap();
          if (c.tagName === 'INPUT') { const old = Number(c.value); const nv = old + Number(c.step) <= Number(c.max) ? old + Number(c.step) : old - Number(c.step); setRange(c, nv); undo = () => setRange(c, old); }
          else root.querySelectorAll(sel)[k].click();
          await tick();
          const after = snap();
          const svgs = [...document.querySelectorAll('.tb-canvas svg')];
          const cr = root.querySelectorAll(sel)[k].getBoundingClientRect();
          const dist = after.map((h, i) => (h !== before[i] ? (() => { const b = svgs[i].getBoundingClientRect(); return Math.max(0, cr.top - b.bottom, b.top - cr.bottom); })() : null)).filter(x => x !== null);
          out.push({ control: label.slice(0, 40), changedDrawings: dist.length, distance: dist.length ? Math.round(Math.min(...dist)) : null });
          if (undo) { undo(); await tick(); }
        }
        return out;
      }, li);
      await page.evaluate(li => { const root = document.querySelectorAll('section.lesson-lab')[li]; const reset = [...root.querySelectorAll('.tb-controls button')].find(b => /^Reset/.test(b.textContent)); if (reset) reset.click(); }, li);
      await page.waitForTimeout(150);
      const gap = await root.evaluate(r => { const s = r.querySelector('.tb-canvas svg').getBoundingClientRect(); const c = r.querySelector('.tb-controls').getBoundingClientRect(); const last = [...r.querySelectorAll('.tb-controls button, .tb-controls input')].pop().getBoundingClientRect(); return { drawingToControls: Math.round(c.top - s.bottom), drawingBottomToLastControl: Math.round(last.bottom - s.bottom), drawingHeight: Math.round(s.height), screen: innerHeight }; });
      const buttonsClipped = await root.evaluate(r => [...r.querySelectorAll('.tb-controls button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent));
      r.labs.push({ lab: li, states: res.states, minLabel: res.min, heights: [res.minHeight, res.maxHeight], issueCount: res.issues.length, issues: [...new Set(res.issues)].slice(0, 40), controls, gap, buttonsClipped });
    }
    r.errors = errors.splice(0);
    report.widths[w] = r;
    console.log(w, JSON.stringify({ font: r.htmlFont, sw: r.scrollWidth, cw: r.clientWidth, col: r.column, cut: r.cut.words, breaks: r.cut.midWordBreaks, tables: r.tables, defaultIssues: r.defaultIssues, minLabel: r.minLabel, drawings: r.drawings.map(d => [d.width, d.height, d.minLabel]), labs: r.labs.map(l => ({ states: l.states, issues: l.issueCount, first: l.issues.slice(0, 8), min: l.minLabel, heights: l.heights, maxControl: Math.max(...l.controls.map(c => c.distance ?? 1e9)), controls: l.controls, gap: l.gap, clippedButtons: l.buttonsClipped })), errors: r.errors }));
  }
  await load(page, 1280);
  report.text = await page.evaluate(() => {
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('pre, code, .katex-mathml, script, style, svg').forEach(e => e.remove());
    const prose = main.innerText || main.textContent;
    const hits = (re) => [...prose.matchAll(re)].map(m => prose.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' '));
    return {
      rawNotation: hits(/[_^{}\\]/g),
      processWords: hits(/\b(new|original|earlier|unchanged|retain\w*|preserv\w*|witness\w*|supplied|supplies|accepted|fixture\w*|owns?|owner\w*|author\w*|manuscript|draft|preset\w*|previous|inspected|evidence)\b/gi),
      runOns: hits(/[a-z][+−][.\d]|,\d|[a-z]{2}\d{2,}|\d[a-z]{3,}|[a-z]\)[a-z]/g),
      leftRight: hits(/\b(left|right|above|below)\b/gi),
      hyphenMinus: hits(/(^|[\s(\[=,])-\d/g),
      literals: hits(/\b(undefined|NaN|Infinity|null)\b/g),
    };
  });
  const tasks = [
    { n: 1, needles: ['[2,1,5]', '2, 1, 5', '[1,2,3]', '1, 2, 3]', '1/3', '−1/3', '[0, −1/3, 1]', '36 ÷'] },
    { n: 3, needles: ['teacher', 'Teacher', '.cpu()', 'two devices', 'Expected all tensors', 'same device'] },
  ];
  report.leaks = await page.evaluate(tasks => {
    const clone = document.querySelector('main').cloneNode(true);
    const p = clone.querySelector('[data-lesson-ending="practice"]'); if (p) p.remove();
    const body = clone.textContent + '\n' + [...clone.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('\n');
    return tasks.map(t => ({ task: t.n, hits: t.needles.filter(nd => body.includes(nd)).map(nd => { const i = body.indexOf(nd); return `${nd} … ${body.slice(Math.max(0, i - 50), i + 40).replace(/\s+/g, ' ')}`; }) }));
  }, tasks);
  report.practiceText = await page.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); return document.querySelector('[data-lesson-ending="practice"]').innerText; });
  report.errors = errors;
  console.log('text', JSON.stringify(report.text), '\nleaks', JSON.stringify(report.leaks));
  fs.writeFileSync(outFile, JSON.stringify(report, null, 1));
  await ctx.close();
})();

// Rendered checks for the LLM Serving Frameworks lesson (adapted from the Vector Databases lesson-check.cjs).
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node lesson-check.cjs <origin> <profileDir> <out.json> [widths]
// profileDir: an Edge profile whose Default/Preferences sets {"webkit":{"webprefs":{"default_font_size":32}}}.
// Per width: html font size, page sideways overflow, words cut by the viewport or a clipping ancestor,
// full label checks on every drawing (sampled stroke through a label, fill over a label, overlap,
// outside, under 12 px, literal undefined/NaN/...), smallest drawing label; then each lab swept over
// EVERY reachable state (every choice x every integer value of every slider) with an analytic label
// check (straight segments and mark boxes against shrunken label boxes) and the full sampled check on
// every state; per-control distance to the drawing it changes (control operated, every drawing's
// markup diffed); gap from each lab drawing to its controls.
// Once: rendered-prose scans and the practice leak check.
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [origin, profile, outFile, widthArg] = process.argv.slice(2);
const widths = (widthArg || '390,768,1280').split(',').map(Number);
const URL = `${origin}/learn/topic/llm-serving-frameworks-vllm-tgi-sglang-tensorrt-llm`;

const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('.srv-canvas svg')];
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
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter(m => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && !m.closest('text,defs,marker,pattern'); });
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
    const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter(m => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && !m.closest('text,defs,marker,pattern'); });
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

// In-page exhaustive sweep of one lab: every choice x every integer value of every slider.
// Each state gets the analytic light check, and the full sampled CHECK when `full` is set.
const SWEEP = async ({ labIndex, checkSrc }) => {
  const CHECKFN = eval(checkSrc);
  const root = document.querySelectorAll('section.lesson-lab')[labIndex];
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  const tick = () => new Promise(r => setTimeout(r, 0));
  const set = (e, v) => { setter.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const hits = (s, b) => { let t0 = 0, t1 = 1; const dx = s[2] - s[0], dy = s[3] - s[1];
    for (const [p, q] of [[-dx, s[0] - b.left], [dx, b.right - s[0]], [-dy, s[1] - b.top], [dy, b.bottom - s[1]]]) { if (p === 0) { if (q < 0) return false; continue; } const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } return t0 <= t1; };
  const light = () => {
    const out = []; let min = Infinity;
    const svg = root.querySelector('.srv-canvas svg'); const sr = svg.getBoundingClientRect();
    const texts = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(); const iy = r.height * 0.2; min = Math.min(min, parseFloat(getComputedStyle(t).fontSize)); return { s: t.textContent, r, b: { left: r.left + 1, right: r.right - 1, top: r.top + iy, bottom: r.bottom - iy } }; });
    for (const x of texts) if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside ${x.s}`);
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i].r, b = texts[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) out.push(`overlap ${texts[i].s}|${texts[j].s}`); }
    const ctm = svg.getScreenCTM();
    const P = (x, y) => [ctm.a * x + ctm.c * y + ctm.e, ctm.b * x + ctm.d * y + ctm.f];
    for (const l of svg.querySelectorAll('line')) { if (l.closest('defs,pattern,marker')) continue; const sw = parseFloat(l.getAttribute('stroke-width') || 1) / 2; const a = P(+l.getAttribute('x1'), +l.getAttribute('y1')), b = P(+l.getAttribute('x2'), +l.getAttribute('y2'));
      for (const x of texts) if (hits([...a, ...b], { left: x.b.left - sw, right: x.b.right + sw, top: x.b.top - sw, bottom: x.b.bottom + sw })) out.push(`line through ${x.s}`); }
    for (const m of svg.querySelectorAll('rect,circle,path')) { if (m.closest('defs,pattern,marker')) continue; const r = m.getBoundingClientRect();
      for (const x of texts) { if (r.left <= x.b.left && r.right >= x.b.right && r.top <= x.b.top && r.bottom >= x.b.bottom) continue; /* a box drawn behind its own label */ const ox = Math.min(r.right, x.b.right) - Math.max(r.left, x.b.left), oy = Math.min(r.bottom, x.b.bottom) - Math.max(r.top, x.b.top); if (ox > 0.5 && oy > 0.5) out.push(`${m.tagName} over ${x.s}`); } }
    const text = root.innerText;
    for (const k of ['undefined', 'NaN', 'Infinity', 'null']) if (new RegExp('(^|[^A-Za-z])' + k + '([^A-Za-z]|$)').test(text)) out.push('literal ' + k);
    // Schedule chips (rx=2 rects) must each carry their Pn/D1 label.
    const chips = svg.querySelectorAll('rect[rx="2"]').length, chipLabels = texts.filter(x => /^(P\d+|D1)$/.test(x.s)).length;
    if (chips && chips !== chipLabels) out.push(`chip labels ${chipLabels}/${chips}`);
    return { out, min };
  };
  const groups = [...root.querySelectorAll('.srv-choice')].map(g => [...g.querySelectorAll('button')]);
  const combos = groups.reduce((acc, g) => acc.flatMap(a => g.map((_, k) => [...a, k])), [[]]);
  const ranges = [...root.querySelectorAll('input[type=range]')];
  const values = ranges.map(e => { const v = []; for (let x = Number(e.min); x <= Number(e.max); x += Number(e.step || 1)) v.push(x); return v; });
  const grid = values.reduce((acc, vs) => acc.flatMap(a => vs.map(v => [...a, v])), [[]]);
  const issues = new Map(), full = new Map(); let states = 0; let min = Infinity;
  for (const combo of combos) {
    combo.forEach((k, g) => groups[g][k].click()); await tick();
    for (const point of grid) {
      point.forEach((v, i) => set(ranges[i], v)); await tick(); states++;
      const r = light(); min = Math.min(min, r.min);
      for (const o of r.out) { const key = `${combo.join(',')}: ${o}`; if (!issues.has(key)) issues.set(key, point.join('/')); }
      const f = CHECKFN(root);
      for (const o of f.issues) { const key = `${combo.join(',')}: ${o}`; if (!full.has(key)) full.set(key, point.join('/')); }
    }
  }
  root.querySelector('.srv-reset').click();
  return { states, min, issues: [...issues].map(([k, v]) => `${k} (first at ${v})`), fullIssues: [...full].map(([k, v]) => `${k} (first at ${v})`) };
};

async function load(page, w) {
  await page.setViewportSize({ width: w, height: w === 390 ? 844 : w === 768 ? 1024 : 900 });
  await page.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(800);
}
const setRange = (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
const labs = page => page.$$('section.lesson-lab');

(async () => {
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  const report = { url: URL, widths: {} };
  for (const w of widths) {
    await load(page, w);
    const r = {};
    Object.assign(r, await page.evaluate(() => ({ htmlFont: getComputedStyle(document.documentElement).fontSize, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, column: document.querySelector('.srv-lesson').clientWidth })));
    r.cut = await page.evaluate(() => {
      document.querySelectorAll('details').forEach(d => { d.open = true; });
      const W = document.documentElement.clientWidth, out = []; let scrolled = 0;
      const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) {
        if (!n.textContent.trim()) continue; const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.nt-lab-label,.sr-only,.visually-hidden')) continue;
        let scroller = null; const clips = [];
        for (let a = p; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll)/.test(c.overflowX)) { scroller = a; break; } if (/(hidden|clip)/.test(c.overflowX) || a.tagName.toLowerCase() === 'svg') clips.push(a); }
        if (scroller) { scrolled++; continue; }
        const re = /\S+/g; let m;
        while ((m = re.exec(n.textContent))) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const b = g.getBoundingClientRect(); if (!b.width) continue; let why = ''; if (b.right > W + 0.5 || b.left < -0.5) why = 'viewport'; else for (const c of clips) { const cr = c.getBoundingClientRect(); if (b.right > cr.right + 1 || b.left < cr.left - 1) { why = 'clipped by ' + c.tagName; break; } } if (why) out.push(`${m[0].slice(0, 30)} (${why})`); }
      }
      document.querySelectorAll('details').forEach(d => { d.open = false; });
      return { words: out.slice(0, 40), wordsInScrollers: scrolled };
    });
    r.selects = await page.$$eval('main select', s => s.length);
    r.tables = await page.evaluate(() => [...document.querySelectorAll('.srv-table-wrap')].map(t => ({ mode: t.querySelector('table') ? 'table' : 'cards', overflow: t.scrollWidth - t.clientWidth })));
    const page0 = await page.evaluate(src => eval(src)(document.querySelector('main')), '(' + CHECK.toString() + ')');
    r.drawings = await page.evaluate(() => [...document.querySelectorAll('.srv-canvas svg')].map(s => ({ name: s.getAttribute('aria-label').slice(0, 50), width: Math.round(s.getBoundingClientRect().width), height: Math.round(s.getBoundingClientRect().height), minLabel: Math.min(...[...s.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize))) })));
    r.defaultIssues = page0.issues; r.minLabel = page0.min;
    r.labs = [];
    const all = await labs(page);
    for (let li = 0; li < all.length; li++) {
      const root = (await labs(page))[li];
      await root.scrollIntoViewIfNeeded();
      const sweep = await page.evaluate(SWEEP, { labIndex: li, checkSrc: '(' + CHECK.toString() + ')' });
      await (await root.$('.srv-reset')).click();
      // Per-control distance to every drawing whose markup changes.
      const controls = [];
      const handles = [...(await root.$$('.srv-choice button')), ...(await root.$$('input[type=range]'))];
      for (const h of handles) {
        const isRange = await h.evaluate(e => e.type === 'range');
        if (!isRange && await h.evaluate(e => e.getAttribute('aria-pressed') === 'true')) { const sib = await h.evaluateHandle(e => [...e.parentElement.children].find(b => b !== e)); await sib.asElement().click(); await page.waitForTimeout(80); }
        const before = await page.$$eval('.srv-canvas svg', s => s.map(x => x.outerHTML));
        const label = await h.evaluate(e => (e.type === 'range' ? e.closest('label').textContent : e.textContent).trim().slice(0, 30));
        if (isRange) { const [v, mn, mx] = await h.evaluate(e => [Number(e.value), Number(e.min), Number(e.max)]); await setRange(h, v === mx ? mn : mx); } else await h.click();
        await page.waitForTimeout(80);
        const after = await page.$$eval('.srv-canvas svg', s => s.map(x => x.outerHTML));
        const changed = after.map((html, i) => html !== before[i]);
        const sel = await h.evaluate(e => { const q = e.type === 'range' ? 'section.lesson-lab input[type=range]' : 'section.lesson-lab .srv-choice button'; return { q, i: [...document.querySelectorAll(q)].indexOf(e) }; });
        const dist = await page.evaluate(([idx, sel]) => {
          const svgs = [...document.querySelectorAll('.srv-canvas svg')]; const c = document.querySelectorAll(sel.q)[sel.i].getBoundingClientRect();
          return idx.map((ch, i) => { if (!ch) return null; const b = svgs[i].getBoundingClientRect(); return Math.max(0, c.top - b.bottom, b.top - c.bottom); }).filter(x => x !== null);
        }, [changed, sel]);
        controls.push({ control: label, changedDrawings: dist.length, distance: dist.length ? Math.round(Math.min(...dist)) : null });
        await (await root.$('.srv-reset')).click();
      }
      const gap = await root.evaluate(r => { const s = r.querySelector('.srv-canvas svg').getBoundingClientRect(); const c = r.querySelector('.srv-controls').getBoundingClientRect(); const last = [...r.querySelectorAll('.srv-controls input, .srv-controls button')].pop().getBoundingClientRect(); return { drawingToControls: Math.round(c.top - s.bottom), drawingBottomToLastControl: Math.round(last.bottom - s.bottom), drawingHeight: Math.round(s.height), screen: innerHeight }; });
      r.labs.push({ lab: li, states: sweep.states, minLabel: sweep.min, sweepIssues: sweep.issues.slice(0, 40), sweepIssueCount: sweep.issues.length, fullIssues: sweep.fullIssues.slice(0, 40), fullIssueCount: sweep.fullIssues.length, controls, gap });
    }
    r.errors = errors.splice(0);
    report.widths[w] = r;
    console.log(w, JSON.stringify({ font: r.htmlFont, sw: r.scrollWidth, cw: r.clientWidth, col: r.column, cut: r.cut.words, selects: r.selects, tables: r.tables, defaultIssues: r.defaultIssues, minLabel: r.minLabel, drawings: r.drawings.map(d => [d.width, d.height, d.minLabel]), labs: r.labs.map(l => ({ states: l.states, sweepIssues: l.sweepIssueCount, first: l.sweepIssues.slice(0, 6), fullIssues: l.fullIssueCount, firstFull: l.fullIssues.slice(0, 6), min: l.minLabel, maxControl: Math.max(...l.controls.map(c => c.distance ?? 1e9)), controls: l.controls.map(c => `${c.control}:${c.distance}`).join(' | '), gap: l.gap })), errors: r.errors }));
  }
  await load(page, 1280);
  report.text = await page.evaluate(() => {
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('pre, code, .katex-mathml, script, style').forEach(e => e.remove());
    const prose = main.innerText || main.textContent;
    const hits = (re) => [...prose.matchAll(re)].map(m => prose.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' '));
    return {
      rawNotation: hits(/[_^{}\\]/g),
      processWords: hits(/\b(new|original|earlier|unchanged|retain\w*|preserv\w*|witness\w*|supplied|accepted|fixture\w*|owns?|owner\w*|author\w*|manuscript|draft|preset\w*|constructed|counterexample\w*|recorded|reviewed|executed|deliberately|verification machine|claimed)\b/gi),
      runOns: hits(/[a-z][+−][.\d]|,\d|[a-z]{2}\d{2,}|\d[a-z]{3,}/g),
      leftRight: hits(/\b(left|right)\b/gi),
      exampleNames: hits(/example-\d\d/g),
    };
  });
  report.fileNames = await page.$$eval('.lesson-code__filename', s => s.map(x => x.textContent));
  const tasks = [
    { n: 1, needles: ['40, 37', '34-token', '80 slots', '48 ', '×3', '3 references', 'system prompt', 'pages of 16', '⌊34'] },
    { n: 2, needles: ['0…p', 'p+1', 'p + 1', 'two-token chunk', 'entire preallocated capacity'] },
    { n: 3, needles: ['overload case', 'repeated-prefix case', 'randomize the test order'] },
  ];
  report.leaks = await page.evaluate(tasks => {
    const clone = document.querySelector('main').cloneNode(true);
    const p = clone.querySelector('[data-lesson-ending="practice"]'); if (p) p.remove();
    const body = clone.textContent + '\n' + [...clone.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('\n');
    return tasks.map(t => ({ task: t.n, hits: t.needles.filter(nd => body.includes(nd)).map(nd => { const i = body.indexOf(nd); return `${nd} … ${body.slice(Math.max(0, i - 50), i + 40).replace(/\s+/g, ' ')}`; }) }));
  }, tasks);
  report.practiceText = await page.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); return document.querySelector('[data-lesson-ending="practice"]').innerText; });
  report.errors = errors;
  console.log('text', JSON.stringify(report.text), '\nfiles', JSON.stringify(report.fileNames), '\nleaks', JSON.stringify(report.leaks));
  fs.writeFileSync(outFile, JSON.stringify(report, null, 1));
  await ctx.close();
})();

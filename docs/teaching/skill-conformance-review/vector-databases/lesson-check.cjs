// Rendered checks for the Vector Databases lesson.
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node lesson-check.cjs <origin> <profileDir> <out.json> [widths] [fullStep]
// profileDir: an Edge profile whose Default/Preferences sets {"webkit":{"webprefs":{"default_font_size":32}}}.
// Per width: html font size, page sideways overflow, words cut by the viewport or a clipping ancestor,
// full label checks on every drawing (sampled stroke through a label, fill over a label, overlap,
// outside, under 12 px, literal undefined/NaN/...), smallest drawing label; then each lab swept over
// EVERY reachable state (every choice combination x every slider step of both query sliders) with an
// analytic label check (straight segments and mark boxes against shrunken label boxes), plus the full
// sampled check on a grid of slider positions; per-control distance to the drawing it changes (control
// operated, every drawing's markup diffed); gap from each lab drawing to its controls.
// Once: rendered-prose scans and the practice leak check.
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [origin, profile, outFile, widthArg, stepArg] = process.argv.slice(2);
const widths = (widthArg || '390,768,1280').split(',').map(Number);
const fullStep = Number(stepArg || 10); // slider steps between full sampled checks
const URL = `${origin}/learn/topic/vector-databases`;

const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('.vdb-canvas svg')];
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

// In-page exhaustive sweep of one lab: every choice combination x every value of both sliders.
const SWEEP = async ({ labIndex, fullStep }) => {
  const root = document.querySelectorAll('section.lesson-lab')[labIndex];
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  const tick = () => new Promise(r => setTimeout(r, 0));
  const set = (e, v) => { setter.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const hits = (s, b) => { let t0 = 0, t1 = 1; const dx = s[2] - s[0], dy = s[3] - s[1];
    for (const [p, q] of [[-dx, s[0] - b.left], [dx, b.right - s[0]], [-dy, s[1] - b.top], [dy, b.bottom - s[1]]]) { if (p === 0) { if (q < 0) return false; continue; } const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } return t0 <= t1; };
  const light = () => {
    const out = []; let min = Infinity;
    const svg = root.querySelector('.vdb-canvas svg'); const sr = svg.getBoundingClientRect();
    const texts = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(); const iy = r.height * 0.2; min = Math.min(min, parseFloat(getComputedStyle(t).fontSize)); return { s: t.textContent, r, b: { left: r.left + 1, right: r.right - 1, top: r.top + iy, bottom: r.bottom - iy } }; });
    for (const x of texts) if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside ${x.s}`);
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i].r, b = texts[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) out.push(`overlap ${texts[i].s}|${texts[j].s}`); }
    const ctm = svg.getScreenCTM();
    const P = (x, y) => [ctm.a * x + ctm.c * y + ctm.e, ctm.b * x + ctm.d * y + ctm.f];
    for (const l of svg.querySelectorAll('line')) { const sw = parseFloat(l.getAttribute('stroke-width') || 1) / 2; const a = P(+l.getAttribute('x1'), +l.getAttribute('y1')), b = P(+l.getAttribute('x2'), +l.getAttribute('y2'));
      for (const x of texts) if (hits([...a, ...b], { left: x.b.left - sw, right: x.b.right + sw, top: x.b.top - sw, bottom: x.b.bottom + sw })) out.push(`line through ${x.s}`); }
    for (const m of svg.querySelectorAll('rect,circle,path')) { const r = m.getBoundingClientRect(); const hollow = getComputedStyle(m).fill === 'none';
      for (const x of texts) { if (hollow && r.left <= x.b.left && r.right >= x.b.right && r.top <= x.b.top && r.bottom >= x.b.bottom) continue; /* a stroke-only outline around the label */ const ox = Math.min(r.right, x.b.right) - Math.max(r.left, x.b.left), oy = Math.min(r.bottom, x.b.bottom) - Math.max(r.top, x.b.top); if (ox > 0.5 && oy > 0.5) out.push(`${m.tagName} over ${x.s}`); } }
    const text = root.innerText;
    for (const k of ['undefined', 'NaN', 'Infinity', 'null']) if (new RegExp('(^|[^A-Za-z])' + k + '([^A-Za-z]|$)').test(text)) out.push('literal ' + k);
    return { out, min };
  };
  const groups = [...root.querySelectorAll('.vdb-choice')].map(g => [...g.querySelectorAll('button')]);
  const combos = groups.reduce((acc, g) => acc.flatMap(a => g.map((_, k) => [...a, k])), [[]]);
  const issues = new Map(); let states = 0; let min = Infinity; const fullPoints = [];
  for (const combo of combos) {
    combo.forEach((k, g) => groups[g][k].click()); await tick();
    const [sx, sy] = root.querySelectorAll('input[type=range]');
    for (let i = 0; i <= 50; i++) { set(sx, (i / 10).toFixed(1));
      for (let j = 0; j <= 50; j++) { set(sy, (j / 10).toFixed(1)); await tick(); states++;
        const r = light(); min = Math.min(min, r.min);
        for (const o of r.out) { const key = `${combo.join(',')}: ${o}`; if (!issues.has(key)) issues.set(key, `x ${i / 10} y ${j / 10}`); }
        if (i % fullStep === 0 && j % fullStep === 0) fullPoints.push([combo, i, j]);
      } }
  }
  root.querySelector('.vdb-reset').click();
  return { states, min, issues: [...issues].map(([k, v]) => `${k} (first at ${v})`), fullPoints };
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
    Object.assign(r, await page.evaluate(() => ({ htmlFont: getComputedStyle(document.documentElement).fontSize, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, column: document.querySelector('.vdb-lesson').clientWidth })));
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
    r.tables = await page.evaluate(() => [...document.querySelectorAll('.vdb-table-wrap')].map(t => ({ mode: t.querySelector('table') ? 'table' : 'cards', overflow: t.scrollWidth - t.clientWidth })));
    const page0 = await page.evaluate(src => eval(src)(document.querySelector('main')), '(' + CHECK.toString() + ')');
    r.drawings = await page.evaluate(() => [...document.querySelectorAll('.vdb-canvas svg')].map(s => ({ name: s.getAttribute('aria-label').slice(0, 50), width: Math.round(s.getBoundingClientRect().width), height: Math.round(s.getBoundingClientRect().height), minLabel: Math.min(...[...s.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize))) })));
    r.defaultIssues = page0.issues; r.minLabel = page0.min;
    r.labs = [];
    const all = await labs(page);
    for (let li = 0; li < all.length; li++) {
      const root = (await labs(page))[li];
      await root.scrollIntoViewIfNeeded();
      // Synchronous render check: one slider change must be visible immediately in the same task.
      const sync = await root.evaluate(async r => { const e = r.querySelector('input[type=range]'); const before = r.querySelector('.vdb-canvas svg').outerHTML; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, '4.4'); e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(res => setTimeout(res, 0)); const ok = r.querySelector('.vdb-canvas svg').outerHTML !== before; r.querySelector('.vdb-reset').click(); await new Promise(res => setTimeout(res, 0)); return ok; });
      const sweep = await page.evaluate(SWEEP, { labIndex: li, fullStep });
      // Full sampled check on the grid of slider positions collected by the sweep.
      const fullIssues = []; let fullStates = 0;
      for (const [combo, i, j] of sweep.fullPoints) {
        const res = await page.evaluate(async ([li, combo, i, j, src]) => {
          const root = document.querySelectorAll('section.lesson-lab')[li];
          const groups = [...root.querySelectorAll('.vdb-choice')].map(g => [...g.querySelectorAll('button')]);
          combo.forEach((k, g) => groups[g][k].click()); await new Promise(r => setTimeout(r, 0));
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          const [sx, sy] = root.querySelectorAll('input[type=range]');
          for (const [e, v] of [[sx, i / 10], [sy, j / 10]]) { setter.call(e, v.toFixed(1)); e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 0)); }
          return eval(src)(root);
        }, [li, combo, i, j, '(' + CHECK.toString() + ')']);
        fullStates++;
        res.issues.forEach(s => fullIssues.push(`${combo.join(',')} x ${i / 10} y ${j / 10}: ${s}`));
      }
      await (await root.$('.vdb-reset')).click();
      // Per-control distance to every drawing whose markup changes.
      const controls = [];
      const handles = [...(await root.$$('.vdb-choice button')), ...(await root.$$('input[type=range]'))];
      for (const h of handles) {
        const isRange = await h.evaluate(e => e.type === 'range');
        if (!isRange && await h.evaluate(e => e.getAttribute('aria-pressed') === 'true')) { const sib = await h.evaluateHandle(e => [...e.parentElement.children].find(b => b !== e)); await sib.asElement().click(); await page.waitForTimeout(80); }
        const before = await page.$$eval('.vdb-canvas svg', s => s.map(x => x.outerHTML));
        const label = await h.evaluate(e => (e.type === 'range' ? e.closest('label').textContent : e.textContent).trim().slice(0, 30));
        if (isRange) { const [v, mn, mx] = await h.evaluate(e => [Number(e.value), Number(e.min), Number(e.max)]); await setRange(h, v === mx ? mn : 4.4); } else await h.click();
        await page.waitForTimeout(80);
        const after = await page.$$eval('.vdb-canvas svg', s => s.map(x => x.outerHTML));
        const changed = after.map((html, i) => html !== before[i]);
        const sel = await h.evaluate(e => { const q = e.type === 'range' ? 'section.lesson-lab input[type=range]' : 'section.lesson-lab .vdb-choice button'; return { q, i: [...document.querySelectorAll(q)].indexOf(e) }; });
        const dist = await page.evaluate(([idx, sel]) => {
          const svgs = [...document.querySelectorAll('.vdb-canvas svg')]; const c = document.querySelectorAll(sel.q)[sel.i].getBoundingClientRect();
          return idx.map((ch, i) => { if (!ch) return null; const b = svgs[i].getBoundingClientRect(); return Math.max(0, c.top - b.bottom, b.top - c.bottom); }).filter(x => x !== null);
        }, [changed, sel]);
        controls.push({ control: label, changedDrawings: dist.length, distance: dist.length ? Math.round(Math.min(...dist)) : null });
        await (await root.$('.vdb-reset')).click();
      }
      const gap = await root.evaluate(r => { const s = r.querySelector('.vdb-canvas svg').getBoundingClientRect(); const c = r.querySelector('.vdb-controls').getBoundingClientRect(); const last = [...r.querySelectorAll('.vdb-controls input, .vdb-controls button')].pop().getBoundingClientRect(); return { drawingToControls: Math.round(c.top - s.bottom), drawingBottomToLastControl: Math.round(last.bottom - s.bottom), drawingHeight: Math.round(s.height), screen: innerHeight }; });
      r.labs.push({ lab: li, sync, states: sweep.states, minLabel: sweep.min, sweepIssues: sweep.issues.slice(0, 40), sweepIssueCount: sweep.issues.length, fullStates, fullIssues: [...new Set(fullIssues)].slice(0, 40), fullIssueCount: new Set(fullIssues).size, controls, gap });
    }
    r.errors = errors.splice(0);
    report.widths[w] = r;
    console.log(w, JSON.stringify({ font: r.htmlFont, sw: r.scrollWidth, cw: r.clientWidth, col: r.column, cut: r.cut.words.length, tables: r.tables, defaultIssues: r.defaultIssues, minLabel: r.minLabel, drawings: r.drawings.map(d => [d.width, d.height, d.minLabel]), labs: r.labs.map(l => ({ sync: l.sync, states: l.states, sweepIssues: l.sweepIssueCount, first: l.sweepIssues.slice(0, 5), full: l.fullStates, fullIssues: l.fullIssueCount, firstFull: l.fullIssues.slice(0, 5), min: l.minLabel, maxControl: Math.max(...l.controls.map(c => c.distance ?? 1e9)), controls: l.controls.map(c => `${c.control}:${c.distance}`).join(' | '), gap: l.gap })), errors: r.errors }));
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
      processWords: hits(/\b(new|original|earlier|unchanged|retain\w*|preserv\w*|witness\w*|supplied|accepted|fixture\w*|owns?|owner\w*|author\w*|manuscript|draft|preset\w*|constructed|counterexample\w*|recorded|reviewed|independently checked)\b/gi),
      runOns: hits(/[a-z][+−][.\d]|,\d|[a-z]{2}\d{2,}|\d[a-z]{3,}/g),
      leftRight: hits(/\b(left|right|above|below)\b/gi),
    };
  });
  const tasks = [
    { n: 1, needles: ['(3, 1)', '3/√10', '3 versus 1', '0 versus 5'] },
    { n: 2, needles: ['2%', '0.02', '150', '418', '0.579', '0.9901', 'support-ticket', 'tenant owns'] },
    { n: 3, needles: ['0.31', '0.29', '0.96', 'ef = 64', '512', 'precision@5', '200 judged'] },
    { n: 4, needles: ['unknown ID', 'source-version payload', 'duplicate vectors'] },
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

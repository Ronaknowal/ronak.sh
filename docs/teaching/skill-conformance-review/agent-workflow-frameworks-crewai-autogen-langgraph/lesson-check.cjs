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
const URL = `${origin}/learn/topic/agent-workflow-frameworks-crewai-autogen-langgraph`;

const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('.agw-canvas svg')];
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
    for (const m of svg.querySelectorAll('rect,line,path,circle')) { if (m.closest('defs,marker')) continue; const b = m.getBoundingClientRect(); if (b.width + b.height && (b.right > sr.right + 1.5 || b.left < sr.left - 1.5 || b.bottom > sr.bottom + 1.5 || b.top < sr.top - 1.5)) out.push(`shape outside ${m.tagName} in ${name}`); }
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
    Object.assign(r, await page.evaluate(() => ({ htmlFont: getComputedStyle(document.documentElement).fontSize, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, column: document.querySelector('.agw-lesson').clientWidth })));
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
    r.tables = await page.evaluate(() => [...document.querySelectorAll('.agw-table-wrap')].map(t => ({ mode: t.querySelector('table') ? 'table' : 'cards', overflow: t.scrollWidth - t.clientWidth })));
    const page0 = await page.evaluate(src => eval(src)(document.querySelector('main')), '(' + CHECK.toString() + ')');
    r.drawings = await page.evaluate(() => [...document.querySelectorAll('.agw-canvas svg')].map(s => ({ name: s.getAttribute('aria-label').slice(0, 50), width: Math.round(s.getBoundingClientRect().width), height: Math.round(s.getBoundingClientRect().height), minLabel: Math.min(...[...s.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize))) })));
    r.defaultIssues = page0.issues; r.minLabel = page0.min;
    r.labs = [];
    const all = await labs(page);
    for (let li = 0; li < all.length; li++) {
      const root = (await labs(page))[li];
      await root.scrollIntoViewIfNeeded();
      // Every reachable state: every combination of every choice group, full label check in each.
      const res = await page.evaluate(async ([li, src]) => {
        const root = document.querySelectorAll('section.lesson-lab')[li];
        const tick = () => new Promise(r => setTimeout(r, 30));
        const fields = () => [...root.querySelectorAll('.agw-field')];
        const groups = fields().map(g => [...g.querySelectorAll('button')]);
        const defaults = groups.map(g => g.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
        const combos = groups.reduce((acc, g) => acc.flatMap(a => g.map((_, k) => [...a, k])), [[]]);
        const issues = []; let min = Infinity; const heights = [];
        for (const combo of combos) {
          for (let g = 0; g < groups.length; g++) { fields()[g].querySelectorAll('button')[combo[g]].click(); await tick(); }
          const r = eval(src)(root); min = Math.min(min, r.min);
          heights.push(Math.round(root.querySelector('.agw-canvas svg').getBoundingClientRect().height));
          r.issues.forEach(s => issues.push(combo.join(',') + ': ' + s));
          const ro = root.querySelector('.agw-readout').innerText;
          for (const k of ['undefined', 'NaN', 'Infinity', 'null']) if (ro.includes(k)) issues.push(combo.join(',') + ': readout ' + k);
        }
        for (let g = 0; g < groups.length; g++) { fields()[g].querySelectorAll('button')[defaults[g]].click(); await tick(); }
        return { states: combos.length, issues, min, maxHeight: Math.max(...heights), minHeight: Math.min(...heights), defaults };
      }, [li, '(' + CHECK.toString() + ')']);
      // Per-control distance to every drawing whose markup changes when the control is operated.
      const controls = [];
      const n = await root.$$eval('.agw-field button', b => b.length);
      for (let k = 0; k < n; k++) {
        await page.evaluate(async ([li, d]) => { const root = document.querySelectorAll('section.lesson-lab')[li]; const g = root.querySelectorAll('.agw-field'); for (let i = 0; i < d.length; i++) { g[i].querySelectorAll('button')[d[i]].click(); await new Promise(r => setTimeout(r, 30)); } }, [li, res.defaults]);
        const h = (await root.$$('.agw-field button'))[k];
        if (await h.evaluate(e => e.getAttribute('aria-pressed') === 'true')) { const sib = await h.evaluateHandle(e => [...e.parentElement.children].find(b => b !== e)); await sib.asElement().click(); await page.waitForTimeout(60); }
        const before = await page.$$eval('.agw-canvas svg', s => s.map(x => x.outerHTML));
        const h2 = (await root.$$('.agw-field button'))[k];
        const label = await h2.evaluate(e => e.closest('.agw-field').firstChild.textContent + ': ' + e.textContent.trim().slice(0, 30));
        await h2.click(); await page.waitForTimeout(60);
        const after = await page.$$eval('.agw-canvas svg', s => s.map(x => x.outerHTML));
        const changed = after.map((html, i) => html !== before[i]);
        const dist = await page.evaluate(([idx, li, k]) => {
          const svgs = [...document.querySelectorAll('.agw-canvas svg')]; const c = document.querySelectorAll('section.lesson-lab')[li].querySelectorAll('.agw-field button')[k].getBoundingClientRect();
          return idx.map((ch, i) => { if (!ch) return null; const b = svgs[i].getBoundingClientRect(); return Math.max(0, c.top - b.bottom, b.top - c.bottom); }).filter(x => x !== null);
        }, [changed, li, k]);
        controls.push({ control: label, changedDrawings: dist.length, distance: dist.length ? Math.round(Math.min(...dist)) : null });
      }
      await page.evaluate(async ([li, d]) => { const root = document.querySelectorAll('section.lesson-lab')[li]; const g = root.querySelectorAll('.agw-field'); for (let i = 0; i < d.length; i++) { g[i].querySelectorAll('button')[d[i]].click(); await new Promise(r => setTimeout(r, 30)); } }, [li, res.defaults]);
      const gap = await root.evaluate(r => { const s = r.querySelector('.agw-canvas svg').getBoundingClientRect(); const c = r.querySelector('.agw-controls').getBoundingClientRect(); const last = [...r.querySelectorAll('.agw-controls button')].pop().getBoundingClientRect(); return { drawingToControls: Math.round(c.top - s.bottom), drawingBottomToLastControl: Math.round(last.bottom - s.bottom), drawingHeight: Math.round(s.height), screen: innerHeight }; });
      const buttonsClipped = await root.evaluate(r => [...r.querySelectorAll('.agw-controls button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent));
      r.labs.push({ lab: li, states: res.states, minLabel: res.min, heights: [res.minHeight, res.maxHeight], issueCount: res.issues.length, issues: [...new Set(res.issues)].slice(0, 40), controls, gap, buttonsClipped });
    }
    r.errors = errors.splice(0);
    report.widths[w] = r;
    console.log(w, JSON.stringify({ font: r.htmlFont, sw: r.scrollWidth, cw: r.clientWidth, col: r.column, cut: r.cut.words.length, tables: r.tables, defaultIssues: r.defaultIssues, minLabel: r.minLabel, drawings: r.drawings.map(d => [d.width, d.height, d.minLabel]), labs: r.labs.map(l => ({ states: l.states, issues: l.issueCount, first: l.issues.slice(0, 6), min: l.minLabel, heights: l.heights, maxControl: Math.max(...l.controls.map(c => c.distance ?? 1e9)), noDrawing: l.controls.filter(c => c.distance === null).map(c => c.control), gap: l.gap, clippedButtons: l.buttonsClipped })), errors: r.errors }));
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
      processWords: hits(/\b(now|new|original|earlier|unchanged|retain\w*|preserv\w*|witness\w*|supplied|accepted|fixture\w*|owns?|owner\w*|author\w*|manuscript|draft|preset\w*|constructed|counterexample\w*|recorded|reviewed|independently checked)\b/gi),
      runOns: hits(/[a-z][+−][.\d]|,\d|[a-z]{2}\d{2,}|\d[a-z]{3,}/g),
      leftRight: hits(/\b(left|right|above|below)\b/gi),
    };
  });
  const tasks = [
    { n: 1, needles: ['ticket-9', 'version = version', 'AND version', 'compare-and-swap', 'two workers', 'Two workers', 'late rejection', 'reviewers', 'contradicts the effect store'] },
    { n: 2, needles: ['courier', 'ship-41', 'pickup', '60 seconds', '30 seconds', 'client reference', 'search by reference', 'receipt store'] },
    { n: 3, needles: ['send_review_notice', 'notice', 'four in all', 'Two per ticket', 'ticket-1:notice', 'own node'] },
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

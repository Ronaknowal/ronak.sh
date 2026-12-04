// Rendered checks for the Computer Vision Libraries lesson.
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node lesson-check.cjs <origin> <profileDir> <out.json> [widths]
// profileDir: an Edge profile whose Default/Preferences sets {"webkit":{"webprefs":{"default_font_size":32}}}.
// Per width: html font size, page sideways overflow, words cut by the viewport or a clipping ancestor,
// label checks on every drawing (stroke or fill through a label, overlap, outside, under 12 px, literal
// undefined/NaN/...), smallest drawing label, both labs swept over EVERY reachable state, per-control
// distance to the drawing it changes (control operated, every drawing's markup diffed), and the gap from
// each lab drawing to its first control. Once: rendered-prose scans and the practice leak check.
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [origin, profile, outFile, widthArg] = process.argv.slice(2);
const widths = (widthArg || '390,768,1280').split(',').map(Number);
const URL = `${origin}/learn/topic/computer-vision-libraries`;

const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('.vl-canvas svg')];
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
    const r = { };
    Object.assign(r, await page.evaluate(() => ({ htmlFont: getComputedStyle(document.documentElement).fontSize, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, column: document.querySelector('.vl-lesson').clientWidth })));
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
    const page0 = await page.evaluate(src => eval(src)(document.querySelector('main')), '(' + CHECK.toString() + ')');
    r.drawings = await page.evaluate(() => [...document.querySelectorAll('.vl-canvas svg')].map(s => ({ name: s.getAttribute('aria-label').slice(0, 50), width: Math.round(s.getBoundingClientRect().width), minLabel: Math.min(...[...s.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize))) })));
    r.defaultIssues = page0.issues; r.minLabel = page0.min;
    // Lab sweeps over every reachable state.
    r.labs = [];
    const all = await labs(page);
    for (let li = 0; li < all.length; li++) {
      const root = (await labs(page))[li];
      await root.scrollIntoViewIfNeeded();
      const issues = []; let states = 0; let min = Infinity;
      const rec = async what => { states++; const res = await root.evaluate((r, src) => eval(src)(r), '(' + CHECK.toString() + ')'); min = Math.min(min, res.min); res.issues.forEach(s => issues.push(`${what}: ${s}`)); };
      const groups = await root.$$('.vl-choice');
      const choiceOptions = [];
      for (const g of groups) choiceOptions.push((await g.$$('button')).length);
      const ranges = async () => root.$$('input[type=range]');
      const combos = choiceOptions.reduce((acc, n) => acc.flatMap(a => Array.from({ length: n }, (_, k) => [...a, k])), [[]]);
      for (const combo of combos) {
        for (let g = 0; g < combo.length; g++) { const b = (await (await root.$$('.vl-choice'))[g].$$('button'))[combo[g]]; await b.click(); }
        const rs = await ranges();
        if (rs.length === 1) {
          const [mn, mx] = await rs[0].evaluate(e => [Number(e.min), Number(e.max)]);
          for (let v = mn; v <= mx; v++) { await setRange((await ranges())[0], v); await rec(`choices ${combo.join(',')} slider ${v}`); }
        } else if (rs.length === 2) {
          for (let a = 0; a <= 5; a++) { await setRange((await ranges())[0], a); const mx = await (await ranges())[1].evaluate(e => Number(e.max)); for (let v = 1; v <= mx; v++) { await setRange((await ranges())[1], v); await rec(`choices ${combo.join(',')} left ${a} width ${v}`); } }
        }
      }
      await (await root.$('.vl-reset')).click();
      // Per-control distance to every drawing whose markup changes.
      const controls = [];
      const handles = [...(await root.$$('.vl-choice button')), ...(await root.$$('input[type=range]'))];
      for (const h of handles) {
        const isRange = await h.evaluate(e => e.type === 'range');
        if (!isRange && await h.evaluate(e => e.getAttribute('aria-pressed') === 'true')) { const sib = await h.evaluateHandle(e => [...e.parentElement.children].find(b => b !== e)); await sib.asElement().click(); await page.waitForTimeout(80); }
        const before = await page.$$eval('.vl-canvas svg', s => s.map(x => x.outerHTML));
        const label = await h.evaluate(e => (e.type === 'range' ? e.closest('label').textContent : e.textContent).trim().slice(0, 30));
        if (isRange) { const [v, mn, mx] = await h.evaluate(e => [Number(e.value), Number(e.min), Number(e.max)]); await setRange(h, v === mx ? mn : mx); } else await h.click();
        await page.waitForTimeout(80);
        const after = await page.$$eval('.vl-canvas svg', s => s.map(x => x.outerHTML));
        const changed = after.map((html, i) => html !== before[i]);
        const dist = await page.evaluate(([idx, sel]) => {
          const svgs = [...document.querySelectorAll('.vl-canvas svg')]; const c = document.querySelectorAll(sel.q)[sel.i].getBoundingClientRect();
          return idx.map((ch, i) => { if (!ch) return null; const b = svgs[i].getBoundingClientRect(); return Math.max(0, c.top - b.bottom, b.top - c.bottom); }).filter(x => x !== null);
        }, [changed, await h.evaluate((e, li) => { const q = e.type === 'range' ? 'section.lesson-lab input[type=range]' : 'section.lesson-lab .vl-choice button'; return { q, i: [...document.querySelectorAll(q)].indexOf(e) }; })]);
        controls.push({ control: label, changedDrawings: dist.length, distance: dist.length ? Math.round(Math.min(...dist)) : null });
        await (await root.$('.vl-reset')).click();
      }
      const gap = await root.evaluate(r => { const s = r.querySelector('.vl-canvas svg').getBoundingClientRect(); const c = r.querySelector('.vl-controls').getBoundingClientRect(); const last = [...r.querySelectorAll('.vl-controls input, .vl-controls button')].pop().getBoundingClientRect(); return { drawingToControls: Math.round(c.top - s.bottom), drawingBottomToLastControl: Math.round(last.bottom - s.bottom), screen: innerHeight }; });
      r.labs.push({ lab: li, states, minLabel: min, issues: [...new Set(issues)].slice(0, 40), issueCount: [...new Set(issues)].length, controls, gap });
    }
    r.errors = errors.splice(0);
    report.widths[w] = r;
    console.log(w, JSON.stringify({ font: r.htmlFont, sw: r.scrollWidth, cw: r.clientWidth, col: r.column, cut: r.cut.words.length, defaultIssues: r.defaultIssues.length, minLabel: r.minLabel, labs: r.labs.map(l => ({ states: l.states, issues: l.issueCount, min: l.minLabel, maxControl: Math.max(...l.controls.map(c => c.distance ?? 1e9)), gap: l.gap })), errors: r.errors.length }));
  }
  // Rendered-prose scans and practice leaks (1280 px layout, details open).
  await load(page, 1280);
  report.text = await page.evaluate(() => {
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    const main = document.querySelector('main').cloneNode(true);
    main.querySelectorAll('pre, code, .katex-mathml, script, style').forEach(e => e.remove());
    const prose = main.innerText || main.textContent;
    const hits = (re) => [...prose.matchAll(re)].map(m => prose.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' '));
    return {
      rawNotation: hits(/[_^{}\\]/g),
      processWords: hits(/\b(new|original|earlier|unchanged|retain\w*|preserv\w*|witness\w*|supplied|accepted|fixture\w*|owns?|owner\w*|author\w*|manuscript|draft|preset\w*|independently checked)\b/gi),
      runOns: hits(/[a-z][+−][.\d]|,\d|[a-z]{2}\d{2,}|\d[a-z]{3,}/g),
      leftRight: hits(/\b(left|right)\b/gi).filter(s => !/edge|column|crop|pixels subtract|becomes right|left column|right column|crop's left|left edge|right −|right - left/i.test(s)),
    };
  });
  const tasks = [
    { n: 1, needles: ['[0, 128, 255]', '[255, 128, 0]', '0.003922', '128/255', '1/255'] },
    { n: 2, needles: ['[2, 1, 7, 5]', '[0, 1, 3, 5]', '[1, 1, 4, 5]', 'width-10', 'area 3 × 4'] },
    { n: 3, needles: ['[4, 9, 2, 6]', '[3, 5, 7, 1]', '[8, 0, 6, 2]', '[4, 9]', '[6, 2]', 'thermal', 'top-left entry', 'bottom-right'] },
    { n: 4, needles: ['0 and 7', '{0, 7}', 'second object'] },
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

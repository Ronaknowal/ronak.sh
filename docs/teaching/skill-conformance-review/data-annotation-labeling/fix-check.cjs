// node check.cjs <width> [quick] : closure-style sweep of data-annotation-labeling on :7046 with a 32 px default font.
// Page drawings: label/stroke/fill/size/outside checks; layout overflow, mid-word breaks, text scans, selects, clipped words.
// Lab: every reachable A×B count matrix (210 states, n = 0..6) plus C/proposal states; control distance per control.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]);
const quick = process.argv[3] === 'quick';
const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
const CHECK = fs.readFileSync(path.join(__dirname, 'checkfn.js'), 'utf8');
const ORDER = ['U', 'R', ''];
const INITIAL = [['U', 'U', 'U'], ['U', 'R', 'U'], ['R', 'R', 'R'], ['R', 'R', 'R'], ['U', 'U', 'R'], ['R', 'U', 'R']];
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto('http://localhost:7046/learn/topic/data-annotation-labeling', { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelectorAll('main details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(500);
  const res = { width: w, errors };
  res.rootFont = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  res.page = await page.evaluate((src) => {
    const f = eval(src); const all = []; let n = 0, nt = 0, minFs = 99, minWhere = '';
    document.querySelectorAll('main svg').forEach((s) => { if (s.parentElement.closest('svg') || s.closest('.da-key')) return; n++; nt += s.querySelectorAll('text').length; const r = f(s); all.push(...r.issues); if (r.minFs < minFs) { minFs = r.minFs; minWhere = r.minWhere; } });
    return { svgs: n, texts: nt, minFs, minWhere, issues: [...new Set(all)] };
  }, CHECK);
  res.layout = await page.evaluate(() => {
    const out = { docScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrollers: [], wideSvg: [] };
    document.querySelectorAll('main *').forEach((e) => {
      const c = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && /(auto|scroll)/.test(c.overflowX)) out.scrollers.push(`${e.tagName}.${e.className}`.slice(0, 60) + ` ${e.scrollWidth}>${e.clientWidth}`);
    });
    document.querySelectorAll('main svg').forEach((s) => { const r = s.getBoundingClientRect(); if (r.right > document.documentElement.clientWidth + 0.5 || r.left < -0.5) out.wideSvg.push((s.getAttribute('aria-label') || '').slice(0, 40)); });
    out.tables = [...document.querySelectorAll('.da-table-wrap')].map((t) => (t.querySelector('table') ? 'table' : 'cards') + ' sw ' + (t.querySelector('table') ? t.querySelector('table').scrollWidth : t.scrollWidth) + '/' + t.clientWidth);
    out.selects = document.querySelectorAll('main select').length;
    out.svgSizes = [...document.querySelectorAll('main svg')].filter((s) => !s.parentElement.closest('svg')).map((s) => { const r = s.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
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
      const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.nt-lab-label')) continue;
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
  res.text = await page.evaluate(() => {
    const main = document.querySelector('main'); const t = main.innerText;
    const banned = ['new', 'original', 'earlier', 'unchanged', 'retained', 'preserved', 'witness', 'supplied', 'accepted', 'fixture', 'owns', 'author', 'manuscript', 'reviewed'];
    const hits = {}; banned.forEach((b) => { const m = t.match(new RegExp('[^\\n]{0,50}\\b' + b + '\\b[^\\n]{0,30}', 'gi')); if (m) hits[b] = m; });
    const hyphenMinus = [...t.matchAll(/(^|[\s(=,\[])-\d[\d.]*/g)].map((m) => m[0]);
    const lit = ['undefined', 'NaN', 'Infinity', 'null', '[object'].map((k) => [k, (t.match(new RegExp('[^\\n]{0,40}(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)[^\\n]{0,20}', 'g')) || [])]).filter((x) => x[1].length);
    const runons = [...t.matchAll(/\b[A-Za-z]*[a-z]{2,}\d+[A-Za-z]*\b|\d[a-z]{3,}\b|[,=+−][a-zA-Z0-9]|[a-z][A-Z][a-z]/g)].map((m) => t.slice(Math.max(0, m.index - 8), m.index + 8));
    const raw = [...t.matchAll(/[_^]|\\[a-z]+|\{[^}]*\}/g)].map((m) => t.slice(Math.max(0, m.index - 20), m.index + 20));
    const fileNames = [...document.querySelectorAll('main .lesson-code__filename')].map((e) => e.textContent.trim());
    return { hits, hyphenMinus: [...new Set(hyphenMinus)], lit, runons: [...new Set(runons)].slice(0, 60), raw: raw.slice(0, 40), fileNames };
  });
  res.labs = [];
  const root = await page.$('section.lesson-lab');
  if (root) {
    await root.scrollIntoViewIfNeeded();
    const issues = []; let n = 0; const readouts = new Set();
    let state = INITIAL.map((r) => [...r]);
    const setBoard = async (target) => {
      const clicks = [];
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const k = (ORDER.indexOf(target[i][j]) - ORDER.indexOf(state[i][j]) + 3) % 3; for (let q = 0; q < k; q++) clicks.push(i * 3 + j); }
      await root.evaluate((rt, clicks) => { const cells = [...rt.querySelectorAll('g.da-cell')]; for (const c of clicks) cells[c].dispatchEvent(new MouseEvent('click', { bubbles: true })); }, clicks);
      state = target.map((r) => [...r]);
    };
    const rec = async (what) => {
      await page.waitForTimeout(40); n++;
      const r = await root.evaluate((rt, src) => { const f = eval(src); const all = []; let minFs = 99; rt.querySelectorAll('svg').forEach((s) => { const q = f(s); all.push(...q.issues); minFs = Math.min(minFs, q.minFs); }); const t = rt.innerText; const hm = [...t.matchAll(/(^|[\s(=,\[])-\d[\d.]*/g)].map((m) => m[0]); const lit = ['undefined', 'NaN', 'Infinity', 'null', '[object'].filter((k) => new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(t)); const labels = [...rt.querySelectorAll('g.da-cell')].map((g) => g.getAttribute('aria-label')); return { issues: all, minFs, hm, lit, labels, readout: (rt.querySelector('.da-readout') || {}).innerText, svgText: [...rt.querySelectorAll('svg text')].map((x) => x.textContent).join(' ') }; }, CHECK);
      r.issues.forEach((s) => issues.push(what + ' -> ' + s));
      if (r.minFs < 12) issues.push(what + ' -> minFs ' + r.minFs);
      r.hm.forEach((s) => issues.push(what + ' -> hyphen-minus ' + s));
      r.lit.forEach((s) => issues.push(what + ' -> literal ' + s));
      // the board must show the state we set
      const shown = r.labels.map((l) => (/: Urgent\./.test(l) ? 'U' : /: Routine\./.test(l) ? 'R' : ''));
      if (shown.join(',') !== state.flat().join(',')) issues.push(what + ' -> board mismatch ' + shown.join(''));
      readouts.add(r.readout + ' || ' + r.svgText);
      return r;
    };
    await rec('default');
    // every reachable A×B count matrix: (UU, UR, RU, RR) with sum <= 6; remaining rows abstain on A
    const pairs = [['U', 'U'], ['U', 'R'], ['R', 'U'], ['R', 'R']];
    const combos = [];
    for (let a = 0; a <= 6; a++) for (let b = 0; a + b <= 6; b++) for (let c = 0; a + b + c <= 6; c++) for (let d = 0; a + b + c + d <= 6; d++) combos.push([a, b, c, d]);
    const list = quick ? combos.filter((_, i) => i % 15 === 0) : combos;
    for (const combo of list) {
      const target = [];
      combo.forEach((count, k) => { for (let q = 0; q < count; q++) target.push([pairs[k][0], pairs[k][1], ['U', 'R', ''][target.length % 3]]); });
      while (target.length < 6) target.push(['', target.length % 2 ? 'U' : '', ['', 'R', 'U'][target.length % 3]]);
      await setBoard(target);
      await rec('m=' + combo.join(''));
    }
    // proposal states for C on the initial board
    for (const cv of ORDER) { await setBoard(INITIAL.map((r) => [r[0], r[1], cv])); await rec('C=' + (cv || '-')); }
    // keyboard: Enter on the first cell
    await setBoard(INITIAL.map((r) => [...r]));
    const firstCell = await root.$('g.da-cell'); await firstCell.focus(); await page.keyboard.press('Enter'); state[0][0] = 'R'; await rec('keyboard Enter');
    await page.keyboard.press(' '); state[0][0] = ''; await rec('keyboard Space');
    // reset
    await root.$eval('.da-reset', (b) => b.click()); state = INITIAL.map((r) => [...r]); await rec('reset');
    // control distance: every cell and the reset button vs every drawing it changes (board + agreement drawing)
    const dist = await root.evaluate((rt) => {
      const svgs = [...rt.querySelectorAll('svg')]; const sr = svgs.map((s) => s.getBoundingClientRect());
      const out = [];
      const cells = [...rt.querySelectorAll('g.da-cell')];
      for (const c of [cells[0], cells[2], cells[17]]) { const r = c.getBoundingClientRect(); out.push({ c: c.getAttribute('aria-label').slice(0, 22), toBoardBottom: Math.round(sr[0].bottom - r.top), toAgreementBottom: Math.round(sr[1].bottom - r.top) }); }
      const b = rt.querySelector('.da-reset').getBoundingClientRect();
      out.push({ c: 'reset', fromBoardTop: Math.round(b.bottom - sr[0].top), fromAgreementTop: Math.round(b.bottom - sr[1].top) });
      return { out, svg: sr.map((r) => Math.round(r.width) + 'x' + Math.round(r.height)) };
    });
    res.labs.push({ states: n, issues: [...new Set(issues)], distinct: readouts.size, dist, sample: [...readouts].slice(0, 4) });
  }
  res.svgTextAll = await page.evaluate(() => [...document.querySelectorAll('main svg')].map((s) => [...s.querySelectorAll('text')].map((t) => t.textContent).join(' ')).join('\n'));
  fs.writeFileSync(path.join(__dirname, `check-${w}.json`), JSON.stringify(res, null, 1));
  console.log(w, 'root', res.rootFont, 'svgs', res.page.svgs, 'texts', res.page.texts, 'minFs', res.page.minFs.toFixed(2), res.page.minWhere, 'pageIssues', res.page.issues.length, 'errors', errors.length, JSON.stringify(errors.slice(0, 3)));
  console.log(' layout', JSON.stringify(res.layout));
  console.log(' wordBreaks', JSON.stringify(res.wordBreaks), 'clipped', JSON.stringify(res.clipped));
  console.log(' text', JSON.stringify({ hits: res.text.hits, hm: res.text.hyphenMinus, lit: res.text.lit, raw: res.text.raw, files: res.text.fileNames }));
  console.log(' runons', JSON.stringify(res.text.runons));
  res.page.issues.slice(0, 20).forEach((s) => console.log('  P', s));
  res.labs.forEach((l) => { console.log(' lab states', l.states, 'distinct', l.distinct, 'issues', l.issues.length, JSON.stringify(l.dist)); l.issues.slice(0, 20).forEach((s) => console.log('   ', s)); });
  await ctx.close();
})();

// node check.cjs <width> <profile p32|p16> <outdir> [sweep]
// Direct load; page overflow; math displays; inline code breaks; text scans; SVG label checks
// (size, outside, overlap, strokes and fills through labels); screenshots; lab sweeps; control gaps.
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [wArg, prof, outDir, sweep] = process.argv.slice(2);
const W = +wArg, H = W === 390 ? 844 : W === 768 ? 1024 : 900;
const URL = 'http://localhost:' + (process.env.PORT || 7172) + '/learn/topic/embedding-models-vector-databases';
fs.mkdirSync(outDir, { recursive: true });

const svgCheck = (root) => {
  const out = [];
  const svgs = [...document.querySelectorAll((root || 'main') + ' svg.ev-drawing')];
  svgs.forEach((svg) => {
    const sb = svg.getBoundingClientRect();
    const mech = svg.parentElement.getAttribute('data-mechanism');
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const boxes = texts.map(t => { const r = t.getBoundingClientRect(); return { t: t.textContent, r, fs: parseFloat(getComputedStyle(t).fontSize) * sb.width / svg.viewBox.baseVal.width }; });
    let minFs = 99;
    boxes.forEach(b => { minFs = Math.min(minFs, b.fs); if (b.r.left < sb.left - 1 || b.r.right > sb.right + 1 || b.r.top < sb.top - 1 || b.r.bottom > sb.bottom + 1) out.push({ mech, kind: 'outside', t: b.t }); });
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].r, b = boxes[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push({ mech, kind: 'overlap', t: boxes[i].t + ' | ' + boxes[j].t });
    }
    const pts = [], fills = [];
    svg.querySelectorAll('line,path,polyline,rect,circle').forEach(g => {
      if (g.closest('text')) return;
      const stroke = g.getAttribute('stroke'), fill = g.getAttribute('fill');
      const stroked = stroke && stroke !== 'none' && stroke !== 'transparent';
      const op = parseFloat(g.getAttribute('fill-opacity') || '1');
      const filled = fill && fill !== 'none' && fill !== 'transparent' && !/^#[0-9a-f]{6}([0-3][0-9a-f])$/i.test(fill) && op > 0.3;
      if (stroked) {
        let L = 0; try { L = g.getTotalLength(); } catch (e) { L = 0; }
        if (L > 0) { const gm = g.getScreenCTM(); const n = Math.max(2, Math.ceil(L / 2)); for (let k = 0; k <= n; k++) { const p = g.getPointAtLength(L * k / n); const q = new DOMPoint(p.x, p.y).matrixTransform(gm); pts.push([q.x, q.y, g.tagName + ':' + stroke]); } }
      }
      if (filled) fills.push([g.getBoundingClientRect(), g.tagName + ':' + fill]);
    });
    boxes.forEach((b) => {
      const r = b.r, inset = 1.5;
      const hits = pts.filter(p => p[0] > r.left + inset && p[0] < r.right - inset && p[1] > r.top + r.height * 0.3 && p[1] < r.bottom - r.height * 0.25);
      if (hits.length) out.push({ mech, kind: 'stroke-through', t: b.t, by: [...new Set(hits.map(h => h[2]))].join(',') });
      const fh = fills.filter(([fr]) => { const ox = Math.min(fr.right, r.right - inset) - Math.max(fr.left, r.left + inset); const oy = Math.min(fr.bottom, r.bottom - r.height * 0.25) - Math.max(fr.top, r.top + r.height * 0.3); return ox > 1 && oy > 1; });
      if (fh.length && mech !== 'infonce-matrix') out.push({ mech, kind: 'fill-over', t: b.t, by: [...new Set(fh.map(h => h[1]))].join(',') });
    });
    out.push({ mech, kind: 'minfont', v: +minFs.toFixed(2), narrow: svg.getAttribute('data-narrow') === 'true', w: Math.round(sb.width) });
  });
  return out;
};

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, prof), { channel: 'msedge', viewport: { width: W, height: H } });
  const page = await ctx.newPage();
  const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(String(e)));
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('main svg.ev-drawing').length >= 13, null, { timeout: 60000 });
  for (let i = 0; i < 500; i++) { const d = await page.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 5) break; }
  await page.waitForTimeout(2000);
  const R = { W, prof };
  R.rootFont = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  R.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  R.scrollers = await page.evaluate(() => [...document.querySelectorAll('main *')].filter(e => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX) && !e.closest('pre')).map(e => e.tagName + '.' + e.className + ':' + (e.textContent || '').slice(0, 40)));
  R.math = await page.evaluate(() => [...document.querySelectorAll('main .lesson-math-display, main .katex-display')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => (e.closest('[aria-label]') || e).getAttribute('aria-label') + ' ' + e.scrollWidth + '>' + e.clientWidth));
  R.codeBreaks = await page.evaluate(() => [...document.querySelectorAll('main code')].filter(c => !c.closest('pre')).filter(c => {
    const rects = [...c.getClientRects()]; if (rects.length < 2) return false;
    // allowed only after . _ : / or space
    const range = document.createRange(); const t = c.textContent; let prevTop = null; let bad = false;
    const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let node, offset = 0;
    while ((node = walker.nextNode())) { for (let i = 0; i < node.length; i++) { range.setStart(node, i); range.setEnd(node, i + 1); const r = range.getBoundingClientRect(); if (r.width === 0) continue; if (prevTop !== null && r.top > prevTop + 2) { const before = t[offset + i - 1]; if (!/[._:/ \-]/.test(before) && t[offset + i] !== ' ') bad = true; } prevTop = r.top; } offset += node.length; }
    return bad;
  }).map(c => c.textContent));
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true)));
  await page.waitForTimeout(300);
  const txt = await page.evaluate(() => document.querySelector('main').innerText);
  fs.writeFileSync(path.join(outDir, `text-${W}-${prof}.txt`), txt);
  R.bad = (txt.match(/.{0,30}\b(undefined|NaN|null|Infinity)\b.{0,30}/g) || []);
  const prose = await page.evaluate(() => { const c = document.querySelector('main').cloneNode(true); c.querySelectorAll('pre, code, .lesson-code-source').forEach(e => e.remove()); document.body.appendChild(c); const t = c.innerText; c.remove(); return t; });
  R.raw = (prose.match(/.{0,25}(\\[a-z]+\{|[A-Za-z]_[A-Za-z{]|\^\{|\^[−\-0-9]).{0,25}/g) || []);
  R.unk = (txt.match(/.{0,20}⟪.{0,30}/g) || []);
  R.process = (prose.match(/.{0,30}\b(recorded|unrecorded|retained|canonical|historical|original|revised|supplied|fixture|witness|receipt|conserved|freeze|manuscript|inspected|accepted|projected|author|preserved|unchanged)\b.{0,30}/gi) || []);
  R.tables = await page.evaluate(() => [...document.querySelectorAll('main .ev-table')].map(t => ({ cards: !!t.querySelector('.ev-cards'), sw: t.scrollWidth, cw: t.clientWidth })));
  R.svg = await page.evaluate(svgCheck);
  R.errs = errs;
  const n = await page.evaluate(() => document.querySelectorAll('main figure.ev-figure, main section.flow-lab').length);
  for (let i = 0; i < n; i++) {
    const el = (await page.$$('main figure.ev-figure, main section.flow-lab'))[i];
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(150);
    await el.screenshot({ path: path.join(outDir, `fig${i}-${W}-${prof}.png`) });
  }

  if (sweep) {
    const issues = []; const gaps = []; let minfontLab = 99;
    const setRange = async (labId, idx, v) => page.evaluate(([labId, idx, v]) => { const el = document.querySelectorAll(`#${labId} input[type=range]`)[idx]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, [labId, idx, v]);
    const labIssues = async (labId, state) => { const r = await page.evaluate(([labId, src]) => { const f = eval('(' + src + ')'); const all = f('#' + labId); const rd = document.querySelector(`#${labId} .flow-readout`).innerText; return { iss: all.filter(o => o.kind !== 'minfont'), mf: all.filter(o => o.kind === 'minfont'), rd }; }, [labId, svgCheck.toString()]); r.iss.forEach(o => issues.push({ state, ...o })); r.mf.forEach(m => (minfontLab = Math.min(minfontLab, m.v))); if (/undefined|NaN|Infinity|null/.test(r.rd)) issues.push({ state, kind: 'readout', rd: r.rd }); return r; };
    const gap = async (labId, sel, idx, name) => { const g = await page.evaluate(([labId, sel, idx]) => { const c = document.querySelectorAll(`#${labId} ${sel}`)[idx].getBoundingClientRect(); return [...document.querySelectorAll(`#${labId} svg.ev-drawing, #${labId} .flow-readout`)].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0); }); }, [labId, sel, idx]); gaps.push({ name, g, max: Math.max(...g) }); };
    const clickAt = async (labId, fx, fy) => { await page.evaluate(([labId, fy]) => { const r = document.querySelector(`#${labId} svg.ev-drawing`).getBoundingClientRect(); scrollBy(0, r.top + fy * r.height - innerHeight / 2); }, [labId, fy]); await page.waitForTimeout(100); const b = await (await page.$(`#${labId} svg.ev-drawing`)).boundingBox(); await page.mouse.click(b.x + fx * b.width, b.y + fy * b.height); if (!page.url().includes('embedding-models-vector-databases')) throw new Error('navigated away'); };
    const readouts = {};
    const rec = async (labId, key) => { readouts[labId] = readouts[labId] || []; readouts[labId].push(await page.evaluate(id => document.querySelector(`#${id} .flow-readout`).innerText + ' || ' + [...document.querySelectorAll(`#${id} svg text`)].map(t => t.textContent).join(' | '), labId)); };
    for (let i = 0; i <= 7; i++) { await setRange('temperature-lab', 0, i); await labIssues('temperature-lab', 'tau' + i); await rec('temperature-lab'); }
    await gap('temperature-lab', 'input[type=range]', 0, 'temperature');
    await setRange('temperature-lab', 0, 2);
    for (let i = 0; i <= 5; i++) { await setRange('truncation-lab', 0, i); await labIssues('truncation-lab', 'dim' + i); await rec('truncation-lab'); }
    await gap('truncation-lab', 'input[type=range]', 0, 'dims'); await setRange('truncation-lab', 0, 5);
    const qpos = [[0.02, 0.03], [0.98, 0.03], [0.02, 0.9], [0.98, 0.9], [0.5, 0.5], [0.3, 0.7]];
    for (const [fx, fy] of qpos) {
      await clickAt('ivf-lab', fx, fy);
      for (let k = 2; k <= 16; k++) { await setRange('ivf-lab', 0, k); for (let p = 1; p <= k; p++) { await setRange('ivf-lab', 1, p); await labIssues('ivf-lab', `q${fx},${fy} K${k} p${p}`); await rec('ivf-lab'); } }
    }
    await gap('ivf-lab', 'input[type=range]', 0, 'ivf K'); await gap('ivf-lab', 'input[type=range]', 1, 'ivf nprobe');
    for (const [fx, fy] of qpos.slice(0, 4)) {
      await clickAt('hnsw-lab', fx, Math.min(fy, 0.15));
      for (let M = 4; M <= 12; M++) { await setRange('hnsw-lab', 0, M); for (let ef = 5; ef <= 40; ef++) { await setRange('hnsw-lab', 1, ef); await labIssues('hnsw-lab', `q${fx} M${M} ef${ef}`); await rec('hnsw-lab'); } }
    }
    await setRange('hnsw-lab', 0, 6); await setRange('hnsw-lab', 1, 5);
    await gap('hnsw-lab', 'input[type=range]', 0, 'hnsw M'); await gap('hnsw-lab', 'input[type=range]', 1, 'hnsw ef');
    for (const [fx, fy] of qpos) { await clickAt('filter-lab', fx, fy); for (let s = 0; s <= 6; s++) { await setRange('filter-lab', 0, s); await labIssues('filter-lab', `q${fx},${fy} s${s}`); await rec('filter-lab'); } }
    await gap('filter-lab', 'input[type=range]', 0, 'filter share');
    const nb = await page.evaluate(() => document.querySelectorAll('#memory-lab .flow-choice button').length);
    for (let b = 0; b < nb; b++) { await page.evaluate(b => document.querySelectorAll('#memory-lab .flow-choice button')[b].click(), b); for (let a = 0; a <= 3; a++) { await setRange('memory-lab', 0, a); for (let c = 0; c <= 4; c++) { await setRange('memory-lab', 1, c); await labIssues('memory-lab', `f${b} n${a} d${c}`); await rec('memory-lab'); } } }
    await gap('memory-lab', 'input[type=range]', 0, 'memory N'); await gap('memory-lab', 'input[type=range]', 1, 'memory d'); await gap('memory-lab', '.flow-choice button', nb - 1, 'memory format');
    fs.writeFileSync(path.join(outDir, `readouts-${W}.json`), JSON.stringify(readouts));
    R.sweepIssues = issues.length; R.sweepSample = issues.slice(0, 60); R.gaps = gaps; R.labMinFont = minfontLab;
  }
  fs.writeFileSync(path.join(outDir, `report-${W}-${prof}.json`), JSON.stringify(R, null, 1));
  await ctx.close();
  const svgIss = R.svg.filter(o => o.kind !== 'minfont');
  console.log(JSON.stringify({ W, prof, root: R.rootFont, overflow: R.overflow, scrollers: R.scrollers, math: R.math, codeBreaks: R.codeBreaks, bad: R.bad, raw: R.raw, unk: R.unk, process: R.process, errs: R.errs, svgIssues: svgIss, minfont: Math.min(...R.svg.filter(o => o.kind === 'minfont').map(o => o.v)), sweepIssues: R.sweepIssues, gaps: R.gaps && R.gaps.map(g => g.name + ':' + g.max), labMinFont: R.labMinFont }, null, 0));
})().catch(e => { console.error(e); process.exit(1); });

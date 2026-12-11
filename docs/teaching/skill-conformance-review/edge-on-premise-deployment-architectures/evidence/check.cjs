// node check.cjs <port> <width> <profile: 16|32> [sweep]
// Page overflow, clipped text, raw TeX/literal words, smallest SVG label, label/stroke/fill overlaps
// for every drawing; lab sweeps over every reachable state (latency prompt sampled every 250 tokens);
// control-to-changed-element gaps; console errors.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [port, w, prof, sweep] = [process.argv[2], Number(process.argv[3]), process.argv[4], process.argv[5]];
const HERE = __dirname;
const CHECK = (root) => {
  const out = []; let minFs = 99;
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg.ep-drawing')];
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width) continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 40);
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); const ctm = t.getScreenCTM(); const fs = parseFloat(getComputedStyle(t).fontSize) * (ctm ? Math.hypot(ctm.a, ctm.b) : 1); return { t, r, s: t.textContent.trim(), fs }; }).filter((x) => x.r.width > 0);
    for (const x of texts) {
      minFs = Math.min(minFs, x.fs);
      if (x.fs < 11.95) out.push(`small ${x.fs.toFixed(1)}px "${x.s.slice(0, 20)}" in ${name}`);
      if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside "${x.s.slice(0, 20)}" in ${name}`);
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push(`overlap "${texts[i].s.slice(0, 15)}"|"${texts[j].s.slice(0, 15)}" in ${name}`);
    }
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle')].filter((m) => !m.closest('defs,pattern'));
    for (const m of marks) {
      const c = getComputedStyle(m);
      const filled = c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && m.tagName !== 'line';
      const stroked = c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && parseFloat(c.strokeOpacity) > 0.05;
      const ctm = m.getScreenCTM(); if (!ctm) continue;
      const scale = Math.hypot(ctm.a, ctm.b);
      if (stroked) {
        let len = 0; try { len = m.getTotalLength(); } catch (e) { len = 0; }
        if (len) {
          const step = Math.max(0.5 / scale, len / 3000); const sw = parseFloat(c.strokeWidth) * scale / 2; const hit = new Map();
          for (let s = 0; s <= len; s += step) {
            const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
            for (const tx of texts) { const r = tx.r; const iy = r.height * 0.2; if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1); }
          }
          for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName} through "${s.slice(0, 25)}" in ${name}`);
        }
      }
      if (filled) {
        const r = m.getBoundingClientRect();
        for (const tx of texts) {
          const t = tx.r; const iy = t.height * 0.2;
          const ox = Math.min(r.right, t.right) - Math.max(r.left, t.left), oy = Math.min(r.bottom, t.bottom - iy) - Math.max(r.top, t.top + iy);
          const inside = t.left >= r.left - 1 && t.right <= r.right + 1 && t.top >= r.top - 1 && t.bottom <= r.bottom + 1;
          if (ox > 1 && oy > 1 && !inside) out.push(`fill ${m.tagName} under part of "${tx.s.slice(0, 25)}" in ${name}`);
        }
      }
    }
  }
  const text = root.innerText || '';
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return { issues: [...new Set(out)], minFs };
};
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(HERE, 'profile' + prof), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: w === 390 ? 844 : w === 768 ? 1024 : 900 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto(`http://localhost:${port}/learn/topic/edge-on-premise-deployment-architectures`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(40); if (d && i > 10) break; }
  await page.waitForTimeout(2500);
  const res = { width: w, prof, errors };
  res.font = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  res.overflow = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth; const out = [];
    document.querySelectorAll('main *').forEach((el) => { const r = el.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || r.left < -1)) { if (el.closest('pre, .ep-math, .katex-display')) return; out.push(`${el.tagName}.${el.className && el.className.baseVal === undefined ? el.className : ''} ${Math.round(r.right)}`); } });
    return { scrollW: document.documentElement.scrollWidth, vw, out: out.slice(0, 15) };
  });
  res.clipped = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('main p, main li, main td, main th, main dd, main dt, main summary, main figcaption, main label, main button, main h2, main h3, main option, main code').forEach((el) => {
      if (el.closest('pre')) return;
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') out.push(el.tagName + ': ' + el.textContent.slice(0, 50));
    });
    document.querySelectorAll('main .lesson-math-display, main .katex-display, main .katex-display > .katex').forEach((m) => { if (m.scrollWidth > m.clientWidth + 1) out.push('inner math scrolls ' + m.className + ' ' + m.scrollWidth + '/' + m.clientWidth + ' ' + m.textContent.slice(0, 20)); });
    const col = document.querySelector('main .lesson-flow') || document.querySelector('main');
    const cr = col.getBoundingClientRect();
    document.querySelectorAll('main :not(pre) > code').forEach((c) => {
      const rects = [...c.getClientRects()];
      if (new Set(rects.map((q) => Math.round(q.top))).size > 1 && !c.classList.contains('ep-code-break')) out.push('code broken: ' + c.textContent);
      if (c.classList.contains('ep-code-break') && rects.length > 1) { const r = document.createRange(); }
      for (const r of rects) if (r.right > cr.right + 1 || r.left < cr.left - 1) out.push('code overflows: ' + c.textContent + ' ' + Math.round(r.right) + '>' + Math.round(cr.right));
    });
    document.querySelectorAll('main code.ep-code-break').forEach((c) => {
      // character-level: each line fragment must start at a part boundary
      const tn = [...c.childNodes].filter((n) => n.nodeType === 3);
      for (const t of tn) { const rg = document.createRange(); rg.selectNodeContents(t); if (new Set([...rg.getClientRects()].map((q) => Math.round(q.top))).size > 1) out.push('code part broken: ' + t.textContent); }
    });
    document.querySelectorAll('main .ep-math').forEach((m) => { if (m.scrollWidth > m.clientWidth + 1) out.push('math scrolls ' + (m.getAttribute('aria-label') || '') + ' ' + m.scrollWidth + '/' + m.clientWidth); });
    document.querySelectorAll('main select').forEach((s) => { if (s.scrollWidth > s.clientWidth + 1) out.push('select ' + s.value); });
    return out;
  });
  res.text = await page.evaluate(() => {
    const mm = document.querySelector('main').cloneNode(true); mm.querySelectorAll('pre, code').forEach((e) => e.remove()); document.body.appendChild(mm); const t = mm.innerText; mm.remove();
    const out = [];
    const re = /\\[a-z]+|[_^]\{|\$[^$\s]{1,20}\$/g; let m; while ((m = re.exec(t))) out.push('tex: ' + t.slice(Math.max(0, m.index - 20), m.index + 20));
    for (const w of ['recorded', 'unrecorded', 'retained', 'canonical', 'historical', 'original', 'revised', 'supplied', 'fixture', 'witness', 'receipt', 'conserved', 'freeze', 'preserved', 'unchanged', 'accepted', 'example-0', 'example-1']) { const r = new RegExp('\\b' + w + '\\b', 'i'); const k = t.search(r); if (k >= 0) out.push('word ' + w + ': ' + t.slice(Math.max(0, k - 40), k + 30).replace(/\s+/g, ' ')); }
    const run = /[a-z][0-9]|[0-9][a-z]{3,}/g;
    return out;
  });
  res.body = await page.evaluate(() => document.querySelector('main').innerText);
  const page1 = await page.evaluate((src) => { const f = eval(src); const all = []; let min = 99; const figs = []; document.querySelectorAll('main svg.ep-drawing').forEach((s) => { const r = f(s); all.push(...r.issues); min = Math.min(min, r.minFs); figs.push([s.getAttribute('aria-label').slice(0, 30), +r.minFs.toFixed(1), s.getAttribute('data-narrow') || '']); }); return { issues: [...new Set(all)], min, figs }; }, '(' + CHECK.toString() + ')');
  res.page = page1;
  console.log(w, prof, 'font', res.font, 'scrollW', res.overflow.scrollW, 'vw', res.overflow.vw, 'overflow els', res.overflow.out.length, 'clipped', res.clipped.length, 'text', res.text.length, 'min label', page1.min.toFixed(1), 'issues', page1.issues.length);
  page1.issues.forEach((s) => console.log('   ', s)); res.text.forEach((s) => console.log('  T', s)); res.clipped.forEach((s) => console.log('  C', s)); res.overflow.out.forEach((s) => console.log('  O', s));
  // control gaps: each control to the nearest edge of each element it changes (drawing and readout of its own lab)
  res.gaps = [];
  for (const lab of await page.$$('section.flow-lab')) {
    const id = await lab.getAttribute('id');
    await lab.scrollIntoViewIfNeeded();
    const g = await lab.evaluate((r) => {
      const targets = [...r.querySelectorAll('svg.ep-drawing, .flow-readout')].map((e) => e.getBoundingClientRect());
      return [...r.querySelectorAll('input, button, select')].map((c) => { const cr = c.getBoundingClientRect(); return Math.max(...targets.map((t) => (cr.top > t.bottom ? cr.top - t.bottom : t.top > cr.bottom ? t.top - cr.bottom : 0))); });
    });
    res.gaps.push([id, Math.round(Math.max(...g))]);
  }
  console.log('  max control gap per lab', JSON.stringify(res.gaps));
  if (sweep) {
    res.labs = [];
    const setVal = async (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
    const rec = async (lab, what, issues, minRef) => { await page.waitForTimeout(30); const r = await lab.evaluate((x, src) => eval(src)(x), '(' + CHECK.toString() + ')'); r.issues.forEach((s) => issues.push(what + ' -> ' + s)); minRef.v = Math.min(minRef.v, r.minFs); };
    for (const lab of await page.$$('section.flow-lab')) {
      const id = await lab.getAttribute('id'); const issues = []; const minRef = { v: 99 }; let n = 0;
      await lab.scrollIntoViewIfNeeded();
      const groups = await lab.$$('.flow-choice');
      const ranges = await lab.$$('input[type=range]');
      const choiceCounts = []; for (const gq of groups) choiceCounts.push((await gq.$$('button')).length);
      const rangeVals = []; for (const r of ranges) { const [mn, mx, st] = await r.evaluate((e) => [+e.min, +e.max, +e.step]); const vals = []; const stepUse = id === 'latency-lab' && mx === 4000 ? 250 : st; for (let v = mn; v <= mx + 1e-9; v += stepUse) vals.push(v); if (vals[vals.length - 1] !== mx) vals.push(mx); rangeVals.push(vals); }
      const dims = [...choiceCounts.map((c) => [...Array(c).keys()]), ...rangeVals];
      const combos = dims.reduce((acc, d) => acc.flatMap((a) => d.map((v) => [...a, v])), [[]]);
      for (const combo of combos) {
        for (let k = 0; k < groups.length; k++) { const b = (await groups[k].$$('button'))[combo[k]]; await b.click(); }
        for (let k = 0; k < ranges.length; k++) await setVal(ranges[k], combo[groups.length + k]);
        await rec(lab, combo.join(','), issues, minRef); n++;
      }
      const uniq = [...new Set(issues)];
      res.labs.push({ id, states: n, min: minRef.v, issues: uniq });
      console.log('  lab', id, 'states', n, 'min label', minRef.v.toFixed(1), 'issues', uniq.length);
      uniq.slice(0, 15).forEach((s) => console.log('     ', s.slice(0, 200)));
    }
  }
  console.log('  errors', errors.length, errors.slice(0, 5));
  fs.writeFileSync(path.join(HERE, `check-${w}-${prof}${sweep ? '-sweep' : ''}.json`), JSON.stringify(res, null, 1));
  await ctx.close();
})();

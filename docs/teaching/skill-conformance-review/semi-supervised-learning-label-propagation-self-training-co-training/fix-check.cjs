// node check.cjs <width> [port] : semi-supervised lesson closure checks with a real 32 px default font.
// 1. every topic SVG: label size, label outside, label overlap, stroke through label, fill over label, literal words
// 2. every lab driven as a grid of states with the same checks
// 3. smallest rendered text per figure/lab; clipped inline text; select option widths; page overflow
// 4. per control: which drawing its operation changes and the vertical distance to it; drawing-to-controls gap
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]);
const port = process.argv[3] || '7030';
const screen = w === 390 ? 844 : w === 768 ? 1024 : 900;
const TOPIC = 'semi-supervised-learning-label-propagation-self-training-co-training';

const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg')];
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width || sr.width < 40) continue;
    if (svg.closest('button, .ssl-key')) continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 40);
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM() ? Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b) : 1); return { t, r, s: t.textContent.trim(), fs }; }).filter((x) => x.r.width > 0);
    for (const x of texts) {
      if (x.fs < 11.95) out.push(`small ${x.fs.toFixed(1)}px "${x.s.slice(0, 20)}" in ${name}`);
      if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside "${x.s.slice(0, 20)}" in ${name}`);
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push(`overlap "${texts[i].s.slice(0, 15)}"|"${texts[j].s.slice(0, 15)}" in ${name}`);
    }
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter((m) => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && c.visibility !== 'hidden' && parseFloat(c.strokeOpacity) > 0.05 && !m.closest('text,defs'); });
    for (const m of marks) {
      let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
      const ctm = m.getScreenCTM(); if (!ctm || !len) continue;
      const scale = Math.hypot(ctm.a, ctm.b);
      const step = Math.max(0.5 / scale, len / 4000);
      const sw = parseFloat(getComputedStyle(m).strokeWidth) * scale / 2;
      const hit = new Map();
      for (let s = 0; s <= len; s += step) {
        const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
        for (const tx of texts) {
          const r = tx.r; const iy = r.height * 0.2;
          if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1);
        }
      }
      for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName} through "${s.slice(0, 25)}" in ${name}`);
    }
    const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter((m) => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && !m.closest('text,defs'); });
    for (const m of fills) {
      const b = m.getBoundingClientRect(); if (!b.width || !b.height) continue;
      for (const tx of texts) {
        const r = tx.r; const iy = r.height * 0.2; const top = r.top + iy, bot = r.bottom - iy;
        const ox = Math.min(b.right, r.right - 1) - Math.max(b.left, r.left + 1), oy = Math.min(b.bottom, bot) - Math.max(b.top, top);
        const contains = b.left <= r.left && b.right >= r.right && b.top <= top && b.bottom >= bot;
        if (ox > 0.5 && oy > 0.5 && !contains) out.push(`fill ${m.tagName} over "${tx.s.slice(0, 25)}" in ${name}`);
      }
    }
  }
  const text = root.innerText || '';
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  if (/[_^{}]/.test(text.replace(/\{[^}]*\}/g, (m) => m))) { const m = text.match(/.{0,20}[_^{}].{0,20}/); if (m) out.push('raw notation: ' + m[0]); }
  return [...new Set(out)];
};

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: screen });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto(`http://localhost:${port}/learn/topic/${TOPIC}`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const res = { width: w, rootFont: await page.evaluate(() => getComputedStyle(document.documentElement).fontSize) };
  const src = '(' + CHECK.toString() + ')';
  res.page = await page.evaluate((src) => { const f = eval(src); const all = []; let n = 0; document.querySelectorAll('main .ssl-lesson svg').forEach((s) => { if (s.parentElement.closest('svg')) return; n++; all.push(...f(s)); }); return { svgs: n, issues: [...new Set(all)] }; }, src);

  // smallest text per figure / lab (HTML and SVG), and text inside tables/readouts
  res.minfont = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('main .ssl-lesson figure, main .ssl-lesson [data-investigation], main .ssl-lesson .ssl-table-wrap').forEach((root) => {
      if (root.parentElement.closest('figure, [data-investigation]')) return;
      let min = 1e9, which = '';
      root.querySelectorAll('*').forEach((el) => {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
        if (el.closest('.nt-lab-label')) return;
        const rr = el.getBoundingClientRect(); if (rr.width < 2) return;
        let px = parseFloat(getComputedStyle(el).fontSize);
        if (el instanceof SVGElement) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
        if (px < min) { min = px; which = el.textContent.trim().slice(0, 24); }
      });
      out.push({ root: (root.getAttribute('data-investigation') || root.querySelector('svg')?.getAttribute('aria-label') || root.querySelector('caption,.ssl-table-caption')?.textContent || '').slice(0, 40), min: Math.round(min * 10) / 10, which });
    });
    return out;
  });

  // clipped text and page overflow
  res.clip = await page.evaluate(() => {
    const out = []; const W = document.documentElement.clientWidth;
    const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (!n.textContent.trim()) continue;
      const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.nt-lab-label,pre,.ssl-equation,.katex-display')) continue;
      let clipper = null;
      for (let a = p; a && a !== document.documentElement; a = a.parentElement) {
        const c = getComputedStyle(a);
        if (/(auto|scroll)/.test(c.overflowX)) { clipper = null; break; }
        if (!clipper && (/(hidden|clip)/.test(c.overflowX) || a.tagName.toLowerCase() === 'svg')) clipper = a;
      }
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 1) continue;
        if (r.right > W + 1 || r.left < -1) { out.push('viewport: ' + n.textContent.trim().slice(0, 40)); break; }
        if (clipper) { const c = clipper.getBoundingClientRect(); if (r.right > c.right + 1 || r.left < c.left - 1) { out.push('clipped: ' + n.textContent.trim().slice(0, 40)); break; } }
      }
    }
    const wide = [...document.querySelectorAll('main .ssl-lesson *')].filter((e) => !e.closest('pre,.ssl-equation,.katex-display') && e.getBoundingClientRect().right > W + 1).map((e) => e.tagName + '.' + (e.className.baseVal ?? e.className)).slice(0, 10);
    return { issues: [...new Set(out)], wide, docOverflow: document.documentElement.scrollWidth - W };
  });

  res.selects = await page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d'); const out = [];
    document.querySelectorAll('main .ssl-lesson select').forEach((sel) => {
      const cs = getComputedStyle(sel);
      canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const inner = sel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1.1 * parseFloat(cs.fontSize);
      for (const o of sel.options) { const t = canvas.measureText(o.text).width; out.push({ option: o.text, fits: t <= inner, text: Math.round(t), room: Math.round(inner) }); }
    });
    return out;
  });

  // prose scan: revision words and run-ons
  res.prose = await page.evaluate(() => {
    const clone = document.querySelector('main .ssl-lesson').cloneNode(true);
    clone.querySelectorAll('pre, .lesson-code, .katex, svg, select').forEach((e) => e.remove());
    document.body.appendChild(clone); clone.style.cssText = 'position:absolute;left:-99999px;width:800px';
    const text = clone.innerText; clone.remove();
    const words = ['new', 'original', 'earlier', 'unchanged', 'retained', 'preserved', 'witness', 'supplied', 'accepted', 'authored', 'fixture', 'recorded'];
    const hits = {};
    for (const wd of words) { const m = [...text.matchAll(new RegExp('.{0,30}\\b' + wd + '\\b.{0,30}', 'gi'))].map((x) => x[0].replace(/\s+/g, ' ')); if (m.length) hits[wd] = m; }
    const runons = [...new Set([...text.matchAll(/\b[A-Za-z]*[a-z]{2,}\d+[A-Za-z]*\b|\d[a-z]{3,}/g)].map((m) => m[0]))];
    const signs = [...new Set([...text.matchAll(/[a-z][,][\d−-]|\b(and|is|or)[+−-]\.?\d/g)].map((m) => m[0]))];
    return { hits, runons, signs, raw: [...new Set([...text.matchAll(/.{0,15}(\\[a-z]+|[_^]\{?).{0,15}/g)].map((m) => m[0]))].slice(0, 10) };
  });

  // labs: grid sweep, control distances
  res.labs = [];
  const labIds = await page.$$eval('main [data-investigation^="ssl-"]', (ls) => ls.map((l) => l.getAttribute('data-investigation')));
  const setRange = (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  for (const id of labIds) {
    const sel = `main [data-investigation="${id}"]`;
    const root = await page.$(sel);
    await root.scrollIntoViewIfNeeded();
    const issues = new Set(); let states = 0;
    const rec = async (what) => { await page.waitForTimeout(40); states++; const iss = await page.$eval(sel, (r, src) => eval(src)(r), src); iss.forEach((s) => issues.add(what + ' -> ' + s)); };
    await rec('default');
    const ranges = await root.$$('input[type=range]');
    const specs = await Promise.all(ranges.map((r) => r.evaluate((e) => ({ min: +e.min, max: +e.max, step: +e.step || 1 }))));
    const snap = (v, s) => Math.round((s.min + v * (s.max - s.min) - s.min) / s.step) * s.step + s.min;
    if (id === 'ssl-graph') {
      const select = await root.$('select');
      const options = await select.evaluate((e) => [...e.options].map((o) => o.value));
      for (const mode of ['Hard clamping', 'Soft, α = 0.8']) {
        await (await root.$(`button:has-text("${mode}")`)).click();
        for (let code = 0; code < 256; code++) {
          for (let k = 0; k < 4; k++) { await select.selectOption(options[k]); const r = await root.$('input[type=range]'); await setRange(r, (code >> (2 * k)) & 3); }
          if (code % 1 === 0) await rec(`${mode} w=${[0, 1, 2, 3].map((k) => (code >> (2 * k)) & 3).join('')}`);
        }
      }
      await (await root.$('button:has-text("Reset")')).click();
    } else if (ranges.length === 1) {
      const s = specs[0];
      for (let v = s.min; v <= s.max + 1e-9; v += s.step) { await setRange(ranges[0], Number(v.toFixed(4))); await rec(`slider=${v.toFixed(2)}`); }
    } else if (ranges.length > 1) {
      const fr = [0, 0.25, 0.5, 0.75, 1];
      const grid = (k, acc) => k === ranges.length ? [acc] : fr.flatMap((f) => grid(k + 1, [...acc, f]));
      for (const combo of grid(0, [])) { for (let k = 0; k < ranges.length; k++) await setRange(ranges[k], snap(combo[k], specs[k])); await rec('grid ' + combo.join(',')); }
    }
    const buttons = await root.$$('button');
    for (const b of buttons) {
      const t = (await b.textContent()).trim();
      for (let q = 0; q < (/(next|back)/i.test(t) ? 6 : 1); q++) { if (await b.isDisabled()) break; await b.click(); await rec('btn ' + t + '#' + (q + 1)); }
    }
    const reset = await root.$('button:has-text("Reset")'); if (reset) await reset.click();
    await page.waitForTimeout(150);
    // drawing-to-controls gap and per-control distance to the drawing it changes
    const geo = await page.$eval(sel, (r) => {
      const draws = [...r.querySelectorAll('.ssl-canvas svg')].map((s) => s.getBoundingClientRect());
      const ctrls = [...r.querySelectorAll('.ssl-controls input, .ssl-controls select, .ssl-controls button')].map((c) => c.getBoundingClientRect());
      const lastDraw = draws.at(-1); const firstCtrl = ctrls[0];
      return { gap: firstCtrl && lastDraw ? Math.round(firstCtrl.top - lastDraw.bottom) : null };
    });
    const ctrlCount = await root.$$eval('.ssl-controls input, .ssl-controls select, .ssl-controls button', (c) => c.length);
    const distances = [];
    for (let k = 0; k < ctrlCount; k++) {
      const c = (await root.$$('.ssl-controls input, .ssl-controls select, .ssl-controls button'))[k];
      const info = await c.evaluate((e) => ({ tag: e.tagName, type: e.type, label: (e.labels?.[0]?.textContent || e.textContent || '').trim().slice(0, 30), disabled: e.disabled }));
      const before = await page.$$eval('main .ssl-canvas svg', (s) => s.map((x) => x.innerHTML));
      if (info.disabled) { distances.push({ ...info, note: 'disabled' }); continue; }
      if (info.tag === 'SELECT') { const opts = await c.evaluate((e) => [...e.options].map((o) => o.value)); const cur = await c.evaluate((e) => e.value); await c.selectOption(opts.find((o) => o !== cur)); }
      else if (info.type === 'range') { const s = await c.evaluate((e) => ({ min: +e.min, max: +e.max, v: +e.value })); await setRange(c, s.v === s.max ? s.min : s.max); }
      else await c.click();
      await page.waitForTimeout(120);
      const after = await page.$$eval('main .ssl-canvas svg', (s) => s.map((x) => x.innerHTML));
      const changed = after.map((h, i) => h !== before[i] ? i : -1).filter((i) => i >= 0);
      const cr = await c.evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; });
      const boxes = await page.$$eval('main .ssl-canvas svg', (s) => s.map((x) => { const r = x.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, inLab: !!x.closest('[data-investigation]')?.getAttribute('data-investigation') }; }));
      const d = changed.map((i) => Math.round(cr.top >= boxes[i].bottom ? cr.top - boxes[i].bottom : boxes[i].top - cr.bottom));
      distances.push({ ...info, changedDrawings: changed.length, distance: d.length ? Math.min(...d) : null, overScreen: d.length ? Math.min(...d) > screen : null });
      const r2 = await root.$('button:has-text("Reset")'); if (r2 && info.label !== 'Reset') { await r2.click(); await page.waitForTimeout(80); }
    }
    res.labs.push({ id, states, gap: geo.gap, overScreen: geo.gap > screen, issues: [...issues], distances });
  }
  res.errors = errors;
  fs.writeFileSync(path.join(__dirname, `check-${w}.json`), JSON.stringify(res, null, 1));
  console.log(w, 'root', res.rootFont, 'svgs', res.page.svgs, 'page issues', res.page.issues.length, 'overflow', res.clip.docOverflow, 'clip', res.clip.issues.length, 'wide', res.clip.wide.length, 'selects bad', res.selects.filter((s) => !s.fits).length, 'errors', errors.length);
  res.page.issues.slice(0, 20).forEach((s) => console.log('  page:', s));
  res.clip.issues.slice(0, 10).forEach((s) => console.log('  clip:', s));
  console.log('  minfont', res.minfont.map((m) => `${m.min}`).join(' '), 'lowest:', JSON.stringify(res.minfont.reduce((a, b) => (a.min < b.min ? a : b), { min: 99 })));
  console.log('  prose hits', JSON.stringify(res.prose.hits).slice(0, 1500));
  console.log('  runons', res.prose.runons.join(' '), '| signs', res.prose.signs.join(' '), '| raw', res.prose.raw.join(' || '));
  for (const l of res.labs) { console.log('  lab', l.id, 'states', l.states, 'gap', l.gap, 'issues', l.issues.length); l.issues.slice(0, 8).forEach((s) => console.log('     ', s.slice(0, 160))); l.distances.forEach((d) => console.log('     ctrl', d.label || d.tag, 'changed', d.changedDrawings, 'dist', d.distance, d.note || '')); }
  await ctx.close();
})();

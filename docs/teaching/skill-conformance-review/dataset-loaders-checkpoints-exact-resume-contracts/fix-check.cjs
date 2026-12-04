// node check.cjs <width> [full] : check of dataset-loaders-checkpoints-exact-resume-contracts on 7057 (32 px default font profile).
// Page drawings (labels >=12px, outside, overlap, strokes/fills over labels, literals), layout (sideways scrollers,
// wide elements, clipped text, mid-word breaks), per-control distance (operate + diff, figure-local), lab sweeps
// (ownership: every state; padding: every single length per ID x pairing, plus a grid), body and practice text.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]); const full = process.argv[3] === 'full';
const H = w === 390 ? 844 : w === 768 ? 1024 : 900;
const OUT = path.join(__dirname, `out-${w}`); fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:7057/learn/topic/dataset-loaders-checkpoints-exact-resume-contracts';
const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg')];
  let minFs = 999;
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width) continue;
    if (svg.closest('button') || svg.getAttribute('aria-hidden') === 'true') continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 40);
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM() ? Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b) : 1); return { t, r, s: t.textContent.trim(), fs }; }).filter((x) => x.r.width > 0 && getComputedStyle(x.t).visibility !== 'hidden' && getComputedStyle(x.t).opacity !== '0');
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
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter((m) => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && c.visibility !== 'hidden' && c.display !== 'none' && parseFloat(c.strokeOpacity) > 0.05 && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
    for (const m of marks) {
      let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
      const ctm = m.getScreenCTM(); if (!ctm || !len) continue;
      const scale = Math.hypot(ctm.a, ctm.b);
      const step = Math.max(0.5 / scale, len / 4000);
      const sw = parseFloat(getComputedStyle(m).strokeWidth) * scale / 2;
      const hit = new Map();
      for (let s = 0; s <= len; s += step) {
        const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
        for (const tx of texts) { const r = tx.r; const iy = r.height * 0.2; if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1); }
      }
      for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName} through "${s.slice(0, 25)}" (${n}) in ${name}`);
    }
    const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter((m) => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && c.visibility !== 'hidden' && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
    for (const m of fills) {
      const b = m.getBoundingClientRect(); if (!b.width || !b.height) continue;
      for (const tx of texts) {
        const r = tx.r; const iy = r.height * 0.2; const top = r.top + iy, bot = r.bottom - iy;
        const ox = Math.min(b.right, r.right - 1) - Math.max(b.left, r.left + 1), oy = Math.min(b.bottom, bot) - Math.max(b.top, top);
        const contains = b.left <= r.left && b.right >= r.right && b.top <= top && b.bottom >= bot;
        if (ox > 0.5 && oy > 0.5 && !contains) out.push(`fill ${m.tagName} over "${tx.s.slice(0, 25)}" in ${name}`);
        // a later-painted fill that contains the label would hide it
        if (contains && m.compareDocumentPosition(tx.t) & Node.DOCUMENT_POSITION_PRECEDING) out.push(`fill ${m.tagName} painted over "${tx.s.slice(0, 25)}" in ${name}`);
      }
    }
  }
  const text = (root.innerText || '') + ' ' + svgs.map((s) => s.textContent + ' ' + (s.getAttribute('aria-label') || '')).join(' ');
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return { issues: [...new Set(out)], minFs };
};
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: H });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ' ' + m.text().slice(0, 200)); });
  await page.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const res = { w, errors };
  res.rootFs = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize + ' / p ' + getComputedStyle(document.querySelector('main p')).fontSize);
  res.page = await page.evaluate((src) => { const f = eval(src); const all = []; let n = 0, nt = 0, mf = 999; const per = []; document.querySelectorAll('main svg').forEach((s) => { if (s.parentElement.closest('svg') || s.getAttribute('aria-hidden') === 'true') return; n++; nt += s.querySelectorAll('text').length; const r = f(s); all.push(...r.issues); mf = Math.min(mf, r.minFs); per.push([(s.getAttribute('aria-label') || '').slice(0, 30), Math.round(s.getBoundingClientRect().width), Math.round(s.getBoundingClientRect().height), +r.minFs.toFixed(1)]); }); return { svgs: n, texts: nt, minFs: mf, per, issues: [...new Set(all)] }; }, '(' + CHECK.toString() + ')');
  const LAYOUT = () => {
    const W = document.documentElement.clientWidth;
    const scrollers = [...document.querySelectorAll('main *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)).map((e) => e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 40) + ' ' + e.scrollWidth + '/' + e.clientWidth);
    const wide = [...document.querySelectorAll('main svg, main table, main figure, main section, main p')].filter((e) => e.getBoundingClientRect().right > W + 0.5).map((e) => e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 30));
    const clipped = [...document.querySelectorAll('main *')].filter((e) => !e.closest('svg,pre') && e.children.length === 0 && e.textContent.trim() && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && /(hidden|clip)/.test(getComputedStyle(e).overflowX + getComputedStyle(e).overflowY) && e.getBoundingClientRect().width > 2).map((e) => e.tagName + ' "' + e.textContent.trim().slice(0, 40) + '"');
    const breaks = []; const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      const p = n.parentElement; if (!p || p.closest('pre,script,style,svg,.sr-only,.visually-hidden,.nt-lab-label')) continue;
      const re = /\S+/g; let m; while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rs = [...r.getClientRects()].filter((q) => q.width > 0); const ys = new Set(rs.map((q) => Math.round(q.top))); if (ys.size > 1) breaks.push(m[0]); }
    }
    const codeNames = [...document.querySelectorAll('main pre')].map((p) => { const b = p.closest('[class*="code"]'); return (b ? b.innerText.split('\n')[0] : '?').slice(0, 50); });
    const labHeights = [...document.querySelectorAll('[data-investigation]')].map((l) => [l.dataset.investigation, Math.round(l.getBoundingClientRect().height)]);
    return { W, sw: document.documentElement.scrollWidth, scrollers, wide, clipped, breaks, codeNames, labHeights };
  };
  res.layout = await page.evaluate(LAYOUT);
  await page.evaluate(() => document.querySelectorAll('body *').forEach((e) => { const p = getComputedStyle(e).position; if ((p === 'fixed' || p === 'sticky') && !e.closest('main')) e.style.visibility = 'hidden'; }));
  const figs = await page.$$('main figure.er-figure');
  for (let k = 0; k < figs.length; k++) await figs[k].screenshot({ path: path.join(OUT, `fig${k + 1}.png`) });
  for (const id of ['exact-resume-state', 'exact-resume-prefetch']) { const l = await page.$(`[data-investigation="${id}"]`); await l.scrollIntoViewIfNeeded(); await l.screenshot({ path: path.join(OUT, `lab-${id}-default.png`) }); }
  const tbl = await page.$('.er-table-wrap'); if (tbl) await tbl.screenshot({ path: path.join(OUT, 'table.png') });

  // --- control distances (figure-local): operate each control, diff svgs in the same lab, measure gap to nearest changed svg
  res.ctrl = [];
  for (const id of ['exact-resume-state', 'exact-resume-prefetch']) {
    const sel = `[data-investigation="${id}"]`;
    const n = await page.evaluate((sel) => document.querySelectorAll(`${sel} .er-controls input, ${sel} .er-controls button`).length, sel);
    for (let k = 0; k < n; k++) {
      const snap = () => page.evaluate((sel) => [...document.querySelector(sel).querySelectorAll('svg[role=img]')].map((s) => s.innerHTML), sel);
      const info = await page.evaluate(([sel, k]) => { const el = document.querySelectorAll(`${sel} .er-controls input, ${sel} .er-controls button`)[k]; el.setAttribute('data-c2', 'x'); return { tag: el.tagName, type: el.type, label: (el.getAttribute('aria-label') || el.closest('label')?.innerText || el.textContent || '').trim().slice(0, 40), value: el.value, min: el.getAttribute('min'), max: el.getAttribute('max'), pressed: el.getAttribute('aria-pressed') }; }, [sel, k]);
      const h = await page.$('[data-c2="x"]');
      let before = await snap();
      const SETV = (el, v) => el.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
      if (info.tag === 'INPUT') { await SETV(h, info.value !== info.max ? info.max : info.min); }
      else if (/^reset/i.test(info.label)) { const first = await page.$(`${sel} .er-controls input`); await SETV(first, Number(await first.inputValue()) === 1 ? 5 : 1); await page.waitForTimeout(150); before = await snap(); await h.click(); }
      else if (info.pressed === 'true') { const other = await page.$(`${sel} .er-controls button[aria-pressed="false"]`); await other.click(); await page.waitForTimeout(100); before = await snap(); await h.click(); }
      else await h.click();
      await page.waitForTimeout(150);
      const m = await page.evaluate(([sel, before]) => {
        const f = document.querySelector(sel); const el = document.querySelector('[data-c2="x"]'); const c = el.getBoundingClientRect();
        const all = [...f.querySelectorAll('svg[role=img]')]; const changed = all.filter((d, i) => d.innerHTML !== before[i]);
        if (!changed.length) return { distance: null };
        const best = changed.map((d) => { const r = d.getBoundingClientRect(); return r.bottom <= c.top ? c.top - r.bottom : r.top >= c.bottom ? r.top - c.bottom : 0; }).sort((a, b) => a - b)[0];
        // span: from the top of the changed drawing to the bottom of the control (must fit one screen to see both)
        const d0 = changed[0].getBoundingClientRect();
        return { distance: Math.round(best), span: Math.round(Math.max(c.bottom, d0.bottom) - Math.min(c.top, d0.top)) };
      }, [sel, before]);
      res.ctrl.push({ id, label: info.label, ...m });
      // restore to defaults
      await page.evaluate(() => document.querySelectorAll('[data-c2]').forEach((e) => e.removeAttribute('data-c2')));
      const reset = await page.$(`${sel} .er-reset`); await reset.click(); await page.waitForTimeout(100);
    }
  }

  // --- lab sweeps
  const SET = (sel, k, v) => page.evaluate(([sel, k, v]) => { const e = document.querySelectorAll(`${sel} .er-controls input`)[k]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(v)); e.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, k, v]);
  const CLICK = (sel, text) => page.evaluate(([sel, text]) => { [...document.querySelectorAll(`${sel} .er-choice-buttons button`)].find((b) => b.textContent.startsWith(text)).click(); }, [sel, text]);
  const STATE = (sel) => page.evaluate(([src, sel]) => { const lab = document.querySelector(sel); const svg = lab.querySelector('svg[role=img]'); const r = eval(src)(lab); return { r, readout: lab.querySelector('.er-readout').textContent, aria: svg.getAttribute('aria-label'), labels: [...svg.querySelectorAll('text')].map((t) => t.textContent), vals: [...lab.querySelectorAll('.er-controls input')].map((i) => i.value), sw: document.documentElement.scrollWidth, svgW: Math.round(svg.getBoundingClientRect().width), svgR: Math.round(svg.getBoundingClientRect().right), labH: Math.round(lab.getBoundingClientRect().height) }; }, ['(' + CHECK.toString() + ')', sel]);
  const states = []; const labIssues = []; let labMin = 999; const W0 = res.layout.W;
  const record = (lab, key, st) => { labMin = Math.min(labMin, st.r.minFs); st.r.issues.forEach((i) => labIssues.push(`${lab} ${key}: ${i}`)); if (st.sw > W0 || st.svgR > W0) labIssues.push(`${lab} ${key}: overflow sw ${st.sw} svgR ${st.svgR}`); states.push({ lab, key, readout: st.readout, aria: st.aria, labels: st.labels, vals: st.vals, labH: st.labH }); };
  let sel = '[data-investigation="exact-resume-state"]';
  await page.$eval(sel, (e) => e.scrollIntoView());
  const mus = full ? [0, .1, .2, .3, .4, .5, .6, .7, .8, .9] : [0, .2, .5, .8, .9];
  for (const om of ['Nothing', 'Momentum', 'Cursor', 'Generator', 'Clock']) {
    await CLICK(sel, om);
    for (let k = 1; k <= 7; k++) for (const mu of mus) {
      await SET(sel, 0, k); await SET(sel, 1, mu);
      const st = await STATE(sel);
      if (Number(st.vals[0]) !== k || Math.abs(Number(st.vals[1]) - mu) > 1e-9) labIssues.push(`state mismatch ${k},${mu} -> ${st.vals}`);
      record('state', `${om} k${k} mu${mu}`, st);
      if ((k === 3 && mu === .8) || (k === 7 && mu === .9) || (k === 1 && mu === 0)) await (await page.$(sel)).screenshot({ path: path.join(OUT, `state-${om}-k${k}-mu${mu}.png`) });
    }
  }
  sel = '[data-investigation="exact-resume-prefetch"]';
  await page.$eval(sel, (e) => e.scrollIntoView());
  for (const strat of ['Issued', 'Committed', 'Saved']) {
    await CLICK(sel, strat);
    for (let c = 0; c <= 5; c++) for (let p = 0; p <= 3; p++) {
      await SET(sel, 0, c); await SET(sel, 1, p);
      const st = await STATE(sel);
      if (st.vals.join() !== `${c},${p}`) labIssues.push(`prefetch mismatch ${c},${p} -> ${st.vals}`);
      record('prefetch', `${strat} c${c} p${p}`, st);
      if ((c === 3 && p === 2) || (c === 5 && p === 3) || (c === 0 && p === 0) || (c === 4 && p === 1)) await (await page.$(sel)).screenshot({ path: path.join(OUT, `prefetch-${strat}-c${c}-p${p}.png`) });
    }
  }
  res.lab = { states: states.length, minFs: labMin, issues: [...new Set(labIssues)], maxLabH: Math.max(...states.map((s) => s.labH)) };
  fs.writeFileSync(path.join(OUT, 'states.json'), JSON.stringify(states));
  await page.evaluate(() => document.querySelectorAll('.er-reset').forEach((b) => b.click()));
  await page.waitForTimeout(200);
  res.bodyText = await page.evaluate(() => { const m = document.querySelector('main').cloneNode(true); m.querySelectorAll('.lesson-ending--practice').forEach((p) => p.remove()); return m.innerText + '\n' + [...document.querySelectorAll('main svg[role=img]')].map((s) => s.getAttribute('aria-label') + ' ' + s.textContent).join('\n'); });
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  await page.waitForTimeout(400);
  res.practiceText = await page.evaluate(() => document.querySelector('.lesson-ending--practice').innerText);
  res.after = await page.evaluate(LAYOUT);
  res.errors = errors;
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify(res, null, 1));
  console.log(JSON.stringify({ w, rootFs: res.rootFs, page: { svgs: res.page.svgs, texts: res.page.texts, minFs: res.page.minFs, per: res.page.per, issues: res.page.issues }, layout: res.layout, ctrl: res.ctrl, lab: { states: res.lab.states, minFs: res.lab.minFs, maxLabH: res.lab.maxLabH, nIssues: res.lab.issues.length, first: res.lab.issues.slice(0, 30) }, errors, afterSw: [res.after.sw, res.after.W], afterScrollers: res.after.scrollers, afterBreaks: res.after.breaks, afterClipped: res.after.clipped }, null, 1));
  await ctx.close();
})();

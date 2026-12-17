// Rule-4 scan (review.md item 16, 2026-12-04 additions): label size >= 12 px (R2), no mid-word breaks /
// box overruns (R3), no bare `monospace` code text (R4). Runs with a real 32 px default-font Edge profile
// at 390 and 768 px (R1), and a 16 px profile at 1280 px as control. Labs are swept at 390/32.
// Usage: node rule4.cjs <base> <outDir> [id ...]   (resumes from outDir/results.jsonl)
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE || 'C:/Users/ronak/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const [base, outDir, ...only] = process.argv.slice(2);
const ids = only.length ? only : JSON.parse(fs.readFileSync(path.join(outDir, 'topics.json'), 'utf8'));
const resFile = path.join(outDir, 'results.jsonl');
const done = new Set(fs.existsSync(resFile) ? fs.readFileSync(resFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id) : []);
const shotDir = path.join(outDir, 'shots'); fs.mkdirSync(shotDir, { recursive: true });

// In-page scanner. scope: element or null (whole article). Returns hits; marks elements with data-r4 for screenshots.
const SCAN = (scopeSel, labMode) => {
  const art = document.querySelector('.reader-article') || document.querySelector('main') || document.body;
  const roots = scopeSel ? [...document.querySelectorAll(scopeSel)] : [art];
  const hits = [];
  const hiddenCache = new Map();
  const isHidden = (el) => {
    if (hiddenCache.has(el)) return hiddenCache.get(el);
    let h = false;
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.display === 'none' || c.visibility === 'hidden' || c.opacity === '0' || c.contentVisibility === 'hidden') { h = true; break; }
      if ((c.clip && c.clip !== 'auto') || c.clipPath === 'inset(50%)') { h = true; break; }
      if (c.position === 'absolute' || c.position === 'fixed') { const r = a.getBoundingClientRect(); if (r.width <= 2 || r.height <= 2) { h = true; break; } }
      if (a.tagName === 'DETAILS' && !a.open && el !== a && !el.closest('summary')) { h = true; break; }
    }
    hiddenCache.set(el, h); return h;
  };
  const sel = (el) => { const p = []; for (let a = el, i = 0; a && a !== art && i < 4; a = a.parentElement, i++) { const c = (a.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); p.unshift(a.tagName.toLowerCase() + (c ? '.' + c : '')); } return p.join(' > '); };
  let mark = 0;
  const tag = (el) => { if (!el.dataset) return null; if (!el.dataset.r4) el.dataset.r4 = String(Date.now() % 1e7) + '-' + (mark++); return el.dataset.r4; };
  const drawingOf = (el) => el.closest('svg') || el.closest('figure') || el.closest('[class*="lab"],[class*="figure"],[class*="viz"],[class*="explorer"],[class*="widget"],[class*="diagram"],[class*="sim"]');
  const seenFam = new Set();
  for (const root of roots) {
    // --- R2: text size, R4: bare monospace
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    for (let n; (n = tw.nextNode());) {
      if (!n.data.trim()) continue;
      const el = n.parentElement; if (!el || el.closest('script,style,noscript,.katex-mathml,title,desc')) continue;
      if (el.closest('nav,header,footer,.lesson-code-downloads') && !scopeSel) {/* keep: still learner text */}
      if (isHidden(el)) continue;
      textNodes.push(n);
    }
    const seenEl = new Set();
    for (const n of textNodes) {
      const el = n.parentElement; if (seenEl.has(el)) continue; seenEl.add(el);
      const cs = getComputedStyle(el);
      const inSvg = el instanceof SVGElement;
      let size = parseFloat(cs.fontSize);
      if (inSvg) { const ctm = el.getScreenCTM && el.getScreenCTM(); if (ctm) size *= Math.hypot(ctm.a, ctm.b); }
      else if (el.offsetHeight) { const r = el.getBoundingClientRect(); if (r.height && el.offsetHeight && Math.abs(r.height / el.offsetHeight - 1) > 0.02) size *= r.height / el.offsetHeight; }
      const rr = (inSvg ? el : (() => { const r = document.createRange(); r.selectNodeContents(n); return r; })()).getBoundingClientRect();
      if (!rr.width || !rr.height) continue;
      const draw = drawingOf(el);
      const text = n.data.trim().slice(0, 40);
      if (size < 11.95 && !el.closest('.katex')) hits.push({ rule: 'R2', drawing: !!draw || !!labMode, sel: sel(el), text, size: +size.toFixed(1), mark: tag(inSvg ? (el.closest('svg') || el) : el) });
      const fam = cs.fontFamily.replace(/["']/g, '').trim();
      if (/^monospace\b/i.test(fam) && !seenFam.has(sel(el))) { seenFam.add(sel(el)); hits.push({ rule: 'R4', sel: sel(el), text, size: +size.toFixed(1), family: cs.fontFamily, mark: tag(el) }); }
      else if (/^ui-monospace\b/i.test(fam) && !seenFam.has('ui|' + sel(el))) { seenFam.add('ui|' + sel(el)); hits.push({ rule: 'R4ui', sel: sel(el), text, size: +size.toFixed(1), family: cs.fontFamily }); }
    }
    // --- R3: mid-word breaks (HTML text only; SVG text does not wrap; KaTeX skipped)
    for (const n of textNodes) {
      const el = n.parentElement; if (el instanceof SVGElement || el.closest('.katex')) continue;
      const whole = document.createRange(); whole.selectNodeContents(n);
      const rs = [...whole.getClientRects()].filter((r) => r.width > 0);
      if (rs.length < 2 || rs.every((r) => Math.abs(r.top - rs[0].top) < 2)) continue;
      const re = /[\p{L}\p{N}]{2,}/gu; let m;
      while ((m = re.exec(n.data))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const wr = [...r.getClientRects()].filter((x) => x.width > 0);
        if (wr.length < 2) continue;
        const lines = []; for (const x of wr) if (!lines.some((t) => Math.abs(t - x.top) < x.height / 2)) lines.push(x.top);
        if (lines.length < 2) continue;
        // locate split point
        let split = -1; let prevTop = null;
        for (let i = 0; i < m[0].length; i++) { const c = document.createRange(); c.setStart(n, m.index + i); c.setEnd(n, m.index + i + 1); const cr = c.getClientRects()[0]; if (!cr) continue; if (prevTop !== null && Math.abs(cr.top - prevTop) > cr.height / 2) { split = i; break; } prevTop = cr.top; }
        const width = wr.reduce((s, x) => s + x.width, 0);
        let blk = el; while (blk && getComputedStyle(blk).display.startsWith('inline')) blk = blk.parentElement;
        const bcs = getComputedStyle(blk);
        const avail = blk.clientWidth - parseFloat(bcs.paddingLeft) - parseFloat(bcs.paddingRight);
        const shown = split > 0 ? m[0].slice(0, split) + '|' + m[0].slice(split) : m[0];
        const ctx = n.data.slice(Math.max(0, m.index - 15), m.index + m[0].length + 15).replace(/\s+/g, ' ');
        hits.push({ rule: 'R3', sub: width > avail + 1 ? 'forced' : 'break', sel: sel(el), text: shown, ctx, wrap: getComputedStyle(el).overflowWrap + '/' + getComputedStyle(el).wordBreak + '/' + getComputedStyle(el).hyphens, code: !!el.closest('code,pre,kbd,samp') || /mono/i.test(getComputedStyle(el).fontFamily), mark: tag(el) });
        if (hits.filter((h) => h.rule === 'R3').length > 300) break;
      }
    }
    // --- R3 box overrun: HTML boxes with border/background whose own text spills; SVG text spilling its rect
    const boxes = [...root.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement) && [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()));
    for (const b of boxes) {
      if (b.closest('.katex,pre,script,style') || isHidden(b)) continue;
      const c = getComputedStyle(b);
      if (c.display.startsWith('inline') && c.display !== 'inline-block' && c.display !== 'inline-flex' && c.display !== 'inline-grid') continue;
      const bordered = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(c['border' + s + 'Width']) > 0 && c['border' + s + 'Style'] !== 'none');
      const filled = c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent';
      if (!bordered && !filled) continue;
      if (/auto|scroll/.test(c.overflowX)) continue;
      const br = b.getBoundingClientRect(); if (br.width < 4) continue;
      for (const t of b.childNodes) {
        if (t.nodeType !== 3 || !t.data.trim()) continue;
        const r = document.createRange(); r.selectNodeContents(t);
        for (const x of r.getClientRects()) {
          if (!x.width) continue;
          const over = Math.max(br.left - x.left, x.right - br.right, br.top - x.top - x.height * 0.3, x.bottom - br.bottom - x.height * 0.3);
          if (over > 1.5) { hits.push({ rule: 'R3box', kind: c.overflowX === 'visible' ? 'overrun' : 'clipped', sel: sel(b), text: t.data.trim().slice(0, 40), over: +over.toFixed(1), mark: tag(b) }); break; }
        }
      }
    }
    for (const t of root.querySelectorAll('svg text')) {
      if (!t.textContent.trim() || isHidden(t)) continue;
      const tr = t.getBoundingClientRect(); if (!tr.width) continue;
      const cx = (tr.left + tr.right) / 2, cy = (tr.top + tr.bottom) / 2;
      const g = t.parentElement;
      const cands = [...g.children].filter((e) => e.tagName === 'rect');
      for (const rc of cands) {
        const rr = rc.getBoundingClientRect(); const cs = getComputedStyle(rc);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (rr.width < 6 || rr.height < 6) continue;
        if (!(cx > rr.left && cx < rr.right && cy > rr.top && cy < rr.bottom)) continue;
        if (rr.width > tr.width * 3 || rr.height > tr.height * 3.5) continue; // region/panel, not a label box
        const ih = tr.height * 0.22;
        const over = Math.max(rr.left - tr.left, tr.right - rr.right, rr.top - (tr.top + ih), (tr.bottom - ih) - rr.bottom);
        if (over > 1.5) { hits.push({ rule: 'R3box', kind: 'svg-overrun', sel: sel(t), text: t.textContent.trim().slice(0, 40), over: +over.toFixed(1), mark: tag(t.ownerSVGElement) }); break; }
      }
    }
  }
  return hits;
};

const LABROOTS = () => {
  const art = document.querySelector('.reader-article') || document.querySelector('main');
  const ctrls = [...art.querySelectorAll('input,select,button,[role=slider],textarea')].filter((c) => !c.closest('.lesson-code,.lesson-code-downloads,nav,details>summary,.lesson-practice,[class*="practice"],[class*="quiz"],[class*="exercise"]') && c.checkVisibility());
  const roots = new Set();
  for (const c of ctrls) {
    if (c.tagName === 'BUTTON' && /^(copy|download|show|hide|reveal|check|run)\b/i.test(c.textContent.trim())) continue;
    let r = c.closest('figure,[class*="-lab"],[class*="lab-"],[class*="explorer"],[class*="widget"],[class*="playground"],[class*="flow-lab"]');
    if (!r || r === art) r = c.closest('section,div[class]');
    if (r && r !== art) roots.add(r);
  }
  // keep outermost
  const arr = [...roots].filter((r) => ![...roots].some((o) => o !== r && o.contains(r)));
  arr.forEach((r, i) => r.setAttribute('data-r4lab', String(i)));
  return arr.map((r) => ({ i: +r.getAttribute('data-r4lab'), cls: (r.getAttribute('class') || r.tagName).slice(0, 60), title: (r.querySelector('h2,h3,h4,figcaption,legend') || {}).textContent?.slice(0, 50) || '' }));
};

async function mountAll(page) {
  await page.addStyleTag({ content: 'html,body{scroll-behavior:auto !important}' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  for (let i = 0, last = -1, stable = 0; i < 1500; i++) {
    const [y, h] = await page.evaluate(() => { window.scrollTo({ top: scrollY + innerHeight, behavior: 'instant' }); return [scrollY + innerHeight, document.documentElement.scrollHeight]; });
    await page.waitForTimeout(15);
    if (y >= h - 2 && h === last) { if (++stable >= 3) break; } else stable = 0; last = h;
  }
  await page.waitForTimeout(700);
  await page.evaluate(() => document.fonts && document.fonts.ready);
}

async function shot(page, mark, file) {
  try {
    const loc = page.locator(`[data-r4="${mark}"]`).first();
    await loc.scrollIntoViewIfNeeded({ timeout: 1500 });
    const box = await loc.boundingBox(); if (!box) return null;
    const vp = page.viewportSize();
    const clip = { x: Math.max(0, box.x - 10), y: Math.max(0, box.y - 10), width: Math.min(vp.width, box.width + 20), height: Math.min(900, box.height + 20) };
    clip.width = Math.min(clip.width, vp.width - clip.x); clip.height = Math.min(clip.height, vp.height - clip.y);
    if (clip.width < 4 || clip.height < 4) return null;
    await page.screenshot({ path: file, clip });
    return path.basename(file);
  } catch (e) { return null; }
}

const setVal = (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);

async function sweepLabs(page, id) {
  const labs = await page.evaluate('(' + LABROOTS.toString() + ')()');
  const out = [];
  let budget = 160; // states per lesson
  let labShots = 0;
  for (const lab of labs) {
    const rootSel = `[data-r4lab="${lab.i}"]`;
    const root = await page.$(rootSel); if (!root) continue;
    await root.evaluate((r) => r.scrollIntoView({ block: 'start', behavior: 'instant' })).catch(() => {});
    const hits = []; let states = 0; const seenRules = new Set();
    const rec = async (state) => { if (budget-- <= 0) return; states++; await page.waitForTimeout(120); const h = await page.evaluate(([s, src]) => eval(src)(s, true), [rootSel, '(' + SCAN.toString() + ')']); for (const x of h) { if (x.mark && x.rule !== 'R4ui' && !seenRules.has(x.rule) && labShots < 4) { seenRules.add(x.rule); labShots++; x.shot = await shot(page, x.mark, path.join(shotDir, `${id}-lab${lab.i}-${x.rule}.png`)); } hits.push({ ...x, state }); } };
    const perLab = Math.max(12, Math.min(40, budget));
    const capped = () => states >= perLab || budget <= 0;
    for (const [k, s] of (await root.$$('select')).entries()) {
      const vals = await s.evaluate((e) => [...e.options].filter((o) => !o.disabled).map((o) => o.value));
      const pick = vals.length <= 8 ? vals : [...vals.slice(0, 4), ...vals.slice(-4)];
      for (const v of pick) { if (capped()) break; try { await s.selectOption(v, { timeout: 1000 }); await rec(`select${k}=${v}`); } catch (e) {} }
      try { await s.selectOption(vals[0], { timeout: 1000 }); } catch (e) {}
    }
    for (const [k, r] of (await root.$$('input[type=range]')).entries()) {
      const [mn, mx, st, nm, v0] = await r.evaluate((e) => [+(e.min || 0), +(e.max || 100), e.step === 'any' ? 0 : +(e.step || 1), (e.getAttribute('aria-label') || e.id || '').slice(0, 20), e.value]);
      const snap = (x) => (st ? Math.round((x - mn) / st) * st + mn : x);
      const pts = [mn, snap(mn + (mx - mn) / 3), snap(mn + 2 * (mx - mn) / 3), mx];
      for (const v of pts) { if (capped()) break; await setVal(r, String(+v.toFixed(6))); await rec(`range${k}${nm ? '(' + nm + ')' : ''}=${+v.toFixed(4)}`); }
      await setVal(r, v0);
    }
    for (const [k, c] of (await root.$$('input[type=checkbox],input[type=radio]')).entries()) { if (capped()) break; try { if (!(await c.isVisible())) continue; await c.click({ timeout: 800 }); await rec(`toggle${k}`); } catch (e) {} }
    const btns = await root.$$('button');
    for (const b of btns.slice(0, 12)) {
      if (capped()) break;
      const t = ((await b.textContent()) || '').trim().slice(0, 24);
      if (/^(copy|download)/i.test(t)) continue;
      const reps = /(next|step|advance|run|play|forward|add|push|insert|\+|›|→)/i.test(t) ? 4 : 1;
      for (let q = 0; q < reps; q++) { try { if (!(await b.isVisible()) || (await b.isDisabled())) break; await b.click({ timeout: 800 }); } catch (e) { break; } }
      await rec(`btn:${t}x${reps}`);
    }
    for (const [k, n] of (await root.$$('input[type=number],input[type=text]')).entries()) {
      if (capped()) break;
      try { const v0 = await n.inputValue(); for (const v of ['-123456.789', '99999999']) { await n.fill(v, { timeout: 800 }); await n.press('Enter').catch(() => {}); await rec(`typed${k}=${v}`); } await n.fill(v0); await n.press('Enter').catch(() => {}); } catch (e) {}
    }
    // dedupe: keep first state, count states
    const m = new Map();
    for (const h of hits) { const key = h.rule + '|' + h.sel + '|' + h.text + '|' + (h.size || ''); if (!m.has(key)) m.set(key, { ...h, states: [h.state] }); else if (m.get(key).states.length < 4) m.get(key).states.push(h.state); }
    out.push({ lab: lab.i, cls: lab.cls, title: lab.title, states, hits: [...m.values()] });
  }
  return out;
}

(async () => {
  const profiles = {};
  for (const [mode, fsz] of [['real32', 32], ['real16', 16]]) {
    const dir = path.join(outDir, 'profile-' + mode);
    fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: fsz, default_fixed_font_size: 13 } } }));
    profiles[mode] = await chromium.launchPersistentContext(dir, { channel: 'msedge', viewport: { width: 390, height: 844 } });
  }
  const p32 = await profiles.real32.newPage(); const p16 = await profiles.real16.newPage();
  for (const id of ids) {
    if (done.has(id)) continue;
    const t0 = Date.now();
    const rec = { id, widths: {}, labs: [], errors: [] };
    const onErr = (e) => rec.errors.push(String(e).slice(0, 160));
    p32.on('pageerror', onErr);
    try {
      for (const [page, w, h, mode] of [[p32, 390, 844, 'real32'], [p32, 768, 1024, 'real32'], [p16, 1280, 900, 'real16']]) {
        await page.setViewportSize({ width: w, height: h });
        if (w !== 768) {
          await page.goto(`${base}/learn/topic/${id}`, { waitUntil: 'load', timeout: 60000 });
          await page.locator('.reader-article h2, .lesson-load-error').first().waitFor({ timeout: 30000 }).catch(() => {});
          const tm0=Date.now(); await mountAll(page); rec.t=(rec.t||'')+` ${w}:mount${Date.now()-tm0}`;
        } else { await page.waitForTimeout(600); }
        const htmlPx = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
        const ts0=Date.now(); const hits = await page.evaluate((src) => eval(src)(null, false), '(' + SCAN.toString() + ')'); rec.t+=` scan${Date.now()-ts0}`;
        // screenshots: first 2 hits per rule per width
        const per = {};
        for (const hh of hits) { if (!hh.mark || hh.rule === 'R4ui') continue; per[hh.rule] = (per[hh.rule] || 0) + 1; if (per[hh.rule] <= 2) hh.shot = await shot(page, hh.mark, path.join(shotDir, `${id}-${w}-${hh.rule}-${per[hh.rule]}.png`)); }
        hits.forEach((x) => delete x.mark);
        rec.widths[w] = { mode, htmlPx, hits };
        if (w === 768) {
          await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600);
          const tl0=Date.now(); rec.labs = await sweepLabs(page, id); rec.t+=` labs${Date.now()-tl0}`;
          let k = 0;
          for (const lab of rec.labs) for (const hh of lab.hits) { if (hh.mark && hh.rule !== 'R4ui' && k < 3) { /* state may have moved; skip shot */ } delete hh.mark; }
        }
      }
    } catch (e) { rec.errors.push('SCRIPT ' + String(e).slice(0, 300)); }
    p32.off('pageerror', onErr);
    rec.secs = Math.round((Date.now() - t0) / 1000);
    fs.appendFileSync(resFile, JSON.stringify(rec) + '\n');
    const c = (r) => Object.values(rec.widths).reduce((s, x) => s + x.hits.filter((h) => h.rule === r).length, 0) + rec.labs.reduce((s, l) => s + l.hits.filter((h) => h.rule === r).length, 0);
    console.log(`${id} ${rec.secs}s ${rec.t} labs=${rec.labs.length} R2=${c('R2')} R3=${c('R3')} R3box=${c('R3box')} R4=${c('R4')} R4ui=${c('R4ui')} err=${rec.errors.length}`);
  }
  await profiles.real32.close(); await profiles.real16.close();
})();

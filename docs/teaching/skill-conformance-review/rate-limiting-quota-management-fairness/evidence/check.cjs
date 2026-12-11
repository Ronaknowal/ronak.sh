// node check.cjs <font 16|32> <widths> [sweep] : layout, label, text and lab checks for the rate-limiting lesson on port 7170
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const font = process.argv[2] || '32';
const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
const sweep = process.argv[4] === 'sweep';
const CHECK_SRC = fs.readFileSync(path.join(__dirname, 'check-fn.cjs'), 'utf8');
const URL = 'http://localhost:7170/learn/topic/rate-limiting-quota-management-fairness';
const PROCESS = /\b(recorded|unrecorded|retained|canonical|historical|original|revised|supplied|fixture|witness|receipt|conserved|freeze|preserved|unchanged|accepted|new)\b/i;

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'p' + font), { channel: 'msedge' });
  const report = {};
  for (const w of widths) {
    const screen = w === 390 ? 844 : w === 768 ? 1024 : 900;
    const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: screen });
    const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 500; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
    await page.waitForTimeout(1500);
    await page.evaluate(src => { (0, eval)(src.replace('const CHECK =', 'window.__CHECK =')); }, CHECK_SRC);
    const base = await page.evaluate(([procSrc]) => {
      const PROC = new RegExp(procSrc, 'i');
      const root = document.querySelector('.rlq-flow');
      const out = { overflowDoc: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: [], labels: [], fill: [], text: [], process: [], fontPx: parseFloat(getComputedStyle(root).fontSize), codeNames: [], selects: [] };
      const W = document.documentElement.clientWidth;
      root.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.katex-mathml')) { let sc = false; for (let a = el.parentElement; a && a !== root; a = a.parentElement) { if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) sc = true; } if (!sc) out.wide.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right)); } });
      out.wide = [...new Set(out.wide)].slice(0, 10);
      out.mathScroll = [...root.querySelectorAll('.rlq-math')].map(m => [m, ...m.querySelectorAll('*')].reduce((w, e) => Math.max(w, e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 ? e.scrollWidth - e.clientWidth : 0), 0) > 0 ? m.getAttribute('aria-label') + ' ' + Math.round(Math.max(...[...m.querySelectorAll('.katex-html')].map(k => k.getBoundingClientRect().width))) + '/' + m.clientWidth : null).filter(Boolean);
      root.querySelectorAll('.rlq-drawing-box').forEach(f => out.labels.push(...window.__CHECK(f)));
      root.querySelectorAll('svg.rlq-drawing').forEach(svg => {
        const all = [...svg.querySelectorAll('*')];
        const texts = all.filter(t => t.tagName === 'text' && t.textContent.trim());
        texts.forEach(t => {
          const r = t.getBoundingClientRect(); if (!r.width) return; const i0 = all.indexOf(t);
          all.slice(i0 + 1).forEach(m => {
            if (!/^(rect|circle|path|polygon)$/.test(m.tagName)) return;
            const c = getComputedStyle(m); if (c.fill === 'none' || c.fill === 'transparent' || parseFloat(c.fillOpacity) < 0.05 || /rgba\(.*, 0\)/.test(c.fill)) return;
            const q = m.getBoundingClientRect(); const iy = r.height * 0.2;
            if (q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - iy && q.bottom > r.top + iy) out.fill.push(`"${t.textContent.trim().slice(0, 20)}" under ${m.tagName} in ${svg.getAttribute('aria-label').slice(0, 40)}`);
          });
        });
      });
      out.fill = [...new Set(out.fill)];
      const txt = root.innerText;
      for (const re of [/\\[a-z]+/, /[A-Za-z]_\{?[a-z0-9]/, /\^\{/, /\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\bInfinity\b/, /\[object/, /-example-\d/]) { const m = txt.match(re); if (m) out.text.push(re + ' → ' + txt.slice(Math.max(0, m.index - 30), m.index + 30)); }
      const m2 = txt.match(/[a-z][A-Z][a-z]|[a-z]\d[a-z]{2}|\.[A-Z][a-z]+ |[a-z],\d|\d[a-z]{3,}/g); if (m2) out.text.push('runon? ' + [...new Set(m2)].slice(0, 20).join(' | '));
      txt.split(/\n+/).forEach(line => { const m = line.match(PROC); if (m) out.process.push(m[0] + ': ' + line.slice(0, 90)); });
      root.querySelectorAll('figcaption, .lesson-code-source, pre').forEach(() => {});
      out.codeNames = [...document.querySelectorAll('.rlq-flow [class*=filename], .rlq-flow .lesson-code-source p')].map(e => e.textContent.trim()).filter(Boolean).slice(0, 40);
      out.selects = [...root.querySelectorAll('select')].map(s => s.scrollWidth - s.clientWidth);
      out.ranges = [...root.querySelectorAll('input[type=range]')].map(r => Math.round(r.getBoundingClientRect().width));
      return out;
    }, [PROCESS.source]);
    base.minFont = await page.evaluate(() => [...document.querySelectorAll('.rlq-flow svg.rlq-drawing')].map(svg => { let min = 99; svg.querySelectorAll('text').forEach(t => { if (!t.textContent.trim()) return; const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (px < min) min = px; }); return [svg.getAttribute('aria-label').slice(0, 40), +min.toFixed(3), svg.dataset.narrow || '']; }));
    base.gaps = []; base.gapMax = 0; base.noEffect = [];
    const labs = await page.$$eval('.rlq-flow .flow-lab', ls => ls.map(l => l.id));
    for (const lab of labs) {
      const n = await page.$$eval(`#${lab} input, #${lab} button, #${lab} select`, cs => cs.length);
      for (let k = 0; k < n; k++) {
        const res = await page.evaluate(async ([lab, k]) => {
          const root = document.getElementById(lab);
          const c = root.querySelectorAll('input, button, select')[k];
          const targets = [...root.querySelectorAll('.rlq-drawing-box, .flow-readout, .rlq-table, .rlq-key')];
          const label = (c.textContent || c.closest('label')?.textContent || '').trim().slice(0, 24);
          const measure = changed => { const r = c.getBoundingClientRect(); return changed.map(d => { const q = d.getBoundingClientRect(); return Math.round(r.top > q.bottom ? r.top - q.bottom : q.top > r.bottom ? q.top - r.bottom : 0); }); };
          let before = targets.map(t => t.innerHTML);
          if (c.disabled) {
            // operate the enabling neighbour first (e.g. "next" before "previous")
            const next = [...root.querySelectorAll('button')].find(b => b.textContent.trim() === 'next');
            if (next && !next.disabled) { next.click(); await new Promise(r => setTimeout(r, 120)); before = targets.map(t => t.innerHTML); }
            if (c.disabled) return { label, gaps: [], disabled: true };
          }
          let restore = () => {};
          if (c.type === 'range') {
            const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const old = c.value;
            set.call(c, c.value === c.max ? c.min : c.max); c.dispatchEvent(new Event('input', { bubbles: true }));
            restore = () => { set.call(c, old); c.dispatchEvent(new Event('input', { bubbles: true })); };
          } else {
            const group = c.closest('[role=group]'); const prev = group && [...group.querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true');
            if (prev === c) { const other = [...group.querySelectorAll('button')].find(b => b !== c); other.click(); await new Promise(r => setTimeout(r, 120)); before = targets.map(t => t.innerHTML); }
            c.click(); restore = () => prev && prev !== c && prev.click();
          }
          await new Promise(r => setTimeout(r, 150));
          const changed = targets.filter((t, i) => t.innerHTML !== before[i]);
          const gaps = measure(changed);
          restore(); await new Promise(r => setTimeout(r, 150));
          return { label, gaps };
        }, [lab, k]);
        if (!res.gaps.length && !res.disabled) base.noEffect.push(lab + ':' + res.label);
        const g = Math.max(0, ...res.gaps); base.gapMax = Math.max(base.gapMax, g);
        if (g >= screen) base.gaps.push([lab, res.label, g]);
      }
      await page.evaluate(lab => { const r = [...document.querySelectorAll(`#${lab} button`)].find(b => b.textContent.trim() === 'reset'); if (r && !r.disabled) r.click(); }, lab);
    }
    if (w === 390 || w === 1280) for (const id of ['stack', 'cost', 'bucket', 'leaky', 'concurrency', 'race', 'floor', 'quota']) { const el = await page.$(`[data-rlq-figure="${id}"]`); if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); } }
    if (w === 390 || w === 1280) for (const id of ['bucket-lab', 'window-lab', 'reserve-lab', 'drr-lab', 'vtc-lab']) { const el = await page.$('#' + id); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); }
    const sweepIssues = []; let sweepCount = 0;
    if (sweep) {
      const setRange = async (lab, idx, value) => page.evaluate(([lab, idx, value]) => { const el = document.querySelectorAll(`#${lab} input[type=range]`)[idx]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, idx, value]);
      const click = async (lab, text) => page.evaluate(([lab, text]) => { [...document.querySelectorAll(`#${lab} button`)].find(b => b.textContent.trim() === text).click(); }, [lab, text]);
      const inspect = async (lab, state) => { sweepCount++; const r = await page.evaluate(lab => { const el = document.getElementById(lab); const o = window.__CHECK(el); const W = document.documentElement.clientWidth; const r = el.getBoundingClientRect(); if (r.right > W + 1) o.push('lab wider than page'); if (document.documentElement.scrollWidth > W + 1) o.push('page overflow'); return o; }, lab); r.forEach(x => sweepIssues.push(`${lab} ${state}: ${x}`)); };
      for (let c = 5000; c <= 40000; c += 5000) for (const rt of [100, 300, 500, 750, 1000]) { await setRange('bucket-lab', 0, c); await setRange('bucket-lab', 1, rt); await page.waitForTimeout(20); await inspect('bucket-lab', `${c}/${rt}`); }
      for (let t = 60; t <= 119; t += 1) for (const s of [1000, 5500, 10000]) { await setRange('window-lab', 0, t); await setRange('window-lab', 1, s); await page.waitForTimeout(10); await inspect('window-lab', `${t}/${s}`); }
      for (const p of ['reserve max_tokens', 'generated tokens']) for (const l of ['about 75% of the refill', 'about twice the refill']) for (let m = 256; m <= 4096; m += 768) { await click('reserve-lab', p); await click('reserve-lab', l); await setRange('reserve-lab', 0, m); await page.waitForTimeout(30); await inspect('reserve-lab', `${p}/${l}/${m}`); }
      for (const wc of ['1', '2', '3']) { await click('drr-lab', wc); for (let i = 0; i < 12; i++) { await page.waitForTimeout(15); await inspect('drr-lab', `w${wc} v${i}`); const nx = await page.evaluate(() => { const b = [...document.querySelectorAll('#drr-lab button')].find(x => x.textContent.trim() === 'next'); if (b.disabled) return false; b.click(); return true; }); if (!nx) break; } }
      for (const p of ['first come', 'round robin', 'VTC']) for (let g = 16; g <= 160; g += 24) { await click('vtc-lab', p); await setRange('vtc-lab', 0, g); await page.waitForTimeout(30); await inspect('vtc-lab', `${p}/${g}`); }
    }
    report[w] = { ...base, errors, sweepIssues: [...new Set(sweepIssues)].slice(0, 60), sweepCount, sweepIssueCount: sweepIssues.length };
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(__dirname, `report-${font}.json`), JSON.stringify(report, null, 1));
  for (const [w, r] of Object.entries(report)) {
    console.log(`== ${w}px font ${font} (root ${r.fontPx}px): docOverflow ${r.overflowDoc}, wide ${r.wide.length}, labels ${r.labels.length}, fill ${r.fill.length}, text ${r.text.length}, process ${r.process.length}, gaps ${r.gaps.length} (max ${r.gapMax}), noEffect ${r.noEffect.length}, errors ${r.errors.length}, sweep ${r.sweepCount}/${r.sweepIssueCount}`);
    console.log('  minFont', r.minFont.map(m => `${m[0].slice(0, 22)}:${m[1]}${m[2] ? 'n' : ''}`).join(' | '));
    console.log('  mathScroll', JSON.stringify(r.mathScroll), 'selects', JSON.stringify(r.selects), 'ranges', JSON.stringify(r.ranges));
    for (const k of ['noEffect', 'wide', 'labels', 'fill', 'text', 'process', 'gaps', 'errors', 'sweepIssues']) if (r[k].length) console.log('  ' + k + ':', JSON.stringify(r[k].slice(0, 30)));
  }
})();

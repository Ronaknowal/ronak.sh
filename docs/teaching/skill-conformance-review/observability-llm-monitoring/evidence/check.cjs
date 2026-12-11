// node check.cjs <font 16|32> <widths> [sweep] : layout, label, text, control-gap and lab-sweep checks for the
// observability lesson. Env: PLAYWRIGHT_PACKAGE, OBS_PROFILES (folder holding p16/ and p32/ Edge profiles), OBS_URL.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const font = process.argv[2] || '32';
const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
const sweep = process.argv[4] === 'sweep';
const CHECK_SRC = fs.readFileSync(path.join(__dirname, 'check-fn.cjs'), 'utf8');
const URL = process.env.OBS_URL || 'http://[::1]:7177/learn/topic/observability-llm-monitoring';
const PROCESS = /\b(recorded|unrecorded|retained|canonical|historical|original|revised|supplied|fixture|witness|receipt|conserved|freeze|preserved|unchanged|accepted)\b/i;
const LABS = ['histogram-lab', 'sampling-lab', 'drift-lab', 'burn-lab'];
const FIGS = ['trace-gantt', 'signal-map', 'eval-intervals'];

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(process.env.OBS_PROFILES, 'p' + font), { channel: 'msedge' });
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
      const root = document.querySelector('.obs-flow');
      const out = { overflowDoc: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: [], labels: [], fill: [], text: [], process: [], fontPx: parseFloat(getComputedStyle(root).fontSize), clipped: [] };
      const W = document.documentElement.clientWidth;
      root.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.katex-mathml')) { let sc = false; for (let a = el.parentElement; a && a !== root; a = a.parentElement) { if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) sc = true; } if (!sc) out.wide.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right)); } });
      out.wide = [...new Set(out.wide)].slice(0, 10);
      root.querySelectorAll('.obs-drawing-box').forEach(f => out.labels.push(...window.__CHECK(f)));
      root.querySelectorAll('svg.obs-drawing').forEach(svg => {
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
      // inline text clipped by its own box
      root.querySelectorAll('p, li, td, th, dd, dt, button, label, output, code, figcaption, summary').forEach(el => { if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'auto' && el.clientWidth > 0 && !el.closest('pre,.obs-math')) out.clipped.push(el.tagName + ': ' + el.textContent.slice(0, 40)); });
      const txt = root.innerText;
      for (const re of [/\\[a-z]+/, /[A-Za-z]_\{?[a-z0-9]/, /\^\{/, /\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\[object/]) { const m = txt.match(re); if (m) out.text.push(re + ' → ' + txt.slice(Math.max(0, m.index - 30), m.index + 30)); }
      const m2 = txt.match(/[a-z][A-Z][a-z]|[a-z]\d[a-z]{2}|\.[A-Z][a-z]+ /g); if (m2) out.text.push('runon? ' + [...new Set(m2)].slice(0, 12).join(' | '));
      txt.split(/\n+/).forEach(line => { const m = line.match(PROC); if (m) out.process.push(m[0] + ': ' + line.slice(0, 90)); });
      return out;
    }, [PROCESS.source]);
    if (w === 1280) { const body = await page.evaluate(() => { const r = document.querySelector('.obs-flow').cloneNode(true); r.querySelectorAll('[data-lesson-ending="practice"]').forEach(x => x.remove()); return r.innerText + ' \n ' + [...r.querySelectorAll('svg text')].map(t => t.textContent).join(' \n '); }); fs.writeFileSync(path.join(__dirname, 'body.txt'), body); }
    base.minFont = await page.evaluate(() => [...document.querySelectorAll('.obs-flow svg.obs-drawing')].map(svg => { let min = 99; svg.querySelectorAll('text').forEach(t => { if (!t.textContent.trim()) return; const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (px < min) min = px; }); return [svg.getAttribute('aria-label').slice(0, 40), +min.toFixed(3), svg.dataset.narrow || '']; }));
    base.mathScroll = await page.evaluate(() => [...document.querySelectorAll('.obs-flow .obs-math, .obs-flow .lesson-math-display')].map(m => [(m.closest('.obs-math')?.getAttribute('aria-label') || '?').slice(0, 24) + (m.classList.contains('lesson-math-display') ? ' (inner)' : ''), m.scrollWidth - m.clientWidth]).filter(x => x[1] > 0));
    // identifiers: every line break inside an .obs-id must fall right after "." or "_" (or "-" in the hex header)
    base.idBreaks = await page.evaluate(() => { const bad = []; [...document.querySelectorAll('.obs-flow code')].filter(el => !el.closest('pre')).forEach(el => { const text = el.textContent; const r = document.createRange(); let lastTop = null; let pos = 0; const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let node; while ((node = walker.nextNode())) { for (let i = 0; i < node.length; i++) { r.setStart(node, i); r.setEnd(node, i + 1); const rect = r.getBoundingClientRect(); if (lastTop !== null && rect.top > lastTop + 2 && !/[._:\/(,\s-]/.test(text[pos - 1]) && !/\s/.test(text[pos])) bad.push(text + ' @' + pos); lastTop = rect.top; pos += 1; } } }); return bad; });
    if (w === 390) { const t = await page.$('[aria-label="OpenTelemetry GenAI client inference span attributes"]'); if (t) { await t.scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(__dirname, 'shots', `otel-attributes-${w}-${font}.png`) }); } }
    base.gaps = []; base.gapMax = 0; base.noEffect = [];
    for (const lab of LABS) {
      const n = await page.$$eval(`#${lab} input, #${lab} button`, cs => cs.length);
      for (let k = 0; k < n; k++) {
        const res = await page.evaluate(async ([lab, k]) => {
          const root = document.getElementById(lab);
          const c = root.querySelectorAll('input, button')[k];
          const targets = [...root.querySelectorAll('.obs-drawing-box, .flow-readout, .obs-key')];
          const before = targets.map(t => t.innerHTML);
          const label = (c.textContent || c.closest('label')?.textContent || '').trim().slice(0, 24);
          let restore = () => {};
          const measure = changed => { const r = c.getBoundingClientRect(); return changed.map(d => { const q = d.getBoundingClientRect(); return Math.round(r.top > q.bottom ? r.top - q.bottom : q.top > r.bottom ? q.top - r.bottom : 0); }); };
          if (c.type === 'range') {
            const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const old = c.value;
            set.call(c, c.value === c.max ? c.min : c.max); c.dispatchEvent(new Event('input', { bubbles: true }));
            restore = () => { set.call(c, old); c.dispatchEvent(new Event('input', { bubbles: true })); };
          } else {
            const group = c.closest('[role=group]'); const prev = group && [...group.querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true');
            if (prev === c) { const other = [...group.querySelectorAll('button')].find(b => b !== c); other.click(); await new Promise(r => setTimeout(r, 120)); const mid = targets.map(t => t.innerHTML); c.click(); await new Promise(r => setTimeout(r, 120)); return { label, gaps: measure(targets.filter((t, i) => t.innerHTML !== mid[i])) }; }
            c.click(); restore = () => prev && prev.click();
          }
          await new Promise(r => setTimeout(r, 150));
          const gaps = measure(targets.filter((t, i) => t.innerHTML !== before[i]));
          restore(); await new Promise(r => setTimeout(r, 150));
          return { label, gaps };
        }, [lab, k]);
        if (!res.gaps.length) base.noEffect.push(lab + ':' + res.label);
        const g = Math.max(0, ...res.gaps); base.gapMax = Math.max(base.gapMax, g);
        if (g >= screen) base.gaps.push([lab, res.label, g]);
      }
    }
    if (w !== 768) {
      for (const id of FIGS) { const el = await page.$(`[data-obs-figure="${id}"]`); if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); } }
      for (const id of LABS) { const el = await page.$('#' + id); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); }
    }
    const sweepIssues = []; let states = 0;
    if (sweep) {
      const setRange = (lab, idx, value) => page.evaluate(([lab, idx, value]) => { const el = document.querySelectorAll(`#${lab} input[type=range]`)[idx]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, idx, value]);
      const press = (lab, group, idx) => page.evaluate(([lab, group, idx]) => { document.querySelectorAll(`#${lab} [role=group]`)[group].querySelectorAll('button')[idx].click(); }, [lab, group, idx]);
      const inspect = async (lab, state) => { states += 1; const r = await page.evaluate(lab => { const el = document.getElementById(lab); const o = window.__CHECK(el); const W = document.documentElement.clientWidth; const r = el.getBoundingClientRect(); if (r.right > W + 1) o.push('lab wider than page'); if (/NaN|undefined|Infinity|null/.test(el.innerText)) o.push('bad value'); el.querySelectorAll('svg.obs-drawing').forEach(svg => { const s = svg.getBoundingClientRect(); svg.querySelectorAll('circle,rect,path,line').forEach(m => { const q = m.getBoundingClientRect(); if (q.width + q.height > 0 && (q.left < s.left - 2 || q.right > s.right + 2 || q.top < s.top - 2 || q.bottom > s.bottom + 2)) o.push('mark outside ' + svg.getAttribute('aria-label').slice(0, 20)); }); }); return [...new Set(o)]; }, lab); r.forEach(x => sweepIssues.push(`${lab} ${state}: ${x}`)); };
      for (let l = 0; l < 3; l++) for (let q = 0; q < 3; q++) for (let s = 0; s < 12; s++) { await press('histogram-lab', 0, l); await press('histogram-lab', 1, q); await setRange('histogram-lab', 0, s); await page.waitForTimeout(10); await inspect('histogram-lab', `l${l} q${q} s${s}`); }
      for (let p = 0; p < 2; p++) for (let r = 0; r <= 40; r++) { await press('sampling-lab', 0, p); await setRange('sampling-lab', 0, (r * 0.005).toFixed(3)); await page.waitForTimeout(10); await inspect('sampling-lab', `p${p} r${r}`); }
      for (let a = 0; a < 3; a++) for (let s = 0; s <= 18; s++) { await press('drift-lab', 0, a); await setRange('drift-lab', 0, (0.7 + s * 0.05).toFixed(2)); await page.waitForTimeout(10); await inspect('drift-lab', `a${a} s${s}`); }
      for (let e = 0; e < 11; e++) for (let d = 0; d < 16; d++) { await setRange('burn-lab', 0, e); await setRange('burn-lab', 1, d); await page.waitForTimeout(10); await inspect('burn-lab', `e${e} d${d}`); }
    }
    report[w] = { ...base, errors, sweepIssues: [...new Set(sweepIssues)].slice(0, 60), sweepCount: sweepIssues.length, states };
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(__dirname, `report-${font}.json`), JSON.stringify(report, null, 1));
  for (const [w, r] of Object.entries(report)) {
    console.log(`== ${w}px font ${font} (root ${r.fontPx}px): docOverflow ${r.overflowDoc}, wide ${r.wide.length}, labels ${r.labels.length}, fill ${r.fill.length}, clipped ${r.clipped.length}, text ${r.text.length}, process ${r.process.length}, gaps ${r.gaps.length} (max ${r.gapMax}), noEffect ${r.noEffect.length}, errors ${r.errors.length}, sweep ${r.sweepCount}/${r.states}`);
    console.log('  mathScroll', JSON.stringify(r.mathScroll), 'idBreaks', JSON.stringify(r.idBreaks));
    console.log('  minFont', r.minFont.map(m => `${m[0].slice(0, 22)}:${m[1]}${m[2] ? 'n' : ''}`).join(' | '));
    for (const k of ['noEffect', 'wide', 'labels', 'fill', 'clipped', 'text', 'process', 'gaps', 'errors', 'sweepIssues']) if (r[k].length) console.log('  ' + k + ':', JSON.stringify(r[k].slice(0, 25)));
  }
})();

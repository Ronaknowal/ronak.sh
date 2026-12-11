// node check.cjs <font 16|32> <widths> [sweep|sweepall] : layout, label, text and lab-sweep checks for the guardrails lesson.
// Env: PLAYWRIGHT_PACKAGE, PROFILES (folder holding p16/ and p32/ Edge profiles), PORT (default 7175).
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const font = process.argv[2] || '32';
const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
const sweep = process.argv[4] === 'sweep' || process.argv[4] === 'sweepall';
const sweepAll = process.argv[4] === 'sweepall';
const CHECK_SRC = fs.readFileSync(path.join(__dirname, 'check-fn.cjs'), 'utf8');
const URL = `http://localhost:${process.env.PORT || 7175}/learn/topic/guardrails-input-output-filtering-safety-layers`;
const PROCESS = /\b(recorded|unrecorded|retained|canonical|historical|original|revised|supplied|fixture|witness|receipt|conserved|freeze|preserved|unchanged|accepted|owner)\b/i;
const FIGURES = ['context', 'path', 'pii-spans', 'normalise', 'guard-prompt', 'tool-trace'];
const LABS = ['confusion-lab', 'cost-lab', 'stream-lab'];
const TARGETS = '.gr-drawing-box, .flow-readout';

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(process.env.PROFILES || __dirname, 'p' + font), { channel: 'msedge' });
  const report = {};
  for (const w of widths) {
    const screen = w === 390 ? 844 : w === 768 ? 1024 : 900;
    const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: screen });
    const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
    await page.waitForTimeout(2000);
    await page.evaluate(src => { (0, eval)(src.replace('const CHECK =', 'window.__CHECK =')); }, CHECK_SRC);
    const base = await page.evaluate(([procSrc]) => {
      const PROC = new RegExp(procSrc, 'i');
      const root = document.querySelector('.gr-flow');
      const out = { overflowDoc: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: [], labels: [], fill: [], text: [], process: [], clipped: [], fontPx: parseFloat(getComputedStyle(root).fontSize) };
      const W = document.documentElement.clientWidth;
      root.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.katex-mathml')) { let sc = false; for (let a = el.parentElement; a && a !== root; a = a.parentElement) { if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) sc = true; } if (!sc) out.wide.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right)); } });
      out.wide = [...new Set(out.wide)].slice(0, 10);
      root.querySelectorAll('.gr-math').forEach(m => { if (m.scrollWidth > m.clientWidth + 1) out.wide.push('math scrolls: ' + (m.getAttribute('aria-label') || '')); });
      root.querySelectorAll('pre').forEach(p => { /* code may scroll */ });
      root.querySelectorAll('.gr-drawing-box, .gr-figure').forEach(f => out.labels.push(...window.__CHECK(f)));
      out.labels = [...new Set(out.labels)];
      root.querySelectorAll('svg.gr-drawing').forEach(svg => {
        const all = [...svg.querySelectorAll('*')];
        const texts = all.filter(t => t.tagName === 'text' && t.textContent.trim());
        texts.forEach(t => {
          const r = t.getBoundingClientRect(); if (!r.width) return; const i0 = all.indexOf(t);
          all.slice(i0 + 1).forEach(m => {
            if (!/^(rect|circle|path|polygon)$/.test(m.tagName) || m.closest('defs,clipPath')) return;
            const c = getComputedStyle(m); if (c.fill === 'none' || c.fill === 'transparent' || parseFloat(c.fillOpacity) < 0.05 || /rgba\(.*, 0\)/.test(c.fill)) return;
            const q = m.getBoundingClientRect(); const iy = r.height * 0.2;
            if (q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - iy && q.bottom > r.top + iy) out.fill.push(`"${t.textContent.trim().slice(0, 20)}" under ${m.tagName} in ${svg.getAttribute('aria-label').slice(0, 40)}`);
          });
        });
      });
      out.fill = [...new Set(out.fill)];
      // inline text clipped by an ancestor with hidden overflow
      root.querySelectorAll('p, li, td, th, dd, dt, span, code, figcaption, label, button, output').forEach(el => {
        const r = el.getBoundingClientRect(); if (!r.width) return;
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          const cs = getComputedStyle(a); if (!/(hidden|clip)/.test(cs.overflowX)) continue;
          const q = a.getBoundingClientRect(); if (r.right > q.right + 1 || r.left < q.left - 1) { out.clipped.push((el.textContent || '').trim().slice(0, 40)); break; }
        }
      });
      out.clipped = [...new Set(out.clipped)].slice(0, 10);
      const clone = root.cloneNode(true); clone.querySelectorAll('pre, code, .katex-mathml').forEach(e => e.remove());
      document.body.appendChild(clone); clone.style.position = 'absolute'; clone.style.left = '-99999px';
      const txt = clone.innerText; clone.remove();
      for (const re of [/\\[a-z]+/, /[A-Za-z]_\{?[a-z0-9]/, /\^\{/, /\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\[object/, /\bInfinity\b/]) { const m = txt.match(re); if (m) out.text.push(re + ' → ' + txt.slice(Math.max(0, m.index - 30), m.index + 30)); }
      const m2 = txt.match(/[a-z][A-Z][a-z]|[a-z]\d[a-z]{2}|\.[A-Z][a-z]+ |[a-z],\d|and[+−-]\d/g); if (m2) out.text.push('runon? ' + [...new Set(m2)].slice(0, 12).join(' | '));
      txt.split(/\n+/).forEach(line => { const m = line.match(PROC); if (m) out.process.push(m[0] + ': ' + line.slice(0, 90)); });
      return out;
    }, [PROCESS.source]);
    base.minFont = await page.evaluate(() => [...document.querySelectorAll('.gr-flow svg.gr-drawing')].map(svg => { let min = 99; svg.querySelectorAll('text').forEach(t => { if (!t.textContent.trim()) return; const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (px < min) min = px; }); return [svg.getAttribute('aria-label').slice(0, 40), +min.toFixed(3), svg.dataset.narrow || '']; }));
    base.htmlMinFont = await page.evaluate(() => { let min = 99, which = ''; document.querySelectorAll('.gr-flow .gr-tokens span, .gr-flow .gr-pii span, .gr-flow .gr-key span, .gr-flow figcaption, .gr-flow .flow-readout, .gr-flow .flow-controls span, .gr-flow .flow-controls button').forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize); if (f < min) { min = f; which = e.className + ' ' + e.textContent.slice(0, 20); } }); return [min, which]; });
    // control gaps: operate each control, diff each drawing/readout in its lab, measure to the changed ones
    base.gaps = []; base.gapMax = 0; base.noEffect = [];
    for (const lab of LABS) {
      const n = await page.$$eval(`#${lab} input, #${lab} button, #${lab} select`, cs => cs.length);
      for (let k = 0; k < n; k++) {
        const res = await page.evaluate(async ([lab, k, sel]) => {
          const root = document.getElementById(lab);
          const c = root.querySelectorAll('input, button, select')[k];
          const targets = [...root.querySelectorAll(sel)];
          const before = targets.map(t => t.innerHTML);
          const label = (c.textContent || c.closest('label')?.textContent || '').trim().slice(0, 24);
          let restore = () => {};
          if (c.type === 'range') {
            const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const old = c.value;
            set.call(c, c.value === c.max ? c.min : c.max); c.dispatchEvent(new Event('input', { bubbles: true }));
            restore = () => { set.call(c, old); c.dispatchEvent(new Event('input', { bubbles: true })); };
          } else {
            const group = c.closest('[role=group]'); const prev = group && [...group.querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true');
            if (prev === c) { const other = [...group.querySelectorAll('button')].find(b => b !== c); other.click(); await new Promise(r => setTimeout(r, 120)); const mid = targets.map(t => t.innerHTML); c.click(); await new Promise(r => setTimeout(r, 120)); const changed = targets.filter((t, i) => t.innerHTML !== mid[i]); const r = c.getBoundingClientRect(); return { label, gaps: changed.map(d => { const q = d.getBoundingClientRect(); return Math.round(r.top > q.bottom ? r.top - q.bottom : q.top > r.bottom ? q.top - r.bottom : 0); }) }; }
            c.click(); restore = () => prev && prev.click();
          }
          await new Promise(r => setTimeout(r, 150));
          const changed = targets.filter((t, i) => t.innerHTML !== before[i]);
          const r = c.getBoundingClientRect();
          const gaps = changed.map(d => { const q = d.getBoundingClientRect(); return Math.round(r.top > q.bottom ? r.top - q.bottom : q.top > r.bottom ? q.top - r.bottom : 0); });
          restore(); await new Promise(r => setTimeout(r, 150));
          return { label, gaps };
        }, [lab, k, TARGETS]);
        if (!res.gaps.length) base.noEffect.push(lab + ':' + res.label);
        const g = Math.max(0, ...res.gaps); base.gapMax = Math.max(base.gapMax, g);
        if (g >= screen) base.gaps.push([lab, res.label, g]);
      }
    }
    if (process.env.SHOTS && (w === 390 || w === 1280 || w === 768)) {
      for (const id of FIGURES) { const el = await page.$(`[data-gr-figure="${id}"]`); if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); } }
      for (const id of LABS) { const el = await page.$('#' + id); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); }
    }
    const sweepIssues = [];
    if (sweep) {
      const setRange = async (lab, idx, value) => page.evaluate(([lab, idx, value]) => { const el = document.querySelectorAll(`#${lab} input[type=range]`)[idx]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, idx, value]);
      const clickIdx = async (lab, group, idx) => page.evaluate(([lab, group, idx]) => { document.querySelectorAll(`#${lab} [role=group]`)[group].querySelectorAll('button')[idx].click(); }, [lab, group, idx]);
      const seen = new Set();
      const inspect = async (lab, state) => {
        seen.add(await page.evaluate(lab => document.getElementById(lab).innerText + ' ' + [...document.querySelectorAll(`#${lab} svg text`)].map(t => t.textContent).join(' '), lab));
        const r = await page.evaluate(lab => { const el = document.getElementById(lab); const o = window.__CHECK(el); const W = document.documentElement.clientWidth; el.querySelectorAll('*').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && q.right > W + 1) o.push('wider than page: ' + e.tagName); }); el.querySelectorAll('svg circle').forEach(c => { const s = c.ownerSVGElement.getBoundingClientRect(), q = c.getBoundingClientRect(); if (q.left < s.left - 1 || q.right > s.right + 1 || q.top < s.top - 1 || q.bottom > s.bottom + 1) o.push('dot outside svg'); }); return [...new Set(o)]; }, lab);
        r.forEach(x => sweepIssues.push(`${lab} ${state}: ${x}`));
      };
      for (let k = 5; k <= 75; k++) { await setRange('confusion-lab', 0, k / 100); await page.waitForTimeout(5); await inspect('confusion-lab', `t ${k}`); }
      const tStep = sweepAll ? 1 : 5;
      for (let ri = 0; ri < 5; ri++) for (let bi = 0; bi < 4; bi++) { await clickIdx('cost-lab', 0, ri); await clickIdx('cost-lab', 1, bi); for (let k = 5; k <= 75; k += tStep) { await setRange('cost-lab', 0, k / 100); await page.waitForTimeout(5); await inspect('cost-lab', `r${ri} b${bi} t${k}`); } }
      for (const first of [0, 1]) { await clickIdx('stream-lab', 0, first); for (let k = 2; k <= 24; k++) for (let c = 0; c <= 6; c++) { await setRange('stream-lab', 0, k); await setRange('stream-lab', 1, c); await page.waitForTimeout(5); await inspect('stream-lab', `f${first} k${k} c${c}`); } }
      fs.writeFileSync(path.join(__dirname, `states-${w}.json`), JSON.stringify([...seen]));
      fs.writeFileSync(path.join(__dirname, `body-${w}.txt`), await page.evaluate(() => { const r = document.querySelector('.gr-flow').cloneNode(true); r.querySelectorAll('[data-lesson-ending="practice"]').forEach(e => e.remove()); return r.textContent + ' ' + [...r.querySelectorAll('svg text')].map(t => t.textContent).join(' '); }));
    }
    base.selects = await page.evaluate(() => [...document.querySelectorAll('.gr-flow select')].length);
    report[w] = { ...base, errors, sweepIssues: [...new Set(sweepIssues)].slice(0, 60), sweepCount: sweepIssues.length };
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(__dirname, `report-${font}${sweep ? '-sweep' : ''}.json`), JSON.stringify(report, null, 1));
  for (const [w, r] of Object.entries(report)) {
    console.log(`== ${w}px font ${font} (root ${r.fontPx}px): docOverflow ${r.overflowDoc}, wide ${r.wide.length}, labels ${r.labels.length}, fill ${r.fill.length}, text ${r.text.length}, process ${r.process.length}, clipped ${r.clipped.length}, gaps ${r.gaps.length} (max ${r.gapMax}), noEffect ${r.noEffect.length}, errors ${r.errors.length}, sweep ${r.sweepCount}`);
    console.log('  minFont', r.minFont.map(m => `${m[0].slice(0, 22)}:${m[1]}${m[2] ? 'n' : ''}`).join(' | '), ' html', JSON.stringify(r.htmlMinFont));
    for (const k of ['noEffect', 'wide', 'labels', 'fill', 'text', 'process', 'clipped', 'gaps', 'errors', 'sweepIssues']) if (r[k].length) console.log('  ' + k + ':', JSON.stringify(r[k].slice(0, 30)));
  }
})();

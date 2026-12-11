// node check.cjs <font 16|32> <widths> [sweep] : layout, label, text and lab-sweep checks for the model routing lesson on port 7170
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const font = process.argv[2] || '32';
const widths = (process.argv[3] || '390,768,1280').split(',').map(Number);
const sweep = process.argv[4] === 'sweep';
const CHECK_SRC = fs.readFileSync(path.join(__dirname, 'check-fn.cjs'), 'utf8');
const URL = 'http://[::1]:7178/learn/topic/multi-model-serving-model-routing';
const PROCESS = /\b(recorded|unrecorded|retained|canonical|historical|original|revised|supplied|fixture|witness|receipt|conserved|freeze|preserved|unchanged|accepted)\b/i;

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(process.env.MMS_PROFILES, 'p' + font), { channel: 'msedge' });
  const report = {};
  for (const w of widths) {
    const screen = w === 390 ? 844 : w === 768 ? 1024 : 900;
    const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: screen });
    const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
    await page.waitForTimeout(1500);
    await page.evaluate(src => { (0, eval)(src.replace('const CHECK =', 'window.__CHECK =')); }, CHECK_SRC);
    const base = await page.evaluate(([procSrc]) => {
      const PROC = new RegExp(procSrc, 'i');
      const root = document.querySelector('.mr-flow');
      const out = { overflowDoc: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: [], labels: [], fill: [], text: [], process: [], fontPx: parseFloat(getComputedStyle(root).fontSize) };
      const W = document.documentElement.clientWidth;
      root.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !el.closest('.katex-mathml')) { let sc = false; for (let a = el.parentElement; a && a !== root; a = a.parentElement) { if (/(auto|scroll)/.test(getComputedStyle(a).overflowX)) sc = true; } if (!sc) out.wide.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right)); } });
      out.wide = [...new Set(out.wide)].slice(0, 10);
      root.querySelectorAll('.mr-drawing-box, .mr-figure').forEach(f => out.labels.push(...window.__CHECK(f)));
      // fill painted after a label and overlapping its core box
      root.querySelectorAll('svg.mr-drawing').forEach(svg => {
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
      for (const re of [/\\[a-z]+/, /[A-Za-z]_\{?[a-z0-9]/, /\^\{/, /\bundefined\b/, /\bNaN\b/, /\bnull\b/, /\[object/]) { const m = txt.match(re); if (m) out.text.push(re + ' → ' + txt.slice(Math.max(0, m.index - 30), m.index + 30)); }
      const m2 = txt.match(/[a-z][A-Z][a-z]|[a-z]\d[a-z]{2}|\.[A-Z][a-z]+ /g); if (m2) out.text.push('runon? ' + [...new Set(m2)].slice(0, 12).join(' | '));
      txt.split(/\n+/).forEach(line => { const m = line.match(PROC); if (m) out.process.push(m[0] + ': ' + line.slice(0, 90)); });
      return out;
    }, [PROCESS.source]);
    if (w === 1280) { const body = await page.evaluate(() => { const r = document.querySelector('.mr-flow').cloneNode(true); r.querySelectorAll('[data-lesson-ending="practice"]').forEach(x => x.remove()); return r.innerText + ' \n ' + [...r.querySelectorAll('svg text')].map(t => t.textContent).join(' \n '); }); fs.writeFileSync(path.join(process.env.MMS_PROFILES, 'body.txt'), body); }
    // smallest svg label per drawing
    base.minFont = await page.evaluate(() => [...document.querySelectorAll('.mr-flow svg.mr-drawing')].map(svg => { let min = 99; svg.querySelectorAll('text').forEach(t => { if (!t.textContent.trim()) return; const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1); if (px < min) min = px; }); return [svg.getAttribute('aria-label').slice(0, 40), +min.toFixed(3), svg.dataset.narrow || '']; }));
    base.mathScroll = await page.evaluate(() => [...document.querySelectorAll('.mr-flow .mr-math')].map(m => [m.getAttribute('aria-label').slice(0, 24), m.scrollWidth - m.clientWidth]).filter(x => x[1] > 1));
    // control gaps: operate each control, diff each drawing/readout in its lab, measure to the changed ones
    base.gaps = []; base.gapMax = 0; base.noEffect = [];
    const labs = await page.$$eval('.mr-flow .flow-lab', ls => ls.map(l => l.id));
    for (const lab of labs) {
      const n = await page.$$eval(`#${lab} input, #${lab} button, #${lab} select`, cs => cs.length);
      for (let k = 0; k < n; k++) {
        const res = await page.evaluate(async ([lab, k, screen]) => {
          const root = document.getElementById(lab);
          const c = root.querySelectorAll('input, button, select')[k];
          const targets = [...root.querySelectorAll('.mr-drawing-box, .flow-readout, .mr-key')];
          const before = targets.map(t => t.innerHTML);
          const label = (c.textContent || c.closest('label')?.textContent || '').trim().slice(0, 24);
          let restore = () => {};
          if (c.tagName === 'SELECT') {
            const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; const old = c.value;
            const other = [...c.options].find(o => o.value !== old).value;
            set.call(c, other); c.dispatchEvent(new Event('change', { bubbles: true }));
            restore = () => { set.call(c, old); c.dispatchEvent(new Event('change', { bubbles: true })); };
          } else if (c.type === 'range') {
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
        }, [lab, k, screen]);
        if (!res.gaps.length) base.noEffect.push(lab + ':' + res.label);
        const g = Math.max(0, ...res.gaps); base.gapMax = Math.max(base.gapMax, g);
        if (g >= screen) base.gaps.push([lab, res.label, g]);
      }
    }
    if (w === 390 || w === 1280) for (const id of ['router-map', 'learned-trace', 'cascade-path', 'session-keys', 'gpu-memory']) { const el = await page.$(`[data-mr-figure="${id}"]`); if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); } }
    if (w === 390 || w === 1280) for (const id of ['cascade-lab', 'frontier-lab']) { const el = await page.$('#' + id); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: path.join(__dirname, 'shots', `${id}-${w}-${font}.png`) }); }
    const sweepIssues = [];
    if (sweep) {
      const setRange = async (lab, idx, value) => page.evaluate(([lab, idx, value]) => { const el = document.querySelectorAll(`#${lab} input[type=range]`)[idx]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, idx, value]);
      const inspect = async (lab, state) => { const r = await page.evaluate(lab => { const el = document.getElementById(lab); const o = window.__CHECK(el); const W = document.documentElement.clientWidth; const r = el.getBoundingClientRect(); if (r.right > W + 1) o.push('lab wider than page'); const t = el.innerText; if (/NaN|undefined|Infinity|null/.test(t)) o.push('bad value'); return o; }, lab); r.forEach(x => sweepIssues.push(`${lab} ${state}: ${x}`)); };
      const taus = Array.from({ length: 51 }, (_, i) => Math.round((-5 + i * 0.1) * 10) / 10);
      const ratios = Array.from({ length: 25 }, (_, i) => Math.round((0.02 + i * 0.02) * 100) / 100);
      const targets = Array.from({ length: 21 }, (_, i) => Math.round((0.7 + i * 0.01) * 100) / 100);
      const states = [];
      for (const t of taus) states.push([t, 0.2]);
      for (const r of ratios) for (const t of [-5, -2.5, -1.5, 0]) states.push([t, r]);
      for (const [t, r] of states) { await setRange('cascade-lab', 0, t); await setRange('cascade-lab', 1, r); await page.waitForTimeout(15); await inspect('cascade-lab', `tau${t} r${r}`); }
      await setRange('cascade-lab', 0, -1.5); await setRange('cascade-lab', 1, 0.2);
      const fs2 = [];
      for (const q of targets) fs2.push([0.2, q]);
      for (const r of ratios) for (const q of [0.7, 0.8, 0.85, 0.9]) fs2.push([r, q]);
      for (const [r, q] of fs2) { await setRange('frontier-lab', 0, r); await setRange('frontier-lab', 1, q); await page.waitForTimeout(15); await inspect('frontier-lab', `r${r} q${q}`); }
      await setRange('frontier-lab', 0, 0.2); await setRange('frontier-lab', 1, 0.85);
    }
    report[w] = { ...base, errors, sweepIssues: [...new Set(sweepIssues)].slice(0, 60), sweepCount: sweepIssues.length };
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(__dirname, `report-${font}.json`), JSON.stringify(report, null, 1));
  for (const [w, r] of Object.entries(report)) {
    console.log(`== ${w}px font ${font} (root ${r.fontPx}px): docOverflow ${r.overflowDoc}, wide ${r.wide.length}, labels ${r.labels.length}, fill ${r.fill.length}, text ${r.text.length}, process ${r.process.length}, gaps ${r.gaps.length} (max ${r.gapMax}), noEffect ${r.noEffect.length}, errors ${r.errors.length}, sweep ${r.sweepCount}`);
    console.log('  mathScroll', JSON.stringify(r.mathScroll));
    console.log('  minFont', r.minFont.map(m => `${m[0].slice(0, 22)}:${m[1]}${m[2] ? 'n' : ''}`).join(' | '));
    for (const k of ['noEffect', 'wide', 'labels', 'fill', 'text', 'process', 'gaps', 'errors', 'sweepIssues']) if (r[k].length) console.log('  ' + k + ':', JSON.stringify(r[k].slice(0, 25)));
  }
})();

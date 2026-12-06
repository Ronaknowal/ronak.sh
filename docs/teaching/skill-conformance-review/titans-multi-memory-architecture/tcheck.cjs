// node tcheck.cjs <mode: static|labs|ctrl> <widths> [port]
// Titans lesson checks with a real 32 px default font (own persistent Edge profile).
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [mode, widthArg, portArg] = process.argv.slice(2);
const widths = (widthArg || '390,768,1280').split(',').map(Number);
const port = portArg || '7097';
const heights = { 390: 844, 768: 1024, 1280: 900 };
const URL = `http://localhost:${port}/learn/topic/titans-multi-memory-architecture`;
const profile = path.join(__dirname, 'profile32');

// In-page geometry check of every SVG under root. Returns a list of issue strings.
const CHECK = `(root) => {
  const out = [];
  const svgs = [...root.querySelectorAll('figure svg, .flow-lab svg')].filter(s => !s.closest('button') && !s.closest('.titans-key'));
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width) continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 60);
    const ctmS = svg.getScreenCTM(); const k = ctmS ? Math.hypot(ctmS.a, ctmS.b) : 1;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t, r: t.getBoundingClientRect(), s: t.textContent.trim(), fs: parseFloat(getComputedStyle(t).fontSize) * k })).filter(x => x.r.width > 0);
    for (const x of texts) {
      if (x.fs < 11.95) out.push('small ' + x.fs.toFixed(1) + 'px "' + x.s.slice(0, 20) + '" in ' + name);
      if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push('outside "' + x.s.slice(0, 24) + '" in ' + name);
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push('overlap "' + texts[i].s.slice(0, 18) + '"|"' + texts[j].s.slice(0, 18) + '" in ' + name);
    }
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle')].filter(m => !m.closest('text,defs,pattern'));
    for (const m of marks) {
      const c = getComputedStyle(m);
      const stroked = c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0;
      const filled = c.fill && c.fill !== 'none' && !String(c.fill).startsWith('url') && parseFloat(c.fillOpacity) > 0.05 && !/rgb\\(22, 22, 22\\)|#161616/.test(c.fill);
      const ctm = m.getScreenCTM(); if (!ctm) continue;
      if (filled && m.tagName !== 'line' && m.tagName !== 'polyline') {
        const r = m.getBoundingClientRect();
        for (const x of texts) {
          const t = x.r, iy = t.height * 0.25;
          const ox = Math.min(r.right, t.right - 1) - Math.max(r.left, t.left + 1), oy = Math.min(r.bottom, t.bottom - iy) - Math.max(r.top, t.top + iy);
          if (ox > 1 && oy > 1 && m.tagName !== 'rect') out.push('fill ' + m.tagName + ' under "' + x.s.slice(0, 18) + '" in ' + name);
          if (ox > 1 && oy > 1 && m.tagName === 'rect') out.push('rectfill under "' + x.s.slice(0, 18) + '" in ' + name);
        }
      }
      if (!stroked) continue;
      let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
      if (!len) continue;
      const scale = Math.hypot(ctm.a, ctm.b), step = Math.max(0.7 / scale, len / 3000), sw = parseFloat(c.strokeWidth) * scale / 2;
      const hit = new Set();
      for (let s = 0; s <= len; s += step) {
        const p = m.getPointAtLength(s); const X = ctm.a * p.x + ctm.c * p.y + ctm.e, Y = ctm.b * p.x + ctm.d * p.y + ctm.f;
        for (const x of texts) { const r = x.r, iy = r.height * 0.22; if (X > r.left + 1 - sw && X < r.right - 1 + sw && Y > r.top + iy - sw && Y < r.bottom - iy + sw) hit.add(x.s.slice(0, 18)); }
      }
      for (const h of hit) out.push('stroke ' + m.tagName + ' through "' + h + '" in ' + name);
    }
  }
  return out;
}`;

async function open(ctx, w) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: w, height: heights[w] || 900 });
  await page.goto(URL, { waitUntil: 'load' });
  for (let i = 0; i < 500; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (done && i > 20) break; }
  await page.waitForTimeout(1500);
  for (let i = 0; i < 80; i++) { const done = await page.evaluate(() => { window.scrollBy(0, -window.innerHeight * 2); return scrollY === 0; }); if (done) break; }
  await page.waitForTimeout(500);
  return page;
}

async function staticChecks(page, w) {
  const geo = await page.evaluate(`(${CHECK})(document.querySelector('main'))`);
  const other = await page.evaluate(() => {
    const out = { rootFont: getComputedStyle(document.documentElement).fontSize, docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    const main = document.querySelector('main');
    out.scrollers = [...main.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1 && !e.closest('pre') && !e.closest('.katex-display') && !e.closest('.neural-equation'); }).map(e => e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 40));
    out.equations = [...main.querySelectorAll('.neural-equation, .katex-display')].filter(e => e.scrollWidth > e.clientWidth + 1).length;
    out.selects = [...main.querySelectorAll('select')].map(s => { const span = document.createElement('span'); const cs = getComputedStyle(s); span.style.font = cs.font; span.style.position = 'absolute'; span.style.whiteSpace = 'pre'; span.textContent = s.options[s.selectedIndex]?.text || ''; document.body.appendChild(span); const need = span.getBoundingClientRect().width; span.remove(); const inner = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 24; let worst = 0, wt = ''; for (const o of s.options) { const sp = document.createElement('span'); sp.style.font = cs.font; sp.style.position = 'absolute'; sp.style.whiteSpace = 'pre'; sp.textContent = o.text; document.body.appendChild(sp); const ww = sp.getBoundingClientRect().width; sp.remove(); if (ww > worst) { worst = ww; wt = o.text; } } return { need: Math.round(need), inner: Math.round(inner), worst: Math.round(worst), wt }; });
    const text = main.innerText;
    out.raw = [...new Set((text.match(/[^\s]*[_^{}\\][^\s]*/g) || []))].slice(0, 30);
    out.bad = [...new Set((text.match(/\b(undefined|NaN|Infinity|null|nonfinite)\b/g) || []))];
    out.words = [...new Set((text.match(/\b(new|original|earlier|unchanged|retained|retains|preserved|preserves|witness|supplied|accepted|fixture|author|packet|owns)\b/gi) || []))];
    out.runons = [...new Set((text.match(/[a-z][0-9]|[0-9][a-z]{2,}|[,;:][0-9A-Za-z−]|[A-Za-z][−+]\.?[0-9]|is−|and\+/g) || []))].slice(0, 40);
    out.exampleNames = (text.match(/[a-z-]+-example-\d+/g) || []);
    // clipped text: words cut by a hidden/clip ancestor or the viewport
    const W = document.documentElement.clientWidth, clipped = [];
    const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (!n.textContent.trim()) continue; const p = n.parentElement; if (!p || p.closest('script,style,.katex-mathml,.sr-only,.visually-hidden,pre')) continue;
      let scroller = false; const clips = [];
      for (let a = p; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll)/.test(c.overflowX)) { scroller = true; break; } if (/(hidden|clip)/.test(c.overflowX)) clips.push(a); }
      if (scroller) continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); if (!b.width) continue; let why = ''; if (b.right > W + .5 || b.left < -.5) why = 'viewport'; else for (const c of clips) { const cr = c.getBoundingClientRect(); if (b.right > cr.right + 1 || b.left < cr.left - 1) { why = 'clip ' + c.tagName; break; } } if (why) clipped.push(m[0].slice(0, 30) + ' ' + why); }
    }
    out.clipped = clipped.slice(0, 20);
    out.svgWidths = [...main.querySelectorAll('figure svg')].map(s => Math.round(s.getBoundingClientRect().width)).filter((v, i, a) => a.indexOf(v) === i);
    out.column = Math.round(main.querySelector('p').getBoundingClientRect().width);
    return out;
  });
  return { geo: [...new Set(geo)], ...other };
}

// Drive every lab: one control at a time over its steps, for every combination of choice groups.
async function labSweep(page) {
  const labs = await page.$$('section.flow-lab');
  const report = {};
  for (let li = 0; li < labs.length; li++) {
    const lab = labs[li];
    const id = await lab.getAttribute('id');
    await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
    const issues = new Set(); let states = 0;
    const check = async tag => { const r = await lab.evaluate((e, src) => (0, eval)(src)(e), CHECK); states++; for (const x of r) issues.add(x + ' @ ' + tag); const t = await lab.evaluate(e => e.innerText); const bad = t.match(/\b(undefined|NaN|Infinity|null|nonfinite)\b/); if (bad) issues.add('text ' + bad[0] + ' @ ' + tag); };
    const groups = await lab.$$eval('.flow-controls [role=group]', gs => gs.map(g => [...g.querySelectorAll('button')].length));
    const combos = groups.reduce((acc, n) => acc.flatMap(c => Array.from({ length: n }, (_, i) => [...c, i])), [[]]).slice(0, 48);
    for (const combo of combos) {
      for (let g = 0; g < combo.length; g++) await lab.evaluate((e, [g, i]) => e.querySelectorAll('.flow-controls [role=group]')[g].querySelectorAll('button')[i].click(), [g, combo[g]]);
      await page.waitForTimeout(30);
      await check('combo ' + combo.join(''));
      const ranges = await lab.$$eval('.flow-controls input[type=range]', rs => rs.map(r => [Number(r.min), Number(r.max), Number(r.step) || 1, Number(r.value)]));
      for (let ri = 0; ri < ranges.length; ri++) {
        const [min, max, step, start] = ranges[ri], n = Math.round((max - min) / step);
        const values = n <= 30 ? Array.from({ length: n + 1 }, (_, i) => min + i * step) : Array.from({ length: 11 }, (_, i) => min + Math.round(i * n / 10) * step);
        for (const v of values) {
          await lab.evaluate((e, [ri, v]) => { const r = e.querySelectorAll('.flow-controls input[type=range]')[ri]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, String(v)); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, [ri, v]);
          await check(`combo ${combo.join('')} range${ri}=${v}`);
        }
        await lab.evaluate((e, [ri, v]) => { const r = e.querySelectorAll('.flow-controls input[type=range]')[ri]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, String(v)); r.dispatchEvent(new Event('input', { bubbles: true })); }, [ri, start]);
      }
    }
    // plain buttons (not in choice groups): press each up to 6 times, checking after each
    const buttons = await lab.$$eval('.flow-controls > button', bs => bs.map(b => b.textContent));
    for (let bi = 0; bi < buttons.length; bi++) {
      if (/^Reset/.test(buttons[bi])) continue;
      for (let t = 0; t < 6; t++) { const ok = await lab.evaluate((e, bi) => { const b = e.querySelectorAll('.flow-controls > button')[bi]; if (b.disabled) return false; b.click(); return true; }, bi); if (!ok) break; await check(`button ${buttons[bi]} x${t + 1}`); }
    }
    report[id] = { states, issues: [...issues].slice(0, 80), count: issues.size };
  }
  return report;
}

// Interference lab: every key x query combination at step 1.
async function interferenceGrid(page) {
  const lab = await page.$('#titans-interference'); await lab.scrollIntoViewIfNeeded();
  const issues = new Set(); const vals = [-2, -1, 0, 1, 2];
  const set = async (ri, v) => lab.evaluate((e, [ri, v]) => { const r = e.querySelectorAll('.flow-controls input[type=range]')[ri]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, String(v)); r.dispatchEvent(new Event('input', { bubbles: true })); }, [ri, v]);
  for (const a of vals) for (const b of vals) { await set(0, a); await set(1, b); for (const c of vals) for (const d of vals) { await set(3, c); await set(4, d); const r = await lab.evaluate((e, src) => (0, eval)(src)(e), CHECK); for (const x of r) issues.add(x + ` @ k=(${a},${b}) q=(${c},${d})`); } }
  return [...issues];
}

// Control distance: operate each control, diff each drawing/readout/table in the same lab, measure the vertical gap.
async function controlGaps(page, w) {
  const out = [];
  const labs = await page.$$('section.flow-lab');
  for (const lab of labs) {
    const id = await lab.getAttribute('id');
    await lab.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
    const controls = await lab.$$eval('.flow-controls input, .flow-controls select, .flow-controls button', cs => cs.length);
    for (let ci = 0; ci < controls; ci++) {
      const res = await lab.evaluate((e, ci) => {
        const things = [...e.querySelectorAll('figure, .flow-readout, .titans-table')];
        const before = things.map(t => t.innerHTML);
        const c = e.querySelectorAll('.flow-controls input, .flow-controls select, .flow-controls button')[ci];
        const name = (c.closest('label')?.innerText || c.getAttribute('aria-label') || c.textContent || c.type).trim().slice(0, 40);
        if (c.disabled) return { name, skip: true };
        if (c.tagName === 'BUTTON') c.click();
        else if (c.tagName === 'SELECT') { const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(c, c.options[(c.selectedIndex + 1) % c.options.length].value); c.dispatchEvent(new Event('change', { bubbles: true })); }
        else { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const v = Number(c.value), max = Number(c.max), min = Number(c.min), st = c.type === 'range' ? Number(c.step) || 1 : 1; set.call(c, String(v + st <= max ? v + st : v - st)); c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }
        return { name, ci, before };
      }, ci);
      if (res.skip) continue;
      await page.waitForTimeout(120);
      const gaps = await lab.evaluate((e, [ci, before]) => {
        const things = [...e.querySelectorAll('figure, .flow-readout, .titans-table')];
        const c = e.querySelectorAll('.flow-controls input, .flow-controls select, .flow-controls button')[ci].getBoundingClientRect();
        return things.map((t, i) => ({ i, changed: before[i] !== undefined && before[i] !== t.innerHTML, gap: (() => { const r = t.getBoundingClientRect(); return Math.round(Math.max(0, r.top - c.bottom, c.top - r.bottom)); })(), tag: t.tagName })).filter(x => x.changed);
      }, [ci, res.before]);
      const worst = gaps.reduce((m, g) => Math.max(m, g.gap), 0);
      out.push({ lab: id, control: res.name, changed: gaps.length, worst, over: worst >= (heights[w] || 900) });
    }
  }
  return out;
}

(async () => {
  fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
  const prefs = path.join(profile, 'Default', 'Preferences');
  if (!fs.existsSync(prefs)) fs.writeFileSync(prefs, JSON.stringify({ webkit: { webprefs: { default_font_size: 32 } } }));
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
  const result = {};
  for (const w of widths) {
    const page = await open(ctx, w);
    if (mode === 'static') { await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true))); result[w] = await staticChecks(page, w); }
    if (mode === 'labs') result[w] = await labSweep(page);
    if (mode === 'grid') result[w] = await interferenceGrid(page);
    if (mode === 'ctrl') result[w] = await controlGaps(page, w);
    if (mode === 'shot') { const figs = await page.$$('figure, section.flow-lab'); let i = 0; for (const f of figs) { await f.scrollIntoViewIfNeeded(); await f.screenshot({ path: path.join(__dirname, 'shots', `${w}-${String(i).padStart(2, '0')}.png`) }).catch(() => {}); i++; } result[w] = i; }
    await page.close();
  }
  const file = path.join(__dirname, `res-${mode}-${widths.join('-')}.json`);
  fs.writeFileSync(file, JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result, null, 1).slice(0, 6000));
  await ctx.close();
})();

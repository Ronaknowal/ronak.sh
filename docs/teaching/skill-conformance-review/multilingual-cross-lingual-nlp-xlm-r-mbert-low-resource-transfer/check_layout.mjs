import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
const here = 'C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/multiling/browser'; fs.mkdirSync(here + '/shots', { recursive: true });
const [only, sweep] = process.argv.slice(2); const url = 'http://localhost:7365/learn/topic/multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer';
const H = { 390: 844, 768: 1024, 1280: 900 };
const audit = scope => { const bad = [], root = document.querySelector(scope); if (!root) return ['no ' + scope];
  for (const svg of root.querySelectorAll('.xlng-canvas svg')) { const id = svg.closest('[data-figure]')?.dataset.figure ?? svg.closest('[id]')?.id, S = svg.getBoundingClientRect(), ts = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(), f = parseFloat(getComputedStyle(t).fontSize); return { s: t.textContent, f, l: r.left, r: r.right, t: r.top + (r.height - f) / 2 + f * .12, b: r.bottom - (r.height - f) / 2 - f * .12 }; });
    for (const t of ts) { if (t.f < 12) bad.push(`${id}: small ${t.s} ${t.f}`); if (t.l < S.left - 1 || t.r > S.right + 1 || t.t < S.top - 1 || t.b > S.bottom + 1) bad.push(`${id}: outside ${t.s} [${[t.l-S.left,S.right-t.r,t.t-S.top,S.bottom-t.b].map(v=>v.toFixed(0))}]`); }
    ts.forEach((a, i) => ts.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) bad.push(`${id}: "${a.s}" on "${b.s}"`); }));
    // lines through labels
    for (const p of svg.querySelectorAll('path')) { const n = p.getTotalLength(), m = p.getScreenCTM(); for (let d = 0; d <= n; d += 2) { const q = p.getPointAtLength(d).matrixTransform(m); const hit = ts.find(t => q.x > t.l + 1 && q.x < t.r - 1 && q.y > t.t + 1.5 && q.y < t.b - 1.5); if (hit) { bad.push(`${id}: line through "${hit.s}"`); break; } } } }
  return [...new Set(bad)]; };
const page0 = () => { const bad = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) bad.push('PAGE OVERFLOW ' + document.documentElement.scrollWidth);
  for (const e of document.querySelectorAll('.lesson-math-display,.neural-equation')) if (e.scrollWidth > e.clientWidth + 1) bad.push('math scrolls ' + e.textContent.slice(0, 40) + ' ' + e.scrollWidth + '>' + e.clientWidth);
  for (const e of document.querySelectorAll('.xlng-lesson *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1 && !e.closest('pre,.neural-equation,.katex,svg,.katex-mathml')) { bad.push('wide ' + e.tagName + '.' + e.className + ' ' + (e.textContent || '').slice(0, 30)); if (bad.length > 12) break; } }
  // words split across lines
  const w = document.createTreeWalker(document.querySelector('.xlng-lesson'), NodeFilter.SHOW_TEXT), R = document.createRange();
  while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.closest('pre,svg,.katex,script,style')) continue; for (const m of n.data.matchAll(/[A-Za-z_.0-9]{4,}/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); const rs = R.getClientRects(); if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 5) bad.push('split ' + m[0]); } }
  return [...new Set(bad)]; };
for (const font of [16, 32]) { const prof = path.join(here, 'edge' + font + (sweep ? 'sweep' + only.replace(/\W/g, '') : 'shots')); fs.mkdirSync(prof + '/Default', { recursive: true });
  if (!fs.existsSync(prof + '/Default/Preferences')) fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
  for (const width of [390, 768, 1280]) { const key = `${width}-${font}`; if (only && only !== 'all' && !only.split(',').includes(key)) continue;
    const ctx = await chromium.launchPersistentContext(prof, { channel: 'msedge', headless: true, viewport: { width, height: H[width] } }); const p = ctx.pages()[0]; const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('.xlng-lesson', { timeout: 20000 });
    for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(500);
    console.log(`== ${key} root ${await p.evaluate(() => getComputedStyle(document.documentElement).fontSize)}`, JSON.stringify([...await p.evaluate(page0), ...await p.evaluate(audit, '.xlng-lesson')], null, 0), errs.length ? errs : '');
    if (!sweep) { const items = p.locator('.xlng-figure, .xlng-table, .flow-lab'); for (let i = 0; i < await items.count(); i++) await items.nth(i).screenshot({ path: `${here}/shots/${key}-${String(i).padStart(2, '0')}.png` }).catch(e => console.log('shot', i, String(e).slice(0, 80))); }
    else { const bad = {}; const note = async (lab, st) => { for (const b of await p.evaluate(audit, lab)) (bad[lab + ' ' + b] ??= []).push(st); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) (bad[lab + ' overflow'] ??= []).push(st);
        const gap = await p.evaluate(l => { const r = document.querySelector(l), cs = [...r.querySelectorAll('.flow-controls button,.flow-controls input,.flow-controls select')].map(e => e.getBoundingClientRect()); return [...r.querySelectorAll('svg,.flow-readout,[class*=readout]')].filter(e => !e.closest('.xlng-key')).map(e => e.getBoundingClientRect()).flatMap(b => cs.map(c => c.top >= b.bottom ? c.top - b.bottom : Math.max(0, b.top - c.bottom))); }, lab); max[lab] = Math.max(max[lab] ?? 0, ...gap); }; const max = {};
      const set = (lab, i, v) => p.evaluate(([l, i, v]) => { const e = document.querySelectorAll(l + ' input[type=range]')[i]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return e.value; }, [lab, i, String(v)]);
      const btn = (lab, name) => p.locator(lab + ' button', { hasText: new RegExp('^' + name) }).first().click();
      let states = 0; const pick = (lab, g, i) => p.locator(lab + ' .flow-choice').nth(g).locator('button').nth(i).click();
      const M = '#xlng-move-lab', P = '#xlng-pairs-lab', A = '#xlng-average-lab';
      const full = key === '390-32' || key === '1280-16';
      for (let r = 0; r < 3; r++) for (let s = 0; s < 2; s++) { await pick(M, 0, r); await pick(M, 1, s); for (const shift of full ? [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4] : [0, 2, 4]) { await set(M, 0, shift); for (let t = 0; t <= 180; t += full ? 15 : 45) { await set(M, 1, t); await note(M, `${r},${s},${shift},${t}`); states++; } } }
      for (let k = 0; k < 4; k++) { await pick(P, 0, k); for (let n = 0; n < 6; n++) { await set(P, 0, n); await note(P, `${k},${n}`); states++; } }
      for (let m = 0; m < 3; m++) { await pick(A, 0, m); for (let v = 50; v <= 90; v += full ? 1 : 5) { await set(A, 0, v); await note(A, `${m},${v}`); states++; } }
      const L = p.locator(A + ' .xlng-langs button'); await set(A, 0, 65); for (let i = 0; i < 14; i++) { await L.nth(i).click(); for (const v of [50, 58, 66, 74, 90]) { await set(A, 0, v); await note(A, `off ${i},${v}`); states++; } } console.log('states', states);
      console.log('sweep', JSON.stringify(Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, v.length + ' e.g. ' + v[0]]))), 'gaps', JSON.stringify(max)); }
    await ctx.close(); } }

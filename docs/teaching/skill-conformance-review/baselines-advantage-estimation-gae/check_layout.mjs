import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const here = process.env.OUT || './layout-check'; fs.mkdirSync(here + '/shots', { recursive: true });
const [only, sweep] = process.argv.slice(2); const url = 'http://localhost:7513/learn/topic/baselines-advantage-estimation-gae';
const H = { 390: 844, 768: 1024, 1280: 900 };
const audit = scope => { const bad = [], root = document.querySelector(scope); if (!root) return ['no ' + scope];
  for (const svg of root.querySelectorAll('.gae-canvas svg')) { const id = svg.closest('[data-figure]')?.dataset.figure ?? svg.closest('[id]')?.id, S = svg.getBoundingClientRect(), ts = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(), f = parseFloat(getComputedStyle(t).fontSize); return { s: t.textContent, f, l: r.left, r: r.right, t: r.top + (r.height - f) / 2 + f * .12, b: r.bottom - (r.height - f) / 2 - f * .12 }; });
    for (const t of ts) { if (t.f < 12) bad.push(`${id}: small ${t.s} ${t.f}`); if (t.l < S.left - 1 || t.r > S.right + 1 || t.t < S.top - 1 || t.b > S.bottom + 1) bad.push(`${id}: outside ${t.s} [${[t.l-S.left,S.right-t.r,t.t-S.top,S.bottom-t.b].map(v=>v.toFixed(0))}]`); }
    ts.forEach((a, i) => ts.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) bad.push(`${id}: "${a.s}" on "${b.s}"`); }));
    // a round handle on or against a label (labs only: the trail prints numbers inside its circles)
    for (const c of svg.querySelectorAll('circle')) { const q = c.getBoundingClientRect(); if (q.width < 7 || !svg.closest('.flow-lab')) continue; for (const t of ts) if (q.left < t.r + .5 && q.right > t.l - .5 && q.top < t.b && q.bottom > t.t) bad.push(`${id}: handle on "${t.s}"`); }
    // lines through labels
    for (const p of svg.querySelectorAll('path')) { const n = p.getTotalLength(), m = p.getScreenCTM(); for (let d = 0; d <= n; d += scope.startsWith('#') ? 6 : 2) { const q = p.getPointAtLength(d).matrixTransform(m); const hit = ts.find(t => q.x > t.l + 1 && q.x < t.r - 1 && q.y > t.t + 1.5 && q.y < t.b - 1.5); if (hit) { bad.push(`${id}: line through "${hit.s}"`); break; } } } }
  return [...new Set(bad)]; };
const page0 = () => { const bad = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) bad.push('PAGE OVERFLOW ' + document.documentElement.scrollWidth);
  for (const e of document.querySelectorAll('.lesson-math-display,.neural-equation')) if (e.scrollWidth > e.clientWidth + 1) bad.push('math scrolls ' + e.textContent.slice(0, 40) + ' ' + e.scrollWidth + '>' + e.clientWidth);
  for (const e of document.querySelectorAll('.gae-lesson *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1 && !e.closest('pre,.neural-equation,.katex,svg,.katex-mathml')) { bad.push('wide ' + e.tagName + '.' + e.className + ' ' + (e.textContent || '').slice(0, 30)); if (bad.length > 12) break; } }
  // words split across lines
  const w = document.createTreeWalker(document.querySelector('.gae-lesson'), NodeFilter.SHOW_TEXT), R = document.createRange();
  while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.closest('pre,svg,.katex,script,style')) continue; for (const m of n.data.matchAll(/[A-Za-z_.0-9]{4,}/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); const rs = R.getClientRects(); if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 5) bad.push('split ' + m[0]); } }
  return [...new Set(bad)]; };
for (const font of [16, 32]) { const prof = path.join(here, 'edge' + font + (sweep ? 'sweep' + only.replace(/\W/g, '') : 'shots')); fs.mkdirSync(prof + '/Default', { recursive: true });
  if (!fs.existsSync(prof + '/Default/Preferences')) fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
  for (const width of [390, 768, 1280]) { const key = `${width}-${font}`; if (only && only !== 'all' && !only.split(',').includes(key)) continue;
    const ctx = await chromium.launchPersistentContext(prof, { channel: 'msedge', headless: true, viewport: { width, height: H[width] } }); const p = ctx.pages()[0]; const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('.gae-lesson', { timeout: 20000 });
    for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(500);
    console.log(`== ${key} root ${await p.evaluate(() => getComputedStyle(document.documentElement).fontSize)}`, JSON.stringify([...await p.evaluate(page0), ...await p.evaluate(audit, '.gae-lesson')], null, 0), errs.length ? errs : '');
    if (!sweep) { const items = p.locator('.gae-figure, .gae-table, .flow-lab'); for (let i = 0; i < await items.count(); i++) await items.nth(i).screenshot({ path: `${here}/shots/${key}-${String(i).padStart(2, '0')}.png` }).catch(e => console.log('shot', i, String(e).slice(0, 80))); }
    else { const bad = {}, max = {}, reads = {}; const note = async (lab, st) => { const r = await p.evaluate(([l, a]) => { const root = document.querySelector(l), found = new Function('return ' + a)()(l);
        const cs = [...root.querySelectorAll('.flow-controls button,.flow-controls input')].map(e => e.getBoundingClientRect());
        const gap = Math.max(...[...root.querySelectorAll('.gae-canvas svg,.flow-readout')].map(e => e.getBoundingClientRect()).flatMap(b => cs.map(c => Math.max(b.bottom, c.bottom) - Math.min(b.top, c.top))));
        return { found, gap, wide: document.documentElement.scrollWidth > innerWidth + 1, read: root.querySelector('.flow-readout').textContent }; }, [lab, audit.toString()]);
        for (const b of r.found) (bad[lab + ' ' + b] ??= []).push(st); if (r.wide) (bad[lab + ' overflow'] ??= []).push(st); max[lab] = Math.max(max[lab] ?? 0, r.gap); (reads[lab] ??= []).push([st, r.read]); };
      const set = (lab, i, v) => p.evaluate(([l, i, v]) => { const e = document.querySelectorAll(l + ' input[type=range]')[i]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, [lab, i, String(v)]);
      const btn = (lab, i) => p.evaluate(([l, i]) => document.querySelectorAll(l + ' .flow-controls button')[i].click(), [lab, i]);
      let states = 0; const which = process.argv[4] ?? 'abc';
      if (which.includes('a')) for (let p = 1; p < 20; p++) { await set('#gae-baseline-lab', 1, p / 20); for (let b = 0; b <= 30; b += 1.25) { await set('#gae-baseline-lab', 0, b); await note('#gae-baseline-lab', `${p},${b}`); states++; } }
      if (which.includes('b')) for (let s = 0; s <= 100; s += 10) { await set('#gae-lambda-lab', 1, s); for (let n = 0; n < 6; n++) { await set('#gae-lambda-lab', 2, n); for (let l = 0; l <= 20; l += key.endsWith('32') && l < 16 ? 4 : 1) { await set('#gae-lambda-lab', 0, l / 20); await note('#gae-lambda-lab', `${s},${n},${l}`); states++; } } }
      if (which.includes('c')) for (const l of [0, .3, .5, .9, 1]) { await set('#gae-boundary-lab', 1, l); for (let c = 0; c < 729; c += 23) { let x = c; for (let t = 0; t < 6; t++) { await set('#gae-boundary-lab', 0, t); await btn('#gae-boundary-lab', x % 3); x = Math.floor(x / 3); } await note('#gae-boundary-lab', `${l},${c}`); states++; } }
      fs.writeFileSync(`${here}/reads-${key}-${which}.json`, JSON.stringify(reads)); console.log('states', states, 'sweep', JSON.stringify(Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, v.length + ' e.g. ' + v[0]]))), 'gaps', JSON.stringify(max)); }
    await ctx.close(); } }

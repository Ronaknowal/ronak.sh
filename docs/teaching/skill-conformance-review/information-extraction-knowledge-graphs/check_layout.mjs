import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
const here = 'C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/iekg/browser'; fs.mkdirSync(here + '/shots', { recursive: true });
const [only, sweep] = process.argv.slice(2); const url = 'http://localhost:7369/learn/topic/information-extraction-knowledge-graphs';
const H = { 390: 844, 768: 1024, 1280: 900 };
const audit = scope => { const bad = [], root = document.querySelector(scope); if (!root) return ['no ' + scope];
  for (const svg of root.querySelectorAll('.ikgr-canvas svg')) { const id = svg.closest('[data-figure]')?.dataset.figure ?? svg.closest('[id]')?.id, S = svg.getBoundingClientRect(), ts = [...svg.querySelectorAll('text')].map(t => { const r = t.getBoundingClientRect(), f = parseFloat(getComputedStyle(t).fontSize); return { s: t.textContent, f, l: r.left, r: r.right, t: r.top + (r.height - f) / 2 + f * .12, b: r.bottom - (r.height - f) / 2 - f * .12 }; });
    for (const t of ts) { if (t.f < 12) bad.push(`${id}: small ${t.s} ${t.f}`); if (t.l < S.left - 1 || t.r > S.right + 1 || t.t < S.top - 1 || t.b > S.bottom + 1) bad.push(`${id}: outside ${t.s} [${[t.l-S.left,S.right-t.r,t.t-S.top,S.bottom-t.b].map(v=>v.toFixed(0))}]`); }
    ts.forEach((a, i) => ts.slice(i + 1).forEach(b => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) bad.push(`${id}: "${a.s}" on "${b.s}"`); }));
    // lines through labels
    for (const p of svg.querySelectorAll('path')) { const n = p.getTotalLength(), m = p.getScreenCTM(); for (let d = 0; d <= n; d += 2) { const q = p.getPointAtLength(d).matrixTransform(m); const hit = ts.find(t => q.x > t.l + 1 && q.x < t.r - 1 && q.y > t.t + 1.5 && q.y < t.b - 1.5); if (hit) { bad.push(`${id}: line through "${hit.s}"`); break; } } } }
  return [...new Set(bad)]; };
const page0 = () => { const bad = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) bad.push('PAGE OVERFLOW ' + document.documentElement.scrollWidth);
  for (const e of document.querySelectorAll('.lesson-math-display,.neural-equation')) if (e.scrollWidth > e.clientWidth + 1) bad.push('math scrolls ' + e.textContent.slice(0, 40) + ' ' + e.scrollWidth + '>' + e.clientWidth);
  for (const e of document.querySelectorAll('.ikgr-lesson *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1 && !e.closest('pre,.neural-equation,.katex,svg,.katex-mathml')) { bad.push('wide ' + e.tagName + '.' + e.className + ' ' + (e.textContent || '').slice(0, 30)); if (bad.length > 12) break; } }
  // words split across lines
  const w = document.createTreeWalker(document.querySelector('.ikgr-lesson'), NodeFilter.SHOW_TEXT), R = document.createRange();
  while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.closest('pre,svg,.katex,script,style')) continue; for (const m of n.data.matchAll(/[A-Za-z_.0-9]{4,}/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); const rs = R.getClientRects(); if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 5) bad.push('split ' + m[0]); } }
  return [...new Set(bad)]; };
for (const font of [16, 32]) { const prof = path.join(here, 'edge' + font + (sweep ? 'sweep' + only.replace(/\W/g, '') : 'shots')); fs.mkdirSync(prof + '/Default', { recursive: true });
  if (!fs.existsSync(prof + '/Default/Preferences')) fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
  for (const width of [390, 768, 1280]) { const key = `${width}-${font}`; if (only && only !== 'all' && !only.split(',').includes(key)) continue;
    const ctx = await chromium.launchPersistentContext(prof, { channel: 'msedge', headless: true, viewport: { width, height: H[width] } }); const p = ctx.pages()[0]; const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForSelector('.ikgr-lesson', { timeout: 20000 });
    for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(500);
    console.log(`== ${key} root ${await p.evaluate(() => getComputedStyle(document.documentElement).fontSize)}`, JSON.stringify([...await p.evaluate(page0), ...await p.evaluate(audit, '.ikgr-lesson')], null, 0), errs.length ? errs : '');
    if (!sweep) { const items = p.locator('.ikgr-figure, .ikgr-table, .flow-lab'); for (let i = 0; i < await items.count(); i++) await (await p.addStyleTag({ content: '.skip-link,header,nav,[class*=compass],[class*=sections-]{visibility:hidden!important}' }), items.nth(i)).screenshot({ path: `${here}/shots/${key}-${String(i).padStart(2, '0')}.png` }).catch(e => console.log('shot', i, String(e).slice(0, 80))); }
    else { const bad = {}, max = {}, C = '#ikgr-clock-lab', K = '#ikgr-link-lab', A = '#ikgr-audit-lab'; let states = 0;
      // Every leaf of the lab: its words, its drawing attributes and its place, relative to the lab.
      const snap = lab => p.evaluate(l => { const r = document.querySelector(l), o = r.getBoundingClientRect().top; return [...r.querySelectorAll('*')].map((e, i) => { const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('');
          const shape = e.closest('svg') && !e.closest('.ikgr-key') ? ['d', 'x', 'y', 'width', 'height', 'fill', 'stroke'].map(a => e.getAttribute(a)).join() : '';
          const b = e.getBoundingClientRect(); return { tag: e.tagName + '.' + (e.getAttribute('class') ?? ''), key: own + '|' + shape + '|' + (e.dataset.changed ?? '') + (e.getAttribute('aria-pressed') ?? ''), t: b.top - o, b: b.bottom - o, h: b.height }; }).filter(e => e.key !== '||' && e.h); }, lab);
      // Do one action; the span from the control to the farthest thing that changed must fit on one screen.
      const act = async (lab, name, target, go) => { const before = await snap(lab), box = await target.evaluate((e, l) => { const o = document.querySelector(l).getBoundingClientRect().top, b = e.getBoundingClientRect(); return [b.top - o, b.bottom - o]; }, lab); await go(); await p.waitForTimeout(5); const after = await snap(lab);
        const count = {}; before.forEach(e => { const k = e.tag + e.key; count[k] = (count[k] ?? 0) + 1; }); const fresh = after.filter(e => { const k = e.tag + e.key; if (count[k]) { count[k]--; return false; } return true; });
        for (const e of fresh) { const span = Math.max(e.b, box[1]) - Math.min(e.t, box[0]); if (span > (max[`${lab} ${name}`]?.[0] ?? 0)) max[`${lab} ${name}`] = [Math.round(span), e.tag + ' ' + e.key.slice(0, 30)]; }
        for (const b of await p.evaluate(audit, lab)) (bad[lab + ' ' + b] ??= []).push(name); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) (bad[lab + ' overflow'] ??= []).push(name); states++; };
      const range = (lab, i, name, v) => { const t = p.locator(lab + ' input[type=range]').nth(i); return act(lab, name, t, () => t.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v))); };
      const press = (lab, text) => { const t = p.locator(lab + ' button', { hasText: new RegExp('^' + text) }).first(); return act(lab, text.replace(/^d\d$/, 'text'), t, () => t.click()); };
      const choose = (lab, name, v) => { const t = p.locator(lab + ' select'); return act(lab, name, t, () => t.selectOption(v)); };
      for (const mode of ['one', 'keep', 'one', 'keep']) { await choose(C, 'store', mode); for (let u = 1; u <= 7; u++) { await range(C, 1, 'texts', u); for (const d of [19510, 19478, 19518, 19700, 19785, 19792, 19802, 19814, 19833, 19834, 20333, 20392]) await range(C, 0, 'day', d); } }
      const pick = p.locator(K + ' select'), person = v => act(K, 'person', pick, () => pick.selectOption(v));
      for (let t = 1; t <= 7; t++) { await press(K, 'All links'); for (let k = t; k <= 7; k++) { await press(K, 'd' + k); for (const v of ['data', 'violin', 'new']) await person(v); } }
      await press(K, 'All links');
      for (const l of ['scattered', 'together', 'whole']) { await choose(A, 'errors', l); for (let m = 1; m <= 5; m++) { await range(A, 0, 'facts per entry', m); await press(A, 'Read another'); await press(A, 'Read another'); } }
      console.log('states', states, 'sweep', JSON.stringify(Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, v.length + ' e.g. ' + v[0]])))); for (const [k, v] of Object.entries(max)) console.log('  ', v[0] > H[width] ? 'TOO FAR' : 'ok', k, ...v); }
    await ctx.close(); } }

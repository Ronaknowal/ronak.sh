// Browser check for the Decorators & Context Managers fixes.
// Usage: PLAYWRIGHT_PACKAGE=<path> node browser-check.cjs <base> <outdir> <profileRoot>
// Opens the lesson in Edge with real 32 px and default fonts, sweeps every figure state,
// lab option and step, and checks drawn arrows against boxes and labels.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot] = process.argv.slice(2);
const route = '/learn/topic/decorators-context-managers';
fs.mkdirSync(out, { recursive: true });

const inspect = () => {
  const problems = [], sizes = [];
  const R = el => el.getBoundingClientRect();
  const inside = (p, r, pad = 1) => p.x > r.left + pad && p.x < r.right - pad && p.y > r.top + pad && p.y < r.bottom - pad;
  const overlap = (a, b, pad = 1) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > pad && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > pad;
  for (const d of document.querySelectorAll('.dcl-lesson .dcd')) {
    const host = d.closest('[data-decorator-figure],[data-decorator-lab]');
    const name = host.dataset.decoratorFigure || host.dataset.decoratorLab;
    const dr = R(d);
    if (d.scrollWidth > d.clientWidth + 1) problems.push(`${name}: drawing scrolls sideways (${d.scrollWidth}/${d.clientWidth})`);
    const boxes = [...d.querySelectorAll('.dcd-box')].filter(b => getComputedStyle(b).visibility !== 'hidden');
    const names = [...d.querySelectorAll('.dcd-name')];
    const labels = [...d.querySelectorAll('.dcd-arrow-label')];
    const texts = [...d.querySelectorAll('.dcd-box__title, .dcd-row__key, .dcd-row__value, .dcd-name, .dcd-arrow-label')].filter(t => t.textContent.trim() && t.getClientRects().length && getComputedStyle(t.closest('.dcd-box') || t).visibility !== 'hidden');
    for (const t of texts) { sizes.push(parseFloat(getComputedStyle(t).fontSize)); const r = R(t); if (r.right > dr.right + 1 || r.left < dr.left - 1) problems.push(`${name}: text outside drawing "${t.textContent}"`); }
    for (let i = 0; i < labels.length; i++) {
      const a = R(labels[i]);
      for (const b of [...boxes, ...names]) if (overlap(a, R(b))) problems.push(`${name}: arrow label "${labels[i].textContent}" overlaps a box or name`);
      for (let j = i + 1; j < labels.length; j++) if (overlap(a, R(labels[j]))) problems.push(`${name}: arrow labels overlap`);
    }
    const nodeBox = id => { const el = d.querySelector(`[data-node="${id}"]`); return el && (el.closest('.dcd-box') || el); };
    for (const g of d.querySelectorAll('.dcd__arrows g')) {
      const line = g.querySelector('.dcd-arrow__line'); const len = line.getTotalLength();
      const svg = line.ownerSVGElement, m = svg.getScreenCTM();
      const own = [nodeBox(g.dataset.from), nodeBox(g.dataset.to)];
      const pts = []; for (let k = 2; k < 48; k++) { const p = line.getPointAtLength(len * k / 50); pts.push({ x: m.a * p.x + m.e, y: m.d * p.y + m.f }); }
      for (const b of [...boxes, ...names]) { if (own.includes(b) || own.some(o => o && o.contains(b))) continue; if (pts.some(p => inside(p, R(b), 2))) problems.push(`${name}: arrow ${g.dataset.from}>${g.dataset.to} crosses ${b.dataset.node || b.textContent.slice(0, 20)}`); }
      for (const l of labels) if (pts.some(p => inside(p, R(l), 1))) problems.push(`${name}: arrow ${g.dataset.from}>${g.dataset.to} through label "${l.textContent}"`);
      for (const p of pts) if (p.x < dr.left - 1 || p.x > dr.right + 1) { problems.push(`${name}: arrow outside drawing`); break; }
    }
  }
  // Every text fragment must stay inside the border of its own box.
  const range = document.createRange();
  for (const host of document.querySelectorAll('.dcl-figure, .dcl-lab')) {
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const p = n.parentElement; if (!p || p.closest('button, select, option, pre')) continue;
      let box = null;
      for (let a = p; a && a !== host.parentElement; a = a.parentElement) { const cs = getComputedStyle(a); if (parseFloat(cs.borderRightWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0) { box = a; break; } }
      if (!box) continue;
      const br = R(box); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width >= 2 && (r.right > br.right - 0.5 || r.left < br.left + 0.5)) problems.push(`text crosses its box: "${n.textContent.trim().slice(0, 24)}"`);
    }
    // No word may be split across lines (the reviewer's word-break scan), and no arrow may cross a text fragment.
    const arrowPts = [...host.querySelectorAll('.dcd__arrows .dcd-arrow__line')].map(line => { const len = line.getTotalLength(), m = line.ownerSVGElement.getScreenCTM(), pts = []; for (let k = 1; k < 60; k++) { const q = line.getPointAtLength(len * k / 60); pts.push({ x: m.a * q.x + m.e, y: m.d * q.y + m.f }); } return pts; });
    const w2 = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let n = w2.nextNode(); n; n = w2.nextNode()) {
      const t = n.textContent; if (!t.trim()) continue;
      const p = n.parentElement; if (!p || p.closest('button, select, option, pre') || getComputedStyle(p).visibility === 'hidden') continue;
      const re = /\S+/g; let m;
      while ((m = re.exec(t))) {
        if (m[0].length < 2) continue;
        const tops = new Set();
        for (let i = m.index; i < m.index + m[0].length; i++) { range.setStart(n, i); range.setEnd(n, i + 1); const r = range.getClientRects()[0]; if (r && r.width) tops.add(Math.round(r.top / 4)); }
        if (tops.size > 1) problems.push(`word broken across lines: "${m[0].slice(0, 30)}"`);
      }
      if (p.closest('.dcd')) { range.selectNodeContents(n); for (const r of range.getClientRects()) for (const pts of arrowPts) if (pts.some(q => q.x > r.left + 1 && q.x < r.right - 1 && q.y > r.top + 1 && q.y < r.bottom - 1)) problems.push(`arrow through text "${t.trim().slice(0, 24)}"`); }
    }
    for (const port of host.querySelectorAll('.dcd-port')) { const br = R(port.closest('.dcd-box')), r = R(port); if (r.right > br.right + 0.5 || r.left < br.left - 0.5) problems.push('port dot outside its box'); }
  }
  const prose = [...document.querySelectorAll('.dcl-lesson > p')].find(p => p.textContent.length > 80);
  const txt = [...document.querySelectorAll('.dcl-figure, .dcl-lab')].map(e => e.innerText + ' ' + [...e.querySelectorAll('[aria-label]')].map(s => s.getAttribute('aria-label')).join(' ')).join(' ');
  for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) problems.push(`literal ${w} in figure/lab text`);
  const ov = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (ov > 0) problems.push(`page overflow ${ov}`);
  for (const t of document.querySelectorAll('.dcl-table')) if (t.scrollWidth > t.clientWidth + 1) problems.push(`table scrolls: ${t.getAttribute('aria-label')}`);
  return { problems, minLabel: sizes.length ? Math.min(...sizes) : null, maxLabel: sizes.length ? Math.max(...sizes) : null, prosePx: prose ? parseFloat(getComputedStyle(prose).fontSize) : null, html: getComputedStyle(document.documentElement).fontSize, labText: txt };
};

const LEAK_PHRASES = ['error_type is KeyError', 'ConfigSection', 'port section', 'rate section', 'int("fast")', 'pair_unsafe', 'pair_safe', 'no second source', 'first closed', 'footer', "'header'", 'skip block', '"blank"'];

(async () => {
  const report = {};
  for (const [mode, size, widths] of [['real32', 32, [[1280, 900], [768, 1024], [390, 844]]], ['default', null, [[1280, 900], [390, 844]]]]) {
    const dir = path.join(profileRoot, mode); fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify(size ? { webkit: { webprefs: { default_font_size: size } } } : {}));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge' });
    for (const [w, h] of widths) {
      const key = `${mode}-${w}`; const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: h });
      const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(base + route, { waitUntil: 'networkidle' }); await page.waitForSelector('[data-decorator-lab]'); await page.waitForTimeout(800);
      const first = await page.evaluate(inspect);
      // Hide the sticky site header and skip link so element screenshots are not covered.
      await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.visibility = 'hidden'; } for (const a of document.querySelectorAll('a')) if (/skip to content/i.test(a.textContent)) a.style.display = 'none'; });
      const r = { html: first.html, prosePx: first.prosePx, minLabel: first.minLabel, maxLabel: first.maxLabel, openProblems: first.problems, states: 0, sweepProblems: [] };
      const labTexts = new Set([first.labText]);
      const hosts = await page.$$('[data-decorator-figure],[data-decorator-lab]');
      for (const host of hosts) {
        const name = await host.evaluate(e => e.dataset.decoratorFigure || e.dataset.decoratorLab);
        if (key === 'default-1280' || (mode === 'real32' && (w === 768 || (w === 390 && ['generator-manager', 'exit-stack', 'order', 'binding'].includes(name))))) await host.screenshot({ path: path.join(out, `${key}-${name}-open.png`) });
        const toggles = await host.$$('button[aria-pressed]');
        const sels = await host.$$('select'); const opts = []; for (const s of sels) opts.push(await s.evaluate(e => [...e.options].map(o => o.value)));
        const combos = opts.reduce((acc, o) => acc.flatMap(a => o.map(v => [...a, v])), [[]]);
        const variants = toggles.length ? toggles.map((t, i) => ({ toggle: i })) : combos.map(c => ({ combo: c }));
        for (const v of variants) {
          if (v.toggle != null) await toggles[v.toggle].click();
          if (v.combo) for (let k = 0; k < sels.length; k++) await sels[k].selectOption(v.combo[k]);
          const replay = await host.$('button:has-text("Replay from the start")'), next = await host.$('button:has-text("Step forward")');
          if (replay && await replay.isEnabled()) await replay.click();
          for (let s = 0; s < 12; s++) {
            await page.waitForTimeout(60);
            const q = await page.evaluate(inspect); r.states++; labTexts.add(q.labText);
            if (q.problems.length) r.sweepProblems.push({ name, v, step: s, problems: [...new Set(q.problems)] });
            if (!next || !(await next.isEnabled())) break;
            await next.click();
          }
        }
      }
      // capture chosen informative states at 768 px with 32 px text
      if (key === 'real32-768') {
        const shot = async (sel, click, file) => { const host = await page.$(sel); for (const c of click) await (await host.$(c)).click(); await page.waitForTimeout(150); await host.screenshot({ path: path.join(out, file) }); };
        await shot('[data-decorator-figure="binding"]', ['button:has-text("During mean")'], `${key}-binding-during.png`);
        await shot('[data-decorator-figure="factory"]', ['button:has-text("Call time")'], `${key}-factory-call.png`);
        await shot('[data-decorator-figure="cache"]', ['button:has-text("Then 40")'], `${key}-cache-evict.png`);
      }
      const body = await page.evaluate(() => { const all = document.querySelector('.dcl-lesson'); const end = all.querySelector('[data-lesson-ending="practice"]'); let t = ''; for (const n of all.children) { if (n === end) break; t += n.innerText + '\n'; } return t; });
      const reachable = [...labTexts].join('\n');
      r.leaks = LEAK_PHRASES.filter(p => body.includes(p) || reachable.includes(p));
      const prose = await page.evaluate(() => [...document.querySelectorAll('.dcl-lesson p, .dcl-lesson td, .dcl-lesson th, .dcl-lesson li, .dcl-lesson figure')].filter(e => !e.closest('pre')).map(e => e.innerText).join('\n'));
      r.rawNotation = ['\\(', '$$', '^{', '_{'].filter(p => prose.includes(p));
      r.errors = errors;
      if (key === 'real32-1280') {
        fs.writeFileSync(path.join(out, 'rendered-text.txt'), await page.evaluate(() => document.querySelector('.dcl-lesson').innerText));
        // Open every practice disclosure and keep the rendered solutions for reading.
        fs.writeFileSync(path.join(out, 'practice-opened.txt'), await page.evaluate(() => { const p = document.querySelector('[data-lesson-ending="practice"]'); p.querySelectorAll('details').forEach(d => { d.open = true; }); return p.innerText; }));
      }
      report[key] = r; await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, { html: v.html, prose: v.prosePx, labels: [v.minLabel, v.maxLabel], open: v.openProblems, states: v.states, sweep: v.sweepProblems.length, sample: v.sweepProblems.slice(0, 6), leaks: v.leaks, raw: v.rawNotation, errors: v.errors.slice(0, 3) }])), null, 1));
})();

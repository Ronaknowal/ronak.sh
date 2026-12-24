// Browser check of the lesson. node page-check.cjs <outDir>; needs PLAYWRIGHT_PACKAGE and the lesson served on port 7318.
// At 390, 768 and 1280 px, with a 16 and a real 32 px default font: labels, overflow, text literals, every state of every lab,
// distance from drawing to controls, and one picture per drawing and lab.
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const out = process.argv[2];
const CHECK = (root) => {
  const out = [];
  const svgs = root.tagName === 'svg' ? [root] : [...root.querySelectorAll('svg')];
  for (const svg of svgs) {
    const sr = svg.getBoundingClientRect(); if (!sr.width) continue;
    if (svg.closest('button')) continue;
    const name = (svg.getAttribute('aria-label') || '').slice(0, 50);
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM() ? Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b) : 1); return { t, r, s: t.textContent.trim(), fs }; }).filter((x) => x.r.width > 0 && getComputedStyle(x.t).visibility !== 'hidden' && getComputedStyle(x.t).opacity !== '0');
    for (const x of texts) {
      if (x.fs < 11.95) out.push(`small ${x.fs.toFixed(1)}px "${x.s.slice(0, 20)}" in ${name}`);
      if (x.r.left < sr.left - 1 || x.r.right > sr.right + 1 || x.r.top < sr.top - 1 || x.r.bottom > sr.bottom + 1) out.push(`outside "${x.s.slice(0, 20)}" in ${name}`);
    }
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 1 && oy > 2) out.push(`overlap "${texts[i].s.slice(0, 15)}"|"${texts[j].s.slice(0, 15)}" in ${name}`);
    }
    const marks = [...svg.querySelectorAll('line,path,polyline,polygon,rect,circle,ellipse')].filter((m) => { const c = getComputedStyle(m); return c.stroke && c.stroke !== 'none' && parseFloat(c.strokeWidth) > 0 && c.visibility !== 'hidden' && c.display !== 'none' && parseFloat(c.strokeOpacity) > 0.05 && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
    for (const m of marks) {
      let len = 0; try { len = m.getTotalLength(); } catch (e) { continue; }
      const ctm = m.getScreenCTM(); if (!ctm || !len) continue;
      const scale = Math.hypot(ctm.a, ctm.b);
      const step = Math.max(0.5 / scale, len / 4000);
      const sw = parseFloat(getComputedStyle(m).strokeWidth) * scale / 2;
      const hit = new Map();
      for (let s = 0; s <= len; s += step) {
        const p = m.getPointAtLength(s); const x = ctm.a * p.x + ctm.c * p.y + ctm.e, y = ctm.b * p.x + ctm.d * p.y + ctm.f;
        for (const tx of texts) {
          const r = tx.r; const iy = r.height * 0.2; // core glyph band: drop 20% top/bottom of em box
          if (x > r.left + 1 - sw && x < r.right - 1 + sw && y > r.top + iy - sw && y < r.bottom - iy + sw) hit.set(tx.s, (hit.get(tx.s) || 0) + 1);
        }
      }
      for (const [s, n] of hit) if (n >= 2) out.push(`stroke ${m.tagName}${m.getAttribute('class') ? '.' + m.getAttribute('class') : ''} through "${s.slice(0, 25)}" (${n}) in ${name}`);
    }
  }
  const text = root.innerText || '';
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return [...new Set(out)];
};

(async () => {
  const report = [];
  for (const font of [16, 32]) {
    const profile = path.join(out, 'profile' + font);
    fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
    const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('http://localhost:7318/learn/topic/contextual-embeddings-elmo-bert-variants', { waitUntil: 'load' });
      for (let i = 0; i < 300; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 10) break; }
      await page.waitForTimeout(800);
      const row = await page.evaluate(src => {
        const f = eval(src), root = document.querySelector('.ctxe-lesson');
        const issues = [...root.querySelectorAll('.ctxe-canvas svg')].flatMap(s => f(s));
        const wide = [...root.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('pre,.neural-equation,svg,.katex'); }).slice(0, 5).map(e => e.className || e.tagName);
        const equations = [...root.querySelectorAll('.neural-equation')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.scrollWidth}/${e.clientWidth} ${e.textContent.slice(0, 30)}`);
        const text = root.innerText;
        const selects = [...root.querySelectorAll('select')].flatMap(s => { const c = document.createElement('canvas').getContext('2d'); const st = getComputedStyle(s); c.font = st.font; return [...s.options].filter(o => c.measureText(o.text).width > s.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight)).map(o => 'select cut: ' + o.text); });
        return { rootFont: getComputedStyle(document.documentElement).fontSize, pageScroll: document.documentElement.scrollWidth - innerWidth, svgs: root.querySelectorAll('.ctxe-canvas svg').length, issues: [...new Set(issues)], wide, equations, selects, raw: text.match(/@@|\\[a-z]+|undefined|NaN|\[object/g) || [], katexErrors: root.querySelectorAll('.katex-error').length, headings: root.querySelectorAll('h2').length, words: text.split(/\s+/).length };
      }, '(' + CHECK.toString() + ')');
      const labs = [];
      for (const id of ['ctxe-sense-lab']) {
        const lab = page.locator('#' + id), bad = new Set(); let states = 0, moved = {};
        const look = async () => { states++; const r = await page.evaluate(([src, id]) => { const f = eval(src), root = document.getElementById(id); return { bad: f(root.querySelector('.ctxe-canvas svg')), literal: /undefined|NaN|Infinity/.test(root.innerText), over: root.scrollWidth > root.clientWidth + 1, draw: root.querySelector('.ctxe-canvas svg').innerHTML }; }, ['(' + CHECK.toString() + ')', id]); r.bad.forEach(b => bad.add(b)); if (r.literal) bad.add('literal'); if (r.over) bad.add('lab overflow'); return r.draw; };
        const base = await look();
        // Free space between each control and the things it changes (sentences, drawing, result line).
        const gap = await page.evaluate(id => { const r = document.getElementById(id), box = s => r.querySelector(s).getBoundingClientRect(), far = (c, targets) => Math.round(Math.max(...targets.map(s => { const b = box(s); return Math.max(b.top - c.bottom, c.top - b.bottom, 0); })));
          const all = ['.ctxe-pair', '.ctxe-canvas', '.flow-readout']; return Object.fromEntries([...r.querySelectorAll('select,.flow-controls button')].map((c, i) => [c.tagName === 'SELECT' ? ['word', 'first', 'second', 'entry'][i] : c.innerText, far(c.getBoundingClientRect(), i < 3 ? all : all.slice(1))])); }, id);
        const sliders = lab.locator('input[type=range]');
        for (let i = 0; i < await sliders.count(); i++) {
          const s = sliders.nth(i), was = await s.inputValue(), { min, max, step } = await s.evaluate(e => ({ min: +e.min, max: +e.max, step: +e.step }));
          for (let v = min; v <= max + 1e-9; v += step) { await s.fill(String(+v.toFixed(2))); const d = await look(); if (d !== base) moved['slider ' + i] = true; }
          await s.fill(was);
        }
        const selects = lab.locator('select');
        for (let i = 0; i < await selects.count(); i++) { const s = selects.nth(i), was = await s.inputValue(); for (const v of await s.evaluate(e => [...e.options].map(o => o.value))) { await s.selectOption(v); const d = await look(); if (d !== base) moved['select ' + i] = true; } await s.selectOption(was); }
        const buttons = lab.locator('.flow-controls button');
        for (let i = 0; i < await buttons.count(); i++) { await buttons.nth(i).click(); const d = await look(); if (d !== base) moved['button ' + i] = true; }
        const area = lab.locator('textarea');
        if (await area.count()) for (const v of ['', 'boat boat boat', '!!! ---', 'word '.repeat(80), 'a'.repeat(60)]) { await area.fill(v); await look(); moved.text = true; }
        // Every word, two pairs, the table and every entry, raw and standardised; set inside the page, as clicking each state is slow.
        const swept = await page.evaluate(async src => {
          const f = eval(src), root = document.getElementById('ctxe-sense-lab'), seen = new Set(), tick = () => new Promise(r => setTimeout(r, 12)); let n = 0;
          const pick = (k, v) => { const s = root.querySelectorAll('select')[k]; if (![...s.options].some(o => o.value === v)) return; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); };
          for (const w of [...root.querySelectorAll('select')[0].options].map(o => o.value)) { pick(0, w); await tick(); for (const [a, b] of [['0', '3'], ['15', '6']]) { pick(1, a); await tick(); pick(2, b); await tick(); const all = [...root.querySelectorAll('.flow-controls button')];
            for (const e of [...root.querySelectorAll('select')[3].options].map(o => o.value)) { pick(3, e); for (const z of all) { z.click(); await tick(); n++; f(root.querySelector('.ctxe-canvas svg')).forEach(x => seen.add(x)); if (/undefined|NaN|Infinity|−0\.000/.test(root.innerText)) seen.add('literal'); if (root.scrollWidth > root.clientWidth + 1) seen.add('lab overflow'); } } } }
          return { n, seen: [...seen] };
        }, '(' + CHECK.toString() + ')'); states += swept.n; swept.seen.forEach(b => bad.add(b));
        labs.push({ id, states, moved: Object.keys(moved), gap, bad: [...bad] });
      }
      report.push({ font, width, ...row, labs, errors: errors.splice(0) });
      await page.reload({ waitUntil: 'load' });
      for (let i = 0; i < 80; i++) { await page.evaluate(() => window.scrollBy(0, innerHeight)); await page.waitForTimeout(20); }
      const shots = page.locator('.ctxe-figure, .flow-lab, .ctxe-table');
      if ((font === 16 && width !== 768) || (font === 32 && width !== 1280)) for (let i = 0; i < await shots.count(); i++) await shots.nth(i).screenshot({ path: path.join(out, `s${font}-${width}-${String(i).padStart(2, '0')}.png`) });
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'page-check.json'), JSON.stringify(report, null, 1));
  for (const r of report) { console.log(r.font, r.width, 'root', r.rootFont, 'scroll', r.pageScroll, 'svgs', r.svgs, 'issues', r.issues, 'wide', r.wide, 'eq', r.equations, r.selects, r.raw, 'katex', r.katexErrors, 'words', r.words, 'errors', r.errors); for (const l of r.labs) console.log('   ', l.id, l.states, l.moved.join('|'), JSON.stringify(l.gap), l.bad); }
})();

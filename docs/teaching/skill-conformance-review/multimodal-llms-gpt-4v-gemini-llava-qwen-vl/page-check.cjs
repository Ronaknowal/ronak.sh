// Browser check of the lesson. node page-check.cjs <outDir> [font-width,...] [nosweep]; needs PLAYWRIGHT_PACKAGE and the lesson served on port 7375.
// Labels, overflow, text literals, program output line breaks, control distances, pictures of every drawing, and the labs:
// all states of the line lab; 24 drawings x 2 networks x 21 limits and all shares of the score lab at 390 px / 32 px, a coarser grid elsewhere.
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


const SWEEP = async (check, coarse) => {
  const channel = new MessageChannel(), wait = () => new Promise(r => { channel.port1.onmessage = r; channel.port2.postMessage(0); }), found = new Map();
  const note = (what, state) => { const row = found.get(what) || { n: 0, first: state }; row.n++; found.set(what, row); };
  const set = (el, v) => { if (el.value === String(v)) return; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const look = (lab, name, state) => { for (const issue of check(lab)) note(`${name}: ${issue.replace(/ in .*/, '')}`, state); if (/NaN|undefined|Infinity/.test(lab.innerText)) note('literal', state); };
  const groups = lab => [...lab.querySelectorAll('.flow-choice')].map(g => [...g.querySelectorAll('button')]);
  let lines = 0, shelves = 0, scores = 0;
  const A = document.getElementById('mllm-line-lab'), [rules, cuts] = groups(A);
  for (const r of rules) for (const c of cuts) { r.click(); c.click(); await wait(); lines++; look(A, 'line', `${r.textContent}, ${c.textContent}`); const im = [...A.querySelectorAll('image')].map(i => i.getAttribute('href')); for (const h of im) if (!(await fetch(h)).ok) note('picture missing', h); }
  const B = document.getElementById('mllm-shelf-lab'), [n, t] = B.querySelectorAll('input[type=range]'), [net] = groups(B);
  for (const b of net) { b.click(); for (let i = 1; i <= 24; i++) for (let q = 0; q <= 100; q += coarse ? 25 : 5) { set(n, i); set(t, q / 100); await wait(); shelves++; look(B, 'shelf', `net ${b.textContent}, drawing ${i}, limit ${q}`); } }
  const C = document.getElementById('mllm-score-lab'), [v, c] = C.querySelectorAll('input[type=range]'), [k] = groups(C);
  for (const b of k) { b.click(); for (let i = 0; i <= 20; i += coarse ? 4 : 1) for (let j = 0; j <= 20 - i; j += coarse ? 4 : 1) { set(c, 0); set(v, i / 20); await wait(); set(c, j / 20); await wait(); scores++; look(C, 'score', `v ${i * 5}, c ${j * 5}, ${b.textContent} options`);
    const m = [...C.querySelector('.mllm-canvas svg').getAttribute('aria-label').matchAll(/: ([\d.]+) percent/g)].map(x => +x[1]), K = +b.textContent, V = i / 20, G = j / 20, g = 1 - V - G;
    [V + G + g / K, G + (1 - G) / K, V + G + g / K ** K].forEach((x, q) => { if (Math.abs(100 * x - m[q]) > 0.051) note('wrong score', `${V} ${G} ${K}`); }); } }
  return { lines, shelves, scores, found: [...found].map(([what, row]) => `${what}: ${row.n} states, first ${row.first}`) };
};

(async () => {
  const report = [], only = process.argv[3];
  for (const font of [16, 32]) {
    if (only && !only.includes(font + '-')) continue;
    const profile = path.join(out, 'profile' + font);
    fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
    const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge' });
    const page = await ctx.newPage(), errors = [];
    setTimeout(async () => { console.log('STOPPED after 290 s, no result'); await ctx.close().catch(() => {}); process.exit(2); }, 290000).unref();
    page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    for (const width of [390, 768, 1280]) {
      if (only && !only.split(',').includes(`${font}-${width}`)) continue;
      await page.setViewportSize({ width, height: 900 });
      await page.goto('http://localhost:7375/learn/topic/multimodal-llms-gpt-4v-gemini-llava-qwen-vl', { waitUntil: 'load' });
      for (let i = 0; i < 300; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 10) break; }
      await page.waitForTimeout(800);
      const row = await page.evaluate(src => {
        const f = eval(src), root = document.querySelector('.mllm-lesson'), text = root.innerText;
        const issues = [...root.querySelectorAll('.mllm-canvas svg')].flatMap(s => f(s));
        const wide = [...root.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('pre,.neural-equation,svg,.katex'); }).slice(0, 5).map(e => e.className || e.tagName);
        const equations = [...root.querySelectorAll('.neural-equation')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.scrollWidth}/${e.clientWidth} ${e.textContent.slice(0, 30)}`);
        const ids = [...root.querySelectorAll('h2')].map(h => h.id || h.querySelector('[id]')?.id || h.closest('[id]')?.id);
        const lists = [...root.querySelectorAll('ol')].map(o => parseFloat(getComputedStyle(o).paddingLeft) / parseFloat(getComputedStyle(o).fontSize));
        return { rootFont: getComputedStyle(document.documentElement).fontSize, pageScroll: document.documentElement.scrollWidth - innerWidth, svgs: root.querySelectorAll('.mllm-canvas svg').length, issues: [...new Set(issues)], wide, equations, ids, lists, raw: text.match(/@@|\\[a-z]+|undefined|NaN|\[object/g) || [], outputs: [...root.querySelectorAll('[data-code-kind=output] pre')].map(e => e.innerText), distances: [...root.querySelectorAll('.flow-lab')].map(l => { const r = [...l.querySelectorAll('.flow-controls input, .flow-controls button')].map(e => e.getBoundingClientRect()), d = l.querySelector('.mllm-canvas').getBoundingClientRect(), o = l.querySelector('.flow-readout').getBoundingClientRect(); return Math.round(Math.max(...r.map(x => Math.max(x.bottom - d.top, o.bottom - x.top)))); }), katexErrors: root.querySelectorAll('.katex-error').length, words: text.split(/\s+/).length };
      }, '(' + CHECK.toString() + ')');
      const shots = page.locator('.mllm-figure, .flow-lab, .mllm-lesson .mllm-table, .mllm-lesson ol');
      if ((font === 16 && width !== 768) || (font === 32 && width === 390)) for (let i = 0; i < await shots.count(); i++) await shots.nth(i).screenshot({ path: path.join(out, `s${font}-${width}-${String(i).padStart(2, '0')}.png`) });
      const sweep = process.argv[4] === 'nosweep' ? null : await page.evaluate(`(${SWEEP.toString()})(${CHECK.toString()}, ${!(font === 32 && width === 390)})`);
      report.push({ font, width, ...row, sweep, errors: errors.splice(0) });
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, `page-check${only ? '-' + only.replace(/,/g, '_') : ''}${(process.argv[4] ?? '').replace(/[=/]/g, '-')}.json`), JSON.stringify(report, null, 1));
  for (const r of report) console.log(JSON.stringify(r));
})();

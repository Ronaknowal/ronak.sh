// Browser check of the lesson. node page-check.cjs <outDir> [font-width,...]; needs PLAYWRIGHT_PACKAGE and the lesson served on port 7342.
// At 390, 768 and 1280 px, with a 16 and a real 32 px default font: labels, overflow, text literals, all eight table questions,
// at 390 px / 32 px all 22,021 states of the cost lab and all 18,496 of the tries lab, elsewhere a coarser grid (printed numbers against a second
// calculation, and the drawing), one picture per drawing.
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
  const near = (a, b, e) => Math.abs(a - b) <= e;
  const part = globalThis.t2iPart ?? [0, 1], cost = document.getElementById('t2i-cost'), [c, d, s] = cost.querySelectorAll('input[type=range]'); let costs = 0;
  for (let i = 2; i <= 20; i++) for (let j = 2; j <= 20; j++) for (let t = 0; t <= 120; t += 2) { if (globalThis.t2iPart) continue; if (coarse && t > 4 && (i % 6 !== 2 || j % 6 !== 2 || t % 20)) continue;
    set(c, i / 20); set(d, j / 20); set(s, t); await wait(); costs++;
    const state = `cheap ${i * 5}%, dear ${j * 5}%, ${t} s`, text = cost.querySelector('.flow-readout').innerText, key = cost.querySelector('.t2i-key').innerText;
    const a = (0.02 + t * 0.005) / (i / 20), b = (0.2 + t * 0.005) / (j / 20), shown = [...key.matchAll(/: \$([\d.]+)/g)].map(m => +m[1]);
    if (!near(shown[0], a, 0.0051) || !near(shown[1], b, 0.0051)) note('wrong cost', state);
    if (Math.abs(a - b) > 0.001 && !text.includes(a < b ? 'The cheap setting gives' : 'The dear setting gives')) note('wrong winner', state);
    const x = i === j ? -1 : (i * 0.2 - j * 0.02) / (j - i) / 0.005, m = text.match(/meet at ([\d,]+) seconds/);
    if (x < -0.001 ? m : !m || !near(+m[1].replace(',', ''), x, 0.51)) note('wrong crossing', state);
    if (/NaN|undefined|Infinity/.test(text + key)) note('literal', state);
    for (const issue of check(cost.querySelector('.t2i-canvas svg'))) note('cost: ' + issue.replace(/ in Cost.*/, ''), state);
  }
  const lab = document.getElementById('t2i-tries'), [pa, ta, pb, tb] = lab.querySelectorAll('input[type=range]'); let tries = 0;
  for (let i = 2; i <= 18; i++) for (let j = 2; j <= 18; j++) for (let m = 1; m <= 8; m++) for (let n = 1; n <= 8; n++) { if (coarse && (i % 8 !== 2 || j % 8 !== 2)) continue; if (i % part[1] !== part[0]) continue;
    set(pa, i / 20); set(ta, m); set(pb, j / 20); set(tb, n); await wait(); tries++;
    const state = `A ${i * 5}% x${m}, B ${j * 5}% x${n}`, text = lab.querySelector('.flow-readout').innerText, a = 1 - (1 - i / 20) ** m, b = 1 - (1 - j / 20) ** n;
    const shown = [...lab.querySelector('.t2i-canvas svg').getAttribute('aria-label').matchAll(/picture (>?[\d.]+)%/g)].map(q => q[1]);
    const fits = (s, v) => (s === '>99.9' ? v > 0.9995 : v <= 0.9995 && near(+s, 100 * v, 0.0501)); if (!fits(shown[0], a) || !fits(shown[1], b)) note('wrong chance', state);
    const more = shown[0] === shown[1] ? 'slightly more likely' : 'more likely', ahead = Math.abs(a - b) < 1e-9 ? 'Both are equally' : `${a > b ? 'A' : 'B'} is ${more}`; if (!text.startsWith(ahead)) note('wrong leader', state);
    if (i !== j && !new RegExp(`${i > j ? 'A' : 'B'} (does make|makes) usable pictures more often`).test(text)) note('wrong better system', state);
    for (const issue of check(lab.querySelector('.t2i-canvas svg'))) note('tries: ' + issue.replace(/ in System.*/, ''), state);
  }
  return { costs, tries, found: [...found].map(([what, row]) => `${what}: ${row.n} states, first ${row.first}`) };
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
      await page.goto('http://localhost:7342/learn/topic/text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney', { waitUntil: 'load' });
      for (let i = 0; i < 300; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (d && i > 10) break; }
      await page.waitForTimeout(800);
      const row = await page.evaluate(src => {
        const f = eval(src), root = document.querySelector('.t2i-lesson'), text = root.innerText;
        const issues = [...root.querySelectorAll('.t2i-canvas svg')].flatMap(s => f(s));
        const wide = [...root.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('pre,.neural-equation,svg,.katex'); }).slice(0, 5).map(e => e.className || e.tagName);
        const equations = [...root.querySelectorAll('.neural-equation')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.scrollWidth}/${e.clientWidth} ${e.textContent.slice(0, 30)}`);
        const ids = [...root.querySelectorAll('h2')].map(h => h.id || h.querySelector('[id]')?.id || h.closest('[id]')?.id);
        const lists = [...root.querySelectorAll('ol')].map(o => parseFloat(getComputedStyle(o).paddingLeft) / parseFloat(getComputedStyle(o).fontSize));
        return { rootFont: getComputedStyle(document.documentElement).fontSize, pageScroll: document.documentElement.scrollWidth - innerWidth, svgs: root.querySelectorAll('.t2i-canvas svg').length, issues: [...new Set(issues)], wide, equations, ids, lists, raw: text.match(/@@|\\[a-z]+|undefined|NaN|\[object/g) || [], katexErrors: root.querySelectorAll('.katex-error').length, words: text.split(/\s+/).length };
      }, '(' + CHECK.toString() + ')');
      const facts = page.locator('#t2i-facts'), questions = [];
      for (let q = 0; q < 8; q++) { await facts.locator('.flow-controls button').nth(q).click(); questions.push(await facts.evaluate(e => ({ rows: e.querySelectorAll('tbody tr, ul > li').length, cards: !!e.querySelector('.t2i-table ul'), over: e.scrollWidth - e.clientWidth, height: Math.round(e.getBoundingClientRect().height) }))); }
      await facts.locator('.flow-controls button').first().click();
      const shots = page.locator('.t2i-figure, .flow-lab, .t2i-lesson > .t2i-table, .t2i-lesson > ol, .flow-lab#t2i-facts');
      if ((font === 16 && width !== 768) || (font === 32 && width === 390)) for (let i = 0; i < await shots.count(); i++) await shots.nth(i).screenshot({ path: path.join(out, `s${font}-${width}-${String(i).padStart(2, '0')}.png`) });
      const share = /^tries=(\d+)\/(\d+)$/.exec(process.argv[4] ?? ''); // tries=0/4: every state of the tries lab with share of A = 0 mod 4 steps, no cost lab
      if (share) await page.evaluate(p => { globalThis.t2iPart = p; }, [+share[1], +share[2]]);
      const sweep = process.argv[4] === 'nosweep' ? null : await page.evaluate(`(${SWEEP.toString()})(${CHECK.toString()}, ${!share && !(font === 32 && width === 390)})`);
      report.push({ font, width, ...row, questions, sweep, errors: errors.splice(0) });
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, `page-check${only ? '-' + only.replace(/,/g, '_') : ''}${(process.argv[4] ?? '').replace(/[=/]/g, '-')}.json`), JSON.stringify(report, null, 1));
  for (const r of report) console.log(JSON.stringify(r));
})();

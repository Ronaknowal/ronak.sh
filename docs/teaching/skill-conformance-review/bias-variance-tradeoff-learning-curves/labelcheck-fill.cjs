// node labelcheck.cjs <width> : stroke-through-label, label overlap, label size and label-outside checks
// on every topic SVG at default, then every lab driven through select options, slider ends, typed extremes and buttons.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]);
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
    // filled shapes over text: any filled rect/circle/path/polygon whose box overlaps a label's core glyph band,
    // unless the shape fully contains the label (a box drawn behind its own text)
    const fills = [...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter((m) => { const c = getComputedStyle(m); return c.fill && c.fill !== 'none' && parseFloat(c.fillOpacity) > 0.05 && c.visibility !== 'hidden' && !m.closest('text,defs,clipPath,marker,mask,pattern'); });
    for (const m of fills) {
      const b = m.getBoundingClientRect(); if (!b.width || !b.height) continue;
      for (const tx of texts) {
        const r = tx.r; const iy = r.height * 0.2; const top = r.top + iy, bot = r.bottom - iy;
        const ox = Math.min(b.right, r.right - 1) - Math.max(b.left, r.left + 1), oy = Math.min(b.bottom, bot) - Math.max(b.top, top);
        const contains = b.left <= r.left && b.right >= r.right && b.top <= top && b.bottom >= bot;
        if (ox > 0.5 && oy > 0.5 && !contains) out.push(`fill ${m.tagName} over "${tx.s.slice(0, 25)}" (${ox.toFixed(1)}x${oy.toFixed(1)}) in ${name}`);
      }
    }
  }
  const text = root.innerText || '';
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return [...new Set(out)];
};
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: 900 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto('http://localhost:7022/learn/topic/bias-variance-tradeoff-learning-curves', { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const res = { width: w, page: [], labs: [], errors };
  const nsvg = await page.$$eval('main svg', (s) => s.length);
  res.page = await page.evaluate((src) => { const f = eval(src); const all = []; let n = 0, nt = 0; document.querySelectorAll('main svg').forEach((s) => { if (s.parentElement.closest('svg')) return; n++; nt += s.querySelectorAll('text').length; all.push(...f(s)); }); return { svgs: n, texts: nt, issues: [...new Set(all)] }; }, '(' + CHECK.toString() + ')');
  console.log(w, 'page svgs', res.page.svgs, 'texts', res.page.texts, 'issues', res.page.issues.length);
  res.page.issues.slice(0, 30).forEach((s) => console.log('   ', s));
  const labs = await page.$$('section.lesson-lab, figure.bv-figure:has(.bv-controls)');
  for (let li = 0; li < labs.length; li++) {
    const root = (await page.$$('section.lesson-lab, figure.bv-figure:has(.bv-controls)'))[li];
    await root.scrollIntoViewIfNeeded().catch(() => {});
    const label = await root.evaluate((r) => (r.querySelector('h2,h3,h4,legend,.flow-lab-title') || r).textContent.slice(0, 40));
    const issues = []; let n = 0;
    const rec = async (what) => { await page.waitForTimeout(200); n++; const iss = await root.evaluate((r, src) => eval(src)(r), '(' + CHECK.toString() + ')'); iss.forEach((s) => issues.push(what + ' -> ' + s)); };
    await rec('default');
    const setVal = async (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    const sels = await root.$$('select');
    for (let k = 0; k < sels.length; k++) { const vals = await sels[k].evaluate((e) => [...e.options].map((o) => o.value)); for (const v of vals) { try { await sels[k].selectOption(v, { timeout: 1500 }); await rec(`select${k}=${v}`); } catch (e) {} } }
    const rngs = await root.$$('input[type=range]');
    for (let k = 0; k < rngs.length; k++) { const [mn, mx, nm] = await rngs[k].evaluate((e) => [e.min || '0', e.max || '100', e.getAttribute('aria-label') || '']); for (const v of [mn, mx]) { await setVal(rngs[k], v); await rec(`${nm.slice(0, 20)}=${v}`); } }
    // combined extremes: all sliders at max, then all at min
    for (const end of ['max', 'min']) { for (const r of await root.$$('input[type=range]')) { const v = await r.evaluate((e, end) => e[end] || (end === 'max' ? '100' : '0'), end); await setVal(r, v); } await rec('all sliders ' + end); }
    const btns = await root.$$('button');
    for (const b of btns) { const t = (await b.textContent()).trim(); if (/^(copy|download)/i.test(t)) continue; for (let q = 0; q < (/(next|step|commit|advance|double)/i.test(t) ? 25 : 1); q++) { try { if (await b.isDisabled() || !(await b.isVisible())) break; await b.click({ timeout: 800 }); if (q % 5 === 4 || q === 0 || /reset/i.test(t)) await rec('btn:' + t.slice(0, 20) + '#' + (q + 1)); } catch (e) { break; } } }
    const nums = await root.$$('input[type=text], input[type=number], input[inputmode]');
    for (let k = 0; k < nums.length; k++) {
      const nm = await nums[k].evaluate((e) => e.getAttribute('aria-label') || '');
      for (const v of ['-1000000', '1000000', '0', '-0.000001', '1e309', 'abc', '', '−', '1.']) { try { await nums[k].fill(v, { timeout: 800 }); await nums[k].press('Enter').catch(() => {}); await rec(`typed ${nm.slice(0, 22)}=${JSON.stringify(v)}`); } catch (e) {} }
      const txt = await root.evaluate((r) => (r.querySelector('[role=alert],[role=status],.manifold-exact-message,.flow-message') || {}).textContent || '');
      if (txt) issues.push(`message after typed ${nm.slice(0, 20)}: ${txt.slice(0, 100)}`);
    }
    const lastText = await root.evaluate((r) => r.innerText.slice(0, 300));
    res.labs.push({ li, label, states: n, issues: [...new Set(issues)], lastText, errors: errors.splice(0) });
    console.log(w, 'lab', li, label.replace(/\s+/g, ' '), 'states', n, 'issues', [...new Set(issues)].filter((s) => !s.includes('message after')).length);
    [...new Set(issues)].slice(0, 12).forEach((s) => console.log('    ', s.slice(0, 200)));
  }
  fs.writeFileSync(path.join(__dirname, `labelcheck-${w}.json`), JSON.stringify(res, null, 1));
  console.log('errors', res.errors.length);
  await ctx.close();
})();

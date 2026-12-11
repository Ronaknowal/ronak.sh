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
  }
  const text = root.innerText || '';
  for (const k of ['undefined', 'NaN', 'Infinity', 'null', '[object']) if (new RegExp('(^|[^A-Za-z])' + k.replace('[', '\\[') + '([^A-Za-z]|$)').test(text)) out.push('literal:' + k);
  return [...new Set(out)];
};
(async () => {
  const prof = process.argv[3] || 'profile32';
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, prof), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: 900 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  await page.goto('http://localhost:7170/learn/topic/retrieval-augmented-generation-rag', { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const setVal = async (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
  const out = { width: w, prof, labs: {}, errors };
  const check = async (root, what, issues, texts) => { await page.waitForTimeout(60); const iss = await root.evaluate((r, src) => eval(src)(r), '(' + CHECK.toString() + ')'); iss.forEach((s) => issues.push(what + ' -> ' + s)); texts.push(await root.evaluate((r) => r.querySelector('.flow-readout').innerText)); };
  {
    const root = await page.$('#chunk-lab'); await root.scrollIntoViewIfNeeded();
    const issues = [], texts = []; let n = 0;
    const sel = await root.$('select'); const qs = await sel.evaluate((e) => [...e.options].map((o) => o.value));
    for (const q of qs) {
      await sel.selectOption(q);
      for (let si = 0; si <= 9; si++) for (let oi = 0; oi <= 3; oi++) {
        const r = await root.$$('input[type=range]'); await setVal(r[0], si); await setVal(r[1], oi); n++;
        await check(root, `q${q} size${si} ov${oi}`, issues, texts);
      }
    }
    out.labs.chunk = { states: n, texts: [...new Set(texts)], issues: [...new Set(issues)], bad: texts.filter((t) => /undefined|NaN|null|Infinity/.test(t)) };
    console.log(w, prof, 'chunk lab states', n, 'issues', out.labs.chunk.issues.length, 'bad readouts', out.labs.chunk.bad.length);
    out.labs.chunk.issues.slice(0, 25).forEach((s) => console.log('   ', s.slice(0, 180)));
  }
  {
    const root = await page.$('#rank-lab'); await root.scrollIntoViewIfNeeded();
    const issues = [], texts = []; let n = 0;
    const count = (await root.$$('.flow-choice button')).length;
    for (let b = 0; b < count; b++) {
      await (await root.$$('.flow-choice button'))[b].click();
      for (let k = 1; k <= 20; k++) { await setVal(await root.$('input[type=range]'), k); n++; await check(root, `m${b} k${k}`, issues, texts); }
    }
    out.labs.rank = { states: n, texts: [...new Set(texts)], issues: [...new Set(issues)], bad: texts.filter((t) => /undefined|NaN|null|Infinity/.test(t)) };
    console.log(w, prof, 'rank lab states', n, 'issues', out.labs.rank.issues.length, 'bad readouts', out.labs.rank.bad.length);
    out.labs.rank.issues.slice(0, 25).forEach((s) => console.log('   ', s.slice(0, 180)));
  }
  fs.writeFileSync(path.join(__dirname, `gridsweep-${w}-${prof}.json`), JSON.stringify(out, null, 1));
  console.log('errors', errors.length, errors.slice(0, 5));
  await ctx.close();
})();

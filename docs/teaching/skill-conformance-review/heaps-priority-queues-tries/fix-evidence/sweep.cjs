// node sweep.cjs [widths] : every figure and every reachable lab state of the heap/trie lesson at 32 px default font.
// Per state: smallest rendered label, SVG text vs every stroke (line/circle/rect) and other text, overflow, literal undefined/null/NaN/Infinity.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const D = __dirname.replace(/\\/g, '/');
const URL = 'http://127.0.0.1:5982/learn/topic/heaps-priority-queues-tries';
const widths = (process.argv[2] || '390,768,1280').split(',').map(Number);

const CHECK = root => {
  const issues = [];
  const rr = root.getBoundingClientRect();
  let min = 1e9, minText = '';
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim(); if (!t) continue;
    const el = n.parentElement; if (el.closest('button, select, option, .heap-trie-hidden, details:not([open]) > :not(summary)')) continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = el.getBoundingClientRect(); if (b.width < 1) continue;
    let px = parseFloat(cs.fontSize);
    if (el instanceof SVGElement) { const m = el.getScreenCTM(); px *= Math.hypot(m.a, m.b); }
    if (px < min) { min = px; minText = t.slice(0, 20); }
    if (/\b(undefined|null|NaN|Infinity)\b/.test(t)) issues.push('literal:' + t.slice(0, 30));
    if (b.right > rr.right + 1 || b.left < rr.left - 1) issues.push('outside-root:' + t.slice(0, 20));
  }
  root.querySelectorAll('*').forEach(el => { if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible' && !(el instanceof SVGElement)) issues.push('scrolls:' + el.className); });
  root.querySelectorAll('svg').forEach(svg => {
    const sb = svg.getBoundingClientRect();
    if (sb.right > rr.right + 1) issues.push('svg-wider-than-root');
    const texts = [...svg.querySelectorAll('text')].map(t => ({ t, b: t.getBoundingClientRect(), s: t.textContent }));
    const ctm = svg.getScreenCTM();
    const pt = (x, y) => ({ x: ctm.a * x + ctm.c * y + ctm.e, y: ctm.b * x + ctm.d * y + ctm.f });
    const scale = Math.hypot(ctm.a, ctm.b);
    const shrink = b => ({ l: b.left + 1, r: b.right - 1, t: b.top + 2, b: b.bottom - 2 });
    for (const a of texts) {
      if (a.b.left < sb.left - 1 || a.b.right > sb.right + 1 || a.b.top < sb.top - 1 || a.b.bottom > sb.bottom + 1) issues.push('text-outside-svg:' + a.s);
      const box = shrink(a.b);
      for (const o of texts) if (o !== a && o.t.parentNode !== a.t.parentNode || (o !== a && o.t.parentNode === a.t.parentNode)) {
        if (o === a) continue;
        const ob = shrink(o.b);
        if (box.l < ob.r && ob.l < box.r && box.t < ob.b && ob.t < box.b) issues.push(`text-text:${a.s}|${o.s}`);
      }
      svg.querySelectorAll('line').forEach(line => {
        const p1 = pt(+line.getAttribute('x1'), +line.getAttribute('y1')), p2 = pt(+line.getAttribute('x2'), +line.getAttribute('y2'));
        if (line.classList.contains('stale-strike')) return; // the strike line deliberately crosses its tuple
        for (let i = 0; i <= 60; i++) { const x = p1.x + (p2.x - p1.x) * i / 60, y = p1.y + (p2.y - p1.y) * i / 60; if (x > box.l && x < box.r && y > box.t && y < box.b) { issues.push(`line-text:${a.s}`); break; } }
      });
      svg.querySelectorAll('circle').forEach(c => {
        const p = pt(+c.getAttribute('cx'), +c.getAttribute('cy')), r = +c.getAttribute('r') * scale;
        const nx = Math.max(box.l, Math.min(p.x, box.r)), ny = Math.max(box.t, Math.min(p.y, box.b));
        const near = Math.hypot(nx - p.x, ny - p.y);
        const far = Math.max(...[[box.l, box.t], [box.r, box.t], [box.l, box.b], [box.r, box.b]].map(([x, y]) => Math.hypot(x - p.x, y - p.y)));
        if (near < r - 0.5 && far > r + 0.5) issues.push(`circle-text:${a.s}`);
      });
      svg.querySelectorAll('rect').forEach(rect => {
        const q = rect.getBoundingClientRect();
        const inside = box.l >= q.left && box.r <= q.right && box.t >= q.top && box.b <= q.bottom;
        const overlap = box.l < q.right && q.left < box.r && box.t < q.bottom && q.top < box.b;
        if (overlap && !inside) issues.push(`rect-text:${a.s}`);
      });
    }
  });
  return { min: Math.round(min * 10) / 10, minText, issues: [...new Set(issues)] };
};

(async () => {
  const ctx = await chromium.launchPersistentContext(D + '/profile32', { channel: 'msedge' });
  const report = { widths: {} };
  for (const w of widths) {
    const page = await ctx.newPage();
    const errors = []; page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
    await page.setViewportSize({ width: w, height: 1000 });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 200; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
    await page.waitForTimeout(500);
    const base = await page.evaluate(() => ({ html: getComputedStyle(document.documentElement).fontSize, prose: getComputedStyle(document.querySelector('.heap-trie-lesson p')).fontSize, column: document.querySelector('.heap-trie-lesson').getBoundingClientRect().width }));
    const out = { base, roots: {}, pageOverflow: [], errors };
    const all = page.locator('.heap-trie-figure, .heap-trie-lab'), roots = Array.from({ length: await all.count() }, (_, i) => all.nth(i));
    const record = async (root, name, state) => {
      const r = await root.evaluate(CHECK);
      const o = out.roots[name] ||= { min: 1e9, minText: '', states: 0, issues: {} };
      o.states++; if (r.min < o.min) { o.min = r.min; o.minText = r.minText + ' @ ' + state; }
      for (const i of r.issues) (o.issues[i] ||= []).length < 3 && o.issues[i].push(state);
      const pw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (pw > 0) out.pageOverflow.push(name + ' ' + state + ' ' + pw);
    };
    const stepAll = async (root, name, label) => {
      const back = root.locator('.heap-trie-steps button', { hasText: 'Back' }), next = root.locator('.heap-trie-steps button', { hasText: 'Next step' });
      while (!(await back.isDisabled())) await back.click();
      await record(root, name, label + ' s0');
      for (let s = 1; s < 60 && !(await next.isDisabled()); s++) { await next.click(); await record(root, name, label + ' s' + s); }
    };
    for (let i = 0; i < roots.length; i++) {
      const root = roots[i];
      const name = (await root.getAttribute('data-lab')) || `figure${i}`;
      await root.scrollIntoViewIfNeeded();
      if (name === 'heap-operations') {
        const op = root.locator('select'), run = root.locator('button[type=submit]');
        await stepAll(root, name, 'push0');
        for (let p = 0; p < 7; p++) { await op.selectOption('pop'); await run.click(); await stepAll(root, name, 'pop' + p); }
        for (const v of ['-99', '99', '-5', '0', '42', '-99', '7']) { await op.selectOption('push'); await root.locator('input').fill(v); await run.click(); await stepAll(root, name, 'push' + v); }
        await op.selectOption('push'); await root.locator('input').fill('1'); await run.click(); await record(root, name, 'push-over-limit');
        await root.locator('input').fill('abc'); await run.click(); await record(root, name, 'bad-key');
        await op.selectOption('build'); await run.click(); await stepAll(root, name, 'build');
      } else if (name === 'top-k-stream') {
        for (const k of ['1', '2', '3', '4', '5', '6']) { await root.locator('select').selectOption(k); await stepAll(root, name, 'k' + k); }
      } else if (name === 'trie-prefix') {
        const sets = ['car, cart, cat, dog', 'abcde, abcdf, bcdea, cdeab, deabc, eabcd', 'ε, a, ab, abc, abcd, abcde', 'do, dog, dot', 'zzzzz, yyyyy, xxxxx, wwwww, vvvvv, uuuuu', ''];
        const queries = { 0: ['ca', 'car', 'cart', '', 'cab', 'dog', 'zebra'], 1: ['abcde', 'abc', '', 'eabcd', 'bcd'], 2: ['', 'abc', 'abcde', 'a'], 3: ['do', 'dog', 'dot', ''], 4: ['zzzzz', 'abc', ''], 5: ['', 'a'] };
        for (let si = 0; si < sets.length; si++) {
          await root.locator('details summary').click().catch(() => {});
          if (!(await root.locator('details').evaluate(d => d.open))) await root.locator('details summary').click();
          await root.locator('details input').fill(sets[si]); await root.locator('details button').click();
          for (const q of queries[si]) for (const op of ['exact', 'prefix', 'insert', 'delete']) {
            await root.locator('form').first().locator('input').fill(q); await root.locator('form').first().locator('select').selectOption(op); await root.locator('form').first().locator('button').click();
            await stepAll(root, name, `set${si} ${op} "${q}"`);
          }
        }
        await root.locator('form').first().locator('input').fill('abcdef'); await root.locator('form').first().locator('button').click(); await record(root, name, 'long-query');
        await root.locator('details input').fill('aaaaaa'); await root.locator('details button').click(); await record(root, name, 'long-word');
        await root.locator('details input').fill('a,b,c,d,e,f,g'); await root.locator('details button').click(); await record(root, name, 'seven-words');
      } else await record(root, name, 'static');
    }
    report.widths[w] = out;
    if (w === 390 || w === 768) {
      fs.mkdirSync(D + '/shots', { recursive: true });
      await page.reload({ waitUntil: 'load' });
      for (let i = 0; i < 200; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
      await page.waitForTimeout(400);
      const al = page.locator('.heap-trie-figure, .heap-trie-lab'), rs = Array.from({ length: await al.count() }, (_, i) => al.nth(i));
      for (let i = 0; i < rs.length; i++) { await rs[i].scrollIntoViewIfNeeded(); await rs[i].screenshot({ path: `${D}/shots/w${w}-${i}.png` }); }
    }
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(D + '/sweep-results.json', JSON.stringify(report, null, 1));
  for (const [w, o] of Object.entries(report.widths)) {
    console.log(w, JSON.stringify(o.base), 'pageOverflow', o.pageOverflow.length, 'errors', o.errors.length);
    for (const [n, r] of Object.entries(o.roots)) console.log('  ', n, 'states', r.states, 'min', r.min, `(${r.minText})`, 'issues', JSON.stringify(r.issues).slice(0, 600));
  }
})();

// Browser check for the threads lesson fixes.
// Usage: PLAYWRIGHT_PACKAGE=<path> node browser-check.cjs <base> <outdir> <profileRoot> [shots]
// Opens the lesson in Edge with a real 32 px default font (and the ordinary default at two widths),
// visits lab states (all 20 unlocked race orders step by step, the locked orders, every condition
// step, deadlock orders under both policies) and checks every drawing: smallest label in CSS px,
// text against text, text against every drawn line and arrowhead, text straddling a box edge, marks
// outside the drawing, page overflow, scrolling tables, select clipping, literal undefined/NaN/null/
// Infinity, raw notation, and checkpoint answers appearing outside their own disclosure.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot, shots] = process.argv.slice(2);
const route = '/learn/topic/threads-concurrency-locks-deadlocks';
fs.mkdirSync(out, { recursive: true });

function inspect(rootSel) {
  const problems = [], sizes = [];
  const R = el => el.getBoundingClientRect();
  const overlap = (a, b, pad = 0.5) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > pad && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > pad;
  const inside = (p, r, pad = 0) => p.x > r.left + pad && p.x < r.right - pad && p.y > r.top + pad && p.y < r.bottom - pad;
  const contains = (o, i, pad = 0.5) => i.left >= o.left - pad && i.right <= o.right + pad && i.top >= o.top - pad && i.bottom <= o.bottom + pad;
  for (const root of document.querySelectorAll(rootSel)) {
    const name = root.dataset.investigation || root.dataset.visual || 'figure';
    const rr = R(root);
    for (const svg of root.querySelectorAll('svg.thd-svg')) {
      const sr = R(svg), scale = sr.width / svg.viewBox.baseVal.width, vis = svg.dataset.visual;
      if (sr.right > rr.right + 1 || sr.right > document.documentElement.clientWidth) problems.push(`${vis}: drawing wider than its column`);
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t, r: R(t) }));
      for (const { t, r } of texts) {
        sizes.push(parseFloat(getComputedStyle(t).fontSize) * scale);
        if (!contains(sr, r, 1)) problems.push(`${vis}: text outside drawing "${t.textContent}"`);
      }
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) if (overlap(texts[i].r, texts[j].r, 1)) problems.push(`${vis}: labels overlap "${texts[i].t.textContent}" / "${texts[j].t.textContent}"`);
      for (const rect of svg.querySelectorAll('rect')) {
        if (rect.classList.contains('is-chip') || rect.closest('pattern')) continue;
        const b = R(rect);
        for (const { t, r } of texts) if (overlap(b, r, 1) && !contains(b, r, 1)) problems.push(`${vis}: "${t.textContent}" crosses a box edge (${rect.getAttribute('class')})`);
      }
      for (const c of svg.querySelectorAll('circle')) {
        const b = R(c);
        for (const { t, r } of texts) if (overlap(b, r, 1) && !contains(b, r, 1)) problems.push(`${vis}: "${t.textContent}" crosses a node edge`);
      }
      const m = svg.getScreenCTM();
      for (const p of svg.querySelectorAll('path, line')) {
        if (p.closest('pattern')) continue;
        const len = p.getTotalLength(), pts = [];
        for (let k = 0; k <= 60; k++) { const q = p.getPointAtLength(len * k / 60); pts.push({ x: m.a * q.x + m.e, y: m.d * q.y + m.f }); }
        for (const { t, r } of texts) if (pts.some(q => inside(q, r, 0.5))) problems.push(`${vis}: a ${p.getAttribute('class')} line runs through "${t.textContent}"`);
        if (pts.some(q => q.x < sr.left - 1 || q.x > sr.right + 1 || q.y < sr.top - 1 || q.y > sr.bottom + 1)) problems.push(`${vis}: a line leaves the drawing`);
      }
      for (const el of svg.querySelectorAll('rect, circle')) if (!el.closest('pattern') && !contains(sr, R(el), 1)) problems.push(`${vis}: shape outside drawing`);
    }
    for (const el of root.querySelectorAll('select, button, label, .thd-readout')) sizes.push(parseFloat(getComputedStyle(el).fontSize));
    for (const el of root.querySelectorAll('select')) if (el.scrollWidth > el.clientWidth + 1) problems.push(`${name}: select clips its text`);
    for (const el of root.querySelectorAll('*')) { const r = R(el); if (r.width && (r.right > rr.right + 1 || r.left < rr.left - 1) && !el.closest('svg')) { problems.push(`${name}: element outside column ${el.tagName}`); break; } }
    const txt = root.innerText + ' ' + [...root.querySelectorAll('[aria-label]')].map(s => s.getAttribute('aria-label')).join(' ');
    for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) problems.push(`${name}: literal ${w}`);
    if (/[\^{}]|\\[a-z]+/.test(txt) || /_/.test(txt.replace(/work_queue|task_done/g, ''))) problems.push(`${name}: raw notation characters`);
  }
  return { problems, minLabel: sizes.length ? Math.min(...sizes) : null };
}

// Answer phrases of the three checkpoints: each may appear only inside its own disclosure.
const ANSWERS = ['sampled schedules', 'stale local value', 'Serializing those two writes', 'must cover the read', 'only worker slot', 'needs that slot', 'held by outer', 'inner needs it'];

(async () => {
  const report = { base, when: new Date().toISOString(), runs: {} };
  const configs = [['real32', 32, [[1280, 900], [768, 1024], [390, 844]]], ['default', null, [[1280, 900], [390, 844]]]];
  const orders = []; (function g(p, a, b) { if (a === 3 && b === 3) return orders.push(p); if (a < 3) g(p + 'A', a + 1, b); if (b < 3) g(p + 'B', a, b + 1); })('', 0, 0);
  for (const [mode, size, widths] of configs) {
    const dir = path.join(profileRoot, mode); fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify(size ? { webkit: { webprefs: { default_font_size: size } } } : {}));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge', headless: true });
    for (const [w, h] of widths) {
      const key = `${mode}-${w}`, page = await ctx.newPage(), errors = [];
      page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.setViewportSize({ width: w, height: h });
      await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-investigation="thread-race"]');
      if (shots) await page.addStyleTag({ content: 'header, .skip-link, a[href="#main-content"] { position: static !important; }' });
      const run = { errors, problems: [], states: 0, opening: {} };
      run.fonts = await page.evaluate(() => { const p = [...document.querySelectorAll('.lesson-pilot p')].find(x => x.textContent.length > 120); const col = p.getBoundingClientRect().width; return { html: getComputedStyle(document.documentElement).fontSize, prose: getComputedStyle(p).fontSize, columnEm: +(col / parseFloat(getComputedStyle(p).fontSize)).toFixed(2) }; });
      await page.evaluate(() => document.querySelectorAll('.lesson-check details').forEach(d => d.open = true));
      const fig = await page.evaluate(inspect, 'figure.thd-figure');
      run.problems.push(...fig.problems); run.figureMinLabel = fig.minLabel;
      await page.evaluate(() => document.querySelectorAll('.lesson-check details').forEach(d => d.open = false));
      run.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (run.overflow > 0) run.problems.push(`page overflow ${run.overflow}`);
      run.tablesScrolling = await page.evaluate(() => [...document.querySelectorAll('.lesson-table-wrap, .lesson-pilot table')].filter(t => t.scrollWidth > t.clientWidth + 1).map(t => `${t.scrollWidth}/${t.clientWidth}`));
      run.codeScrolling = await page.evaluate(() => [...document.querySelectorAll('.lesson-pilot pre')].filter(t => t.scrollWidth > t.clientWidth + 1).length);
      run.labMinLabel = Infinity;
      const check = async (lab, state) => { const r = await page.evaluate(inspect, `[data-investigation="${lab}"]`); run.states++; run.problems.push(...r.problems.map(p => `${lab} ${state}: ${p}`)); run.labMinLabel = Math.min(run.labMinLabel, r.minLabel); };
      for (const lab of ['thread-race', 'thread-condition', 'thread-deadlock']) { run.opening[lab] = await page.locator(`[data-investigation="${lab}"] .thd-readout`).innerText(); await check(lab, 'opening'); }
      const shot = async (lab, name) => { if (shots && size) await page.locator(`[data-investigation="${lab}"]`).screenshot({ path: path.join(out, `${name}-${w}-32px.png`) }); };
      if (w !== 1280 || size) {
        if (w === 390) await shot('thread-race', 'race-lab-opening');
        // Race lab: every unlocked order step by step; then the locked orders.
        let loc = page.locator('[data-investigation="thread-race"]');
        const click = async id => { const b = loc.locator('button').nth(id === 'A' ? 0 : 1); if (!(await b.isDisabled())) await b.click(); };
        for (const [lockedValue, list] of [['false', orders], ['true', ['AAABBB', 'BBBAAA', 'ABABAB', 'BABABA']]]) {
          await loc.locator('select').selectOption(lockedValue);
          for (const o of list) {
            await loc.locator('button', { hasText: 'Start over' }).click();
            for (let k = 0; k < o.length; k++) { await click(o[k]); if (lockedValue === 'true' || k === o.length - 1 || w === 390) await check('thread-race', `${lockedValue}/${o.slice(0, k + 1)}`); }
            if (lockedValue === 'true') { for (let guard = 0; guard < 12; guard++) { const en = loc.locator('button:not([disabled])', { hasText: 'Advance' }); if (!(await en.count())) break; await en.first().click(); } const ft = await loc.locator('.thd-readout').innerText(); if (!/counter is 2/.test(ft)) run.problems.push(`locked race ${o} did not end at 2: ${ft}`); await check('thread-race', `true/${o}+completed`); }
            if (lockedValue === 'true' && o === 'ABABAB') { const txt = await loc.innerText(); if (!/waits for lock/.test(txt) && !/finished/.test(txt)) run.problems.push('locked race: no waiting button seen'); }
            if (w === 390 && lockedValue === 'true' && o === 'BBBAAA') await shot('thread-race', 'race-lab-locked-BBBAAA');
          }
        }
        // Condition lab: every step of every scenario.
        loc = page.locator('[data-investigation="thread-condition"]');
        for (const sc of ['empty', 'item', 'stolen']) {
          await loc.locator('select').selectOption(sc);
          for (let step = 0; ; step++) {
            await check('thread-condition', `${sc}/${step + 1}`);
            if (w === 768 && sc === 'stolen' && step === 3) await shot('thread-condition', 'condition-lab-stolen-step4');
            const next = loc.locator('button', { hasText: 'Next' });
            if (await next.isDisabled()) break;
            await next.click();
          }
        }
        // Deadlock lab: orders under both policies.
        loc = page.locator('[data-investigation="thread-deadlock"]');
        for (const pol of ['false', 'true']) {
          await loc.locator('select').selectOption(pol);
          for (const o of ['ABAB', 'AAABBB', 'BBBAAA', 'BAAB', 'ABBA', 'BABABA']) {
            await loc.locator('button', { hasText: 'Start over' }).click();
            for (let k = 0; k < o.length; k++) {
              const b = loc.locator('button').nth(o[k] === 'A' ? 0 : 1);
              if (!(await b.isDisabled())) await b.click();
              await check('thread-deadlock', `${pol}/${o.slice(0, k + 1)}`);
            }
            if (w === 390 && pol === 'false' && o === 'ABAB') await shot('thread-deadlock', 'deadlock-lab-cycle');
          }
        }
      }
      if (shots && size && w === 390) for (const v of ['thread-process-anatomy', 'thread-lost-update', 'thread-lock-protocol', 'thread-lock-order', 'thread-pipeline']) await page.locator(`svg[data-visual="${v}"]`).first().screenshot({ path: path.join(out, `${v}-${w}-32px.png`) });
      run.answerLeaks = await page.evaluate(answers => {
        const root = document.querySelector('.lesson-pilot').cloneNode(true);
        root.querySelectorAll('.lesson-check details').forEach(d => d.remove());
        const text = root.innerText + ' ' + [...root.querySelectorAll('[aria-label]')].map(s => s.getAttribute('aria-label')).join(' ');
        return answers.filter(a => text.includes(a));
      }, ANSWERS);
      if (run.answerLeaks.length) run.problems.push('checkpoint answers outside their disclosure: ' + run.answerLeaks.join(', '));
      run.problems = [...new Set(run.problems)];
      report.runs[key] = run;
      console.log(key, 'states', run.states, 'problems', run.problems.length, 'errors', errors.length, 'fonts', JSON.stringify(run.fonts), 'min', run.figureMinLabel?.toFixed(1), run.labMinLabel?.toFixed(1), 'tables', JSON.stringify(run.tablesScrolling), 'leaks', run.answerLeaks.length);
      if (run.problems.length) console.log('  ' + run.problems.slice(0, 25).join('\n  '));
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify(report, null, 2));
})();

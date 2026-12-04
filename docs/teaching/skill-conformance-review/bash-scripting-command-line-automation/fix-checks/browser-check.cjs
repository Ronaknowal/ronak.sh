// Browser check for the Bash lesson fixes.
// Usage: PLAYWRIGHT_PACKAGE=<path> node browser-check.cjs <base> <outdir> <profileRoot> [shots]
// Opens the lesson in Edge with a real 32 px default font (and the ordinary default at two widths),
// visits every state of the three labs, and checks every drawing: smallest label in CSS px, text against
// text, text against every drawn line, arrowhead, bracket and cut mark, text straddling a box edge,
// marks outside the drawing, page overflow, scrolling tables, literal undefined/NaN/null/Infinity,
// raw notation characters, and checkpoint answers appearing anywhere outside their own disclosure.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot, shots] = process.argv.slice(2);
const route = '/learn/topic/bash-scripting-command-line-automation';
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
    for (const svg of root.querySelectorAll('svg.bshd-svg')) {
      const sr = R(svg), scale = sr.width / svg.viewBox.baseVal.width, vis = svg.dataset.visual;
      if (sr.right > rr.right + 1 || sr.right > document.documentElement.clientWidth) problems.push(`${vis}: drawing wider than its column`);
      // Glyph boxes: the text element's box is its glyph run (font ascent/descent), slightly taller than ink.
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t, r: R(t) }));
      for (const { t, r } of texts) {
        sizes.push(parseFloat(getComputedStyle(t).fontSize) * scale);
        if (!contains(sr, r, 1)) problems.push(`${vis}: text outside drawing "${t.textContent}"`);
      }
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) if (overlap(texts[i].r, texts[j].r, 1)) problems.push(`${vis}: labels overlap "${texts[i].t.textContent}" / "${texts[j].t.textContent}"`);
      // Text must not straddle a box or socket edge: fully inside or fully outside each rect.
      for (const rect of svg.querySelectorAll('rect')) {
        const b = R(rect);
        for (const { t, r } of texts) if (overlap(b, r, 1) && !contains(b, r, 1)) problems.push(`${vis}: "${t.textContent}" crosses a box edge (${rect.getAttribute('class') || 'socket'})`);
      }
      // Every drawn path (wire lines and heads, brackets, cuts, space marks), sampled, against every label.
      const m = svg.getScreenCTM();
      for (const p of svg.querySelectorAll('path')) {
        if (p.closest('.bshd-nl')) continue; // the strike through an NL cell crosses its label on purpose
        const len = p.getTotalLength(), pts = [];
        for (let k = 0; k <= 60; k++) { const q = p.getPointAtLength(len * k / 60); pts.push({ x: m.a * q.x + m.e, y: m.d * q.y + m.f }); }
        for (const { t, r } of texts) if (pts.some(q => inside(q, r, 0.5))) problems.push(`${vis}: a ${p.getAttribute('class')} line runs through "${t.textContent}"`);
        if (pts.some(q => q.x < sr.left - 1 || q.x > sr.right + 1 || q.y < sr.top - 1 || q.y > sr.bottom + 1)) problems.push(`${vis}: a line leaves the drawing`);
      }
      for (const rect of svg.querySelectorAll('rect')) if (!contains(sr, R(rect), 1)) problems.push(`${vis}: box outside drawing`);
    }
    for (const el of root.querySelectorAll('select, button, label, .bshd-readout')) sizes.push(parseFloat(getComputedStyle(el).fontSize));
    for (const el of root.querySelectorAll('select')) if (el.scrollWidth > el.clientWidth + 1) problems.push(`${name}: select clips its text`);
    for (const el of root.querySelectorAll('*')) { const r = R(el); if (r.width && (r.right > rr.right + 1 || r.left < rr.left - 1) && !el.closest('svg')) { problems.push(`${name}: element outside column ${el.tagName}`); break; } }
    const txt = root.innerText + ' ' + [...root.querySelectorAll('[aria-label]')].map(s => s.getAttribute('aria-label')).join(' ');
    for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) problems.push(`${name}: literal ${w}`);
    if (/[\^{}]|\\[a-z]+/.test(txt) || /_/.test(txt.replace(/show_args/g, ''))) problems.push(`${name}: raw notation characters`);
    if (root.querySelector('button[aria-label*="Copy"], button[aria-label*="Download"], pre')) problems.push(`${name}: code block or copy/download control inside`);
  }
  return { problems, minLabel: sizes.length ? Math.min(...sizes) : null };
}

// Answer phrases of the three replaced checks: each may appear only inside its own checkpoint disclosure.
const ANSWERS = ['-- -n', 'no trailing newline', '< <(', 'process substitution', '-print0', 'samefile', 'is_integer', 'whole count as 2.0', 'not an int'];

(async () => {
  const report = { base, when: new Date().toISOString(), runs: {} };
  const configs = [['real32', 32, [[1280, 900], [768, 1024], [390, 844]]], ['default', null, [[1280, 900], [390, 844]]]];
  for (const [mode, size, widths] of configs) {
    const dir = path.join(profileRoot, mode); fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify(size ? { webkit: { webprefs: { default_font_size: size } } } : {}));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge', headless: true });
    for (const [w, h] of widths) {
      const key = `${mode}-${w}`, page = await ctx.newPage(), errors = [];
      page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.setViewportSize({ width: w, height: h });
      await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-investigation="bash-arguments"]');
      if (shots) await page.addStyleTag({ content: 'header, .skip-link, a[href="#main-content"] { position: static !important; }' });
      const run = { errors, problems: [], states: [], opening: {} };
      run.fonts = await page.evaluate(() => { const p = [...document.querySelectorAll('.lesson-pilot p')].find(x => x.textContent.length > 120); const col = p.getBoundingClientRect().width; return { html: getComputedStyle(document.documentElement).fontSize, prose: getComputedStyle(p).fontSize, columnEm: +(col / parseFloat(getComputedStyle(p).fontSize)).toFixed(2) }; });
      const fig = await page.evaluate(inspect, 'figure.bshd-figure');
      run.problems.push(...fig.problems); run.figureMinLabel = fig.minLabel;
      run.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (run.overflow > 0) run.problems.push(`page overflow ${run.overflow}`);
      run.tablesScrolling = await page.evaluate(() => [...document.querySelectorAll('.lesson-table-wrap')].filter(t => t.scrollWidth > t.clientWidth + 1).map(t => t.getAttribute('aria-label')));
      run.codeScrolling = await page.evaluate(() => [...document.querySelectorAll('.lesson-pilot pre')].filter(t => t.scrollWidth > t.clientWidth + 1).length);
      run.labMinLabel = Infinity;
      const check = async (lab, state) => { const r = await page.evaluate(inspect, `[data-investigation="${lab}"]`); run.states.push(`${lab}:${state}`); run.problems.push(...r.problems.map(p => `${state}: ${p}`)); run.labMinLabel = Math.min(run.labMinLabel, r.minLabel); };
      // Opening states, before any interaction.
      for (const lab of ['bash-arguments', 'bash-status', 'bash-publication']) run.opening[lab] = await page.locator(`[data-investigation="${lab}"] .bshd-readout`).innerText();
      const shot = async (lab, name) => { if (shots && size) await page.locator(`[data-investigation="${lab}"]`).screenshot({ path: path.join(out, `${name}-${w}-32px.png`) }); };
      // Argument lab: 3 values x 2 expansions.
      let loc = page.locator('[data-investigation="bash-arguments"]');
      for (const v of ['spaces', 'wildcard', 'empty']) for (const q of ['true', 'false']) {
        await loc.locator('select').nth(0).selectOption(v); await loc.locator('select').nth(1).selectOption(q);
        await check('bash-arguments', `${v}/${q === 'true' ? 'quoted' : 'unquoted'}`);
        if (w === 390 && v === 'wildcard' && q === 'false') await shot('bash-arguments', 'argument-lab-wildcard-unquoted');
      }
      // Status lab: 2 x 2 x pipefail.
      loc = page.locator('[data-investigation="bash-status"]');
      for (const a of ['0', '4']) for (const b of ['0', '2']) for (const pf of [false, true]) {
        await loc.locator('select').nth(0).selectOption(a); await loc.locator('select').nth(1).selectOption(b); await loc.locator('input[type="checkbox"]').setChecked(pf);
        await check('bash-status', `${a},${b},${pf ? 'pipefail' : 'default'}`);
        if (w === 768 && a === '4' && b === '2' && pf) await shot('bash-status', 'status-lab-both-fail-pipefail');
      }
      // Publication lab: 3 modes x 4 steps (each mode opens on its last step).
      loc = page.locator('[data-investigation="bash-publication"]');
      for (const mode2 of ['failure', 'success', 'direct']) {
        await loc.locator('select').selectOption(mode2);
        const back = loc.locator('button', { hasText: 'Back' });
        while (!(await back.isDisabled())) await back.click();
        for (let step = 0; ; step++) {
          await check('bash-publication', `${mode2}/${step + 1}`);
          if (w === 390 && mode2 === 'success' && step === 3) await shot('bash-publication', 'publication-lab-success-step4');
          if (w === 768 && mode2 === 'direct' && step === 0) await shot('bash-publication', 'publication-lab-direct-step1');
          const next = loc.locator('button', { hasText: 'Next' });
          if (await next.isDisabled()) break;
          await next.click();
        }
      }
      if (shots && size && w === 390) for (const v of ['bash-argv-anatomy', 'bash-descriptors', 'bash-process-scope', 'bash-loop-scope']) await page.locator(`figure[data-visual="${v}"]`).screenshot({ path: path.join(out, `${v}-${w}-32px.png`) });
      // Checkpoint answers: present only inside their own disclosure.
      run.answerLeaks = await page.evaluate(answers => {
        const root = document.querySelector('.lesson-pilot').cloneNode(true);
        root.querySelectorAll('.lesson-check details').forEach(d => d.remove());
        const text = root.innerText;
        return answers.filter(a => text.includes(a));
      }, ANSWERS);
      if (run.answerLeaks.length) run.problems.push('checkpoint answers outside their disclosure: ' + run.answerLeaks.join(', '));
      // Open every disclosure and read the checkpoint and practice prose (code removed).
      run.disclosureText = await page.evaluate(() => {
        document.querySelectorAll('.lesson-pilot details').forEach(d => d.open = true);
        return [...document.querySelectorAll('.lesson-check')].map(c => { const k = c.cloneNode(true); k.querySelectorAll('pre, code').forEach(p => p.remove()); return k.innerText; });
      });
      for (const t of run.disclosureText) if (/[{}^]|\\[a-z]+|\bundefined\b|\bNaN\b/.test(t)) run.problems.push('raw notation in a checkpoint: ' + t.slice(0, 60));
      report.runs[key] = run;
      console.log(key, 'states', run.states.length, 'problems', run.problems.length, 'errors', errors.length, 'fonts', JSON.stringify(run.fonts), 'min', run.figureMinLabel?.toFixed(1), run.labMinLabel?.toFixed(1), 'tables', run.tablesScrolling.length, 'leaks', run.answerLeaks.length);
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify(report, null, 2));
})();

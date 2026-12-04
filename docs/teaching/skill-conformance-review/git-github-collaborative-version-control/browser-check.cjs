// Browser check for the Git lesson fixes.
// Usage: PLAYWRIGHT_PACKAGE=<path> node browser-check.cjs <base> <outdir> <profileRoot> [shots]
// Opens the lesson in Edge with a real 32 px default font (and the ordinary default at two widths),
// steps every lab option to its end, and checks every drawn line against labels, nodes and the drawing edge.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot, shots] = process.argv.slice(2);
const route = '/learn/topic/git-github-collaborative-version-control';
fs.mkdirSync(out, { recursive: true });

function inspect(rootSel) {
  const problems = [], sizes = [];
  const R = el => el.getBoundingClientRect();
  const overlap = (a, b, pad = 1) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > pad && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > pad;
  const inside = (p, r, pad = 1) => p.x > r.left + pad && p.x < r.right - pad && p.y > r.top + pad && p.y < r.bottom - pad;
  const roots = [...document.querySelectorAll(rootSel)];
  for (const root of roots) {
    const name = root.dataset.investigation || root.dataset.visual || 'figure';
    const rr = R(root);
    for (const svg of root.querySelectorAll('svg.gitd-scene')) {
      const sr = R(svg);
      if (sr.right > rr.right + 1) problems.push(`${name}: drawing wider than its column`);
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
      const tb = texts.map(t => ({ t, r: R(t) }));
      for (const { t, r } of tb) {
        const px = parseFloat(getComputedStyle(t).fontSize) * (sr.width / svg.viewBox.baseVal.width);
        sizes.push(px);
        // With a 32 px default font every drawing label must render at 12 px or more, at every width.
        if (px < 11.95 && getComputedStyle(document.documentElement).fontSize === '32px') problems.push(`${name}: label "${t.textContent}" ${px.toFixed(1)} px`);
        if (r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) problems.push(`${name}: text outside drawing "${t.textContent}"`);
      }
      for (let i = 0; i < tb.length; i++) for (let j = i + 1; j < tb.length; j++) if (overlap(tb[i].r, tb[j].r)) problems.push(`${name}: labels overlap "${tb[i].t.textContent}" / "${tb[j].t.textContent}"`);
      const nodes = [...svg.querySelectorAll('[data-node]')].map(n => ({ id: n.dataset.node, r: R(n.querySelector('rect,circle:not(.gitd-commit__ring)') || n) }));
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if (overlap(nodes[i].r, nodes[j].r, 0)) problems.push(`${name}: shapes overlap ${nodes[i].id} / ${nodes[j].id}`);
      for (const { t, r } of tb) { const own = t.closest('[data-node]'); for (const n of nodes) if ((!own || own.dataset.node !== n.id) && overlap(r, n.r)) problems.push(`${name}: label "${t.textContent}" overlaps shape ${n.id}`); }
      const m = svg.getScreenCTM();
      for (const g of svg.querySelectorAll('.gitd-edge')) {
        const line = g.querySelector('.gitd-edge__line'), len = line.getTotalLength();
        const pts = []; for (let k = 1; k < 40; k++) { const p = line.getPointAtLength(len * k / 40); pts.push({ x: m.a * p.x + m.e, y: m.d * p.y + m.f }); }
        const own = [g.dataset.from, g.dataset.to];
        for (const n of nodes) if (!own.includes(n.id) && pts.some(p => inside(p, n.r, 2))) problems.push(`${name}: line ${own.join('>')} crosses ${n.id}`);
        for (const { t, r } of tb) if (!own.includes(t.closest('[data-node]')?.dataset.node) && pts.some(p => inside(p, r, 0.5))) problems.push(`${name}: line ${own.join('>')} through "${t.textContent}"`);
        for (const p of pts) if (p.x < sr.left - 1 || p.x > sr.right + 1 || p.y < sr.top - 1 || p.y > sr.bottom + 1) { problems.push(`${name}: line outside drawing`); break; }
      }
    }
    for (const el of root.querySelectorAll('.gitd-areas, .gitd-layers, .gitd-area, .gitd-layer__cell, .gitd-op__label')) if (el.scrollWidth > el.clientWidth + 1) problems.push(`${name}: ${el.className} overflows (${el.scrollWidth}/${el.clientWidth})`);
    for (const el of root.querySelectorAll('.gitd-areas *, .gitd-layers *')) { const r = R(el); if (r.width && (r.right > rr.right + 1 || r.left < rr.left - 1)) { problems.push(`${name}: element outside column ${el.className}`); break; } }
    for (const el of root.querySelectorAll('.gitd-area__name, .gitd-version, .gitd-op__label, .gitd-status__cell, .gitd-layer__cell, .gitd-file, select, button')) sizes.push(parseFloat(getComputedStyle(el).fontSize));
    const txt = root.innerText + ' ' + [...root.querySelectorAll('[aria-label]')].map(s => s.getAttribute('aria-label')).join(' ');
    for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(txt)) problems.push(`${name}: literal ${w}`);
    if (/[_^{}]|\\[a-z]+/.test(txt.replace(/explain-units|known-good|known-bad|--[a-z-]+|HEAD~1|[a-z]+\.[a-z]+/g, ''))) problems.push(`${name}: raw notation characters`);
    if (root.querySelector('.code-block, [class*="CodeBlock"], button[aria-label*="Copy"], button[aria-label*="Download"]')) problems.push(`${name}: copy/download control inside`);
  }
  return { problems, minLabel: sizes.length ? Math.min(...sizes) : null };
}

const LEAKS = ['config.yaml', 'notes.md', 'plot.py', 'rm --cached', 'metrics.csv', 'would be overwritten by merge', 'rate: 2'];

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
      await page.waitForSelector('[data-investigation="git-staging"]');
      // Keep the sticky site header and skip link out of element screenshots.
      if (shots) await page.addStyleTag({ content: 'header, .skip-link, a[href="#main-content"] { position: static !important; }' });
      const run = { errors, problems: [], states: 0 };
      run.fonts = await page.evaluate(() => { const p = [...document.querySelectorAll('.lesson-pilot p')].find(x => x.textContent.length > 120); return { html: getComputedStyle(document.documentElement).fontSize, prose: p && getComputedStyle(p).fontSize }; });
      const fig = await page.evaluate(inspect, 'figure.gitd[data-visual]:not(.gitd-lab figure)');
      run.problems.push(...fig.problems); run.figureMinLabel = fig.minLabel;
      run.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (run.overflow > 0) run.problems.push(`page overflow ${run.overflow}`);
      run.tablesScrolling = await page.evaluate(() => [...document.querySelectorAll('.lesson-table-wrap')].filter(t => t.scrollWidth > t.clientWidth + 1).map(t => t.getAttribute('aria-label')));
      run.labMinLabel = Infinity;
      for (const lab of ['git-staging', 'git-branches', 'git-conflict', 'git-remotes']) {
        const sel = `[data-investigation="${lab}"]`, loc = page.locator(sel);
        const options = await loc.locator('select option').evaluateAll(os => os.map(o => o.value));
        for (const option of options) {
          await loc.locator('select').selectOption(option);
          for (let step = 0; ; step++) {
            const r = await page.evaluate(inspect, sel); run.states++;
            run.problems.push(...r.problems.map(p => `${option}/${step}: ${p}`)); run.labMinLabel = Math.min(run.labMinLabel, r.minLabel);
            if (shots && size && (w === 390 || w === 768)) {
              const want = { 'git-staging': [3], 'git-branches': [6], 'git-conflict': [1], 'git-remotes': [4] }[lab];
              if (want.includes(step) && option === options[options.length - 1]) await loc.screenshot({ path: path.join(out, `${lab}-${option}-step${step + 1}-${w}-32px.png`) });
            }
            const next = loc.locator('button', { hasText: 'Next step' });
            if (await next.isDisabled()) break;
            await next.click();
          }
          await loc.locator('button', { hasText: 'Reset' }).click();
        }
      }
      if (shots && size && w === 768) for (const v of ['git-commit-objects', 'git-three-areas', 'git-undo-layers', 'git-revert-reset', 'git-bisect', 'git-fork-pr']) await page.locator(`figure[data-visual="${v}"]`).screenshot({ path: path.join(out, `${v}-${w}-32px.png`) });
      if (shots && size && w === 390) for (const v of ['git-commit-objects', 'git-three-areas', 'git-undo-layers']) await page.locator(`figure[data-visual="${v}"]`).screenshot({ path: path.join(out, `${v}-${w}-32px.png`) });
      // Practice settings must not appear outside the practice ending.
      run.leaks = await page.evaluate(leaks => { const body = [...document.querySelectorAll('.lesson-pilot > *')].filter(e => !e.matches('[data-lesson-ending]')).map(e => e.innerText).join('\n'); return leaks.filter(l => body.includes(l)); }, LEAKS);
      if (run.leaks.length) run.problems.push('practice phrases in body: ' + run.leaks.join(', '));
      run.practiceOpened = await page.evaluate(() => { const d = [...document.querySelectorAll('[data-lesson-ending="practice"] details')]; d.forEach(x => x.open = true); return d.length; });
      // Prose of the practice (shell code removed): no braces or TeX commands.
      run.practiceText = await page.evaluate(() => { const c = document.querySelector('[data-lesson-ending="practice"]').cloneNode(true); c.querySelectorAll('pre').forEach(p => p.remove()); return c.innerText; });
      if (/[{}]|\\[a-z]+/.test(run.practiceText)) run.problems.push('raw braces or TeX in practice');
      report.runs[key] = run;
      console.log(key, 'states', run.states, 'problems', run.problems.length, 'errors', errors.length, 'fonts', JSON.stringify(run.fonts), 'min', run.figureMinLabel?.toFixed(1), run.labMinLabel?.toFixed(1), 'tables', run.tablesScrolling.length);
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify(report, null, 2));
})();

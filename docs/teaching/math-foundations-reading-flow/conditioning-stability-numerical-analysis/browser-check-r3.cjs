// Browser check for Conditioning, Stability & Numerical Analysis, revision 3.
// Usage: PLAYWRIGHT_PACKAGE=... node browser-check-r3.cjs <base-url> <screenshot-dir>
// At 1280 / 390 / 768@200%: every figure and lab is present and visible; no console or page
// errors; no page-level horizontal overflow; no overlapping or clipped SVG text and no drawn mark
// outside its SVG, checked in every reachable lab state (all control combinations); every lab
// control changes its readout and reset restores the default; rendered text has no raw markup
// (_ ^ { }) or process wording; no practice answer appears before section 10. JSON to stdout.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, shots, only] = process.argv.slice(2);
const route = '/learn/topic/conditioning-stability-numerical-analysis';
const figures = ['CS01', 'CS02', 'CS03', 'CS04', 'CS05a', 'CS05', 'CS06', 'CS07', 'CS08', 'CS09', 'CS01b', 'CS10', 'CS10b', 'CS11', 'CS12', 'CS13', 'CS14a', 'CS14', 'CS15', 'CS15b', 'CS16'];
const labs = ['CS02', 'CS05', 'CS08', 'CS10b', 'CS11', 'CS15'];
const allLayouts = [{ name: 'desktop', w: 1280, h: 900, zoom: 1 }, { name: 'phone', w: 390, h: 844, zoom: 1 }, { name: 'tablet200', w: 768, h: 1024, zoom: 2 }];
const layouts = allLayouts.filter(l => !only || l.name === only);
// Distinctive practice answers and inputs that must not appear before section 10.
const practiceOnly = ['65/128', '[1e16, 5.0', '91/2430', '91/4860', '3/80', '63/18', '51.71875', '0.18078', '5/48', '8192.25', '51200', '102400', '2⁻¹⁴ and 2⁻²⁵', '17/8', '19/8', '36028797018963968', '2.5×10⁻⁹', '2863311531'];
const processWords = ['fixture', 'checked runtime', 'the browser compares', 'this transparent example', 'owner', 'supplied author'];

// Geometry problems inside one lab or figure: text overlapping text, text or marks outside the svg.
function geometry(rootSelector) {
  const out = [];
  document.querySelectorAll(`${rootSelector} svg.cs-svg`).forEach(svg => {
    const box = svg.getBoundingClientRect();
    const fig = svg.closest('[data-mechanism]')?.getAttribute('data-mechanism') || svg.closest('section')?.id || '?';
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('title'));
    const rects = texts.map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() }));
    const outside = r => r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - 2 || r.bottom > box.bottom + 2;
    rects.forEach(({ t, r }) => { if (outside(r)) out.push(`${fig}: clipped text "${t}"`); });
    for (let i = 0; i < rects.length; i += 1) for (let j = i + 1; j < rects.length; j += 1) {
      const a = rects[i].r; const b = rects[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) out.push(`${fig}: overlap "${rects[i].t}" / "${rects[j].t}"`);
    }
    svg.querySelectorAll('line, circle, rect, path, polyline, polygon').forEach(mark => {
      if (mark.closest('defs') || mark.closest('[clip-path]')) return;
      const r = mark.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (outside(r)) out.push(`${fig}: ${mark.tagName} outside the drawing`);
    });
  });
  return out;
}

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const report = { route, layouts: [] };
  for (const layout of layouts) {
    const page = await browser.newPage({ viewport: { width: layout.w, height: layout.h } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text()}`); });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (layout.zoom !== 1) await page.addStyleTag({ content: `html{font-size:${layout.zoom * 100}%}` });
    const result = { layout: layout.name, missing: [], geometry: [], labs: {}, errors };
    for (const id of figures) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      try {
        await loc.scrollIntoViewIfNeeded({ timeout: 15000 });
        await loc.waitFor({ state: 'visible', timeout: 15000 });
        await page.waitForTimeout(120);
        await loc.screenshot({ path: `${shots}/${layout.name}-${id}.png` });
      } catch { result.missing.push(id); }
    }
    const staticProblems = new Set(await page.evaluate(geometry, '.conditioning-lesson'));
    // Labs: sweep every control combination; record geometry problems in each state.
    for (const id of labs) {
      const lab = page.locator(`section.flow-lab#${id}`);
      await lab.scrollIntoViewIfNeeded();
      const readout = lab.locator('.flow-readout');
      const before = await readout.innerText();
      const groups = [];
      const choices = lab.locator('.flow-choice');
      for (let i = 0; i < await choices.count(); i += 1) groups.push({ kind: 'choice', index: i, n: await choices.nth(i).locator('button').count() });
      const sliders = lab.locator('input[type=range]');
      for (let i = 0; i < await sliders.count(); i += 1) {
        const s = sliders.nth(i);
        const [min, max, step] = await Promise.all(['min', 'max', 'step'].map(a => s.getAttribute(a)));
        groups.push({ kind: 'slider', index: i, n: Math.round((Number(max) - Number(min)) / Number(step || 1)) + 1 });
      }
      const set = async (g, k) => {
        if (g.kind === 'choice') await choices.nth(g.index).locator('button').nth(k).click();
        else { const s = sliders.nth(g.index); await s.focus(); await page.keyboard.press('Home'); for (let j = 0; j < k; j += 1) await page.keyboard.press('ArrowRight'); }
      };
      const states = new Set([before]);
      const problems = new Set();
      let count = 0;
      const walk = async (d) => {
        if (d === groups.length) {
          count += 1;
          states.add(await readout.innerText());
          (await page.evaluate(geometry, `section.flow-lab#${id}`)).forEach(p => problems.add(p));
          return;
        }
        for (let k = 0; k < groups[d].n; k += 1) { await set(groups[d], k); await walk(d + 1); }
      };
      await walk(0);
      if (id === 'CS08') {
        await choices.nth(0).locator('button', { hasText: /^0$/ }).click();
        await lab.screenshot({ path: `${shots}/${layout.name}-CS08-singular.png` });
      }
      await lab.screenshot({ path: `${shots}/${layout.name}-${id}-swept.png` }).catch(() => {});
      const reset = lab.locator('button.flow-reset');
      let resetRestores = null;
      if (await reset.count() && await reset.isEnabled()) { await reset.click(); resetRestores = (await readout.innerText()) === before; }
      result.labs[id] = { statesVisited: count, distinctReadouts: states.size, resetRestores, problems: [...problems] };
      staticProblems.forEach(p => { if (p.startsWith(`${id}:`)) staticProblems.delete(p); });
    }
    result.geometry = [...staticProblems];
    const text = await page.locator('.conditioning-lesson').innerText();
    const body = text.slice(0, text.indexOf('10. Practise with changed data'));
    // Raw markup: underscore or caret attached to a symbol, or braces, in learner prose. Code
    // blocks and typeset KaTeX (whose hat accent is a ^ glyph and whose hidden annotation
    // holds the TeX source) are excluded.
    const prose = await page.evaluate(() => {
      const root = document.querySelector('.conditioning-lesson').cloneNode(true);
      root.querySelectorAll('pre, code, .katex').forEach(n => n.remove());
      // textContent runs block elements together; separate them so joined-word checks are real.
      root.querySelectorAll('p, li, figcaption, h2, h3, td, th, summary, button, label, div, section, figure').forEach(n => n.append(' '));
      return root.textContent;
    });
    result.rawMarkup = (prose.match(/[A-Za-zα-ωΑ-Ω0-9)]_[A-Za-z{(0-9]|\^|[{}]/g) || []).slice(0, 10);
    result.joinedWords = (prose.match(/[a-z][A-Z][a-z]{3,}/g) || []).filter(w => !['yTorch'].includes(w)).slice(0, 10);
    result.processWords = processWords.filter(w => body.toLowerCase().includes(w));
    const escape = p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result.practiceLeaks = practiceOnly.filter(p => new RegExp(`(?<![0-9/.])${escape(p)}(?![0-9/])`).test(body));
    result.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    result.newTextRendered = text.includes('Their dot products and large sums') && text.includes('36028797018963971');
    report.layouts.push(result);
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 1));
})();

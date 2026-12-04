// Browser check for the OS processes lesson corrections. For every drawing and lab state it measures
// SVG label size against the column, text overlaps, lines and arrows through labels, labels crossing a
// box border, marks outside the drawing, elements outside a figure or lab, page overflow, literal
// undefined/NaN/null/Infinity, raw notation in prose and drawings, and practice phrases in the body or
// any reachable lab state. It sweeps all three labs: every schedule step of both time slices with and
// without I/O; every process x page x byte x access in the translation lab (256 states); every step of
// both sharing contracts.
// Usage: node browser-check.cjs <base> <outdir> <profileRoot>   (PLAYWRIGHT_PACKAGE must point at playwright)
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, out, profileRoot] = process.argv.slice(2);
const route = '/learn/topic/os-processes-virtual-memory-isolation';
fs.mkdirSync(out, { recursive: true });
const practicePhrases = ['159', '128', '178', 'offset 18', 'frame 9', 'frame 8', '1 × 32', '5 × 32', '32-byte', 'process C'];

const inspect = ({ phrases, only }) => {
  const res = { problems: [], sizes: {}, minPx: Infinity };
  const hosts = [...document.querySelectorAll('.os-lesson [data-os-figure], .os-lesson [data-investigation]')].filter(h => !only || (h.dataset.osFigure || h.dataset.investigation) === only);
  for (const host of hosts) {
    const name = host.dataset.osFigure || host.dataset.investigation;
    for (const svg of host.querySelectorAll('svg.os-svg')) {
      const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), scale = r.width / vb.width;
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
      const boxes = texts.map(t => { const b = t.getBBox(); return { t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height }; });
      // Glyph box without the font's internal leading: roughly the cap-to-descender band.
      const tight = b => ({ ...b, y: b.y + b.h * 0.18, h: b.h * 0.72 });
      for (const b of boxes) if (b.x < vb.x - 0.5 || b.y < vb.y - 0.5 || b.x + b.w > vb.x + vb.width + 0.5 || b.y + b.h > vb.y + vb.height + 0.5) res.problems.push(`${name}: text outside the drawing "${b.t}"`);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = tight(boxes[i]), c = tight(boxes[j]);
        const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
        if (ox > 0.5 && oy > 0.5) res.problems.push(`${name}: text overlap "${a.t}" / "${c.t}"`);
      }
      // A label must sit wholly inside or wholly outside every drawn box (rects in <defs> are pattern tiles).
      const rects = [...svg.querySelectorAll('rect')].filter(q => !q.closest('defs') && !q.classList.contains('os-focus') && !q.classList.contains('os-band-col')).map(q => ({ x: +q.getAttribute('x'), y: +q.getAttribute('y'), w: +q.getAttribute('width'), h: +q.getAttribute('height'), c: q.getAttribute('class') || '' }));
      for (const b0 of boxes) {
        const b = tight(b0);
        for (const q of rects) {
          const ox = Math.min(b.x + b.w, q.x + q.w) - Math.max(b.x, q.x), oy = Math.min(b.y + b.h, q.y + q.h) - Math.max(b.y, q.y);
          if (ox <= 0 || oy <= 0) continue;
          const inside = b.x >= q.x + 1.5 && b.x + b.w <= q.x + q.w - 1.5 && b.y >= q.y + 1 && b.y + b.h <= q.y + q.h - 1;
          if (!inside) { res.problems.push(`${name}: "${b.t}" crosses the border of a box (${q.c} at ${q.x},${q.y})`); break; }
        }
      }
      // The offset band's dashed outline must not cross a label either: only its vertical edges are checked.
      for (const q of svg.querySelectorAll('rect.os-band-col')) {
        const x = +q.getAttribute('x'), y = +q.getAttribute('y'), w = +q.getAttribute('width'), h = +q.getAttribute('height');
        for (const b0 of boxes) { const b = tight(b0); for (const ex of [x, x + w]) if (ex > b.x + 0.5 && ex < b.x + b.w - 0.5 && b.y + b.h > y && b.y < y + h) res.problems.push(`${name}: offset band edge through "${b.t}"`); }
      }
      for (const p of svg.querySelectorAll('path.os-ln, path.os-select, path.os-stop-mark')) {
        const len = p.getTotalLength();
        for (const b0 of boxes) {
          const b = tight(b0);
          for (let k = 0; k <= 80; k++) { const pt = p.getPointAtLength(len * k / 80); if (pt.x > b.x + 0.5 && pt.x < b.x + b.w - 0.5 && pt.y > b.y + 0.5 && pt.y < b.y + b.h - 0.5) { res.problems.push(`${name}: line through text "${b.t}"`); break; } }
        }
        for (let k = 0; k <= 20; k++) { const pt = p.getPointAtLength(len * k / 20); if (pt.x < vb.x - 1 || pt.y < vb.y - 1 || pt.x > vb.x + vb.width + 1 || pt.y > vb.y + vb.height + 1) { res.problems.push(`${name}: line outside the drawing`); break; } }
      }
      const sizes = texts.map(t => parseFloat(getComputedStyle(t).fontSize) * scale);
      const lo = Math.min(...sizes), hi = Math.max(...sizes);
      res.sizes[name] = [+lo.toFixed(1), +hi.toFixed(1)];
      res.minPx = Math.min(res.minPx, lo);
      if (lo < 12) res.problems.push(`${name}: label ${lo.toFixed(1)} px is below 12 px`);
      const words = texts.map(t => t.textContent).join(' ');
      if (/[_^{}]|\\[a-z]/.test(words)) res.problems.push(`${name}: raw notation in drawing text`);
    }
    const r = host.getBoundingClientRect();
    for (const c of host.querySelectorAll('*')) { const q = c.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) { res.problems.push(`element outside ${name}: ${c.tagName}`); break; } }
    if (host.scrollWidth > host.clientWidth + 1) res.problems.push(`${name} scrolls sideways`);
    const text = host.innerText + ' ' + [...host.querySelectorAll('svg')].map(s => s.textContent + ' ' + (s.getAttribute('aria-label') || '')).join(' ');
    for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(text)) res.problems.push(`${name}: literal ${w}`);
    for (const phrase of phrases) if (text.includes(phrase)) res.problems.push(`${name}: practice phrase "${phrase}"`);
  }
  if (!only) {
    res.html = getComputedStyle(document.documentElement).fontSize;
    const p = document.querySelector('.os-lesson p');
    res.prosePx = p ? getComputedStyle(p).fontSize : null;
    res.column = document.querySelector('.os-lesson').getBoundingClientRect().width;
    res.overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    // Body outside the checkpoints and the practice ending.
    const practice = document.querySelector('[data-lesson-ending="practice"]');
    const body = [...document.querySelectorAll('.os-lesson *')].filter(e => !practice.contains(e) && !e.closest('.lesson-check') && !e.closest('pre') && e.children.length === 0 && e.textContent.trim()).map(e => e.textContent).join(' ');
    for (const phrase of phrases) if (body.includes(phrase)) res.problems.push(`practice phrase in body: "${phrase}"`);
    const prose = [...document.querySelectorAll('.os-lesson p, .os-lesson li, .os-lesson figcaption, .os-lesson td, .os-lesson th')].filter(e => !e.closest('pre')).map(e => { const c = e.cloneNode(true); c.querySelectorAll('code').forEach(k => k.remove()); return c.textContent; }).join(' ');
    if (/[_^{}]|\\(frac|times|cdot)/.test(prose)) res.problems.push('raw notation in prose');
    for (const w of ['undefined', 'NaN', 'null', 'Infinity']) if (new RegExp(`\\b${w}\\b`).test(prose)) res.problems.push(`literal ${w} in prose`);
    res.labs = [...document.querySelectorAll('.os-lesson [data-investigation]')].map(l => ({ id: l.dataset.investigation, lead: (l.previousElementSibling?.innerText || '').slice(0, 80) }));
  }
  return res;
};

(async () => {
  const report = {};
  for (const [mode, size, widths] of [['real32', 32, [[1280, 900], [768, 1024], [390, 844]]], ['default', null, [[1280, 900], [390, 844]]]]) {
    const dir = path.join(profileRoot, mode); fs.mkdirSync(path.join(dir, 'Default'), { recursive: true });
    if (size) fs.writeFileSync(path.join(dir, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: size } } }));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge' });
    for (const [w, h] of widths) {
      const key = `${mode}-${w}`; const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: h });
      const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(base + route, { waitUntil: 'networkidle' }); await page.waitForSelector('[data-investigation="os-sharing"]'); await page.waitForTimeout(600);
      await page.addStyleTag({ content: 'header, .site-skip, .skip-link { visibility: hidden !important; }' });
      const r = await page.evaluate(inspect, { phrases: practicePhrases, only: null });
      const entry = { html: r.html, prosePx: r.prosePx, column: r.column, overflow: r.overflow, sizes: r.sizes, minLabelPx: +r.minPx.toFixed(1), labs: r.labs, problems: [...r.problems], sweeps: {} };
      const lab = id => page.locator(`[data-investigation="${id}"]`);
      const check = async (id, state) => { const x = await page.evaluate(inspect, { phrases: practicePhrases, only: id }); entry.sweeps[id] = (entry.sweeps[id] || 0) + 1; entry.minLabelPx = Math.min(entry.minLabelPx, +x.minPx.toFixed(1)); for (const p of x.problems) entry.problems.push(`[${state}] ${p}`); };
      // Scheduler: both time slices x both A instructions x every step.
      const sched = lab('os-scheduler');
      for (const q of ['1', '2']) for (const io of ['true', 'false']) {
        await sched.locator('select').nth(0).selectOption(q); await sched.locator('select').nth(1).selectOption(io);
        await sched.getByRole('button', { name: 'Start' }).click();
        for (let s = 0; s < 7; s++) { await check('os-scheduler', `q${q} io${io} step${s}`); if (s < 6) await sched.getByRole('button', { name: 'Next' }).click(); }
      }
      // Translation: process x page x byte x access, clicking the drawn cells.
      const tr = lab('os-translation');
      for (const proc of ['A', 'B']) for (const access of ['Read', 'Write 99']) {
        await tr.getByRole('button', { name: proc, exact: true }).click(); await tr.getByRole('button', { name: access, exact: true }).click();
        for (let pg = 0; pg < 4; pg++) for (let off = 0; off < 16; off++) {
          await page.evaluate(([pg, off]) => {
            const l = document.querySelector('[data-investigation="os-translation"]');
            const fire = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            fire(l.querySelectorAll('[role="radiogroup"]')[0].querySelectorAll('[role="radio"]')[pg]);
            fire(l.querySelectorAll('[role="radiogroup"]')[1].querySelectorAll('[role="radio"]')[off]);
          }, [pg, off]);
          await check('os-translation', `${proc} ${access} virtual ${pg * 16 + off}`);
        }
      }
      // Keyboard: arrow keys move the selected byte.
      await tr.getByRole('button', { name: 'A', exact: true }).click(); await tr.getByRole('button', { name: 'Read', exact: true }).click();
      await page.evaluate(() => { const l = document.querySelector('[data-investigation="os-translation"]'); const g = l.querySelectorAll('[role="radiogroup"]'); g[0].querySelectorAll('[role="radio"]')[1].dispatchEvent(new MouseEvent('click', { bubbles: true })); g[1].querySelectorAll('[role="radio"]')[6].dispatchEvent(new MouseEvent('click', { bubbles: true })); });
      await tr.locator('[role="radiogroup"]').nth(1).locator('[role="radio"][aria-checked="true"]').focus(); await page.keyboard.press('ArrowRight');
      entry.keyboard = await tr.locator('.os-readout').innerText();
      await page.keyboard.press('ArrowLeft');
      entry.translationDefault = await tr.locator('.os-readout').innerText();
      // Sharing: both contracts x every step.
      const sh = lab('os-sharing');
      for (const c of ['Private (copy on write)', 'Shared']) {
        await sh.getByRole('button', { name: c }).click(); await sh.getByRole('button', { name: 'Start' }).click();
        for (let s = 0; s < 4; s++) { await check('os-sharing', `${c} step${s}`); if (s < 3) await sh.getByRole('button', { name: 'Next' }).click(); }
      }
      await sh.getByRole('button', { name: 'Private (copy on write)' }).click();
      entry.errors = errors; entry.problems = [...new Set(entry.problems)];
      report[key] = entry;
      console.log(key, 'html', r.html, 'column', r.column, 'minLabel', entry.minLabelPx, 'overflow', r.overflow, 'problems', entry.problems.length, 'errors', errors.length);
      if (mode === 'real32' && w !== 1280) {
        await sched.getByRole('button', { name: 'Start' }).click(); for (let s = 0; s < 3; s++) await sched.getByRole('button', { name: 'Next' }).click();
        for (const id of ['anatomy', 'fork-exec-wait', 'states', 'address-space', 'page-tables', 'offset', 'isolation']) await page.locator(`[data-os-figure="${id}"]`).screenshot({ path: path.join(out, `real32-${w}-${id}.png`) });
        await tr.getByRole('button', { name: 'B', exact: true }).click();
        for (const id of ['os-scheduler', 'os-translation', 'os-sharing']) await lab(id).screenshot({ path: path.join(out, `real32-${w}-${id}.png`) });
      }
      await page.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, 'browser-check-results.json'), JSON.stringify({ ranAt: new Date().toISOString(), base, route, report }, null, 2) + '\n');
})();

// Browser check for Conditioning, Stability & Numerical Analysis, skill-conformance corrections (r4).
// Usage: PLAYWRIGHT_PACKAGE=... node browser-check-r4.cjs <base-url> <screenshot-dir> [desktop|phone|tablet200]
// At 1280 / 390 / 768@200%: every figure and lab is present and visible; no console or page
// errors; no page-level horizontal overflow; no table or drawing that scrolls sideways; no
// overlapping or clipped SVG text, no drawn mark outside its SVG and no line or polyline stroke
// through a label, in every reachable lab state (every slider value times every choice); every
// control changes its readout and reset restores it; the drawings that must use the reading
// width do; rendered text has no raw markup, no undefined/null/NaN/Infinity and no process
// wording; no practice answer or setup appears before section 10. JSON to stdout.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, shots, only] = process.argv.slice(2);
const route = '/learn/topic/conditioning-stability-numerical-analysis';
const figures = ['CS01', 'CS02', 'CS03', 'CS04', 'CS05a', 'CS05', 'CS05b', 'CS06', 'CS07', 'CS08', 'CS09', 'CS01b', 'CS10', 'CS10b', 'CS11', 'CS12', 'CS13', 'CS13a', 'CS14a', 'CS14', 'CS15', 'CS15c', 'CS15b', 'CS16'];
const labs = ['CS02', 'CS05', 'CS08', 'CS10b', 'CS11', 'CS15'];
// Drawings that the conformance review found too small: each must span most of the column.
const fullWidth = ['CS01', 'CS01b', 'CS13', 'CS02', 'CS03', 'CS04', 'CS05a', 'CS05', 'CS05b', 'CS06', 'CS07', 'CS08', 'CS09', 'CS10', 'CS10b', 'CS11', 'CS12', 'CS13a', 'CS14', 'CS14a', 'CS15', 'CS15c', 'CS15b', 'CS16'];
const allLayouts = [{ name: 'desktop', w: 1280, h: 900, zoom: 1 }, { name: 'phone', w: 390, h: 844, zoom: 1 }, { name: 'tablet200', w: 768, h: 1024, zoom: 2 }];
const layouts = allLayouts.filter(l => !only || l.name === only);
// Distinctive practice answers and inputs that must not appear before section 10.
const practiceOnly = ['65/128', '[1e16, 5.0', '91/2430', '91/4860', '3/80', '63/18', '51.71875', '0.18078', '5/48', '8192.25', '51200', '102400', '2⁻¹⁴ and 2⁻²⁵', '6.5×10⁻⁴', '2.2×10⁻¹¹', '29/32', '31/32', '[1/2, 1)', '7/8 (1.110', '36028797018963968', '2.5×10⁻⁹', '2863311531', '1 + 2h²', '1/18'];
const processWords = ['fixture', 'checked runtime', 'the browser compares', 'this transparent example', 'owner', 'supplied author'];

// Geometry problems inside one lab or figure, in SVG user units.
function geometry(rootSelector) {
  const out = [];
  const segmentHitsBox = (x1, y1, x2, y2, b) => {
    // Liang–Barsky clip of the segment against the box.
    let t0 = 0; let t1 = 1;
    const dx = x2 - x1; const dy = y2 - y1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - b.left, b.right - x1, y1 - b.top, b.bottom - y1];
    for (let i = 0; i < 4; i += 1) {
      if (p[i] === 0) { if (q[i] < 0) return false; } else {
        const t = q[i] / p[i];
        if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
    }
    return t0 <= t1;
  };
  document.querySelectorAll(`${rootSelector} svg.cs-svg`).forEach(svg => {
    const vb = svg.viewBox.baseVal;
    const fig = svg.closest('[data-mechanism]')?.getAttribute('data-mechanism') || '?';
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('title'));
    const boxes = texts.map(t => { const b = t.getBBox(); return { t: t.textContent.trim(), b: { left: b.x, right: b.x + b.width, top: b.y, bottom: b.y + b.height } }; });
    const outside = b => b.left < vb.x - 1 || b.right > vb.x + vb.width + 1 || b.top < vb.y - 1 || b.bottom > vb.y + vb.height + 1;
    boxes.forEach(({ t, b }) => { if (outside(b)) out.push(`${fig}: clipped text "${t}"`); });
    for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i].b; const c = boxes[j].b;
      const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left);
      const oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
      if (ox > 2 && oy > 2) out.push(`${fig}: overlap "${boxes[i].t}" / "${boxes[j].t}"`);
    }
    svg.querySelectorAll('line, circle, rect, path, polyline, polygon').forEach(mark => {
      if (mark.closest('defs') || mark.closest('clipPath') || mark.closest('[clip-path]')) return;
      const b = mark.getBBox();
      if (b.width === 0 && b.height === 0) return;
      if (outside({ left: b.x, right: b.x + b.width, top: b.y, bottom: b.y + b.height })) out.push(`${fig}: ${mark.tagName}.${mark.getAttribute('class')} outside the drawing`);
    });
    // Strokes through labels: lines and polylines (axes and leaders included), tested against
    // each label box shrunk by 2 units.
    const segments = [];
    svg.querySelectorAll('line').forEach(l => { if (!l.closest('defs')) segments.push([l, +l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')]); });
    svg.querySelectorAll('polyline').forEach(pl => {
      const pts = pl.getAttribute('points').trim().split(/\s+/).map(p => p.split(',').map(Number));
      for (let i = 1; i < pts.length; i += 1) segments.push([pl, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]);
    });
    boxes.forEach(({ t, b }) => {
      const s = { left: b.left + 2, right: b.right - 2, top: b.top + 2, bottom: b.bottom - 2 };
      if (s.left >= s.right || s.top >= s.bottom) return;
      const hit = segments.find(([, x1, y1, x2, y2]) => segmentHitsBox(x1, y1, x2, y2, s));
      if (hit) out.push(`${fig}: ${hit[0].tagName}.${hit[0].getAttribute('class')} crosses "${t}"`);
    });
  });
  return out;
}

function badWords(text) {
  return (text.match(/\b(undefined|null|NaN|Infinity)\b/g) || []);
}

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const report = { route, layouts: [] };
  try {
    for (const layout of layouts) {
      const page = await browser.newPage({ viewport: { width: layout.w, height: layout.h } });
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text()}`); });
      await page.goto(base + route, { waitUntil: 'networkidle' });
      if (layout.zoom !== 1) await page.addStyleTag({ content: `html{font-size:${layout.zoom * 100}%}` });
      await page.waitForTimeout(400);
      const result = { layout: layout.name, missing: [], geometry: [], widths: {}, scrollers: [], labs: {}, errors };
      for (const id of figures) {
        const loc = page.locator(`[data-mechanism="${id}"]`).first();
        try {
          await loc.scrollIntoViewIfNeeded({ timeout: 15000 });
          await loc.waitFor({ state: 'visible', timeout: 15000 });
          await page.waitForTimeout(150);
          await loc.screenshot({ path: `${shots}/${layout.name}-${id}.png` });
        } catch { result.missing.push(id); }
      }
      result.widths = await page.evaluate(ids => {
        const column = document.querySelector('.conditioning-lesson').getBoundingClientRect().width;
        const out = { column: Math.round(column) };
        ids.forEach(id => {
          const svgs = [...document.querySelectorAll(`[data-mechanism="${id}"] svg.cs-svg`)];
          out[id] = svgs.length ? Math.round(Math.max(...svgs.map(s => s.getBoundingClientRect().width)) / column * 100) : null;
        });
        return out;
      }, fullWidth);
      // Smallest rendered label size (px) in each drawing: font size times the SVG's scale.
      result.labelPx = await page.evaluate(() => {
        const out = {};
        document.querySelectorAll('.conditioning-lesson [data-mechanism]').forEach(fig => {
          let min = Infinity;
          fig.querySelectorAll('svg.cs-svg text').forEach(t => {
            const svg = t.ownerSVGElement;
            const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
            min = Math.min(min, parseFloat(getComputedStyle(t).fontSize) * scale);
          });
          if (min < Infinity) out[fig.getAttribute('data-mechanism')] = Math.round(min * 10) / 10;
        });
        return out;
      });
      result.narrowDrawings = fullWidth.filter(id => result.widths[id] !== null && result.widths[id] < 90);
      result.scrollers = await page.evaluate(() => [...document.querySelectorAll('.conditioning-lesson .cs-table-wrap, .conditioning-lesson .cs-table-scroll, .conditioning-lesson .cs-fluid-holder')]
        .filter(el => el.scrollWidth > el.clientWidth + 1)
        .map(el => `${el.closest('[data-mechanism]')?.getAttribute('data-mechanism') || el.closest('section.flow-lab')?.id || '?'}: ${el.className} ${el.scrollWidth}>${el.clientWidth}`));
      const staticProblems = new Set(await page.evaluate(geometry, '.conditioning-lesson'));
      for (const id of labs) {
        const lab = page.locator(`section.flow-lab#${id}`);
        await lab.scrollIntoViewIfNeeded();
        const readout = lab.locator('.flow-readout');
        const before = await readout.innerText();
        const groups = [];
        const choices = lab.locator('.flow-choice');
        for (let i = 0; i < await choices.count(); i += 1) groups.push({ kind: 'choice', index: i, values: [...Array(await choices.nth(i).locator('button').count()).keys()] });
        const sliders = lab.locator('input[type=range]');
        for (let i = 0; i < await sliders.count(); i += 1) {
          const s = sliders.nth(i);
          const [min, max, step] = (await Promise.all(['min', 'max', 'step'].map(a => s.getAttribute(a)))).map(Number);
          const values = [];
          for (let v = min; v <= max + 1e-9; v += step || 1) values.push(v);
          groups.push({ kind: 'slider', index: i, values });
        }
        const set = async (g, v) => {
          if (g.kind === 'choice') await choices.nth(g.index).locator('button').nth(v).click();
          else await sliders.nth(g.index).evaluate((el, value) => {
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
            setter.call(el, String(value));
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }, v);
        };
        // A lab whose choice buttons are presets of its slider (CS02) is swept over the slider.
        const sweep = id === 'CS02' ? groups.filter(g => g.kind === 'slider') : groups;
        const states = new Set([before]);
        const problems = new Set();
        const bad = new Set();
        let count = 0;
        const walk = async d => {
          if (d === sweep.length) {
            count += 1;
            const text = await readout.innerText();
            states.add(text);
            badWords(text).forEach(b => bad.add(b));
            (await page.evaluate(geometry, `section.flow-lab#${id}`)).forEach(p => problems.add(p));
            return;
          }
          for (const v of sweep[d].values) { await set(sweep[d], v); await walk(d + 1); }
        };
        await walk(0);
        if (id === 'CS02') for (const k of groups.find(g => g.kind === 'choice').values) {
          await set(groups.find(g => g.kind === 'choice'), k);
          states.add(await readout.innerText());
          await lab.screenshot({ path: `${shots}/${layout.name}-CS02-preset${k}.png` });
        }
        if (id === 'CS08') {
          await choices.nth(0).locator('button', { hasText: /^0$/ }).click();
          await lab.screenshot({ path: `${shots}/${layout.name}-CS08-singular.png` });
        }
        await lab.screenshot({ path: `${shots}/${layout.name}-${id}-swept.png` }).catch(() => {});
        const reset = lab.locator('button.flow-reset');
        let resetRestores = null;
        if (await reset.count() && await reset.isEnabled()) { await reset.click(); resetRestores = (await readout.innerText()) === before; }
        result.labs[id] = { statesVisited: count, distinctReadouts: states.size, resetRestores, badWords: [...bad], problems: [...problems] };
        staticProblems.forEach(p => { if (p.startsWith(`${id}:`)) staticProblems.delete(p); });
      }
      result.geometry = [...staticProblems];
      const text = await page.locator('.conditioning-lesson').innerText();
      const body = text.slice(0, text.indexOf('10. Practise with changed data'));
      const prose = await page.evaluate(() => {
        const root = document.querySelector('.conditioning-lesson').cloneNode(true);
        root.querySelectorAll('pre, code, .katex').forEach(n => n.remove());
        root.querySelectorAll('p, li, figcaption, caption, h2, h3, tr, td, th, summary, button, label, div, section, figure').forEach(n => n.append(' '));
        return root.textContent;
      });
      result.rawMarkup = (prose.match(/[A-Za-zα-ωΑ-Ω0-9)‖|]_[A-Za-zα-ωΑ-Ω{(0-9]|\^|[{}]/g) || []).slice(0, 10);
      // Literal undefined/null/NaN/Infinity in table cells, readouts and drawing labels (the
      // prose legitimately says that a relative error is undefined or that a step gives NaN).
      result.badWords = badWords(await page.evaluate(() => [...document.querySelectorAll('.conditioning-lesson td, .conditioning-lesson .flow-readout, .conditioning-lesson svg text')].map(n => n.textContent).join(' '))).slice(0, 10);
      result.joinedWords = (prose.match(/[a-z][A-Z][a-z]{3,}/g) || []).filter(w => !['yTorch'].includes(w)).slice(0, 10);
      result.processWords = processWords.filter(w => body.toLowerCase().includes(w));
      const escape = p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result.practiceLeaks = practiceOnly.filter(p => new RegExp(`(?<![0-9/.])${escape(p)}(?![0-9/])`).test(body));
      result.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      result.newTextRendered = text.includes('the formula does something its small defect would not suggest') && text.includes('Round 29/32 and 31/32') && text.includes('‖Aε‖∞');
      report.layouts.push(result);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify(report, null, 1));
})();

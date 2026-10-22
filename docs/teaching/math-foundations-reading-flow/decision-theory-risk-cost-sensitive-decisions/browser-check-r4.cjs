// Browser check for the Decision Theory skill-conformance corrections (revision 4; local authoring evidence).
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node browser-check-r4.cjs <base-url> <out-dir>
// For each layout (1280 px, 390 px, 768 px with 200% text): capture every figure and lab, sweep every
// lab control across its full range, and report marks outside their drawing, overlapping SVG labels,
// strokes (lines, paths, rect borders) running through an SVG label, the smallest rendered SVG label
// in each changed drawing against the body text size, console errors, page-level horizontal overflow,
// raw notation and the words undefined/null/NaN/Infinity in learner text.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, outDir] = process.argv.slice(2);
const route = '/learn/topic/decision-theory-risk-cost-sensitive-decisions';
const layouts = [
  { name: 'desktop', width: 1280, height: 900, zoom: 1 },
  { name: 'phone', width: 390, height: 844, zoom: 1 },
  { name: 'tablet200', width: 768, height: 1024, zoom: 2 },
];
// Drawings changed by the corrections; their label sizes are reported.
const changed = ['DT03b', 'DT05', 'DT08b', 'DT10', 'DT12b', 'DT13', 'DT16', 'DT19', 'DT20'];
fs.mkdirSync(outDir, { recursive: true });

async function geometry(page, scope) {
  return page.evaluate(selector => {
    const problems = [];
    const inside = (pt, r) => pt.x > r.left + 1 && pt.x < r.right - 1 && pt.y > r.top + 1 && pt.y < r.bottom - 1;
    for (const figure of document.querySelectorAll(selector)) {
      const id = figure.getAttribute('data-mechanism');
      for (const svg of figure.querySelectorAll('svg')) {
        const box = svg.getBoundingClientRect();
        const marks = [...svg.querySelectorAll('circle, rect, path, line, text, polyline')].filter(el => !el.closest('defs, title'));
        for (const el of marks) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          if (r.left < box.left - 3 || r.right > box.right + 3 || r.top < box.top - 3 || r.bottom > box.bottom + 3) {
            problems.push(`${id}: ${el.tagName} outside drawing (${(el.textContent || '').slice(0, 24)})`);
          }
        }
        const texts = [...svg.querySelectorAll('text')].map(t => ({ t: t.textContent, r: t.getBoundingClientRect() })).filter(x => x.r.width > 0);
        for (let i = 0; i < texts.length; i++) {
          for (let j = i + 1; j < texts.length; j++) {
            const a = texts[i].r, b = texts[j].r;
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 2 && oy > 2) problems.push(`${id}: labels overlap "${texts[i].t.slice(0, 20)}" / "${texts[j].t.slice(0, 20)}"`);
          }
        }
        // Strokes through labels: sample each stroked line/path and each rect border in screen space.
        const glyphBox = t => {
          // The text box includes ascender/descender space; shrink it vertically to the glyph core.
          const r = t.r, h = r.height;
          return { left: r.left + 1, right: r.right - 1, top: r.top + h * 0.22, bottom: r.bottom - h * 0.22 };
        };
        const strokes = [...svg.querySelectorAll('line, path, polyline, rect, circle')].filter(el => !el.closest('defs, title'));
        for (const el of strokes) {
          const cs = getComputedStyle(el);
          if (cs.stroke === 'none' || parseFloat(cs.strokeWidth) === 0 || cs.visibility === 'hidden') continue;
          if (el.classList.contains('dt-hatch')) continue;
          const m = el.getScreenCTM();
          if (!m) continue;
          const pts = [];
          const toScreen = (x, y) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });
          if (el.tagName === 'circle') {
            const cx = +el.getAttribute('cx'), cy = +el.getAttribute('cy'), r = +el.getAttribute('r');
            for (let k = 0; k < 48; k++) pts.push(toScreen(cx + r * Math.cos(k * Math.PI / 24), cy + r * Math.sin(k * Math.PI / 24)));
          } else if (el.tagName === 'rect') {
            const x = +el.getAttribute('x'), y = +el.getAttribute('y'), w = +el.getAttribute('width'), h = +el.getAttribute('height');
            const n = 40;
            for (let k = 0; k <= n; k++) {
              pts.push(toScreen(x + w * k / n, y), toScreen(x + w * k / n, y + h), toScreen(x, y + h * k / n), toScreen(x + w, y + h * k / n));
            }
          } else {
            let len = 0;
            try { len = el.getTotalLength(); } catch { len = 0; }
            const n = Math.max(20, Math.ceil(len / 2));
            for (let k = 0; k <= n; k++) { const p = el.getPointAtLength(len * k / n); pts.push(toScreen(p.x, p.y)); }
          }
          for (const t of texts) {
            const g = glyphBox(t);
            if (pts.some(pt => inside(pt, g))) problems.push(`${id}: ${el.tagName}.${el.getAttribute('class') || ''} crosses label "${t.t.slice(0, 24)}"`);
          }
        }
      }
    }
    return problems;
  }, scope);
}

async function labelSizes(page, ids) {
  return page.evaluate(list => {
    const body = parseFloat(getComputedStyle(document.querySelector('.decision-lesson p') || document.body).fontSize);
    const out = {};
    for (const id of list) {
      const el = document.querySelector(`[data-mechanism="${id}"]`);
      if (!el) { out[id] = 'missing'; continue; }
      let min = 99, max = 0;
      for (const t of el.querySelectorAll('svg text')) {
        const r = t.getBoundingClientRect();
        if (!r.width) continue;
        const svg = t.ownerSVGElement;
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const px = parseFloat(getComputedStyle(t).fontSize) * scale;
        min = Math.min(min, px); max = Math.max(max, px);
      }
      out[id] = { minLabelPx: +min.toFixed(1), maxLabelPx: +max.toFixed(1), bodyPx: body, minRatio: +(min / body).toFixed(2) };
    }
    return out;
  }, ids);
}

async function setSlider(page, input, value) {
  await input.evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(el, String(v));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const report = { route, layouts: {} };
  try {
    for (const layout of layouts) {
      const page = await browser.newPage({ viewport: { width: layout.width, height: layout.height } });
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(base + route, { waitUntil: 'networkidle' });
      if (layout.zoom !== 1) await page.addStyleTag({ content: `html{font-size:${layout.zoom * 100}%}` });
      await page.waitForTimeout(800);
      const ids = await page.$$eval('[data-mechanism]', els => els.map(e => e.getAttribute('data-mechanism')));
      const problems = new Set(await geometry(page, '[data-mechanism]'));
      const sizes = await labelSizes(page, changed);
      for (const id of ids) {
        const loc = page.locator(`[data-mechanism="${id}"]`).first();
        await loc.scrollIntoViewIfNeeded();
        await loc.screenshot({ path: path.join(outDir, `${layout.name}-${id}.png`) });
      }
      const labs = await page.$$('.flow-lab');
      let states = 0;
      for (const lab of labs) {
        const labId = await lab.getAttribute('id');
        const sliders = await lab.$$('input[type=range]');
        const buttons = await lab.$$('.flow-choice button');
        // Sweep each slider for every choice of the lab's selector (or once when there is none).
        const choiceRuns = buttons.length ? buttons : [null];
        for (const button of choiceRuns) {
          let choice = 'default';
          if (button) { await button.click(); choice = (await button.textContent()).trim(); states++; }
          for (const [k, slider] of sliders.entries()) {
            const [min, max, step] = await slider.evaluate(el => [Number(el.min), Number(el.max), Number(el.step)]);
            const count = Math.min(40, Math.round((max - min) / step));
            for (let i = 0; i <= count; i++) {
              const value = Math.round((min + (max - min) * i / count) / step) * step;
              await setSlider(page, slider, Number(value.toFixed(6)));
              states++;
              (await geometry(page, `#${labId} [data-mechanism]`)).forEach(p => problems.add(`${p} [${choice}; slider ${k}=${value.toFixed(3)}]`));
              const readout = await lab.evaluate(el => el.innerText);
              if (/\b(undefined|null|NaN|Infinity)\b/.test(readout)) problems.add(`${labId}: forbidden word in lab text [${choice}; slider ${k}=${value}]`);
            }
            await setSlider(page, slider, max);
            await lab.screenshot({ path: path.join(outDir, `${layout.name}-${labId}-${choice.replace(/\W+/g, '_')}-slider${k}-max.png`) });
            await setSlider(page, slider, min);
            await lab.screenshot({ path: path.join(outDir, `${layout.name}-${labId}-${choice.replace(/\W+/g, '_')}-slider${k}-min.png`) });
          }
        }
        const reset = await lab.$('.dt-reset');
        if (reset) await reset.click();
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const text = await page.evaluate(() => {
        const clone = document.querySelector('.decision-lesson').cloneNode(true);
        clone.querySelectorAll('pre, code, .katex-mathml, annotation, script, style').forEach(el => el.remove());
        clone.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
        document.body.appendChild(clone);
        const value = clone.innerText + '\n' + [...clone.querySelectorAll('svg text')].map(t => t.textContent).join('\n');
        clone.remove();
        return value;
      });
      const forbidden = [];
      for (const [label, re] of [['underscore', /_/], ['caret', /\^/], ['brace', /[{}]/], ['words', /\b(undefined|null|NaN|Infinity)\b/], ['process wording', /\b(fixture|owner|verifier|receipt|manuscript|author record|design r\d)\b/i]]) {
        const lines = text.split('\n').map(line => line.replace(/[\w-]+\.(?:py|txt)\b/g, '')).filter(line => re.test(line));
        if (lines.length) forbidden.push(`${label}: ${lines.slice(0, 3).map(l => l.slice(0, 90)).join(' | ')}`);
      }
      report.layouts[layout.name] = { figures: ids.length, labStates: states, sizes, problems: [...problems], errors, overflow, forbidden };
      await page.close();
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(outDir, 'browser-results.json'), JSON.stringify(report, null, 2));
  for (const [name, r] of Object.entries(report.layouts)) {
    console.log(`${name}: figures ${r.figures}, lab states ${r.labStates}, problems ${r.problems.length}, errors ${r.errors.length}, overflow ${r.overflow}, forbidden ${r.forbidden.length}`);
    for (const [id, v] of Object.entries(r.sizes)) console.log(`    ${id} labels ${v.minLabelPx}-${v.maxLabelPx}px, body ${v.bodyPx}px, ratio ${v.minRatio}`);
    r.problems.slice(0, 80).forEach(p => console.log('   ', p));
    r.errors.slice(0, 5).forEach(p => console.log('   error:', p));
    r.forbidden.forEach(p => console.log('   text:', p));
  }
})();

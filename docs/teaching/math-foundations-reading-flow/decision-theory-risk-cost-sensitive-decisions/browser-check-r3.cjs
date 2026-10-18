// Browser check for Decision Theory revision 3 (local authoring evidence).
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node browser-check-r3.cjs <base-url> <out-dir>
// For each layout: capture every figure, sweep every lab control across its range,
// and report marks outside their drawing, overlapping SVG labels, console errors,
// page-level horizontal overflow, and forbidden characters or wording in learner text.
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
fs.mkdirSync(outDir, { recursive: true });

async function geometry(page, scope) {
  return page.evaluate(selector => {
    const problems = [];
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
      }
    }
    return problems;
  }, scope);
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
    for (const id of ids) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      await loc.scrollIntoViewIfNeeded();
      await loc.screenshot({ path: path.join(outDir, `${layout.name}-${id}.png`) });
    }
    // Sweep every lab control.
    const labs = await page.$$('.flow-lab');
    let states = 0;
    for (const lab of labs) {
      const labId = await lab.getAttribute('id');
      const sliders = await lab.$$('input[type=range]');
      for (const [k, slider] of sliders.entries()) {
        const [min, max, step] = await slider.evaluate(el => [Number(el.min), Number(el.max), Number(el.step)]);
        const count = Math.min(16, Math.round((max - min) / step));
        for (let i = 0; i <= count; i++) {
          const raw = min + (max - min) * i / count;
          const value = Math.round(raw / step) * step;
          await setSlider(page, slider, Number(value.toFixed(6)));
          states++;
          (await geometry(page, `#${labId} [data-mechanism]`)).forEach(p => problems.add(`${p} [slider ${k}=${value.toFixed(3)}]`));
        }
        await lab.screenshot({ path: path.join(outDir, `${layout.name}-${labId}-slider${k}-max.png`) });
      }
      const buttons = await lab.$$('.flow-choice button');
      for (const button of buttons) {
        await button.click();
        states++;
        const choice = (await button.textContent()).trim();
        (await geometry(page, `#${labId} [data-mechanism]`)).forEach(p => problems.add(`${p} [choice ${choice}]`));
      }
      const reset = await lab.$('.dt-reset');
      if (reset) await reset.click();
    }
    // Keyboard: focus the first slider and press an arrow key.
    const firstSlider = page.locator('.flow-lab input[type=range]').first();
    await firstSlider.focus();
    const before = await firstSlider.inputValue();
    await page.keyboard.press('ArrowRight');
    const after = await firstSlider.inputValue();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    // Learner text only: code blocks, inline code and KaTeX sources are excluded.
    const text = await page.evaluate(() => {
      const clone = document.querySelector('.decision-lesson').cloneNode(true);
      clone.querySelectorAll('pre, code, .katex-mathml, annotation, script, style').forEach(el => el.remove());
      document.body.appendChild(clone);
      const value = clone.innerText;
      clone.remove();
      return value;
    });
    const forbidden = [];
    for (const [label, re] of [['underscore', /_/], ['caret', /\^/], ['brace', /[{}]/], ['process wording', /\b(fixture|owner|verifier|receipt|manuscript|author record|design r\d)\b/i]]) {
      // Programme file names (e.g. decision_threshold_sklearn.py) are names, not notation.
      const lines = text.split('\n').map(line => line.replace(/[\w-]+\.(?:py|txt)\b/g, '')).filter(line => re.test(line));
      if (lines.length) forbidden.push(`${label}: ${lines.slice(0, 3).map(l => l.slice(0, 90)).join(' | ')}`);
    }
    report.textLength = text.length;
    report.layouts[layout.name] = { figures: ids.length, ids, labStates: states, problems: [...problems], errors, overflow, keyboard: { before, after }, forbidden };
    await page.screenshot({ path: path.join(outDir, `${layout.name}-top.png`) });
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'browser-results.json'), JSON.stringify(report, null, 2));
  for (const [name, r] of Object.entries(report.layouts)) {
    console.log(`${name}: figures ${r.figures}, lab states ${r.labStates}, problems ${r.problems.length}, errors ${r.errors.length}, overflow ${r.overflow}, keyboard ${r.keyboard.before}->${r.keyboard.after}, forbidden ${r.forbidden.length}`);
    r.problems.slice(0, 25).forEach(p => console.log('   ', p));
    r.errors.slice(0, 5).forEach(p => console.log('   error:', p));
    r.forbidden.forEach(p => console.log('   text:', p));
  }
})();

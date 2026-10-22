// Browser check for the Differential Geometry skill-conformance corrections (extends browser-check-r3.cjs).
// Adds: rendered SVG label size relative to the root text size, a literal undefined/null/NaN/Infinity
// scan of the lesson text and of every swept lab readout, and the new DG33 marker.
// Usage: node browser-check-r4.cjs <base-url> <screenshot-dir> [--shots]
// Requires PLAYWRIGHT_PACKAGE (Playwright with an Edge channel). Writes results.json to the screenshot dir.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);

const [base, outDir, flag] = process.argv.slice(2);
const shots = flag === '--shots';
const route = '/learn/topic/differential-geometry-riemannian-manifolds';
const layouts = [
  { name: 'desktop', width: 1280, height: 900, zoom: 1 },
  { name: 'phone', width: 390, height: 844, zoom: 1 },
  { name: 'tablet200', width: 768, height: 1024, zoom: 2 },
];

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = [];
  for (const layout of layouts) {
    const page = await browser.newPage({ viewport: { width: layout.width, height: layout.height } });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (layout.zoom !== 1) await page.addStyleTag({ content: `html{font-size:${layout.zoom * 100}%}` });
    await page.waitForSelector('[data-mechanism="DG32"]', { timeout: 60000 });
    const ids = await page.$$eval('[data-mechanism]', nodes => nodes.map(node => node.getAttribute('data-mechanism')));

    // Geometry checks run in the page: page overflow, figures scrolling internally,
    // SVG labels overlapping each other or falling outside their drawing.
    const geometry = await page.evaluate(() => {
      const issues = [];
      const pageOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      document.querySelectorAll('[data-mechanism]').forEach(figure => {
        const id = figure.getAttribute('data-mechanism');
        if (figure.scrollWidth - figure.clientWidth > 1) issues.push(`${id}: figure scrolls ${figure.scrollWidth - figure.clientWidth}px`);
        const svg = figure.querySelector('svg');
        if (!svg) return;
        const box = svg.getBoundingClientRect();
        const labels = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && t.closest('title') === null)
          .map(t => ({ text: t.textContent.trim(), r: t.getBoundingClientRect() }));
        labels.forEach(({ text, r }) => {
          if (r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - 2 || r.bottom > box.bottom + 2) {
            issues.push(`${id}: label "${text}" extends outside the drawing`);
          }
        });
        for (let i = 0; i < labels.length; i++) {
          for (let j = i + 1; j < labels.length; j++) {
            const a = labels[i].r, b = labels[j].r;
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (w > 2 && h > 2) issues.push(`${id}: "${labels[i].text}" overlaps "${labels[j].text}"`);
          }
        }
      });
      const text = document.querySelector('.differential-geometry-reading')?.innerText || '';
      // Rendered label size: computed font size (user units) times the drawing's scale, divided by the root size.
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const labelSizes = [];
      document.querySelectorAll('[data-mechanism]').forEach(figure => {
        const svg = figure.querySelector('svg');
        if (!svg || !svg.viewBox.baseVal || !svg.viewBox.baseVal.width) return;
        const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const sizes = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => parseFloat(getComputedStyle(t).fontSize) * k / rootPx);
        if (sizes.length) labelSizes.push({ id: figure.getAttribute('data-mechanism'), min: Math.min(...sizes), max: Math.max(...sizes) });
      });
      // Learner text outside code blocks and typeset math.
      const walker = document.createTreeWalker(document.querySelector('.differential-geometry-reading'), NodeFilter.SHOW_TEXT);
      const literal = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.parentElement.closest('pre, code, .katex, .lesson-code, script, style')) continue;
        // "null space" is the linear-algebra term, not a missing value.
        const hit = node.textContent.match(/\b(undefined|null(?! space)|NaN|Infinity)\b/);
        if (hit) literal.push(JSON.stringify(node.textContent.slice(Math.max(0, hit.index - 30), hit.index + 30)));
      }
      if (literal.length) issues.push(`literal words in lesson text: ${literal.join(', ')}`);
      const captions = {};
      document.querySelectorAll('[data-mechanism]').forEach(figure => {
        captions[figure.getAttribute('data-mechanism')] = [...figure.querySelectorAll('figcaption, text')].map(node => node.textContent).join(' | ');
      });
      const prose = text;
      return { pageOverflow, issues, labelSizes, rootPx, captions, prose, textLength: text.length, joined: (text.match(/[a-z][.,;:][A-Z][a-z]/g) || []).slice(0, 10) };
    });

    // Raw notation scan: learner text outside code and typeset math must not show _ ^ { as characters.
    const rawNotation = await page.evaluate(() => {
      const root = document.querySelector('.differential-geometry-reading');
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const hits = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.parentElement.closest('pre, code, .katex, .lesson-code, script, style, title')) continue;
        const text = node.textContent;
        const match = text.match(/[_^{}]/);
        if (match) hits.push(text.slice(Math.max(0, match.index - 25), match.index + 25));
      }
      return hits;
    });
    if (rawNotation.length) geometry.issues.push(...rawNotation.map(hit => `raw notation: ${JSON.stringify(hit)}`));

    // Lab sweep: drive every slider across its range (the other at its minimum and maximum) and check,
    // at each state, that no unclipped mark leaves the drawing and no two labels overlap.
    const sweep = await page.evaluate(async () => {
      const setValue = (input, value) => {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, String(value));
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const frame = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
      const problems = new Set();
      let states = 0;
      for (const lab of document.querySelectorAll('.flow-lab')) {
        const svg = lab.querySelector('svg');
        const sliders = [...lab.querySelectorAll('input[type=range]')];
        const valuesOf = input => {
          const min = Number(input.min), max = Number(input.max), step = Number(input.step) || 1;
          const count = Math.round((max - min) / step);
          const stride = Math.max(1, Math.ceil(count / 30));
          const values = [];
          for (let i = 0; i <= count; i += stride) values.push(Number((min + i * step).toFixed(6)));
          if (values[values.length - 1] !== max) values.push(max);
          return values;
        };
        const inspect = label => {
          states++;
          const box = svg.getBoundingClientRect();
          svg.querySelectorAll('line, polyline, polygon, circle, ellipse, path, text').forEach(element => {
            if (element.closest('[clip-path], clipPath, defs')) return;
            const r = element.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return;
            if (r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - 2 || r.bottom > box.bottom + 2) {
              problems.add(`${lab.getAttribute('aria-label')} ${label}: ${element.tagName} ${element.textContent?.trim().slice(0, 30) || ''} outside the drawing`);
            }
          });
          const readout = lab.querySelector('.flow-readout')?.textContent || '';
          if (/\b(undefined|null|NaN|Infinity)\b/.test(readout)) problems.add(`${lab.getAttribute('aria-label')} ${label}: literal word in readout`);
          const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() }));
          for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
            const a = texts[i].r, b = texts[j].r;
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) {
              problems.add(`${lab.getAttribute('aria-label')} ${label}: "${texts[i].t}" overlaps "${texts[j].t}"`);
            }
          }
        };
        const originals = sliders.map(s => s.value);
        for (let a = 0; a < sliders.length; a++) {
          const others = sliders.filter((_, b) => b !== a);
          const otherSettings = others.length ? [others.map(o => o.min), others.map(o => o.max)] : [[]];
          for (const setting of otherSettings) {
            others.forEach((o, k) => setValue(o, setting[k]));
            for (const value of valuesOf(sliders[a])) {
              setValue(sliders[a], value);
              await frame();
              inspect(`${sliders[a].id ? '' : ''}[${sliders.map(s => s.value).join(', ')}]`);
            }
          }
        }
        sliders.forEach((s, k) => setValue(s, originals[k]));
        await frame();
      }
      return { states, problems: [...problems] };
    });
    geometry.issues.push(...sweep.problems.slice(0, 400));
    geometry.sweepStates = sweep.states;

    // Interaction checks: move each lab's first slider to its maximum and confirm the readout changes; reset restores it.
    const labs = await page.$$('.flow-lab');
    const interactions = [];
    for (const lab of labs) {
      const name = await lab.getAttribute('aria-label');
      const before = await lab.$eval('.flow-readout', node => node.textContent);
      const slider = await lab.$('input[type=range]');
      await slider.focus();
      await page.keyboard.press('End');
      const after = await lab.$eval('.flow-readout', node => node.textContent);
      const reset = await lab.$('button');
      await reset.click();
      const restored = await lab.$eval('.flow-readout', node => node.textContent);
      interactions.push({ name, changed: before !== after, restored: restored === before });
      if (shots) {
        await slider.focus();
        await page.keyboard.press('End');
        await lab.screenshot({ path: path.join(outDir, `${layout.name}-${name.replace(/[^a-z0-9]+/gi, '-')}-max.png`) });
        await reset.click();
      }
    }
    if (shots) {
      // Hide the sticky site header so it does not cover the top of element screenshots.
      await page.evaluate(() => document.querySelectorAll('body *').forEach(node => {
        const position = getComputedStyle(node).position;
        if (position === 'fixed' || position === 'sticky') node.style.visibility = 'hidden';
      }));
      for (const id of ids) {
        const node = page.locator(`[data-mechanism="${id}"]`).first();
        await node.scrollIntoViewIfNeeded();
        await node.screenshot({ path: path.join(outDir, `${layout.name}-${id}.png`) });
      }
    }
    results.push({ layout: layout.name, figures: ids.length, ids, errors, ...geometry, interactions });
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 1));
  for (const r of results) {
    const bad = r.interactions.filter(i => !i.changed || !i.restored).map(i => i.name);
    console.log(`${r.layout}: figures ${r.figures}, errors ${r.errors.length}, page overflow ${r.pageOverflow}, lab states swept ${r.sweepStates}, issues ${r.issues.length}, interaction failures ${bad.length}${bad.length ? ' ' + bad.join('; ') : ''}`);
    r.issues.forEach(issue => console.log('   ', issue));
    const small = r.labelSizes.filter(x => x.min < 0.6).map(x => `${x.id} ${x.min.toFixed(2)}`);
    console.log(`    label size / root text: smallest ${Math.min(...r.labelSizes.map(x => x.min)).toFixed(2)}; below 0.60: ${small.length ? small.join(', ') : 'none'}`);
    if (r.joined.length) console.log('    joined text?', r.joined.join(' | '));
    r.errors.slice(0, 5).forEach(e => console.log('    error:', e));
  }
})();

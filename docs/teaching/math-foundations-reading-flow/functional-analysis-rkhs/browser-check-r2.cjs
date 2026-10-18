// Browser check for the Functional Analysis & RKHS reading-flow revision.
// Usage: node browser-check-r2.cjs <base-url> <output-dir>
// Needs PLAYWRIGHT_PACKAGE (Edge channel). Writes results.json and screenshots to <output-dir>.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);

const [base, outDir] = process.argv.slice(2);
const route = '/learn/topic/functional-analysis-rkhs';
const figures = ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11'].map(id => `FA-${id}`);
const labs = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'].map(id => `FA-${id}`);
const mustRender = ['natural cubic spline', 'neural tangent kernel', 'Poincaré inequality', 'From a Gram matrix to an operator', 'Parseval'];
const layouts = [
  { name: 'desktop', width: 1280, height: 900, scale: 1 },
  { name: 'phone', width: 390, height: 844, scale: 1 },
  { name: 'tablet-200', width: 768, height: 1024, scale: 2 }
];

// Slider states to capture: [lab id, slider index, value].
const sliderStates = [
  ['FA-L1', 0, 0.02], ['FA-L2', 0, 0.3], ['FA-L2', 0, 1], ['FA-L4', 0, -1.2], ['FA-L5', 0, 0.0005], ['FA-L5', 0, 0.4],
  ['FA-L6', 0, -1], ['FA-L6', 0, 1.6], ['FA-L7', 0, 0.25], ['FA-L7', 0, 3], ['FA-L7', 0, 6], ['FA-L7', 0, 8], ['FA-L8', 0, 1], ['FA-L2', 0, 0], ['FA-L8', 0, 0.67], ['FA-L8', 0, 0]
];

async function overlaps(locator) {
  return locator.evaluate(root => {
    const result = [];
    root.querySelectorAll('svg').forEach((svg, svgIndex) => {
      const boxes = [...svg.querySelectorAll('text')].map(t => ({ text: t.textContent, r: t.getBoundingClientRect() })).filter(b => b.r.width > 0);
      for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i].r; const b = boxes[j].r;
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 2 && h > 2) result.push({ svg: svgIndex, a: boxes[i].text, b: boxes[j].text, area: Math.round(w * h) });
      }
    });
    return result;
  });
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = { route, layouts: [] };
  for (const layout of layouts) {
    const page = await browser.newPage({ viewport: { width: layout.width, height: layout.height } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (layout.scale !== 1) await page.addStyleTag({ content: `html{font-size:${layout.scale * 100}%}` });
    const record = { layout: layout.name, missing: [], overlaps: {}, states: [], keyboard: null, errors };
    const body = await page.locator('main').innerText().catch(() => page.locator('body').innerText());
    record.missingText = mustRender.filter(text => !body.includes(text));
    for (const id of [...figures, ...labs]) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      try {
        await loc.scrollIntoViewIfNeeded({ timeout: 20000 });
        await loc.waitFor({ state: 'visible', timeout: 20000 });
        const holder = id.includes('-L') ? loc.locator('xpath=ancestor::section[contains(@class,"flow-lab")]') : loc;
        const target = (await holder.count()) ? holder.first() : loc;
        const found = await overlaps(target);
        if (found.length) record.overlaps[id] = found;
        await target.screenshot({ path: path.join(outDir, `${layout.name}-${id}.png`) });
      } catch (error) { record.missing.push(`${id}: ${String(error).slice(0, 120)}`); }
    }
    for (const [id, index, value] of sliderStates) {
      const lab = page.locator(`[data-mechanism="${id}"]`).first().locator('xpath=ancestor::section[contains(@class,"flow-lab")]').first();
      const slider = lab.locator('input[type=range]').nth(index);
      await slider.evaluate((el, v) => { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, value);
      await page.waitForTimeout(80);
      const readout = await lab.locator('.flow-readout').innerText();
      const found = await overlaps(lab);
      const file = `${layout.name}-${id}-value-${String(value).replace('.', 'p').replace('-', 'm')}.png`;
      await lab.screenshot({ path: path.join(outDir, file) });
      record.states.push({ id, value, readout, overlaps: found.length, file });
    }
    for (const [id, text] of [['FA-L3', 'Three-object score'], ['FA-L3', 'String bigrams'], ['FA-L4', 'Add 0.25']]) {
      const lab = page.locator(`[data-mechanism="${id}"]`).first().locator('xpath=ancestor::section[contains(@class,"flow-lab")]').first();
      await lab.getByRole('button', { name: text }).click();
      await page.waitForTimeout(80);
      const file = `${layout.name}-${id}-${text.replace(/[^a-z0-9]+/gi, '-')}.png`;
      await lab.screenshot({ path: path.join(outDir, file) });
      record.states.push({ id, choice: text, readout: await lab.locator('.flow-readout').innerText(), overlaps: (await overlaps(lab)).length, file });
    }
    // Keyboard: focus the L1 slider and press ArrowRight twice, then use the reset button.
    const spike = page.locator('[data-mechanism="FA-L1"]').first().locator('xpath=ancestor::section[contains(@class,"flow-lab")]').first();
    await spike.getByRole('button', { name: 'Reset' }).click();
    const before = await spike.locator('.flow-readout').innerText();
    await spike.locator('input[type=range]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    const after = await spike.locator('.flow-readout').innerText();
    await spike.getByRole('button', { name: 'Reset' }).focus();
    await page.keyboard.press('Enter');
    const reset = await spike.locator('.flow-readout').innerText();
    record.keyboard = { changed: before !== after, resetRestores: reset === before, after };
    record.pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    record.overflowing = await page.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('.katex-display, figure, .flow-lab, table, pre')].filter(e => e.getBoundingClientRect().right > W + 1).map(e => (e.textContent || '').slice(0, 60)); });
    record.svgFontPx = await page.locator('[data-mechanism="FA-F09"] svg text').first().evaluate(t => t.getBoundingClientRect().height);
    await page.close();
    results.layouts.push(record);
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 1));
  for (const r of results.layouts) console.log(r.layout, 'missing', r.missing.length, 'missingText', r.missingText, 'overlapFigures', Object.keys(r.overlaps), 'stateOverlaps', r.states.filter(s => s.overlaps).map(s => `${s.id}:${s.value ?? s.choice}`), 'keyboard', JSON.stringify(r.keyboard), 'overflow', r.pageOverflow, 'labelPx', r.svgFontPx.toFixed(1), 'errors', r.errors.slice(0, 3));
})();

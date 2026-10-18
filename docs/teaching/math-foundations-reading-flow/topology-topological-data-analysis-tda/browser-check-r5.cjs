// Browser check for the Topology & TDA reading-flow lesson (revision 5).
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node browser-check-r5.cjs <base-url> <output-dir>
// Opens the lesson at 1280, 390 and 768 px with 200% root text; for every drawing records visibility,
// internal horizontal scroll, text overflowing its SVG and overlapping text boxes; drives each lab's
// controls and keyboard activation; saves screenshots; writes results.json to the output directory.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);

const [base, outDir] = process.argv.slice(2);
const ROUTE = '/learn/topic/topology-topological-data-analysis-tda';
const LAYOUTS = [
  { name: 'desktop', width: 1280, height: 900, zoom: 1 },
  { name: 'phone', width: 390, height: 844, zoom: 1 },
  { name: 'tablet200', width: 768, height: 1024, zoom: 2 },
];
const FIGURES = ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T10', 'T11', 'T11b', 'T12', 'T13', 'T14',
  'T15', 'T16', 'T17', 'T18', 'T18b', 'T19', 'T20', 'T21', 'T22', 'T23', 'T24b', 'T25', 'T26'];
const LABS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6a', 'L6b', 'L7'];

async function geometry(page, selector) {
  return page.evaluate(sel => {
    const root = document.querySelector(sel);
    if (!root) return { missing: true };
    const rootBox = root.getBoundingClientRect();
    const issues = [];
    const scrollers = [...root.querySelectorAll('*')].filter(el => el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible');
    for (const svg of root.querySelectorAll('svg')) {
      const box = svg.getBoundingClientRect();
      if (box.right > rootBox.right + 2 || box.left < rootBox.left - 2) issues.push(`svg outside its figure by ${Math.round(box.right - rootBox.right)} px`);
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
      const boxes = texts.map(t => ({ text: t.textContent.trim(), box: t.getBoundingClientRect() }));
      for (const { text, box: b } of boxes) {
        if (b.left < box.left - 3 || b.right > box.right + 3 || b.top < box.top - 3 || b.bottom > box.bottom + 3) issues.push(`text clipped: "${text}"`);
      }
      for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
          const a = boxes[i].box;
          const b = boxes[j].box;
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 2 && overlapY > 2) issues.push(`text overlap: "${boxes[i].text}" / "${boxes[j].text}"`);
        }
      }
    }
    return { visible: rootBox.height > 0, width: Math.round(rootBox.width), scrolls: scrollers.length, issues: [...new Set(issues)] };
  }, selector);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = { route: ROUTE, layouts: {} };
  for (const layout of LAYOUTS) {
    const context = await browser.newContext({ viewport: { width: layout.width, height: layout.height } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(base + ROUTE, { waitUntil: 'networkidle' });
    if (layout.zoom !== 1) await page.addStyleTag({ content: `html { font-size: ${layout.zoom * 100}% !important; }` });
    // Screenshots only: unpin the site header so it cannot cover the element being captured.
    await page.addStyleTag({ content: 'header, [class*="Header"], [class*="header"] { position: static !important; }' });
    await page.waitForSelector('[data-mechanism="T26"]', { timeout: 60000 });
    const record = { errors, figures: {}, labs: {}, interactions: [] };
    record.title = await page.locator('h1').first().textContent();
    record.contentWidth = await page.evaluate(() => Math.round(document.querySelector('.topology-reading').getBoundingClientRect().width));
    for (const id of FIGURES) {
      const selector = `[data-mechanism="${id}"]`;
      const locator = page.locator(selector);
      if (!(await locator.count())) { record.figures[id] = { missing: true }; continue; }
      await locator.scrollIntoViewIfNeeded();
      record.figures[id] = await geometry(page, selector);
      await locator.screenshot({ path: path.join(outDir, `${layout.name}-${id}.png`) });
    }
    const shot = async (id, state) => {
      const locator = page.locator(`#${id}`);
      await locator.scrollIntoViewIfNeeded();
      await locator.screenshot({ path: path.join(outDir, `${layout.name}-${id}-${state}.png`) });
      record.labs[`${id}:${state}`] = await geometry(page, `#${id}`);
    };
    const readout = id => page.locator(`#${id} .flow-readout`).innerText();
    const expect = async (id, label, pattern) => {
      const text = await readout(id);
      record.interactions.push({ id, label, pass: pattern.test(text), text: text.slice(0, 220) });
    };
    for (const id of LABS) await shot(id, 'default');
    // L1: fill the face, then switch to the square and press Enter on an edge.
    await expect('L1', 'triangle default is a nonzero cycle', /nonzero class.*β₁ = 1/s);
    await page.locator('#L1 button', { hasText: 'filled' }).click();
    await expect('L1', 'filled face makes the cycle a boundary', /class is zero.*β₁ = 0/s);
    await shot('L1', 'filled');
    await page.locator('#L1 button', { hasText: 'Square with a diagonal' }).click();
    await expect('L1', 'square perimeter is a cycle', /β₁ = 2/);
    await page.locator('#L1 [role="button"]').first().focus();
    await page.keyboard.press('Enter');
    await expect('L1', 'keyboard toggles an edge out of the chain', /It is not a cycle/);
    await shot('L1', 'square-keyboard');
    // L2: square just before and after 2√2; grid sample.
    const slider = page.locator('#L2 input[type="range"]');
    await slider.fill('2.82');
    await expect('L2', 'loop alive at 2.82', /bar \[2, 2.8284\) is alive/);
    await slider.fill('2.83');
    await expect('L2', 'loop dead at 2.83', /No H₁ bar is alive/);
    await shot('L2', 'filled');
    await page.locator('#L2 button', { hasText: 'Filled-square grid' }).click();
    await slider.fill('1.2');
    await shot('L2', 'grid');
    await page.locator('#L2 button', { hasText: 'Rectangle' }).click();
    await slider.fill('3.1');
    await expect('L2', 'rectangle loop alive at 3.1', /bar \[3, 3.1623\) is alive/);
    // L3: step to the first XOR and to the end on the square.
    await page.locator('#L3 button', { hasText: 'Square' }).click();
    for (let i = 0; i < 40; i += 1) {
      if (/added \(XOR\)/.test(await readout('L3'))) break;
      await page.locator('#L3 button', { hasText: 'Next operation' }).click();
    }
    await expect('L3', 'reaches an XOR step', /added \(XOR\)/);
    await shot('L3', 'xor');
    // L4: swap partners in the greedy trap by clicking A0 then B1, A1 then B0.
    await expect('L4', 'greedy default is not optimal', /Your matching: 4.*best possible: 2.*cheaper/s);
    await page.locator('#L4 [aria-label^="A0"]').click();
    await page.locator('#L4 [aria-label^="B1"]').click();
    await page.locator('#L4 [aria-label^="A1"]').click();
    await page.locator('#L4 [aria-label^="B0"]').click();
    await expect('L4', 'swapped matching is optimal', /Your matching: 2.*optimal/s);
    await shot('L4', 'swapped');
    await page.locator('#L4 button', { hasText: 'W₂' }).click();
    await expect('L4', 'W2 of the swap', /2.236068/);
    // L5: two basins at threshold 3 shows the elder-rule bars; corner pair at 1.
    await page.locator('#L5 button', { hasText: 'Two basins' }).click();
    await page.locator('#L5 input[type="range"]').fill('3');
    await expect('L5', 'two basins bars', /H₀ \[1, ∞\), H₀ \[2, 3\)/);
    await shot('L5', 'basins');
    await page.locator('#L5 button', { hasText: 'Low ring' }).click();
    await expect('L5', 'ring at 1', /V = 16, E = 24, F = 8.*β₁ = β₀ − χ = 1/s);
    await page.locator('#L5 [aria-label^="Pixel row 2 column 2"]').focus();
    await page.keyboard.press('Enter');
    await page.locator('#L5 input[type="range"]').fill('3');
    await expect('L5', 'keyboard flip of the centre then threshold 3', /F = 9/);
    // L6a / L6b
    await page.locator('#L6a input[type="range"]').fill('2');
    await expect('L6a', 'landscape at 2', /λ₁ = 1 and λ₂ = 1/);
    await page.locator('#L6b input[type="range"]').fill('1');
    await shot('L6b', 'h1');
    await page.locator('#L6b input[type="range"]').fill('0.5');
    await expect('L6b', 'default pixel', /0.227767 \+ 0.227767 = 0.455535/);
    await page.locator('#L6b button', { hasText: 'Near the diagonal' }).click();
    await shot('L6b', 'short');
    // L7: thresholds and interval counts against the design table.
    await expect('L7', '4 intervals theta 0.6', /6 nodes, 6 edges.*nodes 1 and 3/s);
    await page.locator('#L7 button', { hasText: '1.8' }).click();
    await expect('L7', '4 intervals theta 1.8', /4 nodes, 3 edges/);
    await page.locator('#L7 .flow-choice').first().locator('button', { hasText: '5' }).click();
    await expect('L7', '5 intervals theta 1.8', /6 nodes, 2 edges/);
    await page.locator('#L7 button', { hasText: '0.6' }).click();
    await expect('L7', '5 intervals theta 0.6', /8 nodes, 4 edges/);
    await page.locator('#L7 .flow-choice').first().locator('button', { hasText: '3' }).click();
    await expect('L7', '3 intervals theta 0.6', /4 nodes, 0 edges/);
    await page.locator('#L7 [aria-label="Point 0: trace it"]').click();
    await shot('L7', 'three-intervals');
    record.pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    results.layouts[layout.name] = record;
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 1));
  for (const [name, record] of Object.entries(results.layouts)) {
    const failing = record.interactions.filter(i => !i.pass);
    const issues = Object.entries({ ...record.figures, ...record.labs }).filter(([, v]) => v.missing || !v.visible || v.issues.length);
    console.log(`${name}: width ${record.contentWidth}, errors ${record.errors.length}, overflow ${record.pageOverflow}, interactions ${record.interactions.length - failing.length}/${record.interactions.length}, drawings with issues ${issues.length}, scrolling ${Object.entries(record.figures).filter(([, v]) => v.scrolls).map(([k]) => k).join(' ') || 'none'}`);
    failing.forEach(f => console.log('  FAIL', f.id, f.label, '|', f.text));
    issues.forEach(([k, v]) => console.log('  ', k, v.missing ? 'missing' : v.issues.slice(0, 4).join('; ')));
    record.errors.slice(0, 3).forEach(e => console.log('  error', e.slice(0, 200)));
  }
})();

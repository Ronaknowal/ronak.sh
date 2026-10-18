// Browser check for the Category Theory reading-flow lesson (revision 2).
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node browser-check-r2.cjs <base-url> <screenshot-dir> <result-json>
// Checks, at 1280, 390 and 768 px with 200 % root text: every drawing present and visible, no page errors,
// no horizontal page overflow, no overlapping or clipped SVG labels; then drives every lab's non-default states.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, shotDir, resultFile] = process.argv.slice(2);
const route = '/learn/topic/category-theory-emerging-use-in-ml';
const ids = ['C01', 'C02', 'C02b', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15', 'C16f', 'C16', 'C17', 'C18', 'C19', 'C20'];
const layouts = [{ name: 'desktop', w: 1280, h: 900, zoom: 1 }, { name: 'phone', w: 390, h: 844, zoom: 1 }, { name: 'tablet200', w: 768, h: 1024, zoom: 2 }];
fs.mkdirSync(shotDir, { recursive: true });

// Inside one figure: labels overlapping each other, and labels painted outside the figure's canvas box.
const labelGeometry = id => {
  const fig = document.querySelector(`[data-mechanism="${id}"]`);
  const canvas = fig.querySelector('.ct-canvas').getBoundingClientRect();
  const texts = [...fig.querySelectorAll('svg text')].map(t => ({ text: t.textContent, box: t.getBoundingClientRect() }))
    .filter(t => t.box.width > 0 && t.text.trim());
  const overlaps = [];
  for (let i = 0; i < texts.length; i += 1) for (let j = i + 1; j < texts.length; j += 1) {
    const a = texts[i].box; const b = texts[j].box;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 2 && h > 2) overlaps.push(`${texts[i].text} / ${texts[j].text}`);
  }
  const outside = texts.filter(t => t.box.left < canvas.left - 2 || t.box.right > canvas.right + 2).map(t => t.text);
  // Clearance from outlines: a label that overlaps a rectangle must sit inside it with at least 2 px to spare,
  // otherwise it is crossing or touching that rectangle's border (cells, boxes, dotted grouping outlines).
  const rects = [...fig.querySelectorAll('svg rect')].map(r => r.getBoundingClientRect()).filter(b => b.width > 4 && b.height > 4);
  const crowded = [];
  for (const t of texts) for (const r of rects) {
    const a = t.box;
    const overlapsRect = Math.min(a.right, r.right) > Math.max(a.left, r.left) && Math.min(a.bottom, r.bottom) > Math.max(a.top, r.top);
    if (!overlapsRect) continue;
    const inside = a.left >= r.left + 2 && a.right <= r.right - 2 && a.top >= r.top + 1 && a.bottom <= r.bottom - 1;
    const wholeText = a.left <= r.left && a.right >= r.right; // a rect lying entirely under a long label is not an outline crossing
    if (!inside && !wholeText) crowded.push(t.text);
  }
  // Effective label size: the computed CSS font size scaled by the SVG's rendered width over its viewBox width.
  const svg = fig.querySelector('svg');
  const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  const sizes = [...fig.querySelectorAll('svg text')].map(t => parseFloat(getComputedStyle(t).fontSize) * scale);
  return { overlaps, outside, crowded: [...new Set(crowded)], minLabelPx: Math.round(Math.min(...sizes) * 10) / 10 };
};

async function shot(page, id, name) {
  const loc = page.locator(`[data-mechanism="${id}"]`).first();
  await loc.scrollIntoViewIfNeeded();
  await loc.screenshot({ path: path.join(shotDir, `${name}.png`) });
}
const press = (page, lab, text) => page.locator(`[data-mechanism="${lab}"]`).locator('xpath=ancestor::*[contains(@class,"flow-lab")][1]')
  .getByRole('button', { name: text, exact: true }).click();
const readout = (page, id) => page.locator(`[data-mechanism="${id}"]`).locator('xpath=ancestor::*[contains(@class,"flow-lab")][1]')
  .locator('.flow-readout').innerText();

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = [];
  for (const layout of layouts) {
    const page = await browser.newPage({ viewport: { width: layout.w, height: layout.h } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (layout.zoom !== 1) await page.addStyleTag({ content: `html{font-size:${layout.zoom * 100}%}` });
    await page.waitForTimeout(400);
    const missing = [];
    const geometry = {};
    for (const id of ids) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      try { await loc.scrollIntoViewIfNeeded({ timeout: 15000 }); await loc.waitFor({ state: 'visible', timeout: 15000 }); }
      catch { missing.push(id); continue; }
      geometry[id] = await page.evaluate(labelGeometry, id);
      await shot(page, id, `${layout.name}-${id}`);
    }
    const interactions = {};
    // L1: start at 2.
    await press(page, 'C01', '2'); interactions.L1 = await readout(page, 'C01'); await shot(page, 'C01', `${layout.name}-L1-start2`);
    // L2: select s0, then s1 and repair.
    await page.getByRole('button', { name: 'Select sensor s0' }).click();
    interactions.L2s0 = await readout(page, 'C06');
    await page.getByRole('button', { name: 'Select sensor s1' }).focus();
    await page.keyboard.press('Enter');
    await press(page, 'C06', 'North'); interactions.L2repaired = await readout(page, 'C06'); await shot(page, 'C06', `${layout.name}-L2-repaired`);
    // L3: sort on [2, 0, 1]; length on [ ].
    await press(page, 'C08', 'Sort'); interactions.L3sort = await readout(page, 'C08'); await shot(page, 'C08', `${layout.name}-L3-sort`);
    await press(page, 'C08', 'Length'); await press(page, 'C08', '[ ]'); interactions.L3lengthEmpty = await readout(page, 'C08');
    await shot(page, 'C08', `${layout.name}-L3-length-empty`);
    // L4: duplicate candidate, ask (0, 0); missing candidate.
    await press(page, 'C11', 'Extra q00'); await page.getByRole('button', { name: 'Ask for the pair (0, 0)' }).click();
    interactions.L4dup = await readout(page, 'C11'); await shot(page, 'C11', `${layout.name}-L4-duplicate`);
    await press(page, 'C11', 'p00 removed'); interactions.L4missing = await readout(page, 'C11'); await shot(page, 'C11', `${layout.name}-L4-missing`);
    await page.getByRole('button', { name: 'Ask for the pair (1, 0)' }).click(); interactions.L4missing10 = await readout(page, 'C11');
    // L5: slider to 100 % and 35 % by keyboard.
    const slider = page.locator('[data-mechanism="C15"]').locator('xpath=ancestor::*[contains(@class,"flow-lab")][1]').locator('input[type=range]');
    await slider.focus(); await page.keyboard.press('End'); interactions.L5end = await readout(page, 'C15');
    await page.keyboard.press('Home'); for (let i = 0; i < 7; i += 1) await page.keyboard.press('ArrowRight');
    interactions.L5at35 = await readout(page, 'C15'); await shot(page, 'C15', `${layout.name}-L5-35`);
    // L6: x = 2 by keyboard.
    const xs = page.locator('[data-mechanism="C16f"]').locator('xpath=ancestor::*[contains(@class,"flow-lab")][1]').locator('input[type=range]');
    await xs.focus(); for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
    interactions.L6x2 = await readout(page, 'C16f'); await shot(page, 'C16f', `${layout.name}-L6-x2`);
    await page.keyboard.press('ArrowRight'); interactions.L6x25 = await readout(page, 'C16f'); await shot(page, 'C16f', `${layout.name}-L6-x2.5`);
    // L7: add a to S (keyboard), add 3 then remove 1 from U.
    await page.getByRole('button', { name: 'Include source a in S' }).focus(); await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Include target 1 in U' }).focus(); await page.keyboard.press('Enter');
    await page.locator('[data-mechanism="C18"] circle').nth(2).click(); // pointer on target 2's circle itself
    interactions.L7 = await readout(page, 'C18'); await shot(page, 'C18', `${layout.name}-L7-changed`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    // Learner text outside code blocks: raw subscript underscores, TeX commands or _{ / ^{ must not reach the reader (set braces are fine).
    const rawMarkup = await page.evaluate(() => {
      const root = document.querySelector('.category-theory-reading');
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: node => node.parentElement.closest('pre, code, .katex, svg, script, style, [data-programme]')
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const hits = [];
      while (walker.nextNode()) {
        const value = walker.currentNode.nodeValue;
        if (/_|\\[a-zA-Z]|[_^]\{/.test(value)) hits.push(value.trim().slice(0, 80));
      }
      return hits;
    });
    const text = await page.locator('main').innerText();
    const joined = [...text.matchAll(/[a-z][0-9]{2,}|[a-z]{3,}[0-9][a-z]/g)].map(m => m[0]).filter(t => !/^(log2|sha256)/.test(t));
    results.push({ layout: layout.name, missing, errors, overflow, geometry, interactions, rawMarkup, joinedWordCandidates: [...new Set(joined)].slice(0, 30) });
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(resultFile, JSON.stringify(results, null, 1));
  for (const r of results) {
    const overlaps = Object.entries(r.geometry).filter(([, g]) => g.overlaps.length).map(([id, g]) => `${id}: ${g.overlaps.join('; ')}`);
    const outside = Object.entries(r.geometry).filter(([, g]) => g.outside.length).map(([id, g]) => `${id}: ${g.outside.join(', ')}`);
    const minLabel = Math.min(...Object.values(r.geometry).map(g => g.minLabelPx));
    console.log(r.layout, 'missing', r.missing, 'errors', r.errors.length, 'overflow', r.overflow, 'min effective label px', minLabel, 'raw _ or {} in text', r.rawMarkup.length);
    if (overlaps.length) console.log('  overlaps:', overlaps.join(' | '));
    if (outside.length) console.log('  outside canvas:', outside.join(' | '));
    const crowded = Object.entries(r.geometry).filter(([, g]) => g.crowded.length).map(([id, g]) => `${id}: ${g.crowded.join(', ')}`);
    if (crowded.length) console.log('  labels touching an outline:', crowded.join(' | '));
    if (r.errors.length) console.log('  errors:', r.errors.slice(0, 3).join(' | '));
  }
})();

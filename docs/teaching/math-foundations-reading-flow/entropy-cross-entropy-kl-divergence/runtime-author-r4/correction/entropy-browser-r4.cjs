const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const path = require('path');

const URL = 'http://127.0.0.1:5791/learn/path/full-curriculum/entropy-cross-entropy-kl-divergence?module=math-foundations';
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const results = { checks: [], errors: [], images: [] };
const check = (name, passed, detail = '') => { results.checks.push({ name, passed: !!passed, detail }); console.log((passed ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : '')); };

async function open(browser, width, rootPx) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', e => results.errors.push(`${width}/${rootPx}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') results.errors.push(`${width}/${rootPx} console: ${m.text()}`); });
  await page.goto(URL, { waitUntil: 'networkidle' });
  if (rootPx !== 16) await page.evaluate(px => { document.documentElement.style.fontSize = px + 'px'; }, rootPx);
  await page.locator('text=Deeper: KL as a training term').first().waitFor({ timeout: 60000 });
  await page.locator('[data-mechanism=E46]').waitFor({ state: 'visible', timeout: 60000 });
  return page;
}

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const [width, rootPx, tag] of [[1280, 16, 'desktop'], [390, 16, 'phone'], [768, 32, 'tablet-200']]) {
    const page = await open(browser, width, rootPx);
    check(`${tag}: new KL subsection renders`, true);
    check(`${tag}: E46 visible (former normal-reader timeout)`, true);
    const body = await page.locator('.entropy-reading').innerText();
    check(`${tag}: no literal anchor markup`, !body.includes('<a id='));
    check(`${tag}: no visible mechanism ids`, !/\bE\d\d\b/.test(body), (body.match(/\bE\d\d\b/g) || []).slice(0, 5).join(','));
    check(`${tag}: no process language`, !/retained from its earlier|verified execution|preserved programme|assessed for fit/.test(body));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`${tag}: no page-level horizontal overflow`, overflow <= 1, `excess ${overflow}px`);
    const figures = await page.locator('[data-mechanism]').count();
    check(`${tag}: 48 figures present`, figures === 48, String(figures));
    // Figures have no visible title chrome.
    const figcaps = await page.locator('.en-figure > figcaption').count();
    check(`${tag}: no figure title banners`, figcaps === 0, String(figcaps));
    // Screenshot every figure.
    for (let i = 1; i <= 48; i++) {
      const id = 'E' + String(i).padStart(2, '0');
      const el = page.locator(`[data-mechanism=${id}]`);
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(80);
      const file = path.join(OUT, `${tag}-${id}.png`);
      await el.screenshot({ path: file });
      results.images.push(file);
    }
    // At most one drawing-scroll hint per figure; count figures that scroll and table hints.
    const hintStats = await page.evaluate(() => {
      const figs = [...document.querySelectorAll('[data-mechanism]')];
      const perFigure = figs.map(f => f.querySelectorAll(':scope .en-scroll-hint').length);
      const drawingHints = figs.filter(f => [...f.querySelectorAll('.en-scroll-hint')].some(h => h.textContent.includes('drawing'))).map(f => f.dataset.mechanism);
      const tableHints = figs.filter(f => [...f.querySelectorAll('.en-scroll-hint')].some(h => h.textContent.includes('table'))).map(f => f.dataset.mechanism);
      const falseTable = [...document.querySelectorAll('.en-table-scroll')].filter(t => t.scrollWidth - t.clientWidth <= 8 && t.nextElementSibling?.classList.contains('en-scroll-hint')).length;
      return { maxDrawingHints: Math.max(...figs.map(f => [...f.querySelectorAll('.en-scroll-hint')].filter(h => h.textContent.includes('drawing')).length)), drawingHints, tableHints, falseTable };
    });
    check(`${tag}: at most one drawing hint per figure`, hintStats.maxDrawingHints <= 1, String(hintStats.maxDrawingHints));
    check(`${tag}: no table hint for <=8px overflow`, hintStats.falseTable === 0, String(hintStats.falseTable));
    results[`${tag}-scrollingFigures`] = hintStats.drawingHints;
    results[`${tag}-scrollingTables`] = hintStats.tableHints;
    console.log(`${tag}: figures with scrolling drawings ${hintStats.drawingHints.length}: ${hintStats.drawingHints.join(' ')}`);
    // E06 live marker is visible without scrolling.
    const marker = await page.evaluate(() => {
      const fig = document.querySelector('[data-mechanism=E06]');
      const svgs = [...fig.querySelectorAll('svg')]; const curve = svgs[svgs.length - 1];
      const region = curve.parentElement.getBoundingClientRect(); const dot = curve.querySelector('circle').getBoundingClientRect();
      return { inside: dot.left >= region.left - 1 && dot.right <= region.right + 1, dot: dot.left, right: region.right };
    });
    check(`${tag}: E06 marker visible without scrolling`, marker.inside, JSON.stringify(marker));
    // Code block for the new programme loads.
    const kl = page.locator('[data-payload="entropy_kl_torch.py"]');
    await kl.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-payload="entropy_kl_torch.py"]');
      return el && /F\.kl_div/.test(el.innerText);
    }, null, { timeout: 30000 }).then(() => check(`${tag}: new programme source loads`, true)).catch(() => check(`${tag}: new programme source loads`, false));
    const out = page.locator('[data-payload="entropy_kl_torch.py.stdout.txt"]');
    await out.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => /batchmean: 0\.249705/.test(document.querySelector('[data-payload="entropy_kl_torch.py.stdout.txt"]')?.innerText || ''), null, { timeout: 30000 })
      .then(() => check(`${tag}: new programme output loads`, true)).catch(() => check(`${tag}: new programme output loads`, false));
    await kl.screenshot({ path: path.join(OUT, `${tag}-kl-programme.png`) });

    if (tag === 'desktop') {
      // Logit lab: default, edited, shifted, target changed, reset.
      const lab = page.locator('[data-mechanism=E30]');
      await lab.scrollIntoViewIfNeeded();
      const status = () => lab.locator('.en-status').innerText();
      check('E30 default loss 4.142931628', (await status()).includes('4.142931628'), await status());
      const input = lab.locator('input:not([type=range])').first();
      await input.fill('0, −1000, −2000');
      await input.press('Enter');
      await page.waitForTimeout(150);
      check('E30 extreme scores give 2000 nats', (await status()).includes('Loss = 2000'), await status());
      await lab.screenshot({ path: path.join(OUT, 'desktop-E30-extreme.png') });
      const slider = lab.locator('input[type=range]');
      await slider.focus();
      for (let k = 0; k < 5; k++) await slider.press('ArrowRight');
      await page.waitForTimeout(100);
      check('E30 common shift leaves loss unchanged', (await status()).includes('Loss = 2000'), await status());
      await lab.locator('select').selectOption('0');
      await page.waitForTimeout(100);
      check('E30 observed class 0 gives ~0 loss', /Loss = 0(\b|\.)/.test(await status()), await status());
      await input.fill('1, 2');
      await input.press('Enter');
      await page.waitForTimeout(100);
      const alert = await lab.locator('[role=alert]').innerText().catch(() => '');
      check('E30 malformed draft shows error and keeps last valid', alert.includes('three scores') && (await status()).includes('Loss = 0'), alert);
      await lab.getByRole('button', { name: 'Reset investigation' }).click();
      await page.waitForTimeout(150);
      check('E30 reset restores default and clears error', (await status()).includes('4.142931628') && (await lab.locator('[role=alert]').count()) === 0, await status());
      // Coin slider by keyboard.
      const coin = page.locator('[data-mechanism=E06]');
      await coin.scrollIntoViewIfNeeded();
      const before = await coin.innerText();
      const cs = coin.locator('input[type=range]').first();
      await cs.focus();
      await cs.press('ArrowLeft');
      await page.waitForTimeout(100);
      check('E06 keyboard slider changes the drawing', (await coin.innerText()) !== before);
      // Keyboard reachability of figure scroll regions.
      const focusables = await page.locator('.entropy-reading [tabindex="0"]').count();
      check('scroll regions are keyboard focusable', focusables > 40, String(focusables));
    }
    await page.close();
  }
  await browser.close();
  check('no page or console errors', results.errors.length === 0, results.errors.slice(0, 5).join(' | '));
  fs.writeFileSync(path.join(OUT, 'browser-results.json'), JSON.stringify(results, null, 2));
})().catch(e => { console.error(e); process.exit(1); });

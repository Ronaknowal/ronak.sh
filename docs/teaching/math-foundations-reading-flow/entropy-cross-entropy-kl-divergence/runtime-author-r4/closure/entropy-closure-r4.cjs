const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const path = require('path');
const URL = 'http://127.0.0.1:5791/learn/path/full-curriculum/entropy-cross-entropy-kl-divergence?module=math-foundations';
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const results = { checks: [], errors: [] };
const check = (name, passed, detail = '') => { results.checks.push({ name, passed: !!passed, detail }); console.log((passed ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : '')); };

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const [width, rootPx, tag] of [[1280, 16, 'desktop'], [390, 16, 'phone'], [768, 32, 'tablet-200']]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on('pageerror', e => results.errors.push(`${tag}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') results.errors.push(`${tag} console: ${m.text()}`); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    if (rootPx !== 16) await page.evaluate(px => { document.documentElement.style.fontSize = px + 'px'; }, rootPx);
    await page.locator('text=sentence 1').first().waitFor({ timeout: 60000 });
    // Heading order inside section 7 and the element after each H3.
    const order = await page.evaluate(() => {
      const hs = [...document.querySelectorAll('.entropy-reading h2, .entropy-reading h3')].map(h => ({ tag: h.tagName, text: h.textContent.trim(), id: h.id, next: h.nextElementSibling?.tagName }));
      const start = hs.findIndex(h => h.text.startsWith('7.'));
      const end = hs.findIndex(h => h.text.startsWith('8.'));
      return hs.slice(start, end + 1);
    });
    const names = order.map(h => h.text.replace(/^[\d.\s]+/, ''));
    const expected = ['Compute and interpret log loss', 'Confidence changes what accuracy cannot see', 'Score a small observed dataset', 'Deeper: KL as a training term', 'Deeper: price differences accumulate as evidence', 'Change continuous units without changing the experiment'];
    check(`${tag}: section 7 heading order`, JSON.stringify(names) === JSON.stringify(expected), names.join(' | '));
    check(`${tag}: no heading directly followed by another heading`, order.every(h => !/^H[23]$/.test(h.next || '')), order.map(h => h.next).join(','));
    // Section index links resolve to the headings.
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1));
    const missing = await page.evaluate(ids => ids.filter(h => !document.getElementById(decodeURIComponent(h.slice(1)))), links);
    check(`${tag}: all in-page anchors resolve`, missing.length === 0, missing.join(' '));
    // The shared section index lists H2 sections only; H3 subsections carry no ids.
    const section7 = order[0];
    check(`${tag}: section 7 has an id and an index link`, section7?.id && links.includes('#' + section7.id), section7?.id || 'none');
    check(`${tag}: H3 subsections carry no ids (index is H2-only)`, order.filter(h => h.tag === 'H3').every(h => !h.id));
    // Screenshots: the heading and its following figure, and E47.
    const heading = page.locator('h3', { hasText: 'Confidence changes what accuracy cannot see' });
    await heading.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -120));
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, `${tag}-section7-confidence.png`) });
    const e47 = page.locator('[data-mechanism=E47]');
    await e47.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await e47.screenshot({ path: path.join(OUT, `${tag}-E47.png`) });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`${tag}: no page overflow`, overflow <= 1, String(overflow));
    await page.close();
  }
  await browser.close();
  check('no page or console errors', results.errors.length === 0, results.errors.join(' | '));
  fs.writeFileSync(path.join(OUT, 'closure-results.json'), JSON.stringify(results, null, 2));
})().catch(e => { console.error(e); process.exit(1); });

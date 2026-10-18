// Itô lesson browser check: figures, errors, overflow, screenshots and lab interactions.
// node ito-browser.cjs <base> <outdir>
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const crypto = require('crypto');
// Bind the receipt to the exact lesson source it measured (run from the application root).
const SOURCES = ['src/learn/data/topics/ito-calculus-stochastic-differential-equations.jsx', ...['ItoReadingLesson.jsx', 'ItoReadingLater.jsx', 'ItoReadingShared.jsx', 'ItoReadingPrimitives.jsx',
  'ItoFoundationDrawings.jsx', 'ItoLawDrawings.jsx', 'ItoNumericDrawings.jsx', 'ItoProbabilityDrawings.jsx', 'ito-reading.css'].map(f => 'src/learn/components/lesson-labs/' + f), 'src/learn/data/ito-reading-models.js'];
const sourceHashes = Object.fromEntries(SOURCES.map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')]));
const [base, out] = process.argv.slice(2);
const ids = Array.from({ length: 61 }, (_, i) => 'D' + String(i + 1).padStart(2, '0'));
const route = '/learn/topic/it-calculus-stochastic-differential-equations';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const report = { route, measuredAt: new Date().toISOString(), sourceHashes, layouts: [] };
  for (const vp of [{ name: 'desktop', w: 1280, h: 900, z: 1 }, { name: 'phone', w: 390, h: 844, z: 1 }, { name: 'tablet200', w: 768, h: 1024, z: 2 }]) {
    const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
    const errors = [];
    page.on('pageerror', e => errors.push('pageerror ' + e));
    page.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (vp.z !== 1) await page.addStyleTag({ content: `html{font-size:${vp.z * 100}%}` });
    const layout = { viewport: vp.name, missing: [], scrolling: [], tinyText: [] };
    for (const id of ids) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      if (!(await loc.count())) { layout.missing.push(id); continue; }
      await loc.scrollIntoViewIfNeeded();
      await page.waitForTimeout(120);
      const info = await loc.evaluate(el => {
        const canvases = [...el.querySelectorAll('.ito-canvas')];
        const texts = [...el.querySelectorAll('svg text')].map(t => t.getBoundingClientRect().height).filter(h => h > 0);
        return { scroll: canvases.some(c => c.scrollWidth > c.clientWidth + 1), stacked: !!el.querySelector('.ito-stack'), minText: texts.length ? Math.min(...texts) : null };
      });
      if (info.scroll) layout.scrolling.push(id);
      if (info.stacked) (layout.stacked = layout.stacked || []).push(id);
      if (info.minText !== null && info.minText < 10) layout.tinyText.push(`${id}:${info.minText.toFixed(1)}`);
      await loc.screenshot({ path: `${out}/${vp.name}-${id}.png` });
    }
    layout.pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    layout.programmes = await page.evaluate(() => document.querySelectorAll('[data-payload]').length);
    if (vp.name === 'desktop') {
      // Lab interactions: change a slider, a choice, a number field (valid and invalid), a Run button, then reset.
      const act = [];
      const fig = id => page.locator(`[data-mechanism="${id}"]`);
      const slider = async (id, index, value) => {
        const input = fig(id).locator('input[type=range]').nth(index);
        await input.evaluate((el, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, value);
      };
      const readout = async id => (await fig(id).locator('.flow-readout').first().textContent()).trim();
      await slider('D01', 0, 1); act.push(['D01 h=1', await readout('D01')]); await fig('D01').screenshot({ path: `${out}/state-D01-h1.png` });
      await slider('D02', 1, 0); act.push(['D02 b=0', await readout('D02')]); await fig('D02').screenshot({ path: `${out}/state-D02-b0.png` });
      await fig('D02').getByRole('button', { name: 'Reset' }).click(); act.push(['D02 reset', await readout('D02')]);
      await fig('D05').getByRole('button', { name: '3' }).click();
      const field = fig('D05').locator('input:not([type=range])').first();
      await field.fill('abc'); act.push(['D05 invalid', (await fig('D05').locator('.ito-field-error').textContent()) || '']);
      await field.fill('-1.5'); act.push(['D05 valid', await readout('D05')]); await fig('D05').screenshot({ path: `${out}/state-D05-edit.png` });
      act.push(['D10 follows', await fig('D10').getAttribute('aria-label')]);
      await fig('D08').getByRole('button', { name: 'right' }).click(); act.push(['D08 right', await readout('D08')]);
      await fig('D05').getByRole('button', { name: 'Reset' }).click(); act.push(['D05 reset', await readout('D05')]);
      await fig('D06').getByRole('button', { name: 'Next path' }).click(); act.push(['D06 next', await readout('D06')]);
      await slider('D17', 0, 1); act.push(['D17 rho=1', await readout('D17')]); await fig('D19').screenshot({ path: `${out}/state-D19-rank1.png` });
      await slider('D21', 0, 0); act.push(['D21 sigma=0', await readout('D21')]); await fig('D21').screenshot({ path: `${out}/state-D21-atom.png` });
      await slider('D24', 0, 0); act.push(['D26 theta=0', await readout('D26')]); await fig('D26').screenshot({ path: `${out}/state-D26-theta0.png` });
      await slider('D24', 0, 0.05); await slider('D24', 1, 1.2); act.push(['D26 corner', await readout('D26')]); await fig('D26').screenshot({ path: `${out}/state-D26-corner.png` });
      await fig('D58').getByRole('button', { name: '4096' }).click(); act.push(['D58 n=4096', await readout('D58')]); await fig('D58').screenshot({ path: `${out}/state-D58-4096.png` });
      await fig('D42').getByRole('button', { name: '512' }).click(); act.push(['D42 n=512', await readout('D42')]);
      await slider('D42', 0, 0); act.push(['D42 mu=0', await readout('D42')]); await fig('D42').screenshot({ path: `${out}/state-D42-mu0.png` });
      await fig('D43').getByRole('button', { name: '1024' }).click(); act.push(['D43 pending', await readout('D43')]);
      await fig('D43').getByRole('button', { name: /^Run/ }).click(); await page.waitForTimeout(500); act.push(['D43 ran', await readout('D43')]);
      await slider('D44', 0, 1.5); act.push(['D44 h=1.5', await readout('D44')]); await fig('D44').screenshot({ path: `${out}/state-D44-h15.png` });
      await slider('D56', 0, 1.9); act.push(['D56 h=1.9', await readout('D56')]);
      await fig('D57').getByRole('button', { name: 'reverse SDE' }).click();
      await fig('D57').getByRole('button', { name: /^Run/ }).click(); await page.waitForTimeout(1500); act.push(['D57 sde prior run', await readout('D57')]);
      await fig('D57').screenshot({ path: `${out}/state-D57-run.png` });
      await fig('D57').getByRole('button', { name: 'exact p_T' }).click(); act.push(['D57 exact', await readout('D57')]);
      // Keyboard: focus a slider and press ArrowRight.
      const key = fig('D09').locator('input[type=range]').first();
      await key.focus(); await page.keyboard.press('ArrowRight'); act.push(['D09 keyboard', await readout('D09')]);
      layout.actions = act;
    }
    layout.errors = errors;
    report.layouts.push(layout);
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(`${out}/browser-results.json`, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report.layouts.map(l => ({ v: l.viewport, missing: l.missing, scrolling: l.scrolling.length, tiny: l.tinyText, overflow: l.pageOverflow, programmes: l.programmes, errors: l.errors.slice(0, 5) })), null, 1));
})();

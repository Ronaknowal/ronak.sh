// Browser check for the Dynamical Systems reading-flow revision 2.
// Usage: PLAYWRIGHT_PACKAGE=<path>/playwright node browser-check-r2.cjs <base-url> <output-dir>
// Opens the lesson at 1280 px, 390 px and 768 px with 200% root text, confirms every drawing
// renders, records errors and overflow, exercises each investigation and keeps screenshots.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, outDir] = process.argv.slice(2);
const route = '/learn/topic/dynamical-systems-theory-chaos';
const ids = Array.from({ length: 56 }, (_, i) => `D${String(i + 1).padStart(2, '0')}`);
const results = { route, checks: [], images: [] };
const check = (name, pass, detail) => results.checks.push({ name, pass: Boolean(pass), detail });

async function shot(page, id, tag) {
  const figure = page.locator(`[data-dynamics-drawing="${id}"]`).first();
  await figure.scrollIntoViewIfNeeded();
  const lab = page.locator(`section.flow-lab#${id}`);
  const target = (await lab.count()) ? lab : figure;
  const file = path.join(outDir, `${tag}-${id}.png`);
  await target.screenshot({ path: file });
  results.images.push(path.basename(file));
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const vp of [{ tag: 'desktop', w: 1280, h: 900, zoom: 1 }, { tag: 'phone', w: 390, h: 844, zoom: 1 }, { tag: 'tablet200', w: 768, h: 1024, zoom: 2 }]) {
    const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + route, { waitUntil: 'load', timeout: 240000 });
    await page.locator('[data-mechanism="D56"]').first().waitFor({ state: 'attached', timeout: 240000 });
    if (vp.zoom !== 1) await page.addStyleTag({ content: `html{font-size:${vp.zoom * 100}%}` });
    await page.waitForTimeout(500);
    const missing = [];
    for (const id of ids) {
      const loc = page.locator(`[data-mechanism="${id}"]`).first();
      try { await loc.scrollIntoViewIfNeeded({ timeout: 15000 }); await loc.waitFor({ state: 'visible', timeout: 15000 }); } catch { missing.push(id); }
    }
    check(`${vp.tag}: all 56 drawings visible`, missing.length === 0, missing);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`${vp.tag}: no page-level horizontal overflow`, overflow <= 1, overflow);
    const scrolling = await page.evaluate(() => [...document.querySelectorAll('[data-dynamics-drawing]')]
      .filter(f => [...f.querySelectorAll('.dyn-scroll')].some(r => r.scrollWidth > r.clientWidth + 2)).map(f => f.getAttribute('data-dynamics-drawing')));
    check(`${vp.tag}: drawings scrolling internally`, true, scrolling);
    const headings = await page.evaluate(() => [...document.querySelectorAll('h2')].map(h => h.id).filter(Boolean));
    check(`${vp.tag}: section anchors`, headings.includes('1-choose-a-state-and-a-clock') && headings.includes('11-transfer-the-reasoning-and-practise'), headings.slice(0, 13));
    if (vp.tag !== 'tablet200' || true) for (const id of ids) await shot(page, id, vp.tag);

    if (vp.tag === 'desktop') {
      // D09: limits come from the phase line, including the marginal a = 0 case.
      const d09 = page.locator('section.flow-lab#D09');
      await d09.getByRole('button', { name: '0', exact: true }).click();
      let text = await d09.locator('.flow-readout').textContent();
      check('D09 a = 0 from 0.2: limit 0, t = 8 value reported separately', /limit is 0\b/.test(text) && /algebraically/.test(text) && /t = 8/.test(text), text);
      await shot(page, 'D09', 'state-a0');
      await d09.getByRole('button', { name: '0.25' }).click();
      text = await d09.locator('.flow-readout').textContent();
      check('D09 a = 0.25 from 0.2: limit 0.5', /limit is 0\.5\b/.test(text), text);
      text = await page.locator('section.flow-lab#D10 .flow-readout').textContent();
      check('D10 shares the D09 rule (a = 0.25 potential)', /V = −0\.0046/.test(text), text);
      await d09.getByRole('button', { name: /Reset a = 1/ }).click();
      text = await d09.locator('.flow-readout').textContent();
      check('D09 reset restores a = 1 (limit 1)', /limit is 1\b/.test(text), text);
      check('D09 has one input per quantity', (await d09.locator('input').count()) === 1, await d09.locator('input').count());
      // D14 fold.
      const d14 = page.locator('section.flow-lab#D14');
      await d14.getByRole('button', { name: '+2/(3√3)' }).click();
      text = await d14.locator('.flow-readout').textContent();
      check('D14 fold shows a one-sided root', /one side/.test(text), text);
      await shot(page, 'D14', 'state-fold');
      // D18 saddle.
      const d18 = page.locator('section.flow-lab#D18');
      await d18.getByRole('button', { name: 'saddle' }).click();
      text = await d18.locator('.flow-readout').textContent();
      check('D18 saddle announces horizon 4 and extent', /Horizon 4, extent ±5\.5/.test(text), text);
      await shot(page, 'D18', 'state-saddle');
      // D20 exact ln 2.
      const d20 = page.locator('section.flow-lab#D20');
      await d20.getByRole('button', { name: /exact t = ln 2/ }).click();
      text = await d20.locator('.flow-readout').textContent();
      check('D20 exact ln2 gives norm 1.520691', /1\.520691/.test(text) && /\(1\.5, 0\.25\)/.test(text), text);
      await shot(page, 'D20', 'state-ln2');
      await d20.getByLabel('start q₀').fill('1'); await d20.getByLabel('start p₀').fill('0');
      text = await d20.locator('.flow-readout').textContent();
      check('D20 start (1,0) at ln 2 gives (0.5, 0)', /\(0\.5, 0\)/.test(text), text);
      // D24 phase and D25 returns.
      const d24 = page.locator('section.flow-lab#D24');
      text = await d24.locator('.flow-readout').textContent();
      check('D24 limiting distance sin(π/8)=0.382683', /0\.382683/.test(text), text);
      const d25 = page.locator('section.flow-lab#D25');
      text = await d25.locator('.flow-readout').textContent();
      check('D25 returns 0.481834, 0.499172 and multiplier 0.043214', /0\.481834/.test(text) && /0\.499172/.test(text) && /0\.043214/.test(text), text);
      await d25.getByRole('button', { name: '−0.25' }).click();
      text = await d25.locator('.flow-readout').textContent();
      check('D25 a=−0.25 has no attracting cycle; returns 0.053785, 0.011119', /no positive fixed radius/.test(text) && /0\.053785/.test(text) && /0\.011119/.test(text), text);
      await shot(page, 'D25', 'state-aneg');
      await d25.getByRole('button', { name: /Reset a = 0.25/ }).click();
      // D27 next update.
      const d27 = page.locator('section.flow-lab#D27');
      await d27.getByRole('button', { name: 'Next update' }).click();
      await d27.getByRole('button', { name: 'Next update' }).click();
      text = await d27.locator('.flow-readout').textContent();
      check('D27 update 3 is 0.6', /Update 3/.test(text) && /= 0\.6\b/.test(text), text);
      await shot(page, 'D27', 'state-update3');
      // D29 two-cycle multiplier.
      text = await page.locator('section.flow-lab#D29 .flow-readout').textContent();
      check('D29 multiplier 0.16', /0\.16\b/.test(text), text);
      // D30 atlas r=3.83 period three.
      const d30 = page.locator('section.flow-lab#D30');
      await d30.getByRole('button', { name: 'r = 3.83' }).click();
      text = await d30.locator('.flow-readout').textContent();
      check('D30 r=3.83 column has 3 distinct values', /3\.83\b/.test(text) && /: 3 distinct/.test(text), text);
      await shot(page, 'D30', 'state-383');
      // D32 stable r and invalid delta.
      const d32 = page.locator('section.flow-lab#D32');
      text = await d32.locator('.flow-readout').textContent();
      check('D32 default exponent from x0 = 0.2 is 0.49126', /0\.49126/.test(text), text);
      await d32.getByLabel('difference δ').fill('0.9');
      check('D32 out-of-range δ shows alert', (await d32.getByRole('alert').count()) === 1);
      await d32.getByLabel('difference δ').fill('1e-6');
      await d32.getByRole('button', { name: '2.5' }).click();
      text = await d32.locator('.flow-readout').textContent();
      check('D32 r=2.5 exponent −0.693147', /−0\.693147/.test(text), text);
      await shot(page, 'D32', 'state-r25');
      // D38 word append; D42 presets.
      const d38 = page.locator('section.flow-lab#D38');
      text = await d38.locator('.flow-readout').textContent();
      check('D38 LR repeating point 2/5', /2\/5/.test(text) && /\[1\/4, 1\/2\]/.test(text), text);
      await d38.getByRole('button', { name: 'Append R' }).click();
      text = await d38.locator('.flow-readout').textContent();
      check('D38 LRR interval width 2⁻³', /2⁻³/.test(text) && /2\/7/.test(text), text);
      await shot(page, 'D38', 'state-LRR');
      const d42 = page.locator('section.flow-lab#D42');
      text = await d42.locator('.flow-readout').textContent();
      check('D42 middle preset 1/3', /0\.333333/.test(text), text);
      await d42.getByRole('button', { name: '[0, 1]' }).click();
      text = await d42.locator('.flow-readout').textContent();
      check('D42 whole preset 1', /= 1\b|<strong>1<\/strong>|\b1\./.test(text) && /H\(1\)/.test(text), text);
      // D40 identity.
      text = await page.locator('section.flow-lab#D40 .flow-readout').textContent();
      check('D40 both paths 0.345492', (text.match(/0\.345491/g) || []).length >= 2, text);
      // D44 rho.
      const d44 = page.locator('section.flow-lab#D44');
      await d44.getByRole('button', { name: '10' }).click();
      text = await page.locator('section.flow-lab#D45 .flow-readout').textContent();
      check('D45 at rho 10: C± = ±4.898979, 9 attract; origin saddle', /4\.898979/.test(text) && /, 9\) attract/.test(text) && /origin is a saddle/.test(text), text);
      await shot(page, 'D45', 'state-rho10');
      await page.locator('section.flow-lab#D45').getByRole('button', { name: '0.5' }).click();
      text = await page.locator('section.flow-lab#D45 .flow-readout').textContent();
      check('D45 at rho 0.5: only the origin, attracting', /only the origin/.test(text) && /it attracts/.test(text), text);
      await page.locator('section.flow-lab#D45').getByRole('button', { name: '28', exact: true }).click();
      text = await page.locator('section.flow-lab#D45 .flow-readout').textContent();
      check('D45 at rho 28: C± saddles', /saddles with an unstable spiral/.test(text), text);
      check('D45 has no update slider', (await page.locator('section.flow-lab#D45 input[type=range]').count()) === 0);
      await shot(page, 'D44', 'state-rho10');
      await d44.getByRole('button', { name: 'Reset ρ = 28' }).click();
      // D48 step 1.5 grows; D53 step 0.5 endpoint energies.
      const d48 = page.locator('section.flow-lab#D48');
      await d48.getByRole('button', { name: '1.5' }).click();
      text = await d48.locator('.flow-readout').textContent();
      check('D48 h=1.5 multiplier −2, growing, 8, −16, 32', /−2/.test(text) && /growing/.test(text) && /8, −16, 32/.test(text), text);
      await shot(page, 'D48', 'state-h15');
      const d53 = page.locator('section.flow-lab#D53');
      await d53.getByRole('button', { name: '0.5' }).click();
      text = await d53.locator('.flow-readout').textContent();
      check('D53 h=0.5 endpoint energies 3761.581923, 0.512198, 0.5', /3761\.581923/.test(text) && /0\.512198/.test(text) && /Ẽ = 0\.5\b/.test(text), text);
      await d53.getByRole('button', { name: '0.1' }).click();
      text = await d53.locator('.flow-readout').textContent();
      check('D53 h=0.1 endpoint energies 3.658009, 0.483734', /3\.658009/.test(text) && /0\.483734/.test(text), text);
      await shot(page, 'D53', 'state-h01');
      // Keyboard: focus the D16 time slider and press ArrowRight.
      const slider = page.locator('section.flow-lab#D16 input[type=range]');
      await slider.focus();
      const before = await slider.inputValue();
      await page.keyboard.press('ArrowRight');
      check('D16 time slider responds to keyboard', Number(await slider.inputValue()) === Number(before) + 1, [before, await slider.inputValue()]);
    }
    check(`${vp.tag}: no page or console errors`, errors.length === 0, errors.slice(0, 5));
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'browser-results.json'), JSON.stringify(results, null, 1));
  const failed = results.checks.filter(c => !c.pass);
  console.log(`${results.checks.length - failed.length}/${results.checks.length} checks passed`);
  for (const f of failed) console.log('FAIL', f.name, JSON.stringify(f.detail).slice(0, 300));
  for (const c of results.checks.filter(c => /scrolling internally/.test(c.name))) console.log(c.name, JSON.stringify(c.detail));
})();

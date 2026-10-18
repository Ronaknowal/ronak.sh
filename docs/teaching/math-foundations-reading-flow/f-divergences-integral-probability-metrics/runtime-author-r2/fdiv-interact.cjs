// Exercise each f-divergence investigation: a meaningful edit, invalid input, reset and keyboard use.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const path = require('path');
const [base, outDir] = process.argv.slice(2);
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const [label, width, height, root] of [['desktop', 1280, 900, 100], ['phone', 390, 844, 100]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + '/learn/topic/f-divergences-integral-probability-metrics', { waitUntil: 'networkidle', timeout: 240000 });
    await page.evaluate(() => document.querySelectorAll('body *').forEach(el => { const p = getComputedStyle(el).position; if ((p === 'fixed' || p === 'sticky') && !el.closest('.divergence-reading')) el.style.visibility = 'hidden'; }));
    const fig = id => page.locator(`[data-mechanism="${id}"]`);
    const shot = async (id, name) => { await fig(id).scrollIntoViewIfNeeded(); await fig(id).screenshot({ path: path.join(outDir, `${label}-${id}-${name}.png`) }); };
    const text = async id => (await fig(id).innerText());

    // D07 ratio lab: remove Q support at A gives infinite forward KL; swap; invalid weight; reset.
    await fig('D07').getByRole('button', { name: 'Remove Q support at A' }).click();
    check(`${label} D07 remove support → ∞`, /Forward KL total=∞/.test(await text('D07')));
    await fig('D07').getByLabel('Generator', { exact: true }).selectOption('js');
    check(`${label} D07 JS stays finite`, /Jensen–Shannon total=0\.\d+/.test(await text('D07')));
    await shot('D07', 'no-support-js');
    await fig('D07').getByLabel('P weight A', { exact: true }).fill('abc');
    check(`${label} D07 invalid weight feedback`, /last valid result stays visible/i.test(await text('D07')));
    await fig('D07').getByRole('button', { name: 'Reset investigation' }).click();
    check(`${label} D07 reset`, /Forward KL total=0\.208472905/.test(await text('D07')));

    // D18 observer: toggle the middle outcome into the event; signed gap changes.
    await fig('D18').getByRole('button', { name: /x=−1: out of event|x=-1: out of event/ }).click();
    check(`${label} D18 event edit changes gap`, /Current event gap=0\.3/.test(await text('D18')), (await text('D18')).match(/Current event gap=[^;]*/)?.[0]);
    await shot('D18', 'edited-event');
    await fig('D18').getByRole('button', { name: 'Reset event rule' }).click();

    // D21 Lipschitz slopes: keyboard on the first slope slider.
    const slope = fig('D21').getByLabel(/Slope on −3 to −1|Slope on -3 to -1/);
    await slope.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
    check(`${label} D21 keyboard slope edit`, !/Current signed gap=1\.2;/.test(await text('D21')), (await text('D21')).match(/Current signed gap=[^;]*/)?.[0]);
    await shot('D21', 'keyboard-slope');
    await fig('D21').getByRole('button', { name: 'Reset observer experiment' }).click();

    // D24 moving atoms: exact zero.
    await fig('D24').getByRole('button', { name: 'Set h exactly zero' }).click();
    check(`${label} D24 h=0 gives zero divergences`, /Current TV=0\b/.test(await text('D24')));
    await shot('D24', 'h-zero');
    await fig('D24').getByRole('button', { name: 'Reset investigation' }).click();

    // D29 sample lists: invalid then valid edit.
    const xs = fig('D29').getByLabel('X sample positions', { exact: true });
    await xs.fill('-2, ');
    check(`${label} D29 invalid list feedback`, /last valid result stays visible/i.test(await text('D29')));
    await xs.fill('-2, 0, 2');
    check(`${label} D29 valid list updates`, /X0, X1, X2, Y0/.test(await text('D29')));
    await shot('D29', 'edited-lists');
    await fig('D29').getByRole('button', { name: 'Reset investigation' }).first().click();

    // D32 witness query.
    await fig('D32').getByLabel('Exact witness query', { exact: true }).fill('2');
    check(`${label} D32 query edit`, /At t=2, w=/.test(await text('D32')));
    await shot('D32', 'query-2');
    await fig('D32').getByRole('button', { name: 'Reset investigation' }).click();

    // D38 estimator: different lists give positive U.
    await fig('D38').getByLabel('Y sample positions', { exact: true }).fill('1, 2');
    check(`${label} D38 edited estimator`, /U=/.test(await text('D38')));
    await shot('D38', 'edited');
    await fig('D38').getByRole('button', { name: 'Reset investigation' }).click();
    check(`${label} D38 reset to identical lists`, /U=−0\.864664717/.test(await text('D38')));

    // D41 permutation: inspect next allocation.
    await fig('D41').getByRole('button', { name: 'Next allocation' }).click();
    check(`${label} D41 next allocation`, /Inspected allocation 1/.test(await text('D41')));
    await shot('D41', 'allocation-1');

    // D42 complete selection mode.
    const mode = fig('D42').getByRole('combobox').first();
    await mode.selectOption({ index: 1 }).catch(() => {});
    await shot('D42', 'selection-mode');

    // D45 variational: offset 0.5 gives gap .148721 and D46 readout follows.
    const offset = fig('D45').getByLabel('Critic offset c', { exact: true });
    await offset.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    check(`${label} D45 keyboard offset .5`, /gap 0\.148721 nats/.test(await text('D45')), (await text('D45')).match(/gap [^ ]+ nats/)?.[0]);
    check(`${label} D46 follows D45`, /c = 0\.5\. Gap e\^c − 1 − c = 0\.148721/.test(await text('D46')));
    await shot('D45', 'offset-half'); await shot('D46', 'offset-half');
    await fig('D45').getByRole('button', { name: 'Constant critic T = 1' }).click();
    check(`${label} D45 constant critic bound 0`, /Lower bound 0 nats/.test(await text('D45')));
    check(`${label} D46 a≠1 note`, /shift-only curve is not its gap/.test(await text('D46')));
    await fig('D45').getByRole('button', { name: 'Reset to the optimal critic' }).click();

    // D53 Iris: petal features, millimetres, self-comparison.
    await fig('D53').getByLabel('Measurements', { exact: true }).selectOption('petal');
    check(`${label} D53 petal B`, /= 1\.7166120981/.test(await text('D53')));
    await fig('D53').getByLabel('Display units', { exact: true }).selectOption('mm');
    check(`${label} D53 mm keeps B`, /= 1\.7166120981/.test(await text('D53')) && /mm/.test(await text('D53')));
    await shot('D53', 'petal-mm');
    await fig('D53').getByLabel('Second sample', { exact: true }).selectOption('same');
    check(`${label} D53 self comparison B=0`, /= 0\./.test(await text('D53')));
    await shot('D53', 'same');
    await fig('D53').getByRole('button', { name: 'Reset investigation' }).click();
    check(`${label} D53 reset sepal`, /= 0\.6622804839/.test(await text('D53')));

    check(`${label} no page errors`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'interaction-results.json'), JSON.stringify(results, null, 1));
  console.log(`${results.filter(r => r.ok).length}/${results.length} passed`);
})();

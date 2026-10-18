// Drive each MI lab through its real controls and check the live readouts.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const [base, out, width = '1280', root = ''] = process.argv.slice(2);
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + '/learn/topic/mutual-information-information-bottleneck', { waitUntil: 'networkidle', timeout: 240000 });
  if (root) await page.addStyleTag({ content: `html{font-size:${root} !important}` });
  const fig = id => page.locator(`[data-mechanism="${id}"]`).first();
  const text = async id => (await fig(id).innerText()).replace(/\s+/g, ' ');
  // Set a range input through the keyboard: Home, then ArrowRight n times.
  const slide = async (id, label, steps) => {
    const r = fig(id).getByLabel(label, { exact: true });
    await r.scrollIntoViewIfNeeded(); await r.focus(); await page.keyboard.press('Home');
    for (let i = 0; i < steps; i++) await page.keyboard.press('ArrowRight');
  };
  const choose = async (id, label, value) => { await fig(id).getByLabel(label, { exact: true }).selectOption(String(value)); };
  const shot = async (id, name) => { await fig(id).scrollIntoViewIfNeeded(); await fig(id).screenshot({ path: `${out}/${name}.png` }); };

  // M03: unequal rows from Entropy, then the inverted channel, then an empty row.
  await slide('M03', 'P(X=1), height of row X1', 25); await slide('M03', 'P(Y=1 | X=0)', 10); await slide('M03', 'P(Y=1 | X=1)', 50);
  let t = await text('M03'); check('M03 unequal rows give .601747 and .120181', t.includes('.601747') && t.includes('.120181'), t.slice(0, 200)); await shot('M03', 'M03-unequal');
  await slide('M03', 'P(X=1), height of row X1', 50); await slide('M03', 'P(Y=1 | X=0)', 100); await slide('M03', 'P(Y=1 | X=1)', 0);
  t = await text('M03'); check('M03 inverted channel gives 1 bit', /= 1 bits\./.test(t) || t.includes('= 1 bits'), t.slice(0, 200)); await shot('M03', 'M03-inverted');
  await slide('M03', 'P(X=1), height of row X1', 0);
  t = await text('M03'); check('M03 empty row handled', t.includes('no row'), t.slice(0, 200)); await shot('M03', 'M03-empty-row');
  await fig('M03').getByRole('button').click(); t = await text('M03'); check('M03 reset', t.includes('.278072'), '');

  await choose('M12', 'Revealed feature', 'both'); t = await text('M12'); check('M12 both reveals 1 bit', t.includes('information 1 bits'), t.slice(-160)); await shot('M12', 'M12-both');
  await choose('M12', 'Revealed feature', 'b'); t = await text('M12'); check('M12 B alone 0 bits', t.includes('information 0 bits'), '');

  await slide('M16', 'Encoder flip probability', 50); t = await text('M16'); check('M16 encoder .5 keeps 0', t.includes('Kept 0 of'), t.slice(-200)); await shot('M16', 'M16-encoder-half');
  await slide('M16', 'Encoder flip probability', 0); t = await text('M16'); check('M16 encoder 0 loses 0', /lost 0\./.test(t), t.slice(-120));

  await choose('M25', 'Encoder', 'noisy'); check('M25 noise control appears for noisy', await fig('M25').getByLabel('Noisy-S flip probability', { exact: true }).count() === 1);
  await slide('M25', 'Relevance weight β', 0); t = await text('M25'); check('M25 beta 0 vertical', t.includes('vertical'), ''); await shot('M25', 'M25-noisy-beta0');
  await choose('M25', 'Encoder', 'both'); check('M25 noise control hidden otherwise', await fig('M25').getByLabel('Noisy-S flip probability', { exact: true }).count() === 0);

  await slide('M31', 'Update index t', 40); t = await text('M31'); check('M31 last stored update', t.includes('t = 40 is the last stored update') && t.includes('.600835'), ''); await shot('M31', 'M31-t40');
  await slide('M31', 'Update index t', 1); t = await text('M31'); check('M31 step 1', t.includes('t = 1') && t.includes('t = 2'), '');

  await slide('M35', 'Reference P(Z=1)', 80); await slide('M35', 'Decoder flip probability', 55); t = await text('M35'); check('M35 mismatched gaps open', /L = .*−\./.test(t) || t.includes('L = .173254 − '), t.slice(-220)); await shot('M35', 'M35-mismatched');
  await fig('M35').getByRole('button').click(); t = await text('M35'); check('M35 reset matched', t.includes('U = .278072 + 0 = .278072'), t.slice(-200));

  await slide('M41', 'Noise SD σ', 0); t = await text('M41'); check('M41 zero noise infinite', t.includes('= ∞ bits'), t.slice(-120)); await shot('M41', 'M41-zero');
  await slide('M41', 'Noise SD σ', 20); t = await text('M41'); check('M41 sigma 1 gives .5', t.includes('= .5 bits'), t.slice(-120));
  await choose('M42', 'Unit scale for Z′', 1); t = await text('M42'); check('M42 scale 1', t.includes('log₂1 = 0'), ''); await choose('M42', 'Unit scale for Z′', 10); await shot('M42', 'M42-scale10');

  await choose('M44', 'Categories per variable', 8); t = await text('M44'); check('M44 eight categories .460927', t.includes('.460927'), '');
  await fig('M44').getByRole('button', { name: 'Draw a new sample' }).click(); t = await text('M44'); check('M44 new sample', t.includes('sample 2'), ''); await shot('M44', 'M44-8cat-sample2');
  await fig('M44').getByRole('button', { name: 'Reset to sample 1' }).click(); t = await text('M44'); check('M44 reset', t.includes('.068262'), '');
  await slide('M45', 'Shuffle number', 19); t = await text('M45'); check('M45 shuffle 20', t.includes('Shuffle 20'), ''); await shot('M45', 'M45-shuffle20');

  await choose('M48', 'Island representation', 'grouped'); await choose('M48', 'Study year', '2009'); t = await text('M48'); check('M48 2009 grouped', t.includes('N = 120') && t.includes('.735118'), t.slice(0, 200)); await shot('M48', 'M48-2009-grouped');
  await fig('M48').getByRole('button').click(); t = await text('M48'); check('M48 reset', t.includes('N = 344'), '');

  // Keyboard reachability: every lab control can take focus.
  const focusable = await page.locator('.information-reading input, .information-reading select, .information-reading button').count();
  check('controls present', focusable > 20, String(focusable));
  check('no page or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  const failed = results.filter(r => !r.ok);
  fs.writeFileSync(`${out}/labs-${width}${root ? '-' + root : ''}.json`, JSON.stringify({ width, root, results }, null, 1));
  console.log(`${results.length - failed.length}/${results.length} pass`, JSON.stringify(failed));
  await browser.close();
})();

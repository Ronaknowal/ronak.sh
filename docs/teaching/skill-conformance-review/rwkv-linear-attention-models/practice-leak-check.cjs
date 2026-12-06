// node practice-leak-check.cjs <page url> : are practice answers readable before the practice section?
// Looks in every body paragraph, drawing, table, code block and in every lab state (each slider at up to
// 120 positions for each choice), plus the served programmes, result files and provenance text.
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE || 'playwright');
// A leak is one place that shows every entry of a list: answer numbers, or an answer phrase.
const answers = {
  1: [['−1.143', '4.429'], ['−8', '31', '7'], ['−8/7'], ['−6', '15', '6', '7', '4', '1']],
  2: [['14', '21', '2', '3'], ['20', '15', '2', '3']],
  3: [['−0.909'], ['−10/11'], ['−4', '3.5']],
  4: [['9.486'], ['0.375', '0.094'], ['0.375', '0.09375']],
  5: [['40.5'], ['5', '−4', '10']],
  6: [['25', '−12.5'], ['3.162'], ['−15', '22.5']],
  7: [['median'], ['largest value']],
  8: [['224000'], ['218.75'], ['4.81'], ['5040000'], ['3360']],
  9: [['first minute'], ['nine minutes']],
  10: [['20.1', '100.1'], ['0.35', '1.1']],
};
const clean = text => ` ${text.replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/-(?=\d)/g, '−').replace(/(^|[^\d])\.(\d)/g, '$10.$2')} `;
const has = (text, token) => (/\d/.test(token) ? new RegExp(`(^|[^\\d.−])${token.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(?![\\d]|\\.\\d|/\\d)`).test(text) : text.includes(token));
const leaks = new Map();
const test = (where, raw) => { const text = clean(raw); for (const [n, lists] of Object.entries(answers)) for (const list of lists) if (list.every(token => has(text, token))) { const key = `practice ${n}: ${list.join(', ')}`; if (!leaks.has(key)) leaks.set(key, []); leaks.get(key).push(`${where}: ${raw.replace(/\s+/g, ' ').slice(0, 150)}`); } };
(async () => {
  const context = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'leak-')), { channel: 'msedge', viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto(process.argv[2], { waitUntil: 'load' });
  await page.waitForSelector('[data-lesson-ending="practice"]');
  for (let i = 0; i < 900; i++) { const end = await page.evaluate(() => { scrollTo({ top: scrollY + innerHeight * 0.8, behavior: 'instant' }); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(35); if (end && i > 10) break; }
  await page.waitForTimeout(2000);
  const blocks = await page.evaluate(() => {
    document.querySelectorAll('.katex-mathml').forEach(e => e.remove());
    return [...document.querySelectorAll('main p, main li, main table, main svg[role=img], main .rwkv-equation, main pre, main figcaption')].filter(e => !e.closest('[data-lesson-ending]')).map(e => (e.tagName === 'svg' ? [...e.querySelectorAll('text')].map(t => t.textContent).join(' | ') : e.tagName === 'PRE' ? '' : e.innerText));
  });
  blocks.forEach(text => test('body', text));
  let states = 0;
  for (const lab of await page.$$('section.flow-lab')) {
    const id = await lab.getAttribute('id');
    const read = async what => { states++; await page.waitForTimeout(8); test(`${id} ${what}`, await lab.evaluate(root => [...root.querySelectorAll('svg[role=img] text, .flow-readout, .rwkv-table')].map(e => e.textContent).join(' | '))); };
    const sweep = async tag => {
      for (const input of await lab.$$('input[type=range]')) {
        const [min, max, step, value] = await input.evaluate(e => [+e.min, +e.max, +e.step, e.value]);
        const n = Math.min(120, Math.round((max - min) / step));
        const set = v => input.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
        for (let i = 0; i <= n; i++) { await set(min + Math.round((max - min) * i / n / step) * step); await read(`${tag} slider ${i}/${n}`); }
        await set(value);
      }
    };
    await read('opening');
    const choices = await lab.$$('.flow-choice button');
    if (!choices.length) await sweep('');
    for (let i = 0; i < choices.length; i++) { await choices[i].click(); await sweep(`choice ${i}`); }
    for (const button of await lab.$$('.flow-controls > button')) for (let i = 0; i < 12 && !(await button.isDisabled()); i++) { await button.click(); await read(`button press ${i + 1}`); }
  }
  await context.close();
  const folder = path.resolve(__dirname, '../../../../public/learn-code/rwkv-linear-attention-models');
  for (const file of fs.readdirSync(folder).filter(name => /\.(py|md)$|mechanism-results/.test(name))) for (const line of fs.readFileSync(path.join(folder, file), 'utf8').split(/\n\s*\n/)) if (!file.endsWith('.json')) test(file, line);
  const results = fs.readFileSync(path.join(folder, 'mechanism-results.json'), 'utf8');
  for (const token of ['40.5', '−0.909', '224000', '9.4857', '−12.5']) if (has(clean(results), token)) leaks.set(`mechanism-results.json ${token}`, ['value present']);
  console.log(`${blocks.length} body blocks, ${states} lab states`);
  for (const [key, places] of leaks) { console.log(`${key} (${places.length})`); places.slice(0, 3).forEach(place => console.log('   ', place)); }
  if (!leaks.size) console.log('no leaks');
})();

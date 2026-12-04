// Practice-leak check for the CRF lesson.
// Usage: PLAYWRIGHT_PACKAGE=<path to playwright> node practice-leak-check.cjs <base-url> [profile-dir]
// e.g. node practice-leak-check.cjs http://localhost:7028
//
// 1. Loads the rendered lesson, opens every <details>, and collects all learner-visible text OUTSIDE the
//    practice section: prose, captions, tables, SVG text, aria-labels and programme output.
// 2. Searches it for each practice task's setup phrases and answer values.
// 3. Drives every lab through a grid of its controls (each slider at 0, 1/4, 1/2, 3/4, 1 of its range,
//    every choice button) and searches every reachable lab state for the same strings.
// The labs hold a two-position chain and a two-branch model, so the three-position chain of practices 1–3
// and the three-branch model of practice 4 cannot be set up in them; this check confirms no phrase leaks anyway.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const base = process.argv[2] || 'http://localhost:7028';
const profile = process.argv[3];

const tasks = {
  'practice 1 setup': ['[1, 2]', '[3, 1]', '[[2, 1], [1, 3]]', 'AAA', 'BBB'],
  'practice 1 answers': ['Z=97', 'Z = 97', '36/97', '48/97', '49/97', '66/97', '0.371134', '0.494845'],
  'practice 2 answers': ['31/97', '0.319588', '0.680412', '97+31', '=128', '24/128', '0.1875', '12/97', '0.123711'],
  'practice 3 answers': ['[12, 36]', 'Z=48', '(12,7)', '(31,66)', '(12, 7)', '(31, 66)'],
  'practice 4 setup and answers': ['0.2, 0.3 and 0.5', 'compatibilities 3, 2 and 1', '6/17', '5/17', '0.352941', '0.294118', 'Z=1.7', 'above 1.2'],
};

const collect = () => {
  const practice = document.querySelector('[data-lesson-ending="practice"]');
  const main = document.querySelector('main');
  const parts = [];
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walk.nextNode())) if (!practice || !practice.contains(node)) parts.push(node.textContent);
  main.querySelectorAll('[aria-label]').forEach(element => { if (!practice || !practice.contains(element)) parts.push(element.getAttribute('aria-label')); });
  return parts.join(' ').replace(/\s+/g, ' ');
};

(async () => {
  const ctx = profile ? await chromium.launchPersistentContext(profile, { channel: 'msedge' }) : await chromium.launch({ channel: 'msedge' }).then(b => b.newContext());
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${base}/learn/topic/conditional-random-fields-crf`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (done && i > 10) break; }
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  const texts = [await page.evaluate(collect)];
  const setValue = (handle, value) => handle.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, value);
  let states = 0;
  for (const lab of await page.$$('section.lesson-lab')) {
    const ranges = await lab.$$eval('input[type=range]', rs => rs.map(r => [Number(r.min), Number(r.max)]));
    const choices = (await lab.$$('.crf-choice button')).length || 1;
    const combos = [[]];
    for (let k = 0; k < ranges.length; k++) { const next = []; for (const c of combos) for (const l of [0, 0.25, 0.5, 0.75, 1]) next.push([...c, l]); combos.splice(0, combos.length, ...next); }
    for (let c = 0; c < choices; c++) for (const combo of combos) {
      const buttons = await lab.$$('.crf-choice button'); if (buttons.length) await buttons[c].click();
      const inputs = await lab.$$('input[type=range]');
      for (let k = 0; k < inputs.length; k++) await setValue(inputs[k], String(ranges[k][0] + (ranges[k][1] - ranges[k][0]) * combo[k]));
      await page.waitForTimeout(30);
      texts.push(await lab.evaluate(root => [root.innerText, ...[...root.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label'))].join(' ')));
      states++;
    }
  }
  const body = texts.join(' \n ');
  const found = [];
  for (const [task, needles] of Object.entries(tasks)) for (const needle of needles) {
    const at = body.indexOf(needle);
    if (at >= 0) found.push(`${task}: "${needle}" in "…${body.slice(Math.max(0, at - 60), at + needle.length + 30).replace(/\s+/g, ' ')}…"`);
  }
  console.log(JSON.stringify({ labStates: states, leaks: found }, null, 1));
  await ctx.close();
})();

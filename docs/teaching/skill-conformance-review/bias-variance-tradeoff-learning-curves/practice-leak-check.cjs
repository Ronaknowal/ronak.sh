// Practice leak check for the bias–variance lesson.
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node practice-leak-check.cjs <page-url> [profileDir]
// 1. Loads the rendered page and takes the learner text outside the practice section
//    (body, captions, tables, drawing labels and aria descriptions), every details opened.
// 2. Searches it for each task's answer values and distinctive setup phrases, printing each hit in context.
// 3. States lab reach: the prediction ruler holds three equally likely predictions with
//    f = 10 and sigma = 1 fixed; the worlds lab has the fixed design -1, 0, 1.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [url, profile] = process.argv.slice(2);
const tasks = [
  { n: 1, needles: ['demand', 'quarter of the time', 'always predicts 6', '14', '11'], answers: ['14'],
    reach: 'needs probabilities 1/2, 1/4, 1/4, f = 5 and noise variance 3; the ruler has three equally likely dots, f = 10, noise 1' },
  { n: 2, needles: ['spring', '0, 1 and 3', '0.44', '.44', '11/9', '.80'], answers: ['0.44', '.44', '11/9'],
    reach: 'needs the design 0, 1, 3 with probe 2; the worlds lab design is fixed at −1, 0, 1, and an unequal spacing is not a translation of it' },
  { n: 6, needles: ['n=10', 'n = 10', '1.4', '2.6'], answers: ['1.4', '2.6'], reach: 'no lab' },
  { n: 7, needles: ['rain', '0.62', '.62', '0.76', '.76', '0.2404', '0.2992', '0.0588', '0.45'], answers: ['0.2404', '0.2992', '0.0588', '0.45'], reach: 'no lab' },
  { n: 8, needles: ['350', '480', '625', '0.96', '0.4333', '1.04'], answers: ['0.4333', '1.04'], reach: 'no lab' },
];
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = needle => (/^[a-z]/i.test(needle)
  ? new RegExp(`\\b${escape(needle)}\\b`, 'i')
  : new RegExp(`(^|[^0-9.])${escape(needle)}(?![0-9/])`));
(async () => {
  const ctx = profile ? await chromium.launchPersistentContext(profile, { channel: 'msedge' }) : await (await chromium.launch({ channel: 'msedge' })).newContext();
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(800);
  const body = await page.evaluate(() => {
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    const clone = document.querySelector('main').cloneNode(true);
    const p = clone.querySelector('[data-lesson-ending="practice"]'); if (p) p.remove();
    clone.querySelectorAll('.katex-mathml').forEach(e => e.remove());
    const aria = [...clone.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('\n');
    const svgText = [...clone.querySelectorAll('svg text')].map(t => t.textContent).join(' ');
    return clone.innerText + '\n' + aria + '\n' + svgText;
  });
  let leaks = 0;
  for (const task of tasks) {
    const hits = task.needles.filter(needle => pattern(needle).test(body));
    const answerHits = task.answers.filter(value => hits.includes(value));
    if (answerHits.length) leaks += 1;
    console.log(`task ${task.n}: hits outside practice: ${hits.length ? hits.join(' | ') : 'none'}; answer values: ${answerHits.length ? answerHits.join(' | ') : 'none'}; lab reach: ${task.reach}`);
    for (const needle of hits) { const m = pattern(needle).exec(body); console.log(`   "${needle}" in: …${body.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' ')}…`); }
  }
  console.log(leaks ? `answer values found for ${leaks} task(s): read each hit in context above` : 'no answer value found outside the practice section');
  await ctx.close();
})();

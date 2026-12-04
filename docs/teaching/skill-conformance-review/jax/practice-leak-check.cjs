// Practice leak check for the JAX lesson.
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node practice-leak-check.cjs <page-url> [profileDir]
// 1. Loads the rendered page and takes the learner text outside the practice section
//    (body, captions, tables, programme code and output, drawing labels and aria descriptions), every details opened.
// 2. Searches it for each task's answer values and distinctive setup phrases, printing each hit in context.
// 3. States lab reach: the gradient investigation holds the four measurements x = -2, -1, 1, 2 and
//    y = -3, -1, 3, 5 fixed; the cache investigation computes sums of squares of consecutive integers.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [url, profile] = process.argv.slice(2);
const tasks = [
  { n: 'A', needles: ['x = [−1, 1]', 'y = [0, 4]', '2.5', '1.2', '0.4', '1.6', '[−0.8, 1.6]'], answers: ['2.5', '1.6', '[−0.8, 1.6]'],
    reach: 'needs two measurements (−1, 0) and (1, 4); the gradient lab data are fixed at four other measurements' },
  { n: 'B', needles: ['(0, None, None)', '0, None, None', 'candidate', 'ensemble', '[0, 1, 3]', '[1, 3, 7]', '3.5', 'inconsistent sizes', 'w = [1, 2, 3]'], answers: ['(0, None, None)', '0, None, None', '3.5', 'inconsistent sizes'],
    reach: 'needs a stacked tree of three calibrations and the batch x = 0, 1, 3; no lab maps parameters' },
  { n: 'C', needles: ['positive_mean', 'mean of positive', '[−2, 2, 4]', '[−2, 0]', 'jnp.maximum'], answers: ['[−2, 2, 4]', 'jnp.maximum'],
    reach: 'the cache lab sums squares; no lab averages selected entries' },
  { n: 'D', needles: ['counter + 1', 'step counter', 'restored counter', 'decay'], answers: ['counter + 1', 'restored counter'], reach: 'no lab' },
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
  await page.waitForTimeout(1500);
  const body = await page.evaluate(() => {
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    const clone = document.querySelector('main').cloneNode(true);
    const p = clone.querySelector('[data-lesson-ending="practice"]'); if (p) p.remove();
    clone.querySelectorAll('.katex-mathml').forEach(e => e.remove());
    const aria = [...clone.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join('\n');
    const svgText = [...clone.querySelectorAll('svg text')].map(t => t.textContent).join(' ');
    return clone.textContent + '\n' + aria + '\n' + svgText;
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

// Practice leak check for the experiment-tracking lesson.
// Usage: PLAYWRIGHT_PACKAGE=<playwright> node practice-leak-check.cjs <page-url> [profileDir]
// 1. Loads the rendered page and takes the learner text outside the practice section
//    (body, captions, tables, programme code and output, drawing labels and aria descriptions), every details opened.
// 2. Searches it for each task's answer values and distinctive setup phrases, printing each hit in context.
// 3. States lab reach: the budget investigation fixes Run A at batch 2, rate 0.1 and ten updates and lets
//    Run B take batch 1 to 4; the retry investigation offers train/loss or validation/loss, steps 0 and 1,
//    and values 0 to 6 in steps of 0.0025, with one writer.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [url, profile] = process.argv.slice(2);
const tasks = [
  { n: 'A', needles: ['96,000', '76,800', '1.25', '120 valid tokens', '300 valid tokens', '800 sequences', '320 sequences', '16 sequences', 'valid tokens'],
    answers: ['96,000', '76,800', '1.25'],
    reach: 'needs sequences and token lengths; the budget lab counts examples of four fixed rows only' },
  { n: 'B', needles: ['0.412', '0.41187', 'validation/loss_f32', 'loss_f64', 'one writer', 'committed first', 'depends on timing', 'two evaluation workers', 'step 40'],
    answers: ['0.412', '0.41187', 'validation/loss_f32', 'committed first', 'depends on timing'],
    reach: 'needs step 40 and two concurrent writers; the retry lab has steps 0 and 1, one writer, and 0.412 is not a multiple of 0.0025' },
  { n: 'C', needles: ['no longer matches', 'capture time', 'mark the artifact as lost', 'backup or replica', 'damaged bytes', 'partial copy'],
    answers: ['capture time', 'mark the artifact as lost', 'damaged bytes'],
    reach: 'no lab' },
  { n: 'D', needles: ['eight learning rates', 'update 200', 'four of eight', 'stopped-by-rule', 'never made', 'not measured', 'update 1,000'],
    answers: ['stopped-by-rule', 'never made', 'four of eight'],
    reach: 'no lab' },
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

// Practice-leak and rendered-text check for the hidden Markov models lesson.
// node leak-check.cjs <port> [out.json]
// Collects the rendered learner text outside the practice ending, plus the text and
// drawing descriptions of every reachable state of every investigation (every select
// combination, sliders at every step), and searches them for each practice task's
// answers and distinctive setup phrases. Also scans rendered prose for revision or
// authoring words, raw TeX/sub/superscript source, literal null-like words and
// letter–digit run-ons.
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || '7026';
const outFile = process.argv[3];

const practice = {
  1: ['0.362747', '3301/9100', '0.474505', '0.248352', '0.751648', 'Clean, then Walk'],
  2: ['Idle', 'Busy', '0.0945', '0.096', '0.135'],
  3: ['Clean, Clean, Shop', '0.90836', '0.861018', '0.91516'],
  4: ['A→A 0.2', 'A 0.5, B 0.2, C 0.3', 'B→B', 'C→B'],
  5: ['3, 1, 6', 'lengths 3', '12 positions'],
  6: ['cal, op', 'Setup', '1173.6', '509.7', '0.02'],
  7: ['0.875', '0.0837', '0.9375', '0.8789', 'warm-up'],
  9: ['1,037', '1,031', '1,040', '1,014', '1,200'],
  10: ['0.002442', '0.00245', 'standard deviation 3', '0.925', '0.625', '13.33', '2.667', '40/3', '8/3'],
};
const banned = ['original', 'supplied', 'retained', 'preserved', 'witness', 'accepted', 'unchanged', 'fixture', 'drafted',
  'authoring', 'content phase', 'this implementation', 'recorded', 'executed', 'Figure 1', 'figure 7', 'figure 9', 'Drag the drawing',
  'on the left', 'on the right', 'right-hand', 'left-hand'];

(async () => {
  const ctx = await chromium.launchPersistentContext(require('os').tmpdir() + '/hmm-leak-profile', { channel: 'msedge', viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${port}/learn/topic/hidden-markov-models-hmm`, { waitUntil: 'load' });
  for (let i = 0; i < 200; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(800);
  const body = await page.evaluate(() => {
    const main = document.querySelector('main');
    const clone = main.cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending="practice"]').forEach(e => e.remove());
    clone.querySelectorAll('.katex-mathml').forEach(e => e.remove());
    const labels = [...main.querySelectorAll('svg[aria-label]')].filter(s => !s.closest('[data-lesson-ending="practice"]')).map(s => s.getAttribute('aria-label'));
    document.body.appendChild(clone); clone.style.position = 'absolute'; clone.style.left = '-99999px';
    const text = clone.innerText; clone.remove();
    const prose = [...main.querySelectorAll('p, li, figcaption, caption, th, td, dt, dd, summary, h2, h3, label, option')]
      .filter(e => !e.closest('pre, code, .lesson-code, [data-lesson-ending="practice"]'))
      .map(e => { const c = e.cloneNode(true); c.querySelectorAll('.katex, code').forEach(k => k.remove()); return c.textContent; }).join('\n');
    const svgText = [...main.querySelectorAll('svg text')].map(t => t.textContent).join('\n');
    return { text, labels: labels.join('\n'), prose, svgText };
  });
  const states = [];
  const labs = await page.locator('section.lesson-lab').all();
  const grab = async (lab, name) => states.push({ name, text: await lab.evaluate(r => r.innerText + '\n' + [...r.querySelectorAll('svg[aria-label]')].map(s => s.getAttribute('aria-label')).join('\n')) });
  for (let li = 0; li < labs.length; li++) {
    const lab = labs[li];
    await lab.scrollIntoViewIfNeeded();
    const selects = await lab.locator('select').all();
    const ranges = await lab.locator('input[type=range]').all();
    const options = [];
    for (const s of selects) options.push(await s.evaluate(e => [...e.options].map(o => o.value)));
    const combos = options.reduce((acc, list) => acc.flatMap(prefix => list.map(v => [...prefix, v])), [[]]);
    for (const combo of combos) {
      for (let k = 0; k < combo.length; k++) await selects[k].selectOption(combo[k]);
      if (ranges.length) {
        const [min, max, step] = await ranges[0].evaluate(e => [Number(e.min), Number(e.max), Number(e.step)]);
        for (let v = min; v <= max + 1e-9; v += step) {
          await ranges[0].evaluate((e, value) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, String(value)); e.dispatchEvent(new Event('input', { bubbles: true })); }, Number(v.toFixed(4)));
          await grab(lab, `lab${li} ${combo.join(',')} range=${v.toFixed(2)}`);
        }
      } else await grab(lab, `lab${li} ${combo.join(',')}`);
    }
    // the story investigation: every one of the sixteen stories
    const nodes = await lab.locator('[role=button]').all();
    if (nodes.length === 8) {
      for (let code = 0; code < 16; code++) {
        for (let t = 0; t < 4; t++) await nodes[t * 2 + ((code >> t) & 1)].click();
        await grab(lab, `lab${li} story ${code}`);
      }
    }
  }
  const hits = [];
  for (const [task, phrases] of Object.entries(practice)) {
    for (const phrase of phrases) {
      const around = (text, at) => text.slice(Math.max(0, at - 50), at + phrase.length + 50).replace(/\s+/g, ' ');
      for (const source of [body.text, body.labels]) {
        const at = source.indexOf(phrase);
        if (at >= 0) { hits.push({ task, phrase, where: 'body', context: around(source, at) }); break; }
      }
      const state = states.find(s => s.text.includes(phrase));
      if (state) hits.push({ task, phrase, where: state.name, context: around(state.text, state.text.indexOf(phrase)) });
    }
  }
  const words = [];
  for (const word of banned) {
    const re = new RegExp(`(^|[^A-Za-z])${word}([^A-Za-z]|$)`, 'i');
    for (const line of (body.prose + '\n' + body.svgText).split('\n')) if (re.test(line)) words.push({ word, line: line.trim().slice(0, 160) });
  }
  const raw = [];
  for (const line of (body.prose + '\n' + body.svgText).split('\n')) {
    if (/[A-Za-z0-9)]_[A-Za-z0-9{]|\^[{0-9A-Za-z]|\\[a-z]+\{|\$/.test(line)) raw.push(line.trim().slice(0, 160));
    if (/(^|[^A-Za-z])(undefined|null|NaN|Infinity)([^A-Za-z]|$)/.test(line)) raw.push('literal: ' + line.trim().slice(0, 160));
    const runon = line.match(/[a-z][0-9]|[0-9][a-z]{2,}/g);
    if (runon) raw.push('runon? ' + runon.join(' ') + ' :: ' + line.trim().slice(0, 120));
  }
  const result = { states: states.length, practiceHits: hits, revisionWords: words, rawText: [...new Set(raw)] };
  console.log(JSON.stringify({ states: result.states, practiceHits: hits.length, revisionWords: words.length, rawText: result.rawText.length }));
  hits.forEach(h => console.log(' hit', JSON.stringify(h)));
  words.forEach(h => console.log(' word', JSON.stringify(h)));
  result.rawText.forEach(h => console.log(' raw', h));
  if (outFile) fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
  await ctx.close();
})();

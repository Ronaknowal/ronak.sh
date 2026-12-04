// Scan the rendered lesson (everything outside the section-8 practice tasks) for practice answer and setup phrases.
// Lab states are covered separately: the labs cannot hold the practice inputs (see notes printed below).
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const fs = require('fs');
const D = __dirname.replace(/\\/g, '/');
const phrases = {
  A: ['420', '170', '580', '610', '[170, 170, 250]', 'fastest', 'latenc'],
  B: ['90, 50, 70', '[90, 100, 70, 50]', '[100, 90, 70, 50]', 'quits early', 'at most one swap', 'one swap is always enough'],
  C: ['tracker', 'tracked', 'tracke', 'counted trie', 'count test'],
  D: ['lowest-numbered', 'free seat', 'spell', 'username', 'most recently added', 'longest possible prefix', 'two binary searches', 'subtree sizes'],
};
(async () => {
  const ctx = await chromium.launchPersistentContext(D + '/profile32', { channel: 'msedge' });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:5982/learn/topic/heaps-priority-queues-tries', { waitUntil: 'load' });
  await page.waitForSelector('.heap-trie-lesson [data-lesson-exercise]');
  for (let i = 0; i < 200; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  const { body, practice } = await page.evaluate(() => {
    const root = document.querySelector('.heap-trie-lesson');
    const clone = root.cloneNode(true);
    clone.querySelectorAll('[data-lesson-exercise], .dsa-practice').forEach(el => el.remove());
    const practice = [...root.querySelectorAll('[data-lesson-exercise]')].map(el => el.innerText).join('\n');
    // Include SVG text and aria-labels of drawings.
    const aria = [...clone.querySelectorAll('[aria-label]')].map(el => el.getAttribute('aria-label')).join('\n');
    return { body: clone.textContent + '\n' + aria, practice };
  });
  const hits = [];
  for (const [task, list] of Object.entries(phrases)) for (const p of list) if (body.toLowerCase().includes(p.toLowerCase())) hits.push(`${task}: "${p}"`);
  const raw = /[_^{}]|\\[a-z]+/.exec(practice);
  const literal = /\b(undefined|null|NaN|Infinity)\b/.exec(body + practice);
  const result = { leakHits: hits, rawNotationInPractice: raw ? raw[0] : null, literalWords: literal ? literal[0] : null, practiceExcerpt: practice };
  fs.writeFileSync(D + '/leaks.json', JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result, null, 1));
  await ctx.close();
})();

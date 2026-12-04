// node practice-leak-check.cjs <port>: search the rendered lesson outside section 7 (body, captions,
// drawing labels, aria labels, programme output) for each practice task's answers and setup phrases.
// Needs PLAYWRIGHT_PACKAGE. Lab reach is argued in fix-results.json (labs fix unit variances and noise 0.25).
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || '7029';
const phrases = {
  A: ['1.44', '1.712', '2.212', '1.64', 'latent variance 4', 'noise variance 1 ', 'reports 6', 'second instrument'],
  C: ['0.2468', '1.1367', '0.2385', '5.03', '0.984', '−0.8', 'optimizer=None', 'kernel_', 'added uncertainty'],
  D: ['seven-day', '7-day', 'weekly', 'weekday', 'electricity', '27 of the 28', 'lag 7'],
  E: ['dam', 'river', 'changepoint', 'smooth step', 's(x)', 'regime'],
  B: ['k(x,z)=1', 'constant latent'],
};
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  await page.goto(`http://localhost:${port}/learn/topic/gaussian-processes-gp`, { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, 900); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(20); if (d && i > 5) break; }
  await page.waitForTimeout(1500);
  const text = await page.evaluate(() => {
    const root = document.querySelector('.gpf-lesson').cloneNode(true);
    root.querySelectorAll('[data-lesson-ending="practice"], .katex-mathml').forEach((e) => e.remove());
    root.querySelectorAll('details').forEach((d) => d.setAttribute('open', ''));
    const labels = [...root.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' \n ');
    document.body.appendChild(root); root.style.cssText = 'position:absolute;left:-99999px;width:900px';
    const t = root.innerText + ' \n ' + [...root.querySelectorAll('svg text')].map((e) => e.textContent).join(' ') + ' \n ' + labels; root.remove();
    return t;
  });
  const hits = {};
  for (const [task, list] of Object.entries(phrases)) hits[task] = list.filter((p) => text.includes(p)).map((p) => { const i = text.indexOf(p); return `${p} :: …${text.slice(Math.max(0, i - 50), i + 50).replace(/\s+/g, ' ')}…`; });
  console.log(JSON.stringify(hits, null, 1));
  await browser.close();
})();

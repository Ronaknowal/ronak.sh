// List suspicious joined word/number tokens in the rendered lesson text, per drawing.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(base + '/learn/topic/f-divergences-integral-probability-metrics', { waitUntil: 'networkidle' });
  for (let y = 0; y < 200; y++) { await page.mouse.wheel(0, 3000); await page.waitForTimeout(30); }
  const found = await page.evaluate(() => {
    const root = document.querySelector('.divergence-reading');
    const out = {};
    const add = (where, text) => {
      const tokens = text.match(/[A-Za-zα-ωσδμ]{2,}\d[\d.]*|\d[\d.]*[a-z]{3,}|[a-z]\d+\s?and\d|[a-z]{2,}[−-]\d/g) || [];
      for (const t of tokens) (out[where] ||= new Set()).add(t);
    };
    root.querySelectorAll('[data-mechanism]').forEach(fig => {
      add(fig.dataset.mechanism, fig.innerText);
      fig.querySelectorAll('[aria-label]').forEach(n => add(fig.dataset.mechanism + ' aria', n.getAttribute('aria-label')));
      fig.querySelectorAll('svg text').forEach(n => add(fig.dataset.mechanism + ' svg', n.textContent));
    });
    const prose = [...root.querySelectorAll('p, li, h2, h3')].filter(n => !n.closest('[data-mechanism]') && !n.closest('pre'));
    prose.forEach(n => add('prose', n.innerText));
    return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]]));
  });
  console.log(JSON.stringify(found, null, 1));
  await browser.close();
})();

const path = require('path'); const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
(async () => { const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile16'), { channel: 'msedge', viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://127.0.0.1:7020/learn/topic/cross-validation-hyperparameter-tuning'); await page.waitForSelector('.cv-lesson');
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(40); if (d && i > 10) break; }
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  for (const h of await page.$$('.lesson-code-source')) { await h.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); }
  await page.waitForTimeout(2000);
  console.log(JSON.stringify(await page.evaluate(() => ({ codeBlocks: document.querySelectorAll('.cv-lesson .lesson-code[data-code-kind="code"]').length, outputs: document.querySelectorAll('.cv-lesson .lesson-code[data-code-kind="output"]').length, pending: document.querySelectorAll('.lesson-code-source__pending').length, h2: [...document.querySelectorAll('.cv-lesson h2')].map(h => h.id), exercises: document.querySelectorAll('[data-lesson-exercise]').length, figures: document.querySelectorAll('figure.cv-figure').length, labs: document.querySelectorAll('[data-lab]').length, aliases: [...document.querySelectorAll('.cv-anchor')].map(a => a.id) })), null, 1));
  console.log('errors', JSON.stringify(errors)); await ctx.close(); })();

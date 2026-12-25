// node check_changes.cjs <base url> <folder for pictures> : anchors and links of the built page, the lab sentences over all sizes, and pictures of the corrected places.
const { chromium } = require(process.env.PLAYWRIGHT);
const [base, OUT] = process.argv.slice(2);
const places = ['The second counts rows plus columns', 'Later” means that fewer than half of the runs found', 'That is the optimistic start of', 'Read it from the top', 'Two notes on numbers', 'Some care before', 'So both matter', 'did not ignore the fresh pictures', 'With few pictures it is different', 'In the paper’s final setting', 'After the loft the robot', 'This output comes from our first trial', 'ICM only by a little', 'def reset(self, seed=None)'];
(async () => {
  const b = await chromium.launch({ channel: 'msedge', headless: true });
  for (const w of [390, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 } }), errors = [];
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base + '/learn/topic/reward-shaping-intrinsic-motivation-curiosity-rnd', { waitUntil: 'load' });
    await p.waitForSelector('.rsh-lesson');
    for (let i = 0; i < 400; i++) { if (await p.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }) && i > 10) break; await p.waitForTimeout(40); }
    await p.waitForTimeout(1000);
    const wide = when => p.evaluate(t => `${t}: page ${document.documentElement.scrollWidth} of ${innerWidth}; past the edge: ` + [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre, .katex')).slice(0, 5).map(e => e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 50) + ' ' + Math.round(e.getBoundingClientRect().right)).join(' | '), when).then(t => console.log(w, t));
    await wide('as loaded');
    await p.evaluate(() => { document.querySelectorAll('.rsh-lesson details').forEach(d => { d.open = true; }); document.querySelectorAll('header, nav, [class*=section]').forEach(e => { if (['fixed', 'sticky'].includes(getComputedStyle(e).position)) e.style.display = 'none'; }); });
    if (w === 1280) {
      console.log('links\n' + (await p.$$eval('.rsh-lesson a', a => [...new Set(a.map(x => x.getAttribute('href') + '   ' + x.textContent))])).join('\n'));
      console.log('heading ids\n' + (await p.$$eval('.rsh-lesson h2', h => h.map(x => x.id))).join('\n'));
      const { sections } = { sections: (require('fs').readFileSync('src/learn/data/topics/reward-shaping.jsx', 'utf8').match(/export const sections = (\[\[.*\]\]);/) || [])[1] };
      const ids = [...sections.matchAll(/\['([^']+)', '/g)].map(m => m[1]);
      console.log('section anchors without a heading:', await p.evaluate(list => list.filter(i => !document.getElementById(i)), ids));
    }
    await wide('answers open, page bars hidden by this script');
    const lab = p.locator('#rsh-payment-lab');
    let said = 0;
    for (const kind of [0, 1]) {
      await lab.locator('button').nth(kind).click();
      for (let i = 0; i <= 30; i++) {
        await lab.locator('input').evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, (i / 100).toFixed(2));
        await p.waitForTimeout(30);
        const text = await lab.locator('.flow-readout').innerText(), m = text.match(/worth (\d+\.\d+) and stepping away (\d+\.\d+)/);
        if ((Number(m[1]) > Number(m[2])) !== /takes the ring after/.test(text)) console.log('LAB SENTENCE', text);
        said++;
        if (kind === 0 && i === 11) { console.log(text.replace(/\s+/g, ' ')); await lab.screenshot({ path: `${OUT}/c-lab0-${w}.png` }); }
      }
    }
    await p.locator('#rsh-target-lab').screenshot({ path: `${OUT}/c-lab3-${w}.png` });
    for (let k = 0; k < places.length; k++) {
      const h = await p.evaluateHandle(t => { const all = [...document.querySelectorAll('.rsh-lesson p, .rsh-lesson caption, .rsh-lesson pre, .rsh-lesson li')].filter(e => e.textContent.replace(/\s+/g, ' ').includes(t)); const e = all[all.length - 1] || null; return e && (e.closest('.rsh-table') || e); }, places[k]);
      const e = h.asElement();
      if (!e) { console.log('MISSING PLACE', places[k]); continue; }
      await e.screenshot({ path: `${OUT}/c${k}-${w}.png` });
    }
    console.log(w, 'payment sentences', said, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'errors', errors.length);
    await p.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

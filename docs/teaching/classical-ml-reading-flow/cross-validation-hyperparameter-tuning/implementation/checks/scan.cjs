// node scan.cjs <width> : rendered-text scans for the cross-validation page
// select-option clipping, letter/digit and sign run-ons, revision/author words, raw notation,
// literal undefined/NaN, and practice-answer leaks outside the practice section.
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const w = Number(process.argv[2]);
const LEAKS = ['7/12', '19/24', '0.86', '75.6', '76 draws', '3,645', '3645', '405', '540', '0/8', '10.24', '0.1875', '6.75', '(2, 0, 1, 1)', '(0, 1, 0, 3)', '5/9', '[0, 2, 3, 4, 7, 10]', '2, 4, 7, 8, 11, 13, 14, 19', '[4, 8, 14]', '9/14', '39/64', '1/12', '7/48', '1/48', '[0, 1, 1, 0]', '238', 'R = 8', '(6,2)', '(6, 2)', '128', 'body mass will not', 'Uniform(0.1, 0.5)', 'majority class of its training', '[0, 0, 0, 0, 0, 1, 1, 1, 1, 1]', '100 ', 'threshold on the 50'];
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: w, height: 900 });
  await page.goto('http://127.0.0.1:7020/learn/topic/cross-validation-hyperparameter-tuning', { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1500);
  const res = await page.evaluate((LEAKS) => {
    const root = document.querySelector('.cv-lesson');
    const selects = [...root.querySelectorAll('select')].map(s => {
      const cs = getComputedStyle(s), c = document.createElement('canvas').getContext('2d');
      c.font = `${cs.fontSize} ${cs.fontFamily}`;
      const widest = Math.max(...[...s.options].map(o => c.measureText(o.text).width));
      const inner = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 20;
      return { label: (s.labels[0] || {}).textContent, widest: Math.round(widest), inner: Math.round(inner), clipped: widest > inner + 0.5 };
    });
    const BLOCK = /^(P|LI|DIV|SECTION|FIGURE|FIGCAPTION|H2|H3|H4|TD|TH|DT|DD|CAPTION|SUMMARY|DETAILS|BLOCKQUOTE|LABEL|BUTTON|OPTION|SELECT|UL|OL|TABLE|TR|svg|text)$/;
    const textOf = (el, skip) => { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let out = '', lastBlock = null, n;
      while ((n = tw.nextNode())) { const p = n.parentElement; if (!p || p.closest(skip)) continue; if (p.closest('.katex')) { const k = p.closest('.katex'); if (k.dataset.seen) continue; k.dataset.seen = 1; out += ' MATH '; continue; }
        let b = p; while (b && !BLOCK.test(b.tagName)) b = b.parentElement; out += (b === lastBlock ? '' : ' ') + n.textContent; lastBlock = b; }
      document.querySelectorAll('[data-seen]').forEach(k => delete k.dataset.seen); return out.replace(/\s+/g, ' '); };
    const text = textOf(root, 'pre, script, style, svg, .katex-mathml');
    const prose = textOf(root, 'pre, code, script, style, .katex-mathml').replace(/[A-Za-z0-9_.-]+\.(py|json|txt|csv|md)/g, 'FILE');
    const body = textOf(root, 'pre, script, style, [data-lesson-ending="practice"], .katex-mathml');
    const practice = root.querySelector('[data-lesson-ending="practice"]');
    const ctxOf = (t, i, n = 50) => t.slice(Math.max(0, i - n), i + n);
    const all = (t, re) => { const out = []; let m; while ((m = re.exec(t))) out.push(ctxOf(t, m.index, 35)); return out; };
    const runons = [...new Set([...all(text, /[a-z]{2,}\d(?![\d.,/×²³⁰-⁹ₖₙ])/g), ...all(text, /\d[a-z]{3,}/g), ...all(text, /[a-z][,;:][A-Za-z0-9]/g), ...all(text, /\b(and|is|or|of)[+−-]\.?\d/g), ...all(text, /,[0-9]\/[0-9]/g)])];
    const words = ['new', 'original', 'earlier', 'unchanged', 'retained', 'preserved', 'witness', 'supplied', 'accepted', 'fixture', 'author', 'revision'];
    const revision = words.map(wd => [wd, all(text, new RegExp(`\\b${wd}\\b`, 'gi'))]).filter(([, l]) => l.length);
    const notation = [...new Set([...all(prose, /\\[a-zA-Z(\[]/g), ...all(prose, /[A-Za-z]_[{A-Za-z0-9]/g), ...all(prose, /\^[{0-9A-Za-z]/g), ...all(prose, /\$/g)])];
    const literals = ['undefined', 'NaN', 'Infinity', 'null', '[object'].map(k => [k, all(text, new RegExp(`(^|[^A-Za-z])${k.replace('[', '\\[')}([^A-Za-z]|$)`, 'g'))]).filter(([, l]) => l.length);
    const leaks = LEAKS.map(k => [k, all(body, new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))]).filter(([, l]) => l.length);
    return { selects, runons, revision, notation, literals, leaks, practiceFound: Boolean(practice) };
  }, LEAKS);
  fs.writeFileSync(path.join(__dirname, `scan-${w}.json`), JSON.stringify(res, null, 1));
  console.log(w, 'selects', res.selects.length, 'clipped', res.selects.filter(s => s.clipped).length, 'runons', res.runons.length, 'notation', res.notation.length, 'literals', res.literals.length, 'revision words', res.revision.map(([k, l]) => `${k}:${l.length}`).join(' '), 'leak keys', res.leaks.map(([k, l]) => `${k}:${l.length}`).join(' '));
  await ctx.close();
})();

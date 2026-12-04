// node prose.cjs : rendered text scans. Practice answers/setups against the body, figures and lab readouts;
// revision/author words; letter-digit run-ons; raw TeX marks; literal undefined/NaN/Infinity/null.
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const page = await ctx.newPage(); await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('http://localhost:7032/learn/topic/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae', { waitUntil: 'load' });
  for (let i = 0; i < 400; i++) { const d = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(25); if (d && i > 10) break; }
  await page.waitForTimeout(1000);
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  const t = await page.evaluate(() => {
    const practice = document.querySelector('[data-lesson-ending="practice"]');
    const main = document.querySelector('main');
    const clone = main.cloneNode(true);
    clone.querySelectorAll('[data-lesson-ending]').forEach((e) => e.remove());
    clone.querySelectorAll('.katex-mathml').forEach((e) => e.remove());
    const aria = [...main.querySelectorAll('svg[aria-label]')].map((s) => s.getAttribute('aria-label')).join('\n');
    const svgText = [...main.querySelectorAll('svg text')].map((s) => s.textContent).join(' ');
    document.body.appendChild(clone); clone.style.position = 'absolute'; clone.style.left = '-99999px';
    const body = clone.innerText; clone.remove();
    const ex = [...practice.querySelectorAll('[data-lesson-exercise]')].map((e) => e.innerText);
    return { body, aria, svgText, practice: practice.innerText, ex };
  });
  // Lab readouts across every reachable state are collected by emcheck; here we add the default readouts.
  const corpus = [t.body, t.aria, t.svgText].join('\n');
  const probes = {
    1: ['2,000', '65 ', '26/40', '0.65', '14/1,935', '0.007235', '37/80', '0.4625', '0.569231', '11/40', '0.275', 'capacity'],
    2: ['0.9, 0.6 and 0.3', '6.5/9', '0.722222', '34/45', '0.755556', 'moderation'],
    3: ['0.49', '0.51', '0.2401', '0.673345', '0.105361'],
    4: ['[2, 6, 10]', '[5, 6, 7]', '0.90625', '−0.5', '3/32', 'warehouse'],
    5: ['1, 0, 0 and 2', '2, 0, 0, 1', '0.275412', '0.826235', '3.630930', 'NDCG@2'],
    6: ['21/50', '27/50', '0.42', '0.54', '0.1375', '0.916667', '0.833333', '55/400'],
    7: ['[0.9, 0.2, 0.7, 0.8, 0.1, 0.05]', '2/3'],
    8: ['FP + 10FN', '44', '31', '17/3', '5.67'],
  };
  const leaks = {};
  for (const [k, list] of Object.entries(probes)) leaks[k] = list.filter((p) => corpus.includes(p));
  const words = ['new', 'original', 'earlier', 'unchanged', 'retained', 'preserved', 'preserve', 'witness', 'supplied', 'accepted', 'fixture', 'author', 'teaching implementation'];
  const wordHits = {}; for (const wd of words) { const m = t.body.match(new RegExp('[^\\n]{0,50}\\b' + wd + '\\b[^\\n]{0,40}', 'gi')); if (m) wordHits[wd] = m; }
  const all = t.body + '\n' + t.practice;
  const runons = [...all.matchAll(/[A-Za-z]{2,}[0-9][0-9.]*|[0-9]+[A-Za-z]{2,}|[,+][0-9]|is[−-][0-9.]|and\+/g)].map((m) => all.slice(Math.max(0, m.index - 15), m.index + m[0].length + 10).replace(/\n/g, ' '));
  const tex = [...all.matchAll(/[_^{}\\]/g)].map((m) => all.slice(Math.max(0, m.index - 20), m.index + 20).replace(/\n/g, ' '));
  const literal = ['undefined', 'NaN', 'Infinity', 'null'].map((k) => [k, (all.match(new RegExp('[^\\n]{0,40}\\b' + k + '\\b[^\\n]{0,30}', 'g')) || [])]);
  const out = { leaks, wordHits, runons: [...new Set(runons)], tex, literal };
  fs.writeFileSync(path.join(__dirname, 'prose.json'), JSON.stringify(out, null, 1));
  fs.writeFileSync(path.join(__dirname, 'page-text.txt'), all);
  console.log(JSON.stringify(out, null, 1).slice(0, 6000));
  await ctx.close();
})();

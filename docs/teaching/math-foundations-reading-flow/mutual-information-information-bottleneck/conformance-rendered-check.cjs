// Rendered checks for the MI lesson corrections: raw-notation scan of learner text,
// SVG text-overlap and out-of-box scan per figure, and a sweep of the section 5 plane lab.
// usage: node check.cjs <base> <layout desktop|phone|tablet200>
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const [base, layout] = process.argv.slice(2);
const L = { desktop: [1280, 900, null], phone: [390, 844, null], tablet200: [768, 1024, '32px'] }[layout];
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: L[0], height: L[1] } });
  const errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + '/learn/topic/mutual-information-information-bottleneck', { waitUntil: 'networkidle', timeout: 240000 });
  if (L[2]) await p.addStyleTag({ content: `html{font-size:${L[2]} !important}` });
  await p.waitForSelector('[data-mechanism="M57"]', { timeout: 240000 });
  await p.waitForTimeout(800);
  const fresh = await p.evaluate(() => document.body.innerText.includes('information curve') && document.body.innerText.includes('three-mode sensor'));
  const text = await p.evaluate(() => {
    const root = document.querySelector('.information-reading').cloneNode(true);
    root.querySelectorAll('pre, code, .katex, [data-payload], script, style').forEach(n => n.remove());
    const t = root.textContent;
    const hits = [];
    const re = /[A-Za-zα-ωΣ)]_[A-Za-z{(α-ω0-9]|\^[(\-−0-9A-Za-z{]|\\[a-zA-Z]+|[{}]/g;
    let m; while ((m = re.exec(t)) && hits.length < 30) hits.push(t.slice(Math.max(0, m.index - 30), m.index + 20));
    return hits;
  });
  const overlaps = async () => p.evaluate(() => {
    const out = [];
    for (const fig of document.querySelectorAll('[data-mechanism]')) {
      for (const svg of fig.querySelectorAll('.ir-plot svg')) {
        const box = svg.getBoundingClientRect();
        const ts = [...svg.querySelectorAll('text')].map(t => ({ t: t.textContent, r: t.getBoundingClientRect() })).filter(x => x.r.width > 0);
        for (const x of ts) if (x.r.left < box.left - 1 || x.r.right > box.right + 1 || x.r.top < box.top - 1 || x.r.bottom > box.bottom + 1) out.push(`${fig.dataset.mechanism} outside: ${x.t}`);
        for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
          const a = ts[i].r, c = ts[j].r;
          const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
          if (ox > 2 && oy > 2) out.push(`${fig.dataset.mechanism} overlap: "${ts[i].t}" / "${ts[j].t}"`);
        }
      }
    }
    return [...new Set(out)];
  });
  const base0 = await overlaps();
  // sweep the plane lab
  const fig = p.locator('[data-mechanism="M25"]');
  const sweep = [];
  for (const mode of ['constant', 'signal', 'nuisance', 'both', 'noisy']) {
    await fig.locator('select').selectOption(mode);
    for (const beta of ['0', '0.25', '1', '3', '6', '12']) {
      await fig.locator('input[type=range]').first().fill(beta);
      if (mode === 'noisy') for (const n of ['0', '0.25', '0.5']) { await fig.locator('input[type=range]').nth(1).fill(n); (await overlaps()).filter(o => o.startsWith('M25')).forEach(o => sweep.push(`${mode} β${beta} n${n}: ${o}`)); }
      else (await overlaps()).filter(o => o.startsWith('M25')).forEach(o => sweep.push(`${mode} β${beta}: ${o}`));
    }
  }
  const f35 = p.locator('[data-mechanism="M35"]');
  for (const r of ['0.1', '0.3', '0.5', '0.7', '0.9']) for (const d of ['0.05', '0.26', '0.4', '0.6']) {
    await f35.locator('input[type=range]').nth(0).fill(r); await f35.locator('input[type=range]').nth(1).fill(d);
    (await overlaps()).filter(o => o.startsWith('M35')).forEach(o => sweep.push(`M35 r${r} d${d}: ${o}`));
  }
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(JSON.stringify({ layout, fresh, errors, overflow, rawNotation: text, overlaps: base0, sweep: [...new Set(sweep)] }, null, 1));
  await b.close();
})();

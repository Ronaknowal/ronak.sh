// node sweep-bn.cjs <width> <out.json>
// Sweeps every lab of the Bayesian-networks lesson through a grid of states and, in each state:
//  - collects readout, table and drawing text (for the practice-leak check),
//  - measures the smallest drawing label (CSS px, after scaling),
//  - finds drawing text that overlaps other text, a stroke (sampled), or a filled shape that does not contain it,
//  - finds drawing marks outside their svg, page overflow, and the literal words undefined/NaN/null/Infinity.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const path = require('path'); const fs = require('fs');
const [wArg, outFile] = process.argv.slice(2); const W = Number(wArg);
const URL = 'http://localhost:7027/learn/topic/bayesian-networks-causal-graphical-models';

const inspect = () => {
  const res = { texts: [], minLabel: Infinity, minText: '', hits: [], outside: [], bad: [] };
  const roots = [...document.querySelectorAll('main [data-live-exploration], main .bn-figure')]
    .filter(r => !r.parentElement.closest('[data-live-exploration], .bn-figure'));
  const sx = document.documentElement.scrollWidth; if (sx > window.innerWidth + 1) res.bad.push('page overflow ' + sx);
  roots.forEach((root, ri) => {
    const id = root.getAttribute('data-investigation') || ('fig' + ri);
    const txt = root.innerText; res.texts.push([id, txt]);
    if (/\b(undefined|NaN|null|Infinity)\b/.test(txt)) res.bad.push(id + ': literal ' + txt.match(/\b(undefined|NaN|null|Infinity)\b/)[0]);
    root.querySelectorAll('svg').forEach(svg => {
      const sb = svg.getBoundingClientRect();
      const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
      const boxes = texts.map(t => { const b = t.getBoundingClientRect(); return { t, b, s: t.textContent.trim() }; });
      boxes.forEach(({ t, b, s }) => {
        const m = t.getScreenCTM(); const px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1);
        if (px < res.minLabel) { res.minLabel = px; res.minText = s; }
        if (b.left < sb.left - 1 || b.right > sb.right + 1 || b.top < sb.top - 1 || b.bottom > sb.bottom + 1) res.outside.push(id + ': ' + s);
      });
      // trail strokes vs node outlines: a trail must stop clear of every node box (half its width + 1 px)
      const nodeBoxes = [...svg.querySelectorAll('g.bn-node rect')].map(r => r.getBoundingClientRect());
      svg.querySelectorAll('g.bn-trail polyline').forEach(line => {
        const half = parseFloat(line.getAttribute('stroke-width')) / 2;
        const ctm = line.getScreenCTM(); const len = line.getTotalLength();
        for (let k = 0; k <= 60; k++) {
          const p = line.getPointAtLength(len * k / 60); const x = ctm.a * p.x + ctm.c * p.y + ctm.e; const y = ctm.b * p.x + ctm.d * p.y + ctm.f;
          const hit = nodeBoxes.find(b => x > b.left - half - 1 && x < b.right + half + 1 && y > b.top - half - 1 && y < b.bottom + half + 1);
          if (hit) { res.bad.push(`${id}: trail touches a node outline`); break; }
        }
      });
      // text vs text (shrink by 1px to ignore touching halos)
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].b; const c = boxes[j].b;
        if (a.left + 1 < c.right - 1 && c.left + 1 < a.right - 1 && a.top + 2 < c.bottom - 2 && c.top + 2 < a.bottom - 2)
          res.hits.push(`${id}: text "${boxes[i].s}" × text "${boxes[j].s}"`);
      }
      // text vs strokes and fills
      const shapes = [...svg.querySelectorAll('line, polyline, path, polygon, rect, circle')];
      boxes.forEach(({ b, s }) => {
        const inner = { l: b.left + 1.5, r: b.right - 1.5, t: b.top + b.height * 0.22, bt: b.bottom - b.height * 0.22 };
        shapes.forEach(sh => {
          const cs = getComputedStyle(sh);
          const fill = sh.getAttribute('fill') || cs.fill; const stroke = sh.getAttribute('stroke') || cs.stroke;
          const filled = fill && fill !== 'none' && !(cs.fillOpacity === '0');
          const stroked = stroke && stroke !== 'none';
          const sbb = sh.getBoundingClientRect();
          if (sbb.right < inner.l || sbb.left > inner.r || sbb.bottom < inner.t || sbb.top > inner.bt) return;
          const contains = sbb.left <= b.left + 0.5 && sbb.right >= b.right - 0.5 && sbb.top <= b.top + 0.5 && sbb.bottom >= b.bottom - 0.5;
          if (filled && (sh.tagName === 'rect' || sh.tagName === 'circle' || sh.tagName === 'polygon') && !contains) {
            res.hits.push(`${id}: text "${s}" × filled ${sh.tagName}`); return;
          }
          if (!stroked || contains && sh.tagName === 'rect') return;
          // sample the stroke geometry
          let len = 0; try { len = sh.getTotalLength ? sh.getTotalLength() : 0; } catch (e) { len = 0; }
          if (!len) return;
          const ctm = sh.getScreenCTM();
          for (let k = 0; k <= 120; k++) {
            const p = sh.getPointAtLength(len * k / 120); const x = ctm.a * p.x + ctm.c * p.y + ctm.e; const y = ctm.b * p.x + ctm.d * p.y + ctm.f;
            if (x > inner.l && x < inner.r && y > inner.t && y < inner.bt) { res.hits.push(`${id}: text "${s}" × stroke ${sh.tagName}`); break; }
          }
        });
      });
    });
  });
  return res;
};

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge', viewport: { width: W, height: 900 } });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load', timeout: 240000 });
  for (let i = 0; i < 200; i++) { await page.evaluate(() => window.scrollBy(0, window.innerHeight)); await page.waitForTimeout(20); }
  await page.waitForTimeout(400);
  const states = []; const hits = new Set(); const outside = new Set(); const bad = new Set(); const texts = new Set();
  let minLabel = Infinity; let minWhere = '';
  const record = async name => {
    await page.waitForTimeout(40);
    const r = await page.evaluate(inspect);
    r.hits.forEach(h => hits.add(h)); r.outside.forEach(h => outside.add(h)); r.bad.forEach(h => bad.add(name + ' ' + h));
    r.texts.forEach(([id, t]) => texts.add(id + '\u0001' + t));
    if (r.minLabel < minLabel) { minLabel = r.minLabel; minWhere = name + ': ' + r.minText; }
    states.push(name);
  };
  await record('default');
  const lab = id => page.locator(`[data-investigation="${id}"]`);
  // world figure: every single toggle and a few combinations
  { const boxes = lab('bn-world').locator('.bn-toggles input');
    const n = await boxes.count();
    for (let i = 0; i < n; i++) { await boxes.nth(i).click(); await record('world toggle ' + i); }
    for (let i = 0; i < n; i++) { await boxes.nth(i).click(); }
    await record('world all flipped back'); }
  // elimination steps
  { const buttons = lab('bn-elimination').locator('.bn-controls button');
    await buttons.nth(0).click(); await record('elim start');
    await buttons.nth(2).click(); await record('elim step1');
    await buttons.nth(2).click(); await record('elim step2'); }
  // evidence: all 81 states
  { const groups = lab('bn-evidence').locator('select');
    const opts = ['unknown', '0', '1'];
    for (let code = 0; code < 81; code++) {
      const digits = [0, 1, 2, 3].map(k => Math.floor(code / 3 ** k) % 3);
      for (let g = 0; g < 4; g++) await groups.nth(g).selectOption(opts[digits[g]]);
      await record('evidence ' + digits.map(d => opts[d]).join(','));
    } }
  // paths: 2 graphs × 4 pairs × observed subsets
  { const L = lab('bn-paths'); const selects = L.locator('select');
    for (const g of ['alarm', 'route']) for (const pair of ['B-E', 'J-M', 'B-M', 'E-J']) {
      await selects.nth(0).selectOption(g); await selects.nth(1).selectOption(pair);
      const boxes = L.locator('.bn-toggles input');
      const n = await boxes.count();
      const enabled = []; for (let i = 0; i < n; i++) if (await boxes.nth(i).isEnabled()) enabled.push(i);
      for (let mask = 0; mask < 2 ** enabled.length; mask++) {
        for (let k = 0; k < enabled.length; k++) {
          const want = Boolean(mask & (1 << k)); const box = boxes.nth(enabled[k]);
          if ((await box.isChecked()) !== want) await box.click();
        }
        await record(`paths ${g} ${pair} mask ${mask}`);
      }
      for (const i of enabled) { if (await boxes.nth(i).isChecked()) await boxes.nth(i).click(); }
    } }
  // blanket: every focus
  { const sel = lab('bn-blanket').locator('select');
    for (const f of ['B', 'E', 'A', 'J', 'M']) { await sel.selectOption(f); await record('blanket ' + f); } }
  // measurements: every specimen with none, all, and each single measurement; plus all subsets on the first two specimens
  { const L = lab('bn-measurements'); const sel = L.locator('select'); const boxes = L.locator('.bn-toggles input');
    const ids = await sel.locator('option').evaluateAll(o => o.map(x => x.value));
    for (const [si, id] of ids.entries()) {
      await sel.selectOption(id);
      const masks = si < 2 ? [...Array(16).keys()] : [0, 1, 2, 4, 8, 15];
      for (const mask of masks) {
        for (let k = 0; k < 4; k++) { const want = Boolean(mask & (1 << k)); if ((await boxes.nth(k).isChecked()) !== want) await boxes.nth(k).click(); }
        await record(`measure ${id} mask ${mask}`);
      }
    } }
  // backdoor: 2 graphs × 4 sets
  { const groups = lab('bn-backdoor').locator('.bn-segmented');
    for (let g = 0; g < 2; g++) for (let s = 0; s < 4; s++) {
      await groups.nth(0).locator('button').nth(g).click(); await groups.nth(1).locator('button').nth(s).click();
      await record(`backdoor ${g} ${s}`);
    } }
  // intervention: sliders at 0, 1/4, 1/2, 3/4, 1 each (typed into the number twins)
  { const nums = lab('bn-intervention').locator('input[type="number"]');
    for (const a of [0, 0.25, 0.5, 0.75, 1]) for (const b of [0, 0.25, 0.5, 0.75, 1]) {
      await nums.nth(0).fill(String(a)); await nums.nth(1).fill(String(b));
      await record(`intervention ${a} ${b}`);
    } }
  const out = { W, states: states.length, minLabel: Number(minLabel.toFixed(2)), minWhere, hits: [...hits], outside: [...outside], bad: [...bad], errors };
  fs.writeFileSync(outFile, JSON.stringify({ ...out, texts: [...texts] }, null, 1));
  console.log(JSON.stringify(out, null, 1).slice(0, 6000));
  await ctx.close();
})();

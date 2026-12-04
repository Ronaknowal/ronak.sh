// node sweep.cjs <outdir> : drives every lab state (kernel lab: all action sequences of length <= 3 from the opening,
// plus named sequences; streams and provenance: every select combination) at 390 and 768 px with 32 px text.
// Per state: page overflow, svg marks outside the viewBox, literal undefined/null/NaN/Infinity, smallest svg label.
const fs = require('fs'); const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const out = process.argv[2];
const URL = 'http://localhost:5972/learn/topic/reproducible-notebooks-experiment-structure';
const PROBE = (root) => {
  const svg = root.querySelector('svg.nbd-svg'); const m = svg.getScreenCTM(); const vb = svg.viewBox.baseVal;
  const l = m.e, t = m.f, r = m.a * vb.width + m.e, b = m.d * vb.height + m.f;
  const outside = [...svg.querySelectorAll('text, rect, path, circle')].filter(el => { const q = el.getBoundingClientRect(); return (q.width || q.height) && (q.left < l - 1 || q.right > r + 1 || q.top < t - 1 || q.bottom > b + 1); }).map(el => el.tagName + ':' + (el.textContent || '').slice(0, 20));
  const textOver = [...svg.querySelectorAll('text')].filter(el => { const q = el.getBoundingClientRect(); return q.right > r + 1; }).map(e => e.textContent);
  const minPx = Math.min(...[...svg.querySelectorAll('text')].map(el => parseFloat(getComputedStyle(el).fontSize) * m.a));
  const text = root.innerText;
  return { doc: document.documentElement.scrollWidth, vw: innerWidth, outside, textOver, minPx: +minPx.toFixed(1), bad: (text.match(/\b(undefined|null|NaN|Infinity)\b/g) || []), readout: (root.querySelector('.nbd-readout') || {}).innerText };
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'profile32'), { channel: 'msedge' });
  const problems = []; let states = 0; const errors = [];
  for (const [w, h] of [[390, 844], [768, 1024]]) {
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); page.on('console', mm => { if (mm.type() === 'error') errors.push(mm.text()); });
    await page.setViewportSize({ width: w, height: h });
    await page.goto(URL, { waitUntil: 'load' });
    for (let i = 0; i < 300; i++) { const done = await page.evaluate(() => { window.scrollBy(0, window.innerHeight); return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2; }); await page.waitForTimeout(30); if (done) break; }
    const check = async (id, label, shot) => {
      const root = await page.$(`section[data-investigation="${id}"]`);
      const r = await root.evaluate(PROBE); states++;
      if (r.doc > r.vw || r.outside.length || r.textOver.length || r.bad.length || r.minPx < 12) problems.push({ w, id, label, ...r });
      if (shot) { await root.scrollIntoViewIfNeeded(); await page.waitForTimeout(80); await root.screenshot({ path: path.join(out, `${w}-${id}-${label.replace(/[^a-z0-9]+/gi, '_')}.png`) }); }
      return r;
    };
    // kernel lab
    await page.waitForSelector('section[data-investigation="notebook-provenance"]', { timeout: 30000 });
    const kernel = await page.$('section[data-investigation="notebook-kernel"]');
    const btn = async (name) => (await kernel.$(`button:has-text("${name}")`)).click();
    const acts = ['Run inputs', 'Run calculate', 'Run display', 'Restart kernel', 'edit2', 'edit5'];
    const doAct = async (a) => { if (a.startsWith('edit')) await (await kernel.$('select')).selectOption(a.slice(4)); else await btn(a); };
    const seqs = [[]]; for (const a of acts) { seqs.push([a]); for (const b2 of acts) { seqs.push([a, b2]); for (const c of acts) seqs.push([a, b2, c]); } }
    const named = { 'restart-calculate': ['Restart kernel', 'Run calculate'], 'restart-display': ['Restart kernel', 'Run display'], 'all-current': ['Run inputs', 'Run calculate', 'Run display'] };
    for (const seq of seqs) { await btn('Reset'); for (const a of seq) await doAct(a); await check('notebook-kernel', seq.join('>') || 'open', false); }
    await btn('Reset'); await check('notebook-kernel', 'opening', true);
    for (const [name, seq] of Object.entries(named)) { await btn('Reset'); for (const a of seq) await doAct(a); await check('notebook-kernel', name, w === 390); }
    // streams lab
    const streams = await page.$('section[data-investigation="notebook-streams"]'); const ss = await streams.$$('select');
    for (const a of ['false', 'true']) for (const b2 of ['false', 'true']) { await ss[0].selectOption(a); await ss[1].selectOption(b2); await check('notebook-streams', `sep-${a}-extra-${b2}`, a === 'true' && b2 === 'true'); }
    // provenance lab
    const prov = await page.$('section[data-investigation="notebook-provenance"]'); const ps = await prov.$$('select');
    for (const a of ['none', 'sameMean', 'data', 'offset', 'code']) for (const b2 of ['false', 'true']) { await ps[0].selectOption(a); await ps[1].selectOption(b2); await check('notebook-provenance', `${a}-${b2}`, (a === 'data' && b2 === 'false') || (a === 'sameMean' && b2 === 'true')); }
    await page.close();
  }
  await ctx.close();
  fs.writeFileSync(path.join(out, 'sweep.json'), JSON.stringify({ states, problems, errors }, null, 1));
  console.log('states', states, 'problems', problems.length, 'errors', errors.length);
  for (const p of problems.slice(0, 10)) console.log(JSON.stringify(p));
})();

// Distance from every lab control to every element it changes. node control-distance.cjs <outDir>; needs PLAYWRIGHT_PACKAGE and port 7360.
// An element is any paragraph of the lab, the whole drawing, and every part of the drawing; it counts as changed when its markup or text differs.
// Distance: free height between the nearest edges, compared with the height of the screen.
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
(async () => {
  let over = 0;
  for (const [font, width, height] of [[16, 390, 844], [32, 390, 844], [32, 768, 1024], [32, 1280, 800]]) {
    const profile = path.join(process.argv[2], 'profile' + font);
    fs.mkdirSync(path.join(profile, 'Default'), { recursive: true });
    fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({ webkit: { webprefs: { default_font_size: font } } }));
    const ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge', viewport: { width, height } }), page = await ctx.newPage();
    await page.goto('http://localhost:7360/learn/topic/sentence-transformers-dense-retrieval-e5-gte-bge', { waitUntil: 'load' });
    for (let i = 0; i < 300 && !(await page.locator('#st-judge-lab').count()); i++) await page.waitForTimeout(100);
    await page.locator('#st-judge-lab').scrollIntoViewIfNeeded(); await page.waitForTimeout(1000);
    const root = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    for (const id of ['st-push-lab', 'st-judge-lab']) {
      const worst = await page.evaluate(async id => {
        const lab = document.getElementById(id), wait = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 15)));
        const parts = () => [...lab.querySelectorAll('p')].map(e => [e.className || e.textContent.split(':')[0].slice(0, 16), e]).concat([...lab.querySelectorAll('.st-canvas svg, .st-canvas svg > g > *, .st-canvas svg > g > g > *')].map((e, i) => [i ? 'drawing part ' + (e.textContent.slice(0, 12) || e.tagName) : 'drawing', e]));
        const snap = () => parts().map(([n, e]) => [n, e.outerHTML, e.getBoundingClientRect()]);
        const set = (e, v) => { Object.getOwnPropertyDescriptor(e.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
        const paragraphs = lab.querySelectorAll('p').length, out = {}, controls = () => [...lab.querySelectorAll('select, input[type=range], button')];
        const act = async (i, v) => {
          const before = snap(), c = controls()[i], label = c.tagName === 'BUTTON' ? 'button ' + c.textContent : c.tagName === 'SELECT' ? 'menu' : 'slider';
          if (c.tagName === 'BUTTON') c.click(); else set(c, v);
          await wait();
          const r = controls()[i].getBoundingClientRect(), now = snap();
          now.forEach(([n, html, b], k) => { if (k < paragraphs ? before[k][1] === html : before.some(x => x[1] === html)) return; const d = Math.round(Math.max(0, b.top - r.bottom, r.top - b.bottom)), key = label + ' -> ' + n; out[key] = Math.max(out[key] || 0, d); });
        };
        const steps = e => e.tagName === 'SELECT' ? [...e.options].map(o => o.value) : ['2', '3', '4', '5', '6', '1'];
        const all = controls();
        for (let q = 0; q < (id === 'st-push-lab' ? 3 : 1); q++) {
          if (id === 'st-push-lab') await act(0, String(q));
          for (let i = 0; i < all.length; i++) {
            if (all[i].tagName !== 'BUTTON') continue;
            await act(i);
            for (let j = 0; j < all.length; j++) if (all[j].tagName === 'INPUT') for (const v of steps(all[j])) await act(j, v);
            if (id === 'st-push-lab') { for (const v of [...steps(all[0]), String(q)]) await act(0, v); }
          }
        }
        return Object.entries(out).sort((a, b) => b[1] - a[1]);
      }, id);
      const bad = worst.filter(x => x[1] > height); over += bad.length;
      console.log(`${width}/${font} root ${root} screen ${height} ${id}: ${worst.length} pairs, over: ${bad.length}; widest: ${worst.slice(0, 7).map(x => x.join(' ')).join(' | ')}`);
    }
    await ctx.close();
  }
  console.log(over ? over + ' distances over one screen' : 'every distance is within one screen');
})();

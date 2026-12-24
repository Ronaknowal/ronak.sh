const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ channel: 'msedge', headless: true });
  for (const mode of ['ok', 'missing', 'throws', 'suspended']) {
    const p = await b.newPage({ viewport: { width: 390, height: 900 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => {
      const A = window.AudioContext;
      if (m === 'missing') { window.AudioContext = undefined; window.webkitAudioContext = undefined; }
      if (m === 'throws') window.AudioContext = window.webkitAudioContext = function () { throw new Error('no'); };
      if (m === 'suspended') { A.prototype.resume = () => Promise.reject(new Error('refused')); Object.defineProperty(A.prototype, 'state', { get: () => 'suspended' }); }
    }, mode);
    await p.goto('http://localhost:7395/learn/topic/any-to-any-models-unified-multimodal-generation');
    await p.waitForSelector('.aa-play button');
    const play = [];
    for (const x of await p.$$('.aa-lesson button')) if (/play|stop/i.test(await x.innerText())) play.push(x);
    const texts = async () => { const t = []; for (const x of play) t.push(await x.evaluate(e => e.parentElement.innerText.slice(-160))); return JSON.stringify(t); };
    await play[0].click(); await p.waitForTimeout(500); const first = await texts();
    await play[1].click(); await p.waitForTimeout(400);
    console.log(mode, first, await texts(), errs);
    await p.close();
  }
  await b.close();
})();

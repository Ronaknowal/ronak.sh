// node mix_distance.cjs <base url> <folder> : mix lab, gaps between every control (typed cells too) and every table and text it changes, 32 px font
const { chromium } = require(process.env.PLAYWRIGHT);
const path = require('path');

function worstGaps(lab) {
  const box = e => e.getBoundingClientRect();
  const gap = (a, b) => Math.max(0, b.top - a.bottom, a.top - b.bottom);
  const things = [...lab.querySelectorAll('.mar-fit'), lab.querySelector('.flow-readout')].map(box);
  const worst = q => Math.round(Math.max(...[...lab.querySelectorAll(q)].map(box).flatMap(c => things.map(t => gap(c, t)))));
  return `typed cells ${worst('.mar-fits input')}, controls ${worst('.flow-controls input, .flow-controls button')}`;
}

async function main() {
  for (const [width, height] of [[390, 844], [768, 1024], [1280, 900]]) {
    const ctx = await chromium.launchPersistentContext(path.join(process.argv[3], `profile32-${width}`), { channel: 'msedge', headless: true, viewport: { width, height } });
    const page = await ctx.newPage();
    await page.goto(process.argv[2] + '/learn/topic/multi-agent-rl-marl');
    await page.waitForSelector('.mar-fits');
    await page.waitForTimeout(800);
    const lab = (await page.$$('.mar-lesson .flow-lab'))[2];
    await lab.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const font = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
    console.log(width, font, 'all equally:', await lab.evaluate(worstGaps), 'window', height);
    await (await lab.$('button:has-text("around")')).click();
    await page.waitForTimeout(300);
    console.log(width, font, 'around the pair:', await lab.evaluate(worstGaps), 'window', height);
    await lab.screenshot({ path: path.join(process.argv[3], `mix-${width}.png`) });
    await ctx.close();
  }
}
main();

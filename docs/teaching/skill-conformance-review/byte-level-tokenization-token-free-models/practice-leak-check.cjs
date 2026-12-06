// Practice leak check: node practice-leak-check.cjs <port>
// Loads the built lesson, reads every learner-visible text outside the practice section
// (prose, captions, drawing labels, readouts, default lab states and the patch-lab sweep)
// and reports any practice setup or answer phrase that appears there.
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE);
const port = process.argv[2] || "7102";
const needles = {
  "practice 2": ["F0 9F 98", "9F 98", "98 80", "😀", "1F600", "3, 1, 0", "grinning"],
  "practice 3": ["E4 B8 AD D0", "AD D0", "D0 B6", "中ж", "E4 B8], [AD"],
  "practice 4": ["211", "185", "232", "192", "2,211", "2, 211", "3 + 5", "ж", "好", "E5 A5"],
};
(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`http://localhost:${port}/learn/topic/byte-level-tokenization-token-free-models`, { waitUntil: "load" });
  for (let i = 0; i < 300; i++) {
    const done = await page.evaluate(() => { scrollBy(0, innerHeight); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; });
    await page.waitForTimeout(60);
    if (done && i > 10) break;
  }
  await page.waitForTimeout(800);
  const bodyText = () => page.evaluate(() => {
    const main = document.querySelector("main").cloneNode(true);
    main.querySelectorAll("[data-lesson-ending='practice'], pre, code[class*=language]").forEach((n) => n.remove());
    return main.innerText + "\n" + [...main.querySelectorAll("[aria-label]")].map((n) => n.getAttribute("aria-label")).join("\n");
  });
  const texts = [await bodyText()];
  // Patch lab grid sweep: every position x probability {.5,.75,.9,1} x threshold {0,.25,.5,.75,1}.
  const lab = page.locator("[data-lab='byte-entropy-patches']");
  const select = lab.locator("select");
  const ranges = lab.locator("input[type=range]");
  for (let pos = 0; pos < 8; pos++) {
    await select.selectOption(String(pos));
    for (const p of ["0.5", "0.75", "0.9", "1"]) {
      await ranges.nth(0).fill(p);
      for (const t of ["0", "0.25", "0.5", "0.75", "1"]) {
        await ranges.nth(1).fill(t);
        texts.push(await lab.innerText());
      }
    }
  }
  const all = texts.join("\n");
  let hits = 0;
  for (const [practice, list] of Object.entries(needles)) {
    for (const needle of list) {
      if (all.includes(needle)) { hits += 1; console.log(`HIT ${practice}: "${needle}"`); }
    }
  }
  console.log(hits ? `${hits} hits` : "no practice phrase outside the practice section");
  await browser.close();
})();

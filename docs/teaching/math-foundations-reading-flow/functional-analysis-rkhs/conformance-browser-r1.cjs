// Rendered checks for the skill-conformance corrections (round 1).
// Usage: node conformance-browser-r1.cjs BASE_URL OUT_DIR [--no-shots]
// At 1280x900, 390x844 and 768x1024 with 200% root text it records: scrolling display
// equations, SVG label size against prose size, SVG text overlaps and text outside its
// SVG, marks outside the SVG, raw notation and undefined/NaN words in rendered text,
// page overflow, console errors, and a full sweep of every lab control. It writes the
// rendered body text (practice excluded) for the practice leak scan, screenshots and
// conformance-browser-r1.json.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PACKAGE || 'C:/Users/ronak/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

const [base, out] = process.argv.slice(2);
const shots = !process.argv.includes('--no-shots');
fs.mkdirSync(out, { recursive: true });
const route = '/learn/topic/functional-analysis-rkhs';
const layouts = [
  { name: 'desktop-1280', width: 1280, height: 900, root: null },
  { name: 'phone-390', width: 390, height: 844, root: null },
  { name: 'tablet-768-200pct', width: 768, height: 1024, root: '200%' },
];
const ids = ['FA-F01', 'FA-F02', 'FA-F02a', 'FA-F03', 'FA-L1', 'FA-F04', 'FA-F05', 'FA-F06', 'FA-F07', 'FA-L2', 'FA-F08', 'FA-L3', 'FA-L4', 'FA-F09', 'FA-L5', 'FA-F10', 'FA-L6', 'FA-L7', 'FA-L8', 'FA-F11'];

// Geometry scan inside one root: text overlaps, text or marks outside each SVG, label sizes.
function scan(root) {
  const res = { overlaps: [], textOutside: [], marksOutside: [], labelPx: [] };
  root.querySelectorAll('svg').forEach((svg, si) => {
    const box = svg.getBoundingClientRect();
    if (box.width === 0) return;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t: t.textContent, r: t.getBoundingClientRect(), px: parseFloat(getComputedStyle(t).fontSize) * (box.width / svg.viewBox.baseVal.width) }));
    texts.forEach(a => {
      res.labelPx.push(a.px);
      if (a.r.left < box.left - 1 || a.r.right > box.right + 1 || a.r.top < box.top - 1 || a.r.bottom > box.bottom + 1) res.textOutside.push({ svg: si, text: a.t });
    });
    for (let i = 0; i < texts.length; i += 1) for (let j = i + 1; j < texts.length; j += 1) {
      const a = texts[i].r, b = texts[j].r;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 1.5 && h > 2.5) res.overlaps.push({ svg: si, a: texts[i].t, b: texts[j].t });
    }
    svg.querySelectorAll('path, line, circle, rect').forEach(m => {
      if (m.closest('marker, defs')) return;
      const r = m.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.left < box.left - 3 || r.right > box.right + 3 || r.top < box.top - 3 || r.bottom > box.bottom + 3) res.marksOutside.push({ svg: si, tag: m.tagName, cls: m.getAttribute('class') });
    });
  });
  return res;
}

async function holderOf(page, id) {
  const mech = page.locator(`[data-mechanism="${id}"]`).first();
  const lab = mech.locator('xpath=ancestor::section[contains(@class,"flow-lab")]');
  return (await lab.count()) ? lab.first() : mech;
}

async function setRange(input, value) {
  await input.evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(el, String(v));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const receipt = { base, route, layouts: {} };
  for (const layout of layouts) {
    const page = await browser.newPage({ viewport: { width: layout.width, height: layout.height }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await page.waitForSelector('.functional-analysis-lesson [data-mechanism="FA-F11"]', { timeout: 60000 });
    // Keep the sticky site header out of figure screenshots.
    await page.addStyleTag({ content: 'body > div header, header { position: static !important; }' });
    if (layout.root) await page.evaluate(root => { document.documentElement.style.fontSize = root; }, layout.root);
    await page.waitForTimeout(700);
    const rec = await page.evaluate(scanSrc => {
      const scanFn = new Function(`return (${scanSrc})`)();
      const lesson = document.querySelector('.functional-analysis-lesson');
      const prosePx = parseFloat(getComputedStyle(lesson.querySelector('p')).fontSize);
      const equations = [...lesson.querySelectorAll('.katex-display')].map((el, i) => ({ i, scroll: el.scrollWidth, client: el.clientWidth, text: el.querySelector('.katex-mathml annotation')?.textContent.slice(0, 60) })).filter(e => e.scroll > e.client + 1);
      const walker = document.createTreeWalker(lesson, NodeFilter.SHOW_TEXT);
      const body = []; const practice = []; const all = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (el.closest('pre, script, style, .katex-mathml')) continue;
        all.push(n.textContent);
        if (el.closest('[data-lesson-ending="practice"]')) practice.push(n.textContent); else body.push(n.textContent);
      }
      const visible = all.join(' ');
      const outsideCode = [...lesson.querySelectorAll('*')].filter(e => !e.closest('pre, code, .katex, script, style')).length;
      const raw = [];
      const nonCode = [];
      const w2 = document.createTreeWalker(lesson, NodeFilter.SHOW_TEXT);
      for (let n = w2.nextNode(); n; n = w2.nextNode()) { if (!n.parentElement.closest('pre, code, .katex, script, style')) nonCode.push(n.textContent); }
      const plain = nonCode.join(' ');
      for (const re of [/[A-Za-z0-9)][_^][A-Za-z0-9{(]/g, /\\[a-zA-Z]+/g, /[{}]/g]) for (const m of plain.matchAll(re)) { const ctx = plain.slice(Math.max(0, m.index - 25), m.index + 25); if (!/_library|\{f ∈ W₂¹|\{p, wiggle\}/.test(ctx)) raw.push(ctx); }
      const words = [...visible.matchAll(/\b(undefined|null(?! space)|NaN|Infinity)\b/g)].map(m => visible.slice(Math.max(0, m.index - 30), m.index + 30));
      const g = scanFn(lesson);
      const sizes = g.labelPx.sort((a, b) => a - b);
      return {
        prosePx, equations, raw, words, outsideCode,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        svgOverflow: [...lesson.querySelectorAll('.fa-panels, figure')].filter(e => e.scrollWidth > e.clientWidth + 1).length,
        labelMinPx: sizes[0], labelMedianPx: sizes[Math.floor(sizes.length / 2)], labelMinRatio: sizes[0] / prosePx, labelMedianRatio: sizes[Math.floor(sizes.length / 2)] / prosePx,
        overlaps: g.overlaps, textOutside: g.textOutside, marksOutside: g.marksOutside,
        bodyText: body.join(' '), practiceText: practice.join(' ')
      };
    }, scan.toString());
    fs.writeFileSync(path.join(out, `body-${layout.name}.txt`), rec.bodyText);
    fs.writeFileSync(path.join(out, `practice-${layout.name}.txt`), rec.practiceText);
    delete rec.bodyText; delete rec.practiceText;
    rec.errors = errors;
    // Per-figure scan and screenshots.
    rec.figures = {};
    for (const id of ids) {
      const holder = await holderOf(page, id);
      await holder.scrollIntoViewIfNeeded();
      const g = await holder.evaluate((el, src) => new Function(`return (${src})`)()(el), scan.toString());
      rec.figures[id] = { overlaps: g.overlaps.length, textOutside: g.textOutside.length, marksOutside: g.marksOutside.length, detail: [...g.overlaps, ...g.textOutside, ...g.marksOutside].slice(0, 6) };
      if (shots) await holder.screenshot({ path: path.join(out, `${layout.name}-${id}.png`) });
    }
    // Sweep every lab control across its full range.
    rec.sweep = [];
    const labs = page.locator('.functional-analysis-lesson section.flow-lab');
    const labCount = await labs.count();
    for (let li = 0; li < labCount; li += 1) {
      const lab = labs.nth(li);
      const mech = await lab.locator('[data-mechanism]').first().getAttribute('data-mechanism');
      const ranges = lab.locator('input[type=range]');
      const buttons = lab.locator('.flow-choice button');
      const nb = await buttons.count();
      const choiceStates = nb ? Array.from({ length: nb }, (_, i) => i) : [null];
      for (const bi of choiceStates) {
        if (bi !== null) await buttons.nth(bi).click();
        const nr = await ranges.count();
        for (let ri = 0; ri < nr; ri += 1) {
          const input = ranges.nth(ri);
          const [min, max, step] = await input.evaluate(el => [Number(el.min), Number(el.max), Number(el.step) || 0.01]);
          const count = Math.round((max - min) / step);
          const stride = Math.max(1, Math.round(count / 40));
          const values = [];
          for (let k = 0; k <= count; k += stride) values.push(+(min + k * step).toFixed(6));
          if (values[values.length - 1] !== max) values.push(max);
          for (const v of values) {
            await setRange(input, v);
            const g = await lab.evaluate((el, src) => {
              const r = new Function(`return (${src})`)()(el);
              const text = el.innerText;
              return { o: r.overlaps, t: r.textOutside, m: r.marksOutside, bad: /\b(undefined|null|NaN|Infinity)\b/.test(text) };
            }, scan.toString());
            if (g.o.length || g.t.length || g.m.length || g.bad) rec.sweep.push({ lab: mech, choice: bi, range: ri, value: v, overlaps: g.o.slice(0, 3), textOutside: g.t.slice(0, 3), marksOutside: g.m.length, bad: g.bad });
            if (shots && (v === values[0] || v === max)) await lab.screenshot({ path: path.join(out, `${layout.name}-${mech}-c${bi}-r${ri}-${v === max ? 'max' : 'min'}.png`) });
          }
          await lab.locator('.fa-reset').first().click().catch(() => {});
        }
        if (bi !== null && !nr) {
          const g = await lab.evaluate((el, src) => new Function(`return (${src})`)()(el), scan.toString());
          if (g.overlaps.length || g.textOutside.length || g.marksOutside.length) rec.sweep.push({ lab: mech, choice: bi, overlaps: g.overlaps.slice(0, 3), textOutside: g.textOutside.slice(0, 3), marksOutside: g.marksOutside.length });
          if (shots) await lab.screenshot({ path: path.join(out, `${layout.name}-${mech}-c${bi}.png`) });
        }
      }
    }
    rec.errorsAfterSweep = errors.slice();
    receipt.layouts[layout.name] = rec;
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, 'conformance-browser-r1.json'), JSON.stringify(receipt, null, 1));
  for (const [name, r] of Object.entries(receipt.layouts)) {
    const figIssues = Object.entries(r.figures).filter(([, f]) => f.overlaps || f.textOutside || f.marksOutside).map(([id, f]) => `${id}:${f.overlaps}/${f.textOutside}/${f.marksOutside}`);
    console.log(name, 'eqScroll', r.equations.length, 'pageOverflow', r.pageOverflow, 'figOverflow', r.svgOverflow, 'labelMin', r.labelMinPx?.toFixed(1), 'ratioMin', r.labelMinRatio?.toFixed(2), 'ratioMed', r.labelMedianRatio?.toFixed(2), 'raw', r.raw.length, 'words', r.words.length, 'errors', r.errors.length, 'figIssues', figIssues.join(' '), 'sweepIssues', r.sweep.length);
  }
})();

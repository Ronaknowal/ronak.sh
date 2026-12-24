// Operates every control and measures it to each element whose content changed: gap to the nearest edge, and span end to end.
import { createRequire } from 'module'; import fs from 'fs'; import os from 'os'; import path from 'path'; const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/ronak/projects/career-ops/node_modules/playwright');
const H = { 390: 844, 768: 1024 };
for (const width of [390, 768]) { const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'xlgap')); fs.mkdirSync(prof + '/Default'); fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ webkit: { webprefs: { default_font_size: 32 } } }));
  const ctx = await chromium.launchPersistentContext(prof, { channel: 'msedge', headless: true, viewport: { width, height: H[width] } }), p = ctx.pages()[0];
  await p.goto('http://localhost:7365/learn/topic/multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer'); await p.waitForSelector('#xlng-average-lab');
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 700) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); } await p.waitForTimeout(800);
  for (const lab of ['#xlng-move-lab', '#xlng-pairs-lab', '#xlng-average-lab']) { const sel = `${lab} .flow-controls :is(input, button)`, n = await p.locator(sel).count(), worst = {}, silent = [];
    const snap = i => p.evaluate(([l, s, i]) => { const c = document.querySelectorAll(s)[i], q = e => { const b = e.getBoundingClientRect(); return [b.top, b.bottom]; };
      return { c: q(c), range: c.type === 'range', off: c.disabled, name: c.type === 'range' ? c.closest('label').textContent : c.textContent, e: [...document.querySelector(l).querySelectorAll('svg[role=img], .flow-readout, .xlng-key li')].map(e => ({ kind: e.matches('.flow-readout') ? 'readout' : e.matches('li') ? 'key' : 'drawing', html: (e.getAttribute('aria-label') ?? '') + e.innerHTML, q: q(e) })) }; }, [lab, sel, i]);
    for (let round = 0; round < 2; round++) for (let i = 0; i < n; i++) { const a = await snap(i); if (a.off) continue; await p.locator(sel).nth(i).focus(); await p.keyboard.press(a.range ? (round ? 'ArrowLeft' : 'ArrowRight') : 'Enter'); await p.waitForTimeout(70);
      const b = await snap(i); let any = false; b.e.forEach((e, j) => { if (a.e[j]?.html === e.html) return; any = true; const gap = Math.round(Math.max(0, e.q[0] - b.c[1], b.c[0] - e.q[1])), span = Math.round(Math.max(e.q[1], b.c[1]) - Math.min(e.q[0], b.c[0])), w = worst[e.kind] ??= { gap: -1, span: 0 }; if (gap > w.gap) { w.gap = gap; w.by = b.name; } w.span = Math.max(w.span, span); }); if (!any) silent.push(b.name); }
    console.log(width, 'limit', H[width], lab, n, 'controls', JSON.stringify(worst), 'changed nothing:', [...new Set(silent)].join(' | ')); }
  await ctx.close(); fs.rmSync(prof, { recursive: true, force: true }); }

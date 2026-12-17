// Inner sideways scrollers + SVG label crossings (strokes, marker/shape borders, other labels, svg edge).
const fs = require('fs'); const path = require('path');
const { chromium } = require('C:/Users/ronak/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const [base, ...ids] = process.argv.slice(2);
const SCAN = () => {
  const res = { scrollers: [], cross: [] };
  for (const el of document.querySelectorAll('.reader-article *, main *')) {
    const c = getComputedStyle(el);
    if (!['auto', 'scroll'].includes(c.overflowX)) continue;
    if (el.closest('pre') || el.tagName === 'PRE' || el.querySelector(':scope > pre, :scope > code') || el.closest('.lesson-code, .runnable-example, [class*="code-block"]')) continue;
    if (el.scrollWidth > el.clientWidth + 1 && el.getBoundingClientRect().width) res.scrollers.push(`[${el.querySelector("table") ? "T" : ""}${el.querySelector("svg") ? "S" : ""}${el.querySelector(".katex") ? "K" : ""}] ${el.tagName}.${el.className} "${(el.getAttribute('aria-label') || el.textContent).slice(0, 50)}" sw${el.scrollWidth} cw${el.clientWidth}`);
  }
  const svgs = [...document.querySelectorAll('.reader-article svg, main svg')].filter((s) => getComputedStyle(s).visibility !== 'hidden' && s.getBoundingClientRect().width > 60 && s.querySelector('text'));
  svgs.forEach((svg, si) => {
    const sb = svg.getBoundingClientRect();
    const fig = svg.closest('figure,[id]');
    const name = (fig && (fig.id || fig.className)) + '#' + si;
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && t.getBoundingClientRect().width);
    const shapes = [...svg.querySelectorAll('line,path,polyline,polygon,circle,rect,ellipse')].filter((s) => { const b = s.getBoundingClientRect(); const cs = getComputedStyle(s); return (b.width || b.height) && cs.display !== 'none' && cs.visibility !== 'hidden' && !s.closest('defs,marker,clipPath'); });
    const samples = shapes.map((s) => {
      const pts = []; const m = s.getScreenCTM(); const cs = getComputedStyle(s);
      const stroked = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && parseFloat(cs.strokeOpacity || 1) > 0;
      const filled = cs.fill !== 'none' && parseFloat(cs.fillOpacity || 1) > 0;
      let L = 0; try { L = s.getTotalLength(); } catch (e) { }
      const n = Math.min(600, Math.max(2, Math.ceil(L / 1.5)));
      if (L) for (let k = 0; k <= n; k++) { const p = s.getPointAtLength((L * k) / n); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }
      // honour clip-path rects on the shape or an ancestor
      for (let a = s; a && a !== svg; a = a.parentElement) {
        const cp = getComputedStyle(a).clipPath; const mm = cp && cp.match(/url\("?#([^")]+)"?\)/);
        if (!mm) continue; const cpe = document.getElementById(mm[1]); const r = cpe && cpe.querySelector('rect,circle,path,polygon');
        if (!r) break; let bb0; try { bb0 = r.getBBox(); } catch (e) { break; } const am = a.getScreenCTM();
        const cxs = [[bb0.x, bb0.y], [bb0.x + bb0.width, bb0.y + bb0.height]].map(([u, v]) => [am.a * u + am.c * v + am.e, am.b * u + am.d * v + am.f]);
        const cb = { left: Math.min(cxs[0][0], cxs[1][0]), right: Math.max(cxs[0][0], cxs[1][0]), top: Math.min(cxs[0][1], cxs[1][1]), bottom: Math.max(cxs[0][1], cxs[1][1]) };
        if (!(bb0.width > 0 && bb0.height > 0)) break;
        for (let k = pts.length - 1; k >= 0; k--) { const [px, py] = pts[k]; if (px < cb.left - .5 || px > cb.right + .5 || py < cb.top - .5 || py > cb.bottom + .5) pts.splice(k, 1); }
        break;
      }
      const opaque = parseFloat(cs.fillOpacity || 1) >= 0.95 && parseFloat(cs.opacity || 1) >= 0.95 && !/rgba\([^)]*,\s*0?\.[0-8]/.test(cs.fill);
      return { s, pts, stroked, filled, opaque, b: s.getBoundingClientRect(), tag: s.tagName };
    });
    const clips = getComputedStyle(svg).overflow !== 'visible';
    const boxes = texts.map((t) => ({ t, b: t.getBoundingClientRect(), s: t.textContent.trim().slice(0, 24) })).filter(({ b }) => !(clips && (b.right < sb.left || b.left > sb.right || b.bottom < sb.top || b.top > sb.bottom)));
    for (const { t, b, s } of boxes) {
      const ib = { l: b.left + 1.5, r: b.right - 1.5, t: b.top + b.height * 0.22, bo: b.bottom - b.height * 0.22 };
      if (b.left < sb.left - 1 || b.right > sb.right + 1 || b.top < sb.top - 1 || b.bottom > sb.bottom + 1) res.cross.push(`${name}: ${clips ? 'CLIPPED' : 'OUTSIDE'} svg "${s}"`);
      const backs = samples.filter((sh) => sh.filled && sh.opaque && sh.b.left <= ib.l && sh.b.right >= ib.r && sh.b.top <= ib.t && sh.b.bottom >= ib.bo && sh.b.width < (ib.r - ib.l) * 6 + 40);
      for (const sh of samples) {
        if (backs.some((bk) => bk !== sh && (sh.s.compareDocumentPosition(bk.s) & Node.DOCUMENT_POSITION_FOLLOWING))) continue;
        if (sh.s.parentNode === t.parentNode && sh.tag === 'rect' && false) continue;
        const inside = sh.pts.filter(([x, y]) => x > ib.l && x < ib.r && y > ib.t && y < ib.bo).length;
        const bb = sh.b; const small = bb.width < 14 && bb.height < 14 && bb.left > ib.l - 2 && bb.right < ib.r + 2 && bb.top > ib.t - 4 && bb.bottom < ib.bo + 4;
        if ((sh.stroked && inside > 0) || (sh.filled && small)) res.cross.push(`${name}: ${sh.tag}.${sh.s.getAttribute('class') || ''} crosses "${s}"${(getComputedStyle(t).paintOrder || "").startsWith("stroke") && parseFloat(getComputedStyle(t).strokeWidth) >= 3 ? " [halo]" : ""} (${inside} pts${small ? ', marker inside' : ''})`);
      }
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].b, c = boxes[j].b;
      const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
      if (ox > 1 && oy > 2) res.cross.push(`${name}: LABEL OVERLAP "${boxes[i].s}" x "${boxes[j].s}" ${Math.round(ox)}x${Math.round(oy)}`);
    }
  });
  return res;
};
(async () => {
  for (const [fsz, w] of [[32, 390], [32, 768], [16, 1280]]) {
    const dir = path.join(__dirname, 'chk-profile-' + fsz);
    fs.mkdirSync(path.join(dir,'Default'),{recursive:true}); fs.writeFileSync(path.join(dir,'Default','Preferences'), JSON.stringify({webkit:{webprefs:{default_font_size:fsz,default_fixed_font_size:13}}}));
    const ctx = await chromium.launchPersistentContext(dir, { channel: 'msedge', viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    for (const id of ids) {
      await page.goto(`${base}/learn/topic/${id}`, { waitUntil: 'load', timeout: 60000 });
      await page.addStyleTag({content:'html,body{scroll-behavior:auto !important}'});
      for (let i = 0; i < 400; i++) { const h = await page.evaluate((y) => { scrollTo(0, y); return document.documentElement.scrollHeight; }, i * 800); await page.waitForTimeout(30); if (i * 800 > h) break; }
      await page.waitForTimeout(800);
      const r = await page.evaluate(SCAN);
      console.log(`== ${id} ${w}/${fsz} scrollers=${r.scrollers.length} cross=${r.cross.length}`);
      for (const x of r.scrollers) console.log('  SCROLL ' + x);
      for (const x of [...new Set(r.cross)]) console.log('  ' + x);
    }
    await ctx.close();
  }
})();

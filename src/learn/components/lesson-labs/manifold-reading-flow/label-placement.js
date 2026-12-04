import { useLayoutEffect } from 'react';

// Keep every SVG label clear of every drawn stroke and arrowhead. After each render (and
// after any change inside the host, such as a lab update) every stroked shape is turned
// into screen-space segments with its half stroke width; marker arrowheads become small
// discs at the path ends. Each label's glyph band, inflated by the half width plus 1 px,
// is tested exactly against every segment. A crossed label moves to the nearest offset
// that is clear of strokes, other labels and the drawing's edge; offsets are reset
// before every pass, so labels follow their marks through every lab state.

const STROKED = 'line, path, polyline, polygon, rect, circle, ellipse';
const spiral = (from, to, step) => {
  const list = [];
  for (let r = from; r <= to; r += step) {
    const n = Math.max(8, Math.round(r / 1.5));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI;
      list.push([Math.round(r * Math.cos(a) * 10) / 10, Math.round(r * Math.sin(a) * 10) / 10]);
    }
  }
  return list;
};
const NEAR = spiral(4, 60, 4), FAR = spiral(64, 160, 6);

// Exact segment / rectangle intersection (Liang-Barsky clipping).
function segmentHitsBox([x0, y0, x1, y1], b) {
  let t0 = 0, t1 = 1;
  const dx = x1 - x0, dy = y1 - y0;
  for (const [p, q] of [[-dx, x0 - b.left], [dx, b.right - x0], [-dy, y0 - b.top], [dy, b.bottom - y0]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}
const discHitsBox = ([cx, cy, r], b) => {
  const x = Math.max(b.left, Math.min(cx, b.right)), y = Math.max(b.top, Math.min(cy, b.bottom));
  return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
};

function obstacles(svg) {
  const segments = [], discs = [];
  svg.querySelectorAll(STROKED).forEach(shape => {
    if (shape.closest('defs, marker, clipPath, mask, pattern, text')) return;
    const style = getComputedStyle(shape);
    if (!style.stroke || style.stroke === 'none' || style.display === 'none' || style.visibility === 'hidden' || Number.parseFloat(style.strokeOpacity) <= .05) return;
    const m = shape.getScreenCTM();
    if (!m) return;
    const scale = Math.hypot(m.a, m.b);
    const half = Number.parseFloat(style.strokeWidth || '1') * scale / 2;
    if (!(half > 0)) return;
    let length = 0;
    try { length = shape.getTotalLength(); } catch { return; }
    if (!length) return;
    const at = d => { const p = shape.getPointAtLength(d); return [m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]; };
    const step = Math.max(.75 / scale, length / 2000);
    let prev = at(0);
    for (let d = step; ; d += step) {
      const next = at(Math.min(d, length));
      segments.push([prev[0], prev[1], next[0], next[1], half]);
      prev = next;
      if (d >= length) break;
    }
    // Arrowheads drawn by markers: a disc at each marked end, sized by the marker box.
    for (const [attr, end] of [['marker-end', length], ['marker-start', 0]]) {
      const ref = shape.getAttribute(attr) || style.getPropertyValue(attr);
      if (!ref || ref === 'none') continue;
      const id = (ref.match(/#([^)"']+)/) || [])[1];
      const marker = id && svg.querySelector(`[id="${id}"]`);
      const size = marker ? Number.parseFloat(marker.getAttribute('markerWidth') || '3') : 3;
      const units = marker?.getAttribute('markerUnits') === 'userSpaceOnUse' ? 1 : Number.parseFloat(style.strokeWidth || '1');
      const [x, y] = at(end);
      discs.push([x, y, size * units * scale * .75 + 1]);
    }
  });
  return { segments, discs };
}

// The checked glyph band: the text box without the empty top and bottom fifth.
const band = (r, dx = 0, dy = 0) => ({ left: r.left + dx, right: r.right + dx, top: r.top + r.height * .2 + dy, bottom: r.bottom - r.height * .2 + dy, height: r.height });
const meets = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > .5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1.5;

export function placeLabels(host) {
  host.querySelectorAll('svg').forEach(svg => {
    if (svg.closest('.katex') || svg.parentElement?.closest('svg')) return;
    const frame = svg.getBoundingClientRect();
    if (!frame.width || !frame.height) return;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    texts.forEach(t => { if (t.dataset.placed) { t.removeAttribute('transform'); delete t.dataset.placed; } });
    const { segments, discs } = obstacles(svg);
    if (!segments.length && !discs.length) return;
    const m = svg.getScreenCTM();
    const unit = m ? Math.hypot(m.a, m.b) || 1 : 1;
    const rects = texts.map(t => t.getBoundingClientRect());
    const current = rects.map(r => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }));
    const crossed = b => segments.some(s => segmentHitsBox(s, { left: b.left - s[4] - 1, right: b.right + s[4] + 1, top: b.top - s[4] - 1, bottom: b.bottom + s[4] + 1 })) || discs.some(d => discHitsBox(d, b));
    const fits = r => r.left >= frame.left + 1 && r.right <= frame.right - 1 && r.top >= frame.top + 1 && r.bottom <= frame.bottom - 1;
    texts.forEach((t, i) => {
      const r = rects[i];
      if (!r.width || !crossed(band(r))) return;
      // Nearest clear offset first; the wider ring is the fallback for crowded drawings.
      let best = null;
      for (const [ux, uy] of [...NEAR, ...FAR]) {
        const dx = ux * unit, dy = uy * unit;
        const full = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy };
        if (!fits(full) || current.some((o, j) => j !== i && meets(o, full))) continue;
        if (!crossed(band(r, dx, dy))) { best = [ux, uy, full]; break; }
      }
      if (!best) return;
      t.setAttribute('transform', `translate(${best[0]} ${best[1]})`);
      t.dataset.placed = '1';
      current[i] = best[2];
    });
  });
}

// Run placement after every render of the host and after any DOM change inside it.
export function useClearLabels(ref) {
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host || typeof MutationObserver === 'undefined') return undefined;
    let frame = 0, busy = false;
    const run = () => {
      frame = 0;
      busy = true;
      try { placeLabels(host); } finally { observer.takeRecords(); busy = false; }
    };
    const schedule = () => { if (!busy && !frame) frame = requestAnimationFrame(run); };
    const observer = new MutationObserver(schedule);
    observer.observe(host, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['x', 'y', 'x1', 'x2', 'y1', 'y2', 'd', 'cx', 'cy', 'points', 'class', 'style', 'width', 'height', 'r'] });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(host);
    document.fonts?.ready?.then(schedule);
    run();
    return () => { observer.disconnect(); resize?.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [ref]);
}

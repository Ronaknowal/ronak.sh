import { useLayoutEffect } from 'react';

/* Keep drawing labels clear of strokes, fills, small marks and other labels in every lab state.
   A label opts in with data-clear, or by matching the selector a drawing passes; its
   hand-placed position is tried first. It may name the point it belongs to with
   data-ax / data-ay (SVG user units). When the hand-placed box is crossed, the label moves
   to the nearest free slot around that point, at most about two em, and never to a slot
   where another mark sits nearer to it than its own point. If no slot qualifies, the label
   keeps its hand placement. Positions are applied as a transform, so React's own x / y stay
   untouched. Shapes inside [data-clear-ignore] (faint grids) are not obstacles. */

const SHAPES = 'line,path,polyline,polygon,circle,rect,ellipse';

function strokeSamples(svg) {
  const shapes = [];
  for (const s of svg.querySelectorAll(SHAPES)) {
    if (s.closest('defs,marker,clipPath,mask,pattern') || s.closest('[data-clear-ignore]')) continue;
    const b = s.getBoundingClientRect();
    if (!b.width && !b.height) continue;
    const cs = getComputedStyle(s);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
    const stroked = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && parseFloat(cs.strokeOpacity || 1) > 0;
    const filled = s.tagName.toLowerCase() !== 'line' && cs.fill !== 'none' && parseFloat(cs.fillOpacity || 1) > 0;
    const m = s.getScreenCTM();
    const pts = [];
    if (stroked && m) {
      let length = 0;
      try { length = s.getTotalLength(); } catch { length = 0; }
      if (length) {
        const n = Math.min(600, Math.max(2, Math.ceil(length / 1.5)));
        for (let k = 0; k <= n; k++) {
          const p = s.getPointAtLength((length * k) / n);
          pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]);
        }
      }
    }
    const small = b.width < 14 && b.height < 14;
    // A large fill is an obstacle wherever it covers the label box.
    let inFill = null;
    // Faint region tints (fill opacity under .3) stay background; denser fills are obstacles.
    if (filled && !small && parseFloat(cs.fillOpacity || 1) * parseFloat(cs.opacity || 1) >= .3 && m && typeof s.isPointInFill === 'function') {
      const inv = m.inverse();
      inFill = (x, y) => {
        const p = new DOMPoint(inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f);
        try { return s.isPointInFill(p); } catch { return false; }
      };
    }
    shapes.push({ pts, filled, small, inFill, b });
  }
  return shapes;
}

function crossings(box, shapes, others, frame, gap) {
  const ib = { l: box.l + .5, r: box.r - .5, t: box.t + box.h * .1, b: box.b - box.h * .1 };
  let hits = 0;
  if (box.l < frame.left + 1 || box.r > frame.right - 1 || box.t < frame.top + 1 || box.b > frame.bottom - 1) hits += 50;
  const probes = [];
  for (const fx of [0, .25, .5, .75, 1]) for (const fy of [0, .5, 1]) probes.push([ib.l - 1 + (ib.r - ib.l + 2) * fx, ib.t - 1 + (ib.b - ib.t + 2) * fy]);
  for (const s of shapes) {
    for (const [x, y] of s.pts) if (x > ib.l - 1 && x < ib.r + 1 && y > ib.t - 1 && y < ib.b + 1) { hits += 1; break; }
    const sb = s.b;
    if (s.filled && s.small && sb.left > ib.l - 2 && sb.right < ib.r + 2 && sb.top > ib.t - 4 && sb.bottom < ib.b + 4) hits += 1;
    if (s.inFill && sb.right > box.l && sb.left < box.r && sb.bottom > box.t && sb.top < box.b && probes.some(([x, y]) => s.inFill(x, y))) hits += 1;
  }
  for (const o of others) {
    const ox = Math.min(box.r, o.r) - Math.max(box.l, o.l), oy = Math.min(box.b, o.b) - Math.max(box.t, o.t);
    if (ox > -gap && oy > -gap) hits += 20;
  }
  return hits;
}

// The visible frame of a label: the SVG box, narrowed by a rectangular clip-path on an ancestor.
function visibleFrame(t, svg, frame) {
  for (let a = t.parentElement; a && a !== svg; a = a.parentElement) {
    const found = (a.getAttribute('clip-path') || getComputedStyle(a).clipPath || '').match(/url\("?#([^")]+)"?\)/);
    if (!found) continue;
    const rect = svg.ownerDocument.getElementById(found[1])?.querySelector('rect');
    const am = a.getScreenCTM();
    if (!rect || !am) break;
    const bb = rect.getBBox();
    const xs = [bb.x, bb.x + bb.width].map(u => am.a * u + am.e), ys = [bb.y, bb.y + bb.height].map(v => am.d * v + am.f);
    return { left: Math.max(frame.left, Math.min(...xs)), right: Math.min(frame.right, Math.max(...xs)), top: Math.max(frame.top, Math.min(...ys)), bottom: Math.min(frame.bottom, Math.max(...ys)) };
  }
  return frame;
}

const boxDistance = (box, [x, y]) => Math.hypot(Math.max(box.l - x, 0, x - box.r), Math.max(box.t - y, 0, y - box.b));

export function clearLabels(svg, selector = 'text[data-clear]') {
  if (!svg || !svg.isConnected) return;
  // A label with its own transform (a rotated value, say) keeps its hand placement.
  const labels = [...svg.querySelectorAll(selector)].filter(t => !t.hasAttribute('transform') || t.hasAttribute('data-clear-moved'));
  if (!labels.length) return;
  for (const t of labels) { t.removeAttribute('transform'); t.removeAttribute('data-clear-moved'); }
  const frame = svg.getBoundingClientRect();
  const m = svg.getScreenCTM();
  if (!m || !frame.width) return;
  const scale = Math.hypot(m.a, m.b) || 1;
  const shapes = strokeSamples(svg);
  const marks = shapes.filter(s => s.filled && s.small).map(s => [(s.b.left + s.b.right) / 2, (s.b.top + s.b.bottom) / 2]);
  const fixed = [...svg.querySelectorAll('text')].filter(t => !labels.includes(t)).map(t => t.getBoundingClientRect()).filter(b => b.width).map(b => ({ l: b.left, r: b.right, t: b.top, b: b.bottom }));
  const placed = [];
  for (const t of labels) {
    const r = t.getBoundingClientRect();
    if (!r.width || !t.textContent.trim()) continue;
    const box = { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height };
    const em = parseFloat(getComputedStyle(t).fontSize) * scale || box.h;
    const gap = .3 * em;
    const ax = t.dataset.ax, ay = t.dataset.ay;
    const hasAnchor = ax != null && ay != null && ax !== '' && ay !== '';
    const anchor = hasAnchor ? [m.a * +ax + m.c * +ay + m.e, m.b * +ax + m.d * +ay + m.f] : [(box.l + box.r) / 2, (box.t + box.b) / 2];
    const others = fixed.concat(placed), area = visibleFrame(t, svg, frame);
    const shift = (dx, dy) => ({ l: box.l + dx, r: box.r + dx, t: box.t + dy, b: box.b + dy, w: box.w, h: box.h });
    let best = { dx: 0, dy: 0, hits: crossings(box, shapes, others, area, gap) };
    if (best.hits) {
      const [px, py] = anchor, cx = (box.l + box.r) / 2, cy = (box.t + box.b) / 2, w = box.w, h = box.h, g = Math.max(4, h * .3);
      // The label's own mark is the small mark nearest its anchor.
      const own = hasAnchor ? Math.min(...marks.map(p => Math.hypot(p[0] - px, p[1] - py)), Infinity) : Infinity;
      const ownMark = own < em ? marks.find(p => Math.hypot(p[0] - px, p[1] - py) === own) : null;
      const slots = [];
      for (const ring of [1, 1.6, 2.3, 3.1, 4.2]) {
        const gx = g * ring, gy = g * ring;
        slots.push([px, py - h / 2 - gy], [px, py + h / 2 + gy], [px + w / 2 + gx, py], [px - w / 2 - gx, py],
          [px + w / 2 + gx, py - h / 2 - gy], [px - w / 2 - gx, py - h / 2 - gy], [px + w / 2 + gx, py + h / 2 + gy], [px - w / 2 - gx, py + h / 2 + gy],
          [px + w * .25 + gx, py - h / 2 - gy], [px - w * .25 - gx, py - h / 2 - gy], [px + w * .25 + gx, py + h / 2 + gy], [px - w * .25 - gx, py + h / 2 + gy]);
      }
      for (const [sx, sy] of slots) {
        const dx = sx - cx, dy = sy - cy;
        if (Math.hypot(dx, dy) > 2 * em) continue;
        const moved = shift(dx, dy);
        // Never adopt a slot that reads as another mark's label.
        if (hasAnchor) {
          const mine = boxDistance(moved, anchor);
          if (marks.some(p => p !== ownMark && boxDistance(moved, p) < mine)) continue;
        }
        const hits = crossings(moved, shapes, others, area, gap);
        if (hits < best.hits) best = { dx, dy, hits };
        if (!hits) break;
      }
    }
    if (best.dx || best.dy) { t.setAttribute('transform', `translate(${(best.dx / scale).toFixed(2)} ${(best.dy / scale).toFixed(2)})`); t.setAttribute('data-clear-moved', ''); }
    placed.push(shift(best.dx, best.dy));
  }
}

// One hidden 1rem-wide box shared by every drawing; it resizes when the reader's text size changes.
let probe = null;
function fontProbe() {
  if (!probe || !probe.isConnected) {
    probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:1rem;height:1rem;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
  }
  return probe;
}

/* Run after every render of the drawing, once web fonts settle, and whenever the drawing is
   resized or the reader's text size changes (fixed-viewBox drawings rescale without a render). */
export function useLabelClearance(ref, selector) {
  useLayoutEffect(() => {
    const svg = ref.current && (ref.current.tagName?.toLowerCase() === 'svg' ? ref.current : ref.current.querySelector('svg'));
    if (!svg) return undefined;
    let live = true, frame = 0;
    const run = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { if (live) clearLabels(svg, selector); }); };
    clearLabels(svg, selector);
    document.fonts?.ready?.then(run);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(run) : null;
    observer?.observe(svg);
    observer?.observe(document.documentElement);
    observer?.observe(fontProbe());
    return () => { live = false; cancelAnimationFrame(frame); observer?.disconnect(); };
  });
}

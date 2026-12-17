import { Children, useEffect, useId, useRef, useState } from "react";
import { dft, multiplyComplex, finiteExponentialIntegral, filterResponse, harmonicValue, sinc } from "../../data/complex-transforms-models.js";
import "./complex-transforms-flow.css";
const TAU = 2 * Math.PI;
const SUP = { "-": "⁻", "+": "", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const minus = (s) => s.replace(/^-/, "−");
// Readouts: proper minus signs, and scientific values as 1.721×10⁶ rather than computer notation.
const fmt = (v, d = 5) => {
  if (Math.abs(v) < 1e-12) return "0";
  if (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-4) {
    const [m, e] = v.toExponential(3).split("e");
    return `${minus(m)}×10${[...String(Number(e))].map((c) => SUP[c]).join("")}`;
  }
  return minus(Number(v.toFixed(d)).toString());
};
const ctext = (z) => {
  const re = fmt(z[0]), im = fmt(Math.abs(z[1])), sign = z[1] < -1e-12 ? "−" : "+";
  return `${re}${sign}${im}i`;
};
const unit = (a) => [Math.cos(a), Math.sin(a)];
const values = (f, a, b, n = 256) => Array.from({ length: n + 1 }, (_, i) => {
  const x = a + (b - a) * i / n;
  return [x, f(x)];
});
// Labels are short; "_X" renders X as a subscript inside SVG text.
function rich(text) {
  const s = String(text);
  if (!s.includes("_")) return s;
  const parts = [];
  let i = 0, key = 0;
  while (i < s.length) {
    const j = s.indexOf("_", i);
    if (j < 0 || j === s.length - 1) {
      parts.push(s.slice(i));
      break;
    }
    if (j > i) parts.push(s.slice(i, j));
    parts.push(<tspan key={key++} className="cx-sub" baselineShift="sub">{s[j + 1]}</tspan>);
    i = j + 2;
  }
  return parts;
}
const CHAR_W = 8.4;
function textBox(x, y, text, anchor, scale = 1) {
  const w = (String(text).replace(/_/g, "").length * CHAR_W + 2) * scale, x0 = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
  return [x0, y - 12 * scale, x0 + w, y + (String(text).includes("_") ? 8 : 4) * scale];
}
// A label box closer than 3 units to a placed label costs extra in placeLabels, since glyph boxes run past the estimate.
const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// Stroked geometry as segments [x1, y1, x2, y2] in scene units.
const polySegs = (pts) => pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]);
const ringSegs = (cx, cy, r, n = 56) => polySegs(Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos(TAU * i / n), cy + r * Math.sin(TAU * i / n)]));
const dotSegs = (cx, cy, r) => ringSegs(cx, cy, r + 1.5, 12);
const arrowSegs = (a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < 1e-8) return dotSegs(a[0], a[1], 3);
  const ux = dx / len, uy = dy / len, s = Math.min(8, len / 3);
  return [[a[0], a[1], b[0], b[1]], [b[0] - s * ux + s * 0.45 * uy, b[1] - s * uy - s * 0.45 * ux, b[0], b[1]], [b[0] - s * ux - s * 0.45 * uy, b[1] - s * uy + s * 0.45 * ux, b[0], b[1]]];
};
// Liang–Barsky: the part of a segment inside a box, or null.
function clipSeg([x1, y1, x2, y2], b) {
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1, p = [-dx, dx, -dy, dy], q = [x1 - b[0], b[2] - x1, y1 - b[1], b[3] - y1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
}
const hits = (box, segs) => {
  const b = [box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2];
  let n = 0;
  for (const s of segs) {
    if (Math.max(s[0], s[2]) < b[0] || Math.min(s[0], s[2]) > b[2] || Math.max(s[1], s[3]) < b[1] || Math.min(s[1], s[3]) > b[3]) continue;
    if (clipSeg(s, b)) n++;
  }
  return n;
};
// Placement: each request takes the cheapest candidate inside the bounds that clears earlier labels and fixed boxes.
// Cost counts drawn strokes and earlier leaders crossing the label box; a leader candidate (placed in a margin, joined
// to its mark by a short line that stops at its own box) also pays for every other label box its leader crosses.
function placeLabels(requests, fixed = [], bounds = [0, 0, 360, 340], segments = [], scale = 1) {
  const taken = fixed.slice(), leaders = [];
  return requests.map((r) => {
    let best = null;
    for (const [x, y, anchor, target] of r.candidates) {
      const b = textBox(x, y, r.text, anchor, scale);
      if (b[0] < bounds[0] || b[2] > bounds[2] || b[1] < bounds[1] || b[3] > bounds[3]) continue;
      if (taken.some((t) => overlaps(t, b))) continue;
      let cost = hits(b, segments) * 10 + hits(b, leaders) * 10 + (taken.some((t) => overlaps(t, [b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3])) ? 5 : 0);
      if (target) {
        const e = leaderEnd(b, target), seg = [target[0], target[1], e[0], e[1]];
        cost += 3 + taken.filter((t) => clipSeg(seg, [t[0] - 1, t[1] - 1, t[2] + 1, t[3] + 1])).length * 10;
      }
      if (!best || cost < best.cost) best = { x, y, anchor, box: b, cost, target };
      if (cost === 0) break;
    }
    if (!best) {
      const [x, y, anchor, target] = r.candidates[0];
      best = { x, y, anchor, box: textBox(x, y, r.text, anchor, scale), cost: Infinity, target };
    }
    taken.push(best.box);
    if (best.target) {
      const e = leaderEnd(best.box, best.target);
      leaders.push([best.target[0], best.target[1], e[0], e[1]]);
    }
    return { ...r, ...best };
  });
}
function aroundPoint(px, py, ux = 0.7071, uy = -0.7071, scale = 1) {
  const out = [];
  for (const d of [13, 22, 34, 48]) for (const turn of [0, 0.785, -0.785, 1.571, -1.571, 2.356, -2.356, 3.1416, 0.393, -0.393, 1.178, -1.178]) {
    const c = Math.cos(turn), s = Math.sin(turn), dx = (ux * c - uy * s) * d * scale, dy = (ux * s + uy * c) * d * scale;
    out.push([px + dx, py + dy + 5 * scale, dx > 4 ? "start" : dx < -4 ? "end" : "middle"]);
  }
  return out;
}
// Margin positions joined to the mark at (px, py) by a leader line.
function marginCandidates(px, py, rows, xs = [px]) {
  const out = [];
  for (const y of rows) for (const x of xs) out.push([x, y, "middle", [px, py]], [x + 4, y, "start", [px, py]], [x - 4, y, "end", [px, py]]);
  return out;
}
function leaderEnd(box, [tx, ty]) {
  return [Math.max(box[0], Math.min(box[2], tx)), ty < box[1] ? box[1] : ty > box[3] ? box[3] : box[3]];
}
function PoleMark({ x, y }) {
  return <g className="cx-pole"><line x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} /><line x1={x - 5} y1={y + 5} x2={x + 5} y2={y - 5} /></g>;
}
const poleSegs = (x, y) => [[x - 6, y - 6, x + 6, y + 6], [x - 6, y + 6, x + 6, y - 6]];
function TagLabels({ placed }) {
  return <>{placed.map((p, i) => <g key={i}>{p.target && <line x1={p.target[0]} y1={p.target[1]} x2={leaderEnd(p.box, p.target)[0]} y2={leaderEnd(p.box, p.target)[1]} className="cx-leader" />}<text x={p.x} y={p.y} textAnchor={p.anchor} className={`cx-label cx-tag ${p.tone ?? ""}`}>{rich(p.text)}</text></g>)}</>;
}
// Scenes that opt in enlarge their text with the reader's root font size, so labels keep a readable share of prose size.
function useTextScale(enabled) {
  const ref = useRef(null), [scale, setScale] = useState(1);
  useEffect(() => {
    if (!enabled || !ref.current || typeof ResizeObserver === "undefined") return void 0;
    const el = ref.current;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (!w) return;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const next = Math.round(Math.min(1.5, Math.max(1, 0.62 * rem * 360 / (14 * w))) * 20) / 20;
      setScale((prev) => prev === next ? prev : next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    ro.observe(document.documentElement);
    window.addEventListener("resize", update);
    const timer = setInterval(update, 1000);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
      clearInterval(timer);
    };
  }, [enabled]);
  return [ref, scale];
}
function Figure({ children, caption, controls, id }) {
  return <figure className="complex-flow-figure" data-complex-view={id}>{children}{controls}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
function Compare({ children }) {
  return <div className="cx-compare">{Children.map(children, child => <div className="cx-panel">{child}</div>)}</div>;
}
function PanelTitle({ children }) {
  return children ? <p className="cx-panel-title">{children}</p> : null;
}
function Label({ x, y, children, tone = "", anchor = "middle" }) {
  return <text x={x} y={y} textAnchor={anchor} className={`cx-label ${tone}`}>{typeof children === "string" ? rich(children) : children}</text>;
}
function Scene({ label, height = 310, children, svgRef, scale = 1 }) {
  return <svg ref={svgRef} className="cx-scene" viewBox={`0 0 360 ${height}`} role="img" aria-label={label} style={scale !== 1 ? { "--cx-fs": `${14 * scale}px` } : undefined}>{children}</svg>;
}
function Arrow({ a, b, tone = "gold", dashed = false }) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < 1e-8) return <circle cx={a[0]} cy={a[1]} r="3" className={`cx-point ${tone}`} />;
  const ux = dx / len, uy = dy / len, s = Math.min(8, len / 3);
  return <g className={`cx-arrow ${tone} ${dashed ? "dashed" : ""}`}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} /><path d={`M${b[0] - s * ux + s * 0.45 * uy},${b[1] - s * uy - s * 0.45 * ux}L${b[0]},${b[1]}L${b[0] - s * ux - s * 0.45 * uy},${b[1] - s * uy + s * 0.45 * ux}`} /></g>;
}
function Ledger({ items }) {
  return <dl className="cx-ledger">{items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
function Table({ headers, rows, label }) {
  return <div className="cx-scroll cx-table" role="region" tabIndex="0" aria-label={label}><table><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th scope="row" key={j} data-label={headers[j]}>{cell}</th> : <td key={j} data-label={headers[j]}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
function Range({ label, value, onChange, min, max, step = 1, display }) {
  return <label className="cx-control"><span>{label}: <output>{display ?? fmt(value)}</output></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}
function Choice({ label, value, onChange, options }) {
  return <label className="cx-control"><span>{label}</span><select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>;
}
function Controls({ children, onReset }) {
  return <div className="cx-controls">{children}<button type="button" onClick={onReset}>Reset</button></div>;
}
// lines/stems/dots accept optional labels drawn beside the mark: line.label (+ labelAt as a fraction of the x range),
// stems series.labels[j] per stem, dot.label, and notes [{x, y, text, tone}] at data coordinates. Every stroke the
// plot draws is an obstacle; `obstacles({X, Y})` adds the segments of custom children.
function Plot({ label, title, xRange, yRange, xLabel, yLabel, lines = [], dots = [], stems = [], cursor, areas = [], notes = [], xTicks, yTicks, obstacles, children }) {
  const id = useId().replaceAll(":", ""), left = 66, right = 328, top = 42, bottom = 228, X = (x) => left + (x - xRange[0]) * (right - left) / (xRange[1] - xRange[0]), Y = (y) => bottom - (y - yRange[0]) * (bottom - top) / (yRange[1] - yRange[0]);
  const p = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x)},${Y(y)}`).join(" ");
  const inside = (y) => y >= yRange[0] && y <= yRange[1];
  const yt = yTicks ?? [yRange[0], (yRange[0] + yRange[1]) / 2, yRange[1]].map((v) => [v, fmt(v, 3)]);
  const xt = xTicks ?? [xRange[0], (xRange[0] + xRange[1]) / 2, xRange[1]].map((v) => [v, fmt(v, 3)]);
  const box = [left, top, right, bottom], clipped = (segs) => segs.map((s) => clipSeg(s, box)).filter(Boolean);
  const segments = [[left, top, left, bottom], [left, bottom, right, bottom], ...yt.map(([v]) => [left, Y(v), right, Y(v)]), ...yRange[0] < 0 && yRange[1] > 0 ? [[left, Y(0), right, Y(0)]] : [], ...cursor !== void 0 ? [[X(cursor), top, X(cursor), bottom]] : []];
  lines.forEach((line) => segments.push(...clipped(polySegs(line.points.map(([x, y]) => [X(x), Y(y)])))));
  areas.forEach((area) => segments.push(...clipped(polySegs([[area.points[0][0], 0], ...area.points, [area.points.at(-1)[0], 0]].map(([x, y]) => [X(x), Y(y)])))));
  stems.forEach((series) => series.points.forEach(([x, y]) => segments.push(...clipped([[X(x), Y(0), X(x), Y(y)], ...dotSegs(X(x), Y(y), series.r ?? 3.2)]))));
  dots.forEach((d) => segments.push(...clipped(dotSegs(X(d.x), Y(d.y), d.r ?? 4))));
  if (obstacles) segments.push(...obstacles({ X, Y }));
  const rows = [30, 16], requests = [];
  lines.forEach((line) => {
    if (!line.label) return;
    const fractions = [...line.labelAt !== void 0 ? [line.labelAt] : [], 0.9, 0.1, 0.75, 0.25, 0.5, 0.62, 0.38, 0.97, 0.03, 0.82, 0.18, 0.68, 0.32, 0.56, 0.44];
    const candidates = [], margins = [];
    for (const f of fractions) {
      const x = xRange[0] + f * (xRange[1] - xRange[0]);
      let best = null;
      for (const pt of line.points) if (!best || Math.abs(pt[0] - x) < Math.abs(best[0] - x)) best = pt;
      if (!best || !inside(best[1])) continue;
      const px = X(best[0]), py = Y(best[1]);
      for (const dy of [-9, 20, -16, 27, -24, 34]) candidates.push([px, py + dy, "middle"], [px + 6, py + dy, "start"], [px - 6, py + dy, "end"]);
      margins.push(...marginCandidates(px, py, rows));
    }
    if (candidates.length) requests.push({ text: line.label, tone: line.tone ?? "gold", candidates: [...candidates, ...margins] });
  });
  stems.forEach((series) => series.labels && series.points.forEach(([x, y], j) => series.labels[j] && inside(y) && requests.push({ text: series.labels[j], tone: series.tone ?? "gold", candidates: [...aroundPoint(X(x), Y(y), 0, y >= 0 ? -1 : 1), ...marginCandidates(X(x), Y(y), rows)] })));
  dots.forEach((d) => d.label && requests.push({ text: d.label, tone: d.tone ?? "gold", candidates: [...aroundPoint(X(d.x), Y(d.y)), ...marginCandidates(X(d.x), Y(d.y), rows)] }));
  notes.forEach((n) => requests.push({ text: n.text, tone: n.tone ?? "", candidates: [...aroundPoint(X(n.x), Y(n.y)), ...marginCandidates(X(n.x), Y(n.y), rows, [X(n.x), (left + right) / 2])] }));
  const tickBoxes = [...yt.map(([v, t]) => textBox(left - 8, Y(v) + 5, t, "end")), ...xt.map(([v, t], i) => textBox(X(v), 255, t, i === 0 ? "start" : i === xt.length - 1 ? "end" : "middle"))];
  const placed = placeLabels(requests, tickBoxes, [left + 2, 2, 358, bottom - 2], segments);
  return <><PanelTitle>{title}</PanelTitle><Scene label={`${label}; ${xLabel} from ${xRange.join(" to ")}, ${yLabel} from ${yRange.join(" to ")}`}><defs><clipPath id={id}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath><clipPath id={id + "negative"}><rect x={left} y={Math.max(top, Math.min(bottom, Y(0)))} width={right - left} height={Math.max(0, bottom - Math.max(top, Math.min(bottom, Y(0))))} /></clipPath><pattern id={id + "hatch"} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-1,7L7,-1M3,11L11,3" stroke="#d7d7d7" strokeWidth="1" /></pattern></defs>{yt.map(([v, t]) => <g key={v}><line x1={left} x2={right} y1={Y(v)} y2={Y(v)} className="cx-grid" /><Label x={left - 8} y={Y(v) + 5} anchor="end">{t}</Label></g>)}{xt.map(([v, t], i) => <Label key={v} x={X(v)} y={255} anchor={i === 0 ? "start" : i === xt.length - 1 ? "end" : "middle"}>{t}</Label>)}<path d={`M${left},${top}V${bottom}H${right}`} className="cx-axis cx-frame" fill="none" />{yRange[0] < 0 && yRange[1] > 0 && <line x1={left} x2={right} y1={Y(0)} y2={Y(0)} className="cx-zero" />}<g clipPath={`url(#${id})`}>{areas.map((area, i) => {
    const path = `M${X(area.points[0][0])},${Y(0)}${p(area.points).replace(/^M/, "L")}L${X(area.points.at(-1)[0])},${Y(0)}Z`;
    return <g key={i}><path className={`cx-area ${area.tone ?? "gold"}`} d={path} /><path d={path} fill={`url(#${id}hatch)`} clipPath={`url(#${id}negative)`} /></g>;
  })}{lines.map((line, i) => <path key={i} d={p(line.points)} className={`cx-line ${line.tone ?? "gold"} ${line.dashed ? "dashed" : ""} ${line.thin ? "thin" : ""}`} />)}{stems.map((series, i) => <g key={i}>{series.points.map(([x, y], j) => <g key={j}><line x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(y)} className={`cx-stem ${series.tone ?? "gold"}`} /><circle cx={X(x)} cy={Y(y)} r={series.r ?? 3.2} className={`cx-point ${series.tone ?? "gold"} ${series.hollow ? "open" : ""}`} /></g>)}</g>)}{dots.map((point, i) => <circle key={i} cx={X(point.x)} cy={Y(point.y)} r={point.r ?? 4} className={`cx-point ${point.tone ?? "gold"} ${point.open ? "open" : ""}`} />)}{cursor !== void 0 && <line x1={X(cursor)} x2={X(cursor)} y1={top} y2={bottom} className="cx-cursor" />}{children?.({ X, Y, left, right, top, bottom })}</g><TagLabels placed={placed} /></Scene><p className="cx-axis-caption">Horizontal: {xLabel}. Vertical: {yLabel}.</p></>;
}
// Vectors and points accept optional labels at their tips. A vector whose end lies outside the plane is drawn dashed
// to the boundary along its true direction and labelled "off scale"; its value belongs in the accompanying ledger.
// Axes, rings, curves, arrows and points are obstacles for the labels; `obstacles({X, Y})` adds custom children.
function Plane({ label, title, extent = 3, vectors = [], points = [], curves = [], circle, children, obstacles, responsiveText = false, unitLabel = "dimensionless" }) {
  const [svgRef, scale] = useTextScale(responsiveText);
  const X = (x) => 180 + x * 118 / extent, Y = (y) => 158 - y * 118 / extent;
  const fit = (z) => {
    const m = Math.max(Math.abs(z[0]), Math.abs(z[1]));
    return m <= extent * 1.0001 ? { z, off: false } : { z: [z[0] * extent / m, z[1] * extent / m], off: true };
  };
  const tb = (x, y, t, a) => textBox(x, y, t, a, scale);
  const fixed = [tb(320, 163, "Re", "start"), tb(188, 26, "Im", "start")];
  const drawn = vectors.map((v) => {
    const a = v.start ?? [0, 0], e = fit(v.end);
    return { ...v, a, b: e.z, off: e.off };
  });
  const segments = [[44, 158, 316, 158], [180, 22, 180, 294]];
  if (circle !== void 0 && circle <= extent) segments.push(...ringSegs(180, 158, 118 * circle / extent));
  curves.forEach((c) => segments.push(...polySegs(c.points.map(([x, y]) => [X(x), Y(y)]))));
  drawn.forEach((v) => segments.push(...arrowSegs([X(v.a[0]), Y(v.a[1])], [X(v.b[0]), Y(v.b[1])]), ...v.off ? dotSegs(X(v.b[0]), Y(v.b[1]), 5) : []));
  points.forEach((pt) => segments.push(...dotSegs(X(pt.at[0]), Y(pt.at[1]), 4)));
  if (obstacles) segments.push(...obstacles({ X, Y }));
  const corners = (px, py) => [[10, 16, "start", [px, py]], [350, 16, "end", [px, py]], [10, 322, "start", [px, py]], [350, 322, "end", [px, py]], [10, 300, "start", [px, py]], [350, 300, "end", [px, py]]];
  // The origin mark "0" also avoids strokes: arrows from the origin often cover its usual corner.
  const ticks = [["−" + fmt(extent), [[X(-extent), 205, "middle"], [X(-extent), 146, "middle"], [X(-extent), 222, "middle"], [X(-extent) - 18, 205, "middle"], [X(-extent) - 18, 146, "middle"]]], [fmt(extent), [[X(extent), 205, "middle"], [X(extent), 146, "middle"], [X(extent), 222, "middle"], [X(extent) + 18, 205, "middle"], [X(extent) + 18, 146, "middle"]]], [fmt(extent), [[166, Y(extent) + 5, "end"], [194, Y(extent) + 5, "start"], [166, Y(extent) + 20, "end"], [156, Y(extent) - 8, "end"], [204, Y(extent) - 8, "start"]]], ["−" + fmt(extent), [[166, Y(-extent) + 5, "end"], [194, Y(-extent) + 5, "start"], [166, Y(-extent) - 10, "end"], [156, Y(-extent) + 20, "end"], [204, Y(-extent) + 20, "start"]]]].map(([text, candidates]) => ({ text, tone: "", origin: true, candidates }));
  const requests = [...ticks, { text: "0", tone: "", origin: true, candidates: [[166, 180, "middle"], [194, 180, "middle"], [166, 146, "middle"], [194, 146, "middle"], [160, 188, "middle"], [200, 188, "middle"], [160, 140, "middle"], [200, 140, "middle"], [142, 182, "middle"], [218, 182, "middle"], [142, 140, "middle"], [218, 140, "middle"]] }];
  drawn.forEach((v) => {
    if (!v.label) return;
    const pa = [X(v.a[0]), Y(v.a[1])], pb = [X(v.b[0]), Y(v.b[1])], len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    const ux = len > 1e-6 ? (pb[0] - pa[0]) / len : 0.7071, uy = len > 1e-6 ? (pb[1] - pa[1]) / len : -0.7071;
    requests.push({ text: v.off ? `${v.label} off scale` : v.label, tone: v.tone ?? "gold", candidates: [...aroundPoint(pb[0], pb[1], ux, uy, scale), ...aroundPoint((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, -uy, ux, scale), ...corners(pb[0], pb[1])] });
  });
  points.forEach((pt) => pt.label && requests.push({ text: pt.label, tone: pt.tone ?? "gold", candidates: [...aroundPoint(X(pt.at[0]), Y(pt.at[1]), 0.7071, -0.7071, scale), ...corners(X(pt.at[0]), Y(pt.at[1]))] }));
  const placed = placeLabels(requests, fixed, [2, 2, 358, 338], segments, scale);
  return <><PanelTitle>{title}</PanelTitle><Scene svgRef={svgRef} scale={scale} label={`${label}; equal real and imaginary coordinate scales \xB1${extent} ${unitLabel}`} height={340}><line x1="44" x2="316" y1="158" y2="158" className="cx-axis" /><line x1="180" x2="180" y1="22" y2="294" className="cx-axis" /><Label x="320" y="163" anchor="start">Re</Label><Label x="188" y="26" anchor="start">Im</Label>{circle !== void 0 && circle <= extent && <circle cx="180" cy="158" r={118 * circle / extent} className="cx-ring" />}{curves.map((c, i) => <path key={i} d={c.points.map(([x, y], j) => `${j ? "L" : "M"}${X(x)},${Y(y)}`).join(" ")} className={`cx-line ${c.tone ?? "gold"} ${c.dashed ? "dashed" : ""}`} />)}{drawn.map((v, i) => <g key={i}><Arrow a={[X(v.a[0]), Y(v.a[1])]} b={[X(v.b[0]), Y(v.b[1])]} tone={v.tone ?? "gold"} dashed={v.dashed || v.off} />{v.off && <circle cx={X(v.b[0])} cy={Y(v.b[1])} r="5" className={`cx-point open ${v.tone ?? "gold"}`} />}</g>)}{points.map((v, i) => <circle key={i} cx={X(v.at[0])} cy={Y(v.at[1])} r="4" className={`cx-point ${v.tone ?? "gold"} ${v.open ? "open" : ""}`} />)}{children?.({ X, Y })}{placed.filter((p) => p.origin).map((p, i) => <Label key={"o" + i} x={p.x} y={p.y} anchor={p.anchor}>{p.text}</Label>)}<TagLabels placed={placed.filter((p) => !p.origin)} /></Scene><p className="cx-plane-units">Coordinate units: {unitLabel}. The real and imaginary axes use the same numerical scale.</p></>;
}
function PolarGuide({ X, Y, phase, radius, tone = "rose", extent = Infinity }) {
  if (phase === null || radius === 0 || radius > extent) return null;
  const arc = values((a) => a, 0, phase, 80).map(([a]) => [X(Math.cos(a) * radius * 0.32), Y(Math.sin(a) * radius * 0.32)]);
  return <><path d={arc.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")} className={`cx-line ${tone}`} /><circle cx={X(0)} cy={Y(0)} r={Math.abs(X(radius) - X(0))} className="cx-ring" /></>;
}
function polarGuideSegs({ X, Y }, phase, radius, extent = Infinity) {
  if (phase === null || radius === 0 || radius > extent) return [];
  const arc = values((a) => a, 0, phase, 40).map(([a]) => [X(Math.cos(a) * radius * 0.32), Y(Math.sin(a) * radius * 0.32)]);
  return [...polySegs(arc), ...ringSegs(X(0), Y(0), Math.abs(X(radius) - X(0)))];
}
function ProjectionGuide({ X, Y, point, tone = "gold" }) {
  return <><path d={`M${X(point[0])},${Y(point[1])}V${Y(0)}`} className="cx-reference" /><circle cx={X(point[0])} cy={Y(0)} r="4" className={`cx-point ${tone}`} /></>;
}
function SignalPlot({ phase = Math.PI / 2, time, offset = 0, title }) {
  return <Plot title={title} label="First tone gold, third tone cyan dashed, real sum rose" xRange={[0, 1]} yRange={[-3 - Math.abs(offset), 3 + Math.abs(offset)]} xLabel="time (s)" yLabel="signal (V)" cursor={time} lines={[{ points: values((t) => 2 * Math.cos(TAU * t), 0, 1), label: "1 Hz", labelAt: 0.5 }, { points: values((t) => Math.cos(3 * TAU * t + phase), 0, 1), tone: "blue", dashed: true, label: "3 Hz", labelAt: 0.25 }, { points: values((t) => harmonicValue(t, [2, 1], phase, offset), 0, 1), tone: "rose", label: "x(t)", labelAt: 0.9 }]} />;
}
function CoefficientStems({ phase = Math.PI / 2, offset = 0, titles = [] }) {
  return <Compare><Plot title={titles[0]} label="Real coefficients" xRange={[-4, 4]} yRange={[-2.2, 2.2]} xLabel="harmonic k (Hz for T=1 s)" yLabel="Re(cₖ) (V)" stems={[{ points: [[-1, 1], [1, 1]], labels: ["c₋₁", "c₁"] }, { points: [[-3, 0.5 * Math.cos(phase)], [3, 0.5 * Math.cos(phase)]], tone: "blue", labels: Math.abs(Math.cos(phase)) > 0.2 ? ["c₋₃", "c₃"] : [] }, { points: [[0, offset]], tone: "rose", labels: ["c₀"] }]} /><Plot title={titles[1]} label="Imaginary coefficients" xRange={[-4, 4]} yRange={[-2.2, 2.2]} xLabel="harmonic k (Hz for T=1 s)" yLabel="Im(cₖ) (V)" stems={[{ points: [[-3, -0.5 * Math.sin(phase)], [3, 0.5 * Math.sin(phase)]], tone: "blue", labels: Math.abs(Math.sin(phase)) > 0.2 ? ["c₋₃", "c₃"] : [] }]} /></Compare>;
}
function FiniteTransformDrawing({ samples, bin }) {
  const F = dft(samples), parts = samples.map((x, n) => multiplyComplex([x, 0], unit(-TAU * n * bin / samples.length))), bound = Math.max(1, samples.reduce((s, x) => s + Math.abs(x), 0)), running = [[0, 0]];
  parts.forEach((p) => running.push([running.at(-1)[0] + p[0], running.at(-1)[1] + p[1]]));
  return <><Compare><Plot label="Committed indexed real samples" xRange={[-0.5, samples.length - 0.5]} yRange={[-4.5, 4.5]} xLabel="sample n" yLabel="sample value (V)" stems={[{ points: samples.map((x, n) => [n, x]), labels: samples.length <= 4 ? samples.map((_, n) => `x[${n}]`) : [] }]} /><Plane label={`Actual tip-to-tail contributions for bin ${bin}; sum ${ctext(F[bin])}`} extent={bound * 1.15} unitLabel="coefficient (V)" vectors={parts.map((p, n) => ({ start: running[n], end: running[n + 1], tone: ["gold", "blue", "rose", "violet"][n % 4], label: Math.hypot(...p) > 1e-9 ? `n=${n}` : undefined }))} points={[{ at: F[bin], tone: "rose", label: `X[${bin}]` }]} /></Compare><p>Each arrow is labelled by its source index n and its value is in the table. All bins of this committed record share extent ±{fmt(bound * 1.15)} V; the bound changes only when the committed record changes.</p><Table label="Source indices, rotation weights and actual contributions" headers={["n", "x[n]", "weight", "contribution"]} rows={samples.map((x, n) => [n, fmt(x), ctext(unit(-TAU * n * bin / samples.length)), ctext(parts[n])])} /><Ledger items={[[`X[${bin}]`, ctext(F[bin])], ["inverse", dft(F, true).map(ctext).join(", ")], ["time energy (V\xB2)", fmt(samples.reduce((s, x) => s + x * x, 0))], ["Σ|X|\xB2/N (V\xB2)", fmt(F.reduce((s, z) => s + z[0] ** 2 + z[1] ** 2, 0) / samples.length)]]} /></>;
}
function WindowDrawing({ state, compare, names = ["selected window", "other window"] }) {
  return <><Compare><Plot label="Actual window weights" xRange={[0, state.count / 64]} yRange={[0, 1.1]} xLabel="time (s)" yLabel="weight (dimensionless)" lines={[{ points: state.weights.map((w, n) => [n / 64, w]) }]} /><Plot label="Actual weighted observations" xRange={[0, state.count / 64]} yRange={[-1.2, 1.2]} xLabel="time (s)" yLabel="weighted sample (V)" stems={[{ points: state.weighted.map((x, n) => [n / 64, x]), r: 2.4 }]} /></Compare><Plot label="Finite record transform; primary gold and comparison cyan" xRange={[0, 12]} yRange={[0, 1.3]} xLabel="frequency (Hz)" yLabel="normalized amplitude (V)" lines={[{ points: state.curve.map((r) => [r.frequency, r.amplitude]), label: compare ? names[0] : undefined, labelAt: 0.85 }, ...compare ? [{ points: compare.curve.map((r) => [r.frequency, r.amplitude]), tone: "blue", dashed: true, label: names[1], labelAt: 0.15 }] : []]} dots={state.bins.filter((r) => r.frequency <= 12).map((r) => ({ x: r.frequency, y: r.amplitude, r: 2 }))} /><Ledger items={[[`N=${state.count}, M=${state.paddedCount}`, "same observations; added zeros change grid"], ["grid spacing (Hz)", fmt(state.gridSpacing)], ["last observed time (s)", fmt((state.count - 1) / 64)], ["continuation period (s)", fmt(state.count / 64)], ["Σw, Σw\xB2", `${fmt(state.weightSum)}, ${fmt(state.weightSquares)}`], ["density sum \xD7 spacing (V\xB2)", fmt(state.densityIntegral)]]} /></>;
}
function RocDrawing({ side = "right", sigma = 0, omega = 1, strip = false, title }) {
  const X = (x) => 66 + (x + 3) * 262 / 6, Y = (y) => 228 - (y + 4) * 186 / 8;
  const shade = strip ? [X(-1), X(1)] : side === "right" ? [X(-1), X(3)] : [X(-3), X(-1)];
  const rocX = strip ? X(-0.55) : side === "right" ? X(1.6) : X(-2.2);
  return <><PanelTitle>{title}</PanelTitle><Scene label={strip ? "Open strip −1<sigma<1; imaginary axis inside" : `Open ${side} ROC with pole −1; selected sigma${sigma}, omega${omega}`}><rect x={shade[0]} y="42" width={shade[1] - shade[0]} height="186" className="cx-roc" /><line x1={X(0)} x2={X(0)} y1="42" y2="228" className="cx-axis" /><line x1="66" x2="328" y1={Y(0)} y2={Y(0)} className="cx-axis" />{[-1, ...strip ? [1] : []].map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1="42" y2="228" className="cx-cursor" /><Label x={X(v)} y="256">{v === -1 ? "−1" : String(v)}</Label><PoleMark x={X(v)} y={Y(0)} /></g>)}<Label x={rocX} y="66" tone="gold">ROC</Label><circle cx={X(sigma)} cy={Y(omega)} r="5" className="cx-point gold" /><Label x="66" y="23" anchor="start">ω (rad/s)</Label><Label x="196" y="291">σ (s⁻¹); shaded domain is open</Label><Label x={X(0) + 12} y={Y(0) + 20}>0</Label></Scene></>;
}
function StartupDrawing({ rate = TAU, phase = Math.PI / 2, initial = 0, time = 0 }) {
  const s = filterResponse(rate, phase, initial);
  return <><Plot label="Steady cyan dashed, initial correction gold, total rose" xRange={[0, 2]} yRange={[-6.5, 6.5]} xLabel="time (s)" yLabel="output (V)" cursor={time} lines={[{ points: s.points.map((p) => [p.time, p.transient]), label: "correction", labelAt: 0.12 }, { points: s.points.map((p) => [p.time, p.steady]), tone: "blue", dashed: true, label: "steady", labelAt: 0.6 }, { points: s.points.map((p) => [p.time, p.total]), tone: "rose", label: "total", labelAt: 0.85 }]} /><Ledger items={[["steady at cursor (V)", fmt(s.points[Math.round(time * 256)].steady)], ["initial correction at cursor (V)", fmt(s.points[Math.round(time * 256)].transient)], ["total at cursor (V)", fmt(s.points[Math.round(time * 256)].total)], ["initial output (V)", fmt(initial)]]} /></>;
}
function signedLog(v) {
  return Math.sign(v) * Math.log10(1 + Math.abs(v));
}
export {
  Arrow,
  Choice,
  CoefficientStems,
  Compare,
  Controls,
  Figure,
  FiniteTransformDrawing,
  Label,
  Ledger,
  PanelTitle,
  PoleMark,
  Plane,
  Plot,
  PolarGuide,
  ProjectionGuide,
  Range,
  RocDrawing,
  Scene,
  SignalPlot,
  StartupDrawing,
  TAU,
  Table,
  TagLabels,
  WindowDrawing,
  aroundPoint,
  arrowSegs,
  clipSeg,
  ctext,
  dft,
  dotSegs,
  finiteExponentialIntegral,
  fmt,
  marginCandidates,
  placeLabels,
  polarGuideSegs,
  poleSegs,
  polySegs,
  ringSegs,
  signedLog,
  sinc,
  textBox,
  unit,
  useTextScale,
  values
};

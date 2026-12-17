import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { MATROID_PRESETS } from "../../data/combinatorial-optimization-models.js";
import { members, distance, ROUTE_POINTS } from "../../data/combinatorial-optimization-flow-models.js";
import "./combinatorial-optimization-flow.css";
// Role colours: amber = selected/result, cyan = comparison, lilac = added/auxiliary, rose = infeasible/rejected.
const ink = ["#e6ad68", "#77bfd0", "#b79ad8", "#e6a1ad", "#a3b8db", "#d7cfb2"];
// Identity colours for workers, vertices, items and tests. Amber is deliberately absent: it marks selection only.
const idInk = ["#77bfd0", "#b79ad8", "#e6a1ad", "#a3b8db", "#d7cfb2", "#e79584"];
const fmt = (value) => value === null || value === void 0 || Number.isNaN(value) ? "—" : value === Infinity ? "∞" : value === -Infinity ? "−∞" : typeof value === "number" ? Number(value.toFixed(6)).toString() : String(value);
const frac = (value) => {
  if (typeof value !== "number" || !Number.isFinite(value) || Number.isInteger(value)) return fmt(value);
  for (let d = 2; d <= 12; d++) if (Math.abs(value * d - Math.round(value * d)) < 1e-9) return `${Math.round(value * d)}/${d}`;
  return fmt(value);
};
const sum = (values) => values.reduce((a, b) => a + b, 0);
const SceneContext = createContext({ fs: 13, W: 620, H: 360 });
function Figure({ id, title, caption, children }) {
  return <figure className="co-figure" data-co-mechanism={id} aria-label={title}>{children}<figcaption>{caption}</figcaption></figure>;
}
// Label size in user units so that every drawing paints its labels at one screen size
// (12 px at normal text, 15 px at 200% text), whatever the drawing's own width.
function useLabelSize(width) {
  const ref = useRef(null), [fs, setFs] = useState(13);
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return void 0;
    const update = () => {
      const w = svg.getBoundingClientRect().width;
      if (!w) return;
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const target = 12 + Math.max(0, root - 16) * 0.1875;
      const next = Math.round(target * width / w * 10) / 10;
      setFs((f) => f === next ? f : next);
    };
    update();
    if (typeof ResizeObserver === "undefined") return void 0;
    const ro = new ResizeObserver(update);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [width]);
  return [ref, fs];
}
function Scene({ title, name, description = "", width = 620, height = 360, children, after = null }) {
  const id = useId(), [ref, fs] = useLabelSize(width);
  const H = typeof height === "function" ? height(fs) : height;
  const body = typeof children === "function" ? children(fs) : children;
  const visible = name === void 0 ? title : name;
  return <div className="co-scene">{visible && <p className="co-panel-name">{visible}</p>}<svg ref={ref} viewBox={`0 0 ${width} ${H}`} role="img" aria-labelledby={`${id}-title ${id}-desc`} style={{ maxWidth: `${width}px`, fontSize: `${fs}px` }}><title id={`${id}-title`}>{title}</title><desc id={`${id}-desc`}>{description}</desc><SceneContext.Provider value={{ fs, W: width, H }}>{body}</SceneContext.Provider></svg>{after && after(fs)}</div>;
}
const textOf = (children) => typeof children === "string" || typeof children === "number" ? String(children) : Array.isArray(children) && children.every((c) => typeof c === "string" || typeof c === "number") ? children.join("") : null;
// Keeps a plain-text label inside its drawing at every label size.
function Label({ x, y, children, color = "#d4dbe6", anchor = "middle", ...props }) {
  const { fs, W, H } = useContext(SceneContext), text = textOf(children);
  let px = Number(x), py = Number(y);
  if (text !== null) {
    const est = text.length * 0.6 * fs;
    if (anchor === "middle") px = Math.max(est / 2 + 2, Math.min(px, W - est / 2 - 2));
    else if (anchor === "start") px = Math.max(2, Math.min(px, W - est - 2));
    else px = Math.min(W - 2, Math.max(px, est + 2));
  }
  py = Math.max(fs * 0.85, Math.min(py, H - fs * 0.25));
  return <text x={px} y={py} textAnchor={anchor} fill={color} {...props}>{children}</text>;
}
function Sub({ children }) {
  return <tspan baselineShift="sub" fontSize="82%">{children}</tspan>;
}
function Arrow({ from, to, color = ink[0], dashed = false, width = 2, label = null }) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const tip = [to, [to[0] - 8 * Math.cos(angle - 0.4), to[1] - 8 * Math.sin(angle - 0.4)], [to[0] - 8 * Math.cos(angle + 0.4), to[1] - 8 * Math.sin(angle + 0.4)]];
  return <g><line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={width} strokeDasharray={dashed ? "5 4" : void 0} />{Math.hypot(to[0] - from[0], to[1] - from[1]) > 1 && <polygon points={tip.map((p) => p.join(",")).join(" ")} fill={color} />} {label !== null && <Label x={(from[0] + to[0]) / 2} y={(from[1] + to[1]) / 2 - 12} color={color}>{label}</Label>}</g>;
}
// A table that does not fit its column becomes one labelled block per row (unless noStack);
// only a table that still overflows shows the keyboard hint.
function useFit(noStack) {
  const ref = useRef(null), [mode, setMode] = useState({ stacked: false, need: 0, over: false });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return void 0;
    const update = () => {
      const table = el.querySelector("table"), avail = el.clientWidth;
      setMode((m) => {
        if (m.stacked) return avail >= m.need ? { stacked: false, need: 0, over: false } : m;
        const need = table ? table.scrollWidth : 0;
        if (need > avail + 1) return noStack ? m.over ? m : { ...m, over: true } : { stacked: true, need, over: false };
        return m.over ? { ...m, over: false } : m;
      });
    };
    update();
    if (typeof ResizeObserver === "undefined") return void 0;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  });
  return [ref, mode];
}
const longToken = (v) => typeof v === "string" && /\S{22,}/.test(v);
// A long comma list breaks after its commas; a long hash is a machine token shown as code.
const listToken = (v) => longToken(v) && /\d,\S/.test(v);
const cellText = (v) => {
  if (listToken(v)) return String(v).split(/(?<=,)/).flatMap((part, i) => i ? [<wbr key={i} />, part] : [part]);
  if (longToken(v) && /^[0-9a-f]{32,}$/i.test(v)) return <code>{v}</code>;
  return fmt(v);
};
function Table({ label, headers, rows, tall = null, cellClass = null, focusRow = null, noStack = false }) {
  const [ref, mode] = useFit(noStack), isTall = tall ?? rows.length > 8;
  useEffect(() => {
    if (focusRow === null || !ref.current) return;
    const row = ref.current.querySelector(`tbody tr:nth-child(${focusRow + 1})`);
    if (row) ref.current.scrollTop = Math.max(0, row.offsetTop - ref.current.clientHeight / 2);
  }, [focusRow, mode.stacked]);
  return <>{mode.over && <p className="co-window-hint">This table is wider than the column: focus it and use the arrow keys to read every column.</p>}<div ref={ref} className={`co-table-scroll${isTall ? " co-table-scroll--tall" : ""}${mode.stacked ? " co-table--stacked" : ""}`} role="region" tabIndex={0} aria-label={label}><table><caption>{label}</caption><thead><tr>{headers.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className={[cellClass?.(i, j), longToken(v) && !listToken(v) ? "co-break" : ""].filter(Boolean).join(" ") || void 0}><span className="co-cell-head" aria-hidden="true">{headers[j]}</span><span>{cellText(v)}</span></td>)}</tr>)}</tbody></table></div></>;
}
function Compare({ children }) {
  return <div className="co-comparison">{children}</div>;
}
function Matrix({ title, values, rowNames = null, columnNames = null, selected = [], sums = false }) {
  const columns = values[0]?.length ?? 0;
  const rowLabels = values.map((_, i) => String(rowNames?.[i] ?? i)), colLabels = Array.from({ length: columns }, (_, j) => String(columnNames?.[j] ?? j));
  const cell = Math.max(72, ...values.flat().map((v) => fmt(v).length * 10 + 22), ...colLabels.map((c) => c.length * 13 + 12));
  const left = 40 + Math.max(1, ...rowLabels.map((r) => r.length)) * 13, top = 54, width = left + (columns + Number(sums)) * cell + 28, height = top + values.length * 61 + (sums ? 60 : 25);
  const isSel = (i, j) => selected.some(([a, b]) => a === i && b === j);
  return <Scene title={title} width={width} height={height} description="Each cell retains its row and column address. A crossed-out cell is unavailable, not a zero cost. White outlines mark selected cells.">{colLabels.map((c, j) => <Label key={j} x={left + cell * j + (cell - 9) / 2} y={27}>{c}</Label>)}{values.map((row, i) => <g key={i}><Label x={left - 12} y={top + i * 61 + 29} anchor="end" color={idInk[i % idInk.length]}>{rowLabels[i]}</Label>{row.map((v, j) => <g key={j}><rect x={left + cell * j} y={top + 61 * i} width={cell - 9} height="47" fill={idInk[i % idInk.length]} fillOpacity={isSel(i, j) ? ".3" : ".07"} stroke={isSel(i, j) ? "#f0f2f7" : "#596879"} strokeWidth={isSel(i, j) ? 2.5 : 1} /><Label x={left + cell * j + (cell - 9) / 2} y={top + 61 * i + 29} color={idInk[i % idInk.length]}>{v === null ? "\xD7" : fmt(v)}</Label></g>)}{sums && <Label x={left + cell * columns + (cell - 9) / 2} y={top + 61 * i + 29}>{sum(row)}</Label>}</g>)}{sums && <>{Array.from({ length: columns }, (_, j) => <Label key={j} x={left + cell * j + (cell - 9) / 2} y={top + values.length * 61 + 26}>{sum(values.map((r) => r[j]))}</Label>)}<Label x={left - 12} y={top + values.length * 61 + 26} anchor="end">Σ</Label></>}</Scene>;
}
const smallNodes = (count = 4) => count === 2 ? [{ x: 150, y: 130, label: "A" }, { x: 420, y: 130, label: "B" }] : count === 3 ? [{ x: 280, y: 68, label: "A" }, { x: 110, y: 248, label: "B" }, { x: 450, y: 248, label: "C" }] : [{ x: 130, y: 75, label: "A" }, { x: 440, y: 75, label: "B" }, { x: 440, y: 250, label: "C" }, { x: 130, y: 250, label: "D" }].slice(0, count);
const boxHit = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
const circleHit = (c, b) => {
  const dx = Math.max(b.x0 - c.x, 0, c.x - b.x1), dy = Math.max(b.y0 - c.y, 0, c.y - b.y1);
  return dx * dx + dy * dy < c.r * c.r;
};
// Places an edge label beside its own edge, moving it outward or along the edge until it clears nodes,
// earlier labels and every drawn edge stroke (sampled points in strokes). The returned box is marked
// bad when no tried position is clear.
function placeLabel(point, normal, text, fs, circles, placed, W, H, strokes = []) {
  const hw = String(text).length * 0.32 * fs + 4, hh = 0.62 * fs, base = Math.abs(normal[0]) * hw + Math.abs(normal[1]) * hh + 4, along = [normal[1], -normal[0]];
  const make = (off, shift) => {
    const cx = Math.max(hw + 2, Math.min(point[0] + normal[0] * off + along[0] * shift, W - hw - 2)), cy = Math.max(hh + 2, Math.min(point[1] + normal[1] * off + along[1] * shift, H - hh - 2));
    return { cx, cy, x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh };
  };
  const area = (p, q) => Math.max(0, Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0)) * Math.max(0, Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0));
  let best = null, bestCost = Infinity;
  for (const k of [0, 1, 2]) for (const shift of [0, 1.6 * fs, -1.6 * fs, 3.2 * fs, -3.2 * fs]) for (const sgn of [1, -1]) {
    const b = make(sgn * (base + k * fs * 0.9), shift);
    const nodeHit = circles.some((c) => circleHit(c, b)), strokeHits = strokes.filter(([sx, sy]) => sx > b.x0 - 2 && sx < b.x1 + 2 && sy > b.y0 - 2 && sy < b.y1 + 2).length, overlap = placed.reduce((t, q) => t + area(b, q), 0);
    const clean = !nodeHit && !strokeHits && !overlap, cost = (clean ? 0 : 1e6) + strokeHits * 1e3 + overlap * 10 + k * 2 + Math.abs(shift) * 0.05;
    if (cost < bestCost) { best = { ...b, bad: !clean }; bestCost = cost; }
    if (clean) break;
  }
  placed.push(best);
  return best;
}
// A node-and-edge drawing. Edges end at node rims; node details and edge labels take the first nearby
// position that no stroke, node or other label touches. When some edge label finds no clear position
// (a dense residual network at a narrow width), every edge label moves into a list under the drawing.
function Graph({ title, name, nodes, edges, selectedNodes = [], highlight = [], selectedEdges = [], directed = false, width = 620, height = 360, degree = null, stretch = true, maxRadius = Infinity }) {
  const layout = (fs) => {
    const k = stretch ? Math.max(1, fs / 15) : 1, H = height * k, r = Math.min(maxRadius, Math.max(19, 0.8 * fs));
    const pts = nodes.map((n) => ({ ...n, y: n.y * k }));
    const circles = pts.map((n) => ({ x: n.x, y: n.y, r: r + 3 })), placed = [];
    const seen = new Map(), keys = edges.map((e) => [e.a, e.b].sort((a, b) => a - b).join(":")), totals = keys.reduce((m, key) => (m[key] = (m[key] || 0) + 1, m), {});
    const drawn = edges.map((e, i) => {
      const a = pts[e.a], b = pts[e.b], key = keys[i], lane = (seen.get(key) || 0) - (totals[key] - 1) / 2;
      seen.set(key, (seen.get(key) || 0) + 1);
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), orientation = e.a < e.b ? 1 : -1, nx = -dy / len * orientation, ny = dx / len * orientation, offset = lane * 32 + (e.bend || 0);
      // An explicit control point (e.control) bends an edge; either way it leaves and enters the rims toward its control point.
      const c = e.control ? [e.control[0], e.control[1] * k] : [(a.x + b.x) / 2 + offset * nx, (a.y + b.y) / 2 + offset * ny];
      const rim = (n) => { const ux = c[0] - n.x, uy = c[1] - n.y, ul = Math.hypot(ux, uy) || 1; return [n.x + ux / ul * r, n.y + uy / ul * r]; }, p = rim(a), q = rim(b);
      const t = e.labelT ?? 0.5, labelPoint = [(1 - t) ** 2 * p[0] + 2 * (1 - t) * t * c[0] + t ** 2 * q[0], (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * c[1] + t ** 2 * q[1]];
      const color = e.color || (highlight.includes(i) ? "#f4f5f8" : selectedEdges.includes(i) ? ink[0] : e.added ? ink[2] : "#7f90a4");
      const angle = Math.atan2(q[1] - c[1], q[0] - c[0]);
      const tip = [q, [q[0] - 8 * Math.cos(angle - 0.4), q[1] - 8 * Math.sin(angle - 0.4)], [q[0] - 8 * Math.cos(angle + 0.4), q[1] - 8 * Math.sin(angle + 0.4)]];
      const side = offset < 0 ? -1 : 1, text = e.label ?? e.cost;
      return { e, i, a, b, p, q, c, tip, color, text, labelPoint, normal: [nx * side, ny * side] };
    });
    const strokes = drawn.flatMap((d) => Array.from({ length: 81 }, (_, j) => { const t = j / 80; return [(1 - t) ** 2 * d.p[0] + 2 * (1 - t) * t * d.c[0] + t ** 2 * d.q[0], (1 - t) ** 2 * d.p[1] + 2 * (1 - t) * t * d.c[1] + t ** 2 * d.q[1]]; }));
    const free = (b) => b.x0 >= 2 && b.x1 <= width - 2 && b.y0 >= 2 && b.y1 <= H - 2 && !circles.some((c) => circleHit(c, b)) && !strokes.some(([sx, sy]) => sx > b.x0 - 2 && sx < b.x1 + 2 && sy > b.y0 - 2 && sy < b.y1 + 2) && !placed.some((q) => q.x0 < b.x1 && b.x0 < q.x1 && q.y0 < b.y1 && b.y0 < q.y1);
    // Degree tags stay above their node; a detail tries below, above, left and right of its node.
    const degreeBoxes = degree ? pts.map((n) => { const b = { x0: n.x - 2 * fs, x1: n.x + 2 * fs, y0: n.y - r - 1.4 * fs, y1: n.y - r - 0.2 * fs }; placed.push(b); return b; }) : [];
    const details = pts.map((n) => {
      if (n.detail === void 0) return null;
      const w = String(n.detail).length * 0.6 * fs, h = 1.1 * fs;
      const options = [[n.x, n.y + r + 1.1 * fs, "middle"], [n.x, n.y - r - 0.4 * fs, "middle"], [n.x - r - 6, n.y + 0.35 * fs, "end"], [n.x + r + 6, n.y + 0.35 * fs, "start"]];
      const box = ([x, y, a]) => { const x0 = a === "start" ? x : a === "end" ? x - w : x - w / 2; return { x0, x1: x0 + w, y0: y - 0.85 * fs, y1: y - 0.85 * fs + h }; };
      const pick = options.find((o) => free(box(o)));
      if (!pick) return null;
      placed.push(box(pick));
      return pick;
    });
    const boxes = drawn.map((d) => d.text === void 0 ? null : placeLabel(d.labelPoint, d.normal, d.text, fs, circles, placed, width, H, strokes));
    // A node detail with no clear place moves, with every other detail, into the list as well.
    const detailsListed = pts.some((n, i) => n.detail !== void 0 && !details[i]);
    return { r, pts, drawn, boxes, details: detailsListed ? pts.map(() => null) : details, degreeBoxes, listed: boxes.some((b) => b && b.bad), detailsListed };
  };
  const arrow = (d) => directed || d.e.directed ? "→" : "–";
  return <Scene title={title} name={name} width={width} height={(fs) => height * (stretch ? Math.max(1, fs / 15) : 1)} description="Node locations are illustrative and stay fixed across related states. Labels give the actual cost or load; geometric edge length is not that quantity." after={(fs) => { const { drawn, listed, pts, detailsListed } = layout(fs); return <>{listed && <ul className="co-edge-list" aria-label="Edge labels">{drawn.filter((d) => d.text !== void 0).map((d) => <li key={d.e.id ?? d.i} style={{ color: d.color }}>{`${d.a.label} ${arrow(d)} ${d.b.label}: ${d.text}`}</li>)}</ul>}{detailsListed && <ul className="co-edge-list" aria-label="Node labels">{pts.filter((n) => n.detail !== void 0).map((n, i) => <li key={i}>{`${n.label}: ${n.detail}`}</li>)}</ul>}</>; }}>{(fs) => {
    const { r, pts, drawn, boxes, details, listed } = layout(fs);
    return <>{drawn.map((d, j) => <g key={d.e.id ?? d.i}><title>{`${d.a.label} to ${d.b.label}; ${d.text ?? ""}`}</title><path d={`M${d.p} Q${d.c} ${d.q}`} stroke={d.color} strokeWidth={highlight.includes(d.i) || selectedEdges.includes(d.i) ? 3 : 1.5} fill="none" strokeDasharray={d.e.dashed ? "5 4" : void 0} />{(directed || d.e.directed) && <polygon points={d.tip.map((p2) => p2.join(",")).join(" ")} fill={d.color} />}{!listed && boxes[j] && <Label x={boxes[j].cx} y={boxes[j].cy + 0.35 * fs} color={d.color} stroke="#080808" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">{d.text}</Label>}</g>)}{pts.map((n, i) => <g key={i}><circle cx={n.x} cy={n.y} r={r} fill={idInk[i % idInk.length]} fillOpacity={selectedNodes.includes(i) ? ".3" : ".1"} stroke={selectedNodes.includes(i) ? "#f0f2f7" : idInk[i % idInk.length]} strokeWidth={selectedNodes.includes(i) ? 3 : 1.5} /><Label x={n.x} y={n.y + 0.35 * fs} color={idInk[i % idInk.length]}>{n.label}</Label>{details[i] && <Label x={details[i][0]} y={details[i][1]} anchor={details[i][2]}>{n.detail}</Label>}{degree && <Label x={n.x} y={n.y - r - 0.5 * fs}>{`d=${degree[i]}`}</Label>}</g>)}</>;
  }}</Scene>;
}
function Assignment({ title, costs, pairs = [], completeNetwork = false, residual = null, path = [], potentials = null }) {
  const n = costs.length, m = costs[0].length, height = Math.max(220, 50 + Math.max(n, m) * 95);
  const nodes = [...Array.from({ length: n }, (_, i) => ({ x: 165, y: 60 + i * 95, label: String.fromCharCode(65 + i) })), ...Array.from({ length: m }, (_, j) => ({ x: 465, y: 60 + j * 95, label: String(j + 1) })), { x: 42, y: height / 2 - 12, label: "s" }, { x: 592, y: height / 2 - 12, label: "t" }];
  if (potentials) nodes.forEach((node, i) => {
    node.detail = `p ${fmt(potentials[i])}`;
  });
  const edges = residual ? residual.filter((a) => a.residual > 0).map((a) => ({ a: a.from, b: a.to, cost: a.cost, label: `c${a.cost} r${a.residual}`, directed: true, color: a.forward ? "#7f90a4" : ink[2] })) : costs.flatMap((row, i) => row.flatMap((c, j) => c === null ? [] : [{ a: i, b: n + j, cost: c }]));
  if (completeNetwork && !residual) {
    for (let i = 0; i < n; i++) edges.push({ a: n + m, b: i, label: "c0 u1", directed: true });
    for (let j = 0; j < m; j++) edges.push({ a: n + j, b: n + m + 1, label: "c0 u1", directed: true });
  }
  edges.forEach((edge) => {
    const workerToJob = edge.a < n && edge.b >= n && edge.b < n + m;
    const jobToWorker = edge.b < n && edge.a >= n && edge.a < n + m;
    if (workerToJob || jobToWorker) edge.labelT = workerToJob ? 0.25 : 0.75;
  });
  const chosen = residual ? [] : edges.map((e, i) => pairs.some((p) => p.worker === e.a && n + p.job === e.b) ? i : null).filter((i) => i !== null);
  const highlighted = residual ? edges.map((e, i) => path.some((p) => p.from === e.a && p.to === e.b) ? i : null).filter((i) => i !== null) : [];
  return <Graph title={title} nodes={completeNetwork || residual ? nodes : nodes.slice(0, n + m)} edges={edges} selectedEdges={chosen} highlight={highlighted} directed={completeNetwork || !!residual} width={640} height={height} />;
}
function Ruler({ title, min = 0, max, unit, marks, ticks = null }) {
  const scale = 440 / (max - min), x = (v) => 90 + (v - min) * scale;
  const gap = (fs) => Math.max(35, fs * 1.7), top = (fs) => 70 + fs * 0.6;
  const anchorFor = (v) => x(v) < 190 ? "start" : x(v) > 430 ? "end" : "middle";
  return <Scene title={title} width={620} height={(fs) => top(fs) + fs * 2.4 + marks.length * gap(fs) + 8} description={`Common ${unit} ruler from ${min} through ${max}. Marks use actual quantities.`}>{(fs) => {
    const y0 = top(fs), first = y0 + fs * 2.6;
    // Each mark's label sits on its own row and later marks' lines pass through that row, so the label
    // takes a side of its own line that no later line enters (default side first). Where no side is free,
    // the later line is interrupted around the label instead of running through it. Tick values sit above
    // the axis, where no mark line runs.
    const place = marks.map((m, i) => {
      const w = `${m.label} ${fmt(m.value)}`.length * 0.6 * fs, px = x(m.value), later = marks.slice(i + 1).map((k) => x(k.value));
      const options = [[anchorFor(m.value), anchorFor(m.value) === "start" ? px - 6 : anchorFor(m.value) === "end" ? px + 6 : px], ["start", px + 8], ["end", px - 8], ["start", px - 6], ["end", px + 6]];
      const span = ([a, lx]) => a === "start" ? [lx, lx + w] : a === "end" ? [lx - w, lx] : [lx - w / 2, lx + w / 2];
      const [anchor, lx] = options.find((o) => { const [l, r] = span(o); return l >= 2 && r <= 618 && !later.some((k) => k > l - 4 && k < r + 4); }) || options[0];
      const [l, r] = span([anchor, lx]);
      return { anchor, lx, l: Math.max(2, l), r: Math.min(618, r) };
    });
    const lineFor = (m, i) => {
      const px = x(m.value), end = first + i * gap(fs) - fs * 0.9;
      const cuts = place.slice(0, i).map((p, k) => px > p.l - 4 && px < p.r + 4 ? [first + k * gap(fs) - fs * 1.0, first + k * gap(fs) + fs * 0.45] : null).filter(Boolean);
      let d = "", at = y0;
      for (const [a, b] of cuts) { if (a > at) d += `M${px} ${at}V${a}`; at = Math.max(at, b); }
      if (end > at) d += `M${px} ${at}V${end}`;
      return d;
    };
    return <><Label x={90} y={fs * 1.1} anchor="start">{unit}</Label><path d={`M90 ${y0}H530`} stroke="#8798ad" />{(ticks || [...new Set([min, ...min < 0 && max > 0 ? [0] : [], max])]).map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={y0 - 6} y2={y0 + 6} stroke="#a0b0c3" /><Label x={x(t)} y={y0 - fs * 0.9}>{fmt(t)}</Label></g>)}{marks.map((m, i) => <g key={i}><path d={lineFor(m, i)} fill="none" stroke={m.color || ink[i % ink.length]} strokeDasharray={m.dashed ? "4 4" : void 0} /><circle cx={x(m.value)} cy={y0} r="4" fill={m.color || ink[i % ink.length]} /><Label x={place[i].lx} y={first + i * gap(fs)} anchor={place[i].anchor} color={m.color || ink[i % ink.length]}>{`${m.label} ${fmt(m.value)}`}</Label></g>)}</>;
  }}</Scene>;
}
function Intervals({ title, selected = [0, 1, 2], overlaps = [], weights = [3, 2, 2] }) {
  const intervals = [[0, 2], [0, 1], [1, 2]], X = (t) => 80 + t * 195;
  return <Scene title={title} width={620} height={300} description="The time ruler uses identical units in every interval state. Left endpoints are included; right endpoints are open."><path d="M80 250H470" stroke="#8596a9" />{[0, 1, 2].map((t) => <Label key={t} x={X(t)} y={276}>{t}</Label>)}<Label x={540} y={276}>time</Label>{intervals.map(([a, b], i) => <g key={i}><Label x={56} y={58 + i * 65} anchor="end" color={idInk[i]}>{String.fromCharCode(65 + i)}</Label><line x1={X(a)} x2={X(b)} y1={52 + i * 65} y2={52 + i * 65} stroke={idInk[i]} strokeWidth={selected.includes(i) ? 10 : 3} opacity={selected.includes(i) ? 0.95 : 0.35} />{selected.includes(i) && <line x1={X(a)} x2={X(b)} y1={40 + i * 65} y2={40 + i * 65} stroke={ink[0]} strokeWidth="2" />}<circle cx={X(a)} cy={52 + i * 65} r="5" fill={idInk[i]} /><circle cx={X(b)} cy={52 + i * 65} r="5" stroke={idInk[i]} fill="#080808" /><Label x={540} y={58 + i * 65} color={idInk[i]}>v {weights[i]}</Label></g>)}{overlaps.map(([a, b], i) => {
    const lo = Math.max(intervals[a][0], intervals[b][0]), hi = Math.min(intervals[a][1], intervals[b][1]);
    return <g key={i}><rect x={X(lo)} y={32 + a * 65} width={X(hi) - X(lo)} height="39" fill={ink[3]} fillOpacity=".15" /><Label x={(X(lo) + X(hi)) / 2} y={82 + b * 65} color={ink[3]}>× overlap</Label></g>;
  })}</Scene>;
}
function Independence({ title, kind, mask, weights = null }) {
  const p = MATROID_PRESETS[kind], selected = members(mask, p.names.length);
  if (kind === "intervals") {
    const overlaps = selected.flatMap((a, i) => selected.slice(i + 1).filter((b) => Math.max(p.intervals[a][0], p.intervals[b][0]) < Math.min(p.intervals[a][1], p.intervals[b][1])).map((b) => [a, b]));
    return <Intervals title={title} selected={selected} overlaps={overlaps} weights={weights || p.weights} />;
  }
  if (kind === "graphic") return <Graph title={title} nodes={smallNodes()} edges={p.edges.map(([a, b], i) => {
    const diagonal = a + b === 2 && Math.abs(a - b) === 2 || a + b === 4 && Math.abs(a - b) === 2;
    return { a, b, label: `${p.names[i]} \xB7 ${(weights || p.weights)[i]}`, dashed: !selected.includes(i), labelT: diagonal ? 0.27 : 0.5 };
  })} selectedEdges={selected} />;
  return <Scene title={title} width={620} height={185} description="Four labelled candidates; at most two selected incidences may enter the two actual slots.">{p.names.map((n, i) => <g key={i}><circle cx={90 + i * 125} cy="60" r="23" fill={idInk[i]} fillOpacity={selected.includes(i) ? ".3" : ".08"} stroke={selected.includes(i) ? "#eff1f6" : idInk[i]} strokeWidth={selected.includes(i) ? 3 : 1.5} /><Label x={90 + i * 125} y={66} color={idInk[i]}>{n}</Label><Label x={90 + i * 125} y={108}>v {(weights || p.weights)[i]}</Label></g>)}{selected.map((i, slot) => <SceneContext.Consumer key={i}>{({ fs }) => <Arrow from={[90 + i * 125, 108 + 0.3 * fs + 4]} to={[235 + slot * 90, 141]} color={ink[0]} />}</SceneContext.Consumer>)}{[0, 1].map((i) => <rect key={i} x={215 + i * 90} y="142" width="45" height="30" fill="none" stroke="#a0acbb" />)}</Scene>;
}
function Incidence({ title, sets, universeSize = 6, selected = [], covered = 0, added = [], charges = null }) {
  const left = 105, slot = 72, top = 68, width = left + slot * universeSize + 40, height = top + sets.length * 68 + (charges ? 130 : 55);
  return <Scene title={title} width={width} height={height} description="Columns are individual requirements; a filled dot is membership in the test row. White outlines mark selected tests; the lower row marks covered requirements, with a white ring on fresh ones.">{Array.from({ length: universeSize }, (_, e) => <Label key={e} x={left + e * slot} y="28">{e + 1}</Label>)}{sets.map((s, i) => <g key={i}><Label x={left - 32} y={top + i * 68 - 6} color={idInk[i % idInk.length]} anchor="end">{s.name}</Label><Label x={left - 32} y={top + i * 68 + 27} anchor="end">c {frac(s.cost)}</Label>{selected.includes(i) && <rect x={left - 20} y={top + i * 68 - 21} width={slot * (universeSize - 1) + 40} height="42" rx="2" fill="none" stroke="#eff1f7" />}{Array.from({ length: universeSize }, (_, e) => <g key={e}><circle cx={left + e * slot} cy={top + i * 68} r="11" fill={s.elements.includes(e) ? idInk[i % idInk.length] : "none"} fillOpacity={s.elements.includes(e) ? ".65" : "0"} stroke={s.elements.includes(e) ? idInk[i % idInk.length] : "#3f4b5c"} />{s.elements.includes(e) && <line x1={left + e * slot} x2={left + e * slot} y1={top + i * 68 + 12} y2={top + sets.length * 68 + 1} stroke={idInk[i % idInk.length]} strokeOpacity={selected.includes(i) ? ".5" : ".1"} strokeDasharray={selected.includes(i) ? void 0 : "3 4"} />}</g>)}</g>)}{Array.from({ length: universeSize }, (_, e) => <g key={e}><circle cx={left + e * slot} cy={top + sets.length * 68 + 15} r="14" fill={covered & 1 << e ? "#ced9e9" : "#080808"} fillOpacity={covered & 1 << e ? ".3" : "1"} stroke={added.includes(e) ? "#f4f6fb" : "#6e7d91"} strokeWidth={added.includes(e) ? 3 : 1} /><Label x={left + e * slot} y={top + sets.length * 68 + 20}>{covered & 1 << e ? "✓" : "\xD7"}</Label>{charges && <Label x={left + e * slot} y={top + sets.length * 68 + 92}>{frac(charges[e])}</Label>}</g>)}{charges && <Label x={left - 20} y={top + sets.length * 68 + 55} anchor="start">charge</Label>}</Scene>;
}
function Capacity({ title, items, capacity, amounts }) {
  const scale = 430 / Math.max(15, capacity), X = (v) => 75 + scale * v;
  let total = 0;
  const parts = amounts.map(({ index, fraction = 1 }, i) => {
    const it = items[index], start = total;
    total += it.weight * fraction;
    return { i, index, it, fraction, start, mid: X(start + it.weight * fraction / 2), value: `v ${fmt(it.value * fraction)}`, vy: i % 2 ? 160 : 138 };
  });
  return <Scene title={title} width={620} height={230} description="Every horizontal width is an actual resource weight on one common scale. Benefit labels are numbers, not geometric lengths.">{(fs) => {
    // The dashed capacity line pauses around any item name or value label it would cross.
    const cx = X(capacity), boxes = parts.flatMap((p) => [[p.mid, 94, p.it.name], [p.mid, p.vy, p.value]]).map(([x, y, t]) => [x - String(t).length * 0.3 * fs - 3, x + String(t).length * 0.3 * fs + 3, y - 0.85 * fs, y + 0.3 * fs]);
    let d = "", at = 44;
    for (const [, , y0, y1] of boxes.filter(([x0, x1]) => cx > x0 && cx < x1).sort((p, q) => p[2] - q[2])) { if (y0 > at) d += `M${cx} ${at}V${y0}`; at = Math.max(at, y1); }
    if (at < 168) d += `M${cx} ${at}V168`;
    return <><Label x={75} y="28" anchor="start">resource units</Label>{parts.map((p) => <g key={p.i}><rect x={X(p.start)} y="64" width={p.it.weight * p.fraction * scale} height="48" fill={idInk[p.index % idInk.length]} fillOpacity={p.fraction < 1 ? ".18" : ".6"} stroke={idInk[p.index % idInk.length]} strokeDasharray={p.fraction < 1 ? "4 3" : void 0} /><Label x={p.mid} y="94">{p.it.name}</Label><Label x={p.mid} y={String(p.vy)} color={idInk[p.index % idInk.length]}>{p.value}</Label></g>)}<path d={d} fill="none" stroke="#e3e8f1" strokeDasharray="4 4" /><path d={`M75 180H${X(Math.max(15, capacity))}`} stroke="#8394aa" />{[0, capacity, 15].filter((v, i, a) => a.indexOf(v) === i).map((v) => <Label key={v} x={X(v)} y="212">{v}</Label>)}</>;
  }}</Scene>;
}
// Include/exclude search tree drawn as an indented outline: one row per node, depth to the right.
function SearchTree({ state }) {
  const { nodes, frontier, incumbent } = state, byId = new Map(nodes.map((n) => [n.id, n]));
  const prefix = (n) => n.parent === null ? "" : prefix(byId.get(n.parent)) + (n.decision.startsWith("Include") ? "1" : "0");
  const kids = new Map();
  nodes.forEach((n) => {
    if (n.parent !== null) kids.set(n.parent, [...kids.get(n.parent) || [], n]);
  });
  const order = [], visit = (n) => {
    order.push(n);
    (kids.get(n.id) || []).slice().sort((a, b) => prefix(b).localeCompare(prefix(a))).forEach(visit);
  };
  nodes.filter((n) => n.parent === null).forEach(visit);
  const row = new Map(order.map((n, i) => [n.id, i]));
  return <Scene title="Actual include/exclude search tree" width={620} height={(fs) => 20 + order.length * Math.max(52, fs * 2.7)} description="One row per processed node, indented by depth. The first line gives the decision prefix (1 include, 0 exclude) and status; the second gives resource weight, benefit and optimistic bound. Amber connectors include the next item; cyan connectors exclude it. Open frontier nodes have a white marker.">{(fs) => {
    const rowH = Math.max(52, fs * 2.7), X = (n) => 22 + n.depth * 30, Y = (n) => 14 + row.get(n.id) * rowH + fs;
    return <>{order.filter((n) => n.parent !== null).map((n) => {
      const p = byId.get(n.parent);
      return <path key={`c${n.id}`} d={`M${X(p)} ${Y(p) + 7}V${Y(n) - fs * 0.35}H${X(n) - 8}`} fill="none" stroke={n.decision.startsWith("Include") ? ink[0] : ink[1]} strokeWidth="1.6" />;
    })}{order.map((n) => {
      const open = frontier.some((f) => f.id === n.id), x = X(n), y = Y(n);
      const status = n.status === "infeasible" ? "\xD7 overweight" : n.status === "bound-pruned" ? `pruned ≤ ${incumbent.value}` : open ? "open" : "";
      return <g key={n.id}><circle cx={x} cy={y - fs * 0.35} r="6" fill={open ? "#f4f5f8" : "#080808"} stroke={n.status === "infeasible" ? ink[3] : open ? "#f4f5f8" : "#7c8da2"} /><Label x={x + 12} y={y} anchor="start" color={n.status === "infeasible" ? ink[3] : "#e3e8f0"}>{`${prefix(n) || "∅"}  ${status}`}</Label><Label x={x + 12} y={y + fs * 1.25} anchor="start" color="#aab6c6">{n.upper === null ? `w ${n.weight} \xB7 v ${n.value}` : `w ${n.weight} \xB7 v ${n.value} \xB7 b ${Number(n.upper.toFixed(3))}`}</Label></g>;
    })}</>;
  }}</Scene>;
}
function BudgetLoads({ title, costs, edges, loads, selected = [] }) {
  const maxCost = Math.max(1, ...costs), scale = maxCost <= 10 ? 44 : 440 / maxCost, x0 = 60, width = 620;
  const lanes = costs.map((_, v) => edges.filter(([a, b]) => a === v || b === v).length);
  const rowHeight = (fs, v) => fs * 1.5 + 34 + lanes[v] * fs * 1.35 + fs * 0.9;
  return <Scene title={title} width={width} height={(fs) => fs * 0.5 + sum(costs.map((_, v) => rowHeight(fs, v))) + fs * 1.6} description="Each edge load occupies that amount at both endpoint budgets. Strips use one cost-unit scale; the white boundary is the full vertex cost.">{(fs) => {
    let top = fs * 0.5;
    const rows = costs.map((cost, v) => {
      const y = top;
      top += rowHeight(fs, v);
      let used = 0, local = 0;
      const stripY = y + fs * 1.5, parts = edges.map(([a, b], e) => {
        if (a !== v && b !== v) return null;
        const start = used, lane = local++, ly = stripY + 34 + (lanes[v] - lane) * fs * 1.35, cx = x0 + (start + loads[e] / 2) * scale;
        used += loads[e];
        return <g key={e}><rect x={x0 + start * scale} y={stripY} width={loads[e] * scale} height="34" fill={idInk[e % idInk.length]} fillOpacity=".6" /><path d={`M${cx} ${stripY + 34}V${ly - fs * 0.35}H${cx + 6}`} fill="none" stroke={idInk[e % idInk.length]} /><Label x={cx + 10} y={ly} color={idInk[e % idInk.length]} anchor="start">{`e${e}: ${fmt(loads[e])}`}</Label></g>;
      });
      return <g key={v}><Label x={x0 - 14} y={stripY + 23} color={idInk[v % idInk.length]} anchor="end">{String.fromCharCode(65 + v)}</Label><Label x={x0} y={y + fs * 1.05} anchor="start">{`budget ${fmt(cost)} \xB7 load ${fmt(used)}${selected.includes(v) ? " \xB7 selected" : ""}`}</Label><rect x={x0} y={stripY} width={Math.max(cost * scale, 1)} height="34" fill="none" stroke={selected.includes(v) ? "#f5f6fa" : "#7a8ca3"} strokeWidth={selected.includes(v) ? 3 : 1} />{parts}</g>;
    });
    return <>{rows}<Label x={x0} y={top + fs * 1.1} anchor="start">cost units; each strip starts at 0</Label></>;
  }}</Scene>;
}
// Transposed so the table grows downward: one row per integer score, one column per item prefix.
function DpTable({ state, focus = null }) {
  const n = state.rows.length;
  return <Table tall noStack label={`Complete minimum-weight DP: ${state.columns} integer scores \xD7 ${n} item prefixes; column i uses the first i items`} headers={["Score", ...Array.from({ length: n }, (_, i) => `i=${i}`)]} rows={Array.from({ length: state.columns }, (_, s) => [s, ...state.rows.map((r) => r[s])])} focusRow={focus ? focus[1] : null} cellClass={(i, j) => focus && i === focus[1] && j === focus[0] + 1 ? "co-cell-focus" : ""} />;
}
function DpJoin({ witness: w }) {
  return <Scene title={`DP cell row ${w.row}, score ${w.score}`} width={620} height={350} description="Only previous-row cells feed the minimum. The take branch adds this item's resource weight; an inadmissible score has no predecessor."><Arrow from={[150, 136]} to={[260, 210]} color={ink[1]} />{w.admissible && <Arrow from={[470, 136]} to={[360, 210]} color={ink[0]} />}{w.admissible && <Label x={505} y={182} color={ink[0]}>{`+ ${w.item.weight} weight`}</Label>}<Label x={150} y={30} color={ink[1]}>skip</Label><Label x={470} y={30} color={ink[0]}>take</Label><rect x="30" y="44" width="240" height="92" fill="#080808" stroke={w.chosen === "skip" ? "#f2f4fa" : ink[1]} strokeWidth={w.chosen === "skip" ? 3 : 1.5} /><Label x="150" y="78">{`D[${w.row - 1},${w.score}]`}</Label><Label x="150" y="116">{fmt(w.skip)}</Label><rect x="350" y="44" width="240" height="92" fill="#080808" stroke={w.chosen === "take" ? "#f2f4fa" : ink[0]} strokeWidth={w.chosen === "take" ? 3 : 1.5} /><Label x="470" y="78">{w.admissible ? `D[${w.row - 1},${w.predecessorScore}]` : "\xD7 too small"}</Label><Label x="470" y="116">{w.admissible ? fmt(w.predecessorWeight) : "no predecessor"}</Label><rect x="180" y="212" width="260" height="84" fill="#080808" stroke="#f0f2f7" /><Label x="310" y="244">{`D[${w.row},${w.score}] = min`}</Label><Label x="310" y="280">{fmt(w.value)}</Label><Label x="310" y="334">{Number.isFinite(w.value) ? `${w.chosen}; weight ${w.value} ≤ 10: ${w.value <= 10 ? "yes" : "no"}` : "∞: no subset reaches it"}</Label></Scene>;
}
function RouteGraph({ title, edges = [], walk = null, selectedNodes = [], degree = null, edgeLabels = true }) {
  const iso = (p) => [130 + p[0] * 125, 315 - p[1] * 125];
  const nodes = ROUTE_POINTS.map((p, i) => {
    const [x, y] = iso(p);
    return { x, y, label: String(i) };
  });
  const routeEdges = walk ? walk.slice(1).map((b, i) => ({ a: walk[i], b, id: i, label: edgeLabels ? `${i}: d${distance(walk[i], b)}` : void 0, directed: true, color: idInk[i % idInk.length] })) : edges.map((e, i) => Array.isArray(e) ? { a: e[0], b: e[1], id: i, label: edgeLabels ? `d${distance(e[0], e[1])}` : void 0 } : { ...e, label: edgeLabels ? `${e.id}: d${e.cost ?? distance(e.a, e.b)}` : void 0 });
  const total = walk ? sum(walk.slice(1).map((b, i) => distance(walk[i], b))) : null;
  // When some edge label finds no clear place, every edge label moves into a list under the drawing.
  const build = (fs) => {
    const r = Math.max(16, 0.75 * fs), circles = nodes.map((n) => ({ x: n.x, y: n.y, r: r + 3 })), placed = [];
    placed.push({ x0: 60, x1: 112, y0: 0, y1: 400 }, { x0: 0, x1: 540, y0: 338, y1: 400 });
    const drawn = routeEdges.map((e) => {
      const a = nodes[e.a], b = nodes[e.b], duplicates = routeEdges.filter((k) => k.a === e.a && k.b === e.b || k.a === e.b && k.b === e.a), lane = duplicates.findIndex((k) => k.id === e.id) - (duplicates.length - 1) / 2, dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy), orientation = e.a < e.b ? 1 : -1, nx = -dy / length * orientation, ny = dx / length * orientation, blocker = nodes.find((n) => n !== a && n !== b && Math.abs((n.x - a.x) * dy - (n.y - a.y) * dx) / length < r + 6 && ((n.x - a.x) * dx + (n.y - a.y) * dy) / length > 0 && ((n.x - a.x) * dx + (n.y - a.y) * dy) / length < length), bow = blocker ? 2 * (r + 12) * (((blocker.x - a.x) * nx + (blocker.y - a.y) * ny) > 0 ? -1 : 1) : 0, c = [(a.x + b.x) / 2 + nx * (lane * 26 + bow), (a.y + b.y) / 2 + ny * (lane * 26 + bow)];
      const canonicalT = duplicates.length > 1 ? 0.35 + 0.3 * (lane + (duplicates.length - 1) / 2) / (duplicates.length - 1) : 0.5, t = e.a < e.b ? canonicalT : 1 - canonicalT;
      const point = [(1 - t) ** 2 * a.x + 2 * (1 - t) * t * c[0] + t ** 2 * b.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c[1] + t ** 2 * b.y], side = lane < 0 ? -1 : 1;
      // An edge whose straight line would run through another node bows around it (blocker); edges end at
      // the node rims, so no stroke runs under a node number.
      const toward = (from) => { const ux = c[0] - from.x, uy = c[1] - from.y, ul = Math.hypot(ux, uy) || 1; return [from.x + ux / ul * r, from.y + uy / ul * r]; };
      return { e, a, b, c, dx, dy, length, point, start: toward(a), end: toward(b), normal: [nx * side, ny * side] };
    });
    const strokes = drawn.flatMap((d) => Array.from({ length: 81 }, (_, j) => { const t = j / 80; return [(1 - t) ** 2 * d.start[0] + 2 * (1 - t) * t * d.c[0] + t ** 2 * d.end[0], (1 - t) ** 2 * d.start[1] + 2 * (1 - t) * t * d.c[1] + t ** 2 * d.end[1]]; })).concat(Array.from({ length: 60 }, (_, j) => [95 + j * 335 / 59, 315]), Array.from({ length: 60 }, (_, j) => [130, 45 + j * 295 / 59]));
    // Each degree tag takes the first corner of its node (upper right, upper left, lower right, lower left) clear of every stroke;
    // if some node has no clear corner, all degrees are listed under the drawing instead.
    const degreeAt = degree ? nodes.map((n, i) => { const w = String(`d${degree[i]}`).length * 0.6 * fs; const options = [[n.x + r + 2, n.y - r - 0.1 * fs, "start"], [n.x - r - 2, n.y - r - 0.1 * fs, "end"], [n.x + r + 2, n.y + r + 0.9 * fs, "start"], [n.x - r - 2, n.y + r + 0.9 * fs, "end"]]; const box = ([x, y, a]) => ({ x0: a === "start" ? x : x - w, x1: a === "start" ? x + w : x, y0: y - 0.85 * fs, y1: y + 0.25 * fs }); const pick = options.find((o) => { const b = box(o); return b.x0 >= 0 && b.x1 <= 540 && !strokes.some(([sx, sy]) => sx > b.x0 - 2 && sx < b.x1 + 2 && sy > b.y0 - 2 && sy < b.y1 + 2) && !placed.some((q) => q.x0 < b.x1 && b.x0 < q.x1 && q.y0 < b.y1 && b.y0 < q.y1); }); if (pick) placed.push(box(pick)); return pick || null; }) : null, degreesListed = !!degreeAt && degreeAt.some((p) => !p);
    const boxes = drawn.map((d) => d.e.label === void 0 ? null : placeLabel(d.point, d.normal, d.e.label, fs, circles, placed, 540, 400, strokes)), listed = boxes.some((b) => b && b.bad);
    // Axes pause at the nodes that sit on them, so no axis stroke runs under a node number.
    const run = (from, to, stops) => { let d = "", at = from; for (const [lo, hi] of stops.sort((p, q) => p[0] - q[0])) { if (lo > at) d += `${at}:${lo} `; at = Math.max(at, hi); } if (to > at) d += `${at}:${to}`; return d.trim().split(" ").filter(Boolean).map((p) => p.split(":").map(Number)); };
    const axes = run(95, 430, nodes.filter((n) => Math.abs(n.y - 315) < 1).map((n) => [n.x - r - 2, n.x + r + 2])).map(([p, q]) => `M${p} 315H${q}`).join("") + run(45, 340, nodes.filter((n) => Math.abs(n.x - 130) < 1).map((n) => [n.y - r - 2, n.y + r + 2])).map(([p, q]) => `M130 ${p}V${q}`).join("");
    return { listed, drawn, degreesListed, node: <><path d={axes} fill="none" stroke="#718398" />{[0, 1, 2].map((v) => <g key={v}><Label x={130 + v * 125} y="358">{v}</Label><Label x="92" y={315 - v * 125 + 5} anchor="end">{v}</Label></g>)}<Label x="448" y="320" anchor="start">x</Label><Label x="130" y="30">y</Label><Label x="270" y="392">coordinate units · equal x/y</Label>{drawn.map((d, i) => <g key={i}><path d={`M${d.start} Q${d.c} ${d.end}`} fill="none" stroke={d.e.color || (d.e.added ? ink[2] : ink[0])} strokeWidth="2" />{walk && (() => { const ang = Math.atan2(d.end[1] - d.c[1], d.end[0] - d.c[0]), tip = [d.end, [d.end[0] - 10 * Math.cos(ang - 0.4), d.end[1] - 10 * Math.sin(ang - 0.4)], [d.end[0] - 10 * Math.cos(ang + 0.4), d.end[1] - 10 * Math.sin(ang + 0.4)]]; return <polygon points={tip.map((p) => p.join(",")).join(" ")} fill={d.e.color || ink[0]} />; })()}{!listed && boxes[i] && <Label x={boxes[i].cx} y={boxes[i].cy + 0.35 * fs} color={d.e.color || (d.e.added ? ink[2] : ink[0])} stroke="#080808" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">{d.e.label}</Label>}</g>)}{nodes.map((n, i) => <g key={i}><circle cx={n.x} cy={n.y} r={r} fill="#080808" stroke={selectedNodes.includes(i) ? "#f3f4f8" : idInk[i]} strokeWidth={selectedNodes.includes(i) ? 3 : 1.5} /><Label x={n.x} y={n.y + 0.35 * fs} color={idInk[i]}>{i}</Label>{degree && !degreesListed && <Label x={degreeAt[i][0]} y={degreeAt[i][1]} anchor={degreeAt[i][2]}>{`d${degree[i]}`}</Label>}</g>)}</> };
  };
  return <><Scene title={`${title}: coordinate axes`} name={title} width={540} height={400} description="x and y have equal coordinate-unit scales. Straight drawn edges indicate adjacency; numeric d labels are Manhattan distances." after={(fs) => { const { listed, drawn, degreesListed } = build(fs); return <>{degreesListed && <ul className="co-edge-list" aria-label="Node degrees">{nodes.map((n, i) => <li key={i} style={{ color: idInk[i] }}>{`${n.label}: d${degree[i]}`}</li>)}</ul>}{listed && <ul className="co-edge-list" aria-label="Edge labels">{drawn.filter((d) => d.e.label !== void 0).map((d, i) => <li key={i} style={{ color: d.e.color || (d.e.added ? ink[2] : ink[0]) }}>{`${d.a.label} ${walk ? "→" : "–"} ${d.b.label}: ${d.e.label}`}</li>)}</ul>}</>; }}>{(fs) => build(fs).node}</Scene>{walk && <p className="co-walk">Visit order {walk.join(" → ")}; total distance {total}.</p>}</>;
}
export {
  Arrow,
  Assignment,
  BudgetLoads,
  Capacity,
  Compare,
  DpJoin,
  DpTable,
  Figure,
  Graph,
  Incidence,
  Independence,
  Intervals,
  Label,
  Matrix,
  RouteGraph,
  Ruler,
  Scene,
  SearchTree,
  Sub,
  Table,
  fmt,
  frac,
  idInk,
  ink,
  smallNodes,
  sum
};

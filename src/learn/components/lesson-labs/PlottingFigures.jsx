import { useId, useState } from "react";
import { Investigation } from "./LessonInvestigation.jsx";
import "./plotting-figures.css";

// One colour per kind of Matplotlib object, shared by the anatomy drawing and the object tree.
const FIG = "#cfc8b8", AXES = "#e5bc63", AXIS = "#8fb8ff", ART = "#ff8fb1", INK = "#d9d1c2";
const TRAIN = [[78, 102], [130, 178], [182, 226], [234, 244]];
const VALID = [[78, 82], [130, 166], [182, 200], [234, 190]];
const plain = id => id.replace(/[^a-zA-Z0-9_-]/g, "");

function Callout({ x1, y1, x2, y2, tx, ty, color, children }) {
  return <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.2" />
    <text x={tx} y={ty} style={{ fill: color }}>{children}</text>
  </g>;
}

/** The training-curve chart drawn once, with every part labelled by the object that draws it. */
export function PlotAnatomyFigure() {
  const arrow = plain(useId()) + "-arrow";
  const ticksY = [[0.4, 242], [0.6, 202], [0.8, 162], [1.0, 122], [1.2, 82]];
  return <figure className="plot-fig" aria-label="Anatomy of the training-curve chart: the Figure contains one Axes; the Axes owns the x and y Axis objects, the spines, two Line2D lines with markers, the title, a legend and an annotation">
    <svg viewBox="0 0 360 392" role="img" aria-hidden="false" aria-label="Labelled training-curve chart">
      <defs><marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={INK} /></marker></defs>
      <rect x="1" y="1" width="358" height="390" fill="none" stroke={FIG} strokeDasharray="6 4" />
      <text x="10" y="381" style={{ fill: FIG }}>Figure · fig</text>
      <rect x="62" y="62" width="188" height="200" fill={AXES} fillOpacity="0.07" />
      <text x="146" y="30" textAnchor="middle">Does validation keep improving?</text>
      <Callout x1="257" y1="26" x2="260" y2="26" tx="263" ty="30" color={ART}>title</Callout>
      <path d="M12 62 H6 V262 H12" fill="none" stroke={AXIS} strokeWidth="1.5" />
      <text x="6" y="52" style={{ fill: AXIS }}>y Axis · ax.yaxis</text>
      <text x="24" y="162" textAnchor="middle" transform="rotate(-90 24 162)">Loss</text>
      {ticksY.map(([v, y]) => <g key={v}><line x1="57" x2="62" y1={y} y2={y} stroke={INK} /><text x="53" y={y + 4.5} textAnchor="end">{v.toFixed(1)}</text></g>)}
      {[1, 2, 3, 4].map((e, i) => <g key={e}><line x1={78 + i * 52} x2={78 + i * 52} y1="262" y2="267" stroke={INK} /><text x={78 + i * 52} y="284" textAnchor="middle">{e}</text></g>)}
      <line x1="62" y1="62" x2="62" y2="262" stroke={INK} strokeWidth="1.2" />
      <line x1="62" y1="262" x2="250" y2="262" stroke={INK} strokeWidth="1.2" />
      <text x="156" y="304" textAnchor="middle">Epoch</text>
      <path d="M62 312 V318 H250 V312" fill="none" stroke={AXIS} strokeWidth="1.5" />
      <text x="156" y="338" textAnchor="middle" style={{ fill: AXIS }}>x Axis · ax.xaxis</text>
      <polyline points={TRAIN.map(p => p.join(",")).join(" ")} fill="none" stroke="#ece7dc" strokeWidth="2" />
      <polyline points={VALID.map(p => p.join(",")).join(" ")} fill="none" stroke="#a9a395" strokeWidth="2" strokeDasharray="6 4" />
      {TRAIN.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" fill="#ece7dc" />)}
      {VALID.map(([x, y]) => <rect key={x} x={x - 4} y={y - 4} width="8" height="8" fill="#a9a395" />)}
      <rect x="138" y="68" width="110" height="46" fill="#171611" stroke="#6d6656" />
      <line x1="144" x2="166" y1="84" y2="84" stroke="#ece7dc" strokeWidth="2" /><circle cx="155" cy="84" r="3.5" fill="#ece7dc" />
      <text x="172" y="88.5">Training</text>
      <line x1="144" x2="166" y1="102" y2="102" stroke="#a9a395" strokeWidth="2" strokeDasharray="5 3" /><rect x="152" y="99" width="6" height="6" fill="#a9a395" />
      <text x="172" y="106.5">Validation</text>
      <text x="182" y="130" textAnchor="middle">Lowest</text>
      <text x="182" y="148" textAnchor="middle">validation</text>
      <line x1="182" y1="153" x2="182" y2="192" stroke={INK} strokeWidth="1.2" markerEnd={`url(#${arrow})`} />
      <Callout x1="249" y1="90" x2="260" y2="90" tx="263" ty="94" color={ART}>legend</Callout>
      <Callout x1="222" y1="139" x2="260" y2="135" tx="263" ty="139" color={ART}>annotation</Callout>
      <Callout x1="243" y1="154" x2="260" y2="167" tx="263" ty="171" color={AXES}>Axes · ax</Callout>
      <Callout x1="209" y1="235" x2="260" y2="212" tx="263" ty="216" color={ART}>Line2D</Callout>
      <Callout x1="239" y1="244" x2="260" y2="244" tx="263" ty="248" color={ART}>marker</Callout>
      <Callout x1="247" y1="262" x2="260" y2="268" tx="263" ty="272" color={AXES}>spine</Callout>
      <Callout x1="237" y1="265" x2="260" y2="290" tx="263" ty="294" color={AXIS}>major tick</Callout>
      <Callout x1="241" y1="282" x2="260" y2="312" tx="263" ty="316" color={AXIS}>tick label</Callout>
    </svg>
    <ul className="plot-fig-key">
      <li style={{ "--pf-key": FIG }}><strong>Figure</strong>: the whole canvas. <code>plt.subplots()</code> creates it; <code>fig.savefig(...)</code> writes all of it to a file.</li>
      <li style={{ "--pf-key": AXES }}><strong>Axes</strong>: one plotting panel with its own data coordinates, and the spines that frame it. <code>ax.set(xlim=...)</code> and <code>ax.spines</code> change them.</li>
      <li style={{ "--pf-key": AXIS }}><strong>Axis</strong>: <code>ax.xaxis</code> and <code>ax.yaxis</code>, each with a scale, ticks, tick labels and an axis label. <code>ax.set_xticks(...)</code> and <code>ax.set(xlabel=...)</code> reach them.</li>
      <li style={{ "--pf-key": ART }}><strong>Artists added to the Axes</strong>: <code>ax.plot</code> adds a Line2D with its markers, <code>ax.set_title</code> a Text, <code>ax.legend()</code> a Legend and <code>ax.annotate</code> an Annotation.</li>
    </ul>
  </figure>;
}

const TREES = {
  one: [
    { d: 0, label: "fig · Figure", c: FIG },
    { d: 1, label: "ax · Axes", c: AXES },
    { d: 2, label: "ax.xaxis · XAxis", c: AXIS, ticks: true },
    { d: 2, label: "ax.yaxis · YAxis", c: AXIS, ticks: true },
    { d: 2, label: "ax.spines", c: AXES },
    { d: 2, label: "Line2D ×2", c: ART },
    { d: 2, label: "Text (title)", c: ART },
    { d: 2, label: "Legend", c: ART },
    { d: 2, label: "Annotation", c: ART },
  ],
  two: [
    { d: 0, label: "fig · Figure", c: FIG },
    { d: 1, label: "axes[0] · Axes", c: AXES },
    { d: 2, label: "axes[0].xaxis", c: AXIS, shared: true },
    { d: 2, label: "axes[0].yaxis", c: AXIS },
    { d: 2, label: "Line2D, Text …", c: ART },
    { d: 1, label: "axes[1] · Axes", c: AXES },
    { d: 2, label: "axes[1].xaxis", c: AXIS, shared: true },
    { d: 2, label: "axes[1].yaxis", c: AXIS },
    { d: 2, label: "Line2D, Text …", c: ART },
  ],
};
const nodeWidth = label => Math.round(18 + 7.6 * label.length);

/** The same objects as a containment tree, for one panel or two stacked panels sharing x. */
export function PlotObjectTreeLab() {
  const [layout, setLayout] = useState("one");
  const rows = TREES[layout].map((row, i) => ({ ...row, x: 8 + row.d * 28, top: 10 + i * 30, w: nodeWidth(row.label) }));
  const parentOf = i => { for (let j = i - 1; j >= 0; j--) if (rows[j].d === rows[i].d - 1) return rows[j]; return null; };
  const shared = rows.filter(r => r.shared);
  const bracketX = shared.length ? Math.max(...shared.map(r => r.x + r.w)) + 18 : 0;
  const panels = layout === "one" ? [[16, 76]] : [[14, 58], [70, 114]];
  return <Investigation id="plot-object-tree" kicker="FIGURE → AXES → ARTISTS" title="Which objects does one call to plt.subplots create?">
    <figure className="plot-fig" style={{ margin: 0 }}>
      <svg viewBox="0 0 360 286" role="img" aria-label={layout === "one" ? "Tree: fig contains ax; ax contains xaxis and yaxis with their ticks, the spines, two Line2D lines, a title Text, a Legend and an Annotation" : "Tree: fig contains axes[0] and axes[1]; each Axes has its own xaxis, yaxis and Artists; the two xaxis nodes are linked because sharex=True shares their x limits"}>
        {rows.map((r, i) => { const p = parentOf(i); return p && <path key={"e" + i} d={`M${p.x + 10} ${p.top + 22} V${r.top + 11} H${r.x}`} fill="none" stroke="#6d6656" strokeWidth="1.2" />; })}
        {rows.map((r, i) => <g key={"n" + i}>
          <rect x={r.x} y={r.top} width={r.w} height="22" rx="4" fill="#15140f" stroke={r.c} strokeWidth="1.5" />
          <text x={r.x + 9} y={r.top + 15.5} style={{ fill: r.c }}>{r.label}</text>
          {r.ticks && <g><line x1={r.x + r.w} x2={r.x + r.w + 16} y1={r.top + 11} y2={r.top + 11} stroke="#6d6656" strokeWidth="1.2" /><rect x={r.x + r.w + 16} y={r.top} width="52" height="22" rx="4" fill="#15140f" stroke={AXIS} strokeWidth="1.5" strokeDasharray="4 3" /><text x={r.x + r.w + 25} y={r.top + 15.5} style={{ fill: AXIS }}>ticks</text></g>}
        </g>)}
        {shared.length === 2 && <g>
          <path d={`M${shared[0].x + shared[0].w} ${shared[0].top + 11} H${bracketX} V${shared[1].top + 11} H${shared[1].x + shared[1].w}`} fill="none" stroke={AXIS} strokeWidth="1.5" strokeDasharray="5 3" />
          <text x={bracketX + 7} y={(shared[0].top + shared[1].top) / 2 + 15.5} style={{ fill: AXIS }}>shared x limits</text>
        </g>}
        <rect x="290" y="8" width="62" height={layout === "one" ? 84 : 116} fill="none" stroke={FIG} strokeDasharray="5 3" />
        {panels.map(([y0, y1], k) => <g key={k}>
          <rect x="302" y={y0} width="44" height={y1 - y0} fill={AXES} fillOpacity="0.12" stroke={AXES} strokeWidth="1.2" />
          <line x1="302" x2="346" y1={y1} y2={y1} stroke={AXIS} strokeWidth="2" />
          <line x1="302" x2="302" y1={y0} y2={y1} stroke={AXIS} strokeWidth="2" />
          <polyline points={`306,${y0 + 8} 318,${y0 + 22} 330,${y0 + 30} 342,${y0 + 26}`} fill="none" stroke={ART} strokeWidth="1.5" />
        </g>)}
      </svg>
    </figure>
    <div className="plot-fig-controls">
      <button type="button" aria-pressed={layout === "one"} onClick={() => setLayout("one")}>plt.subplots()</button>
      <button type="button" aria-pressed={layout === "two"} onClick={() => setLayout("two")}>plt.subplots(2, 1, sharex=True)</button>
    </div>
    <p className="plot-fig-readout" aria-live="polite">{layout === "one"
      ? "One Figure holds one Axes. That Axes owns both Axis objects, its spines and every Artist that ax.plot, ax.set_title, ax.legend and ax.annotate add."
      : "One Figure holds two Axes, returned as the array axes. Each Axes keeps its own XAxis object; sharex=True ties their x limits together, so axes[0].set_xlim(...) also moves axes[1], and the upper panel hides its x tick labels."}</p>
  </Investigation>;
}

/** The same two bars with the y axis starting at 0 and at 9, on one scale. */
export function BarBaselineFigure() {
  const hatch = plain(useId()) + "-hatch";
  const y = v => 200 - v * 7.5;
  const panel = (x0, from, title, ratio) => <g>
    <text x={x0 + 56} y="24" textAnchor="middle">{title}</text>
    <line x1={x0} x2={x0} y1="40" y2={y(from)} stroke={INK} strokeWidth="1.2" />
    <line x1={x0} x2={x0 + 118} y1={y(from)} y2={y(from)} stroke={INK} strokeWidth="1.2" />
    {(from ? [9, 20] : [0, 10, 20]).map(t => <g key={t}><line x1={x0 - 5} x2={x0} y1={y(t)} y2={y(t)} stroke={INK} /><text x={x0 - 8} y={y(t) + 4.5} textAnchor="end">{t}</text></g>)}
    {[["North", 10, 14], ["South", 20, 72]].map(([name, v, dx]) => <g key={name}>
      {from > 0 && <rect x={x0 + dx} y={y(from)} width="40" height={y(0) - y(from)} fill={`url(#${hatch})`} stroke="#e2b55a" strokeOpacity="0.5" strokeDasharray="3 3" />}
      <rect x={x0 + dx} y={y(v)} width="40" height={y(from) - y(v)} fill="#e2b55a" />
      <text x={x0 + dx + 20} y={y(v) - 7} textAnchor="middle">{v}</text>
      <text x={x0 + dx + 20} y="220" textAnchor="middle">{name}</text>
    </g>)}
    <text x={x0 + 56} y="244" textAnchor="middle">{ratio}</text>
  </g>;
  return <figure className="plot-fig" aria-label="North 10 and South 20 drawn twice on one scale. With the y axis from 0 the bar lengths are 10 and 20. With the y axis from 9 the lower 9 of each bar is cut off, leaving lengths 1 and 11.">
    <svg viewBox="0 0 360 270" role="img" aria-label="Bars from 0 and from 9">
      <defs><pattern id={hatch} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#e2b55a" strokeOpacity="0.45" strokeWidth="2" /></pattern></defs>
      {panel(44, 0, "y axis from 0", "lengths 10 : 20")}
      {panel(228, 9, "y axis from 9", "lengths 1 : 11")}
      <text x="284" y="262" textAnchor="middle" className="pf-muted">hatched: cut off</text>
    </svg>
  </figure>;
}

/** One point at 12 with yerr given as distances, and the same call given endpoints by mistake. */
export function ErrorbarDistanceFigure() {
  const y = v => 262 - v * 8;
  const column = (cx, low, high, color, code, note, distances) => <g>
    <text x={cx} y="18" textAnchor="middle" className="pf-code" style={{ fill: color }}>{code}</text>
    <text x={cx} y="36" textAnchor="middle" className="pf-muted">{note}</text>
    <line x1={cx} x2={cx} y1={y(high)} y2={y(low)} stroke={color} strokeWidth="2.5" />
    {[low, high].map(v => <line key={v} x1={cx - 9} x2={cx + 9} y1={y(v)} y2={y(v)} stroke={color} strokeWidth="2.5" />)}
    <circle cx={cx} cy={y(12)} r="5" fill={color} />
    <path d={`M${cx + 16} ${y(12)} H${cx + 22} V${y(high)} H${cx + 16}`} fill="none" stroke={INK} />
    <path d={`M${cx + 16} ${y(12) + 1} H${cx + 28} V${y(low)} H${cx + 16}`} fill="none" stroke={INK} />
    <text x={cx + 28} y={(y(12) + y(high)) / 2 + 4.5}>{distances[1]}</text>
    <text x={cx + 34} y={Math.max((y(12) + y(low)) / 2 + 4.5, y(12) + 18)}>{distances[0]}</text>
    <text x={cx} y="292" textAnchor="middle">bar {low} to {high}</text>
  </g>;
  return <figure className="plot-fig" aria-label="A point at 12. With yerr=[[1], [3]] the bar runs from 11 to 15. With the endpoints 11 and 15 passed as yerr the bar runs from 1 to 27.">
    <svg viewBox="0 0 360 300" role="img" aria-label="Error bars from distances and from endpoints">
      <line x1="44" x2="44" y1={y(28)} y2={y(0)} stroke={INK} strokeWidth="1.2" />
      {[0, 5, 10, 15, 20, 25].map(t => <g key={t}><line x1="39" x2="44" y1={y(t)} y2={y(t)} stroke={INK} /><text x="35" y={y(t) + 4.5} textAnchor="end">{t}</text></g>)}
      {column(118, 11, 15, "#e2b55a", "yerr=[[1], [3]]", "distances", ["1", "3"])}
      {column(262, 1, 27, "#ee8f7d", "yerr=[[11], [15]]", "endpoints: wrong", ["11", "15"])}
    </svg>
  </figure>;
}

/** The 2 × 2 count array drawn with origin='upper' and origin='lower'; counts[0, 1] traced in both. */
export function ImshowOriginFigure() {
  const counts = [[8, 2], [1, 9]];
  const grid = (x0, origin) => <g>
    <text x={x0 + 50} y="20" textAnchor="middle" className="pf-code">origin='{origin}'</text>
    {[0, 1].map(c => <text key={c} x={x0 + 25 + c * 50} y="48" textAnchor="middle" className="pf-muted">col {c}</text>)}
    {[0, 1].map(r => { const top = 56 + (origin === "upper" ? r : 1 - r) * 50; return <g key={r}>
      <text x={x0 - 6} y={top + 30} textAnchor="end" className="pf-muted">row {r}</text>
      {[0, 1].map(c => { const v = counts[r][c], traced = r === 0 && c === 1; return <g key={c}>
        <rect x={x0 + c * 50} y={top} width="50" height="50" fill="#e2b55a" fillOpacity={0.12 + 0.08 * v} stroke={traced ? "#ffd27a" : "#4b4536"} strokeWidth={traced ? 3.5 : 1} />
        <text x={x0 + c * 50 + 25} y={top + 30} textAnchor="middle" style={{ fill: v >= 6 ? "#16130b" : "#f1ead9", fontWeight: traced ? 700 : 400 }}>{v}</text>
      </g>; })}
    </g>; })}
    <text x={x0 + 50} y="180" textAnchor="middle">row 0 {origin === "upper" ? "on top" : "at bottom"}</text>
  </g>;
  return <figure className="plot-fig" aria-label="The array [[8, 2], [1, 9]] drawn twice. With origin='upper' row 0 is the top row; with origin='lower' row 0 is the bottom row. The traced cell counts[0, 1] = 2 stays in column 1 and moves from the top row to the bottom row.">
    <svg viewBox="0 0 360 214" role="img" aria-label="imshow origin upper and lower">
      {grid(58, "upper")}
      {grid(242, "lower")}
      <text x="180" y="206" textAnchor="middle" style={{ fill: "#ffd27a" }}>traced: counts[0, 1] = 2</text>
    </svg>
  </figure>;
}

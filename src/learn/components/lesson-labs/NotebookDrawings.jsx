import "./notebook-drawing.css";

/* Drawings for the reproducible-notebooks lesson. Each drawing is an SVG whose user unit is one em
 * of the reader's text: the svg is `w` em wide and only shrinks (max-width: 100%) when the column is
 * narrower. Every drawing is 20 em wide and its smallest label is 0.75 em, so on a 390 px phone with
 * a 32 px default font (a column of about 11 em) labels stay at 12 CSS px or more.
 * Colour meanings (notebook-drawing.css): blue = notebook source cells and code; amber = live kernel
 * memory and data files; violet = saved output and run results; cream = structure; rose = an edit
 * that has not run, an error, a mismatch or a leak. Hatching marks a stale cell. No green or olive. */

const MONO = '"JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, monospace';
const SANS = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const r2 = v => Math.round(v * 100) / 100;
const cls = (...parts) => parts.filter(Boolean).join(" ");

export function Drawing({ w = 20, h, label, children, visual }) {
  return <svg className="nbd-svg" data-visual={visual} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em` }} role="img" aria-label={label}>{children}</svg>;
}

function T({ x, y, s = 0.8, mono = false, anchor = "start", c, bold = false, children }) {
  return <text x={r2(x)} y={r2(y)} className={cls("nbd-t", c)} textAnchor={anchor}
    style={{ fontSize: `${s}px`, fontFamily: mono ? MONO : SANS, fontWeight: bold ? 600 : 400 }}>{children}</text>;
}

function Box({ x, y, w, h, c, rx = 0.2, fill }) {
  return <rect className={cls("nbd-box", c)} x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={rx} style={fill ? { fill } : undefined} />;
}

/** A polyline with an arrowhead at its last point. */
function Wire({ pts, c, head = true, dash = false, size = 0.42 }) {
  const n = pts.length, [x2, y2] = pts[n - 1], [x1, y1] = pts[n - 2];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const bx = head ? x2 - ux * size : x2, by = head ? y2 - uy * size : y2, px = -uy * size * 0.5, py = ux * size * 0.5;
  const d = "M" + pts.slice(0, -1).map(([x, y]) => `${r2(x)},${r2(y)}`).concat(`${r2(bx)},${r2(by)}`).join(" L");
  return <g className={cls("nbd-wire", c, dash && "is-dashed")}>
    <path className="nbd-wire__line" d={d} />
    {head && <path className="nbd-wire__head" d={`M${r2(x2)},${r2(y2)} L${r2(bx + px)},${r2(by + py)} L${r2(bx - px)},${r2(by - py)} Z`} />}
  </g>;
}

/** The stale mark: a hatched band along a cell's left edge, clear of the cell's text. Each hatch line is
 * cut to the band mathematically, so no geometry extends past it. */
function Hatch({ x, y, h, w = 0.34 }) {
  const lines = [];
  for (let k = -w; k < h; k += 0.28) {
    const t0 = Math.max(0, -k / w), t1 = Math.min(1, (h - k) / w);
    if (t1 <= t0) continue;
    lines.push(`M${r2(x + t0 * w)},${r2(y + k + t0 * w)} L${r2(x + t1 * w)},${r2(y + k + t1 * w)}`);
  }
  return <path className="nbd-hatch" d={lines.join(" ")} />;
}

/** A small padlock: the read-only mark on raw data. */
function Padlock({ x, y }) {
  return <g className="nbd-lock">
    <path d={`M${r2(x + 0.22)},${r2(y + 0.55)} L${r2(x + 0.22)},${r2(y + 0.3)} Q${r2(x + 0.5)},${r2(y - 0.18)} ${r2(x + 0.78)},${r2(y + 0.3)} L${r2(x + 0.78)},${r2(y + 0.55)}`} />
    <rect x={x} y={y + 0.55} width={1} height={0.75} rx={0.1} />
  </g>;
}

/* ---------- §2: document, kernel and saved output disagree ---------- */

export function NotebookStatePicture() {
  return <figure className="nbd-figure" data-visual="notebook-three-stores">
    <Drawing h={17.9} visual="notebook-three-stores" label="The notebook document holds an input cell edited to offset = 5, not yet run, a calculation cell, and a saved output of 18.0 from the earlier run. Below a dashed boundary, the live kernel still holds values [10, 20, 30], offset 2 and mean 18.0. Editing sends nothing to the kernel; saving the .ipynb keeps source and output, not kernel memory.">
      <T x={0.3} y={1.0} s={0.82} bold c="is-a">document · saved in the .ipynb file</T>
      <Box x={0.3} y={1.5} w={19.4} h={3.4} c="is-edited" />
      <T x={0.7} y={2.4} s={0.78} c="is-dim">input cell</T>
      <T x={19.3} y={2.4} s={0.78} anchor="end" c="is-rose">edited, not run</T>
      <T x={0.7} y={3.4} s={0.82} mono c="is-ink">values = [10, 20, 30]</T>
      <T x={0.7} y={4.4} s={0.82} mono c="is-ink">offset = <tspan className="nbd-t is-rose">5</tspan></T>
      <T x={7.0} y={4.4} s={0.78} c="is-dim">(was 2 when it last ran)</T>
      <Box x={0.3} y={5.4} w={19.4} h={2.5} c="is-a" />
      <T x={0.7} y={6.3} s={0.78} c="is-dim">calculation cell</T>
      <T x={0.7} y={7.35} s={0.78} mono c="is-ink">mean = sum(values)/len(values) - offset</T>
      <Box x={0.3} y={8.4} w={19.4} h={2.4} c="is-b" />
      <T x={0.7} y={9.3} s={0.78} c="is-b">saved output from the earlier run</T>
      <T x={0.7} y={10.4} s={0.9} mono c="is-ink">18.0</T>
      <path className="nbd-rule is-dashed" d="M0.3,11.6 L19.7,11.6" />
      <T x={0.3} y={12.55} s={0.78} c="is-dim">editing sends nothing to the kernel</T>
      <Box x={0.3} y={13.1} w={19.4} h={4.5} c="is-kernel" />
      <T x={0.7} y={14.05} s={0.82} bold c="is-amber">live kernel · not saved</T>
      {[["values", "[10, 20, 30]", 0.7, 8.0], ["offset", "2", 9.1, 4.6], ["mean", "18.0", 14.1, 5.2]].map(([name, v, x, w]) => <g key={name}>
        <Box x={x} y={14.6} w={w} h={2.5} c="is-chip" />
        <T x={x + 0.35} y={15.55} s={0.78} mono c="is-amber">{name}</T>
        <T x={x + 0.35} y={16.65} s={0.85} mono c="is-ink">{v}</T>
      </g>)}
    </Drawing>
    <figcaption>One edit, three places. The document says offset 5, the kernel still holds offset 2 and mean 18.0, and the saved output still shows 18.0. Saving the .ipynb keeps the source and the output, not the kernel's memory.</figcaption>
  </figure>;
}

/* ---------- §2 lab: which cell writes and reads which kernel name ---------- */

const STATUS_TONE = { current: "is-a", stale: "is-stale", "edited, not run": "is-edited", error: "is-error", "not run in this kernel": "is-idle", "not run": "is-idle", "from an earlier kernel": "is-stale" };
const STATUS_TEXT = { current: "is-dim", stale: "is-cream", "edited, not run": "is-rose", error: "is-rose", "not run in this kernel": "is-dim", "not run": "is-dim", "from an earlier kernel": "is-cream" };

function CellNode({ y, h, count, name, status, lines }) {
  const tone = STATUS_TONE[status];
  return <g data-cell={name}>
    <Box x={0.3} y={y} w={19.4} h={h} c={tone} />
    {(status === "stale" || status === "from an earlier kernel") && <Hatch x={0.3} y={y} h={h} />}
    <T x={0.7} y={y + 0.9} s={0.8} bold c="is-a">{`In [${count ?? " "}] · ${name}`}</T>
    <T x={19.3} y={y + 0.9} s={0.78} anchor="end" c={STATUS_TEXT[status]}>{status}</T>
    {lines.map((line, i) => <T key={i} x={0.7} y={y + 1.95 + i * 0.95} s={0.78} mono c="is-ink">{line}</T>)}
  </g>;
}

function KernelChip({ x, y, name, value }) {
  const missing = value === "not defined yet";
  return <g data-kernel-name={name}>
    <Box x={x} y={y} w={9.4} h={2.3} c={missing ? "is-missing" : "is-kernel"} />
    <T x={x + 0.35} y={y + 0.9} s={0.78} mono c="is-amber">{name}</T>
    <T x={x + 9.05} y={y + 0.9} s={0.75} anchor="end" c="is-dim">kernel</T>
    <T x={x + 0.35} y={y + 1.9} s={missing ? 0.78 : 0.82} mono={!missing} c={missing ? "is-dim" : "is-ink"}>{value}</T>
  </g>;
}

export function KernelChainDrawing({ state, view }) {
  const { status, kernel, output } = view;
  const label = `Input cell In [${state.counts[0] ?? " "}], ${status.inputs}, writes values and offset to the kernel: values ${kernel.values}, offset ${kernel.offset}. The calculation cell In [${state.counts[1] ?? " "}], ${status.calculate}, reads them and writes mean: ${kernel.mean}. The display cell In [${state.counts[2] ?? " "}], ${status.display}, reads mean. Saved output: ${output ?? "none"}.`;
  return <Drawing h={21.5} visual="notebook-kernel-chain" label={label}>
    <CellNode y={0.3} h={3.3} count={state.counts[0]} name="inputs" status={status.inputs} lines={["values = [10, 20, 30]", `offset = ${state.sourceOffset}`]} />
    <Wire pts={[[5, 3.6], [5, 4.7]]} c="is-a" /><T x={5.4} y={4.4} s={0.75} c="is-dim">writes</T>
    <Wire pts={[[15, 3.6], [15, 4.7]]} c="is-a" /><T x={15.4} y={4.4} s={0.75} c="is-dim">writes</T>
    <KernelChip x={0.3} y={4.7} name="values" value={kernel.values} />
    <KernelChip x={10.3} y={4.7} name="offset" value={kernel.offset} />
    <Wire pts={[[5, 7.0], [5, 8.1]]} c="is-amber" /><T x={5.4} y={7.8} s={0.75} c="is-dim">reads</T>
    <Wire pts={[[15, 7.0], [15, 8.1]]} c="is-amber" /><T x={15.4} y={7.8} s={0.75} c="is-dim">reads</T>
    <CellNode y={8.1} h={2.6} count={state.counts[1]} name="calculate" status={status.calculate} lines={["mean = sum(values)/len(values) - offset"]} />
    <Wire pts={[[5, 10.7], [5, 11.8]]} c="is-a" /><T x={5.4} y={11.5} s={0.75} c="is-dim">writes</T>
    <KernelChip x={0.3} y={11.8} name="mean" value={kernel.mean} />
    <Wire pts={[[5, 14.1], [5, 15.2]]} c="is-amber" /><T x={5.4} y={14.9} s={0.75} c="is-dim">reads</T>
    <CellNode y={15.2} h={2.6} count={state.counts[2]} name="display" status={status.display} lines={["print(mean)"]} />
    <Wire pts={[[5, 17.8], [5, 18.9]]} c="is-b" /><T x={5.4} y={18.6} s={0.75} c="is-dim">prints</T>
    <Box x={0.3} y={18.9} w={19.4} h={2.3} c={output && output.startsWith("NameError") ? "is-error" : "is-b"} />
    <T x={0.7} y={19.8} s={0.78} c="is-b">saved output</T>
    <T x={0.7} y={20.8} s={0.8} mono={output !== null} c={output === null ? "is-dim" : output.startsWith("NameError") ? "is-rose" : "is-ink"}>{output ?? "no output yet"}</T>
  </Drawing>;
}

/* ---------- §2: hidden state from a deleted cell ---------- */

function HiddenPanel({ y, after }) {
  const counts = after ? ["1", "2", "3"] : ["6", "3", "7"];
  const row = (yy, header, code, c = "is-a") => <g>
    <Box x={0.3} y={yy} w={11.2} h={2.3} c={c} />
    <T x={0.65} y={yy + 0.9} s={0.78} bold c={c === "is-ghost" ? "is-dim" : "is-a"}>{header}</T>
    <T x={0.65} y={yy + 1.9} s={0.78} mono c={c === "is-ghost" ? "is-dim" : "is-ink"}>{code}</T>
  </g>;
  const chip = (yy, text, c = "is-kernel", tc = "is-ink") => <g><Box x={12.7} y={yy} w={6.3} h={1.5} c={c} /><T x={13.0} y={yy + 1.0} s={0.78} mono c={tc}>{text}</T></g>;
  return <g>
    <T x={0.3} y={y + 0.9} s={0.82} bold c={after ? "is-cream" : "is-rose"}>{after ? "after Restart and run all" : "before: a session run out of order"}</T>
    <T x={0.3} y={y + 1.9} s={0.75} c="is-a">document</T>
    <T x={12.7} y={y + 1.9} s={0.75} c="is-amber">kernel</T>
    {row(y + 2.3, `In [${counts[0]}] · inputs`, "values = …; offset = 2")}
    {chip(y + 2.4, "values = […]")}
    {chip(y + 4.1, "offset = 2")}
    <Wire pts={[[11.5, y + 3.1], [12.7, y + 3.1]]} c="is-a" size={0.34} />
    <Wire pts={[[11.5, y + 4.1], [12.1, y + 4.1], [12.1, y + 4.85], [12.7, y + 4.85]]} c="is-a" size={0.34} />
    {row(y + 5.8, `In [${counts[1]}] · calculate`, "mean = …")}
    {chip(y + 6.2, "mean = 18.0")}
    <Wire pts={[[11.5, y + 6.95], [12.7, y + 6.95]]} c="is-a" size={0.34} />
    {after
      ? <g><Box x={0.3} y={y + 8.4} w={11.2} h={2.3} c="is-ghost" /><T x={0.65} y={y + 9.8} s={0.78} c="is-dim">no cell defines scale</T>
        <Box x={12.7} y={y + 8.8} w={6.3} h={1.5} c="is-missing" /><T x={13.0} y={y + 9.8} s={0.78} c="is-rose">scale: missing</T></g>
      : <g>{row(y + 8.4, "deleted · ran as In [2]", "scale = 1000", "is-ghost")}
        {chip(y + 8.8, "scale = 1000", "is-error", "is-rose")}
        <Wire pts={[[11.5, y + 9.55], [12.7, y + 9.55]]} c="is-rose" dash size={0.34} /></g>}
    <Box x={0.3} y={y + 11.5} w={19.4} h={3.3} c={after ? "is-error" : "is-a"} />
    <T x={0.65} y={y + 12.4} s={0.78} bold c="is-a">{`In [${counts[2]}] · display`}</T>
    <T x={0.65} y={y + 13.35} s={0.78} mono c="is-ink">print(mean * scale)</T>
    <T x={0.65} y={y + 14.35} s={0.8} mono c={after ? "is-rose" : "is-b"}>{after ? "NameError: name 'scale' is not defined" : "18000.0"}</T>
    <Wire pts={[[15.8, y + 7.7], [15.8, y + 8.15], [19.3, y + 8.15], [19.3, y + 11.5]]} c="is-amber" size={0.34} />
    {!after && <Wire pts={[[15.8, y + 10.3], [15.8, y + 11.5]]} c="is-rose" size={0.34} />}
    <T x={18.95} y={y + 10.9} s={0.75} c="is-dim" anchor="end">reads</T>
  </g>;
}

export function HiddenStateFigure() {
  return <figure className="nbd-figure" data-visual="notebook-hidden-state">
    <Drawing h={33.4} visual="notebook-hidden-state" label="Before: the document shows execution counts out of order, In [6] for inputs, In [3] for calculate, In [7] for display. A cell that set scale = 1000 ran as In [2] and was then deleted, but scale = 1000 is still in the kernel, and the display cell print(mean * scale) reads it and prints 18000.0. After Restart and run all, the counts are 1, 2, 3, no cell defines scale, and the display stops with NameError: name 'scale' is not defined.">
      <HiddenPanel y={0} />
      <path className="nbd-rule" d="M0.3,16.6 L19.7,16.6" />
      <HiddenPanel y={17.6} after />
    </Drawing>
  </figure>;
}

/* ---------- §4: data lineage through the project layout ---------- */

function DataNode({ x, y, w = 9.4, h = 2.6, folder, file, lock = false, c = "is-data" }) {
  return <g>
    <path className={cls("nbd-box", c)} d={`M${r2(x)},${r2(y)} L${r2(x + w - 0.8)},${r2(y)} L${r2(x + w)},${r2(y + 0.8)} L${r2(x + w)},${r2(y + h)} L${r2(x)},${r2(y + h)} Z`} />
    <path className="nbd-rule" d={`M${r2(x + w - 0.8)},${r2(y)} L${r2(x + w - 0.8)},${r2(y + 0.8)} L${r2(x + w)},${r2(y + 0.8)}`} />
    <T x={x + 0.35} y={y + 1.0} s={0.75} mono c="is-dim">{folder}</T>
    <T x={x + 0.35} y={y + 2.05} s={0.82} mono c="is-ink">{file}</T>
    {lock && <Padlock x={x + w - 2.1} y={y + 0.5} />}
  </g>;
}

function CodeNode({ x, y, w = 9.4, h = 2.0, file, note }) {
  return <g>
    <Box x={x} y={y} w={w} h={h} c="is-a" rx={0.05} />
    <path className="nbd-codebar" d={`M${r2(x + 0.25)},${r2(y + 0.2)} L${r2(x + 0.25)},${r2(y + h - 0.2)}`} />
    <T x={x + 0.6} y={y + (note ? 0.9 : 1.3)} s={0.82} mono c="is-ink">{file}</T>
    {note && <T x={x + 0.6} y={y + 1.75} s={0.75} c="is-dim">{note}</T>}
  </g>;
}

export function DataLineageFigure() {
  return <figure className="nbd-figure" data-visual="notebook-data-lineage">
    <Drawing h={21.2} visual="notebook-data-lineage" label="data/raw/readings.csv is read-only. analysis.py reads it and writes data/processed/adjusted.csv, which is derived from raw. The notebook notebooks/01_analysis.ipynb imports analysis.py instead of containing the transformation. run.py reads the processed data and writes one run folder, runs/run-001/, holding config.json, manifest.json, metrics.json and figures/.">
      <DataNode x={0.3} y={0.3} folder="data/raw/" file="readings.csv" lock />
      <T x={10.3} y={1.3} s={0.78} c="is-amber">input · read-only</T>
      <T x={10.3} y={2.3} s={0.75} c="is-dim">never cleaned in place</T>
      <Wire pts={[[5, 2.9], [5, 4.0]]} c="is-amber" /><T x={5.4} y={3.7} s={0.75} c="is-dim">read by</T>
      <CodeNode x={0.3} y={4.0} file="analysis.py" note="transformations" />
      <Box x={11.2} y={3.6} w={8.5} h={3.4} c="is-a" />
      <T x={11.55} y={4.5} s={0.75} mono c="is-dim">notebooks/</T>
      <T x={11.55} y={5.5} s={0.75} mono c="is-ink">01_analysis.ipynb</T>
      <T x={11.55} y={6.5} s={0.75} c="is-a">imports analysis.py</T>
      <Wire pts={[[11.2, 5.0], [9.7, 5.0]]} c="is-a" dash size={0.34} />
      <Wire pts={[[5, 6.0], [5, 7.1]]} c="is-a" /><T x={5.4} y={6.8} s={0.75} c="is-dim">writes</T>
      <DataNode x={0.3} y={7.1} folder="data/processed/" file="adjusted.csv" />
      <T x={10.3} y={8.6} s={0.78} c="is-amber">derived from raw</T>
      <Wire pts={[[5, 9.7], [5, 10.8]]} c="is-amber" /><T x={5.4} y={10.5} s={0.75} c="is-dim">read by</T>
      <CodeNode x={0.3} y={10.8} file="run.py" note="the one entry point" />
      <Wire pts={[[5, 12.8], [5, 13.9]]} c="is-a" /><T x={5.4} y={13.6} s={0.75} c="is-dim">writes</T>
      <Box x={0.3} y={13.9} w={19.4} h={4.6} c="is-result" />
      <T x={0.7} y={14.85} s={0.82} mono c="is-b">runs/run-001/</T>
      {[["config.json", 0.7, 15.4], ["manifest.json", 10.1, 15.4], ["metrics.json", 0.7, 16.95], ["figures/", 10.1, 16.95]].map(([f, x, y]) => <g key={f}>
        <Box x={x} y={y} w={9.0} h={1.3} c="is-chip" /><T x={x + 0.3} y={y + 0.92} s={0.78} mono c="is-ink">{f}</T></g>)}
      <path className="nbd-box is-data" d="M0.3,19.4 L1.0,19.4 L1.4,19.8 L1.4,20.6 L0.3,20.6 Z" /><T x={1.75} y={20.3} s={0.75} c="is-dim">data file</T>
      <Box x={6.8} y={19.4} w={1.1} h={1.2} c="is-a" rx={0.05} /><T x={8.25} y={20.3} s={0.75} c="is-dim">code</T>
      <Box x={11.6} y={19.4} w={1.1} h={1.2} c="is-result" /><T x={13.05} y={20.3} s={0.75} c="is-dim">run results</T>
    </Drawing>
    <Drawing h={5.4} visual="notebook-run-collision" label="A second run.py --run-id run-001 finds runs/run-001/ already exists and is refused instead of overwriting the earlier results.">
      <CodeNode x={0.3} y={0.3} w={7.6} h={2.6} file="run.py" note="--run-id run-001" />
      <Wire pts={[[7.9, 1.6], [9.9, 1.6]]} c="is-rose" />
      <Box x={9.9} y={0.3} w={9.8} h={2.6} c="is-error" />
      <T x={10.25} y={1.25} s={0.82} mono c="is-b">runs/run-001/</T>
      <T x={10.25} y={2.3} s={0.78} c="is-rose">already exists</T>
      <T x={0.3} y={4.3} s={0.82} c="is-rose">refused: choose a new run id</T>
    </Drawing>
    <figcaption>Data flows one way, from read-only raw input through code to a derived table and then to a run folder. The notebook imports the transformation rather than holding the only copy. The lower drawing shows a second run that asks for an existing run id.</figcaption>
  </figure>;
}

/* ---------- §7: the evaluation boundary on a number line ---------- */

const X0 = 0.8, K = 18.2 / 110, px = v => X0 + v * K;

function BoundaryPanel({ y, leaky }) {
  const mean = leaky ? 40 : 20, centred = 100 - mean, axis = y + 4.0;
  const fitEnd = leaky ? px(100) + 0.4 : px(30) + 0.4;
  return <g>
    <T x={0.3} y={y + 0.9} s={0.82} bold c={leaky ? "is-rose" : "is-cream"}>{leaky ? "leaky: the fit also sees validation" : "correct: fit on training rows only"}</T>
    <path className="nbd-axis" d={`M${r2(X0)},${r2(axis)} L${r2(px(110))},${r2(axis)}`} />
    <path className="nbd-mean" d={`M${r2(px(mean))},${r2(y + 2.5)} L${r2(px(mean))},${r2(axis + 0.3)}`} />
    <T x={px(mean)} y={y + 2.2} s={0.78} anchor="middle" c="is-cream">{`mean ${mean}`}</T>
    <Wire pts={[[px(mean) + 0.1, y + 3.05], [px(100) - 0.1, y + 3.05]]} c="is-cream" size={0.34} />
    <T x={(px(mean) + px(100)) / 2} y={y + 2.75} s={0.78} anchor="middle" c="is-b">{`100 − ${mean} = ${centred}`}</T>
    {[10, 20, 30].map(v => <g key={v}><circle className="nbd-dot is-a" cx={r2(px(v))} cy={r2(axis)} r={0.28} /><T x={px(v)} y={axis + 1.0} s={0.78} anchor="middle" c="is-a">{v}</T></g>)}
    <circle className="nbd-dot is-b" cx={r2(px(100))} cy={r2(axis)} r={0.28} />
    <T x={px(100)} y={axis + 1.0} s={0.78} anchor="middle" c="is-b">100</T>
    <path className={cls("nbd-bracket", leaky && "is-rose")} d={`M${r2(px(10) - 0.4)},${r2(axis + 1.3)} L${r2(px(10) - 0.4)},${r2(axis + 1.55)} L${r2(fitEnd)},${r2(axis + 1.55)} L${r2(fitEnd)},${r2(axis + 1.3)}`} />
    <T x={px(10) - 0.4} y={axis + 2.5} s={0.78} c={leaky ? "is-rose" : "is-a"}>{leaky ? "fit on train + validation" : "fit on train: 10, 20, 30"}</T>
    <T x={px(100)} y={axis + 2.5} s={0.78} anchor="middle" c="is-b">validation</T>
  </g>;
}

export function EvaluationBoundaryFigure() {
  return <figure className="nbd-figure" data-visual="notebook-evaluation-boundary">
    <Drawing h={14.2} visual="notebook-evaluation-boundary" label="A number line with training values 10, 20 and 30 and the validation value 100. Correct pipeline: the mean is fitted on the training values only, so it is 20, and the validation value is centred to 100 − 20 = 80. Leaky pipeline: the fit includes 100, the mean moves to 40, and the validation value becomes 100 − 40 = 60.">
      <BoundaryPanel y={0} />
      <BoundaryPanel y={7.2} leaky />
    </Drawing>
    <figcaption>The cream marker is the fitted mean. Letting the validation value into the fit drags the marker from 20 to 40, so the validation row is centred against a statistic it helped to choose.</figcaption>
  </figure>;
}

/* ---------- §8: a manifest links a result to its ingredients ---------- */

export function ManifestIdentityFigure() {
  const chips = [["data bytes", "sha256 15d98dad…"], ["config", "offset 2.0 · seed 7"], ["code revision", "lesson-example-v1"], ["environment", "Python 3.12 · NumPy 2.3.5"]];
  return <figure className="nbd-figure" data-visual="notebook-manifest-identity">
    <Drawing h={15.6} visual="notebook-manifest-identity" label="manifest.json records four ingredients: the data bytes with sha256 15d98dad…, the config offset 2.0 and seed 7, the code revision lesson-example-v1, and the environment Python 3.12 with NumPy 2.3.5. Arrows run from each ingredient to the result in metrics.json: count 3, mean 18.0. The cache key is the tuple of all four ingredients.">
      <T x={0.3} y={0.9} s={0.78} c="is-amber">manifest.json · ingredients</T>
      <T x={13.8} y={0.9} s={0.78} c="is-b">result</T>
      {chips.map(([name, value], i) => { const y = 1.4 + i * 2.6; return <g key={name}>
        <Box x={0.3} y={y} w={12} h={2.2} c="is-kernel" />
        <T x={0.65} y={y + 0.85} s={0.75} c="is-dim">{name}</T>
        <T x={0.65} y={y + 1.8} s={0.75} mono c="is-ink">{value}</T>
        <Wire pts={[[12.3, y + 1.1], [13.8, 4.0 + i * 1.0]]} c="is-amber" size={0.34} />
      </g>; })}
      <Box x={13.8} y={3.0} w={5.9} h={5.0} c="is-result" />
      <T x={14.1} y={4.0} s={0.75} mono c="is-b">metrics.json</T>
      <T x={14.1} y={5.4} s={0.82} mono c="is-ink">count 3</T>
      <T x={14.1} y={6.6} s={0.82} mono c="is-ink">mean 18.0</T>
      <Box x={0.3} y={12.2} w={19.4} h={2.9} c="is-key" />
      <T x={0.65} y={13.15} s={0.78} c="is-cream">cache key: all four ingredients together</T>
      <T x={0.65} y={14.3} s={0.75} mono c="is-ink">(data sha256, config, code, environment)</T>
    </Drawing>
  </figure>;
}

/* ---------- §6 lab: generators, child streams and their cursors ---------- */

function Tape({ x, y, values, labels, tones }) {
  return <g>{values.map((v, i) => <g key={i}>
    <Box x={x} y={y + i * 1.9} w={9.4} h={1.6} c={tones[i]} />
    <T x={x + 0.45} y={y + i * 1.9 + 1.1} s={0.9} mono c="is-ink">{v}</T>
    <T x={x + 1.7} y={y + i * 1.9 + 1.05} s={0.78} c={labels[i] === "unread" ? "is-dim" : labels[i] === "next draw" ? "is-cream" : "is-ink"}>{labels[i]}</T>
  </g>)}</g>;
}

export function RandomStreamDrawing({ model }) {
  const { separate, split, splitTape, modelTape, modelIndex } = model;
  const read = (i, own) => i < split.length ? "preprocessing" : own && i === modelIndex ? "model" : null;
  if (!separate) {
    const labels = splitTape.map((_, i) => read(i, true) || (i === split.length + 1 ? "next draw" : "unread"));
    const tones = splitTape.map((_, i) => i < split.length ? "is-take-a" : i === modelIndex ? "is-take-b" : "is-chip");
    return <Drawing h={11.6} visual="notebook-random-shared" label={`One generator, default_rng(7), feeds one stream. Preprocessing reads ${split.join(" and ")}; the model reads the next value, ${splitTape[modelIndex]}.`}>
      <Box x={5.3} y={0.3} w={9.4} h={1.8} c="is-cream" />
      <T x={10} y={1.5} s={0.82} mono anchor="middle" c="is-ink">default_rng(7)</T>
      <Wire pts={[[10, 2.1], [10, 3.6]]} c="is-cream" />
      <T x={10.4} y={3.1} s={0.75} c="is-dim">one shared cursor</T>
      <Tape x={5.3} y={3.6} values={splitTape} labels={labels} tones={tones} />
    </Drawing>;
  }
  const preLabels = splitTape.map((_, i) => i < split.length ? "preprocessing" : i === split.length ? "next draw" : "unread");
  const preTones = splitTape.map((_, i) => i < split.length ? "is-take-a" : "is-chip");
  const modelLabels = modelTape.map((_, i) => i === 0 ? "model" : i === 1 ? "next draw" : "unread");
  const modelTones = modelTape.map((_, i) => i === 0 ? "is-take-b" : "is-chip");
  return <Drawing h={14.0} visual="notebook-random-spawned" label={`SeedSequence(7).spawn(2) creates two child streams. The preprocessing stream reads ${split.join(" and ")}. The model stream is separate and its first value, ${modelTape[0]}, goes to the model whatever preprocessing reads.`}>
    <Box x={5.3} y={0.3} w={9.4} h={1.8} c="is-cream" />
    <T x={10} y={1.5} s={0.82} mono anchor="middle" c="is-ink">SeedSequence(7)</T>
    <Wire pts={[[9.4, 2.1], [5, 3.6]]} c="is-cream" />
    <Wire pts={[[10.6, 2.1], [15, 3.6]]} c="is-cream" />
    <T x={10} y={3.3} s={0.75} mono anchor="middle" c="is-dim">spawn(2)</T>
    <Box x={0.3} y={3.6} w={9.4} h={1.8} c="is-a" />
    <T x={5} y={4.8} s={0.78} anchor="middle" c="is-a">preprocessing stream</T>
    <Box x={10.3} y={3.6} w={9.4} h={1.8} c="is-b" />
    <T x={15} y={4.8} s={0.78} anchor="middle" c="is-b">model stream</T>
    <Wire pts={[[5, 5.4], [5, 6.2]]} c="is-a" size={0.34} />
    <Wire pts={[[15, 5.4], [15, 6.2]]} c="is-b" size={0.34} />
    <Tape x={0.3} y={6.2} values={splitTape} labels={preLabels} tones={preTones} />
    <Tape x={10.3} y={6.2} values={modelTape} labels={modelLabels} tones={modelTones} />
  </Drawing>;
}

/* ---------- §8 lab: saved manifest beside the current run ---------- */

export function ProvenanceDrawing({ model, hashes }) {
  const { saved, current, keyed, differs, hit, result } = model;
  const rows = [
    ["file", "file name", v => v.file],
    ["data", "data bytes", v => v.data, v => `sha256 ${hashes[v.data]}…`],
    ["offset", "offset", v => String(v.offset)],
    ["code", "code revision", v => v.code],
    ["environment", "environment", () => "held fixed"],
  ];
  let y = 1.5;
  const drawn = rows.map(([k, name, get, sub]) => {
    const h = sub ? 2.9 : 2.1, top = y; y += h + 0.4;
    const inKey = keyed.includes(k), diff = differs.includes(k);
    const chip = (x, v, isCurrent) => <g key={x}>
      <Box x={x} y={top} w={9.4} h={h} c={isCurrent && diff ? "is-error" : inKey ? "is-key" : "is-chip"} />
      <T x={x + 0.35} y={top + 0.85} s={0.75} c="is-dim">{name}</T>
      {inKey && <T x={x + 9.05} y={top + 0.85} s={0.75} anchor="end" c="is-cream">in key</T>}
      <T x={x + 0.35} y={top + 1.8} s={0.8} mono c={isCurrent && diff ? "is-rose" : "is-ink"}>{get(v)}</T>
      {sub && <T x={x + 0.35} y={top + 2.6} s={0.75} mono c="is-dim">{sub(v)}</T>}
    </g>;
    return <g key={k} data-ingredient={k} data-differs={diff}>{chip(0.3, saved, false)}{chip(10.3, current, true)}</g>;
  });
  const decisionY = y + 0.3;
  const wrong = hit && result !== 18;
  return <Drawing h={decisionY + 5.3} visual="notebook-provenance-lab" label={`Saved manifest beside the current run. Differing ingredients: ${differs.length ? differs.join(", ") : "none"}. The key uses ${keyed.join(", ")}. ${hit ? "The keys match, so the saved 18 is reused" : "The keys differ, so the result is recomputed"}; a fresh calculation gives ${result}.`}>
    <T x={0.3} y={0.9} s={0.8} bold c="is-b">saved manifest</T>
    <T x={10.3} y={0.9} s={0.8} bold c="is-a">current run</T>
    {drawn}
    <Box x={0.3} y={decisionY} w={19.4} h={2.2} c={hit ? (wrong ? "is-error" : "is-key") : "is-a"} />
    <T x={0.65} y={decisionY + 0.9} s={0.78} c="is-dim">lookup</T>
    <T x={0.65} y={decisionY + 1.85} s={0.82} mono c={wrong ? "is-rose" : "is-ink"}>{hit ? "keys match → reuse saved 18" : "keys differ → recompute"}</T>
    <Box x={0.3} y={decisionY + 2.6} w={19.4} h={2.2} c="is-result" />
    <T x={0.65} y={decisionY + 3.5} s={0.78} c="is-dim">{hit ? "reported result" : "fresh result"}</T>
    <T x={0.65} y={decisionY + 4.45} s={0.82} mono c={wrong ? "is-rose" : "is-ink"}>{hit ? `18 · a fresh run gives ${result}` : String(result)}</T>
  </Drawing>;
}

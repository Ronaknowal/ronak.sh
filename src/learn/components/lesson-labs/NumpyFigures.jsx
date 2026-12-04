import { useId } from "react";
import { sensorValues, sensorOf, shapeText, coordinates, strideViews, strideCells, ITEMSIZE } from "../../data/numpy-foundations-model";
import "./numpy-foundations-labs.css";

// Drawings for the NumPy lesson. Colour vocabulary (see numpy-foundations-labs.css):
// sensor A amber and sensor B blue, in every grid, buffer slot and result that belongs to one sensor;
// neutral charcoal for values that belong to no single sensor; a dashed outline with no fill is a value
// reused by broadcasting, not stored; a pale outline is the current selection; salmon with a drawn x
// marks a missing value or a shape mismatch. Every drawing is at most 360 units wide and its smallest
// label is 13 units, so labels stay at 12 CSS px or larger in a 350 px column.

export function useNpIds() {
  const id = useId().replace(/:/g, "");
  return { n: `np-mn-${id}`, p: `np-mp-${id}` };
}

export function NpDefs({ ids }) {
  return <defs>
    <marker id={ids.n} viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className="np-head" /></marker>
    <marker id={ids.p} viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className="np-head--p" /></marker>
  </defs>;
}

export function Arrow({ ids, d, tone = "n" }) {
  return <path d={d} className={tone === "p" ? "np-ln np-ln--p" : "np-ln"} markerEnd={`url(#${ids[tone]})`} />;
}

/** A drawn x (two strokes) centred on (x, y). */
export function StopMark({ x, y, r = 6 }) {
  return <path className="np-stop" d={`M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`} />;
}

export function Drawing({ W, H, label, children, interactive = false }) {
  return <svg className="np-svg" viewBox={`-4 -4 ${W + 8} ${H + 8}`} role={interactive ? "group" : "img"} aria-label={label} style={{ "--np-w": `${((W + 8) / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

/** Rows and columns used to draw a shape: a 1-D array is one row; a scalar is one cell. */
export function gridOf(shape) {
  if (shape.length === 0) return { rows: 1, cols: 1 };
  if (shape.length === 1) return { rows: 1, cols: shape[0] };
  return { rows: shape[0], cols: shape[1] };
}

/** One cell. tone: a | b | n | bad. ghost: reused, not stored. Optional sub label under the value. */
export function Cell({ x, y, w, h, tone = "n", ghost = false, selected = false, value, sub, top, mono = true, onPick, label }) {
  const box = ghost ? `np-ghost np-ghost--${tone}` : `np-fill np-fill--${tone}`;
  const lines = [top, sub].filter(v => v !== undefined).length;
  const valueY = lines === 2 ? y + h / 2 + 6 : top !== undefined ? y + h / 2 + 12 : sub !== undefined ? y + h / 2 - 1 : y + h / 2 + 6;
  const body = <>
    <rect x={x} y={y} width={w} height={h} rx="3" className={box} />
    {top !== undefined && <text x={x + w / 2} y={y + 16} textAnchor="middle" className={`np-t-s${mono ? " np-t-m" : ""}`}>{top}</text>}
    <text x={x + w / 2} y={valueY} textAnchor="middle" className={ghost ? "np-t-v np-t-ghost" : "np-t-v"}>{value}</text>
    {sub !== undefined && <text x={x + w / 2} y={y + h - 6} textAnchor="middle" className={`np-t-s${mono ? " np-t-m" : ""}`}>{sub}</text>}
    {selected && <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} rx="2" className="np-select" />}
  </>;
  if (!onPick) return <g>{body}</g>;
  return <g role="button" tabIndex={0} aria-pressed={selected} aria-label={label} className="np-pick" onClick={onPick}
    onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(); } }}>
    {body}<rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} rx="4" className="np-focus" />
  </g>;
}

/** Position of flat cell i in a grid drawn at (x, y). */
export const cellAt = (i, cols, x, y, w, h, gap) => ({ x: x + (i % cols) * (w + gap), y: y + Math.floor(i / cols) * (h + gap) });

const coordText = c => `[${c.join(", ")}]`; // no line break inside a coordinate

// Section 1: the (3, 2) table with both axes named.
export function NumpyDataDiagram() {
  const ids = useNpIds();
  const x0 = 96, y0 = 50, w = 112, h = 56, gap = 6;
  return <figure className="np-fig" data-np-figure="data">
    <Drawing W={360} H={262} label="X drawn as a grid of three rows and two columns. Axis 0 runs down the rows: time 0, 1 and 2. Axis 1 runs across the columns: sensor A, then sensor B. Row time 0 holds 18 and 20, time 1 holds 24 and 26, time 2 holds 30 and 32. Each cell shows its coordinate; cell [1, 0], which holds 24, is outlined.">
      <NpDefs ids={ids} />
      <text x={x0} y="14" className="np-t-s">axis 1: sensor</text>
      <Arrow ids={ids} d={`M${x0 + 104},10 L${x0 + 2 * w + gap},10`} />
      {["sensor A", "sensor B"].map((t, c) => <text key={t} x={x0 + c * (w + gap) + w / 2} y="40" textAnchor="middle" className={`np-t-b ${c ? "np-t-bl" : "np-t-a"}`}>{t}</text>)}
      <text x="0" y="40" className="np-t-s">axis 0:</text>
      <text x="0" y="58" className="np-t-s">time</text>
      <Arrow ids={ids} d={`M18,68 L18,${y0 + 3 * h + 2 * gap}`} />
      {[0, 1, 2].map(r => <text key={r} x={x0 - 10} y={y0 + r * (h + gap) + h / 2 + 5} textAnchor="end" className="np-t-s">time {r}</text>)}
      {sensorValues.map((v, i) => { const p = cellAt(i, 2, x0, y0, w, h, gap); return <Cell key={i} {...p} w={w} h={h} tone={sensorOf(i)} value={v} sub={coordText(coordinates([3, 2])[i])} selected={i === 2} />; })}
      <text x={x0} y="256" className="np-t-s">X · shape (3, 2) · dtype float64</text>
    </Drawing>
  </figure>;
}

/** A view over X's six-slot buffer: its logical grid on top, the buffer below, and one byte jump per axis.
 * sub: "offset" labels grid cells with their byte offset; "identity" with their sensor and time. */
export function StridesDrawing({ view: key, sub = "offset" }) {
  const ids = useNpIds();
  const view = strideViews[key];
  const cells = strideCells(view);
  const { rows, cols } = gridOf(view.shape);
  const w = cols === 2 ? 96 : 84, h = 52, gap = 6;
  const x0 = (360 - (cols * w + (cols - 1) * gap)) / 2, y0 = 44;
  const gridBottom = y0 + rows * h + (rows - 1) * gap;
  const slotX = k => 12 + k * 56, sw = 54, sh = 46;
  const apexAbove = gridBottom + 34, stripTop = gridBottom + 56, stripBottom = stripTop + sh, apexBelow = stripBottom + 28;
  const step1 = view.strides[1] / ITEMSIZE, step0 = view.strides[0] / ITEMSIZE;
  const mid = k => slotX(k) + sw / 2;
  const H = apexBelow + 28;
  const names = view.axisNames;
  const identity = slot => `${sensorOf(slot) === "a" ? "A" : "B"} · time ${Math.floor(slot / 2)}`;
  const label = `${view.code}: shape ${shapeText(view.shape)}, strides (${view.strides.join(", ")}). Its grid reads, row by row, ${cells.map(c => c.value).join(", ")}. All six values sit in X's one buffer in the order 18, 20, 24, 26, 30, 32, at byte offsets 0 to 40. One step along axis 1 jumps ${view.strides[1]} bytes; one step along axis 0 jumps ${view.strides[0]} bytes.`;
  return <Drawing W={360} H={H} label={label}>
    <NpDefs ids={ids} />
    <text x="0" y="14" className="np-t-h np-t-m">{view.code}</text>
    <text x="0" y="32" className="np-t-s">shape {shapeText(view.shape)} · strides ({view.strides.join(", ")})</text>
    {cells.map((c, i) => { const p = cellAt(i, cols, x0, y0, w, h, gap); return <Cell key={i} {...p} w={w} h={h} tone={sensorOf(c.slot)} value={c.value} sub={sub === "offset" ? `+${c.offset} B` : identity(c.slot)} mono={sub === "offset"} />; })}
    <text x="12" y={apexAbove - 8} className="np-t-s">axis 1: +{view.strides[1]} B, {names[1]}</text>
    <Arrow ids={ids} d={`M${mid(0)},${stripTop - 2} Q${(mid(0) + mid(step1)) / 2},${apexAbove - 6} ${mid(step1)},${stripTop - 2}`} />
    {sensorValues.map((v, k) => <Cell key={k} x={slotX(k)} y={stripTop} w={sw} h={sh} tone={sensorOf(k)} value={v} sub={`+${k * ITEMSIZE} B`} />)}
    <Arrow ids={ids} d={`M${mid(0)},${stripBottom + 2} Q${(mid(0) + mid(step0)) / 2},${apexBelow + 6} ${mid(step0)},${stripBottom + 2}`} />
    <text x="12" y={apexBelow + 22} className="np-t-s">axis 0: +{view.strides[0]} B, {names[0]}</text>
    <text x="348" y={apexBelow + 22} textAnchor="end" className="np-t-s">X&apos;s buffer</text>
  </Drawing>;
}

// Section 3: X's strides over its buffer.
export function NumpyStridesFigure() {
  return <figure className="np-fig" data-np-figure="strides"><StridesDrawing view="X" sub="offset" /></figure>;
}

// Section 6: transpose and reshape are both views of the same buffer, with different strides.
export function NumpyShapeComparison() {
  return <figure className="np-fig np-fig--pair" data-np-figure="shape-comparison">
    <StridesDrawing view="T" sub="identity" />
    <StridesDrawing view="reshape" sub="identity" />
  </figure>;
}

/** Shapes aligned from the right, with stretched (length-one or missing) axes marked. */
function AlignedShapes({ result }) {
  const n = result.aAligned.length;
  const cx = i => (n === 2 ? [228, 308][i] : 308);
  const rows = [
    { name: `${result.aName} ${shapeText(result.aShape)}`, dims: result.aAligned, missing: result.aMissing, y: 40 },
    { name: `${result.bName} ${shapeText(result.bShape)}`, dims: result.bAligned, missing: result.bMissing, y: 72 },
  ];
  return <g>
    <text x="0" y="12" className="np-t-s">shapes aligned from the right</text>
    {result.aAligned.map((_, i) => <text key={i} x={cx(i)} y="12" textAnchor="middle" className="np-t-s">axis {i}</text>)}
    {rows.map((row, r) => <g key={r}>
      <text x="0" y={row.y} className="np-t-m">{row.name}</text>
      {row.dims.map((d, i) => {
        const out = result.valid ? result.shape[i] : null;
        const missing = i < row.missing;
        const stretched = result.valid && d === 1 && out > 1;
        const bad = !result.valid && i === result.mismatchAxis;
        const cls = bad ? "np-fill np-fill--bad" : stretched || missing ? "np-ghost np-ghost--n" : "np-fill np-fill--n";
        const text = stretched ? `${missing ? "(1)" : "1"} → ${out}` : missing ? "(1)" : String(d);
        return <g key={i}><rect x={cx(i) - 34} y={row.y - 17} width="68" height="24" rx="3" className={cls} /><text x={cx(i)} y={row.y} textAnchor="middle" className="np-t-m">{text}</text></g>;
      })}
    </g>)}
    <text x="0" y="104" className="np-t-b">{result.valid ? `result ${shapeText(result.shape)}` : "no result"}</text>
    {result.aAligned.map((_, i) => <g key={i}>{result.valid
      ? <><rect x={cx(i) - 34} y="87" width="68" height="24" rx="3" className="np-fill np-fill--n" /><text x={cx(i)} y="104" textAnchor="middle" className="np-t-m np-t-b">{result.shape[i]}</text></>
      : i === result.mismatchAxis ? <StopMark x={cx(i)} y={99} r={7} /> : null}</g>)}
  </g>;
}

/** Path from a selected ghost cell back to the stored cell it reuses. */
function reusePath(sel, src, cols, x0, y0, w, h, gap) {
  const at = i => cellAt(i, cols, x0, y0, w, h, gap);
  const s = at(sel), t = at(src);
  const lane = w - 7;
  const sr = Math.floor(sel / cols), tr = Math.floor(src / cols), sc = sel % cols, tc = src % cols;
  if (sc !== tc && sr === tr) return `M${s.x + w / 2},${s.y + h - 5} L${t.x + w + 3},${s.y + h - 5}`;
  if (sc === tc) return `M${s.x + lane},${s.y + h / 2} L${t.x + lane},${t.y + h + 3}`;
  return `M${s.x + w / 2},${s.y + h - 5} L${t.x + lane},${s.y + h - 5} L${t.x + lane},${t.y + h + 3}`;
}

/** Broadcasting drawn in the output footprint: stored operand cells are filled, reused cells are dashed ghosts.
 * selected: flat index of the traced output cell. onPick makes output cells selectable. */
export function BroadcastDrawing({ result, selected = 0, onPick, toneOf }) {
  const ids = useNpIds();
  const w = 44, h = 36, gap = 4;
  const outShape = result.valid ? result.shape : result.aShape;
  const { rows, cols } = gridOf(outShape);
  const lw = cols * w + (cols - 1) * gap;
  const rx = lw + 40, gy = 138;
  const cellTone = toneOf || (() => "n");
  const active = result.valid ? result.cells[selected] : null;
  const opY = gy + rows * (h + gap) - gap;
  const resultY = opY + 54;
  const resultBottom = resultY + rows * (h + gap) - gap;
  const H = (result.valid ? resultBottom : opY + 60) + 4;
  const footprint = side => {
    const shape = side === "a" ? result.aShape : result.bShape;
    const values = side === "a" ? result.a : result.b;
    return result.cells.map(c => {
      const own = side === "a" ? c.aCoordinate : c.bCoordinate;
      const lead = c.coordinate.length - own.length;
      const stored = c.coordinate.every((v, i) => (i < lead ? v === 0 : shape[i - lead] === 1 ? v === 0 : true));
      return { value: values[side === "a" ? c.aIndex : c.bIndex], stored, index: side === "a" ? c.aIndex : c.bIndex };
    });
  };
  const operand = (side, x) => {
    if (!result.valid) {
      const shape = side === "a" ? result.aShape : result.bShape, values = side === "a" ? result.a : result.b;
      const g = gridOf(shape);
      return values.map((v, i) => { const p = cellAt(i, g.cols, x, gy, w, h, gap); return <Cell key={i} {...p} w={w} h={h} tone={side === "b" ? "bad" : cellTone(side, i, shape)} value={v} />; });
    }
    const fp = footprint(side);
    const shape = side === "a" ? result.aShape : result.bShape;
    const read = fp[selected];
    const src = fp.findIndex(f => f.stored && f.index === read.index);
    return <g>
      {fp.map((f, i) => { const p = cellAt(i, cols, x, gy, w, h, gap); return <Cell key={i} {...p} w={w} h={h} tone={cellTone(side, f.index, shape)} ghost={!f.stored} value={f.value} selected={i === selected || i === src} />; })}
      {src !== selected && <Arrow ids={ids} tone="p" d={reusePath(selected, src, cols, x, gy, w, h, gap)} />}
    </g>;
  };
  const opLabel = side => `${side === "a" ? result.aName : result.bName}`;
  const anyGhost = result.valid && (footprint("a").some(f => !f.stored) || footprint("b").some(f => !f.stored));
  const label = result.valid
    ? `${result.code}. Shapes ${shapeText(result.aShape)} and ${shapeText(result.bShape)} give ${shapeText(result.shape)}. Each operand is drawn in the result's footprint: filled cells are stored, dashed cells are the same values reused. Output ${coordText(active.coordinate)} is ${result.a[active.aIndex]} minus ${result.b[active.bIndex]}, which is ${active.value}.`
    : `${result.code}. Shapes ${shapeText(result.aShape)} and ${shapeText(result.bShape)} do not broadcast: on the last axis the lengths are ${result.aAligned[result.mismatchAxis]} and ${result.bAligned[result.mismatchAxis]} and neither is 1.`;
  const rightX = result.valid ? rx : lw + 40;
  return <Drawing W={360} H={H} label={label} interactive={Boolean(onPick)}>
    <NpDefs ids={ids} />
    <AlignedShapes result={result} />
    <text x="0" y={gy - 10} className="np-t-m">{opLabel("a")}</text>
    <text x={rightX} y={gy - 10} className="np-t-m">{opLabel("b")}</text>
    {operand("a", 0)}
    <text x={lw + 20} y={gy + (rows * (h + gap) - gap) / 2 + 6} textAnchor="middle" className="np-t-v">−</text>
    {operand("b", rightX)}
    {!result.valid && <StopMark x={rightX + result.b.length * (w + gap) + 8} y={gy + h / 2} r={7} />}
    {anyGhost && <text x="0" y={opY + 22} className="np-t-s">dashed cells: reused, not stored</text>}
    {!result.valid && <text x="0" y={opY + 22} className="np-t-s">{result.bAligned[result.mismatchAxis]} values against {result.aAligned[result.mismatchAxis]} columns: no result</text>}
    {result.valid && <g>
      <text x="0" y={resultY - 10} className="np-t-b">result {shapeText(result.shape)}</text>
      {result.cells.map((c, i) => { const p = cellAt(i, cols, 0, resultY, w, h, gap); return <Cell key={i} {...p} w={w} h={h} tone={cellTone("out", i, result.shape)} value={c.value} selected={i === selected}
        onPick={onPick ? () => onPick(i) : undefined} label={`Result ${coordText(c.coordinate)}: ${c.value}`} />; })}
      <text x={lw + 30} y={resultY + 22} className="np-t-m np-t-s">out{coordText(active.coordinate)}</text>
      <text x={lw + 30} y={resultY + 48} className="np-t-v">{result.a[active.aIndex]} − {result.b[active.bIndex]} = {active.value}</text>
    </g>}
  </Drawing>;
}

/** Sensor tone for the per-sensor broadcast cases; neutral otherwise. */
export function broadcastTone(result) {
  return (side, index, shape) => {
    if (result.id === "outer" || result.id === "invalid" && side === "b") return "n";
    if (side === "b") return result.id === "sensor" ? sensorOf(index) : "n";
    return sensorOf(index);
  };
}

// Section 4: the canonical picture, offsets stretched along the time axis.
export function NumpyBroadcastFigure({ result }) {
  const out = result.cells.findIndex(c => c.coordinate[0] === 2 && c.coordinate[1] === 1);
  return <figure className="np-fig" data-np-figure="broadcast"><BroadcastDrawing result={result} selected={out} toneOf={broadcastTone(result)} /></figure>;
}

// Section 9, part 1: which rows are complete.
export function NumpyValidityFigure() {
  const ids = useNpIds();
  const raw = [18, 20, 24, null, 30, 32, 22, 24];
  const finite = raw.map(v => v !== null);
  const valid = [0, 1, 2, 3].map(r => finite[2 * r] && finite[2 * r + 1]);
  const y0 = 44, h = 32, gap = 4, rowY = r => y0 + r * (h + gap);
  return <figure className="np-fig" data-np-figure="validity">
    <Drawing W={360} H={184} label="The raw table has four rows, times 0 to 3, and columns A and B: 18 and 20, 24 and a missing NaN, 30 and 32, 22 and 24. np.isfinite gives one True or False per cell; only the NaN cell is False. all over axis 1 then gives one decision per row: True, False, True, True.">
      <NpDefs ids={ids} />
      <text x="0" y="14" className="np-t-b">raw (4, 2)</text>
      <text x="168" y="14" className="np-t-b">finite? (4, 2)</text>
      <text x="356" y="14" textAnchor="end" className="np-t-b">valid (4,)</text>
      <text x="0" y="36" className="np-t-s">time</text>
      {["A", "B"].map((t, c) => <g key={t}><text x={28 + c * 48 + 22} y="36" textAnchor="middle" className={`np-t-b ${c ? "np-t-bl" : "np-t-a"}`}>{t}</text><text x={168 + c * 54 + 25} y="36" textAnchor="middle" className={`np-t-b ${c ? "np-t-bl" : "np-t-a"}`}>{t}</text></g>)}
      {[0, 1, 2, 3].map(r => <text key={r} x="18" y={rowY(r) + 22} textAnchor="end" className="np-t-s">{r}</text>)}
      {raw.map((v, i) => { const p = cellAt(i, 2, 28, y0, 44, h, gap); return <Cell key={i} {...p} w={44} h={h} tone={v === null ? "bad" : sensorOf(i)} value={v === null ? "NaN" : v} />; })}
      <Arrow ids={ids} d="M128,110 L160,110" />
      {finite.map((v, i) => { const p = cellAt(i, 2, 168, y0, 50, h, gap); return <Cell key={i} {...p} w={50} h={h} tone={v ? "n" : "bad"} value={v ? "True" : "False"} />; })}
      <Arrow ids={ids} d="M278,110 L298,110" />
      {valid.map((v, r) => <Cell key={r} x={304} y={rowY(r)} w={52} h={h} tone={v ? "n" : "bad"} value={v ? "True" : "False"} />)}
    </Drawing>
  </figure>;
}

// Section 9, part 2: keep labels, calibrate, summarise, and the renumbering mistake.
export function NumpyReportFigure() {
  const ids = useNpIds();
  const clean = [18, 20, 30, 32, 22, 24], offsets = [2, 4], times = [0, 2, 3];
  const calibrated = clean.map((v, i) => v - offsets[i % 2]);
  const perTime = [0, 1, 2].map(r => (calibrated[2 * r] + calibrated[2 * r + 1]) / 2);
  const y0 = 40, h = 32, gap = 4, rowY = r => y0 + r * (h + gap);
  const bx = 28, scale = 8, threshold = 23, by = r => 198 + r * 30;
  return <figure className="np-fig" data-np-figure="report">
    <Drawing W={360} H={398} label="The clean table keeps rows for original times 0, 2 and 3. The offsets 2 and 4 are stored once, in one row, and reused for the other two rows. Calibrated rows are 16 and 16, 28 and 28, 20 and 20. Per-time means are 16, 28 and 20; only 28, at time 2, is above the 23 degree threshold. If the labels were renumbered 0, 1, 2 after filtering, that row would be reported as time 1, which was the dropped incomplete row.">
      <NpDefs ids={ids} />
      <text x="28" y="14" className="np-t-b">clean</text>
      <text x="150" y="14" className="np-t-b">offsets</text>
      <text x="266" y="14" className="np-t-b">calibrated</text>
      <text x="0" y="32" className="np-t-s">time</text>
      {[28, 150, 266].map(x0 => ["A", "B"].map((t, c) => <text key={`${x0}${t}`} x={x0 + c * 48 + 22} y="32" textAnchor="middle" className={`np-t-b ${c ? "np-t-bl" : "np-t-a"}`}>{t}</text>))}
      {times.map((t, r) => <text key={t} x="18" y={rowY(r) + 22} textAnchor="end" className="np-t-b">{t}</text>)}
      {clean.map((v, i) => { const p = cellAt(i, 2, 28, y0, 44, h, gap); return <Cell key={i} {...p} w={44} h={h} tone={sensorOf(i)} value={v} />; })}
      <text x="134" y={rowY(1) + 22} textAnchor="middle" className="np-t-v">−</text>
      {clean.map((_, i) => { const p = cellAt(i, 2, 150, y0, 44, h, gap); return <Cell key={i} {...p} w={44} h={h} tone={sensorOf(i)} ghost={i > 1} value={offsets[i % 2]} />; })}
      <text x="254" y={rowY(1) + 22} textAnchor="middle" className="np-t-v">=</text>
      {calibrated.map((v, i) => { const p = cellAt(i, 2, 266, y0, 44, h, gap); return <Cell key={i} {...p} w={44} h={h} tone={sensorOf(i)} value={v} />; })}
      <text x="150" y="164" className="np-t-s">dashed: reused, not stored</text>
      <text x="0" y="188" className="np-t-b">per-time mean, compared with 23 °C</text>
      {perTime.map((m, r) => <g key={r}>
        <text x="18" y={by(r) + 15} textAnchor="end" className="np-t-b">{times[r]}</text>
        <rect x={bx} y={by(r)} width={m * scale} height="20" className={m > threshold ? "np-bar np-bar--on" : "np-bar"} />
        <text x={bx + m * scale + 6} y={by(r) + 15} className={m > threshold ? "np-t-b" : "np-t-s"}>{m}{m > threshold ? " warm" : ""}</text>
      </g>)}
      <path d={`M${bx + threshold * scale},192 L${bx + threshold * scale},${by(2) + 26}`} className="np-ln np-ln--d" />
      <text x={bx + threshold * scale} y={by(2) + 42} textAnchor="middle" className="np-t-s">23 °C</text>
      <text x="0" y="335" className="np-t-s">kept labels</text>
      {times.map((t, k) => <g key={k}><rect x={110 + k * 34} y="318" width="30" height="24" rx="3" className="np-fill np-fill--n" />{k === 1 && <rect x={111.5 + k * 34} y="319.5" width="27" height="21" rx="2" className="np-select" />}<text x={125 + k * 34} y="335" textAnchor="middle" className="np-t-b">{t}</text></g>)}
      <text x="216" y="335" className="np-t-s">warm row is time 2</text>
      <text x="0" y="371" className="np-t-s">renumbered</text>
      {[0, 1, 2].map(k => <g key={k}><rect x={110 + k * 34} y="354" width="30" height="24" rx="3" className={k === 1 ? "np-fill np-fill--bad" : "np-ghost np-ghost--n"} /><text x={125 + k * 34} y="371" textAnchor="middle" className="np-t-b">{k}</text></g>)}
      <text x="216" y="371" className="np-t-s">says time 1: wrong,</text>
      <text x="216" y="392" className="np-t-s">time 1 was dropped</text>
    </Drawing>
  </figure>;
}

// Section 7: elementwise contributions, then one weighted sum per row.
export function NumpyWeightedFigure() {
  const ids = useNpIds();
  const wts = [0.25, 0.75];
  const contrib = sensorValues.map((v, i) => v * wts[i % 2]);
  const h = 32, gap = 4, y0 = 26, scale = 8, bx = 52, by = r => 180 + r * 30;
  return <figure className="np-fig" data-np-figure="weighted">
    <Drawing W={360} H={268} label="Top: X times w multiplies each reading by its sensor's weight, 0.25 for A and 0.75 for B. The weights are stored once and reused at every time. The contributions are 4.5 and 15 at time 0, 6 and 19.5 at time 1, 7.5 and 24 at time 2: still shape (3, 2). Bottom: X @ w adds each row's two contributions, drawn as two bar segments end to end: 19.5, 25.5 and 31.5, shape (3,).">
      <NpDefs ids={ids} />
      <text x="0" y="14" className="np-t-b">X * w: one contribution per cell, (3, 2)</text>
      {sensorValues.map((v, i) => { const p = cellAt(i, 2, 0, y0, 44, h, gap); return <Cell key={i} {...p} w={44} h={h} tone={sensorOf(i)} value={v} />; })}
      <text x="106" y={y0 + 58} textAnchor="middle" className="np-t-v">×</text>
      {sensorValues.map((_, i) => { const p = cellAt(i, 2, 120, y0, 52, h, gap); return <Cell key={i} {...p} w={52} h={h} tone={sensorOf(i)} ghost={i > 1} value={wts[i % 2]} />; })}
      <text x="240" y={y0 + 58} textAnchor="middle" className="np-t-v">=</text>
      {contrib.map((v, i) => { const p = cellAt(i, 2, 254, y0, 50, h, gap); return <Cell key={i} {...p} w={50} h={h} tone={sensorOf(i)} value={v} />; })}
      <text x="0" y="150" className="np-t-s">dashed: w reused at each time</text>
      <text x="0" y="170" className="np-t-b">X @ w: add each row, (3,)</text>
      {[0, 1, 2].map(r => { const a = contrib[2 * r], b = contrib[2 * r + 1]; return <g key={r}>
        <text x={bx - 8} y={by(r) + 16} textAnchor="end" className="np-t-s">time {r}</text>
        <rect x={bx} y={by(r)} width={a * scale} height="22" className="np-fill np-fill--a" />
        <text x={bx + (a * scale) / 2} y={by(r) + 16} textAnchor="middle" className="np-t-s np-t-on">{a}</text>
        <rect x={bx + a * scale} y={by(r)} width={b * scale} height="22" className="np-fill np-fill--b" />
        <text x={bx + a * scale + (b * scale) / 2} y={by(r) + 16} textAnchor="middle" className="np-t-s np-t-on">{b}</text>
        <text x={bx + (a + b) * scale + 6} y={by(r) + 16} className="np-t-b">{a + b}</text>
      </g>; })}
    </Drawing>
  </figure>;
}

// Section 5, deeper: a third axis. runs[1] = X + 2.
export function NumpyRunsFigure() {
  const ids = useNpIds();
  const runs = [sensorValues, sensorValues.map(v => v + 2)];
  const means = runs.map(run => [0, 1].map(c => (run[c] + run[c + 2] + run[c + 4]) / 3));
  const h = 30, gap = 4, y0 = 48;
  return <figure className="np-fig" data-np-figure="runs">
    <Drawing W={360} H={198} label="runs has shape (2, 3, 2): two runs, each a table of three times by two sensors. Run 0 is X; run 1 is X plus 2. mean over axis 1 averages down each run's time axis and leaves shape (2, 2): run 0 gives 24 and 26, run 1 gives 26 and 28.">
      <NpDefs ids={ids} />
      <text x="0" y="14" className="np-t-b">runs (2, 3, 2): run, time, sensor</text>
      <text x="0" y="40" className="np-t-s">time</text>
      {[0, 1].map(k => <text key={k} x={24 + k * 110 + 44} y="40" textAnchor="middle" className="np-t-b">run {k}</text>)}
      {[0, 1, 2].map(r => <text key={r} x="14" y={y0 + r * (h + gap) + 21} textAnchor="end" className="np-t-s">{r}</text>)}
      {runs.map((run, k) => run.map((v, i) => { const p = cellAt(i, 2, 24 + k * 110, y0, 42, h, gap); return <Cell key={`${k}-${i}`} {...p} w={42} h={h} tone={sensorOf(i)} value={v} />; }))}
      {[0, 1].map(k => <Arrow key={k} ids={ids} d={`M${24 + k * 110 + 96},${y0 + 4} L${24 + k * 110 + 96},${y0 + 3 * h + 2 * gap - 4}`} />)}
      <Arrow ids={ids} d="M240,97 L264,97" />
      <text x="272" y="40" className="np-t-b">(2, 2)</text>
      {means.flat().map((v, i) => { const p = cellAt(i, 2, 272, 64, 40, h, gap); return <Cell key={i} {...p} w={40} h={h} tone={sensorOf(i)} value={v} />; })}
      <text x="356" y="150" textAnchor="end" className="np-t-s">rows = runs</text>
      <text x="0" y="176" className="np-t-m np-t-s">runs.mean(axis=1)</text>
      <text x="0" y="192" className="np-t-s">averages down each run&apos;s time axis</text>
    </Drawing>
  </figure>;
}

export { coordText };

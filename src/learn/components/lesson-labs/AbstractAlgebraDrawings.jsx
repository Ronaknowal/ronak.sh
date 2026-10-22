import { useEffect, useRef, useState } from "react";
import { squareVertices, squareElementNames, moveSquareData, vertexImage } from "../../data/abstract-algebra-models.js";
const names = squareElementNames;
// Display numbers exactly enough for these small finite examples; a missing value reads as an em dash.
const num = (value) => {
  if (value === null || value === undefined || typeof value === "number" && !Number.isFinite(value)) return "—";
  if (typeof value !== "number") return String(value);
  const text = Number(value.toFixed(6)).toString();
  return text === "-0" ? "0" : text.replace("-", "−");
};
const colour = (index) => ["blue", "gold", "rose", "white"][(index % 4 + 4) % 4];
const letters = ["A", "B", "C", "D"];
// Identity hue of an attached object: letters keep their own hue; colour indices use their colour.
const identityTone = (value, painted) => painted && Number.isInteger(value) ? colour(value) : letters.includes(value) ? colour(letters.indexOf(value)) : "white";
const vector = (values) => `(${values.map(num).join(", ")})`;
const charWidth = 8.4, smallCharWidth = 7.3;
const widest = (texts) => Math.max(1, ...texts.map((text) => String(text).length));
// SVG text subscript that keeps the following text on the baseline.
function Sub({ children }) {
  return <><tspan dy="0.3em" fontSize="0.75em">{children}</tspan><tspan dy="-0.3em">{"​"}</tspan></>;
}
// The viewBox is measured in 16-px units of the root font, so labels grow with the reader's text size.
function Canvas({ label, height = 230, maxWidth = 520, children }) {
  const host = useRef(null);
  const [width, setWidth] = useState(maxWidth);
  useEffect(() => {
    const node = host.current;
    const measure = () => setWidth(Math.max(Math.min(120, maxWidth), Math.min(maxWidth, node.clientWidth * 16 / parseFloat(getComputedStyle(document.documentElement).fontSize))));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [maxWidth]);
  return <div className="aa-canvas" ref={host} style={{ width: `${maxWidth / 16}rem`, maxWidth: "100%" }}><svg
    role="img"
    aria-label={label}
    className="aa-svg"
    viewBox={`0 0 ${width} ${height}`}
    preserveAspectRatio="xMinYMid meet"
    style={{ width: "100%", height: `${height / 16}rem` }}
  >
    {children({ width, height })}
  </svg></div>;
}
function Text({ x, y, children, anchor = "middle", tone = "", ...props }) {
  return <text className={`aa-text ${tone}`} x={x} y={y} textAnchor={anchor} {...props}>{children}</text>;
}
function Arrow({ x1, y1, x2, y2, tone = "gold", label, bend = 0, control, dashed = false }) {
  const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
  const cx = control?.[0] ?? (x1 + x2) / 2 - dy / length * bend, cy = control?.[1] ?? (y1 + y2) / 2 + dx / length * bend;
  const angle = Math.atan2(y2 - cy, x2 - cx), size = 7;
  const head = [-0.45, 0.45].map((offset) => [x2 - size * Math.cos(angle + offset), y2 - size * Math.sin(angle + offset)]);
  return <g className={`aa-stroke ${tone} ${dashed ? "dashed" : ""}`}><path d={`M${x1},${y1}Q${cx},${cy} ${x2},${y2}`} fill="none"><title>{label || "Directed transformation"}</title></path>
    <path className="aa-head" d={`M${head[0]}L${x2},${y2}L${head[1]}`} fill="none" /></g>;
}
function Panel({ title, children }) {
  return <section className="aa-panel">{title && <p className="aa-panel-title">{title}</p>}{children}</section>;
}
function Compare({ children, stack = false }) {
  return <div className={`aa-compare ${stack ? "stack" : ""}`}>{children}</div>;
}
// A figure carries its accessible name; the visible lead sentence and walk-through live in the prose.
function Figure({ job, title, caption, children }) {
  return <figure className="aa-figure" data-algebra-mechanism={job} aria-label={title}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
function SrTable({ label, headers, rows }) {
  return <div className="sr-only"><table><caption>{label}</caption><thead><tr>{headers.map((header, i) => <th key={i} scope="col">{header}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j}>{num(value)}</td>)}</tr>)}</tbody></table></div>;
}
function Table({ label, headers, rows, rowClass, cellClass, hidden = false }) {
  const host = useRef(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node) return void 0;
    const measure = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    for (const child of node.children) observer.observe(child);
    return () => observer.disconnect();
  }, [rows]);
  if (hidden) return <SrTable label={label} headers={headers} rows={rows} />;
  return <div className={`aa-table ${headers.length >= 3 ? "cards" : ""}`}><div ref={host} className="aa-table-scroll" role="region" tabIndex={0} aria-label={`${label}; table`}>
    <table><caption>{label}</caption><thead><tr>{headers.map((header, i) => <th key={i} scope="col">{header}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr className={rowClass?.(row, i)} key={i}>{row.map((value, j) => <td className={cellClass?.(value, i, j)} key={j} data-label={typeof headers[j] === "string" ? headers[j] : ""}>{num(value)}</td>)}</tr>)}</tbody></table>
  </div>{overflow && <p className="aa-scroll-hint">Scroll this table sideways to see every column.</p>}</div>;
}
// One address circle. The number inside is the fixed position; fill shows what sits there.
function AddressNode({ x, y, address, tone = "white", hollow = false, selected = false, r = 10 }) {
  return <g><circle cx={x} cy={y} r={r} className={`aa-node ${tone} ${hollow ? "hollow" : ""}`} />{selected && <circle cx={x} cy={y} r={r + 4} className="aa-select-ring" />}{address !== undefined && <Text x={x} y={y + 5} tone={hollow ? "" : "on-node"}>{address}</Text>}</g>;
}
function Square({ values = letters, label = "Four addressed square positions", selected = -1, map, coordinate = false, painted = false }) {
  const displayed = map === void 0 ? values : moveSquareData(map, values);
  const texts = displayed.map(num), R = 38, labelWidth = widest(texts) * charWidth;
  const maxWidth = Math.ceil(2 * (R + 22 + labelWidth)), height = 2 * R + 68;
  const description = `${label}. ${texts.map((text, i) => `Position ${i} holds ${text}`).join("; ")}.`;
  return <div className="aa-square"><Canvas label={description} height={height} maxWidth={maxWidth}>{({ width }) => {
    const cx = width / 2, cy = height / 2, at = (i) => [cx + squareVertices[i][0] * R, cy - squareVertices[i][1] * R];
    return <><polygon className="aa-outline" points={[0, 1, 2, 3].map((i) => at(i).join(",")).join(" ")} />
      <line className="aa-axis" x1={at(0)[0]} y1={cy} x2={at(2)[0]} y2={cy} /><line className="aa-axis" x1={cx} y1={at(1)[1]} x2={cx} y2={at(3)[1]} />
      {coordinate && <><Text x={cx + R * 0.42} y={cy + 15} tone="muted small">x</Text><Text x={cx + 5} y={cy - R * 0.3} anchor="start" tone="muted small">y</Text></>}
      {[0, 1, 2, 3].map((i) => {
      const [x, y] = at(i), [dx, dy] = squareVertices[i], tone = identityTone(displayed[i], painted), hollow = painted && displayed[i] === 0;
      const lx = cx + dx * (R + 19), ly = dy > 0 ? cy - R - 20 : dy < 0 ? cy + R + 30 : cy + 5;
      return <g key={i}><AddressNode x={x} y={y} address={i} tone={tone} hollow={hollow} selected={selected === i} /><Text x={lx} y={ly} anchor={dx > 0 ? "start" : dx < 0 ? "end" : "middle"} tone={tone === "white" ? "" : tone}>{texts[i]}</Text></g>;
    })}
    </>;
  }}</Canvas></div>;
}
// Small squares for orbit lists: hollow = colour 0, filled amber = 1, rose with a dot = 2.
function MiniStates({ states, label, captions, highlight }) {
  const cell = captions ? 66 : 54, rowHeight = captions ? 72 : 54;
  return <div className="aa-ministates" role="group" aria-label={label}>{states.map((state, n) => <Canvas key={n} label={`${captions ? `${captions[n]}: ` : ""}${vector(state)}${highlight?.(n) ? ", marked" : ""}`} height={rowHeight} maxWidth={cell}>{() => {
    const ox = cell / 2, oy = 27, R = 16, at = (i) => [ox + squareVertices[i][0] * R, oy - squareVertices[i][1] * R];
    return <>{highlight?.(n) && <rect x={ox - 25} y={oy - 25} width={50} height={50} className="aa-select-box" />}<polygon className="aa-outline" points={[0, 1, 2, 3].map((i) => at(i).join(",")).join(" ")} />
      {state.map((value, i) => <g key={i}><circle cx={at(i)[0]} cy={at(i)[1]} r={6} className={`aa-node ${colour(value)} ${value === 0 ? "hollow" : ""}`} />{value === 2 && <circle cx={at(i)[0]} cy={at(i)[1]} r={2} className="aa-dot" />}</g>)}
      {captions && <Text x={ox} y={oy + 40} tone={`small ${highlight?.(n) ? "gold" : ""}`}>{captions[n]}</Text>}</>;
  }}</Canvas>)}</div>;
}
function PermutationWires({ g = 1, values = letters, label, painted = false, neutral = false }) {
  const moved = moveSquareData(g, values), left = values.map(num), right = moved.map(num);
  const lw = widest(left) * charWidth, rw = widest(right) * charWidth, height = 4 * 34 + 30;
  const description = `${label || `${names[g]} on all four positions`}. ${values.map((value, i) => `Position ${i} value ${num(value)} goes to position ${vertexImage(g, i)}`).join("; ")}.`;
  return <Canvas label={description} height={height} maxWidth={Math.round(lw + rw + 200)}>{({ width }) => {
    const x0 = lw + 24, x1 = width - rw - 24, y = (i) => 36 + i * 34;
    return <><Text x={x0} y={14} tone="muted small">from</Text><Text x={x1} y={14} tone="muted small">to</Text>
      {[0, 1, 2, 3].map((i) => <Arrow key={i} x1={x0 + 12} y1={y(i)} x2={x1 - 12} y2={y(vertexImage(g, i))} tone={neutral ? "white" : identityTone(values[i], painted) === "white" ? "gold" : identityTone(values[i], painted)} label={`Position ${i} to position ${vertexImage(g, i)}`} />)}
      {[0, 1, 2, 3].map((i) => <g key={i}><AddressNode x={x0} y={y(i)} address={i} /><AddressNode x={x1} y={y(i)} address={i} />
        <Text x={x0 - 16} y={y(i) + 5} anchor="end" tone={identityTone(values[i], painted) === "white" ? "" : identityTone(values[i], painted)}>{left[i]}</Text>
        <Text x={x1 + 16} y={y(i) + 5} anchor="start" tone={identityTone(moved[i], painted) === "white" ? "" : identityTone(moved[i], painted)}>{right[i]}</Text></g>)}</>;
  }}</Canvas>;
}
// A matrix drawn as a cell grid: rows are destinations, columns sources unless stated.
function MatrixGrid({ values, label, title, rowNames, colNames, outline, fill, heat, showValues = true, cell, format = num, note, blockSize }) {
  const rows = values.length, cols = values[0].length, texts = values.map((row) => row.map(format));
  const rowLabels = rowNames ?? values.map((_, i) => i), colLabels = colNames ?? values[0].map((_, j) => j);
  const cw = cell ?? (showValues ? Math.max(24, widest(texts.flat()) * smallCharWidth + 10) : 16), ch = showValues ? 24 : cw;
  const head = rowLabels === false ? 2 : widest(rowLabels.map(String)) * smallCharWidth + 10, top = colLabels === false ? 2 : 18;
  const flat = values.flat().filter((v) => typeof v === "number"), lo = heat ? heat[0] ?? Math.min(...flat) : 0, hi = heat ? heat[1] ?? Math.max(...flat) : 1;
  const maxWidth = Math.ceil(head + cols * cw + 4), height = Math.ceil(top + rows * ch + 4);
  return <div className="aa-grid">{title && <p className="aa-grid-title">{title}</p>}<Canvas label={`${label}. ${texts.map((row, i) => `Row ${rowLabels === false ? i : rowLabels[i]}: ${row.join(", ")}`).join("; ")}.`} height={height} maxWidth={maxWidth}>{({ width }) => {
    const w = Math.min(cw, (width - head - 4) / cols), size = w < cw - 1 ? "tiny" : "small", headSize = w < 26 ? "tiny" : "small";
    return <>{colLabels !== false && colLabels.map((name, j) => <Text key={j} x={head + (j + 0.5) * w} y={13} tone={`muted ${headSize}`}>{name}</Text>)}
      {rowLabels !== false && rowLabels.map((name, i) => <Text key={i} x={head - 6} y={top + (i + 0.5) * ch + 4} anchor="end" tone="muted small">{name}</Text>)}
      {values.map((row, i) => row.map((value, j) => {
      const x = head + j * w, yy = top + i * ch, tone = fill?.(i, j, value), level = heat && typeof value === "number" ? (hi === lo ? 0.5 : (value - lo) / (hi - lo)) : 0, border = outline?.(i, j, value);
      return <g key={`${i}-${j}`}><rect x={x} y={yy} width={w} height={ch} className={`aa-cell ${tone || ""}`} />
        {heat && <rect x={x} y={yy} width={w} height={ch} className="aa-heat" style={{ fillOpacity: 0.12 + 0.78 * level }} />}
        {border && <rect x={x + 2} y={yy + 2} width={w - 4} height={ch - 4} className={`aa-cell-outline ${border}`} />}
        {showValues && <Text x={x + w / 2} y={yy + ch / 2 + 4} tone={`${size} ${tone || heat && level > 0.55 ? "on-node" : ""}`}>{texts[i][j]}</Text>}</g>;
    }))}{blockSize && Array.from({ length: Math.floor(cols / blockSize) - 1 }, (_, k) => <line key={`v${k}`} x1={head + (k + 1) * blockSize * w} x2={head + (k + 1) * blockSize * w} y1={top} y2={top + rows * ch} className="aa-block-line" />)}
      {blockSize && Array.from({ length: Math.floor(rows / blockSize) - 1 }, (_, k) => <line key={`h${k}`} y1={top + (k + 1) * blockSize * ch} y2={top + (k + 1) * blockSize * ch} x1={head} x2={head + cols * w} className="aa-block-line" />)}</>;
  }}</Canvas>{note && <p className="aa-grid-note">{note}</p>}</div>;
}
function Matrix({ label, values, rowNames, columnNames, classFor, title }) {
  return <MatrixGrid label={label} title={title ?? label} values={values} rowNames={rowNames} colNames={columnNames} outline={classFor ? (i, j, v) => classFor(i, j, v) : void 0} />;
}
// A column vector of four readings; rose outlines mark entries that differ from a comparison.
function VectorColumn({ values, title, tone = "", differs, indices = false, dashed = false }) {
  const texts = values.map(num), cw = Math.max(30, widest(texts) * smallCharWidth + 12), head = indices ? 16 : 2;
  return <div className="aa-vector">{title && <p className="aa-vector-title">{title}</p>}<Canvas label={`${typeof title === "string" ? title : "Vector"}: ${vector(values)}`} height={4 * 24 + 4} maxWidth={Math.ceil(head + cw + 4)}>{() => <>
    {values.map((value, i) => <g key={i}>{indices && <Text x={head - 5} y={i * 24 + 18} anchor="end" tone="muted small">{i}</Text>}<rect x={head} y={2 + i * 24} width={cw} height={24} className={`aa-cell ${tone ? `edge-${tone}` : ""} ${dashed ? "dashed" : ""}`} />
      {differs?.[i] && <rect x={head + 2} y={4 + i * 24} width={cw - 4} height={20} className="aa-cell-outline rose" />}<Text x={head + cw / 2} y={i * 24 + 18} tone="small">{texts[i]}</Text></g>)}</>}</Canvas></div>;
}
// The canonical commuting square: transform then map (right side) versus map then transform (bottom).
function CommutingRoutes({ x, top, left, viaTop, viaLeft, labels, label = "Two routes through the commuting square" }) {
  const equal = viaTop.every((value, i) => Math.abs(value - viaLeft[i]) < 1e-9), differs = viaTop.map((value, i) => Math.abs(value - viaLeft[i]) > 1e-9);
  const end = equal ? [<VectorColumn key="e" values={viaTop} title="both routes" tone="gold" />] : [<VectorColumn key="a" values={viaTop} title={labels.viaTop} tone="gold" differs={differs} />, <VectorColumn key="b" values={viaLeft} title={labels.viaLeft} tone="blue" dashed differs={differs} />];
  return <div className="aa-cd-host" role="group" aria-label={`${label}. Route through the top corner ends at ${vector(viaTop)}; route through the bottom corner ends at ${vector(viaLeft)}; ${equal ? "they agree" : "they differ"}.`}>
    <div className="aa-cd">
      <div className="aa-cd-corner"><VectorColumn values={x} title={labels.x} indices /></div><p className="aa-cd-arrow">{labels.top} →</p><div className="aa-cd-corner"><VectorColumn values={top} title={labels.topValue} /></div>
      <p className="aa-cd-arrow down">↓ {labels.left}</p><span /><p className="aa-cd-arrow down">↓ {labels.right}</p>
      <div className="aa-cd-corner"><VectorColumn values={left} title={labels.leftValue} /></div><p className="aa-cd-arrow">{labels.bottom} →</p>
      <div className="aa-cd-corner aa-cd-end">{end}</div>
    </div>
    <div className="aa-cd-chains">
      <div className="aa-cd-chain"><p className="aa-cd-chain-title">through the top corner</p><VectorColumn values={x} title={labels.x} indices /><p className="aa-cd-arrow">↓ {labels.top}</p><VectorColumn values={top} title={labels.topValue} /><p className="aa-cd-arrow">↓ {labels.right}</p>{end[0]}</div>
      <div className="aa-cd-chain"><p className="aa-cd-chain-title">through the bottom corner</p><VectorColumn values={x} title={labels.x} indices /><p className="aa-cd-arrow">↓ {labels.left}</p><VectorColumn values={left} title={labels.leftValue} /><p className="aa-cd-arrow">↓ {labels.bottom}</p>{equal ? <VectorColumn values={viaTop} title="both routes" tone="gold" /> : end[1]}</div>
    </div>
  </div>;
}
function Blocks({ blocks, label = "Complete coset blocks", selected, names: labels = names, titles }) {
  return <div className="aa-blocks" role="group" aria-label={label}>{blocks.map((block, i) => <section key={i} className={`aa-block ${selected === i ? "selected" : ""}`}>
    {titles && <p className="aa-block-title">{titles[i]}</p>}<Canvas label={`${label}; block ${i + 1}: ${block.map((g) => labels[g]).join(", ")}${selected === i ? "; selected" : ""}`} maxWidth={150} height={Math.ceil(block.length / 2) * 40 + 24}>{({ width, height }) => <>
      <ellipse cx={width / 2} cy={height / 2} rx={width / 2 - 6} ry={height / 2 - 4} className={`aa-stroke ${colour(i)}`} />
      {selected === i && <ellipse cx={width / 2} cy={height / 2} rx={width / 2 - 2} ry={height / 2 - 1} className="aa-select-ring" />}
      {block.map((g, j) => {
      const x = block.length === 1 ? width / 2 : j % 2 === 0 ? width * 0.33 : width * 0.67, y = 32 + Math.floor(j / 2) * 40;
      return <g key={g}><circle cx={x} cy={y} r={15} className={`aa-node ${colour(i)}`} /><Text x={x} y={y + 5} tone="on-node">{labels[g]}</Text></g>;
    })}
    </>}</Canvas>
  </section>)}</div>;
}
function States({ states, title = "Complete orbit" }) {
  return <MiniStates states={states} label={title} />;
}
function Products({ weights, values, label = "Addressed multiply-add contributions", unit = "V" }) {
  const products = weights.map((weight, i) => weight * values[i]), sum = products.reduce((a, b) => a + b, 0), rowHeight = 46;
  const terms = products.map((product, i) => `${num(weights[i])}×${num(values[i])}=${num(product)}`), termWidth = widest(terms) * smallCharWidth;
  const total = `= ${num(sum)}${unit ? ` ${unit}` : ""}`;
  return <Canvas label={`${label}. ${terms.join("; ")}; total ${total.slice(2)}.`} height={weights.length * rowHeight + 56} maxWidth={Math.round(Math.max(260, termWidth + 150))}>{({ width }) => {
    const left = 14, productX = Math.max(width / 2, termWidth / 2 + 50), right = width - 16, y = (i) => 18 + i * rowHeight, sumY = weights.length * rowHeight + 28;
    return <>{products.map((product, i) => <g key={i}><AddressNode x={left} y={y(i)} address={i} r={9} />
      <Arrow x1={left + 11} y1={y(i)} x2={productX - 11} y2={y(i)} tone={identityTone(i, true)} label={`Source ${i} contributes ${num(product)}`} />
      <circle cx={productX} cy={y(i)} r={8} className="aa-node gold" /><Text x={productX} y={y(i) + 25} tone="small">{terms[i]}</Text>
      <line x1={productX + 8} x2={right} y1={y(i)} y2={y(i)} className="aa-stroke gold" />
      <line x1={right} x2={right} y1={y(i)} y2={sumY} className="aa-stroke rose" /></g>)}
      <Arrow x1={right} y1={sumY} x2={productX + 13} y2={sumY} tone="rose" label={`Sum ${total}`} /><circle cx={productX} cy={sumY} r={12} className="aa-node rose" /><Text x={productX} y={sumY + 5} tone="on-node">Σ</Text>
      <Text x={productX - 18} y={sumY + 5} anchor="end" tone="gold">{total}</Text></>;
  }}</Canvas>;
}
function MapRows({ inputs, outputs, label, inputName = "Input", outputName = "Output" }) {
  const unique = [...new Set(outputs)];
  return <><Canvas label={`${label}. ${inputs.map((input, i) => `${num(input)} goes to ${num(outputs[i])}`).join("; ")}.`} height={Math.max(inputs.length, unique.length) * 40 + 24} maxWidth={300}>{({ width }) => {
    const left = 24, right = width - 24, y = (i) => 22 + i * 40;
    return <>{inputs.map((input, i) => <g key={i}><Arrow x1={left + 18} y1={y(i)} x2={right - 18} y2={y(unique.indexOf(outputs[i]))} tone={colour(i)} label={`${num(input)} → ${num(outputs[i])}`} /><circle cx={left} cy={y(i)} r={17} className={`aa-node ${colour(i)}`} /><Text x={left} y={y(i) + 5} tone="on-node">{num(input)}</Text></g>)}
      {unique.map((value, i) => <g key={i}><circle cx={right} cy={y(i)} r={17} className="aa-node white" /><Text x={right} y={y(i) + 5} tone="on-node">{num(value)}</Text></g>)}</>;
  }}</Canvas><SrTable label={label} headers={[inputName, outputName]} rows={inputs.map((value, i) => [value, outputs[i]])} /></>;
}
function Route({ states, moves, label, tracked = -1, stage = -1, painted = false }) {
  return <div className="aa-route" role="group" aria-label={label}>{states.map((state, i) => <div className={`aa-route-stage ${stage === i ? "active" : ""}`} key={i}>
    <p className="aa-route-operation">{i === 0 ? "start" : <>→ {moves[i - 1]}</>}</p>
    <Square values={state} painted={painted} selected={Array.isArray(tracked) ? tracked[i] : tracked < 0 ? -1 : state.indexOf(states[0][tracked])} label={`${label}; stage ${i}`} />
  </div>)}</div>;
}
function SegmentGeometry({ from, to, label, tone = "gold" }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return <><Canvas label={`${label}; length ${num(length)}`} height={170} maxWidth={200}>{({ width }) => {
    const radius = Math.min(60, width * 0.3), cx = width / 2, cy = 85, at = (p) => [cx + p[0] * radius, cy - p[1] * radius];
    const a = at(from), b = at(to);
    return <><polygon className="aa-outline" points={squareVertices.map((p) => at(p).join(",")).join(" ")} />
      <line className={`aa-stroke ${tone} thick`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <circle cx={a[0]} cy={a[1]} r={5} className="aa-node white" /><circle cx={b[0]} cy={b[1]} r={5} className="aa-node white" /></>;
  }}</Canvas><p className="aa-small">{vector(from)} to {vector(to)}: length <strong>{length === 2 ? "2" : "√2"}</strong></p></>;
}
function MoveGraph({ labels, edges, label }) {
  const rows = Math.ceil(labels.length / 2), height = rows * 64 + 50;
  return <><Canvas label={`${label}. ${edges.map((edge) => `${edge.move}: ${labels[edge.from]} to ${labels[edge.to]}`).join("; ")}.`} height={height} maxWidth={260}>{({ width }) => {
    const point = (i) => [i < rows ? 32 : width - 32, 44 + (i < rows ? i : rows - 1 - i % rows) * 64];
    return <>{edges.map((edge, index) => {
      const a = point(edge.from), b = point(edge.to), siblings = edges.filter((e) => Math.min(e.from, e.to) === Math.min(edge.from, edge.to) && Math.max(e.from, e.to) === Math.max(edge.from, edge.to));
      const lane = siblings.indexOf(edge) - (siblings.length - 1) / 2;
      if (edge.from === edge.to) {
        const end = [a[0] + 12, a[1] - 16], control = [a[0] + 30, a[1] - 44];
        const angle = Math.atan2(end[1] - control[1], end[0] - control[0]);
        const heads = [-0.45, 0.45].map((offset) => [end[0] - 7 * Math.cos(angle + offset), end[1] - 7 * Math.sin(angle + offset)]);
        return <g key={index} className={`aa-stroke ${edge.tone || "gold"}`}><path d={`M${a[0] - 12},${a[1] - 16}C${a[0] - 30},${a[1] - 44} ${control} ${end}`} fill="none"><title>{`${edge.move}: ${labels[edge.from]} → itself`}</title></path><path d={`M${heads[0]}L${end}L${heads[1]}`} fill="none" /></g>;
      }
      const low = point(Math.min(edge.from, edge.to)), high = point(Math.max(edge.from, edge.to)), dx = high[0] - low[0], dy = high[1] - low[1], length = Math.hypot(dx, dy);
      const control = [(a[0] + b[0]) / 2 - dy / length * lane * 28, (a[1] + b[1]) / 2 + dx / length * lane * 28];
      if (a[0] === b[0] && Math.abs(a[1] - b[1]) > 64) control[0] = a[0] === 32 ? 8 : width - 8;
      const startAngle = Math.atan2(control[1] - a[1], control[0] - a[0]), endAngle = Math.atan2(b[1] - control[1], b[0] - control[0]);
      return <Arrow key={index} x1={a[0] + 18 * Math.cos(startAngle)} y1={a[1] + 18 * Math.sin(startAngle)} x2={b[0] - 18 * Math.cos(endAngle)} y2={b[1] - 18 * Math.sin(endAngle)} control={control} tone={edge.tone || "gold"} label={`${edge.move}: ${labels[edge.from]} → ${labels[edge.to]}`} />;
    })}{labels.map((name, i) => {
      const [x, y] = point(i);
      return <g key={i}><circle cx={x} cy={y} r={17} className={`aa-node ${i < rows ? "blue" : "rose"}`} /><Text x={x} y={y + 5} tone="on-node">{name}</Text></g>;
    })}</>;
  }}</Canvas></>;
}
export {
  AddressNode,
  Arrow,
  Blocks,
  Canvas,
  CommutingRoutes,
  Compare,
  Figure,
  MapRows,
  Matrix,
  MatrixGrid,
  MiniStates,
  MoveGraph,
  Panel,
  PermutationWires,
  Products,
  Route,
  SegmentGeometry,
  Square,
  SrTable,
  States,
  Sub,
  Table,
  Text,
  VectorColumn,
  colour,
  identityTone,
  letters,
  names,
  num,
  vector
};

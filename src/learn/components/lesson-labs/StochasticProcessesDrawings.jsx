import { Children, useEffect, useId, useRef, useState } from "react";
import "./stochastic-processes-flow.css";
function fmt(value, digits = 5) {
  if (value === null || value === void 0) return "—";
  if (typeof value !== "number") return String(value);
  if (Number.isNaN(value)) return "—";
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "−∞";
  if (value !== 0 && Math.abs(value) < 10 ** -digits) return value.toExponential(3);
  return String(Number(value.toFixed(digits)));
}
function Figure({ title, caption, children, ...props }) {
  return <figure className="sp-figure" aria-label={title} {...props}>
    {children}<figcaption>{caption}</figcaption>
  </figure>;
}
function Compare({ children }) {
  return <div className="sp-compare">{Children.toArray(children).map((child, index) => <div className="sp-panel" key={index}>{child}</div>)}</div>;
}
function ScrollRegion({ title, kind = "diagram", className = "sp-local-scroll", children }) {
  const ref = useRef(null);
  const hintId = useId();
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setOverflows(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [children]);
  return <div className="sp-reading-region">
    {overflows && <p id={hintId} className="sp-scroll-hint">Scroll left or right to read the complete {kind}. Focus the region and use the Left/Right Arrow keys.</p>}
    <div ref={ref} className={className} tabIndex={overflows ? 0 : -1} role="region" aria-label={title} aria-describedby={overflows ? hintId : void 0}>{children}</div>
  </div>;
}
function Canvas({ title, height = 260, width = 360, children }) {
  const id = useId();
  return <ScrollRegion title={title}><svg className="sp-svg" style={{ width: "100%", maxWidth: `${width * 1.25 / 16}rem` }} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={id}>
    <title id={id}>{title}</title>
    <defs><marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 Z" fill="currentColor" /></marker></defs>
    <g style={{ "--sp-arrow": `url(#${id}-arrow)` }}>{children}</g>
  </svg></ScrollRegion>;
}
function Label({ x, y, children, anchor = "middle", className = "" }) {
  return <text x={x} y={y} textAnchor={anchor} className={`sp-label ${className}`}>{children}</text>;
}
function Arrow({ from, to, bend = 0, className = "", label, labelAt, labelAnchor, weight }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  if (length === 0) return null;
  const middle = [(from[0] + to[0]) / 2 - bend * dy / length, (from[1] + to[1]) / 2 + bend * dx / length];
  return <g className={className}>
    <path d={`M${from} Q${middle} ${to}`} className="sp-arrow" style={weight === void 0 ? void 0 : { strokeWidth: 1 + 8 * weight }} />
    {label !== void 0 && <Label x={labelAt?.[0] ?? middle[0]} y={labelAt?.[1] ?? middle[1] - 12} anchor={labelAnchor}>{label}</Label>}
  </g>;
}
function Dot({ at, label, below, belowDy = 38, className = "", onSelect }) {
  const mark = <><circle cx={at[0]} cy={at[1]} r="15" className={`sp-dot ${className}`} /><Label x={at[0]} y={at[1] + 5}>{label}</Label>{below && <Label x={at[0]} y={at[1] + belowDy}>{below}</Label>}</>;
  return onSelect ? <g role="button" tabIndex="0" aria-label={`Select ${label}`} onClick={onSelect} onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  }}>{mark}</g> : <g>{mark}</g>;
}
function Table({ title, headers, rows, stack = true }) {
  return <ScrollRegion title={title} kind="table" className={stack ? "sp-table sp-stackable" : "sp-table"}>
    <table><caption>{title}</caption><thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => j === 0 ? <th key={j} scope="row">{value}</th> : <td key={j} data-label={headers[j]}>{typeof value === "number" ? fmt(value) : value ?? "—"}</td>)}</tr>)}</tbody>
    </table>
  </ScrollRegion>;
}
function Matrix({ title, values, rowNames, columnNames, corner = "Now / next" }) {
  return <div className="sp-matrix"><Table stack={false} title={title} headers={[corner, ...columnNames]} rows={values.map((row, i) => [rowNames[i], ...row])} /></div>;
}
function Plot({ title, xDomain = [0, 1], yDomain = [0, 1], xLabel = "Time", yLabel = "Value", series = [], children, height = 280, xGrid = true, yMidGrid = true }) {
  const id = useId();
  const x = (value) => 66 + (value - xDomain[0]) / (xDomain[1] - xDomain[0]) * 270;
  const y = (value) => 212 - (value - yDomain[0]) / (yDomain[1] - yDomain[0]) * 170;
  function ticks(domain) {
    const span = domain[1] - domain[0];
    const middle = (domain[0] + domain[1]) / 2;
    const zeroFits = domain[0] < 0 && domain[1] > 0 && [domain[0], middle, domain[1]].every((tick) => Math.abs(tick) / span > 0.12);
    return [.../* @__PURE__ */ new Set([domain[0], middle, domain[1], ...zeroFits ? [0] : []])];
  }
  return <div className="sp-plot"><Canvas title={title} height={height}>
    <defs><clipPath id={id}><rect x="60" y="36" width="282" height="182" /></clipPath></defs>
    <Label x="66" y="21" anchor="start">{yLabel}</Label>
    {ticks(yDomain).map((value) => <g key={value}>{(yMidGrid || value === yDomain[0] || value === yDomain[1]) && <line x1="66" x2="336" y1={y(value)} y2={y(value)} className="sp-grid" />}<Label x="56" y={y(value) + 4} anchor="end">{fmt(value, 3)}</Label></g>)}
    {ticks(xDomain).map((value) => <g key={value}>{xGrid && <line x1={x(value)} x2={x(value)} y1="42" y2="212" className="sp-grid" />}<Label x={x(value)} y={value === 0 && xDomain[0] < 0 ? 252 : 236}>{fmt(value, 3)}</Label></g>)}
    <Label x="200" y="270">{xLabel}</Label>
    <g clipPath={`url(#${id})`}>{series.map(({ points, className = "" }, i) => <polyline key={i} points={points.map(([a, b]) => `${x(a)},${y(b)}`).join(" ")} className={`sp-line ${className}`} />)}{children?.({ x, y })}</g>
  </Canvas><p className="sp-sr-only">{xLabel} runs from {fmt(xDomain[0])} to {fmt(xDomain[1])}; {yLabel} runs from {fmt(yDomain[0])} to {fmt(yDomain[1])}.</p></div>;
}
function Histories({ law, selected = "", onSelect }) {
  const height = 72 + law.paths.length * 40;
  return <Canvas title={`${law.kind}: all supported four-time histories and exact probabilities`} height={height}>
    {[0, 1, 2, 3].map((t) => <Label key={t} x={66 + 54 * t} y="24">t = {t}</Label>)}
    <Label x="308" y="24">Mass</Label>
    {law.paths.map(({ values, probability }, i) => {
    const row = 54 + i * 40;
    const key = values.join("");
    return <g key={key} className={selected === key ? "sp-selected" : ""} role={onSelect ? "button" : void 0} tabIndex={onSelect ? 0 : void 0} aria-label={`History ${key}, probability ${probability}`} onClick={() => onSelect?.(key)} onKeyDown={(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSelect?.(key);
      }
    }}>
        {/* Each link stops at the rim of its two bit discs, so no stroke runs under a bit label. */}<path d={values.slice(1).map((bit, t) => { const x0 = 66 + t * 54, y0 = row + 6 - 12 * values[t], x1 = x0 + 54, y1 = row + 6 - 12 * bit, d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d * 9, uy = (y1 - y0) / d * 9; return `M${x0 + ux},${y0 + uy}L${x1 - ux},${y1 - uy}`; }).join("")} fill="none" className={`sp-line ${values[0] === values[1] ? "" : "sp-secondary"}`} />
        {values.map((bit, t) => <g key={t}><circle cx={66 + 54 * t} cy={row + 6 - 12 * bit} r="9" className="sp-bit" /><Label x={66 + 54 * t} y={row + 10 - 12 * bit}>{bit}</Label></g>)}
        <Label x="308" y={row + 5}>{fmt(probability)}</Label>
      </g>;
  })}
    <Label x="180" y={height - 10}>Solid: first two bits agree</Label>
  </Canvas>;
}
function MassFlow({ matrix, source, step = 1, selected = 0, onSelect, details = true }) {
  const destination = matrix[0].map((_, j) => source.reduce((sum, mass, i) => sum + mass * matrix[i][j], 0));
  return <div><Canvas title={`Conditional mass routes into step ${step}`} height={320}>
    <Label x="62" y="22">Step {step - 1}</Label><Label x="292" y="22">Step {step}</Label>
    {matrix.flatMap((row, i) => row.map((p, j) => <g key={`${i}-${j}`} className={selected === i * 2 + j ? "sp-selected" : ""} onClick={() => onSelect?.(i * 2 + j)}>
      <Arrow from={[83, 82 + 145 * i]} to={[271, 82 + 145 * j]} bend={i === j ? i === 0 ? -20 : 20 : i === 0 ? -35 : 35} className={p * source[i] === 0 ? "sp-zero" : ""} weight={p * source[i]} />
    </g>))}
    {[0, 1].map((i) => <g key={i}><Dot at={[62, 82 + 145 * i]} label={i === 0 ? "S" : "R"} below={fmt(source[i])} /><Dot at={[292, 82 + 145 * i]} label={i === 0 ? "S" : "R"} below={fmt(destination[i])} /></g>)}
  </Canvas>{details && <MassFlowDetails matrix={matrix} source={source} />}</div>;
}
function MassFlowDetails({ matrix, source }) {
  return <><p>Each flow width is 1 + 8 × arriving mass in drawing units; dashed faint routes have zero mass. The selected route is amber.</p><Table title="Every route has a source mass and conditional transition" headers={["Route", "Source mass", "Transition", "Arriving mass"]} rows={matrix.flatMap((row, i) => row.map((p, j) => [`${i === 0 ? "S" : "R"} \u2192 ${j === 0 ? "S" : "R"}`, source[i], p, source[i] * p]))} /></>;
}
function StepPath({ values, title, xmax = values.length - 1, yDomain = [0, 1], yLabel = "State", className = "", points }) {
  const coordinates = points ?? values.flatMap((value, i) => i === values.length - 1 ? [[i, value]] : [[i, value], [i + 1, value]]);
  return <Plot title={title} xDomain={[0, xmax]} yDomain={yDomain} xLabel="Step" yLabel={yLabel} series={[{ points: coordinates, className }]}>{({ x, y }) => values.map((value, i) => <circle key={i} cx={x(i)} cy={y(value)} r="3" className="sp-bit" />)}</Plot>;
}
function Bars({ values, title, xLabel = "State", yLabel = "Probability", ymax = Math.max(1, ...values), selected, onSelect }) {
  // Only the frame lines: a middle grid line would run through a bar or its value label at some lab states.
  return <Plot title={title} xDomain={[-0.5, values.length - 0.5]} yDomain={[0, ymax * 1.15]} xLabel={xLabel} yLabel={yLabel} xGrid={false} yMidGrid={false}>{({ x, y }) => values.map((value, i) => <g key={i} className={selected === i ? "sp-selected" : ""} onClick={() => onSelect?.(i)}><rect x={x(i - 0.34)} y={y(value)} width={x(i + 0.34) - x(i - 0.34)} height={y(0) - y(value)} className="sp-area" /><Label x={x(i)} y={y(value) - 8}>{fmt(value, 3)}</Label></g>)}</Plot>;
}
function ReserveGraph({ result, selected = result.start, onSelect }) {
  const perRow = 5;
  const rows = Math.ceil((result.boundary + 1) / perRow);
  const position = (i) => {
    const row = Math.floor(i / perRow);
    const column = i % perRow;
    // Columns leave 66 units right of the last one for the labels beside the row-turning arcs.
    return [30 + 66 * (row % 2 === 0 ? column : perRow - 1 - column), 72 + 150 * row];
  };
  const pair = (i, up) => {
    const [a, b] = up ? [position(i), position(i + 1)] : [position(i + 1), position(i)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    const bend = -24;
    const from = [a[0] + ux * 18, a[1] + uy * 18];
    const to = [b[0] - ux * 18, b[1] - uy * 18];
    const side = [uy, -ux];
    // A sideways (row-turning) pair gets its labels beside the arc, anchored away from it; the arc bulges 12 units.
    const vertical = Math.abs(side[0]) > .5;
    const labelAt = vertical ? [(from[0] + to[0]) / 2 + side[0] * 20, (from[1] + to[1]) / 2 + 5] : [(from[0] + to[0]) / 2 + side[0] * 25, (from[1] + to[1]) / 2 + side[1] * 25 + 4];
    const zero = up ? i === 0 : i + 1 === result.boundary;
    return <Arrow from={from} to={to} bend={bend} className={zero ? "sp-zero" : up ? "" : "sp-secondary"} label={zero ? "0" : fmt(up ? result.upward : 1 - result.upward)} labelAt={labelAt} labelAnchor={vertical ? (side[0] > 0 ? "start" : "end") : undefined} />;
  };
  return <Canvas title="Actual neighbouring reserve states; boundaries absorb" width={360} height={150 * rows}>
    {Array.from({ length: result.boundary }, (_, i) => <g key={i}>{pair(i, true)}{pair(i, false)}</g>)}
    {Array.from({ length: result.boundary + 1 }, (_, i) => <Dot key={i} at={position(i)} label={i} below={i === 0 || i === result.boundary ? "Target" : ""} belowDy={60} className={selected === i ? "sp-selected" : ""} onSelect={onSelect ? () => onSelect(i) : void 0} />)}
  </Canvas>;
}
export {
  Arrow,
  Bars,
  Canvas,
  Compare,
  Dot,
  Figure,
  Histories,
  Label,
  MassFlow,
  MassFlowDetails,
  Matrix,
  Plot,
  ReserveGraph,
  ScrollRegion,
  StepPath,
  Table,
  fmt
};

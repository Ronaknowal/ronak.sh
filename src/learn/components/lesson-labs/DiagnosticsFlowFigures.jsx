import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import { diagnosticsStudy } from '../../data/training-diagnostics-study.js';
import { finiteScalarLoss, scalarTrace, diagnosticJacobian } from '../../data/diagnostics-reading-models.js';
import { NeuralNumber } from './NeuralNumberControl.jsx';
import './neural-lesson-elements.css';
import './diagnostics-reading-flow.css';

/* Drawing primitives for the training-diagnostics lesson.
 * Every drawing is at most 460 units wide and scales to the reading column, so a
 * 17-unit label stays at 12 CSS px or more in a 330 px column and nothing scrolls sideways.
 * Colour roles (Deep Learning visual vocabulary): cyan given inputs, amber learned
 * parameters, violet computed values, orange dashed derivatives. */
export const DIAGNOSTIC_PAINT = { input: '#6fd9eb', parameter: '#e5b55b', computed: '#b49aff', operation: '#e5e5e5', forward: '#898b90', gradient: '#f49a62', state: '#b49aff' };
export const diagnosticFormat = value => value === null || value === undefined || Number.isNaN(value) ? '—' : typeof value !== 'number' ? String(value) :
  (value !== 0 && (Math.abs(value) < 1e-4 || Math.abs(value) >= 1e6) ? value.toExponential(4).replace('e+', 'e') : Number(value.toFixed(6)).toString()).replace(/-/g, '−');
const f = diagnosticFormat;
const Arrow = createContext('diagnostic');
export const DIAGNOSTIC_WIDTH = 460;

export function DiagnosticScene({ width = DIAGNOSTIC_WIDTH, height, title, description, children }) {
  const id = useId().replace(/:/g, '');
  return <div className="diagnostics-flow-scene">
    <Arrow.Provider value={id}><svg className="diagnostics-flow-svg" viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: `${width / 16}rem` }} role="img" aria-labelledby={`${id}-title ${id}-desc`}>
      <title id={`${id}-title`}>{title}</title><desc id={`${id}-desc`}>{description}</desc>
      <defs><marker id={`${id}-forward`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill={DIAGNOSTIC_PAINT.forward}/></marker><marker id={`${id}-gradient`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7" fill={DIAGNOSTIC_PAINT.gradient}/></marker></defs>
      {children}</svg></Arrow.Provider>
  </div>;
}
export function DiagnosticText({ x, y, children, role = 'operation', anchor = 'start' }) { return <text x={x} y={y} fill={DIAGNOSTIC_PAINT[role] || role} textAnchor={anchor}>{children}</text>; }
export function DiagnosticWire({ path, gradient = false, arrow = true }) { const id = useContext(Arrow); return <path d={path} fill="none" stroke={DIAGNOSTIC_PAINT[gradient ? 'gradient' : 'forward']} strokeWidth="1.7" strokeDasharray={gradient ? '5 4' : undefined} markerEnd={arrow ? `url(#${id}-${gradient ? 'gradient' : 'forward'})` : undefined}/>; }
export function DiagnosticCells({ values, x, y, width = 100, height = 40, columns = values.length, label, role = 'computed', selected = null }) {
  return <g>{label && <DiagnosticText x={x} y={y - 12} role={role}>{label}</DiagnosticText>}{values.map((value, i) => <g key={i}><rect x={x + (i % columns) * width} y={y + Math.floor(i / columns) * height} width={width - 4} height={height - 4} fill="#1b1b1d" stroke={selected === i ? '#fff' : DIAGNOSTIC_PAINT[role]} strokeWidth={selected === i ? 2.5 : 1}/><DiagnosticText x={x + (i % columns) * width + (width - 4) / 2} y={y + Math.floor(i / columns) * height + 24} role={role} anchor="middle">{f(value)}</DiagnosticText></g>)}</g>;
}
export function DiagnosticOp({ x, y, symbol, radius = 20 }) { return <g data-diagnostic-operation={symbol}><rect x={x-radius} y={y-radius} width={2*radius} height={2*radius} rx={6} fill="#18181b" stroke={DIAGNOSTIC_PAINT.operation}/><DiagnosticText x={x} y={y + 6} anchor="middle">{symbol}</DiagnosticText></g>; }
// One two-operand operation: left and right operands above, the result below on the left.
export function DiagnosticBinary({ y, a, b, result, symbol, leftLabel, rightLabel, resultLabel, leftRole = 'computed', rightRole = 'input', gradient = false }) {
  return <g><DiagnosticCells values={[a]} x={25} y={y} width={160} label={leftLabel} role={leftRole}/><DiagnosticCells values={[b]} x={275} y={y} width={160} label={rightLabel} role={rightRole}/>
    <DiagnosticWire path={`M103 ${y + 36} V${y + 80} H200`} gradient={gradient}/><DiagnosticWire path={`M353 ${y + 36} V${y + 80} H240`} gradient={gradient}/><DiagnosticOp x={220} y={y + 80} symbol={symbol}/>
    <DiagnosticWire path={`M220 ${y + 100} V${y + 110} H10 V${y + 162} H25`} gradient={gradient}/><DiagnosticCells values={[result]} x={25} y={y + 144} width={160} label={resultLabel} role={gradient ? 'gradient' : 'computed'}/></g>;
}

/* ---------------------------------------------------------------- HTML parts */

/** Names the series and marks of a plot beside a sample of each. */
export function DiagnosticKey({ items }) {
  return <ul className="diagnostics-key">{items.map(item => <li key={item.label}>
    <svg viewBox="0 0 26 14" aria-hidden="true">{item.kind === 'point'
      ? <circle cx="13" cy="7" r="4.5" fill={item.color || '#fff'} stroke="#fff" strokeWidth="1.2"/>
      : <line x1="1" x2="25" y1="7" y2="7" stroke={item.color} strokeWidth="2.6" strokeDasharray={item.dashed ? '5 3' : undefined}/>}</svg>
    <span>{item.label}</span></li>)}</ul>;
}
/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function DiagnosticTable({ caption, headers, rows, limit = 12 }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, open, rows.length]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  });
  return <div ref={ref} className="diagnostics-table">
    {cards ? <><p className="diagnostics-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="diagnostics-caption">{caption}</caption><thead><tr>{headers.map((heading, j) => <th key={j} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="diagnostics-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}
export function DiagnosticSelect({ label, value, onChange, options, disabled = false }) {
  const id = useId();
  return <label className="diagnostics-flow-field diagnostics-flow-field--wide" htmlFor={id}><span>{label}</span><select {...{ id, value, disabled }} onChange={e => onChange(e.target.value)}>{options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>;
}
export function DiagnosticNumber(props) { return <NeuralNumber range={false} {...props}/>; }
export function DiagnosticCheck({ label, checked, onChange, disabled = false }) {
  return <label className="diagnostics-flow-check"><input type="checkbox" checked={checked} disabled={disabled} onChange={e => onChange(e.target.checked)}/><span>{label}</span></label>;
}

/* ---------------------------------------------------------------- plot */

/** A plot that fits the column; series and marks are named in the key just above it. */
export function DiagnosticPlot({ title, description, series, xDomain, yDomain, xLabel, yLabel, log = false, points = [], plotHeight = 210, yTicks, keyed = true }) {
  const clip = useId().replace(/:/g, '');
  const [xmin, xmax] = xDomain, [ymin, ymax] = yDomain, transform = value => log ? Math.log10(value) : value;
  const left = 78, right = 440, top = 40, bottom = top + plotHeight;
  const x = value => left + (value - xmin) / (xmax - xmin) * (right - left);
  const y = value => bottom - (transform(value) - transform(ymin)) / (transform(ymax) - transform(ymin)) * (bottom - top);
  const ticks = yTicks || (log ? [.0005, .01, .1, 1, 4] : [ymin, (ymin + ymax) / 2, ymax]);
  return <>
    {keyed && <DiagnosticKey items={[...series.map(line => ({ label: line.label, color: line.color, dashed: line.dashed })), ...points.map(point => ({ label: point.label, color: point.color, kind: 'point' }))]}/>}
    <DiagnosticScene height={bottom + 72} title={title} description={description}>
      <defs><clipPath id={clip}><rect x={left - 6} y={top - 6} width={right - left + 12} height={bottom - top + 12}/></clipPath></defs>
      <DiagnosticText x={10} y={22}>{yLabel}{log ? ' (log scale)' : ''}</DiagnosticText>
      <path d={`M${left} ${top - 6}V${bottom}H${right + 6}`} fill="none" stroke="#aaa"/>
      {ticks.map(value => <g key={value}><path d={`M${left - 5} ${y(value)}H${left}`} stroke="#aaa"/><DiagnosticText x={left - 9} y={y(value) + 6} anchor="end">{f(value)}</DiagnosticText></g>)}
      {[xmin, (xmin + xmax) / 2, xmax].map(value => <g key={value}><path d={`M${x(value)} ${bottom}V${bottom + 5}`} stroke="#aaa"/><DiagnosticText x={x(value)} y={bottom + 31} anchor="middle">{f(value)}</DiagnosticText></g>)}
      <g clipPath={`url(#${clip})`}>
        {series.map(line => <polyline key={line.label} data-diagnostic-series={line.label} points={line.values.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="none" stroke={line.color} strokeWidth="2.2" strokeDasharray={line.dashed ? '6 4' : undefined}/>)}
        {points.map((point, i) => <circle key={i} cx={x(point.x)} cy={y(point.y)} r="5.5" fill={point.color || '#fff'} stroke="#fff" strokeWidth="1.2"><title>{point.label}</title></circle>)}
      </g>
      <DiagnosticText x={left + (right - left) / 2} y={bottom + 60} anchor="middle">{xLabel}</DiagnosticText>
    </DiagnosticScene>
  </>;
}

/* ---------------------------------------------------------------- section 1 */

export function DiagnosticRowDrawing({ row, weight }) {
  return <DiagnosticScene height={1040} title={`Row ${row.id}: prediction, residual, loss and raw derivative`} description={`Input ${f(row.x)}, target ${f(row.y)}, weight ${f(weight)}; prediction ${f(row.prediction)}, residual ${f(row.residual)}, half-square ${f(row.loss)}, raw derivative ${f(row.contribution)}.`}>
    <DiagnosticText x={25} y={22}>Selected row ID {row.id}</DiagnosticText>
    <DiagnosticBinary y={60} a={weight} b={row.x} result={row.prediction} symbol="×" leftLabel="learned w" rightLabel="given input x" resultLabel="prediction" leftRole="parameter"/>
    <DiagnosticBinary y={285} a={row.prediction} b={row.y} result={row.residual} symbol="−" leftLabel="prediction" rightLabel="target y" resultLabel="residual"/>
    <DiagnosticWire path="M103 465V485H10V553H25"/>
    <DiagnosticBinary y={535} a={row.residual} b={row.residual} result={row.residual * row.residual} symbol="×" leftLabel="residual" rightLabel="same residual" resultLabel="residual squared" rightRole="computed"/>
    <DiagnosticBinary y={770} a={row.residual * row.residual} b={2} result={row.loss} symbol="÷" leftLabel="residual squared" rightLabel="divisor" resultLabel="row half-square loss"/>
    <DiagnosticWire path="M181 447H452V1020H435" gradient/>
    <DiagnosticCells values={[row.x]} x={275} y={936} width={160} label="same x" role="input"/>
    <DiagnosticWire path="M353 972V1000H320" gradient/><DiagnosticOp x={300} y={1000} symbol="×"/>
    <DiagnosticWire path="M435 1020H300" gradient/>
    <DiagnosticWire path="M280 1000H185" gradient/><DiagnosticCells values={[row.contribution]} x={25} y={982} width={160} label="raw derivative" role="gradient"/>
  </DiagnosticScene>;
}
export function DiagnosticMeanDrawing({ trace, selected }) {
  const rows = trace.details, columns = rows.length, end = 25 + columns * 104 - 4, index = rows.findIndex(r => r.id === selected);
  return <DiagnosticScene height={600} title="Separate row-loss and raw-derivative sum and count branches" description={`${rows.length} rows including selected ID ${selected}; loss sum ${f(trace.lossSum)} divided by count gives ${f(trace.loss)}; derivative sum ${f(trace.contributionSum)} divided by count gives ${f(trace.gradient)}.`}>
    <DiagnosticText x={25} y={22}>Row IDs {rows.map(r => r.id).join(', ')}; white outline: row {selected}</DiagnosticText>
    <DiagnosticCells values={rows.map(r => r.loss)} x={25} y={65} width={104} label="every row half-square loss" selected={index}/>
    <DiagnosticWire path={`M${end} 83H452V142H240`}/><DiagnosticOp x={220} y={142} symbol="Σ"/>
    <DiagnosticWire path="M220 162V167H10V222H25"/><DiagnosticCells values={[trace.lossSum]} x={25} y={204} width={130} label="loss sum"/>
    <DiagnosticCells values={[rows.length]} x={320} y={204} width={112} label="count N" role="input"/><DiagnosticWire path="M151 222H200"/><DiagnosticWire path="M320 222H240"/><DiagnosticOp x={220} y={222} symbol="÷"/>
    <DiagnosticWire path="M220 242V294H250"/><DiagnosticCells values={[trace.loss]} x={250} y={276} width={180} label="mean loss"/>
    <DiagnosticCells values={rows.map(r => r.contribution)} x={25} y={345} width={104} label="every raw derivative contribution" role="gradient" selected={index}/>
    <DiagnosticWire path={`M${end} 363H452V417H240`} gradient/><DiagnosticOp x={220} y={417} symbol="Σ"/>
    <DiagnosticWire path="M220 437V443H10V498H25" gradient/><DiagnosticCells values={[trace.contributionSum]} x={25} y={480} width={130} label="raw sum" role="gradient"/>
    <DiagnosticCells values={[rows.length]} x={320} y={480} width={112} label="same N" role="input"/><DiagnosticWire path="M151 498H200" gradient/><DiagnosticWire path="M320 498H240" gradient/><DiagnosticOp x={220} y={498} symbol="÷"/>
    <DiagnosticWire path="M220 518V572H250" gradient/><DiagnosticCells values={[trace.gradient]} x={250} y={554} width={180} label="mean gradient g" role="gradient"/>
  </DiagnosticScene>;
}
export function DiagnosticMovementDrawing({ trace, weight, rate }) {
  return <DiagnosticScene height={585} title="Computed derivative versus called and absent update" description={`Gradient ${f(trace.gradient)}; learning rate ${f(rate)}; called next weight ${f(trace.after)}; absent step weight ${f(weight)}. Represented movement ${f(trace.representedChange)}.`}>
    <DiagnosticBinary y={50} a={rate} b={trace.gradient} result={rate * trace.gradient} symbol="×" leftLabel="learning rate η" rightLabel="gradient g" resultLabel="signed step ηg" leftRole="input" rightRole="gradient"/>
    <DiagnosticBinary y={280} a={weight} b={rate * trace.gradient} result={trace.after} symbol="−" leftLabel="copied old w" rightLabel="signed step ηg" resultLabel="called: next w" leftRole="parameter" rightRole="computed"/>
    <DiagnosticCells values={[weight]} x={275} y={424} width={160} label="absent step: old w" role="parameter"/>
    <DiagnosticText x={25} y={522}>Represented after − before: {f(trace.representedChange)}</DiagnosticText>
    <DiagnosticText x={25} y={550}>Intended −ηg: {f(trace.intendedChange)}</DiagnosticText>
    <DiagnosticText x={25} y={578}>{trace.distinguishes ? 'These values distinguish the two branches.' : 'These values do not distinguish them.'}</DiagnosticText>
  </DiagnosticScene>;
}
export function DiagnosticRateDrawing({ state, trace }) {
  const low = Math.min(-1, state.weight, trace.after, trace.optimum ?? state.weight), high = Math.max(1.5, state.weight, trace.after, trace.optimum ?? state.weight);
  const values = Array.from({ length: 121 }, (_, i) => { const w = low + (high - low) * i / 120; return [w, scalarTrace(state.rows, w, state.rate).loss]; });
  const peak = Math.max(1, ...values.map(v => v[1]), trace.nextLoss), power = 10 ** Math.floor(Math.log10(peak / 2));
  const tickStep = [1, 2, 2.5, 5, 10].map(m => m * power).find(s => s * 2 >= peak), maximum = Math.ceil(peak / tickStep) * tickStep;
  return <DiagnosticPlot title="Calculated scalar objective and actual update positions" description={`Curvature ${f(trace.curvature)}, optimum ${f(trace.optimum)}, current ${f(state.weight)}, next ${f(trace.after)}.`} series={[{ label: 'calculated mean half-square L(w)', color: DIAGNOSTIC_PAINT.computed, values }]}
    xDomain={[low, high]} yDomain={[0, maximum]} yTicks={Array.from({ length: Math.round(maximum / tickStep) + 1 }, (_, i) => +(i * tickStep).toPrecision(6))} xLabel="weight w" yLabel="mean half-square loss" points={[{ x: state.weight, y: trace.loss, label: `current weight ${f(state.weight)}` }, { x: trace.after, y: trace.nextLoss, color: DIAGNOSTIC_PAINT.parameter, label: `called next weight ${f(trace.after)}` }, ...(trace.optimum === null ? [] : [{ x: trace.optimum, y: scalarTrace(state.rows, trace.optimum, 0).loss, color: DIAGNOSTIC_PAINT.computed, label: `calculated optimum ${f(trace.optimum)}` }])]} />;
}

/* ---------------------------------------------------------------- sections 3 and 4 */

export function DiagnosticTinyDrawing() {
  return <DiagnosticPlot title="Every recorded seed-7 tiny fitting checkpoint" description="121 measured checkpoints for the called and the omitted update on twelve inspected rows; common axes." series={diagnosticsStudy.tiny.map((run, i) => ({ label: i === 0 ? 'called update, 12 rows' : 'omitted update, 12 rows', color: i === 0 ? DIAGNOSTIC_PAINT.parameter : DIAGNOSTIC_PAINT.input, values: run.trace.map(row => [row.update, row.train_supplied.loss]) }))}
    xDomain={[0, 120]} yDomain={[0, 1.1]} yTicks={[0, .55, 1.1]} xLabel="completed update attempts" yLabel="loss, nats per row" />;
}
export function DiagnosticFiniteDrawing() {
  const h = .01, w = .5, plus = finiteScalarLoss(w + h), minus = finiteScalarLoss(w - h), difference = plus - minus;
  return <><DiagnosticScene height={820} title="Two independent losses form a centered finite difference" description={`At weight 0.5 and h = 0.01 the losses are ${f(plus)} and ${f(minus)}; their difference divided by 0.02 is 0.75.`}>
    <DiagnosticCells values={[w + h]} x={25} y={50} width={160} label="w + h" role="input"/><DiagnosticCells values={[w - h]} x={275} y={50} width={160} label="w − h" role="input"/>
    <DiagnosticWire path="M103 86V145H103"/><DiagnosticWire path="M353 86V145H353"/><DiagnosticOp x={103} y={165} symbol="L"/><DiagnosticOp x={353} y={165} symbol="L"/>
    <DiagnosticWire path="M103 185V207H10V252H25"/><DiagnosticCells values={[plus]} x={25} y={234} width={160} label="fresh L(w+h)"/>
    <DiagnosticWire path="M353 185V207H448V252H435"/><DiagnosticCells values={[minus]} x={275} y={234} width={160} label="fresh L(w−h)"/>
    <DiagnosticBinary y={355} a={plus} b={minus} result={difference} symbol="−" leftLabel="upper loss" rightLabel="lower loss" resultLabel="loss difference" rightRole="computed"/>
    <DiagnosticBinary y={610} a={difference} b={2 * h} result={difference / (2 * h)} symbol="÷" leftLabel="loss difference" rightLabel="2h" resultLabel="centered derivative" gradient/>
  </DiagnosticScene><DiagnosticPlot title="Centered secant and local tangent on the same calculated quadratic" description="At w = 0.5 the centered secant and the tangent both have slope 0.75. The secant is 0.000125 higher, which this plot scale cannot resolve." series={[{label:'calculated objective L(w)',color:DIAGNOSTIC_PAINT.computed,values:Array.from({length:81},(_,i)=>{const x=.2+i*.0075;return[x,finiteScalarLoss(x)];})},{label:'centered secant through w ± 0.01 (slope 0.75, 0.000125 higher)',color:DIAGNOSTIC_PAINT.input,values:[[.2,minus+(.2-(w-h))*difference/(2*h)],[.8,minus+(.8-(w-h))*difference/(2*h)]]},{label:'local tangent 0.3125 + 0.75(w − 0.5)',color:DIAGNOSTIC_PAINT.gradient,dashed:true,values:[[.2,.3125+.75*(.2-.5)],[.8,.3125+.75*(.8-.5)]]}]} xDomain={[.2,.8]} yDomain={[0,.7]} yTicks={[0,.35,.7]} xLabel="weight w" yLabel="mean half-square loss" points={[{x:w-h,y:minus,label:'lower fresh loss L(0.49)'},{x:w+h,y:plus,color:DIAGNOSTIC_PAINT.parameter,label:'upper fresh loss L(0.51)'}]}/></>;
}
function DiagnosticContraction({label,a,b,result,y}) {
  const products=a.map((value,i)=>value*b[i]);
  return <g><DiagnosticText x={25} y={y}>{label}</DiagnosticText><DiagnosticCells values={a} x={25} y={y+50} width={80} label="first vector" role="gradient"/><DiagnosticCells values={b} x={275} y={y+50} width={80} label="second vector" role="input"/>
    <DiagnosticWire path={`M181 ${y+68}H210`}/><DiagnosticWire path={`M275 ${y+68}H250`}/><DiagnosticOp x={230} y={y+68} symbol="×"/>
    <DiagnosticWire path={`M230 ${y+88}V${y+108}H10V${y+168}H25`}/><DiagnosticCells values={products} x={25} y={y+150} width={80} label="coordinate products" role="gradient"/><DiagnosticWire path={`M181 ${y+168}H210`}/><DiagnosticOp x={230} y={y+168} symbol="Σ"/><DiagnosticWire path={`M250 ${y+168}H275`}/><DiagnosticCells values={[result]} x={275} y={y+150} width={150} label="sum" role="gradient"/></g>;
}
export function DiagnosticJacobianDrawing() {
  const matrix = diagnosticJacobian([1, 2]);
  return <><DiagnosticScene height={640} title="Full Jacobian before forward and reverse contractions" description="f(a, b) = (a² + 3b, ab) at (1, 2) gives (7, 2). J has output rows and input columns: [[2, 3], [2, 1]]. Direction u = (1, −1) gives Ju = (−1, 1); seed v = (2, −1) gives vᵀJ = (2, 5); vᵀJu = −3.">
    <DiagnosticCells values={[1, 2]} x={25} y={55} width={90} label="inputs a, b" role="input"/><DiagnosticCells values={[7, 2]} x={260} y={55} width={90} label="outputs a² + 3b, ab"/>
    <DiagnosticText x={25} y={140}>Column a: derivatives 2a and b</DiagnosticText><DiagnosticText x={25} y={166}>Column b: derivatives 3 and a</DiagnosticText>
    <DiagnosticCells values={matrix.flat()} columns={2} x={230} y={225} width={100} height={56} role="gradient"/><DiagnosticText x={25} y={208} role="gradient">J: output rows, input columns</DiagnosticText>
    <DiagnosticText x={25} y={250}>output a² + 3b</DiagnosticText><DiagnosticText x={25} y={306}>output ab</DiagnosticText>
    <DiagnosticCells values={[1, -1]} x={25} y={390} width={90} label="direction u" role="input"/><DiagnosticCells values={[-1, 1]} x={260} y={390} width={90} label="Ju (row sums)" role="gradient"/>
    <DiagnosticCells values={[2, -1]} x={25} y={490} width={90} label="output seed v" role="input"/><DiagnosticCells values={[2, 5]} x={260} y={490} width={90} label="vᵀJ (column sums)" role="gradient"/>
    <DiagnosticText x={25} y={580}>vᵀJu = 2×(−1) + (−1)×1 = −3</DiagnosticText>
    <DiagnosticText x={25} y={610}>A wrong row [1, 1] cancels along u.</DiagnosticText>
  </DiagnosticScene><DiagnosticScene height={1260} title="Every Jacobian contraction exposes its coordinate products and sum" description="Row 1 of J times u: 2×1 + 3×(−1) = −1. Row 2: 2×1 + 1×(−1) = 1. v times column 1: 2×2 + (−1)×2 = 2. Column 2: 2×3 + (−1)×1 = 5. v times Ju = −3.">
    <DiagnosticContraction label="Row 1 of J · u: [2, 3] · [1, −1]" a={[2,3]} b={[1,-1]} result={-1} y={25}/>
    <DiagnosticContraction label="Row 2 of J · u: [2, 1] · [1, −1]" a={[2,1]} b={[1,-1]} result={1} y={275}/>
    <DiagnosticContraction label="v · column 1 of J: [2, −1] · [2, 2]" a={[2,-1]} b={[2,2]} result={2} y={525}/>
    <DiagnosticContraction label="v · column 2 of J: [2, −1] · [3, 1]" a={[2,-1]} b={[3,1]} result={5} y={775}/>
    <DiagnosticContraction label="v · Ju: [2, −1] · [−1, 1]" a={[2,-1]} b={[-1,1]} result={-3} y={1025}/>
  </DiagnosticScene></>;
}

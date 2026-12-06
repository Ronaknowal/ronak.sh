import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { MemoryPlane, MemoryPlot, MemoryFigure, Bars, f, vec, memoryColors as c } from './HopfieldPrimitives.jsx';
import { binaryRecall, binaryStore, continuousTrace, continuousRead, energyContours, associate, dot } from '../../data/hopfield-memory-models.js';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const flip = (row, index) => replace(row, index, -row[index]);
const sign = v => (v > 0 ? '+1' : '−1');
const two = v => f(v, 2);

/* ------------------------------------------------------------ section 2 */

const orders = [[0, 1, 2, 3], [3, 2, 1, 0], [1, 3, 0, 2]];
/** One row per visit: which cues settle at the stored pattern? */
export function RecallLab() {
  const [cue, setCue] = useState([1, -1, -1, -1]), [order, setOrder] = useState(0);
  const r = binaryRecall([[1, 1, -1, -1]], cue, orders[order]), rows = r.trace.slice(0, 5);
  return <FlowLab id="hopfield-recall" label="Which cues settle at the stored pattern?">
    <MemoryFigure title={`The state after each of four visits. Final state ${vec(r.final)}.`} height={222}>
      {['1', '2', '3', '4'].map((n, j) => <text key={n} x={92 + j * 42} y="17" textAnchor="middle">{n}</text>)}<text x="316" y="17" textAnchor="end">energy</text>
      {rows.map((row, i) => <g key={i}><text x="4" y={46 + i * 40}>{i ? `visit ${i}` : 'cue'}</text>
        {row.state.map((v, j) => <g key={j}><rect x={73 + j * 42} y={25 + i * 40} width="38" height="32" fill={v > 0 ? c.parameter : c.negative} fillOpacity=".22" stroke={row.coordinate === j ? '#fff' : '#666'} strokeWidth={row.coordinate === j ? 2.5 : 1} /><text x={92 + j * 42} y={46 + i * 40} textAnchor="middle">{sign(v)}</text></g>)}
        <text x="316" y={46 + i * 40} textAnchor="end" fill={c.computed}>{f(row.energy)}</text></g>)}
    </MemoryFigure>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Flip a cue cell"><span className="flow-choice-label">Flip a cue cell</span>{cue.map((v, i) => <button key={i} type="button" aria-label={`Flip cue cell ${i + 1}, now ${sign(v)}`} onClick={() => setCue(flip(cue, i))}>{i + 1}</button>)}</div>
      <FlowChoice label="Visit order" options={orders.map((o, i) => [i, o.map(n => n + 1).join(' ')])} value={order} onChange={setOrder} />
    </FlowControls>
    <FlowReadout>This cue settles at <strong>{r.category === 'stored pattern' ? 'the stored pattern' : 'the stored pattern with every sign reversed'}</strong>.</FlowReadout>
  </FlowLab>;
}

/** Three stored patterns share one weight matrix; a cell is marked when its own field would flip it. */
export function InterferenceLab() {
  const [patterns, setPatterns] = useState([[1, 1, -1, -1], [1, -1, -1, -1], [1, -1, -1, -1]]);
  const w = binaryStore(patterns), unstable = patterns.map(row => row.map((v, i) => dot(w[i], row) * v < -1e-12)), lost = unstable.flatMap((row, i) => (row.some(Boolean) ? [i + 1] : []));
  return <FlowLab id="hopfield-interference" label="When does one stored pattern destroy another?">
    <div className="hm-grids">{patterns.map((row, p) => <div key={p}><p>stored pattern {p + 1}</p><div className="hm-signs" role="group" aria-label={`Stored pattern ${p + 1}`}>{row.map((v, i) => <button key={i} type="button" data-unstable={unstable[p][i]} aria-label={`Pattern ${p + 1}, cell ${i + 1}, ${sign(v)}${unstable[p][i] ? ', will flip' : ''}. Press to change it.`} style={{ background: v > 0 ? '#362b14' : '#1c2238' }} onClick={() => setPatterns(replace(patterns, p, flip(row, i)))}><small>cell {i + 1}</small>{unstable[p][i] ? `${sign(v)} → ${sign(-v)}` : sign(v)}</button>)}</div></div>)}</div>
    <FlowReadout>{lost.length ? <>Pattern{lost.length > 1 && 's'} <strong>{lost.join(' and ')}</strong> cannot be recalled exactly: the outlined cells flip away.</> : <>All three patterns <strong>stay as they are</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const opposite = [[1, 0], [-1, 0]], cue = [.2, .4];
/** Three stored rows, one cue: the read never leaves their outline. */
export function BankLab() {
  const [rows, setRows] = useState([[1, 0], [-1, 0], [0, 1]]), [row, setRow] = useState(2);
  const r = continuousRead(rows, cue, 2), move = (axis, v) => setRows(replace(rows, row, replace(rows[row], axis, v)));
  return <FlowLab id="hopfield-bank" label="Where can a read land when a stored row moves?">
    <MemoryPlane title={`Three stored rows, the cue ${vec(cue)} and the read ${vec(r.read, 3)}`} memories={rows} q={cue} read={r.read} selected={row} />
    <FlowControls>
      <FlowChoice label="Memory" options={[[0, '1'], [1, '2'], [2, '3']]} value={row} onChange={setRow} />
      {['First', 'Second'].map((name, axis) => <FlowSlider key={name} name={`${name} coordinate`} value={rows[row][axis]} min={-2} max={2} step={.1} format={two} onChange={v => move(axis, v)} />)}
    </FlowControls>
    <FlowReadout>Shares of memories 1, 2 and 3: <strong>{r.weights.map(p => f(p, 3)).join(', ')}</strong>.</FlowReadout>
  </FlowLab>;
}

/** The first read for any cue and any sharpness. */
export function FirstReadLab() {
  const [q, setQ] = useState(cue), [beta, setBeta] = useState(2), r = continuousRead(opposite, q, beta);
  return <FlowLab id="hopfield-first-read" label="How do the cue and β move the first read?">
    <MemoryPlane title={`Two stored rows, the cue ${vec(q)} and the read ${vec(r.read, 3)}`} memories={opposite} q={q} read={r.read} />
    <FlowControls>
      <FlowSlider name="Cue, first coordinate" value={q[0]} min={-2} max={2} step={.05} format={two} onChange={v => setQ([v, q[1]])} />
      <FlowSlider name="Cue, second coordinate" value={q[1]} min={-2} max={2} step={.05} format={two} onChange={v => setQ([q[0], v])} />
      <FlowSlider name="β" value={beta} min={.1} max={8} step={.1} format={two} onChange={setBeta} />
    </FlowControls>
    <FlowReadout>Memory 1 gets <strong>{f(r.weights[0], 4)}</strong> of the weight and memory 2 gets <strong>{f(r.weights[1], 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/** Repeated reads on the energy surface. The starting state is the worked example. */
export function EnergyPathLab() {
  const [q, setQ] = useState(cue), [beta, setBeta] = useState(2);
  const trace = useMemo(() => continuousTrace(opposite, q, beta, 12), [q, beta]), contours = useMemo(() => energyContours(opposite, beta, 2.2), [beta]), last = trace[12], energies = trace.map(t => t.energy);
  const low = Math.floor(Math.min(...energies) * 2 - .02) / 2, high = Math.max(low + .5, Math.ceil(Math.max(...energies) * 2 + .02) / 2);
  return <FlowLab id="hopfield-energy-path" label="Where do repeated reads settle?">
    <MemoryPlane title={`Energy contours and twelve reads from the cue ${vec(q)}`} memories={opposite} q={q} read={last.q} readName="after 12 reads" path={trace.map(t => t.q)} contours={contours} />
    <FlowControls>
      <FlowSlider name="Start, first coordinate" value={q[0]} min={-2} max={2} step={.05} format={two} onChange={v => setQ([v, q[1]])} />
      <FlowSlider name="Start, second coordinate" value={q[1]} min={-2} max={2} step={.05} format={two} onChange={v => setQ([q[0], v])} />
      <FlowSlider name="β" value={beta} min={.3} max={8} step={.1} format={two} onChange={setBeta} />
    </FlowControls>
    <FlowReadout>The energy goes from <strong>{f(energies[0], 4)}</strong> to <strong>{f(energies[12], 4)}</strong>.</FlowReadout>
    <MemoryPlot title="Energy after each of twelve reads" xLabel="number of reads" yLabel="energy" xTicks={[0, 3, 6, 9, 12]} yTicks={[low, (low + high) / 2, high]} series={[{ color: c.computed, points: energies.map((e, i) => [i, e]) }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

/** Keys decide the weights, values decide what comes back. */
export function KeyValueLab() {
  const [records, setRecords] = useState([{ key: [1, 0], value: [10] }, { key: [0, 1], value: [-2] }]), [row, setRow] = useState(0);
  const r = associate(records, [.6, -.2], 1), edit = patch => setRecords(replace(records, row, { ...records[row], ...patch }));
  return <FlowLab id="hopfield-key-value" label="What does a key change, and what does a value change?">
    <MemoryFigure title={`Two records read by one query. The answer is ${f(r.output[0], 4)}.`} height={226}>
      <text x="4" y="17" fill={c.input}>query [0.6, −0.2]</text><text x="4" y="46">key</text><text x="112" y="46">weight</text><text x="238" y="46" textAnchor="middle">value</text>
      {records.map((record, i) => { const y = 58 + i * 66; return <g key={i}>
        <rect x="4" y={y} width="86" height="34" fill={c.input} fillOpacity=".12" stroke={i === row ? '#fff' : c.input} strokeWidth={i === row ? 2.5 : 1} /><text x="47" y={y + 22} textAnchor="middle">{vec(record.key, 2)}</text>
        <text x="112" y={y + 22} fill={c.computed}>{r.weights[i].toFixed(4)}</text><text x="180" y={y + 22} textAnchor="middle">×</text>
        <circle cx="238" cy={y + 17} r="21" fill="#0b0b0b" stroke={c.input} /><text x="238" y={y + 22} textAnchor="middle">{f(record.value[0])}</text>
        <text x="112" y={y + 52} fill={c.computed}>adds {f(r.contributions[i][0], 4)}</text></g>; })}
      <path d="M4 194H316" stroke="#777" /><text x="4" y="216" fill={c.computed}>answer {f(r.output[0])}</text>
    </MemoryFigure>
    <FlowControls>
      <FlowChoice label="Record" options={[[0, '1'], [1, '2']]} value={row} onChange={setRow} />
      <FlowSlider name="Key, first coordinate" value={records[row].key[0]} min={-2} max={2} step={.1} format={two} onChange={v => edit({ key: [v, records[row].key[1]] })} />
      <FlowSlider name="Value" value={records[row].value[0]} min={-10} max={10} step={.5} format={two} onChange={v => edit({ value: [v] })} />
    </FlowControls>
  </FlowLab>;
}

const classKeys = [[1, 0], [0, 1], [-1, 0]], classColors = [c.input, c.other, c.other];
/** The best single memory and the summed class can disagree. */
export function ClassVoteLab() {
  const [q, setQ] = useState([.3, .2]), [beta, setBeta] = useState(2), r = continuousRead(classKeys, q, beta), [a, b1, b2] = r.weights, b = b1 + b2;
  const best = Math.max(...r.weights), winners = r.weights.flatMap((p, i) => (best - p < 1e-9 ? ['ABB'[i]] : [])), single = [...new Set(winners)].join(' and '), sum = Math.abs(a - b) < 1e-9 ? 'A and B' : a > b ? 'A' : 'B';
  return <FlowLab id="hopfield-class-vote" label="Do the best memory and the summed classes agree?">
    <MemoryPlane title={`Three labelled keys and the query ${vec(q)}`} memories={classKeys} names={['1 (A)', '2 (B)', '3 (B)']} colors={classColors} q={q} read={r.read} readName="average key" />
    <FlowControls>
      <FlowSlider name="Query, first coordinate" value={q[0]} min={-2} max={2} step={.05} format={two} onChange={v => setQ([v, q[1]])} />
      <FlowSlider name="Query, second coordinate" value={q[1]} min={-2} max={2} step={.05} format={two} onChange={v => setQ([q[0], v])} />
      <FlowSlider name="β" value={beta} min={.1} max={8} step={.1} format={two} onChange={setBeta} />
    </FlowControls>
    <Bars title="Weight of each memory and of each class" labels={['memory 1 (A)', 'memory 2 (B)', 'memory 3 (B)', 'class A in total', 'class B in total']} values={[...r.weights, a, b]} colors={[...classColors, c.input, c.other]} />
    <FlowReadout>The best single memory says <strong>{single}</strong>. The summed weights say <strong>{sum}</strong>.</FlowReadout>
  </FlowLab>;
}

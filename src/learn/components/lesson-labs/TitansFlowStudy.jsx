import { useEffect, useId, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowLab, FlowControls, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { NeuralNumber } from './NeuralNumberControl.jsx';
import { titansStudy as data, rentalCase, scalar as f } from '../../data/titans-reading-flow-models.js';
import { rentalMemoryKey, rentalMemoryReplay, neuralMemoryRead } from '../../data/titans-memory-models.js';
import { Drawing, T, Cell, Wire, Line, Op, ink, num } from './TitansDrawings.jsx';
import { Pick, Button, Table } from './TitansFlowLabs.jsx';

const base = '/learn-assets/titans-multi-memory-architecture/';
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const short = index => { const [, m, d] = data.dates[index].split('-'); return `${months[Number(m) - 1]} ${Number(d)}`; };
const long = index => `${short(index)}, ${data.dates[index].slice(0, 4)}`;
const weekdayOf = index => (new Date(`${data.dates[index]}T00:00:00Z`).getUTCDay() + 6) % 7;

/* Saved fits are fetched once per seed when a lab comes near the viewport. */
const cache = new Map();
function useSnapshot(seed) {
  const ref = useRef(null), [near, setNear] = useState(false), [state, setState] = useState({ seed: null, value: null, error: false }), [attempt, setAttempt] = useState(0);
  useEffect(() => { const node = ref.current; if (!node) return undefined; const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '800px' }); observer.observe(node); return () => observer.disconnect(); }, []);
  useEffect(() => {
    if (!near) return undefined;
    if (cache.has(seed)) { setState({ seed, value: cache.get(seed), error: false }); return undefined; }
    const controller = new AbortController();
    fetch(`${base}rental-seed-${seed}.json`, { signal: controller.signal }).then(response => { if (!response.ok) throw new Error('unavailable'); return response.json(); }).then(value => {
      if (!Array.isArray(value.initial_parameters) || value.initial_parameters[0]?.length !== 8) throw new Error('shape');
      cache.set(seed, value); if (!controller.signal.aborted) setState({ seed, value, error: false });
    }).catch(() => { if (!controller.signal.aborted) setState({ seed, value: null, error: true }); });
    return () => controller.abort();
  }, [near, seed, attempt]);
  return { ref, snapshot: state.seed === seed ? state.value : null, error: state.seed === seed && state.error, retry: () => setAttempt(a => a + 1) };
}
function Status({ load }) {
  return load.error ? <p role="alert" className="titans-error">The saved model could not be loaded. <Button onClick={load.retry}>Try again</Button></p> : !load.snapshot ? <p role="status">Loading the saved model…</p> : null;
}

/** The nine-coordinate key for the forecast of day `index`. */
function rentalKey(index, counts = data.counts) {
  const raw = counts.slice(index - 7, index), weekday = weekdayOf(index), phase = 2 * Math.PI * weekday / 7;
  const u = [...raw.map(v => (v - data.mean) / data.scale), Math.sin(phase), Math.cos(phase)];
  return { raw, weekday, u, norm: Math.hypot(...u), key: rentalMemoryKey(data.dates, counts, index, data.mean, data.scale) };
}
export function RentalKeyDrawing({ index = 365, counts = data.counts, forecast = null }) {
  const m = rentalKey(index, counts), names = [...Array.from({ length: 7 }, (_, i) => short(index - 7 + i)), 'sin(day)', 'cos(day)'];
  const rawText = [...m.raw.map(v => num(v, 0)), days[m.weekday], days[m.weekday]];
  return <Drawing title={`${long(index)}: seven earlier counts are standardized, joined with the weekday's sine and cosine, and divided by the length ${num(m.norm, 4)}`} height={forecast === null ? 370 : 394}>
    <T x={10} y={20} bold>forecast for {long(index)}</T>
    <T x={10} y={46} role="muted">input</T><T x={145} y={46} anchor="middle" role="data">raw</T><T x={250} y={46} anchor="middle" role="computed">u</T><T x={360} y={46} anchor="middle" role="computed">k = u / ‖u‖</T>
    {names.map((name, i) => { const y = 54 + i * 28; return <g key={i}>
      <T x={10} y={y + 19} role={i < 7 ? 'data' : 'muted'}>{name}</T>
      <Cell x={110} y={y} w={70} h={28} role="data" textRole="data" text={rawText[i]} />
      <Wire x1={182} y1={y + 14} x2={208} y2={y + 14} />
      <Cell x={210} y={y} w={80} h={28} role="computed" text={num(m.u[i], 4)} />
      <Wire x1={292} y1={y + 14} x2={318} y2={y + 14} />
      <Cell x={320} y={y} w={80} h={28} role="computed" text={num(m.key[i], 4)} />
    </g>; })}
    <T x={10} y={334} role="muted">u: (count − μ)/σ, μ = 3405.762, σ = 1376.864</T>
    <T x={10} y={358} role="computed">‖u‖ = {num(m.norm, 4)}</T>
    {forecast !== null && <T x={10} y={384} role="computed" bold>forecast before the count arrives: {num(forecast, 1)} rentals</T>}
  </Drawing>;
}

function NetworkDrawing({ parameters, read, forecast }) {
  const [W1, b1, W2, b2] = parameters, key = rentalKey(365).key, id = useId().replace(/:/g, ''), largest = Math.max(...W1.flat().map(Math.abs)), largestKey = Math.max(...key.map(Math.abs));
  const heat = (x, y, w, h, value, max, color) => <g key={`${x}-${y}`}><rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={.12 + .78 * Math.abs(value) / max} stroke={ink.paper} strokeWidth="1" />{value < 0 && <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />}</g>;
  return <Drawing title={`The saved 9 → 8 → 1 network: W₁ as an 8 × 9 heat map, the eight preactivations z and activations h, and W₂; the read is ${num(read.output, 4)}, or ${num(forecast, 1)} rentals`} height={330}>
    <defs><pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke={ink.paper} strokeWidth="2" /></pattern></defs>
    {key.map((v, j) => heat(10 + j * 20, 22, 20, 22, v, largestKey, ink.data))}
    <T x={196} y={39} role="data">k</T>
    {W1.map((row, i) => row.map((v, j) => heat(10 + j * 20, 50 + i * 24, 20, 24, v, largest, ink.parameter)))}
    <T x={10} y={266} role="parameter">W₁: 8 rows × 9 inputs</T>
    <T x={242} y={42} anchor="middle" role="computed">z</T><T x={317} y={42} anchor="middle" role="computed">h</T><T x={387} y={42} anchor="middle" role="parameter">W₂</T>
    {read.pre.map((z, i) => <g key={i}>
      <Cell x={210} y={50 + i * 24} w={64} h={24} role="computed" text={num(z, 3)} />
      <Cell x={285} y={50 + i * 24} w={64} h={24} role="computed" text={num(read.hidden[i], 3)} />
      <Cell x={358} y={50 + i * 24} w={58} h={24} role="parameter" textRole="parameter" text={num(W2[0][i], 3)} />
    </g>)}
    <T x={10} y={290} role="muted">z = W₁k + b₁; h = SiLU(z); hatched: negative</T>
    <T x={10} y={314} role="computed" bold>ŷ = W₂h + {num(b2[0], 3)} = {num(read.output, 4)} → {num(forecast, 1)} rentals</T>
  </Drawing>;
}
export function RentalNetworkLab() {
  const [seed, setSeed] = useState(3), load = useSnapshot(seed), parameters = load.snapshot?.initial_parameters;
  const read = parameters ? neuralMemoryRead(parameters, rentalKey(365).key) : null, forecast = read ? read.output * data.scale + data.mean : null;
  return <FlowLab id="titans-rental-network" label="What does a saved network compute from the first 2012 key?">
    <div ref={load.ref}>{read && <NetworkDrawing parameters={parameters} read={read} forecast={forecast} />}<Status load={load} /></div>
    <FlowControls><FlowChoice label="Saved fit" value={seed} onChange={setSeed} options={[[3, 'seed 3'], [7, 'seed 7'], [19, 'seed 19']]} /></FlowControls>
    <FlowReadout>{read ? <>Seed {seed} forecasts <strong>{num(forecast, 3)}</strong> rentals for 1 January 2012, before that day's count of 2294 arrives.</> : 'The saved model is loading.'}</FlowReadout>
  </FlowLab>;
}

function ReplayPlot({ replay, day, delta = false }) {
  const lo = Math.max(365, day - 5), hi = Math.min(730, Math.max(day, lo) + 9);
  const rows = replay.edited.trace.filter(r => r.index >= lo && r.index <= hi), old = replay.baseline.trace.filter(r => r.index >= lo && r.index <= hi);
  const changes = rows.map(r => [r.index, r.adaptive - replay.baseline.trace[r.index - 365].adaptive]);
  const values = [...rows, ...old].flatMap(r => [r.adaptive, r.frozen, r.observed]);
  const lower = delta ? -Math.max(1000, Math.ceil(Math.max(0, ...changes.map(([, v]) => Math.abs(v))) / 1000) * 1000) : Math.min(0, Math.floor(Math.min(0, ...values) / 2000) * 2000);
  const upper = delta ? -lower : Math.max(10000, Math.ceil(Math.max(0, ...values) / 2000) * 2000);
  const x = index => 64 + (index - lo) / Math.max(1, hi - lo) * 336, y = value => 230 - (value - lower) / (upper - lower) * 200;
  const series = delta ? [[changes, ink.computed, undefined, 3]] : [[rows.map(r => [r.index, r.observed]), ink.data, undefined, 2], [old.map(r => [r.index, r.adaptive]), ink.parameter, '9 5', 2.5], [rows.map(r => [r.index, r.adaptive]), ink.computed, undefined, 3], [rows.map(r => [r.index, r.frozen]), ink.forward, '2 5', 2]];
  return <Drawing title={delta ? `Edited minus real-history adaptive forecast, ${short(lo)} to ${short(hi)}` : `Arrived counts and forecasts, ${short(lo)} to ${short(hi)}`} height={262}>
    <Line points={[[64, 30], [64, 230], [400, 230]]} role="muted" width={1} />
    {delta && <Line points={[[64, y(0)], [400, y(0)]]} role="muted" width={1} dash="3 3" />}
    {[lower, (lower + upper) / 2, upper].map(n => <T key={n} x={56} y={y(n) + 5} anchor="end" role="muted">{String(Math.round(n)).replace('-', '−')}</T>)}
    {series.map(([points, color, dash, width], i) => <polyline key={i} points={points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />)}
    <polygon points={`${x(day)},${222} ${x(day) - 7},${236} ${x(day) + 7},${236}`} fill={ink.data} />
    <T x={10} y={256} role="muted">{short(lo)} – {short(hi)}, 2012: {delta ? 'edited − real' : 'rentals'}</T>
  </Drawing>;
}
function Key({ items }) {
  return <ul className="titans-key">{items.map(([name, color, dash, shape]) => <li key={name}><svg viewBox="0 0 28 14" aria-hidden="true">{shape === 'triangle' ? <polygon points="14,2 7,13 21,13" fill={color} /> : <line x1="1" x2="27" y1="7" y2="7" stroke={color} strokeWidth="2.6" strokeDasharray={dash} />}</svg><span>{name}</span></li>)}</ul>;
}
export function RentalEditLab() {
  const [day, setDay] = useState(548), [observed, setObserved] = useState(data.counts[548]), load = useSnapshot(3);
  const replay = useMemo(() => (load.snapshot ? rentalCase(load.snapshot, day, observed) : null), [load.snapshot, day, observed]);
  return <FlowLab id="titans-rental-edit" label="Which later forecasts does one changed arrival reach?">
    <div ref={load.ref}>{replay && <><ReplayPlot replay={replay} day={day} />
      <Key items={[['arrived counts', ink.data], ['real-history adaptive', ink.parameter, '9 5'], ['edited adaptive', ink.computed], ['edited frozen', ink.forward, '2 5'], ['edited arrival', ink.data, undefined, 'triangle']]} /></>}<Status load={load} /></div>
    <FlowControls>
      <Pick label="Arrival date to edit" value={day} onChange={value => { const index = Number(value); setDay(index); setObserved(data.counts[index]); }} options={data.dates.slice(365).map((date, i) => [i + 365, long(i + 365)])} />
      <NeuralNumber label="Hypothetical count that arrives" value={observed} onChange={setObserved} min={0} max={20000} integer range={false} />
      <Button onClick={() => setObserved(data.counts[day])}>Restore the real count</Button>
    </FlowControls>
    {replay && <ReplayPlot replay={replay} day={day} delta />}
    {replay && <FlowReadout>On {long(day)}, {Math.round(observed).toLocaleString('en-US')} {Math.round(observed) === 1 ? 'rental arrives' : 'rentals arrive'} (real count {num(data.counts[day], 0)}). That day's own forecast was already recorded. First changed adaptive forecast: <strong>{replay.firstAffected === null ? 'none' : long(replay.firstAffected)}</strong>.{replay.invalidIndex !== null && ` The replay first becomes too large on ${long(replay.invalidIndex)}; the curves stop the day before.`}</FlowReadout>}
  </FlowLab>;
}
export function RentalInspectLab() {
  const [inspect, setInspect] = useState(548), load = useSnapshot(3);
  const trace = useMemo(() => (load.snapshot ? rentalMemoryReplay(load.snapshot, data.dates, data.counts, { mean: data.mean, scale: data.scale }).trace : null), [load.snapshot]);
  const row = trace?.[inspect - 365];
  return <FlowLab id="titans-rental-inspect" label="What does the adaptive memory see and do on one day?">
    <div ref={load.ref}>{row && <RentalKeyDrawing index={inspect} forecast={row.adaptive} />}<Status load={load} /></div>
    <FlowControls>
      <NeuralNumber label="Day index (365 = Jan 1, 2012)" value={inspect} onChange={setInspect} min={365} max={730} integer range={false} />
      <Button disabled={inspect <= 365} onClick={() => setInspect(i => Math.max(365, i - 1))}>Previous day</Button>
      <Button disabled={inspect >= 730} onClick={() => setInspect(i => Math.min(730, i + 1))}>Next day</Button>
    </FlowControls>
    {row && <FlowReadout>{long(inspect)}: the adaptive copy forecasts <strong>{num(row.adaptive, 1)}</strong> and the frozen copy {num(row.frozen, 1)}; then {num(row.observed, 0)} rentals arrive. The error is written with half-squared loss {f(row.loss_before_write)}, gradient norm {f(row.gradient_norm)} and update norm {f(row.update_norm)}.</FlowReadout>}
  </FlowLab>;
}
export function RentalTimelineDrawing() {
  return <Drawing title="The forecast for day t uses seven arrived counts and is saved; then day t's count arrives, is standardized and drives the write; the updated state serves day t + 1" height={288}>
    <T x={10} y={20} role="data">already arrived counts</T>
    {['t−7', 't−6', 't−5', 't−4', 't−3', 't−2', 't−1'].map((name, i) => <Cell key={name} x={10 + i * 44} y={28} w={44} h={30} role="data" text={name} textRole="data" />)}
    <Wire x1={150} y1={60} x2={150} y2={86} role="data" />
    <Op x={180} y={102} w={260} h={30} label="key → forecast, saved" />
    <Wire x1={180} y1={118} x2={180} y2={140} />
    <T x={180} y={160} anchor="middle" role="data">day t ends: count cₜ arrives</T>
    <Wire x1={180} y1={168} x2={180} y2={190} role="data" />
    <Op x={210} y={206} w={380} h={30} label="loss on (cₜ − μ)/σ → write φ′, S′" role="parameter" />
    <Wire x1={210} y1={222} x2={210} y2={248} role="parameter" />
    <T x={210} y={270} anchor="middle">day t + 1: updated φ′ and the newest count</T>
  </Drawing>;
}

export function RentalMetricsDrawing() {
  const rows = Object.entries(data.seeds).flatMap(([seed, value]) => ['frozen', 'adaptive'].map(mode => [`seed ${seed} ${mode}`, value.windows.development[mode], value.windows.assessment[mode], mode === 'adaptive' ? 'computed' : 'forward']));
  const baselines = [['previous day', 'previous_day'], ['previous week', 'previous_week']].map(([name, key]) => [name, data.windows.development[key], data.windows.assessment[key], 'data']);
  const all = [...rows, ...baselines], x = v => 150 + v * .1;
  return <><Drawing title="Assessment mean absolute error for each frozen and adaptive seed and both baselines on one axis from 0 to 2000 rentals" height={318}>
    <T x={10} y={16} role="muted">assessment MAE, rentals per day</T>
    {all.map(([name, , assess, role], i) => { const y = 28 + i * 30; return <g key={name}>
      <T x={10} y={y + 15} role={role === 'forward' ? undefined : role}>{name}</T>
      <rect x={150} y={y + 3} width={assess.mae * .1} height={16} fill={ink[role]} fillOpacity=".6" />
      <T x={x(assess.mae) + 6} y={y + 16}>{assess.mae.toFixed(2)}</T>
    </g>; })}
    <Line points={[[150, 272], [350, 272]]} role="muted" width={1} />
    {[0, 1000, 2000].map(n => <g key={n}><Line points={[[x(n), 268], [x(n), 276]]} role="muted" width={1} /><T x={x(n)} y={296} anchor="middle" role="muted">{n}</T></g>)}
  </Drawing><Table caption="Mean absolute error and root-mean-square error, rentals per day" headings={['Forecaster', 'Development MAE', 'Development RMSE', 'Assessment MAE', 'Assessment RMSE']} rows={all.map(([name, dev, assess]) => [name, dev.mae.toFixed(2), dev.rmse.toFixed(2), assess.mae.toFixed(2), assess.rmse.toFixed(2)])} /></>;
}

export function ScoreTimingDrawing() {
  return <Drawing title="Scored before the write the error is −4; read after writing the same target the error is 0, which measures fitting rather than forecasting" height={214}>
    <T x={10} y={20} role="data">w = 0, key 1; target 4 arrives later</T>
    <Op x={120} y={56} w={220} h={30} label="forecast before write: 0" />
    <T x={240} y={61} role="gradient">error −4 (scored)</T>
    <Wire x1={120} y1={72} x2={120} y2={98} />
    <Op x={120} y={114} w={220} h={30} label="write, rate 1: w′ = 4" role="parameter" />
    <Wire x1={120} y1={130} x2={120} y2={156} />
    <Op x={120} y={172} w={220} h={30} label="read after write: 4" />
    <T x={240} y={168} role="muted">error 0: the target</T><T x={240} y={190} role="muted">is already in w′</T>
  </Drawing>;
}

export function TitansFlowProgram({ file }) { return <RemoteCodeBlock source={`${base}${file}`} filename={file} language="python" />; }
export function TitansFlowDownloads() {
  return <nav aria-label="Programs, data and protocol" className="titans-downloads">{['memory_write_walkthrough.py', 'titans_learning_routes.py', 'neural_memory.py', 'memory_mechanisms.py', 'rental_memory_study.py', 'check_results.py', 'mechanism-results.json', 'rental-results.json', 'bike-sharing-daily.csv', 'source-description.txt', 'experiment-protocol.md', 'data-provenance.md'].map(file => <a key={file} href={`${base}${file}`} download>{file}</a>)}</nav>;
}

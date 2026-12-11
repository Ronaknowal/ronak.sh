import { useMemo, useState } from 'react';
import { FlowControls, FlowChoice, FlowSlider } from '../LessonFlow.jsx';
import { HUE, useFrame, Label, Figure, fmt } from './AutoscalingDrawing.jsx';
import { demandTrace, simulate, summarise, MU, DAY } from './autoscalingModel.js';

const VIEWS = {
  surge: { name: '08:40–10:00', start: 2 * DAY + 520, end: 2 * DAY + 600, every: 20 },
  burst: { name: '14:10–15:40', start: 2 * DAY + 850, end: 2 * DAY + 940, every: 30 },
  day: { name: 'all of day 3', start: 2 * DAY, end: 3 * DAY, every: 240 },
};
const POLICIES = [['reactive', 'reactive'], ['predictive', 'forecast-led']];
const clock = t => { const m = t % DAY; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

export function FleetLab() {
  const trace = useMemo(() => demandTrace(), []);
  const [view, setView] = useState('surge');
  const [load, setLoad] = useState(5);
  const [windowMin, setWindow] = useState(30);
  const runs = useMemo(() => Object.fromEntries(POLICIES.map(([p]) => [p, simulate(trace, p, load, windowMin)])),
    [trace, load, windowMin]);
  const frame = useFrame(680);
  const { W } = frame;
  const { start, end, every } = VIEWS[view];
  let peak = 0;
  for (let t = start; t < end; t += 1) peak = Math.max(peak, trace[t], runs.reactive.ready[t] * MU, runs.predictive.ready[t] * MU);
  const maxY = Math.ceil(peak / 5) * 5;
  const L = 34; const R = W - 8; const T = 12; const H = 300; const B = H - 46;
  const x = t => L + ((t - start) / (end - start)) * (R - L);
  const y = v => B - (v / maxY) * (B - T);
  const step = (series) => {
    let d = '';
    for (let t = start; t < end; t += 1) {
      const v = series[t] * MU;
      d += t === start ? `M ${x(t).toFixed(1)} ${y(v).toFixed(1)}` : ` H ${x(t).toFixed(1)} V ${y(v).toFixed(1)}`;
    }
    return `${d} H ${x(end).toFixed(1)}`;
  };
  let demandPath = '';
  for (let t = start; t < end; t += 1) demandPath += `${t === start ? 'M' : ' L'} ${x(t + 0.5).toFixed(1)} ${y(trace[t]).toFixed(1)}`;
  let forecastPath = '';
  if (view !== 'day') {
    let pen = 'M';
    for (let t = start - load; t < end - load; t += 1) {
      const f = runs.predictive.forecast[t];
      if (f === null) { pen = 'M'; continue; }
      forecastPath += `${pen} ${x(t + load + 0.5).toFixed(1)} ${y(Math.max(0, f)).toFixed(1)} `;
      pen = 'L';
    }
  }
  const shortfall = (policy) => {
    const rects = [];
    for (let t = start; t < end; t += 1) {
      const cap = runs[policy].ready[t] * MU;
      if (trace[t] > cap) rects.push(<rect key={t} x={x(t)} y={y(trace[t])} width={Math.max(1, x(t + 1) - x(t))} height={y(cap) - y(trace[t])}
        fill={policy === 'reactive' ? HUE.short : 'url(#as-unserved-hatch)'} opacity={policy === 'reactive' ? 0.6 : 1} />);
    }
    return rects;
  };
  const sums = Object.fromEntries(POLICIES.map(([p]) => [p, summarise(trace, runs[p], start, end)]));
  const ticksAt = [];
  const spacing = view === 'day' && W < 560 ? 360 : every;
  for (let t = start; t <= end; t += spacing) ticksAt.push(t);
  return <section className="flow-lab" aria-label="Reactive and forecast-led autoscaling on the same demand">
    <ul className="as-key" aria-hidden="true">
      <li><span className="as-swatch" style={{ background: HUE.demand }} />demand</li>
      <li><span className="as-swatch" style={{ background: HUE.reactive }} />reactive: ready capacity</li>
      <li><span className="as-swatch as-swatch--dash" style={{ color: HUE.predictive }} />forecast-led: ready capacity (dashed, so a shared step shows both)</li>
      {view !== 'day' && <li><span className="as-swatch as-swatch--dot" style={{ color: HUE.predictive }} />forecast</li>}
      <li><span className="as-swatch as-swatch--area" style={{ background: HUE.short }} />unserved, reactive</li>
      <li><span className="as-swatch as-swatch--area as-swatch--hatch" />unserved, forecast-led</li>
    </ul>
    <Figure frame={frame} id="fleet-lab" height={H}
      label={`Demand and ready capacity, ${VIEWS[view].name} on day 3, load time ${load} min, scale-down window ${windowMin} min. Reactive leaves ${fmt(sums.reactive.unserved_million_tokens, 3)} million tokens unserved; forecast-led leaves ${fmt(sums.predictive.unserved_million_tokens, 3)}.`}>
      {Array.from({ length: maxY / 5 + 1 }, (_, i) => i * 5).map(v => <g key={v}>
        <line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="#2e2e2e" />
        <Label x={L - 6} y={y(v) + 5} anchor="end" fill={HUE.muted}>{v}</Label>
      </g>)}
      <defs><pattern id="as-unserved-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" stroke={HUE.short} strokeWidth="2.5" /></pattern></defs>
      {shortfall('reactive')}
      {shortfall('predictive')}
      <path d={demandPath} fill="none" stroke={HUE.demand} strokeWidth="1.6" />
      {forecastPath && <path d={forecastPath} fill="none" stroke={HUE.predictive} strokeWidth="1.5" strokeDasharray="1.5 4" strokeLinecap="round" opacity="0.95" />}
      <path d={step(runs.reactive.ready)} fill="none" stroke={HUE.reactive} strokeWidth="2.5" />
      <path d={step(runs.predictive.ready)} fill="none" stroke={HUE.predictive} strokeWidth="2.5" strokeDasharray="8 6" />
      <line x1={L} x2={R} y1={B} y2={B} stroke={HUE.line} />
      {ticksAt.map((t, i) => <g key={t}>
        <line x1={x(t)} x2={x(t)} y1={B} y2={B + 5} stroke={HUE.line} />
        <Label x={x(t)} y={B + 22} anchor={i === 0 ? 'start' : t === end ? 'end' : 'middle'} fill={HUE.muted}>{clock(t)}</Label>
      </g>)}
      <Label x={L} y={H - 4} fill={HUE.muted}>day 3; vertical axis k tok/s</Label>
    </Figure>
    <FlowControls>
      <FlowChoice label="Show" value={view} onChange={setView}
        options={[['surge', '09:00 surge'], ['burst', '14:20 burst'], ['day', 'whole day']]} />
      <FlowSlider name="Load time (min)" value={load} min={1} max={15} step={1} onChange={setLoad} format={v => String(v)} />
      <FlowSlider name="Scale-down window (min)" value={windowMin} min={0} max={60} step={5} onChange={setWindow} format={v => String(v)} />
    </FlowControls>
    <ul className="as-readout-list" aria-live="polite">
      {POLICIES.map(([p, name]) => <li key={p}>
        {`${name[0].toUpperCase()}${name.slice(1)}: `}<strong>{fmt(sums[p].gpu_hours, 2)} GPU-hours</strong>{' rented; '}
        <strong>{fmt(sums[p].unserved_million_tokens, 3)} million tokens</strong>{' unserved over '}
        <strong>{sums[p].short_minutes} min</strong>{'; '}<strong>{sums[p].replica_starts}</strong>{` replica start${sums[p].replica_starts === 1 ? '' : 's'}.`}
      </li>)}
    </ul>
  </section>;
}

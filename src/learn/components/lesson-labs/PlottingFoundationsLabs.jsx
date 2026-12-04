import { useState } from "react";
import { Investigation } from "./LessonInvestigation.jsx";
import { coordinateModel, histogramModel, histogramValues, intervalModel } from "../../data/plotting-foundations-model";

const SELECTED = "#e5bc63", NEUTRAL = "#a9a395", COPY = "#8fb8ff";

export function PlotCoordinateLab() {
  const [view, setView] = useState('full'),
    [selected, setSelected] = useState(0);
  const model = coordinateModel(view),
    point = model.points[selected];
  const ticks = model.scale === 'log' ? [1, 10, 100] : [model.min, (model.min + model.max) / 2, model.max];
  const position = value => 235 - 190 * (model.scale === 'log' ? (Math.log10(value) - Math.log10(model.min)) / (Math.log10(model.max) - Math.log10(model.min)) : (value - model.min) / (model.max - model.min));
  return <Investigation id="plot-coordinates" kicker="DATA → SCALE → POSITION" title="Can a point move without its measurement changing?">
    <svg className="nt-diagram" viewBox="0 0 360 290" role="img" aria-label={`Dot plot of 10 and 20 milliseconds on a ${model.scale} axis from ${model.min} to ${model.max}`}>
      <rect x="58" y="32" width="280" height="214" fill="#14130f" stroke="#4b4333" /><text x="60" y="20" className="nt-small">Axes: one plotting panel · time (ms)</text>
      {ticks.map(t => <g key={t}><line x1="60" x2="332" y1={position(t)} y2={position(t)} stroke="#39382f" /><text x="48" y={position(t) + 5} textAnchor="end">{t}</text></g>)}
      {model.points.map((p, i) => <g key={i}><line x1="61" x2={155 + i * 112} y1={position(p.value)} y2={position(p.value)} stroke={selected === i ? SELECTED : '#82775f'} strokeDasharray="4 5" /><circle cx={155 + i * 112} cy={position(p.value)} r={selected === i ? 9 : 6} fill={selected === i ? SELECTED : NEUTRAL} /><text x={155 + i * 112} y="270" textAnchor="middle">{i ? 'B' : 'A'}</text></g>)}
    </svg>
    <div className="nt-controls"><label>Axis mapping<select value={view} onChange={e => setView(e.target.value)}><option value="full">Linear: 0 to 30 ms</option><option value="zoom">Zoom: 9 to 21 ms</option><option value="log">Log: 1 to 100 ms</option></select></label><label>Trace measurement<select value={selected} onChange={e => setSelected(Number(e.target.value))}><option value="0">A: 10 ms</option><option value="1">B: 20 ms</option></select></label></div>
    <p className="nt-feedback" aria-live="polite"><strong>Source value: {point.value} ms.</strong> {model.scale === 'linear' ? `(${point.value} − ${model.min}) ÷ (${model.max} − ${model.min})` : `(log₁₀ ${point.value} − log₁₀ ${model.min}) ÷ (log₁₀ ${model.max} − log₁₀ ${model.min})`} = {point.fraction.toFixed(3)} of the panel height from its lower limit. {model.scale === 'log' ? 'Equal ratios occupy equal distances.' : 'Equal differences occupy equal distances.'}</p>
    <button type="button" onClick={() => {
      setView('full');
      setSelected(0);
    }}>Reset mapping</button>
  </Investigation>;
}

const niceTicks = (max, density) => {
  const step = density ? (max > 0.2 ? 0.1 : 0.05) : (max > 4 ? 2 : 1);
  const top = (Math.floor(max / step + 1e-9) + 1) * step;
  const ticks = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(+v.toFixed(2));
  return { top, ticks };
};

export function PlotHistogramLab() {
  const [layout, setLayout] = useState('three'),
    [density, setDensity] = useState(false),
    [selected, setSelected] = useState(0);
  const bins = histogramModel(layout, density),
    bin = bins[Math.min(selected, bins.length - 1)];
  const { top, ticks } = niceTicks(Math.max(...bins.map(b => b.height)), density);
  const x = v => 48 + v * 29, y = v => 218 - 175 * v / top;
  const edges = [...bins.map(b => b.lo), bins[bins.length - 1].hi];
  return <Investigation id="plot-histogram" kicker="OBSERVATIONS → BINS → AREA" title="Does a taller bin always contain more observations?">
    <svg className="nt-diagram" viewBox="0 0 360 296" role="img" aria-label={`${density ? 'Density' : 'Count'} histogram; selected bin ${bin.lo} to ${bin.hi} contains ${bin.count} of six observations`}>
      <text x="48" y="24">{density ? 'Density (1/ms)' : 'Count'}</text>
      <line x1="48" x2="48" y1={y(top)} y2="218" stroke="#a49a84" />
      {ticks.map(v => <g key={v}><line x1="43" x2="48" y1={y(v)} y2={y(v)} stroke="#a49a84" /><text x="40" y={y(v) + 5} textAnchor="end" className="nt-small">{density ? v.toFixed(2) : v}</text></g>)}
      {bins.map(b => <g key={b.lo}><rect x={x(b.lo)} y={y(b.height)} width={b.width * 29} height={218 - y(b.height)} fill={b === bin ? '#8e7138' : '#3d3a33'} stroke="#d9c18a" /><text x={x(b.lo + b.width / 2)} y={y(b.height) - 8} textAnchor="middle">n={b.count}</text></g>)}
      <line x1="48" x2="338" y1="218" y2="218" stroke="#a49a84" />
      {edges.map((e, i) => { const low = i > 0 && i % 2 === 0 && x(e) - x(edges[i - 1]) < 36; return <g key={e}><line x1={x(e)} x2={x(e)} y1="218" y2={low ? 246 : 224} stroke="#a49a84" /><text x={x(e)} y={low ? 264 : 244} textAnchor="middle">{e}</text></g>; })}
      <text x="240" y="288" textAnchor="middle">Latency (ms)</text>
    </svg>
    <div className="nt-controls"><label>Bin edges<select value={layout} onChange={e => {
          setLayout(e.target.value);
          setSelected(0);
        }}><option value="three">0, 3, 6, 10 ms</option><option value="two">0, 2, 10 ms</option><option value="narrow">0, 1.5, 2.5, 10 ms</option></select></label><label>Rectangle height<select value={String(density)} onChange={e => setDensity(e.target.value === 'true')}><option value="false">Observation count</option><option value="true">Probability density (1/ms)</option></select></label><label>Trace bin<select value={bins.indexOf(bin)} onChange={e => setSelected(Number(e.target.value))}>{bins.map((b, i) => <option key={b.lo} value={i}>{b.lo} to {b.hi} ms</option>)}</select></label></div>
    <p>Source observations: {histogramValues.map((value, i) => <span className="nt-chip" key={i} style={{
        borderColor: bin.indices.includes(i) ? '#e5bd66' : '#454033',
        color: bin.indices.includes(i) ? '#f0cc79' : '#aaa293'
      }}>{value}{bin.indices.includes(i) ? ' ↓' : ''}</span>)}</p>
    <p className="nt-feedback" aria-live="polite">{bin.count} observations ÷ 6 total = {bin.mass.toFixed(3)} of the sample. {density ? <>Height = {bin.count} ÷ (6 × {bin.width}) = {bin.height.toFixed(3)} per ms. Area = height × {bin.width} ms = {bin.mass.toFixed(3)}.</> : <>Count height = {bin.height}; with unequal widths, rectangle areas in this mode are not fractions of the sample.</>}</p>
    <button type="button" onClick={() => {
      setLayout('three');
      setDensity(false);
      setSelected(0);
    }}>Reset histogram</button><p className="lesson-note">Bins include the lower edge and exclude the upper edge, except the last upper edge is included. Repeated values are separate observations. All six points lie inside these edges; other edges could exclude data.</p>
  </Investigation>;
}

export function PlotIntervalLab() {
  const [kind, setKind] = useState('sd'),
    [repeated, setRepeated] = useState(false);
  const model = intervalModel(kind, repeated),
    x = v => 34 + (v - 8) * 36;
  return <Investigation id="plot-interval" kicker="LABEL THE QUANTITY, NOT JUST THE BAR" title="Same points and mean: why did the interval shrink?">
    <svg className="nt-diagram" viewBox="0 0 360 272" role="img" aria-label={`Mean ${model.mean}, ${kind} interval ${model.low.toFixed(3)} to ${model.high.toFixed(3)}, ${model.n} rows`}>
      <text x="24" y="23">Individual recorded values</text>
      {model.values.map((v, i) => i >= 3
        ? <circle key={i} cx={x(v)} cy="77" r="5.5" fill="none" stroke={COPY} strokeWidth="2" />
        : <circle key={i} cx={x(v)} cy="55" r="6" fill="#e3b963" />)}
      <text x="270" y="60" className="nt-small">runs</text>
      {repeated && <text x="270" y="82" className="nt-small" style={{ fill: COPY }}>copies</text>}
      <line x1={x(model.low)} x2={x(model.high)} y1="144" y2="144" stroke="#e7c579" strokeWidth="3" />{[model.low, model.high].map(v => <line key={v} x1={x(v)} x2={x(v)} y1="131" y2="157" stroke="#e7c579" strokeWidth="2" />)}<circle cx={x(model.mean)} cy="144" r="7" fill="#e7c579" /><text x="180" y="114" textAnchor="middle">Mean ± {kind.toUpperCase()}</text>
      <line x1="34" x2="322" y1="200" y2="200" stroke="#918b7c" />{[8, 10, 12, 14, 16].map(v => <g key={v}><line x1={x(v)} x2={x(v)} y1="200" y2="207" stroke="#918b7c" /><text x={x(v)} y="229" textAnchor="middle">{v}</text></g>)}<text x="175" y="258" textAnchor="middle">Time (ms)</text>
    </svg>
    <div className="nt-controls"><label>Interval shown<select value={kind} onChange={e => setKind(e.target.value)}><option value="sd">Mean ± sample SD</option><option value="sem">Mean ± SEM</option></select></label><label>Dataset<select value={String(repeated)} onChange={e => setRepeated(e.target.value === 'true')}><option value="false">Three independent-run observations</option><option value="true">Copy the same rows twice</option></select></label></div>
    <p className="nt-feedback" aria-live="polite">n = {model.n}, mean = {model.mean}, sample SD = {model.sd.toFixed(3)}. Half‑width = {model.halfWidth.toFixed(3)} ms; endpoints {model.low.toFixed(3)} and {model.high.toFixed(3)}. {repeated ? <strong>These extra rows are copies. A smaller computed SEM would not establish more independent evidence.</strong> : 'Changing the bar definition leaves the three observed values unchanged.'}</p>
    <button type="button" onClick={() => {
      setKind('sd');
      setRepeated(false);
    }}>Reset interval</button><p className="lesson-note">Neither choice here is labelled a 95% confidence interval. Sample SD uses n−1. Whether independent sampling is justified is a separate scientific question.</p>
  </Investigation>;
}

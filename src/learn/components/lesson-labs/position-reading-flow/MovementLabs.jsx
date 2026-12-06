import { useEffect, useMemo, useRef, useState } from 'react';
import { positionMovementForward } from '../../../data/positional-encoding-models.js';
import { maxDifference } from '../../../data/sequence-tensor-operations.js';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { range } from './PositionFigures.jsx';
import { Canvas, Label, ink, round, textWidth } from './PositionShared.jsx';

const modes = [['none', 'No position'], ['sinusoidal', 'Sinusoidal'], ['learned', 'Learned table'], ['rope', 'RoPE'], ['alibi', 'Symmetric ALiBi']];
const folder = '/learn-code/positional-encodings-sinusoidal-learned-rope-alibi/';

/** Load the trained models named in `wanted` when the lab approaches the screen. */
function useModels(wanted) {
  const ref = useRef(null), [attempt, setAttempt] = useState(0), [state, setState] = useState({ models: null, error: false });
  useEffect(() => {
    const controller = new AbortController();
    const load = () => Promise.all(wanted.map(async mode => {
      const response = await fetch(`${folder}movement-${mode}.json`, { signal: controller.signal });
      if (!response.ok) throw new Error('missing model');
      return [mode, await response.json()];
    })).then(entries => setState({ models: Object.fromEntries(entries), error: false }))
      .catch(() => { if (!controller.signal.aborted) setState({ models: null, error: true }); });
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); load(); } }, { rootMargin: '300px' });
    if (ref.current) observer.observe(ref.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, [attempt, wanted]);
  return { ref, ...state, retry: () => { setState({ models: null, error: false }); setAttempt(value => value + 1); } };
}
function Waiting({ source }) {
  return source.error
    ? <><p role="alert">The trained models could not be loaded.</p><FlowControls><button type="button" onClick={source.retry}>Try again</button></FlowControls></>
    : <p role="status">Loading the trained models…</p>;
}

/** The hand's path. The data measure y from the top of the video, so small y is drawn at the top. The first sample is the filled circle, the last the filled square. */
function Path({ points, reference, selected, shares, label }) {
  const layout = (width, fs) => { const size = Math.min(width - 4 * fs, 21 * fs); return { size, left: 2.6 * fs, top: 0.8 * fs, height: size + 5 * fs }; };
  // Zoom to the recorded path, with the same scale on both axes.
  const all = [...points, ...reference], low = [0, 1].map(a => Math.min(...all.map(p => p[a]))), high = [0, 1].map(a => Math.max(...all.map(p => p[a])));
  const extent = Math.max(0.2, high[0] - low[0], high[1] - low[1]) * 1.16, mid = [0, 1].map(a => (low[a] + high[a]) / 2);
  return <Canvas label={label} layout={layout}>{({ size, left, top, fs }) => {
    const x = p => left + size * ((p[0] - mid[0]) / extent + 0.5), y = p => top + size * (0.5 + (p[1] - mid[1]) / extent), line = rows => rows.map(p => `${x(p)},${y(p)}`).join(' ');
    const first = points[0], last = points[44];
    return <g>
      <rect x={left} y={top} width={size} height={size} fill="none" stroke={ink.axis} />
      <polyline points={line(reference)} fill="none" stroke={ink.axis} strokeDasharray="4 4" strokeWidth="1.6" />
      <polyline points={line(points)} fill="none" stroke={ink.input} strokeWidth="2.2" />
      {shares && points.map((p, i) => <circle key={i} cx={x(p)} cy={y(p)} r={38 * Math.sqrt(shares[i])} fill={ink.computed} fillOpacity=".4" />)}
      <circle cx={x(first)} cy={y(first)} r="5.5" fill="#fff" /><rect x={x(last) - 5} y={y(last) - 5} width="10" height="10" fill="#fff" />
      <circle cx={x(points[selected])} cy={y(points[selected])} r="9.5" fill="none" stroke={ink.param} strokeWidth="2.6" />
      <Label x={left} y={top + size + 1.6 * fs} fill={ink.muted}>across: x</Label>
      <Label x={left} y={top + size + 3 * fs} fill={ink.muted}>down: y</Label>
      <circle cx={left + textWidth('across: x', fs) + 2 * fs} cy={top + size + 1.25 * fs} r="5.5" fill="#fff" /><Label x={left + textWidth('across: x', fs) + 2.9 * fs} y={top + size + 1.6 * fs}>first</Label>
      <rect x={left + textWidth('across: x', fs) + 2 * fs - 5} y={top + size + 2.65 * fs - 5} width="10" height="10" fill="#fff" /><Label x={left + textWidth('across: x', fs) + 2.9 * fs} y={top + size + 3 * fs}>last</Label>
    </g>;
  }}</Canvas>;
}

const best = row => row.indexOf(Math.max(...row)) + 1;
const allModes = modes.map(([mode]) => mode), ropeOnly = ['rope'];
export function MovementLab() {
  const source = useModels(allModes), [order, setOrder] = useState('recorded'), [sample, setSample] = useState(35), [edits, setEdits] = useState({});
  const recorded = source.models?.rope.points, now = edits[sample] ?? recorded?.[sample];
  const data = useMemo(() => {
    if (!source.models) return null;
    const points = recorded.map((p, i) => edits[i] ?? p), ids = range(45), back = [...ids].reverse();
    const rows = order === 'recorded' ? points : back.map(i => points[i]), positions = order === 'stored' ? back : ids;
    return { points: rows, marked: order === 'recorded' ? sample : 44 - sample, results: modes.map(([mode, name]) => {
      const model = source.models[mode], before = model.baseline.logits, after = positionMovementForward(model, rows, positions).logits;
      return { name, change: maxDifference(after, before), from: best(before), to: best(after) };
    }) };
  }, [source.models, recorded, order, sample, edits]);
  const top = data ? Math.max(8, ...data.results.map(r => r.change)) : 8;
  const set = axis => value => setEdits(old => ({ ...old, [sample]: axis ? [now[0], value] : [value, now[1]] }));
  return <div ref={source.ref}><FlowLab id="position-movement" label="Edit one recorded movement and compare five trained models">
    {!data ? <Waiting source={source} /> : <>
      <Path points={data.points} reference={recorded} selected={data.marked} label="The recorded hand path, dashed, and the path the models read." />
      <Canvas label="Largest change among the 15 class scores of each model, with its predicted class before and after the edit." layout={(width, fs) => ({ w: Math.min(width, 52 * fs), height: 5 * 2.3 * fs })}>
        {({ w, fs }) => data.results.map((r, i) => <g key={r.name}>
          <Label x={0} y={i * 2.3 * fs + fs}>{`${r.name}: ${r.from} → ${r.to}`}</Label>
          <Label x={w} y={i * 2.3 * fs + fs} anchor="end" fill={ink.computed}>{r.change < 0.0005 ? '0.000' : round(r.change, 3)}</Label>
          <rect x={0} y={(i * 2.3 + 1.4) * fs} width={w} height={0.5 * fs} fill={ink.fill} /><rect x={0} y={(i * 2.3 + 1.4) * fs} width={w * r.change / top} height={0.5 * fs} fill={ink.computed} />
        </g>)}
      </Canvas>
      <FlowControls>
        <FlowChoice label="Order" value={order} onChange={setOrder} options={[['recorded', 'Recorded'], ['stored', 'Stored backwards'], ['moved', 'Path reversed']]} />
        <FlowSlider name="Sample" value={sample + 1} min={1} max={45} step={1} onChange={value => setSample(value - 1)} />
        <FlowSlider name="Its x" value={now[0]} min={0} max={1} step={0.01} onChange={set(0)} format={value => round(value, 3)} />
        <FlowSlider name="Its y (down)" value={now[1]} min={0} max={1} step={0.01} onChange={set(1)} format={value => round(value, 3)} />
        <button type="button" onClick={() => { setEdits({}); setOrder('recorded'); }}>Undo edits</button>
      </FlowControls>
      <FlowReadout>{data.results.every(r => r.change < 0.0005) ? 'No model’s scores changed.' : <>Scores changed in: <strong>{data.results.filter(r => r.change >= 0.0005).map(r => r.name).join(', ')}</strong>.</>}</FlowReadout>
    </>}
  </FlowLab></div>;
}

export function AttentionLab() {
  const source = useModels(ropeOnly), [sample, setSample] = useState(35), [head, setHead] = useState(0), model = source.models?.rope;
  const trace = useMemo(() => (model ? positionMovementForward(model, model.points, model.positions).heads : null), [model]);
  const shares = trace?.[head].attention[sample], top = shares ? shares.indexOf(Math.max(...shares)) : 0;
  return <div ref={source.ref}><FlowLab id="position-attention" label="Where one sample of the RoPE model attends">
    {!trace ? <Waiting source={source} /> : <>
      <Path points={model.points} reference={model.points} selected={sample} shares={shares} label={`Attention shares of sample ${sample + 1} over the 45 samples; disk area is proportional to the share.`} />
      <FlowControls>
        <FlowSlider name="Reading sample" value={sample + 1} min={1} max={45} step={1} onChange={value => setSample(value - 1)} />
        <FlowChoice label="Head" value={head} onChange={setHead} options={[[0, '1'], [1, '2']]} />
      </FlowControls>
      <FlowReadout>Sample {sample + 1} gives its largest share, <strong>{round(shares[top], 4)}</strong>, to sample <strong>{top + 1}</strong>. An even split would be {round(1 / 45, 4)}.</FlowReadout>
    </>}
  </FlowLab></div>;
}

import React, { useEffect, useRef, useState, useId } from 'react';
import { FlowLab, FlowControls, FlowReadout, FlowChoice } from '../LessonFlow.jsx';
import { Drawing, Plot, Line, Table, Bars, Matrix, Digit, number, adaptiveNumber, hues } from './ManifoldDrawing.jsx';
import { GaussianLanes, GaussianChains } from './ManifoldOperationObjects.jsx';
import { useClearLabels } from './label-placement.js';
import { ids, uPoints, radiusGraph, shortestPath, gaussianRow, studentState, initialY, tsneStep, pairCost, auditQuery, fixedP } from './manifold-models.mjs';
import { digitRows, savedLayouts, layoutNames, layoutLabel, sourceRow, sourceIdScores } from './manifold-data.js';
// Every lab reads in this order: its drawing, the controls that change it, the live
// readout, then any tables and secondary drawings.
export function ExactControl({
  name,
  value,
  setValue,
  min,
  max,
  step = 'any'
}) {
  const [draft, setDraft] = useState(String(value)),
    [error, setError] = useState('');
  const host = useRef(null);
  useEffect(() => {
    setDraft(String(value));
    setError('');
  }, [value]);
  useEffect(() => {
    const lab = host.current?.closest('.flow-lab');
    const reset = () => {
      setDraft(String(value));
      setError('');
    };
    lab?.addEventListener('manifold-reset', reset);
    return () => lab?.removeEventListener('manifold-reset', reset);
  }, [value]);
  const edit = text => {
    setDraft(text);
    const parsed = Number(text.replace('−', '-'));
    if (!text.trim() || !Number.isFinite(parsed) || parsed < min || parsed > max) {
      setError(`Enter a finite ${name} from ${min} to ${max}. The last valid state remains visible.`);
    } else {
      setError('');
      setValue(parsed);
    }
  };
  // Compact: name, current value and exact entry on one line, the slider below.
  return <div ref={host} className="manifold-exact"><div className="manifold-exact-head"><label><span>{name}</span> <input aria-label={`Exact ${name}, from ${min} to ${max}`} aria-invalid={error ? true : undefined} type="text" inputMode="decimal" value={draft} onChange={event => edit(event.target.value)} /></label><span className="manifold-exact-range">{min} to {max}</span></div><input aria-label={`${name} slider`} type="range" value={value} min={min} max={max} step={step} onChange={event => {
        setDraft(event.target.value);
        setError('');
        setValue(Number(event.target.value));
      }} />{error && <p role="alert">{error}</p>}</div>;
}
const Reset = ({
  onClick
}) => <button type="button" onClick={event => {
  onClick();
  event.currentTarget.closest('.flow-lab')?.dispatchEvent(new Event('manifold-reset'));
}}>Reset</button>;
export function GraphView({
  points = uPoints,
  radius = 1,
  start = 0,
  end = 6,
  traceCount = 0,
  showRouteAnnotations = false,
  controls = null,
  note = null
}) {
  const built = radiusGraph(points, radius),
    route = shortestPath(built.graph, start, end);
  const initial = {
    distance: points.map((_, i) => i === start ? 0 : Infinity),
    previous: points.map(() => null),
    settled: []
  };
  const trace = traceCount && route.trace.length ? route.trace[Math.min(traceCount, route.trace.length) - 1] : initial;
  const traceTitle = trace === initial ? 'Before relaxation: only the start has a finite distance' : `After settling ${ids[trace.vertex]}`;
  // B's name sits above-left so the distance annotation below-left of each left-column vertex stays clear.
  const graphPoints = points.map(([x, y], i) => ({
    x,
    y,
    id: ids[i],
    selected: i === start || i === end,
    ...(i === 1 ? { dx: -25, dy: -10 } : {})
  }));
  const predecessors = trace.previous.flatMap((a, b) => {
    if (a === null) return [];
    const [x, y] = points[a],
      [u, v] = points[b],
      length = Math.hypot(u - x, v - y);
    if (length === 0) return []; // The table retains a zero-length edge; no direction exists.
    return [[x + .1 * (u - x) / length, y + .1 * (v - y) / length, u - .14 * (u - x) / length, v - .14 * (v - y) / length, hues[1]]];
  });
  const distanceLabel = (x, y, [u, v], text, key, fill) => <text key={key} x={x(u) + (u <= 0 ? -12 : 12)} y={y(v) + 20} textAnchor={u <= 0 ? 'end' : 'start'} fill={fill}>{text}</text>;
  return <>
    <Drawing caption={`Radius ${number(radius)}: amber route ${route.path.length ? route.path.map(i => ids[i]).join(' → ') : 'absent'}.`}>
      <Plot points={graphPoints} edges={built.edges} path={route.path} ticks={[0, 1, 2]} caption="Edges drawn at their measured lengths" domain={[-1, 3, -1, 3]}>
        {({
          x,
          y
        }) => showRouteAnnotations && <>
          <line x1={x(0)} y1={y(0)} x2={x(2)} y2={y(0)} stroke={hues[2]} strokeDasharray="5 4" />
          <text x={x(1)} y={y(0) + 48} textAnchor="middle" fill={hues[2]}>AG chord 2 · excluded at ε = 1</text>
          {points.map((p, i) => distanceLabel(x, y, p, `d = ${number(route.distance[i])}`, i, hues[0]))}
        </>}
      </Plot>
    </Drawing>
    {controls}
    <FlowReadout>From {ids[start]} to {ids[end]}: <strong>{number(route.length)}</strong>; components {route.components.map(c => `{${c.map(i => ids[i]).join(', ')}}`).join(' ')}.{note && <> {note}</>}</FlowReadout>
    {(showRouteAnnotations || traceCount > 0) && <Drawing caption={`${traceTitle}. Blue arrows point from the current predecessor to the vertex it reached; ∞ marks an unreached vertex.`}>
      <Plot points={graphPoints} edges={built.edges} arrows={predecessors} ticks={[0, 1, 2]} domain={[-1, 3, -1, 3]} caption={traceTitle}>
        {({
          x,
          y
        }) => points.map((p, i) => distanceLabel(x, y, p, number(trace.distance[i]), i))}
      </Plot>
    </Drawing>}
    <Table caption="All admitted edges and lengths" headers={['edge', 'length']} rows={built.edges.map(([a, b, d]) => [`${ids[a]}–${ids[b]}`, number(d)])} />
    <Table caption={`${traceTitle}: cumulative distances and predecessors`} headers={['vertex', 'tentative distance', 'predecessor', 'settled']} rows={ids.map((id, i) => [id, number(trace.distance[i]), trace.previous[i] === null ? '—' : ids[trace.previous[i]], trace.settled.includes(i) ? 'yes' : 'no'])} />
  </>;
}
export function RadiusLab() {
  const [radius, setRadius] = useState(1),
    [trace, setTrace] = useState(0);
  const change = value => {
    setRadius(value);
    setTrace(0);
  };
  return <FlowLab id="L1" label="Change the radius and trace a route"><GraphView radius={radius} traceCount={trace} controls={<FlowControls><ExactControl name="Radius ε" value={radius} setValue={change} min={0} max={2.5} /><button type="button" onClick={() => setTrace(n => Math.min(7, n + 1))}>Step relaxation</button><Reset onClick={() => {
        change(1);
      }} /></FlowControls>} note="Changing the radius restarts the relaxation trace." /></FlowLab>;
}
export function BridgeLab() {
  const [position, setPosition] = useState([1, 2]);
  const points = uPoints.map((p, i) => i === 3 ? position : p);
  return <FlowLab id="L2" label="Move only vertex D"><GraphView points={points} controls={<FlowControls>{['x', 'y'].map((axis, i) => <ExactControl key={axis} name={`D ${axis}`} value={position[i]} setValue={value => setPosition(p => p.map((v, j) => j === i ? value : v))} min={-1} max={3} />)}<Reset onClick={() => setPosition([1, 2])} /></FlowControls>} note={`D is at (${number(position[0])}, ${number(position[1])}); the radius stays 1 and every other vertex stays fixed. A disconnected route keeps its ∞.`} /></FlowLab>;
}
export function EndpointLab() {
  const [start, setStart] = useState(0),
    [end, setEnd] = useState(6),
    [trace, setTrace] = useState(0);
  return <FlowLab id="L3" label="Choose the route endpoints"><GraphView start={start} end={end} traceCount={trace} controls={<FlowControls>{[['Start', start, setStart], ['End', end, setEnd]].map(([name, value, setter]) => <label key={name}>{name} <select aria-label={`${name} vertex`} value={value} onChange={event => {
          setter(Number(event.target.value));
          setTrace(0);
        }}>{ids.map((id, i) => <option value={i} key={id}>{id}</option>)}</select></label>)}<button type="button" onClick={() => setTrace(n => Math.min(7, n + 1))}>Step relaxation</button><Reset onClick={() => {
        setStart(0);
        setEnd(6);
        setTrace(0);
      }} /></FlowControls>} /></FlowLab>;
}
export function GaussianView({
  distances,
  sigma,
  controls = null,
  selected
}) {
  const row = gaussianRow(distances, sigma);
  return <><Drawing caption="Arrow width = selection probability."><Line values={[0, ...distances]} labels={['A', 'B', 'C', 'D']} colors={hues.slice(0, 4)} caption="Input distance ruler from A" /><GaussianLanes row={row} distances={distances} selected={selected} /></Drawing>
    {controls}
    <FlowReadout>Entropy <strong>{adaptiveNumber(row.entropy, 9)}</strong> bits; effective count (perplexity) <strong>{number(row.perplexity)}</strong>. Raw sum {row.rawSum === 0 ? '0 (underflow)' : adaptiveNumber(row.rawSum, 9)}; shifted sum {adaptiveNumber(row.shiftedSum, 9)}; log raw normalizer {adaptiveNumber(row.logShift + Math.log(row.shiftedSum), 9)}. Self probability is exactly 0 by exclusion.</FlowReadout>
    <Bars values={row.probabilities} labels={['B', 'C', 'D']} colors={hues.slice(1, 4)} format={value => adaptiveNumber(value, 9)} caption="Normalized conditional row" />
    <div className="manifold-interval" aria-label="Complete probability interval from zero to one; coloured key follows">{row.probabilities.map((p, i) => <span key={ids[i + 1]} style={{
        width: `${p * 100}%`,
        background: hues[i + 1]
      }} />)}</div>
    <ul className="manifold-key">{row.probabilities.map((p, i) => <li key={ids[i + 1]} style={{ color: hues[i + 1] }}>{ids[i + 1]}: {adaptiveNumber(p, 9)} · interval [{adaptiveNumber(row.probabilities.slice(0, i).reduce((a, b) => a + b, 0), 9)}, {adaptiveNumber(row.probabilities.slice(0, i + 1).reduce((a, b) => a + b, 0), 9)}]</li>)}</ul>
    <p>The complete interval runs from 0 to 1; the key names even a branch too narrow to print inside it. Tiny nonzero values use scientific notation. A displayed numerical underflow is distinct from the exact excluded self probability 0; finite positive-width candidate exponentials are mathematically positive. Floating-point interval endpoints can coincide when a probability is too small to change their accumulated sum.</p>
    <p>Stable normalization subtracts the largest log weight ({adaptiveNumber(row.logShift)}) before exponentiation. Mathematically, every raw weight equals exp({adaptiveNumber(row.logShift)}) times its shifted weight. That same common factor cancels from numerator and denominator. We compute the shifted exponential directly from the distance difference; we never divide two underflowed raw zeros.</p>
    <GaussianChains row={row} distances={distances} />
    <Table caption="Every row operation; underflow is numerical, not exclusion" headers={['candidate', 'distance', 'log raw', 'raw exponential', 'shifted exponential', 'probability', '−p log₂ p']} rows={distances.map((d, i) => [ids[i + 1], number(d), adaptiveNumber(row.logWeights[i]), row.raw[i] === 0 ? '0 (underflow)' : adaptiveNumber(row.raw[i], 9), row.shifted[i] === 0 ? '0 (underflow)' : adaptiveNumber(row.shifted[i], 9), row.probabilities[i] === 0 ? '0 (underflow)' : adaptiveNumber(row.probabilities[i], 9), adaptiveNumber(row.contributions[i], 9)])} /></>;
}
export function WidthLab() {
  const [sigma, setSigma] = useState(1);
  return <FlowLab id="L4" label="Change the Gaussian width"><GaussianView distances={[1, 2, 3]} sigma={sigma} controls={<FlowControls><ExactControl name="Width σ" value={sigma} setValue={setSigma} min={.1} max={3} /><Reset onClick={() => setSigma(1)} /></FlowControls>} /></FlowLab>;
}
export function DistanceRowLab() {
  const [distances, setDistances] = useState([1, 2, 3]),
    [selected, setSelected] = useState(0),
    [sigma, setSigma] = useState(1);
  return <FlowLab id="L5" label="Edit one candidate distance"><GaussianView distances={distances} sigma={sigma} selected={selected} controls={<FlowControls><FlowChoice label="Candidate" value={selected} options={[[0, 'B'], [1, 'C'], [2, 'D']]} onChange={setSelected} /><ExactControl key={selected} name="Candidate distance" value={distances[selected]} setValue={value => setDistances(d => d.map((v, i) => i === selected ? value : v))} min={0} max={6} /><ExactControl name="Width σ" value={sigma} setValue={setSigma} min={.1} max={3} /><Reset onClick={() => {
        setDistances([1, 2, 3]);
        setSelected(0);
        setSigma(1);
      }} /></FlowControls>} /></FlowLab>;
}
export function NormalizationView({
  coordinate = 3,
  controls = null
}) {
  const state = studentState([0, 1, coordinate]);
  return <><Drawing caption="Both orientations of every off-diagonal pair contribute to Z."><Line values={[0, 1, coordinate]} labels={['A', 'B', 'C']} caption="Map ruler" /></Drawing>{controls}<FlowReadout>The AB numerator stays .5; ordered total Z is <strong>{number(state.z)}</strong>, so Q<sub>AB</sub> is <strong>{number(state.q[0][1])}</strong>.</FlowReadout><Matrix values={state.kernel} labels={['A', 'B', 'C']} caption="All Student kernels, self zero" /><Matrix values={state.q} labels={['A', 'B', 'C']} caption="Ordered joint Q" /></>;
}
export function NormalizationLab() {
  const [coordinate, setCoordinate] = useState(3);
  return <FlowLab id="L6" label="Move C in a normalized map"><NormalizationView coordinate={coordinate} controls={<FlowControls><ExactControl name="C coordinate" value={coordinate} setValue={setCoordinate} min={-2} max={5} /><Reset onClick={() => setCoordinate(3)} /></FlowControls>} /></FlowLab>;
}
export function ForceView({
  y = initialY,
  selected = 0,
  before,
  bound = 4,
  controls = null,
  note = null
}) {
  const state = studentState(y);
  return <><Drawing caption="Hollow: before the last step; filled: now."><Line values={y} labels={ids.slice(0, 4)} compared={before} selected={controls ? selected : undefined} bound={Math.max(bound, ...(before || []).map(Math.abs))} caption={`One shared ruler, ±${bound}; ringed: selected ${ids[selected]}`} /></Drawing>{controls}<FlowReadout>Selected {ids[selected]} has current coordinate <strong>{number(y[selected], 9)}</strong>. Current KL is <strong>{number(state.cost, 9)}</strong>; negative-gradient vector [{state.displacement.map(v => number(v, 9)).join(', ')}].{note && <> {note}</>}</FlowReadout><Table caption={`Negative-gradient contributions at ${ids[selected]}`} headers={['other', 'P', 'Q', 'kernel', 'Δ', '−4(P−Q)tΔ']} rows={y.flatMap((v, j) => j === selected ? [] : [[ids[j], number(fixedP[selected][j]), number(state.q[selected][j]), number(state.kernel[selected][j]), number(y[selected] - v), number(state.contributions[selected][j], 9)]])} /><Matrix values={state.q} labels={ids.slice(0, 4)} caption="Complete current Q, ordered normalization" /></>;
}
export function ForceStepLab() {
  const [state, setState] = useState({
      y: [...initialY],
      bound: 4,
      before: undefined,
      shift: 0
    }),
    [selected, setSelected] = useState(0),
    [rate, setRate] = useState(.5),
    [error, setError] = useState(''),
    [revision, setRevision] = useState(0);
  const reset = () => {
    setState({
      y: [...initialY],
      bound: 4,
      before: undefined,
      shift: 0
    });
    setSelected(0);
    setRate(.5);
    setError('');
    setRevision(n => n + 1);
  };
  const step = () => {
    try {
      if (rate === 0) {
        setError('');
        return;
      }
      setState(tsneStep(state.y, rate, state.bound));
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  };
  const controls = <FlowControls><button type="button" onClick={step}>Step</button><Reset onClick={reset} /><FlowChoice label="Selected point" value={selected} options={ids.slice(0, 4).map((id, i) => [i, id])} onChange={setSelected} /><ExactControl key={`coordinate-${selected}-${revision}`} name="Current x" value={state.y[selected]} min={-state.bound} max={state.bound} setValue={value => {
        setState(s => ({
          ...s,
          y: s.y.map((v, i) => i === selected ? value : v)
        }));
        setError('');
      }} /><ExactControl key={`rate-${revision}`} name="Learning rate" value={rate} min={0} max={100} setValue={setRate} />{error && <p role="alert">{error}</p>}</FlowControls>;
  return <FlowLab id="L7" label="Take a simultaneous t-SNE step"><ForceView {...state} selected={selected} controls={controls} note={`Editor bounds are −${state.bound} to ${state.bound}. A positive step subtracts the centroid ${number(state.shift, 12)}; rate 0 changes neither coordinates nor centroid.`} />{state.before && <Table caption="Full simultaneous before/after state" headers={['ID', 'before', 'current']} rows={state.y.map((v, i) => [ids[i], number(state.before[i], 9), number(v, 9)])} />}</FlowLab>;
}
export function UnionView({
  first = .5,
  second = .25,
  controls = null
}) {
  const union = first + second - first * second;
  return <><Drawing caption="One pair, two directed strengths."><Plot points={[{
        x: 0,
        y: 0,
        id: 'i'
      }, {
        x: 2,
        y: 0,
        id: 'j'
      }]} arrows={[[0, .2, 2, .2, hues[0]], [2, -.2, 0, -.2, hues[1]]]} caption="Same physical pair, distance 2">{({ x, y }) => <><text x={x(1)} y={y(.2) - 16} textAnchor="middle" fill={hues[0]}>i→j {number(first)}</text><text x={x(1)} y={y(-.2) + 30} textAnchor="middle" fill={hues[1]}>j→i {number(second)}</text></>}</Plot></Drawing>{controls}<FlowReadout>Union {number(first)} + {number(second)} − {number(first * second)} = <strong>{number(union)}</strong>; arithmetic mean <strong>{number((first + second) / 2)}</strong>. The union is a membership, not a normalized class probability.</FlowReadout><Bars values={[first, second, first * second, union, (first + second) / 2]} labels={['v(i→j)', 'v(j→i)', 'overlap', 'union', 'mean']} caption="Common membership ruler" /></>;
}
export function UnionLab() {
  const [first, setFirst] = useState(.5),
    [second, setSecond] = useState(.25);
  return <FlowLab id="L8" label="Combine reciprocal memberships"><UnionView first={first} second={second} controls={<FlowControls><ExactControl name="v i→j" value={first} setValue={setFirst} min={0} max={1} /><ExactControl name="v j→i" value={second} setValue={setSecond} min={0} max={1} /><Reset onClick={() => {
        setFirst(.5);
        setSecond(.25);
      }} /></FlowControls>} /></FlowLab>;
}
export function PairView({
  radius = 1,
  controls = null
}) {
  const state = pairCost(radius);
  return <><Drawing caption="Fixed graph strength .625 and the teaching curve a = b = 1; all terms are ideal pair costs in nats."><Line values={[0, radius]} labels={['i', 'j']} caption="Map pair separation" /></Drawing>{controls}<FlowReadout>ν = {number(state.membership)}; total <strong>{number(state.total, 9)}</strong>. Isolated optimum r = {number(state.optimum)}. The r = 0 limit is infinite for this intermediate strength.</FlowReadout><Bars values={[state.attraction, state.repulsion, state.total]} labels={['−w log ν', '−(1−w) log(1−ν)', 'total']} max={Math.max(2, state.total)} suffix=" nats" caption="Complete pair cost" /></>;
}
export function PairLab() {
  const [radius, setRadius] = useState(1);
  return <FlowLab id="L9" label="Inspect the ideal pair cross-entropy"><PairView radius={radius} controls={<FlowControls><ExactControl name="Pair radius" value={radius} setValue={setRadius} min={.05} max={4} /><Reset onClick={() => setRadius(1)} /></FlowControls>} /></FlowLab>;
}
const badges = {
  common: 'C · common',
  missing: 'M · missing from map',
  new: 'N · new in map'
};
export function SavedMapView({
  sourceId = 30,
  k = 10,
  layout = 'tsne-p30-s7',
  overlay = false,
  controls = null
}) {
  const viewId = 'neighbors-' + useId().replaceAll(':', '');
  const coordinates = savedLayouts[layout].coordinates,
    audit = auditQuery(digitRows, coordinates, sourceId, k),
    historical = savedLayouts[layout].metrics[String(k)];
  const common = new Set(audit.common), missing = new Set(audit.missing), introduced = new Set(audit.introduced),
    selected = audit.query;
  const edges = [...audit.input.map(row => [selected, row.i, 0, common.has(row.id) ? 'common' : 'missing']), ...audit.mapped.filter(row => !common.has(row.id)).map(row => [selected, row.i, 0, 'new'])];
  const membership = id => common.has(id) ? 'common' : missing.has(id) ? 'missing' : introduced.has(id) ? 'new' : undefined;
  const name = layoutLabel(layout);
  const recorded = k === 10 && sourceIdScores[layout];
  return <><Drawing><Plot fit points={coordinates.map(([x, y], i) => ({
        x,
        y,
        id: digitRows[i][0],
        selected: i === selected,
        label: i === selected,
        color: i === selected ? hues[0] : overlay ? hues[digitRows[i][1]] : '#7d828a',
        relation: membership(digitRows[i][0])
      }))} edges={edges} foregroundRelations relationPrefix={viewId} caption={`${name}. Amber: source ${sourceId}; rings: C common, M missing (pink, dashed), N new (blue diamond)`} /></Drawing>
    {controls}
    <FlowReadout>Source {sourceId}, k = {k}: <strong>{audit.common.length}/{k} = {number(audit.retention)}</strong> of its input neighbors stay among its map neighbors. Common IDs [{audit.common.join(', ')}]; missing [{audit.missing.join(', ')}]; new [{audit.introduced.join(', ')}].</FlowReadout>
    <p>On the map, a neutral ring and solid link mark a common neighbor (C), a pink dashed ring and link mark an input neighbor missing from the map (M), and a blue diamond marks a map neighbor that is new (N). Class colours never replace these outlines.</p>
    <Table caption={`Collection scores for ${name} at k = ${k} (library ranking)`} headers={['map', 'k', 'R', 'T', 'C']} rows={[[name, k, number(historical.retention), number(historical.trustworthiness), number(historical.continuity)]]} />
    {recorded ? <Table caption="The same collection scores with ties broken by source ID" headers={['map', 'k', 'R', 'T', 'C']} rows={[[name, 10, number(sourceIdScores[layout].retention, 9), number(sourceIdScores[layout].trustworthiness, 9), number(sourceIdScores[layout].continuity, 9)]]} /> : null}
    <p>The local lists break distance ties by source ID. The collection scores T and C use the library's own ranking routine, so tied distances can shift them in the last digits. {recorded ? '' : 'Source-ID collection scores exist at k = 10 for PCA, t-SNE (perplexity 30, seed 7) and UMAP; this selection shows the library scores only. '}Changing a control recomputes the neighbor lists from the saved coordinates; no map is refitted.{overlay ? ' Class hues are a viewing overlay: labels were not inputs to the unsupervised maps, and the printed IDs stay authoritative.' : ''}</p>
    <div className="manifold-thumbs-block"><p>Source {sourceId} and its ranked neighbors. Each badge uses the same sets as the rings on the map; select an image to find its map mark, or a ring to return to its image.</p>
      <div className="manifold-thumbs"><Digit row={sourceRow(sourceId)} title={`Source ${sourceId}`} /></div>
      {[['Input neighbors, closest first', audit.input, 'input'], ['Map neighbors, closest first', audit.mapped, 'map']].map(([title, rows, role]) => <div key={title}><p className="manifold-thumbs-title">{title}</p><div className="manifold-thumbs">{rows.map((row, i) => <a key={row.id} id={`${viewId}-${role}-${row.id}`} href={`#${viewId}-point-${row.id}`} aria-label={`Rank ${i + 1}, source ${row.id}, ${badges[membership(row.id)]}; find its map mark`}><Digit row={sourceRow(row.id)} title={`${i + 1} · ID ${row.id}`} /><strong className={`manifold-membership manifold-membership--${membership(row.id)}`}>{badges[membership(row.id)].split(' · ')[0]}</strong></a>)}</div></div>)}
    </div></>;
}
export function SavedMapLab() {
  const [sourceId, setSourceId] = useState(30),
    [draft, setDraft] = useState('30'),
    [k, setK] = useState(10),
    [layout, setLayout] = useState('tsne-p30-s7'),
    [error, setError] = useState('');
  const edit = text => {
    setDraft(text);
    const value = Number(text);
    if (!text.trim() || !Number.isInteger(value) || !sourceRow(value)) setError('Enter an existing integer source ID. The last valid query remains visible.');else {
      setSourceId(value);
      setError('');
    }
  };
  const controls = <FlowControls><label className="manifold-control">Source ID <input aria-label="Source ID" value={draft} inputMode="numeric" onChange={event => edit(event.target.value)} /></label><FlowChoice label="k" value={k} options={[5, 10, 20].map(v => [v, String(v)])} onChange={setK} /><label className="manifold-control">Saved map <select aria-label="Saved map" value={layout} onChange={event => setLayout(event.target.value)}>{layoutNames.map(name => <option key={name} value={name}>{layoutLabel(name)}</option>)}</select></label><Reset onClick={() => {
        setSourceId(30);
        setDraft('30');
        setK(10);
        setLayout('tsne-p30-s7');
        setError('');
      }} />{error && <p role="alert">{error}</p>}</FlowControls>;
  return <FlowLab id="L10" label="Audit the saved maps"><SavedMapView sourceId={sourceId} k={k} layout={layout} controls={controls} /></FlowLab>;
}
export function RecipeView({
  coordinate = 2,
  controls = null
}) {
  return <><Drawing caption="The recipe (2/3, 1/3) stays fixed; only the mapped query i moves."><Line values={[0, coordinate, 6]} labels={['L', 'i', 'R']} colors={[hues[0], hues[1], hues[2]]} caption="Map coordinates" /></Drawing>{controls}<FlowReadout>The recipe target is 2; the current query {number(coordinate)} gives residual {number(coordinate - 2)} and squared error <strong>{number((coordinate - 2) ** 2)}</strong>.</FlowReadout><Bars values={[0, 2]} labels={['L: (2/3)·0', 'R: (1/3)·6']} colors={[hues[0], hues[2]]} max={6} caption="Weighted map contributions" /></>;
}
export function RecipeLab() {
  const [coordinate, setCoordinate] = useState(2);
  return <FlowLab id="L11" label="Keep a local affine recipe"><RecipeView coordinate={coordinate} controls={<FlowControls><ExactControl name="Mapped query" value={coordinate} setValue={setCoordinate} min={-2} max={8} /><Reset onClick={() => setCoordinate(2)} /></FlowControls>} /></FlowLab>;
}
export function EnergyView({
  middle = 1,
  controls = null
}) {
  const terms = [middle ** 2, (3 - middle) ** 2],
    total = terms[0] + terms[1];
  return <><Drawing><Line values={[0, middle, 3]} labels={['A', 'B', 'C']} caption="Unit chain A–B–C; each edge counts once" /><Bars values={terms} labels={['AB difference²', 'BC difference²']} max={Math.max(...terms, 9)} caption="Edge energy" /></Drawing>{controls}<FlowReadout>Differences {number(-middle)} and {number(middle - 3)}; energy <strong>{number(total)}</strong> = yᵀLy, ordered sum {number(2 * total)}.</FlowReadout></>;
}
export function EnergyLab() {
  const [middle, setMiddle] = useState(1);
  return <FlowLab id="L12" label="Change the graph energy"><EnergyView middle={middle} controls={<FlowControls><ExactControl name="Middle coordinate" value={middle} setValue={setMiddle} min={-2} max={5} /><Reset onClick={() => setMiddle(1)} /></FlowControls>} /></FlowLab>;
}
export const investigations = {
  L1: RadiusLab,
  L2: BridgeLab,
  L3: EndpointLab,
  L4: WidthLab,
  L5: DistanceRowLab,
  L6: NormalizationLab,
  L7: ForceStepLab,
  L8: UnionLab,
  L9: PairLab,
  L10: SavedMapLab,
  L11: RecipeLab,
  L12: EnergyLab
};
export function ManifoldInvestigation({
  id
}) {
  const Investigation = investigations[id];
  const host = useRef(null);
  useClearLabels(host);
  return <div ref={host} className="manifold-lab-host"><Investigation /></div>;
}

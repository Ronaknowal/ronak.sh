import { useMemo, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout, flowNumber } from './LessonFlow.jsx';
import { NeuralPlot } from './NeuralLessonElements.jsx';
import { trajectoryForward, meanTrajectory } from '../../data/long-context-models.js';
import { useLongContextResource } from './LongContextLabs.jsx';
import { LongSelect, useNear } from './LongContextFlowLabs.jsx';

const names = ['curved swing', 'horizontal swing', 'vertical swing', 'anti-clockwise arc', 'clockwise arc', 'circle', 'horizontal straight-line', 'vertical straight-line', 'horizontal zigzag', 'vertical zigzag', 'horizontal wavy', 'vertical wavy', 'face-up curve', 'face-down curve', 'tremble'];
const copyRecords = source => source.map(record => ({ ...record }));
const chance = p => p === 0 ? '0' : p < 5e-5 ? '<0.0001' : p > 1 - 5e-5 ? '>0.9999' : p.toFixed(4);
const left = 44, size = 290, px = x => left + size * x, py = y => 20 + size * y; // the recorded y grows downwards, as in an image

function PathDrawing({ records, weights, pointId, onSelect, onMove, current, unedited, mean }) {
  const grab = useRef(null);
  const ordered = records.map((r, i) => ({ ...r, weight: weights[i] })).sort((a, b) => a.position - b.position);
  const peak = Math.max(...weights), first = ordered[0], last = ordered.at(-1), point = records.find(r => r.id === pointId);
  const locate = event => {
    const svg = event.currentTarget.ownerSVGElement, matrix = svg.getScreenCTM();
    if (!matrix) return null;
    const cursor = svg.createSVGPoint(); cursor.x = event.clientX; cursor.y = event.clientY;
    const at = cursor.matrixTransform(matrix.inverse());
    return { x: (at.x - left) / size, y: (at.y - 20) / size };
  };
  const begin = event => { const at = locate(event); if (!at) return; grab.current = { x: at.x - point.x, y: at.y - point.y }; event.currentTarget.setPointerCapture(event.pointerId); };
  const drag = event => {
    if (!grab.current || event.buttons !== 1) return;
    const at = locate(event); if (!at) return;
    const x = at.x - grab.current.x, y = at.y - grab.current.y;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) onMove({ x, y });
  };
  const end = event => { grab.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); };
  return <svg className="long-path-svg" viewBox="0 0 360 622" role="img" aria-label={`Hand path of 45 points from point ${first.id} to point ${last.id}. Point ${pointId} is selected. Larger discs have larger read weights. Most probable class: ${names[current.predictedClass - 1]}.`}>
    <rect x={left} y="20" width={size} height={size} fill="none" stroke="#626262" />
    {[0, .5, 1].map(t => <g key={t}><text x={px(t)} y="343" textAnchor="middle">{flowNumber(t, 1)}</text><text x="26" y={py(t) + 5} textAnchor="end">{flowNumber(t, 1)}</text></g>)}
    <text x={px(.75)} y="343" textAnchor="middle">x →</text><text x="26" y={py(.75) + 5} textAnchor="end">y ↓</text>
    {ordered.filter(r => r.valid).map(r => <circle key={r.id} cx={px(r.x)} cy={py(r.y)} r={12 * Math.sqrt(r.weight / peak)} fill="#baa1e3" fillOpacity=".38" />)}
    <polyline fill="none" stroke="#79c5d8" strokeWidth="1.5" points={ordered.map(r => `${px(r.x)},${py(r.y)}`).join(' ')} />
    {ordered.map(r => <circle key={r.id} className="long-path-point" cx={px(r.x)} cy={py(r.y)} r="3" fill={r.valid ? '#79c5d8' : '#101010'} stroke={r.valid ? '#79c5d8' : '#9a9a9a'} onClick={() => onSelect(r.id)}><title>{`Point ${r.id}`}</title></circle>)}
    <g pointerEvents="none" fill="none" stroke="#eee" strokeWidth="1.5"><circle cx={px(first.x)} cy={py(first.y)} r="8" /><rect x={px(last.x) - 7} y={py(last.y) - 7} width="14" height="14" /><circle cx={px(point.x)} cy={py(point.y)} r="5" stroke="#e2b55a" strokeWidth="2.5" /></g>
    <circle className="long-drag-handle" cx={px(point.x)} cy={py(point.y)} r="16" fill="transparent" onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={() => { grab.current = null; }}><title>{`Drag point ${point.id}`}</title></circle>
    <ClassBars current={current} unedited={unedited} mean={mean} />
  </svg>;
}
function ClassBars({ current, unedited, mean }) {
  const top = current.probabilities.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]).slice(0, 4);
  return <g transform="translate(0 366)">
    {top.map(([p, i], row) => <g key={i}>
      <text x="4" y={18 + row * 48}>{i + 1}. {names[i]}</text><text x="356" y={18 + row * 48} textAnchor="end" className="long-computed">{chance(p)}</text>
      <rect x="4" y={26 + row * 48} width="352" height="10" fill="#242424" /><rect x="4" y={26 + row * 48} width={Math.max(1, 352 * p)} height="10" fill="#baa1e3" />
      <line x1={4 + 352 * unedited.probabilities[i]} x2={4 + 352 * unedited.probabilities[i]} y1={23 + row * 48} y2={39 + row * 48} stroke="#eee" strokeWidth="2" />
    </g>)}
    <text x="4" y="218">White tick: unedited path</text>
    <text x="4" y="244">Centre-only model: class {mean.predictedClass}</text>
  </g>;
}

function TrajectoryWorkbench({ data }) {
  const rowOf = row => data.specimens.find(item => item.sourceRow === row);
  const [sourceRow, setSourceRow] = useState(7), [model, setModel] = useState('latents4_seed29'), [records, setRecords] = useState(() => copyRecords(rowOf(7).records)), [pointId, setPointId] = useState(1), [latent, setLatent] = useState(0), [mode, setMode] = useState('path');
  const specimen = rowOf(sourceRow), parameters = data.models[model], row = Math.min(latent, parameters.latent.length - 1);
  const current = useMemo(() => trajectoryForward(parameters, records), [parameters, records]);
  const unedited = useMemo(() => trajectoryForward(parameters, specimen.records), [parameters, specimen]);
  const mean = useMemo(() => meanTrajectory(data.mean, records), [data.mean, records]);
  const index = records.findIndex(r => r.id === pointId), point = records[index], valid = records.filter(r => r.valid).length;
  const edit = change => setRecords(previous => previous.map(r => r.id === pointId ? { ...r, ...change } : r));
  const open = next => { setSourceRow(next); setRecords(copyRecords(rowOf(next).records)); setPointId(1); };
  const edited = JSON.stringify(records) !== JSON.stringify(specimen.records);
  const changed = edited || sourceRow !== 7 || model !== 'latents4_seed29' || pointId !== 1 || latent !== 0;
  const byTag = [...records].sort((a, b) => a.position - b.position);
  return <>
    <PathDrawing records={records} weights={current.weights[row]} pointId={pointId} onSelect={setPointId} onMove={edit} current={current} unedited={unedited} mean={mean} />
    <FlowControls>
      <LongSelect name="Change" value={mode} onChange={setMode} options={[['path', 'Path, model'], ['point', 'One point'], ['order', 'Point order']]} />
      {mode === 'path' && <><LongSelect name="Validation path" value={sourceRow} onChange={open} options={data.specimens.map(item => [item.sourceRow, `${item.sourceRow}: class ${item.label}`])} /><LongSelect name="Fitted model" value={model} onChange={setModel} options={Object.keys(data.models).map(key => [key, key.replace('latents', 'N=').replace('_seed', ', seed ')])} /><LongSelect name="Latent row" value={row} onChange={setLatent} options={parameters.latent.map((_, i) => [i, `Row ${i + 1}`])} /></>}
      {mode === 'point' && <><FlowSlider name="Point" value={pointId} min={1} max={45} step={1} onChange={setPointId} /><FlowSlider name="x" value={point.x} format={v => flowNumber(v, 3)} min={0} max={1} step={.01} onChange={x => edit({ x })} /><FlowSlider name="y" value={point.y} format={v => flowNumber(v, 3)} min={0} max={1} step={.01} onChange={y => edit({ y })} /><label className="long-check"><input type="checkbox" checked={point.valid} disabled={point.valid && valid === 1} onChange={() => edit({ valid: !point.valid })} /><span>Show this point</span></label></>}
      {mode === 'order' && <><div className="long-actions"><button type="button" onClick={() => setRecords(previous => [...previous].reverse())}>Reverse storage</button><button type="button" onClick={() => setRecords(previous => { const ordered = [...previous].sort((a, b) => a.position - b.position), positions = ordered.map(r => r.position); return ordered.reverse().map((r, i) => ({ ...r, position: positions[i] })); })}>Reverse path</button></div></>}
      <div className="long-actions">{mode !== 'path' && <button type="button" disabled={!edited} onClick={() => open(sourceRow)}>Undo edits</button>}<button type="button" disabled={!changed} onClick={() => { open(7); setModel('latents4_seed29'); setLatent(0); }}>Reset</button></div>
    </FlowControls>
    <FlowReadout>Labelled class {specimen.label}; predicted class <strong>{current.predictedClass}</strong>. Point {pointId} has weight {chance(current.weights[row][index])}.</FlowReadout>
    <NeuralPlot title="The same points along the order tag" xLabel="order tag, −1 to 1" yLabel="coordinate" xDomain={[-1, 1]} yDomain={[0, 1]} series={[{ label: 'x', color: '#79c5d8', values: byTag.map(r => [r.position, r.x]) }, { label: 'y', color: '#e2b55a', dashed: true, values: byTag.map(r => [r.position, r.y]) }]} />
  </>;
}
export function LongContextTrajectoryLab() {
  const [region, near] = useNear(), resource = useLongContextResource('trajectory-models.json', near, true);
  return <div ref={region}><FlowLab id="long-context-trajectory" label="Change a hand path and see what the fitted model reads">{resource.error ? <><p role="alert">{resource.error}</p><FlowControls><button type="button" onClick={resource.retry}>Retry loading the model</button></FlowControls></> : !resource.data ? <p role="status">Loading the fitted model and validation paths…</p> : <TrajectoryWorkbench data={resource.data} />}</FlowLab></div>;
}

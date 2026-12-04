import { useId, useMemo, useState } from 'react';
import { bplusRange, btreeTrace, bufferTrace, mergePlan, shadowCommitTrace } from '../../data/external-memory-models.js';
import { Arrow, Markers, PageTree, clamp, keepLists, textWidth, useMeasure } from './ExternalMemoryDrawings.jsx';
import './external-memory-labs.css';

export { BPlusContrastFigure, BorrowFigure, HeightFigure, MergeFigure, MergeFrontierFigure, SplitFigure } from './ExternalMemoryDrawings.jsx';

/* Labs sit inline in the reading flow: the drawing first, one control row and the stepper beneath it,
   then one live sentence. The heading is kept for screen readers only; the prose states the question. */
function Lab({ name, title, children }) {
  const uid = useId();
  return <section className="xm-lab" data-live-exploration="" data-lab={name} aria-labelledby={uid}><h3 id={uid} className="xm-sr-only">{title}</h3>{children}</section>;
}
function Steps({ step, count, setStep, finish = false }) {
  return <>
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
    <button type="button" disabled={step >= count - 1} onClick={() => setStep(step + 1)}>Next</button>
    {finish && <button type="button" disabled={step >= count - 1} onClick={() => setStep(count - 1)}>Finish</button>}
    <button type="button" disabled={step === 0} onClick={() => setStep(0)}>Restart</button>
  </>;
}
function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <label className="xm-field" htmlFor={id}>{label}<select id={id} value={value} onChange={event => onChange(event.target.value)}>{options.map(([optionValue, text]) => <option key={optionValue} value={optionValue}>{text}</option>)}</select></label>;
}

export function PageBufferLab() {
  const [pageSize, setPageSize] = useState(4);
  const [capacity, setCapacity] = useState(2);
  const [pattern, setPattern] = useState('sequential');
  const [step, setStep] = useState(0);
  const state = useMemo(() => bufferTrace(pageSize, capacity, pattern), [pageSize, capacity, pattern]);
  const at = Math.min(step, state.frames.length - 1);
  const frame = state.frames[at];
  const choose = setter => value => { setter(value); setStep(0); };
  const evicted = frame.evicted ? ` P${frame.evicted.id} was evicted ${frame.evicted.dirty ? 'dirty, so it was written back' : 'clean, so it was discarded without a write'}.` : '';
  return <Lab name="page-buffer" title="Follow the page, not just the record">
    <div className="xm-buffer" role="group" aria-label={`Storage holds 16 records in pages of ${pageSize}; the buffer has ${capacity} frame${capacity > 1 ? 's' : ''}`}>
      <p className="xm-strip-label">Storage · 16 records in pages of {pageSize}</p>
      <div className="xm-storage">{Array.from({ length: Math.ceil(16 / pageSize) }, (_, index) => <div className={`xm-hpage${frame.page === index ? ' is-active' : ''}`} key={index}>
        <span className="xm-hpage-id">P{index}</span>
        <span className="xm-hcells">{Array.from({ length: Math.min(pageSize, 16 - index * pageSize) }, (_, offset) => { const address = index * pageSize + offset; return <span key={address} className={frame.address === address ? 'is-request' : ''}>{address}</span>; })}</span>
      </div>)}</div>
      <p className="xm-transfer" aria-hidden="true">↕ whole pages move between storage and memory</p>
      <p className="xm-strip-label">Buffer frames in RAM · least recently used first</p>
      <div className="xm-frames">{Array.from({ length: capacity }, (_, index) => {
        const resident = frame.resident[index];
        return <div className={`xm-frame${resident ? '' : ' is-free'}${resident?.dirty ? ' is-dirty' : ''}${resident && resident.id === frame.page ? ' is-active' : ''}`} key={index}>{resident ? <><strong>P{resident.id}</strong><span>{resident.dirty ? 'dirty: write owed' : 'clean'}</span></> : <span>free frame</span>}</div>;
      })}</div>
    </div>
    <div className="xm-row">
      <Choice label="Records per page" value={pageSize} onChange={value => choose(setPageSize)(Number(value))} options={[1, 2, 4, 8].map(value => [value, value])} />
      <Choice label="Buffer frames" value={capacity} onChange={value => choose(setCapacity)(Number(value))} options={[1, 2, 4].map(value => [value, value])} />
      <Choice label="Requests" value={pattern} onChange={choose(setPattern)} options={[['sequential', 'Addresses 0, 1, 2, …'], ['strided', 'Column-first 0, 4, 8, …'], ['reuse', 'Repeated working set'], ['writes', 'Reads and writes']]} />
    </div>
    <div className="xm-row"><Steps step={at} count={state.frames.length} setStep={setStep} finish /></div>
    <p className="xm-status" aria-live="polite">Step {at + 1} of {state.frames.length}. <strong>{frame.action}.</strong>{evicted} So far: {frame.reads} page read{frame.reads === 1 ? '' : 's'}, {frame.writes} page write{frame.writes === 1 ? '' : 's'}, {frame.hits} hit{frame.hits === 1 ? '' : 's'}.</p>
  </Lab>;
}

function startStep(state, preset) {
  if (preset !== 'insert') return 0;
  const split = state.frames.findIndex(frame => frame.action.startsWith('Split'));
  return split > 0 ? split - 1 : 0;
}
const pathEdge = visited => { const ids = new Set(visited); return (node, index) => ids.has(node.id) && ids.has(node.children[index]?.id) ? 'is-path' : ''; };

export function BTreePageLab() {
  const [degree, setDegree] = useState(2);
  const [preset, setPreset] = useState('insert');
  const [extra, setExtra] = useState([]);
  const state = useMemo(() => btreeTrace(degree, preset, extra), [degree, preset, extra]);
  const [step, setStep] = useState(() => startStep(btreeTrace(2, 'insert'), 'insert'));
  const [key, setKey] = useState(8);
  const [lookup, setLookup] = useState(null);
  const at = Math.min(step, state.frames.length - 1);
  const frame = state.frames[at];
  const id = useId();
  const reset = (nextPreset, nextDegree) => {
    const next = btreeTrace(nextDegree, nextPreset, []);
    setPreset(nextPreset);
    setDegree(nextDegree);
    setExtra([]);
    setStep(startStep(next, nextPreset));
    setLookup(null);
  };
  const apply = operation => {
    const next = [...extra, [operation, key]];
    setExtra(next);
    setStep(btreeTrace(degree, preset, next).frames.length - 1);
    setLookup(null);
  };
  const visited = lookup ? lookup.visited : frame.kind === 'lookup' ? frame.pages : [];
  const active = lookup ? [lookup.visited.at(-1)] : frame.kind === 'lookup' ? [] : frame.pages;
  const pageClass = node => active.includes(node.id) ? 'is-active' : visited.includes(node.id) ? 'is-path' : '';
  return <Lab name="btree-repairs" title="Keep the page tree valid as keys move">
    <PageTree root={frame.root} label={`B-tree with minimum degree ${degree}, ${lookup ? `search for ${key}` : `event ${at + 1} of ${state.frames.length}`}`} pageClass={pageClass} edgeClass={pathEdge(visited)} />
    <div className="xm-row"><Steps step={at} count={state.frames.length} setStep={value => { setStep(value); setLookup(null); }} finish /></div>
    <p className="xm-status" aria-live="polite">{lookup ? <><strong>{key} is {lookup.found ? 'present' : 'absent'}</strong>: {keepLists(lookup.steps.join(' → '))}. {lookup.visited.length} page visit{lookup.visited.length === 1 ? '' : 's'}.</> : <>Step {at + 1} of {state.frames.length}. <strong>{keepLists(frame.action)}.</strong>{frame.kind === 'lookup' ? ' Blue: the pages this search reads.' : frame.kind === 'repair' ? ' Amber: the pages this step changes.' : ''}</>}</p>
    <details className="xm-more"><summary>Try your own keys</summary>
      <div className="xm-row">
        <Choice label="Start from" value={preset} onChange={value => reset(value, degree)} options={[['insert', 'Insertions with splits'], ['delete', 'Deleting 16 keys'], ['duplicates', 'Duplicate and missing keys']]} />
        <Choice label="Minimum degree t" value={degree} onChange={value => reset(preset, Number(value))} options={[2, 3, 4].map(value => [value, value])} />
      </div>
      <div className="xm-row">
        <label className="xm-field is-wide" htmlFor={`${id}-key`}>Key: {key}<input id={`${id}-key`} type="range" min="0" max="99" value={key} onChange={event => { setKey(Number(event.target.value)); setLookup(null); }} /></label>
        <button type="button" disabled={extra.length >= 12} onClick={() => apply('insert')}>Insert</button>
        <button type="button" disabled={extra.length >= 12} onClick={() => apply('delete')}>Delete</button>
        <button type="button" onClick={() => { setStep(state.frames.length - 1); setLookup(state.search(key)); }}>Search</button>
      </div>
      <p className="xm-note-text">Insert and Delete act on the finished tree and add their events to the steps, up to twelve operations. Search counts page visits; a cached upper page would avoid its read.</p>
    </details>
  </Lab>;
}

export function BPlusRangeLab() {
  const [low, setLow] = useState(10),
    [high, setHigh] = useState(27);
  const [capacity, setCapacity] = useState(3),
    [fanout, setFanout] = useState(3),
    [step, setStep] = useState(0);
  const state = useMemo(() => bplusRange(low, high, capacity, fanout), [low, high, capacity, fanout]);
  const at = Math.min(step, state.frames.length - 1);
  const frame = state.frames[at];
  const id = useId();
  const choose = setter => value => { setter(value); setStep(0); };
  const readIds = state.visited.slice(0, frame.read);
  const current = frame.page;
  const descent = new Set(state.edges.slice(0, Math.min(at + 1, state.edges.length)).map(([page, index]) => `${page}:${index}`));
  const leafOrder = state.leaves.map(leaf => leaf.id);
  const shown = new Set(frame.result);
  return <Lab name="bplus-range" title="Descend once, then walk the leaf records">
    <PageTree root={state.root} plus label={`B+ tree built from records ${state.leaves.flatMap(leaf => leaf.keys).join(', ')}; range ${low} to ${high}, step ${at + 1} of ${state.frames.length}`}
      pageClass={node => node.id === current ? 'is-active' : readIds.includes(node.id) ? 'is-path' : ''}
      cellClass={(node, index, value) => !node.children.length && readIds.includes(node.id) && shown.has(value) ? 'is-out' : ''}
      edgeClass={(node, index) => descent.has(`${node.id}:${index}`) ? 'is-path' : ''}
      linkClass={leaf => { const position = leafOrder.indexOf(leaf.id); return readIds.includes(leaf.id) && readIds.includes(leafOrder[position + 1]) ? 'is-active' : ''; }} />
    <div className="xm-row">
      <label className="xm-field is-wide" htmlFor={`${id}-low`}>Start: {low}<input id={`${id}-low`} type="range" min="0" max="40" value={low} onChange={event => choose(setLow)(Number(event.target.value))} /></label>
      <label className="xm-field is-wide" htmlFor={`${id}-high`}>End: {high}<input id={`${id}-high`} type="range" min="0" max="40" value={high} onChange={event => choose(setHigh)(Number(event.target.value))} /></label>
    </div>
    <div className="xm-row"><Steps step={at} count={state.frames.length} setStep={setStep} /></div>
    <p className="xm-status" aria-live="polite">Step {at + 1} of {state.frames.length}. <strong>{keepLists(frame.action)}.</strong> {frame.read} page read{frame.read === 1 ? '' : 's'} from a cold start; records returned: {frame.result.length ? frame.result.join(', ') : 'none yet'}.</p>
    <details className="xm-more"><summary>Change the page capacities</summary>
      <div className="xm-row">
        <Choice label="Records per leaf" value={capacity} onChange={value => choose(setCapacity)(Number(value))} options={[2, 3, 4].map(value => [value, value])} />
        <Choice label="Children per guide page" value={fanout} onChange={value => choose(setFanout)(Number(value))} options={[2, 3, 4].map(value => [value, value])} />
      </div>
    </details>
  </Lab>;
}

export function ExternalMergeLab() {
  const [records, setRecords] = useState(32),
    [pageSize, setPageSize] = useState(4),
    [memoryPages, setMemoryPages] = useState(3),
    [step, setStep] = useState(0);
  const state = useMemo(() => mergePlan(records, pageSize, memoryPages), [records, pageSize, memoryPages]);
  const at = Math.min(step, Math.max(0, state.stages.length - 1));
  const stage = state.stages[at];
  const choose = setter => value => { setter(Number(value)); setStep(0); };
  return <Lab name="external-merge" title="Spend memory on more input runs or on bigger pages?">
    <div className="xm-merge" role="group" aria-label={`${memoryPages} buffer pages of ${pageSize} records`}>
      <p className="xm-strip-label">RAM during a merge · {memoryPages} buffer pages of {pageSize} records</p>
      <div className="xm-frames">{Array.from({ length: memoryPages }, (_, index) => <div className={`xm-frame${index === memoryPages - 1 ? ' is-output' : ''}`} key={index}><strong>{index === memoryPages - 1 ? 'output' : `input ${index + 1}`}</strong></div>)}</div>
      {stage ? <>
        <p className="xm-strip-label">{stage.name === 'Form sorted runs' ? `Run formation: sort up to ${state.memoryRecords} records at a time` : `${stage.name}: merge up to ${state.fanIn} runs at a time`}</p>
        <ol className="xm-runs">{stage.runs.map((run, index) => <li key={index}>
          <span className="xm-run-label">{stage.groups[index] ? `runs ${stage.groups[index].inputIndices.map(value => value + 1).join(' + ')} →` : `run ${index + 1}`} {run.length} records, {Math.ceil(run.length / pageSize)} page{Math.ceil(run.length / pageSize) === 1 ? '' : 's'}</span>
          <span className="xm-run-pages">{Array.from({ length: Math.ceil(run.length / pageSize) }, (_, pageIndex) => <span className="xm-hcells" key={pageIndex}>{run.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize).map(value => <span key={value}>{value}</span>)}</span>)}</span>
        </li>)}</ol>
      </> : null}
    </div>
    <div className="xm-row">
      <Choice label="Records N" value={records} onChange={choose(setRecords)} options={[0, 7, 12, 20, 32, 48].map(value => [value, value])} />
      <Choice label="Records per page B" value={pageSize} onChange={choose(setPageSize)} options={[2, 4, 8].map(value => [value, value])} />
      <Choice label="Buffer pages P" value={memoryPages} onChange={choose(setMemoryPages)} options={[3, 4, 5, 8].map(value => [value, value])} />
    </div>
    {stage && <div className="xm-row"><Steps step={at} count={state.stages.length} setStep={setStep} /></div>}
    <p className="xm-status" aria-live="polite">{stage ? <>Step {at + 1} of {state.stages.length}. <strong>{stage.name}: {stage.reads} page reads and {stage.writes} page writes.</strong> The whole sort takes {state.stages.length} materialized stage{state.stages.length === 1 ? '' : 's'}: {state.totalReads} + {state.totalWrites} = {state.totalReads + state.totalWrites} transfers.</> : <strong>Empty input: zero runs, zero transfers and no merge pass.</strong>}</p>
  </Lab>;
}

const shadowNames = { oldRoot: 'old root', newRoot: 'new root', oldLeaf: 'old leaf', shared: 'shared leaf', newLeaf: 'new leaf' };

function ShadowDrawing({ state, frame }) {
  const uid = useId().replace(/:/g, '');
  const [ref, { width, base }] = useMeasure();
  const W = width || 640;
  let f = clamp(base * 0.95, 13, 20), s, box;
  for (; ; f -= 0.5) {
    s = clamp(base * 0.8, 12, Math.min(16, f));
    const w = Math.ceil(Math.max(textWidth('shared leaf', s), textWidth('not durable', s)) + s * 1.2);
    const gap = Math.round(s * 1.2);
    if (3 * w + 2 * gap <= W || f <= 12) { box = { w, gap }; break; }
  }
  const { w, gap } = box;
  const lineH = Math.round(s * 1.35);
  const x0 = Math.max(0, (W - (3 * w + 2 * gap)) / 2);
  const col = index => x0 + index * (w + gap);
  const metaW = Math.ceil(textWidth('durable metadata', s) + s * 1.2), metaH = Math.round(s * 2);
  const conn = Math.round(f * 2.6);
  const rootH = Math.round(lineH * 2 + s * 0.6), leafH = Math.round(lineH * 2 + f * 1.3);
  const yRoot = metaH + conn, yLeaf = yRoot + rootH + conn;
  const pos = {
    oldRoot: { x: (col(0) + col(1)) / 2, y: yRoot, h: rootH },
    newRoot: { x: (col(1) + col(2)) / 2, y: yRoot, h: rootH },
    oldLeaf: { x: col(0), y: yLeaf, h: leafH },
    shared: { x: col(1), y: yLeaf, h: leafH },
    newLeaf: { x: col(2), y: yLeaf, h: leafH }
  };
  const meta = { x: col(1) + (w - metaW) / 2, y: 2, w: metaW, h: metaH };
  const exists = new Set([...frame.durable, ...frame.pending]);
  const height = yLeaf + leafH + 6;
  const edge = (from, to, side) => {
    const a = pos[from], b = pos[to];
    return { x1: a.x + w * side, y1: a.y + a.h, x2: b.x + w / 2, y2: b.y - 2 };
  };
  const rootArrow = id => ({ from: [meta.x + meta.w / 2, meta.y + meta.h], to: [pos[id].x + w / 2, pos[id].y - 2] });
  const broken = frame.missing.length > 0;
  const current = rootArrow(frame.committedRoot);
  const mid = [(current.from[0] + current.to[0]) / 2, (current.from[1] + current.to[1]) / 2];
  const cross = Math.round(f * 0.45);
  return <div className="xm-diagram" ref={ref}>
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} role="img" style={{ '--xm-key': `${f}px`, '--xm-small': `${s}px` }}
      aria-label={`Durable metadata points at the ${shadowNames[frame.committedRoot]}. Durable pages: ${frame.durable.map(name => shadowNames[name]).join(', ')}. Not yet durable: ${frame.pending.length ? frame.pending.map(name => shadowNames[name]).join(', ') : 'none'}. Both roots point at the shared leaf.`}>
      <Markers uid={uid} />
      <rect className="xm-page-box is-meta" x={meta.x} y={meta.y} width={meta.w} height={meta.h} rx="2" />
      <text className="xm-small is-strong" x={meta.x + meta.w / 2} y={meta.y + meta.h / 2 + s * 0.36} textAnchor="middle">durable metadata</text>
      {frame.previousRoot && frame.previousRoot !== frame.committedRoot && (() => { const old = rootArrow(frame.previousRoot); const m = [(old.from[0] + old.to[0]) / 2, (old.from[1] + old.to[1]) / 2]; return <g className="xm-replaced"><line className="xm-edge is-dim" x1={old.from[0]} y1={old.from[1]} x2={old.to[0]} y2={old.to[1]} strokeDasharray="5 4" markerEnd={`url(#${uid}-dim)`} /><path className="xm-cross is-dim" d={`M${m[0] - 5} ${m[1] - 5} L${m[0] + 5} ${m[1] + 5} M${m[0] + 5} ${m[1] - 5} L${m[0] - 5} ${m[1] + 5}`} /></g>; })()}
      <Arrow uid={uid} from={current.from} to={current.to} kind={frame.previousRoot ? 'active' : 'plain'} dashed={Boolean(frame.previousRoot)} />
      {broken && <path className="xm-cross is-broken" d={`M${mid[0] - cross} ${mid[1] - cross} L${mid[0] + cross} ${mid[1] + cross} M${mid[0] + cross} ${mid[1] - cross} L${mid[0] - cross} ${mid[1] + cross}`} />}
      {['oldRoot', 'newRoot'].filter(name => exists.has(name)).flatMap(name => state.pages[name].children.map((child, index) => {
        const side = pos[child].x < pos[name].x ? 0.25 : 0.75;
        const e = edge(name, child, side);
        const volatile = frame.pending.includes(name);
        return <line key={`${name}-${child}`} className={`xm-edge${volatile ? ' is-volatile' : ''}`} {...e} markerEnd={`url(#${uid}-plain)`} />;
      }))}
      {Object.keys(pos).filter(name => exists.has(name)).map(name => {
        const p = pos[name], volatile = frame.pending.includes(name), leaf = 'value' in state.pages[name];
        const reached = frame.committedRoot === name;
        return <g key={name} className={`xm-page${volatile ? ' is-volatile' : ''}${reached && !broken ? ' is-active' : ''}${reached && broken ? ' is-invalid' : ''}`}>
          <rect className="xm-page-box" x={p.x} y={p.y} width={w} height={p.h} rx="2" />
          <text className="xm-small" x={p.x + w / 2} y={p.y + lineH * 0.85} textAnchor="middle">{shadowNames[name]}</text>
          {leaf && <text className="xm-key" x={p.x + w / 2} y={p.y + lineH + f * 0.95} textAnchor="middle">{state.pages[name].value}</text>}
          <text className={`xm-small${volatile ? ' is-warn' : ''}`} x={p.x + w / 2} y={p.y + p.h - s * 0.55} textAnchor="middle">{volatile ? 'not durable' : 'durable'}</text>
        </g>;
      })}
    </svg>
  </div>;
}

export function ShadowCommitLab() {
  const [early, setEarly] = useState(false),
    [step, setStep] = useState(0);
  const state = useMemo(() => shadowCommitTrace(early), [early]);
  const at = Math.min(step, state.frames.length - 1);
  const frame = state.frames[at];
  const crash = frame.missing.length
    ? `If the power fails now, recovery follows the metadata to the new root, which was never written: ${frame.missing.map(name => shadowNames[name]).join(' and ')} ${frame.missing.length > 1 ? 'are' : 'is'} missing and the stored tree is broken.`
    : `If the power fails now, recovery follows the metadata to the ${shadowNames[frame.committedRoot]} and finds ${frame.recoveredValue} beside the shared 7.`;
  return <Lab name="shadow-commit" title="Interrupt the update before the next write">
    <ShadowDrawing state={state} frame={frame} />
    <div className="xm-row">
      <Choice label="Write order" value={early ? 'early' : 'safe'} onChange={value => { setEarly(value === 'early'); setStep(0); }} options={[['safe', 'Pages first (safe)'], ['early', 'Root first (broken)']]} />
      <Steps step={at} count={state.frames.length} setStep={setStep} />
    </div>
    <p className="xm-status" aria-live="polite">Step {at + 1} of {state.frames.length}. <strong>{frame.action}.</strong> <span className={frame.missing.length ? 'xm-warn' : ''}>{crash}</span></p>
  </Lab>;
}



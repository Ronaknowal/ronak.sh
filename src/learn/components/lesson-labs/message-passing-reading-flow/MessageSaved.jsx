import { useEffect, useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from '../LessonFlow.jsx';
import useLessonViewport from '../useLessonViewport.js';
import { C, Canvas, Cells, Key, L, Mark, Node, Pick, R, T, ink, num, fixed } from './MessageShared.jsx';
import { Ego, clubs, egoHeight, familyNames, members } from './MessageNetwork.jsx';
import examples from '../../../data/message-passing-examples.json';
import { inferGraph, operators } from '../../../data/message-passing-models.js';
import { inspectorAdjacency as edges0, inspectorFeatures as rows0, inspectorForwardPair, inspectorReceiverTrace, initialInspectorInputs } from '../../../data/message-inspector-flow-models.js';

/* Section 6: the saved models of seed 11, run again in the browser on edited inputs. */

const base = '/learn-assets/message-passing-graph-convolutions-gcn-gat-graphsage/';
const loaded = new Map();
const load = kind => { if (!loaded.has(kind)) loaded.set(kind, fetch(`${base}${kind}-11.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(error => { loaded.delete(kind); throw error; })); return loaded.get(kind); };
/** The lab body appears once the chosen model has arrived; until then the last model stays on screen. */
function WithModel({ kind, children }) {
  const [anchor, ready] = useLessonViewport(), [model, setModel] = useState(null), [failed, setFailed] = useState(false), [again, setAgain] = useState(0);
  useEffect(() => {
    if (!ready) return undefined;
    let live = true; setFailed(false);
    load(kind).then(m => live && setModel(m), () => live && setFailed(true));
    return () => { live = false; };
  }, [kind, ready, again]);
  return <div ref={anchor}>{model ? children(model) : failed ? <p role="alert">The saved model could not be loaded. <button type="button" onClick={() => setAgain(again + 1)}>Try again</button></p> : <p role="status">Loading the saved model…</p>}</div>;
}
const kinds = Object.entries(familyNames);
const Model = props => <FlowChoice label="Model" options={kinds} {...props} />;
const Member = ({ value, onChange }) => <Pick label="Member" value={value} options={members} onChange={v => onChange(Number(v))} />;

export function SavedReadLab() {
  const [kind, setKind] = useState('gcn'), [id, setId] = useState(13), [h, setH] = useState(2);
  const inputs = useMemo(() => ({ ...initialInspectorInputs(), receiver: id, hiddenChannel: h }), [id, h]);
  return <FlowLab id="message-saved-read" label="Which products form one hidden value of this member?">
    <WithModel kind={kind}>{model => <SavedRead model={model} inputs={inputs} />}</WithModel>
    <FlowControls><Model value={kind} onChange={setKind} /><Member value={id} onChange={setId} /><FlowSlider name="Hidden channel" value={h + 1} min={1} max={16} step={1} onChange={v => setH(v - 1)} /></FlowControls>
  </FlowLab>;
}
function SavedRead({ model, inputs }) {
  const forwards = useMemo(() => inspectorForwardPair(rows0, edges0, model), [model]), t = inspectorReceiverTrace(inputs, model, forwards), f = t.first;
  const rows = [...f.incoming.map(q => [q.sender, `${num(q.coefficient, 2)} × ${num(q.projected, 2)}`, q.product]), ...(f.ownWeights ? [['own', 'own map', f.own]] : []), ['bias', '', f.bias], ['sum', 'all parts', f.preactivation], ['ReLU', 'kept if > 0', t.activation]];
  const max = Math.max(0.2, ...rows.map(r => Math.abs(r[2])));
  return <><Canvas label={`The parts add up to ${num(f.preactivation)}; after ReLU the value is ${num(t.activation)}`} max={340} height={rows.length * 19 + 6}>
    {E => { const mid = 176 + (E - 236) / 2, half = (E - 120) / 2 - 2; return <g><L plain c={ink.axis} sw={1} p={[[mid, 0], [mid, rows.length * 19 + 4]]} />{rows.map(([name, text, v], i) => { const y = 12 + i * 19, word = typeof name === 'string'; return <g key={name}>
      {word ? <T x={0} y={y + 3.6} a="start" c={i > rows.length - 3 ? ink.text : ink.muted} b={i > rows.length - 3}>{name}</T> : <Node x={10} y={y} r={8} sw={1.4} c={ink.input}>{name}</Node>}
      <T x={115} y={y + 3.6} a="end" c={ink.muted}>{text}</T>
      <R x={v < 0 ? mid + v / max * half : mid} y={y - 5} w={Math.abs(v) / max * half} h={10} r={0} c="none" fill={i > rows.length - 3 ? ink.computed : v < 0 ? '#5b8fd6' : '#d9952f'} /></g>; })}</g>; }}
  </Canvas>
  <FlowReadout>{f.incoming.length ? `${f.incoming.length} incoming products` : 'No message at all'}; the sum is <strong>{num(f.preactivation)}</strong> and ReLU keeps {num(t.activation)}. From all 16 channels, the model gives Mr. Hi’s club {fixed(100 * t.probabilities[0], 1)}% and the officers {fixed(100 * t.probabilities[1], 1)}%.</FlowReadout></>;
}

/** Probability of the officers' club for several members, before and after an edit. */
function Shift({ rows }) {
  return <Canvas label={rows.map(([id, a, b]) => `member ${id}: ${num(a, 2)} before, ${num(b, 2)} now`).join('; ')} max={420} height={rows.length * 22 + 36}>
    {E => { const X = p => 36 + p * (E - 48); return <g>{rows.map(([id, a, b, kept], i) => { const y = 12 + i * 22; return <g key={id}><Node x={11} y={y} r={i ? 8 : 9.6} sw={i ? 1.4 : 2.6} c={i ? ink.input : ink.text}>{id}</Node><L plain c={ink.axis} sw={1} p={[[X(0), y], [X(1), y]]} />
      {Math.abs(X(a) - X(b)) > 3 && <L plain c={ink.text} sw={2.4} p={[[X(a), y], [X(b), y]]} />}{kept !== undefined && <Mark x={X(kept)} y={y} shape="cross" c={ink.backward} size={3.6} />}<Mark x={X(a)} y={y} c={ink.line} size={4} /><Mark x={X(b)} y={y} shape="diamond" c={ink.computed} size={4} /></g>; })}
      {[0, 0.5, 1].map(p => <T key={p} x={X(p)} y={rows.length * 22 + 14} c={ink.muted}>{p}</T>)}<T x={X(0.5)} y={rows.length * 22 + 30}>probability of the officers</T></g>; }}
  </Canvas>;
}

export function SavedFeatureLab() {
  const [kind, setKind] = useState('gcn'), [id, setId] = useState(13), [c, setC] = useState(1), [edits, setEdits] = useState({ '13:1': 1 }), [kept, setKept] = useState(null);
  const key = `${id}:${c}`, value = key in edits ? edits[key] : rows0[id][c], rows = rows0.map((row, i) => row.map((v, j) => (`${i}:${j}` in edits ? edits[`${i}:${j}`] : v)));
  return <FlowLab id="message-saved-feature" label="Who is affected when one input number changes?">
    <WithModel kind={kind}>{model => { const a = inferGraph(rows0, edges0, model).probabilities, b = inferGraph(rows, edges0, model).probabilities;
      const others = a.map((_, i) => i).filter(i => i !== id).sort((i, j) => Math.abs(b[j][1] - a[j][1]) - Math.abs(b[i][1] - a[i][1]) || i - j).slice(0, 4), old = kept && kept.kind === kind ? kept.p : null;
      return <><Shift rows={[id, ...others].map(i => [i, a[i][1], b[i][1], old ? old[i] : undefined])} />
        <FlowControls>
          <Pick label="Number" value={c} options={[[0, 'constant'], [1, 'degree'], [2, 'clustering']]} onChange={v => setC(Number(v))} />
          <FlowSlider name="Its value" value={value} min={-2} max={2} step={0.05} onChange={v => setEdits({ ...edits, [key]: v })} format={v => num(v, 2)} />
          <Model value={kind} onChange={setKind} /><Member value={id} onChange={setId} />
          <button type="button" onClick={() => setKept({ kind, p: b.map(r => r[1]) })}>Keep</button>
          <button type="button" disabled={!Object.keys(edits).length && !kept} onClick={() => { setEdits({}); setKept(null); }}>Reset</button>
        </FlowControls>
        <FlowReadout>Member {id} goes from {fixed(100 * a[id][1], 1)}% to <strong>{fixed(100 * b[id][1], 1)}%</strong> for the officers. {kind === 'mlp' ? 'The MLP sends no messages, so nobody else moves.' : 'The other rows are the four members who move most.'}</FlowReadout>
        <Key items={[{ name: 'measured inputs', shape: 'circle', c: ink.line }, { name: 'inputs now', shape: 'diamond', c: ink.computed }, ...(old ? [{ name: 'kept result', shape: 'cross', c: ink.backward }] : [])]} /></>; }}</WithModel>
  </FlowLab>;
}

export function SavedEdgeLab() {
  const [kind, setKind] = useState('gcn'), [id, setId] = useState(13), [gone, setGone] = useState({ '2-13': true }), [all, setAll] = useState(false), [pick, setPick] = useState(2);
  const list = edges0[id].flatMap((w, i) => (w ? [i] : [])), friend = list.includes(pick) ? pick : list[0], name = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const now = edges0.map((row, i) => row.map((w, j) => (all || gone[name(i, j)] ? 0 : w))), cut = all ? list : list.filter(f => gone[name(id, f)]);
  return <FlowLab id="message-saved-edge" label="What does the model predict when a relationship is missing?">
    <WithModel kind={kind}>{model => { const a = inferGraph(rows0, edges0, model).probabilities[id], b = inferGraph(rows0, now, model).probabilities[id];
      return <><Canvas label={`Member ${id} keeps ${list.length - cut.length} of ${list.length} relationships`} height={egoHeight(id)}>{E => <Ego E={E} id={id} gone={cut} arcs={false}>
        {[['all', a], ['now', b]].map(([text, p], k) => { const x = (E - 236) / 2 + 136, y = (egoHeight(id) - 60) / 2 + k * 32; return <g key={text}><T x={x + 24} y={y + 13} a="end" c={ink.muted}>{text}</T><R x={x + 30} y={y + 2} w={70 * p[0]} h={14} r={0} c={clubs[0]} fill={clubs[0]} /><R x={x + 30 + 70 * p[0]} y={y + 2} w={70 * p[1]} h={14} r={0} c={clubs[1]} fill={clubs[1]} /></g>; })}</Ego>}</Canvas>
        <FlowControls>
          <Pick label="Relationship" value={friend} options={list.map(f => [f, `${id} and ${f}${cut.includes(f) ? ' (removed)' : ''}`])} onChange={v => setPick(Number(v))} />
          <button type="button" disabled={all} onClick={() => setGone({ ...gone, [name(id, friend)]: !gone[name(id, friend)] })}>{gone[name(id, friend)] ? 'Restore it' : 'Remove it'}</button>
          <button type="button" onClick={() => { setAll(!all && !Object.values(gone).some(Boolean)); setGone({}); }}>{all || Object.values(gone).some(Boolean) ? 'Restore all' : 'Remove all'}</button>
          <Model value={kind} onChange={setKind} /><Member value={id} onChange={setId} />
        </FlowControls>
        <FlowReadout>{!all && !Object.values(gone).some(Boolean) ? <>Every relationship is in place. The officers’ probability is <strong>{fixed(100 * a[1], 1)}%</strong>.</> : <>With {all ? 'no relationships in the club' : `${cut.length} of its ${list.length} relationships removed`}, the officers’ probability is <strong>{fixed(100 * b[1], 1)}%</strong> instead of {fixed(100 * a[1], 1)}%.</>}</FlowReadout>
        <Key items={[{ name: `Mr. Hi: ${fixed(100 * a[0], 1)}% with all relationships, ${fixed(100 * b[0], 1)}% now`, line: true, c: clubs[0] }, { name: `officers: ${fixed(100 * a[1], 1)}% with all relationships, ${fixed(100 * b[1], 1)}% now`, line: true, c: clubs[1] }]} /></>; }}</WithModel>
  </FlowLab>;
}

export function SavedOrderLab() {
  const [kind, setKind] = useState('gcn'), [id, setId] = useState(2), [back, setBack] = useState(true), row = back ? 33 - id : id;
  return <FlowLab id="message-saved-order" label="Does a member's prediction depend on its row number?">
    <WithModel kind={kind}>{model => { const t = inspectorForwardPair(rows0, edges0, model), p = back ? t.reversed.probabilities[row] : t.canonical.probabilities[id];
      return <><Canvas label={`Member ${id} is stored in row ${row}`} height={132}>{E => { const x = (E - 236) / 2; return <g>
        {Array.from({ length: 34 }, (_, i) => <R key={i} x={x + 20} y={10 + i * 3.4} w={70} h={3.4} r={0} sw={0.5} c={ink.axis} fill={i === row ? ink.computed : ink.fill} />)}
        <T x={x + 14} y={14} a="end" c={ink.muted}>0</T><T x={x + 14} y={128} a="end" c={ink.muted}>33</T>
        <L p={[[x + 94, 11.7 + row * 3.4], [x + 130, 66]]} c={ink.computed} /><Node x={x + 142} y={66} c={ink.text}>{id}</Node><T x={x + 160} y={62} a="start">officers</T><T x={x + 160} y={77} a="start" c={ink.computed} b>{fixed(p[1], 6)}</T></g>; }}</Canvas>
        <FlowControls><FlowChoice label="Stored order" options={[[false, 'members 0 to 33'], [true, 'reversed']]} value={back} onChange={setBack} /><Member value={id} onChange={setId} /><Model value={kind} onChange={setKind} /></FlowControls>
        <FlowReadout>Member {id} sits in row {row}. Over all members, reversing the rows moves a class score by <strong>{t.maximumLogitDifference < 1e-4 ? 'less than 0.0001' : num(t.maximumLogitDifference, 4)}</strong>.</FlowReadout></>; }}</WithModel>
  </FlowLab>;
}

const { fit } = examples.roles, club = examples.graph.nodes.map(n => n.club);
function spread(adjacency) {
  const P = operators(adjacency).mean, known = new Set(fit), start = club.map((k, i) => [0, 1].map(c => Number(known.has(i) && k === c))), history = [start];
  for (let t = 0; t < 200; t++) { const old = history[t]; history.push(P.map((row, i) => (known.has(i) ? start[i] : [0, 1].map(c => row.reduce((s, w, j) => s + w * old[j][c], 0))))); }
  return history;
}
export function LabelSpreadLab() {
  const [id, setId] = useState(13), [t, setT] = useState(200), [on, setOn] = useState(true);
  const history = useMemo(() => spread(on ? edges0 : edges0.map(r => r.map(() => 0))), [on]), s = history[t][id];
  return <FlowLab id="message-label-spread" label="How do the ten known labels reach a member?">
    <Canvas label={`After ${t} rounds member ${id} has scores ${num(s[0])} and ${num(s[1])}`} max={420} height={178}>
      {E => { const X = r => 30 + Math.sqrt(r / 200) * (E - 48), Y = v => 140 - v * 118; return <g>
        <T x={0} y={12} a="start" c={ink.muted}>score</T>
        {[0, 0.5, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[30, Y(v)], [E - 16, Y(v)]]} /><T x={24} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[0, 10, 50, 200].map(r => <T key={r} x={X(r)} y={157} c={ink.muted}>{r}</T>)}<T x={(E + 14) / 2} y={173}>round</T>
        {[0, 1].map(c => <L key={c} plain c={clubs[c]} sw={2.2} p={history.map((h, r) => [X(r), Y(h[id][c])])} />)}
        {[0, 1].map(c => <Mark key={c} x={X(t)} y={Y(s[c])} c={clubs[c]} shape={c ? 'diamond' : 'circle'} size={4.4} />)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: `Mr. Hi: ${num(s[0])}`, shape: 'circle', c: clubs[0] }, { name: `officers: ${num(s[1])}`, shape: 'diamond', c: clubs[1] }]} />
    <FlowControls><FlowSlider name="Rounds" value={t} min={0} max={200} step={1} onChange={setT} /><FlowChoice label="Relationships" options={[[true, 'all 78'], [false, 'none']]} value={on} onChange={setOn} /><Member value={id} onChange={setId} /></FlowControls>
    <FlowReadout>{fit.includes(id) ? <>Member {id} is one of the ten with a known club, so its scores never move.</> : s[0] === 0 && s[1] === 0 ? <>No known label has reached member {id}.</> : <>Member {id} is assigned to <strong>{s[1] > s[0] ? 'the officers' : 'Mr. Hi'}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Clip, Key, L, Mark, Photo, Pick, T, Waiting, ink, num, usePainted, useSaved } from './PoseShared.jsx';
import { LEGEND, NAMES, Person } from './PoseFigures.jsx';
import { JOINTS, K, OTHER, body, halfBox, jointScore, place } from '../../../data/pose-action-models.js';

/* ------------------------------------------------------------ section 3: one joint, two places */

const READ = [['fitted peak', 'map loss, fitted peak'], ['highest cell', 'map loss, highest cell'], ['weighted average', 'map loss, weighted average'], ['point', 'point loss, its own average']];
const SEEN = [['0', 'facing us'], ['1', 'from behind'], ['2', 'covered']];
export function TwoPlacesLab() {
  const { data, error } = useSaved('covered-head.json');
  const [who, setWho] = useState(7), [seen, setSeen] = useState('2'), [read, setRead] = useState('fitted peak');
  if (!data) return <Waiting error={error} what="saved maps" />;
  return <TwoPlacesView {...{ data, who, setWho, seen, setSeen, read, setRead }} />;
}
function TwoPlacesView({ data, who, setWho, seen, setSeen, read, setRead }) {
  const i = who - 1, k = Number(seen), point = read === 'point';
  const map = (point ? data.point : data.map)[i][k], answer = (point ? data['point readings'] : data['map readings'][read])[i][k];
  const [a, b] = [data.joints[i][5], data.joints[i][6]], top = Math.max(...map.flat());
  const heat = usePainted(24, 24, n => { const v = Math.max(0, map[n / 24 | 0][n % 24]) / top; return [10 + 218 * v, 10 + 173 * v, 10 + 72 * v]; }, [map, top]);
  const far = q => Math.hypot(answer[0] - q[0], answer[1] - q[1]), name = READ.find(r => r[0] === read)[1];
  // a: the left wrist if the figure faces us; b: if it is seen from behind. Crossed arms put a on the picture's left.
  const ends = a[0] > b[0] ? [a, b] : [b, a], sideOf = q => (q === ends[0] ? 'right' : 'left');
  const known = k === 2 ? `If the figure faces us, its left wrist is the one on the picture’s ${sideOf(a)}.` : `The correct one is on the picture’s ${sideOf(k ? b : a)}.`;
  return <FlowLab id="pa-two-places-lab" label="Where does the network put the left wrist?">
    <Canvas label={`Figure ${who}, ${SEEN[k][1]}, and the map for its left wrist. By ${name} the answer is ${num(far(ends[0]), 0)} pixels from the wrist on the picture's right and ${num(far(ends[1]), 0)} from the one on its left. ${known}`} max={400} height={E => (E - 10) / 2 + 18}>
      {E => { const w = (E - 10) / 2, s = w / 96, y0 = 16, marks = x0 => <g>{[a, b].map((q, n) => <g key={n}><C x={x0 + q[0] * s} y={y0 + q[1] * s} r={6} c="#111" fill="none" sw={4} /><C x={x0 + q[0] * s} y={y0 + q[1] * s} r={6} c={ink.truth} fill="none" sw={2} /></g>)}
        <Mark x={x0 + answer[0] * s} y={y0 + answer[1] * s} shape="cross" c={ink.bad} size={4.2} /></g>;
      return <g><T x={0} y={10} a="start">picture</T><T x={w + 10} y={10} a="start">map</T>
        <Clip x={0} y={y0} w={w} h={w}><Photo x={-k * w} y={y0 - i * w} w={3 * w} h={7 * w} file="lab-figures.png" /></Clip>{marks(0)}
        <Photo x={w + 10} y={y0} w={w} h={w} href={heat} />{marks(w + 10)}</g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Network and reading" value={read} options={READ} onChange={setRead} />
      <FlowSlider name="Figure" value={who} min={1} max={7} step={1} onChange={setWho} format={v => (v === 7 ? '7 (chosen)' : v)} />
      <FlowChoice label="Head" options={SEEN} value={seen} onChange={setSeen} />
    </FlowControls>
    <FlowReadout>The answer lies <strong>{num(far(ends[0]), 0)} px</strong> from the wrist on the picture’s right and <strong>{num(far(ends[1]), 0)} px</strong> from the one on its left. {known}</FlowReadout>
    <Key items={[{ name: 'the two wrists', shape: 'circle', hollow: true, c: ink.truth }, { name: 'answer for “left wrist”', shape: 'cross', c: ink.bad }, { name: 'bright: high in the map', shape: 'square', c: ink.guess }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: what does an error cost? */

const MOVED = [['5', 'left wrist moved'], ['7', 'left hip moved'], ['1', 'left shoulder moved'], ['all', 'every joint moved'], ['swap', 'both wrists exchanged']];
const SHAPE = body([[1.3, 1.9], [0.5, 0.2]], [[0.15, 0.1], [0.15, 0.1]]);
export function CostLab() {
  const [kind, setKind] = useState('5'), [distance, setDistance] = useState(10), [torso, setTorso] = useState(60);
  const p = SHAPE.map(q => q.map(v => v * torso)), area = halfBox(p);
  const off = j => (kind === 'swap' ? (j === 5 || j === 6 ? Math.hypot(p[5][0] - p[6][0], p[5][1] - p[6][1]) : 0) : kind === 'all' || Number(kind) === j ? distance : 0);
  const each = p.map((_, j) => jointScore(off(j), area, K[j])), mean = each.reduce((a, b) => a + b, 0) / 13;
  const main = kind === 'swap' ? 5 : kind === 'all' ? 5 : Number(kind);
  return <FlowLab id="pa-cost-lab" label="What does an error cost?">
    <Canvas label={`A person with a torso of ${torso} pixels. ${MOVED.find(m => m[0] === kind)[1]}. OKS ${num(mean, 2)}.`} max={300} height={200}>
      {E => { const f = 0.62, q = place(SHAPE, E / 2 - 6, 92, torso * f), step = [distance * f * 0.8, distance * f * 0.6];
        const to = j => (kind === 'swap' ? q[OTHER[j]] : [q[j][0] + step[0], q[j][1] + step[1]]), moved = q.map((_, j) => j).filter(j => off(j) > 0);
        return <g><Person p={q} s={torso * f} />{moved.map(j => <g key={j}><L plain c={ink.guess} dash="3 3" sw={1.6} p={[q[j], to(j)]} /><Mark x={to(j)[0]} y={to(j)[1]} shape="cross" c={ink.guess} size={3.6} /></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Error" value={kind} options={MOVED} onChange={setKind} />
      {kind !== 'swap' && <FlowSlider name="Distance" value={distance} min={0} max={40} step={1} onChange={setDistance} format={v => `${v} px`} />}
      <FlowSlider name="Torso" value={torso} min={20} max={80} step={5} onChange={setTorso} format={v => `${v} px`} />
    </FlowControls>
    <FlowReadout>{kind === 'all' ? 'The wrists score' : `${kind === 'swap' ? 'Each wrist' : `The ${JOINTS[main]}`} scores`} <strong>{num(each[main], 2)}</strong>, the person <strong>{num(mean, 2)}</strong> (area {num(area, 0)} square pixels).</FlowReadout>
    <Key items={[...LEGEND, { name: 'answer', shape: 'cross', c: ink.guess }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: what did the model need to see? */

const VIEW = [['one', 'one frame'], ['any', 'any order'], ['in', 'in order']], MIX = [9, 2, 13, 6, 0, 11, 4, 14, 7, 1, 12, 5, 10, 3, 8];
const WHO = { one: [['one frame', 'one-frame model']], any: [['any order', 'any-order model']], in: [['hand-made, in order', 'hand-made numbers'], ['network, in order, seed 0', 'network']] };
export function EvidenceLab() {
  const { data, error } = useSaved('action-clips.json');
  const [clip, setClip] = useState('12'), [view, setView] = useState('in'), [at, setAt] = useState(8);
  if (!data) return <Waiting error={error} what="clips" />;
  const i = Number(clip), k = view === 'one' ? 7 : view === 'any' ? MIX[at - 1] : at - 1, truth = data.action[i];
  const trail = view === 'in' ? data.joints[i].slice(0, k + 1) : [];
  return <FlowLab id="pa-evidence-lab" label="What did the model need to see?">
    <Canvas label={`A clip of ${NAMES[truth]}, shown as ${VIEW.find(v => v[0] === view)[1]}. Frame shown: ${k + 1}.`} max={300} height={170}>
      {E => { const s = 31, X = q => [E / 2 + s * q[0], 86 + s * q[1]], p = data.joints[i][k].map(X);
        return <g>{trail.length > 1 && [5, 6].map(j => <L key={j} plain c={j === 5 ? ink.left : ink.right} dash={j === 6 ? '4 3' : undefined} sw={1.1} p={trail.map(f => X(f[j]))} />)}<Person p={p} s={s} /><T x={4} y={12} a="start" c={ink.muted}>{view === 'any' ? 'order unknown' : `frame ${k + 1}`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Clip" value={clip} options={data.action.map((a, n) => [String(n), `${NAMES[a]} (${n % 2 + 1})`])} onChange={setClip} />
      <FlowChoice label="Shown" options={VIEW} value={view} onChange={setView} />
      {view !== 'one' && <FlowSlider name="Step through" value={at} min={1} max={15} step={1} onChange={setAt} format={v => `${v} of 15`} />}
    </FlowControls>
    <FlowReadout>True action: <strong>{NAMES[truth]}</strong>. {WHO[view].map(([key, name], n) => <span key={key}>{n > 0 && ' '}The {name} {name.endsWith('numbers') ? 'give' : 'gives'} <strong>{NAMES[data.answers[key][i]]}</strong>.</span>)}</FlowReadout>
    <Key items={LEGEND} />
  </FlowLab>;
}

import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, ink, num } from './AcShared.jsx';
import { Axis, Bar, Lanes, Pushes, Squares, VerdictKey, truth } from './AcFigures.jsx';
import { closeGaps, dropShort, eventCounts, pool, rates, runs, segmentCounts, toSeconds } from '../../../data/audio-classification-model.js';
import { saved } from '../../../data/audio-classification-data.js';

/* Labs of the audio classification lesson. All three compute in the page (audio-classification-model.js). */

const files = '/learn-code/audio-classification/';
const two = v => (v === null ? 'undefined' : v.toFixed(2));
const words = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Starting one sound pauses every other one on the page. */
const pauseOthers = event => document.querySelectorAll('audio').forEach(player => { if (player !== event.currentTarget) player.pause(); });

/** Sound files with a description of what was measured. Nothing plays by itself. */
export function Sounds({ items }) {
  return <ul className="acls-sounds">{items.map(item => <Sound key={item[0]} item={item} />)}</ul>;
}
function Sound({ item: [file, title, heard] }) {
  const [refused, setRefused] = useState(false);
  return <li><span><strong>{title}</strong> {heard}</span>
    <audio controls preload="none" src={files + file} aria-label={title} onPlay={pauseOthers} onError={() => setRefused(true)} onPlaying={() => setRefused(false)} />
    <span role="status">{refused && 'The sound could not be played here. Nothing in the lesson depends on hearing it.'}</span></li>;
}

/* ------------------------------------------------------------ section 5 */

const base = [0.1, 0.2, 0.9, 0.8, 0.1, 0.1];
const names = { max: 'max', average: 'average', linear: 'linear softmax' };
export function PoolLab() {
  const [rule, setRule] = useState('linear'), [label, setLabel] = useState('yes'), [height, setHeight] = useState(0.9);
  const p = base.map((v, j) => (j === 2 ? height : v)), { score, slope } = pool(p, rule), way = label === 'yes' ? 1 : -1, push = slope.map(v => v * way);
  const up = push.map((v, j) => (v > 0.005 ? j : -1)).filter(j => j >= 0), down = push.map((v, j) => (v < -0.005 ? j : -1)).filter(j => j >= 0);
  const say = steps => (steps.length === 6 ? 'all six steps' : `${steps.length === 1 ? 'step' : 'steps'} ${steps.join(', ')}`);
  return <FlowLab id="acls-pool-lab" label="What does one clip label tell each step?">
    <Canvas label={`Six step scores ${p.map(v => num(v, 2)).join(', ')}. Pooled by ${names[rule]} the clip score is ${two(score)}. With the label ${label}, ${up.length ? `${say(up)} pushed up` : 'nothing is pushed up'}, ${down.length ? `${say(down)} pushed down` : 'nothing is pushed down'}.`} height={136} max={236}>
      {() => <g>{p.map((v, j) => <g key={j}><R x={j * 39 + 6} y={62 - v * 44} w={27} h={v * 44} r={0} sw={1} c={ink.knock} fill={`${ink.knock}55`} /><T x={j * 39 + 19.5} y={11} c={ink.text}>{num(v, 2)}</T><T x={j * 39 + 19.5} y={75} c={ink.muted}>{j}</T></g>)}
        <L plain c={ink.axis} sw={1} p={[[0, 62], [234, 62]]} />{rule === 'linear' && score > 0.02 && <L plain c={ink.text} sw={1.2} dash="3 3" p={[[0, 62 - score / 2 * 44], [234, 62 - score / 2 * 44]]} />}
        <Pushes x={0} y={96} w={39} values={push} /></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Pooling" options={Object.entries(names)} value={rule} onChange={setRule} />
      <FlowChoice label="Clip label" options={[['yes', 'yes'], ['no', 'no']]} value={label} onChange={setLabel} />
      <FlowSlider name="Score of step 2" value={height} min={0} max={1} step={0.05} onChange={setHeight} format={v => num(v, 2)} />
    </FlowControls>
    <FlowReadout>Clip score <strong>{two(score)}</strong>. The label “{label}” pushes {up.length ? <>{say(up)} up</> : 'no step up'} and {down.length ? <>{say(down)} down</> : 'no step down'}.</FlowReadout>
    <Key items={[{ name: 'pushed up', line: true, c: ink.good }, { name: 'pushed down', line: true, c: ink.bad }, ...(rule === 'linear' ? [{ name: 'half the clip score', line: true, dash: '3 3', c: ink.text }] : [])]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function EventsLab() {
  const [which, setWhich] = useState(0), [limit, setLimit] = useState(0.5), [gap, setGap] = useState(0), [shortest, setShortest] = useState(1);
  const { kind, p, events } = saved[which], found = useMemo(() => dropShort(closeGaps(runs(p.map(v => v >= limit)), gap), shortest).map(run => [kind, ...toSeconds(run)]), [p, limit, gap, shortest, kind]);
  const reference = events.map(e => [kind, ...e]), counts = eventCounts(reference, found);
  return <FlowLab id="acls-events-lab" label="Which rule loses an event, and which one joins two?">
    <Canvas label={`Scores of the trained network for ${kind} over 10 seconds, with the threshold ${num(limit, 2)}. True events: ${events.map(([a, b]) => `${a} to ${b}`).join(', ')} seconds. Events made from the scores: ${found.length ? found.map(([, a, b]) => `${num(a, 2)} to ${num(b, 2)}`).join(', ') : 'none'}.`} height={146}>
      {E => { const x = 40, w = E - x - 4, px = t => x + t / 10 * w, py = v => 74 - v * 66;
        return <g><T x={x - 5} y={14} a="end" c={ink.muted}>1</T><T x={x - 5} y={77} a="end" c={ink.muted}>0</T><T x={x - 5} y={46} a="end" c={ink.text}>score</T>
          {p.map((v, j) => { const [a, b] = toSeconds([j, j + 1]); return <R key={j} x={px(a)} y={py(v)} w={px(b) - px(a) + 0.15} h={74 - py(v)} r={0} sw={0} c="none" fill={v >= limit ? ink[kind] : ink.line} />; })}
          <L plain c={ink.axis} sw={1} p={[[x, 74], [x + w, 74]]} /><L plain c={ink.text} sw={1.3} dash="4 3" p={[[x, py(limit)], [x + w, py(limit)]]} />
          <T x={x - 5} y={93} a="end" c={ink.text}>true</T>{events.map(([a, b]) => <Bar key={a} x={px(a)} y={83} w={px(b) - px(a)} h={12} kind={kind} solid />)}
          <T x={x - 5} y={113} a="end" c={ink.text}>found</T>{found.map(([, a, b]) => <Bar key={a} x={px(a)} y={103} w={px(b) - px(a)} h={12} kind={kind} />)}
          <Axis x={x} y={122} w={w} from={0} to={10} ticks={[0, 2, 4, 6, 8, 10]} digits={0} /><T x={x + 0.9 * w} y={136} c={ink.muted}>s</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Scores" options={saved.map((s, i) => [i, s.name])} value={which} onChange={setWhich} />
      <FlowSlider name="Threshold" value={limit} min={0.05} max={0.95} step={0.05} onChange={setLimit} format={v => num(v, 2)} />
      <FlowSlider name="Close gaps of up to, steps" value={gap} min={0} max={12} step={1} onChange={setGap} format={v => num(v)} />
      <FlowSlider name="Drop events under, steps" value={shortest} min={1} max={12} step={1} onChange={setShortest} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>{words(found.length, 'event')} found, <strong>{counts.correct}</strong> of {words(events.length, 'true event')} matched (start within 0.2 s, end within 0.2 s or half the length). {found.length > 0 && found.length <= 4 && <>Found: {found.map(([, a, b]) => `${num(a, 2)} to ${num(b, 2)} s`).join('; ')}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function ScorersLab() {
  const [end, setEnd] = useState(4.2), [pieces, setPieces] = useState(1), [tolerance, setTolerance] = useState(0.2);
  const middle = (1 + end) / 2, motor = pieces === 1 ? [['motor', 1, end]] : [['motor', 1, middle - 0.15], ['motor', middle + 0.15, end]];
  const found = [...motor, ['knock', 2.3, 3.1], ['alarm', 7.2, 8.4]], s = segmentCounts(truth, found), e = eventCounts(truth, found, tolerance);
  return <FlowLab id="acls-scorers-lab" label="When do the two ways of scoring disagree?">
    <Canvas label={`Output with the motor found from 1.0 to ${num(end, 1)} seconds in ${words(pieces, 'piece')}; knock and alarm are exact. Scoring segments: F1 ${two(rates(s).f1)}. Events: F1 ${two(rates(e).f1)}.`} height={218}>
      {E => { const x = 40, w = E - x - 2; return <g><Lanes x={x} w={w} y={2} found={found} /><Axis x={x} y={122} w={w} from={0} to={10} ticks={[0, 2, 4, 6, 8, 10]} digits={0} /><Squares x={x} w={w} y={146} found={found} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Found motor ends at, s" value={end} min={2} max={9} step={0.1} onChange={setEnd} format={v => num(v, 1)} />
      <FlowChoice label="Found motor" options={[[1, 'one piece'], [2, 'two pieces']]} value={pieces} onChange={setPieces} />
      <FlowSlider name="Tolerance, s" value={tolerance} min={0.1} max={0.5} step={0.1} onChange={setTolerance} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>Scoring segments: {s.correct} correct, {s.false} false, {s.missed} missed, F1 <strong>{two(rates(s).f1)}</strong>. Events: {e.correct} correct, {e.false} false, {e.missed} missed, F1 <strong>{two(rates(e).f1)}</strong>.</FlowReadout>
    <VerdictKey />
  </FlowLab>;
}

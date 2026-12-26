import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Picture, R, T, fixed, ink, num } from './SslauShared.jsx';
import { drawHoles, meanRun, minutesFor, neighbour, neighbourOften, pictureAddress, startChance, tell, unpack } from '../../../data/ssl-audio-model.js';
import results from '../../../data/ssl-audio-results.js';
import { ARMS, MINUTES, average, minuteAxis } from './SslauFigures.jsx';

/* Labs of the lesson on listening without a transcript. */

const percent = v => `${Math.round(100 * v)}%`;
const LETTERS = 'abcdefghijkl';
/** Runs of the same sound: [sound, first frame, frames]. */
export const runsOf = sounds => sounds.reduce((all, s, t) => { const last = all[all.length - 1]; if (last && last[0] === s) last[2] += 1; else all.push([s, t, 1]); return all; }, []);

/* ------------------------------------------------ 1. how long must a hole be? */
export function HoleLab() {
  const [M, setM] = useState(1), [share, setShare] = useState(0.5), [seed, setSeed] = useState(1);
  const { picture, sounds } = results.strip, frames = sounds.length;
  const src = useMemo(() => pictureAddress(unpack(picture), frames, 24), [picture, frames]);
  const hidden = useMemo(() => drawHoles(frames, M, share, seed), [frames, M, share, seed]);
  const now = neighbour(sounds, hidden), often = useMemo(() => neighbourOften(sounds, M, share), [sounds, M, share]);
  return <FlowLab id="sslau-hole-lab" label="At which length does the neighbour stop giving the hidden frame away?">
    <Canvas label={`A recording of 2.4 seconds in 120 frames. ${now.count} frames are hidden, in ${now.runs} holes. Below, the row of its sounds.`} height={118} fit max={360}>
      {E => { const w = (E - 4) / frames; return <g><T x={2} y={10} a="start">2.4 seconds of tape</T><Picture x={2} y={16} w={E - 4} h={62} src={src} />
        {runsOf(hidden).map(([h, t, n]) => h && <R key={t} x={2 + t * w} y={16} w={n * w} h={62} c="none" fill={ink.ground} sw={0} r={0} />)}
        {runsOf(hidden).map(([h, t, n]) => h && <L key={`m${t}`} plain sw={3} c={ink.P1} p={[[2 + t * w, 83], [2 + (t + n) * w, 83]]} />)}
        {runsOf(sounds).map(([s, t, n], i) => <g key={t}><R x={2 + t * w} y={89} w={n * w} h={14} c="none" fill={i % 2 ? '#3a362f' : '#5a5348'} sw={0} r={0} />{n * w > 7 && <T x={2 + (t + n / 2) * w} y={100} c={ink.text}>{LETTERS[s]}</T>}</g>)}
        <T x={2} y={115} a="start" c={ink.muted}>the true sounds</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'hidden from the network', line: true, c: ink.P1 }]} />
    <FlowControls>
      <FlowChoice label="Frames in a stretch" value={M} onChange={setM} options={[1, 2, 4, 8, 16].map(v => [v, String(v)])} />
      <FlowChoice label="Hidden" value={share} onChange={setShare} options={[[0.3, '30%'], [0.5, '50%'], [0.7, '70%']]} />
      <div className="flow-choice"><button type="button" onClick={() => setSeed(seed + 1)}>Other holes</button></div>
    </FlowControls>
    <FlowReadout>In <strong>{percent(often)}</strong> of the hidden frames the nearest visible frame has the same sound (this recording, 300 draws). A stretch starts at a frame with chance {fixed(startChance(share, M), 3)}; far from the ends a hole is {fixed(meanRun(share, M), 1)} frames long on average.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 2. how much does a name tell? */
export function NamesLab() {
  const [one, setOne] = useState(90), [two, setTwo] = useState(10), [split, setSplit] = useState(false);
  const heaps = [[one, 100 - one], [two, 100 - two]], table = split ? heaps.flatMap(r => [r.map(v => v / 2), r.map(v => v / 2)]) : heaps, v = tell(table);
  const names = split ? ['1', '2', '3', '4'] : ['1', '2'];
  return <FlowLab id="sslau-names-lab" label="How much does the number of the heap tell about the sound?">
    <Key items={[{ name: 'sound a', shape: 'square', c: ink.neutral }, { name: 'sound s', shape: 'square', c: ink.axis }]} />
    <Canvas label={table.map((r, i) => `Name ${names[i]}: ${num(r[0], 1)} frames of a, ${num(r[1], 1)} of s`).join('. ')} height={100} fit max={320}>
      {E => { const u = (E - 58) / 100, h = split ? 18 : 30, step = split ? 24 : 46; return <g>{table.map((r, i) => { const y = 4 + i * step; return <g key={names[i]}><T x={3} y={y + h / 2 + 4} a="start" c={ink.text}>{`name ${names[i]}`}</T>
        <R x={50} y={y} w={u * r[0]} h={h} c={ink.neutral} fill={ink.neutral} o={0.75} r={0} sw={0} /><R x={50 + u * r[0]} y={y} w={u * r[1]} h={h} c={ink.axis} fill={ink.axis} o={0.9} r={0} sw={0} /></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Frames of a in heap 1" value={one} min={0} max={100} step={10} onChange={setOne} />
      <FlowSlider name="Frames of a in heap 2" value={two} min={0} max={100} step={10} onChange={setTwo} />
      <FlowChoice label="Heaps" value={split} onChange={setSplit} options={[[false, 'as they are'], [true, 'each split at random']]} />
    </FlowControls>
    <FlowReadout>{v.before === 0 ? 'Only one sound is left, so there is nothing to tell.' : <>The names take away <strong>{fixed(v.told, 3)}</strong> of the doubt. It falls from {fixed(v.before, 3)} to {fixed(v.after, 3)} nats.</>}{split ? ' Four names instead of two, and nothing gained.' : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 3. how many written minutes? */
const say = r => (r.reached ? (r.above ? `more than ${r.above} and at most ${r.at}` : `at most ${r.at}`) : `more than ${r.above}`);
export function MinutesLab() {
  const [goal, setGoal] = useState(0.15), [rival, setRival] = useState('H');
  const at = arm => minutesFor(MINUTES.map(n => average(results.finals[arm][n])), MINUTES, goal), show = ['P1', rival];
  return <FlowLab id="sslau-minutes-lab" label="How many written minutes does each way need?">
    <Key items={Object.entries(ARMS).map(([k, a]) => ({ ...a, line: false }))} />
    <Canvas label={Object.entries(ARMS).map(([k, a]) => `${a.name}: ${MINUTES.map(n => `${fixed(average(results.finals[k][n]), 3)} with ${n} minutes`).join(', ')}`).join('. ')} height={162} fit max={340}>
      {E => { const { b, frame } = minuteAxis(E, 128, 0.5); return <g>{frame}
        <L plain c={ink.text} dash="4 3" p={[[30, b.y(goal)], [E - 6, b.y(goal)]]} />
        {Object.entries(ARMS).map(([k, a]) => { const bright = show.includes(k), p = MINUTES.map(n => [b.x(n), b.y(average(results.finals[k][n]))]); return <g key={k} opacity={bright ? 1 : 0.4}><L plain c={a.c} sw={bright ? 2.4 : 1.4} p={p} />{p.map(([x, y]) => <Mark key={x} x={x} y={y} shape={a.shape} c={a.c} size={3.6} />)}</g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Edits per sound you accept" value={goal} min={0.05} max={0.45} step={0.01} onChange={setGoal} format={v => fixed(v, 2)} />
      <FlowChoice label="Listener against" value={rival} onChange={setRival} options={[['H', 'the hand rule'], ['L', 'written minutes only'], ['HP', 'both together']]} />
    </FlowControls>
    <FlowReadout>Written minutes needed to get down to {fixed(goal, 2)}: the listener <strong>{say(at('P1'))}</strong>, {{ H: 'the hand rule', L: 'written minutes only', HP: 'both together' }[rival]} <strong>{say(at(rival))}</strong>.</FlowReadout>
  </FlowLab>;
}

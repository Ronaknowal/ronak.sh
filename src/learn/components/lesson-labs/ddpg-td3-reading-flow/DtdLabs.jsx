import { useDeferredValue, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, T, fixed, ink, num, signed } from './DtdShared.jsx';
import { plot } from './DtdFigures.jsx';
import { askVisitors, bumpCurve, climb, comfort, generator, journeySlope, promiseErrors, qValue, settings, slopeInA, twoCritics, walk, wayBack } from '../../../data/ddpg-td3-model.js';

/* Labs of the DDPG and TD3 lesson. */

/** Round marks for an axis from lo to hi, at most five. */
const ticks = (lo, hi) => { const d = [0.5, 1, 2, 5, 10, 20, 50].find(t => (hi - lo) / t <= 4.5) ?? 100, out = []; for (let v = Math.ceil(lo / d) * d; v <= hi + 1e-9; v += d) out.push(v); return out; };
const Side = ({ box, E, values }) => values.map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[28, box.y(v)], [E - 6, box.y(v)]]} /><T x={24} y={box.y(v) + 3.6} a="end">{num(v)}</T></g>);

export function SlopeLab() {
  const [k, setK] = useState(0.2), [s, setS] = useState(4);
  const a = -k * s, up = slopeInA(k, s, a), rows = walk(k, s, 3), total = journeySlope(k, s);
  const lo = -4.2, hi = 4.2, qs = Array.from({ length: 85 }, (_, i) => lo + (hi - lo) * i / 84), values = qs.map(x => qValue(k, s, x));
  const top = Math.max(...values), bottom = Math.max(Math.min(...values), top - 45), way = Math.abs(total) < 0.005 ? 'nothing to change' : total > 0 ? 'raise k' : 'lower k';
  return <FlowLab id="dtd-slope-lab" label="Which way should k move?">
    <Canvas label={`q over the action at s = ${num(s)} for k = ${fixed(k, 3)}. The policy's action is ${fixed(a, 2)}; the slope of q there is ${fixed(up, 2)}.`} height={150} max={330}>
      {E => { const box = plot({ x0: 28, x1: E - 6, y0: 10, y1: 116, xs: [lo, hi], ys: [bottom, top + 1] }), q = qValue(k, s, a), reach = 0.9, ends = [(bottom - q) / up, (top + 1 - q) / up].sort((m, n) => m - n), from = Math.max(-reach, lo - a, Math.abs(up) < 1e-9 ? -reach : ends[0]), to = Math.min(reach, hi - a, Math.abs(up) < 1e-9 ? reach : ends[1]); return <g>
        <Side box={box} E={E} values={ticks(bottom, top)} />
        <L plain sw={2.6} c={ink.critic} p={qs.map((x, i) => [x, values[i]]).filter(([, v]) => v >= bottom).map(([x, v]) => [box.x(x), box.y(v)])} />
        <L plain sw={2} dash="6 4" c={ink.actor} p={[from, to].map(d => [box.x(a + d), box.y(q + d * up)])} /><Mark x={box.x(a)} y={box.y(q)} c={ink.actor} size={4.5} />
        {[-4, -2, 0, 2, 4].map(v => <T key={v} x={box.x(v)} y={130}>{num(v)}</T>)}<T x={(22 + E) / 2} y={145}>action a at s = {num(s)}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'q of each action', line: true, c: ink.critic }, { name: `the policy’s action ${fixed(a, 2)}, and the slope there`, shape: 'circle', c: ink.actor }]} />
    <FlowControls>
      <FlowSlider name="k" value={k} min={0} max={1} step={0.001} onChange={setK} format={v => fixed(v, 3)} />
      <FlowChoice label="Start s" options={[[4, '4'], [1, '1'], [-2, '−2']]} value={s} onChange={setS} />
      <FlowChoice label="Jump to" options={[[0.2, 'k = 0.2'], [0.628, 'k = 0.628']]} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>Slope of q in a: {fixed(up, 2)}. Times −s, that is {fixed(rows[0].product, 2)} for this step, then {fixed(rows[1].product, 2)} and {fixed(rows[2].product, 2)} for the next two, weights included. Whole journey: <strong>{signed(total, 2)}</strong>, so {way}.</FlowReadout>
  </FlowLab>;
}

const amounts = [10, 30, 100, 1000], count = n => (n === 1000 ? '1,000' : String(n)), sets = 200;
const mean = list => list.reduce((s, v) => s + v, 0) / list.length;
export function PromiseLab() {
  const [n, setN] = useState(30), [noise, setNoise] = useState(1), [start, setStart] = useState(-1), [seed, setSeed] = useState(4);
  const one = useMemo(() => { const data = askVisitors(generator(seed * 101 + 7), n, noise); return { data, curve: bumpCurve(data) }; }, [n, noise, seed]);
  const many = useMemo(() => { const r = promiseErrors(n, noise, 11, sets); return { stop: mean(r.stop), anywhere: mean(r.anywhere) }; }, [n, noise]);
  const from = Math.round((start + 2) * 100), end = climb(one.curve, from), a = settings[end], promise = one.curve[end], gap = promise - comfort(a);
  const all = [...one.curve, ...one.data.y, -2.2, 1.2], lo = Math.min(...all), hi = Math.max(...all), thin = settings.map((x, i) => i).filter(i => i % 4 === 0);
  return <FlowLab id="dtd-promise-lab" label="When is the promise too high?">
    <Canvas label={`${count(n)} answers with noise ${noise}. The actor starts at ${fixed(start, 1)} and stops at ${fixed(a, 2)}. Promise ${fixed(promise, 2)}, truth ${fixed(comfort(a), 2)}.`} height={156} max={350}>
      {E => { const box = plot({ x0: 28, x1: E - 6, y0: 8, y1: 124, xs: [-2, 2], ys: [lo - 0.1, hi + 0.1] }); return <g>
        <Side box={box} E={E} values={ticks(lo, hi)} />
        {one.data.a.map((x, i) => (n < 1000 || i % 4 === 0) && <C key={i} x={box.x(x)} y={box.y(one.data.y[i])} r={1.6} c={ink.muted} fill="none" sw={1} />)}
        <L plain sw={2} dash="6 4" c={ink.truth} p={thin.map(i => [box.x(settings[i]), box.y(comfort(settings[i]))])} />
        <L plain sw={2.6} c={ink.critic} p={thin.map(i => [box.x(settings[i]), box.y(one.curve[i])])} />
        <L plain sw={3} c={ink.actor} p={[[box.x(a), box.y(promise)], [box.x(a), box.y(comfort(a))]]} />
        <Mark x={box.x(start)} y={box.y(one.curve[from])} hollow c={ink.actor} size={4} /><Mark x={box.x(a)} y={box.y(promise)} c={ink.actor} size={4.5} />
        {[-2, -1, 0, 1, 2].map(v => <T key={v} x={box.x(v) + (v === 2 ? -3 : 0)} y={138}>{num(v)}</T>)}<T x={(22 + E) / 2} y={152}>heater setting a</T></g>; }}
    </Canvas>
    <Key items={[{ name: n === 1000 ? 'answers (every 4th shown)' : 'answers', shape: 'circle', hollow: true, c: ink.muted }, { name: 'critic’s curve', line: true, c: ink.critic }, { name: 'truth', line: true, dash: '6 4', c: ink.truth }, { name: 'actor: start (open), stop (full); the bar is the promise error', shape: 'circle', c: ink.actor }]} />
    <FlowControls>
      <FlowChoice label="Answers" options={amounts.map(v => [v, count(v)])} value={n} onChange={setN} />
      <FlowChoice label="Noise in an answer" options={[[0, 'none'], [0.5, '0.5'], [1, '1']]} value={noise} onChange={setNoise} />
      <FlowSlider name="Actor’s start" value={start} min={-2} max={2} step={0.1} onChange={setStart} format={v => fixed(v, 1)} />
      <FlowChoice label="Visitors" options={[['new', 'ask new ones']]} value={null} onChange={() => setSeed(seed + 1)} />
    </FlowControls>
    <FlowReadout>This curve promises {fixed(promise, 2)} at {fixed(a, 2)}; the truth there is {fixed(comfort(a), 2)}, an error of {signed(gap, 2)}. Over {sets} fresh curves the mean error is <strong>{signed(many.stop, 2)}</strong> where the actor stops and {signed(many.anywhere, 2)} at a random setting.</FlowReadout>
  </FlowLab>;
}

export function PairLab() {
  const [shared, setShared] = useState(false), [noise, setNoise] = useState(1), [seed, setSeed] = useState(6);
  const pick = useMemo(() => twoCritics(shared, noise, seed, 1), [shared, noise, seed]);
  const average = useMemo(() => twoCritics(shared, noise, 5, sets).mean, [shared, noise]);
  const { one, two, end } = pick, a = settings[end], all = [...one, ...two, -2.2, 1.2], lo = Math.min(...all), hi = Math.max(...all), thin = settings.map((x, i) => i).filter(i => i % 4 === 0);
  return <FlowLab id="dtd-pair-lab" label="What can a second critic take away?">
    <Canvas label={`Two critics, ${shared ? 'the same answers' : 'each with its own answers'}, noise ${noise}. The actor of the first stops at ${fixed(a, 2)}. First ${fixed(one[end], 2)}, second ${fixed(two[end], 2)}, truth ${fixed(comfort(a), 2)}.`} height={156} max={350}>
      {E => { const box = plot({ x0: 28, x1: E - 6, y0: 8, y1: 124, xs: [-2, 2], ys: [lo - 0.1, hi + 0.1] }), line = c => thin.map(i => [box.x(settings[i]), box.y(c[i])]); return <g>
        <Side box={box} E={E} values={ticks(lo, hi)} />
        <L plain sw={2} dash="6 4" c={ink.truth} p={thin.map(i => [box.x(settings[i]), box.y(comfort(settings[i]))])} />
        <L plain sw={2.6} c={ink.critic} p={line(one)} /><L plain sw={2.4} dash="9 3 2 3" c={ink.second} p={line(two)} />
        <L plain sw={1.4} dash="2 3" c={ink.actor} p={[[box.x(a), 8], [box.x(a), 124]]} /><Mark x={box.x(a)} y={box.y(one[end])} c={ink.actor} size={4.5} /><Mark x={box.x(a)} y={box.y(two[end])} shape="diamond" c={ink.second} size={4} />
        {[-2, -1, 0, 1, 2].map(v => <T key={v} x={box.x(v) + (v === 2 ? -3 : 0)} y={138}>{num(v)}</T>)}<T x={(22 + E) / 2} y={152}>heater setting a</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'first critic; the actor stops at the dot', line: true, c: ink.critic }, { name: 'second critic', line: true, dash: '9 3 2 3', c: ink.second }, { name: 'truth', line: true, dash: '6 4', c: ink.truth }]} />
    <FlowControls>
      <FlowChoice label="The second critic gets" options={[[false, 'its own answers'], [true, 'the same answers']]} value={shared} onChange={setShared} />
      <FlowChoice label="Noise in an answer" options={[[0, 'none'], [1, '1']]} value={noise} onChange={setNoise} />
      <FlowChoice label="Visitors" options={[['new', 'ask new ones']]} value={null} onChange={() => setSeed(seed + 1)} />
    </FlowControls>
    <FlowReadout>At the stop, this pair says {fixed(one[end], 2)} and {fixed(two[end], 2)}; the truth is {fixed(comfort(a), 2)}. Mean errors over {sets} pairs: first {signed(average[0], 2)}, second {signed(average[1], 2)}, <strong>smaller of two {signed(average[2], 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

const steps = n => `${n.toLocaleString('en-US')} ${n === 1 ? 'update' : 'updates'}`;
export function BackLab() {
  const [u, setU] = useState(3), at = useDeferredValue(u);
  const squashed = useMemo(() => wayBack(at, 'tanh'), [at]), inverted = useMemo(() => wayBack(at, 'inverted'), [at]);
  const n = squashed.length - 1, m = inverted.length - 1, last = Math.max(n, m, 5);
  const some = path => { const k = Math.max(1, Math.floor(path.length / 80)); return path.map((v, i) => [i, v]).filter(([i]) => i % k === 0 || i === path.length - 1); };
  return <FlowLab id="dtd-back-lab" label="How long is the way back?">
    <Canvas label={`Action over the updates, from tanh(${fixed(at, 1)}) down to 0.5. With tanh ${steps(n)}, with inverted slopes ${steps(m)}.`} height={164} max={330}>
      {E => { const box = plot({ x0: 28, x1: E - 10, y0: 24, y1: 128, xs: [0, last], ys: [0, 1] }); return <g>
        <T x={2} y={11} a="start" c={ink.text}>action, as a share of the limit</T>
        <Side box={box} E={E} values={[0, 0.5, 1]} />
        <L plain sw={2.8} c={ink.actor} p={some(squashed).map(([i, v]) => [box.x(i), box.y(v)])} />
        <L plain sw={2.4} dash="6 3" c={ink.second} p={some(inverted).map(([i, v]) => [box.x(i), box.y(v)])} />
        <T x={28} y={142} a="start">0</T><T x={E - 10} y={142} a="end">{last.toLocaleString('en-US')}</T><T x={(18 + E) / 2} y={159}>updates</T></g>; }}
    </Canvas>
    <Key items={[{ name: `tanh: ${steps(n)}`, line: true, c: ink.actor }, { name: `inverted slopes: ${steps(m)}`, line: true, dash: '6 3', c: ink.second }]} />
    <FlowControls><FlowSlider name="u at the start" value={u} min={1} max={4} step={0.1} onChange={setU} format={v => fixed(v, 1)} /></FlowControls>
    <FlowReadout>The action starts at {fixed(Math.tanh(at), 4)} of the limit. The slope that is left there is {fixed(1 - Math.tanh(at) ** 2, 4)}. To come down to half the limit takes <strong>{steps(n)}</strong> with tanh and {steps(m)} with inverted slopes.</FlowReadout>
  </FlowLab>;
}

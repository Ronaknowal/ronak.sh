import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, ink, num } from './ImpalaShared.jsx';
import { Arrow } from './ImpalaFigures.jsx';
import { clipSell, largestStep, newSell, overlap, sellMinusDrive, sweeps, values, walk } from '../../../data/impala-model.js';

/* ------------------------------------------------------------ section 2: which part limits */

export const ACTORS = [4, 8, 12, 16, 24, 32, 48, 64, 128];
export const WORLD = [0.25, 0.5, 1, 2];
export const LEARN = [2, 4, 8, 16];
export function LimitLab() {
  const [n, setN] = useState(2), [w, setW] = useState(2), [l, setL] = useState(2);
  const now = useMemo(() => overlap(ACTORS[n], WORLD[w], LEARN[l], 1000), [n, w, l]);
  const full = now.busy > 0.97, rows = [['learner busy', now.busy, `${Math.round(100 * now.busy)}%`], ['pieces waiting', now.queue / 16, `${now.queue.toFixed(1)} of 16`]];
  return <FlowLab id="imp-limit-lab" label="Which part limits the simulated run?">
    <Canvas label={`Simulated. ${ACTORS[n]} actors give ${now.speed.toFixed(1)} steps per simulated millisecond. Learner busy ${Math.round(100 * now.busy)} percent, ${now.queue.toFixed(1)} pieces waiting.`} max={400} height={66}>
      {E => <g>{rows.map(([name, share, text], i) => <g key={name}><T x={4} y={11 + i * 32} a="start">{name}</T><T x={E - 4} y={11 + i * 32} a="end" c={ink.text} b>{text}</T>
        <R x={4} y={16 + i * 32} w={E - 8} h={11} r={0} c={ink.axis} /><R x={4} y={16 + i * 32} w={(E - 8) * share} h={11} r={0} c={i ? ink.old : ink.fresh} fill={i ? ink.old : ink.fresh} o={0.45} /></g>)}</g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Actors" value={n} min={0} max={ACTORS.length - 1} step={1} onChange={setN} format={i => String(ACTORS[i])} />
      <FlowSlider name="One step of the world, simulated ms" value={w} min={0} max={WORLD.length - 1} step={1} onChange={setW} format={i => String(WORLD[i])} />
      <FlowSlider name="One update of the learner, simulated ms" value={l} min={0} max={LEARN.length - 1} step={1} onChange={setL} format={i => String(LEARN[i])} />
    </FlowControls>
    <FlowReadout><strong>{now.speed.toFixed(1)}</strong> steps per simulated ms; the learner could use at most {(160 / LEARN[l]).toFixed(1)}. {full ? 'The learner is full.' : 'The learner often waits for pieces.'} A piece is on average <strong>{now.lag.toFixed(1)}</strong> updates old when it is used.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: an old slope */

export const ALPHAS = [0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5];
export const LAGS = [0, 1, 4, 8];
export function OldSlopeLab() {
  const [a, setA] = useState(5), [k, setK] = useState(1), alpha = ALPHAS[a], lag = LAGS[k], limit = largestStep(lag);
  const path = walk(alpha, lag, 40), top = 2, out = path.findIndex(v => Math.abs(v) > top), shown = out < 0 ? path : path.slice(0, out);
  const verdict = Math.abs(alpha - limit) < 1e-9 ? 'circles for ever' : alpha < limit ? 'settles at 0' : 'grows without end';
  return <FlowLab id="imp-slope-lab" label="Does a step with an old slope settle?">
    <Canvas label={`Step size ${alpha}, slope ${lag} updates old: x ${verdict}. After 40 updates x is ${num(path[40], 2)}.`} max={400} height={160}>
      {E => { const left = 28, X = i => left + i / 40 * (E - left - 10), Y = v => 22 + (top - v) / (2 * top) * 106;
        return <g>{[-2, -1, 0, 1, 2].map(v => <g key={v}><L plain c={v ? ink.grid : ink.axis} sw={v ? 0.8 : 1.4} p={[[left, Y(v)], [E - 6, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{num(v, 0)}</T></g>)}
          <L plain c={ink.fresh} sw={1.6} p={shown.map((v, i) => [X(i), Y(v)])} />{shown.map((v, i) => <Mark key={i} x={X(i)} y={Y(v)} size={1.9} c={ink.fresh} />)}
          {out > 0 && <T x={E - 6} y={11} a="end" c={ink.wait}>{`leaves the drawing at update ${out}`}</T>}
          {[0, 10, 20, 30, 40].map(v => <T key={v} x={X(v)} y={141} c={ink.muted}>{v}</T>)}<T x={(left + E) / 2} y={156} c={ink.muted}>updates (height: x)</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step size" value={a} min={0} max={ALPHAS.length - 1} step={1} onChange={setA} format={i => String(ALPHAS[i])} />
      <FlowSlider name="Slope is old by, updates" value={k} min={0} max={LAGS.length - 1} step={1} onChange={setK} format={i => String(LAGS[i])} />
    </FlowControls>
    <FlowReadout>x <strong>{verdict}</strong>. With a slope this old, steps below <strong>{limit.toFixed(3)}</strong> settle.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the two limits */

export const RHO = [0.5, 0.75, 1, 1.5, 2, 2.5];
export const CUT = [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5];
export const MARKET = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
export function LimitsLab() {
  const [r, setR] = useState(2), [c, setC] = useState(4), [m, setM] = useState(4);
  const rhoMax = RHO[r], cMax = Math.min(CUT[c], rhoMax), sell = newSell(MARKET[m]), clipped = clipSell(rhoMax, sell), ends = values(clipped);
  const count = useMemo(() => sweeps(rhoMax, cMax, sell), [rhoMax, cMax, m]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = [['old plan', sellMinusDrive(values(newSell(0.4))), ink.old], ['what V-trace measures', sellMinusDrive(ends), ink.vtrace], ['new plan', sellMinusDrive(values(sell)), ink.fresh]];
  return <FlowLab id="imp-limits-lab" label="What do the two limits of V-trace change?">
    <Canvas label={`At the beach, worth of selling minus worth of driving. ${rows.map(([name, v]) => `${name} ${num(v, 2)}`).join('; ')}.`} max={400} height={116}>
      {E => { const X = v => E / 2 + v / 5 * (E / 2 - 8);
        return <g>{rows.map(([name, v, color], i) => <Arrow key={name} {...{ E, y: 22 + i * 28, name, value: v, c: color, X }} />)}
          <T x={4} y={109} a="start" c={ink.muted}>← drive</T><T x={E - 4} y={109} a="end" c={ink.muted}>sell →</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="rho_max" value={r} min={0} max={RHO.length - 1} step={1} onChange={setR} format={i => String(RHO[i])} />
      <FlowSlider name="c_max" value={c} min={0} max={CUT.length - 1} step={1} onChange={setC} format={i => (CUT[i] > rhoMax ? `${rhoMax} (held at rho_max)` : String(CUT[i]))} />
      <FlowSlider name="New plan: chance to sell at the market" value={m} min={0} max={MARKET.length - 1} step={1} onChange={setM} format={i => MARKET[i].toFixed(1)} />
    </FlowControls>
    <FlowReadout>V-trace measures a plan that sells at the market with chance <strong>{clipped[1].toFixed(2)}</strong>; the new plan has {MARKET[m].toFixed(1)}. Values settle at {ends.map(v => v.toFixed(2)).join(', ')} after <strong>{count}</strong> {count === 1 ? 'sweep' : 'sweeps'}.</FlowReadout>
    <Key items={[{ name: 'length of an arrow: selling minus driving, at the beach', line: true, c: ink.neutral }]} />
  </FlowLab>;
}

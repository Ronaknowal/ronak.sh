import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, C, ink, Key, L, Mark, R, T, fixed, signed } from './SfwShared.jsx';
import { CELL, currentForRate, formulaRate, simulate } from '../../../data/simflow-model.js';
import { e1, e2, e3 } from '../../../data/simflow-results.js';

/* Labs of the lesson Brian2, Nengo & Neural Simulation Workflows.  Lab A runs simflow-model.js
 * live (check_claims.py compares it with the saved Python runs); Labs B to D draw saved results. */

const pc = (v, d = 2) => `${signed(100 * v, d)}\u00a0%`;

/* ---------------------------------------------------------------- Lab A: the step and the spike */

export const LAB_A_RATES = [25, 50, 100, 150];
export const LAB_A_DTS = [0.01, 0.025, 0.05, 0.1, 0.2, 0.5, 1];

export function StepLab() {
  const [rate, setRate] = useState(100);
  const [dt, setDt] = useState(1);
  const r = useMemo(() => {
    const I = currentForRate(rate);
    const show = 1000 / rate * 2.6;
    const tick = simulate('exact-tick', I, dt, 4000, { keep: true, keepUntil: show });
    const euler = simulate('euler-tick', I, dt, 4000);
    const inside = simulate('exact-inside', I, dt, 4000, { keep: true, keepUntil: show });
    return { I, show, f: formulaRate(I), tick, euler, inside };
  }, [rate, dt]);
  const err = v => (v - r.f) / r.f;
  return <FlowLab id="sfw-step-lab" label="One cell at a steady current: where each program puts its spikes, and the rate each prints">
    <Canvas label={`The voltage over about two and a half intervals at ${rate} hertz by the formula, stepped at ${dt} millisecond. Grey dots are the ticks of the program that stamps spikes on the tick; its spikes are the light dashed bars. Amber bars are the spike times solved inside the step.`} height={176} max={300} fit>
      {E => {
        const out = [], left = 34, right = E - 8, top = 20, bot = 118, T1 = r.show;
        const x = t => left + (right - left) * t / T1, y = v => bot - (bot - top) * (v + 61) / 13;
        out.push(<L key="mark" plain c={ink.warn} sw={1.3} dash="4 3" p={[[left, y(CELL.theta)], [right, y(CELL.theta)]]} />);
        out.push(<L key="in" plain c={ink.model} sw={1.4} p={r.inside.trace.map(([t, v]) => [x(t), y(Math.min(v, -48.4))])} />);
        const dots = r.tick.trace.length > 400 ? [] : r.tick.trace;
        dots.forEach(([t, v], i) => out.push(<C key={`d${i}`} x={x(t)} y={y(Math.min(v, -48.4))} r={1.6} c={ink.solver} fill={ink.solver} sw={0.6} />));
        r.inside.spikes.forEach((t, i) => out.push(<L key={`s${i}`} plain c={ink.model} sw={2.4} p={[[x(t), top - 4], [x(t), y(CELL.theta)]]} />));
        r.tick.spikes.forEach((t, i) => out.push(<L key={`k${i}`} plain c={ink.code} sw={2} dash="4 2" p={[[x(t), y(CELL.theta)], [x(t), bot]]} />));
        out.push(<T key="v1" x={left - 4} y={y(-60) + 4} a="end" c={ink.axis}>−60</T>);
        out.push(<T key="v2" x={left - 4} y={y(-50) + 4} a="end" c={ink.warn}>−50</T>);
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 18} c={ink.muted}>{`${fixed(T1, 1)} ms shown; mV`}</T>);
        out.push(<T key="xl2" x={(left + right) / 2} y={bot + 32} c={ink.muted}>{dots.length ? 'grey dots: ticks' : 'ticks too dense to draw'}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'voltage', c: ink.model, line: true }, { name: 'spike inside the step', c: ink.model, line: true }, { name: 'spike on the tick', c: ink.code, line: true, dash: '4 2' }, { name: 'the mark', c: ink.warn, line: true, dash: '4 3' }]} />
    <FlowControls>
      <FlowChoice label="Rate by the formula (Hz)" options={LAB_A_RATES.map(v => [v, String(v)])} value={rate} onChange={setRate} />
      <FlowChoice label="Step dt (ms)" options={LAB_A_DTS.map(v => [v, String(v)])} value={dt} onChange={setDt} />
    </FlowControls>
    <FlowReadout>
      Current {fixed(r.I, 4)} µA/cm²; the formula gives <strong>{fixed(r.f, 2)} Hz</strong>. Exact update, spike on the tick: <strong>{fixed(r.tick.rate, 2)} Hz</strong> ({pc(err(r.tick.rate))}).
      {' '}Euler, spike on the tick: {fixed(r.euler.rate, 2)} Hz ({pc(err(r.euler.rate))}). Exact update, spike inside the step: <strong>{fixed(r.inside.rate, 2)} Hz</strong> ({pc(err(r.inside.rate))}).
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: the halving check */

export const LAB_B_PAIRS = [[1, 0.5], [0.2, 0.1], [0.1, 0.05], [0.05, 0.025]];
export function halvingCounts(dt, dth) {
  const a = e1.tick[String(dt === 1 ? '1.0' : dt)], b = e1.tick[String(dth)], rt = e1.r_true;
  let bad = 0, passBad = 0, same = 0;
  const pts = rt.map((f, i) => {
    const e = (a[i] - f) / f, p = Math.abs(a[i] - b[i]) < 0.005 * a[i], wrong = Math.abs(e) > 0.01;
    if (wrong) bad += 1;
    if (wrong && p) passBad += 1;
    if (a[i] === b[i]) same += 1;
    return { f, e, eh: (b[i] - f) / f, fooled: wrong && p };
  });
  return { pts, bad, passBad, same, n: rt.length };
}
export function HalvingLab() {
  const [k, setK] = useState(0);
  const [dt, dth] = LAB_B_PAIRS[k];
  const h = useMemo(() => halvingCounts(dt, dth), [dt, dth]);
  const lim = dt >= 1 ? 10 : dt >= 0.2 ? 2.2 : 1.2;
  return <FlowLab id="sfw-halving-lab" label="The halving check on 150 currents: where the step and half the step agree while both are wrong">
    <Canvas label={`Rate error of the exact update with spikes on the tick, at ${dt} millisecond and at ${dth} millisecond, for 150 currents. Ringed currents: the two steps agree to within half a percent, so the halving check says converged, while the error at ${dt} millisecond exceeds one percent; there are ${h.passBad} of them.`} height={176} max={300} fit>
      {E => {
        const out = [], left = 40, right = E - 8, top = 22, bot = 124;
        const x = f => left + (right - left) * f / 125, y = v => bot - (bot - top) * (v + lim) / (lim * 1.15);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
        out.push(<L key="z" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(0)], [right, y(0)]]} />);
        out.push(<L key="one" plain c={ink.warn} sw={1} dash="3 3" p={[[left, y(-1)], [right, y(-1)]]} />);
        [[0, '0'], [50, '50'], [100, '100']].forEach(([v, s]) => out.push(<T key={`x${v}`} x={x(v)} y={bot + 15} c={ink.axis}>{s}</T>));
        [[-lim, `−${lim}`], lim >= 5 ? [-5, '−5'] : [-1, '−1'], [0, '0']].forEach(([v, s]) => out.push(<T key={`y${v}`} x={left - 6} y={y(v) + 4} a="end" c={v === -1 ? ink.warn : ink.axis}>{s}</T>));
        h.pts.forEach((p, i) => {
          out.push(<Mark key={`b${i}`} x={x(p.f)} y={y(Math.max(-lim, 100 * p.eh))} shape="triangle" c={ink.second} size={1.9} />);
          out.push(<Mark key={`a${i}`} x={x(p.f)} y={y(Math.max(-lim, 100 * p.e))} shape="circle" c={ink.code} size={1.9} />);
          if (p.fooled) out.push(<C key={`r${i}`} x={x(p.f)} y={y(Math.max(-lim, 100 * p.e))} r={4.2} c={ink.model} fill="none" sw={1.4} />);
        });
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 30} c={ink.muted}>rate by the formula (Hz)</T>);
        out.push(<T key="yl" x={left} y={top - 8} a="start" c={ink.muted}>rate error (%)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `step ${dt} ms`, c: ink.code, shape: 'circle' }, { name: `half step, ${dth} ms`, c: ink.second, shape: 'triangle' }, { name: 'check passes, error over 1 %', c: ink.model, shape: 'circle', hollow: true }, { name: '−1 % line', c: ink.warn, line: true, dash: '3 3' }]} />
    <FlowControls>
      <FlowChoice label="Step and half step (ms)" options={LAB_B_PAIRS.map(([a, b], i) => [i, `${a} / ${b}`])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>
      At {dt} ms, <strong>{h.bad}</strong> of {h.n} currents are more than 1 % off; the halving check (change below 0.5 %) passes <strong>{h.passBad}</strong> of them. The two steps print exactly the same rate at {h.same} currents.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: two runs of one network */

export const LAB_C_SEEDS = ['1101', '1102', '1103'];
export const LAB_C_SECOND = ['nudge 1e-6 mV', 'nudge 1 mV', 'step 0.05 ms'];
const LAB_C_NAMES = { 'nudge 1e-6 mV': 'start moved 10⁻⁶ mV', 'nudge 1 mV': 'start moved 1 mV', 'step 0.05 ms': 'step 0.05 ms' };
export function rasterCompare(seed, second) {
  const a = e2.rasters[seed].original, b = e2.rasters[seed][second];
  const key = (t, i) => `${Math.round(Math.round(t / 0.1) * 0.1 * 1000)}:${i}`;
  const A = new Set(a.t.map((t, j) => key(t, a.i[j]))), B = new Set(b.t.map((t, j) => key(t, b.i[j])));
  const win = Array.from({ length: 10 }, () => [0, 0]);
  a.t.forEach((t, j) => { const w = Math.min(9, Math.floor(t / 100)); win[w][1] += 1; if (B.has(key(t, a.i[j]))) win[w][0] += 1; });
  const after = win.slice(2).reduce((s, [m, n]) => [s[0] + m, s[1] + n], [0, 0]);
  return { a, b, A, B, key, win: win.map(([m, n]) => (n ? m / n : 0)), after: after[1] ? after[0] / after[1] : 0 };
}
export function NetworkLab() {
  const [seed, setSeed] = useState('1102');
  const [second, setSecond] = useState('nudge 1 mV');
  const c = useMemo(() => rasterCompare(seed, second), [seed, second]);
  return <FlowLab id="sfw-network-lab" label="Two runs of one network: which spikes the second run repeats">
    <Canvas label={`Spike rasters of cells 0 to 149 over one second for seed ${seed}: the run at 0.1 millisecond and a second run with ${LAB_C_NAMES[second]}. Amber dots are spikes found in both runs at the same cell and tick; light dots only in the first run; blue only in the second. Below, the share of the first run's spikes that the second repeats, per 100 milliseconds; after 200 milliseconds it is ${fixed(c.after, 3)}.`} height={238} max={300} fit>
      {E => {
        const out = [], left = 34, right = E - 6, top = 10, bot = 140, sTop = 160, sBot = 196;
        const x = t => left + (right - left) * t / 1000, y = i => top + (bot - top) * (i + 0.5) / 150;
        c.a.t.forEach((t, j) => { const both = c.B.has(c.key(t, c.a.i[j])); out.push(<R key={`a${j}`} x={x(t) - 0.6} y={y(c.a.i[j]) - 0.6} w={1.4} h={1.4} c="none" fill={both ? ink.model : ink.code} sw={0} r={0} />); });
        c.b.t.forEach((t, j) => { if (!c.A.has(c.key(t, c.b.i[j]))) out.push(<R key={`b${j}`} x={x(t) - 0.6} y={y(c.b.i[j]) - 0.6} w={1.4} h={1.4} c="none" fill={ink.second} sw={0} r={0} />); });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        out.push(<T key="c0" x={left - 4} y={top + 8} a="end" c={ink.axis}>0</T>);
        out.push(<T key="c1" x={left - 4} y={bot} a="end" c={ink.axis}>149</T>);
        c.win.forEach((m, w) => out.push(<R key={`w${w}`} x={x(100 * w) + 1} y={sBot - (sBot - sTop) * m} w={x(100) - x(0) - 2} h={(sBot - sTop) * m} c="none" fill={ink.model} o={0.7} sw={0} r={0} />));
        out.push(<L key="sx" plain c={ink.axis} sw={1} p={[[left, sTop], [left, sBot], [right, sBot]]} />);
        out.push(<T key="s1" x={left - 4} y={sTop + 8} a="end" c={ink.axis}>1</T>);
        out.push(<T key="s0" x={left - 4} y={sBot} a="end" c={ink.axis}>0</T>);
        [0, 500, 1000].forEach(t => out.push(<T key={`t${t}`} x={x(t)} y={sBot + 14} a={t === 1000 ? 'end' : 'middle'} c={ink.axis}>{String(t)}</T>));
        out.push(<T key="xl" x={(left + right) / 2} y={sBot + 28} c={ink.muted}>ms; bars: share repeated</T>);
        out.push(<T key="yl" x={left + 2} y={sTop - 4} a="start" c={ink.muted}>repeated per 100 ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'in both runs', c: ink.model, shape: 'square' }, { name: 'first run only', c: ink.code, shape: 'square' }, { name: 'second run only', c: ink.second, shape: 'square' }]} />
    <FlowControls>
      <FlowChoice label="Seed" options={LAB_C_SEEDS.map(s => [s, s])} value={seed} onChange={setSeed} />
      <FlowChoice label="Second run" options={LAB_C_SECOND.map(s => [s, LAB_C_NAMES[s]])} value={second} onChange={setSecond} />
    </FlowControls>
    <FlowReadout>
      After 200 ms the second run repeats <strong>{fixed(100 * c.after, 1)} %</strong> of these cells’ spikes. Mean rate of all 4,000 cells: <strong>{fixed(c.a.rate, 3)} Hz</strong> in the first run, <strong>{fixed(c.b.rate, 3)} Hz</strong> in the second.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab D: an ensemble */

export const LAB_D_ARMS = [['inside 1 ms', 'inside the step, 1 ms'], ['tick 1 ms', 'on the tick, 1 ms'], ['tick 0.1 ms', 'on the tick, 0.1 ms'], ['tick 1 ms, repaired weights', 'on the tick, 1 ms, repaired']];
export function EnsembleLab() {
  const [n, setN] = useState(100);
  const [arm, setArm] = useState('tick 1 ms');
  const cur = e3.curves[String(n)], rm = e3.rmse[String(n)];
  const seedRmse = rm[arm][0], readout = rm['rate read-out'][0];
  return <FlowLab id="sfw-ensemble-lab" label="One ensemble computing x squared: the decoded curve of each spiking program">
    <Canvas label={`Decoded value against x for ${n} cells, seed ${e3.curve_seed}: the program ${LAB_D_ARMS.find(a => a[0] === arm)[1]}, the rate read-out with no spikes, and the target x squared. Root mean square error ${fixed(seedRmse, 4)}.`} height={176} max={300} fit>
      {E => {
        const out = [], left = 40, right = E - 8, top = 18, bot = 124;
        const x = v => left + (right - left) * (v + 1) / 2, y = v => bot - (bot - top) * (v + 0.15) / 1.3;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
        [[0, '0'], [1, '1']].forEach(([v, s]) => out.push(<T key={`y${v}`} x={left - 6} y={y(v) + 4} a="end" c={ink.axis}>{s}</T>));
        [[-1, '−1'], [0, '0'], [1, '1']].forEach(([v, s]) => out.push(<T key={`x${v}`} x={x(v)} y={bot + 15} c={ink.axis}>{s}</T>));
        const tp = []; for (let i = 0; i <= 100; i += 1) { const v = -1 + i / 50; tp.push([x(v), y(v * v)]); }
        out.push(<L key="tgt" plain c={ink.code} sw={1.4} dash="5 3" p={tp} />);
        out.push(<L key="ro" plain c={ink.solver} sw={1.4} p={e3.x.map((v, i) => [x(v), y(cur['rate read-out'][i])])} />);
        out.push(<L key="arm" plain c={ink.model} sw={2} p={e3.x.map((v, i) => [x(v), y(Math.max(-0.15, Math.min(1.15, cur[arm][i])))])} />);
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 30} c={ink.muted}>represented value x</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'this program', c: ink.model, line: true }, { name: 'rate read-out (no spikes)', c: ink.solver, line: true }, { name: 'target x²', c: ink.code, line: true, dash: '5 3' }]} />
    <FlowControls>
      <FlowChoice label="Cells" options={e3.sizes.map(v => [v, String(v)])} value={n} onChange={setN} />
      <FlowChoice label="Program" options={LAB_D_ARMS} value={arm} onChange={setArm} />
    </FlowControls>
    <FlowReadout>
      RMSE of x² for this seed: <strong>{fixed(seedRmse, 4)}</strong>; the rate read-out reaches {fixed(readout, 4)}; always guessing the average gives {fixed(e3.average_guess, 3)}.
    </FlowReadout>
  </FlowLab>;
}

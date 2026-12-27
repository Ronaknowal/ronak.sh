import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, ink, Key, L, Mark, R, sub, T, fixed } from './SnnShared.jsx';
import { cell, convert, THETA, threeInputs, weightFor } from '../../../data/snn-model.js';
import { snn } from '../../../data/snn-results.js';

/* Labs of the lesson Spiking Neural Networks (SNNs). Labs A and D run snn-model.js live
 * (check_claims.py compares it with demos.py); Labs B and C draw saved results. */

const tick = (key, x, y, c, h = 9, sw = 2) => <L key={key} plain c={c} sw={sw} p={[[x, y - h / 2], [x, y + h / 2]]} />;

/** FlowChoice's markup, with a spoken name for the group and a shown name that may carry a subscript. */
function Choice({ name, shown, options, value, onChange }) {
  return <div className="flow-choice" role="group" aria-label={name}>
    <span className="flow-choice-label">{shown}</span>
    {options.map(([key, text]) => <button key={String(key)} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}
  </div>;
}

/* ---------------------------------------------------------------- Lab A: equal counts, different timing */

export const LAB_A_TAUS = [1, 2, 5, 20];  // tau_m is 10 ms; equal time constants would need another formula
export function CoincidenceLab() {
  const [spread, setSpread] = useState(2);
  const [tauS, setTauS] = useState(5);
  const r = useMemo(() => {
    const w = weightFor(tauS), times = threeInputs(spread);
    return { w, times, ...cell(times, w, tauS, 60) };
  }, [spread, tauS]);
  const vmax = Math.max(...r.v);
  return <FlowLab id="snn-coincidence-lab" label="One cell, three inputs that each fire once: does it fire?">
    <Canvas label={`Three input spikes at ${r.times.map(t => fixed(t, 1)).join(', ')} milliseconds, each of weight ${fixed(r.w, 2)} millivolts per millisecond, tau syn ${tauS} milliseconds. The voltage trace of the cell against the threshold of 20 millivolts; the cell fires ${r.spikes.length} times.`} height={190} max={300} fit>
      {E => {
        const out = [], left = 36, right = E - 8, top = 14, bot = 136, Tm = 60;
        const x = t => left + (right - left) * t / Tm, y = v => bot - 18 - (bot - top - 18) * Math.min(v, 26) / 26;
        out.push(<L key="ax" plain c={ink.axis} sw={1.1} p={[[left, top], [left, bot - 18], [right, bot - 18]]} />);
        out.push(<L key="th" plain c={ink.warn} sw={1.3} dash="4 3" p={[[left, y(THETA)], [right, y(THETA)]]} />);
        out.push(<T key="tht" x={left - 4} y={y(THETA) + 4} a="end" c={ink.warn}>20</T>);
        out.push(<T key="z" x={left - 4} y={y(0) + 4} a="end" c={ink.axis}>0</T>);
        const pts = [];
        for (let k = 0; k < r.v.length; k += 2) pts.push([x(k * 0.1), y(r.v[k])]);
        out.push(<L key="v" plain c={ink.solver} sw={1.8} p={pts} />);
        r.times.forEach((t, i) => out.push(tick(`in${i}`, x(t), bot - 4 - 0, ink.A, 10, 2.2)));
        r.spikes.forEach((t, i) => out.push(<L key={`o${i}`} plain c={ink.A} sw={2.6} p={[[x(t), top], [x(t), y(THETA)]]} />));
        out.push(<T key="il" x={right} y={bot + 10} a="end" c={ink.A}>inputs, one spike each</T>);
        out.push(<T key="xl" x={left} y={bot + 10} a="start" c={ink.muted}>0–60 ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'voltage V (mV)', c: ink.solver, line: true }, { name: 'threshold θ', c: ink.warn, line: true, dash: '4 3' }, { name: 'output spike', c: ink.A, line: true }]} />
    <FlowControls>
      <FlowSlider name="Spread of the three arrivals (ms)" value={spread} onChange={setSpread} min={0} max={20} step={1} format={v => String(v)} />
      <Choice name="τ syn (ms)" shown={<span>τ<sub>syn</sub> (ms)</span>} options={LAB_A_TAUS.map(v => [v, String(v)])} value={tauS} onChange={setTauS} />
    </FlowControls>
    <FlowReadout>
      Inputs fired 1, 1 and 1 times. The cell fired <strong>{r.spikes.length}</strong> {r.spikes.length === 1 ? 'time' : 'times'}{r.spikes.length ? `: its voltage crossed the threshold of ${THETA} mV.` : `; its voltage peaked at ${fixed(vmax, 1)} mV, below the threshold of ${THETA} mV.`}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: surrogate steepness */

export const LAB_B_K = [0.2, 1, 5];
export function SurrogateLab() {
  const [k, setK] = useState(1);
  const rows = snn.settings.nets.filter(r => r.cfg.mode === 'spike' && r.cfg.lr === 0.01);
  const pairs = [[0.5, 2.5], [1, 5], [2, 5], [5, 10]];
  const at = (kk, a, b) => rows.find(r => r.cfg.k_psi === kk && r.cfg.tau_syn === a && r.cfg.tau_m === b);
  return <FlowLab id="snn-surrogate-lab" label="Surrogate steepness: the curve used in the backward pass, and what training reached with it">
    <Canvas label={`The surrogate psi for steepness ${k} per millivolt, against V minus theta from minus 10 to 10 millivolts, and the validation accuracy reached on settings world 3091 with it, for four pairs of time constants.`} height={196} max={300} fit>
      {E => {
        const out = [], mid = E * 0.48, top = 20, bot = 120;
        const l = 14, r = mid - 8, X = u => l + (r - l) * (u + 10) / 20, Y = v => bot - (bot - top) * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1.1} p={[[l, top], [l, bot], [r, bot]]} />);
        LAB_B_K.forEach(kk => {
          const p = [];
          for (let u = -10; u <= 10.001; u += 0.2) p.push([X(u), Y(1 / (kk * Math.abs(u) + 1) ** 2)]);
          out.push(<L key={`s${kk}`} plain c={kk === k ? ink.warn : ink.axis} sw={kk === k ? 2.4 : 1} p={p} />);
        });
        out.push(<T key="t1" x={l} y={top - 8} a="start" c={ink.warn}>{sub('ψ, k', 'ψ', ` = ${k}`)}</T>);
        out.push(<T key="x1" x={(l + r) / 2} y={bot + 15} c={ink.axis}>V − θ (mV)</T>);
        const l2 = mid + 8, r2 = E - 8, X2 = v => l2 + (r2 - l2) * (v - 0.75) / 0.2;
        out.push(<T key="t2" x={r2} y={top - 8} a="end" c={ink.muted}>accuracy</T>);
        [0.8, 0.9].forEach(v => { out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} p={[[X2(v), bot - 4], [X2(v), bot + 2]]} />); out.push(<T key={`gt${v}`} x={X2(v)} y={bot + 15} c={ink.axis}>{String(v)}</T>); });
        out.push(<L key="xa" plain c={ink.axis} sw={1} p={[[l2, bot], [r2, bot]]} />);
        pairs.forEach(([a, b], i) => {
          const yy = top + 12 + i * 24;
          out.push(<T key={`p${i}`} x={l2} y={yy - 6} a="start" c={ink.muted}>{`τ ${a}/${b} ms`}</T>);
          LAB_B_K.forEach(kk => { const row = at(kk, a, b); if (row) out.push(<Mark key={`m${i}${kk}`} x={X2(row.acc)} y={yy + 4} shape="circle" size={kk === k ? 4.4 : 3} c={kk === k ? ink.warn : ink.axis} hollow={kk !== k} />); });
        });
        return out;
      }}
    </Canvas>
    <FlowControls>
      <Choice name="Steepness k ψ (per mV)" shown={<span>Steepness k<sub>ψ</sub> (per mV)</span>} options={LAB_B_K.map(v => [v, String(v)])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>
      With <span>k<sub>ψ</sub></span> = {k} per mV, ψ falls to half its peak at |V − θ| = {fixed((Math.SQRT2 - 1) / k, 2)} mV. Validation accuracy on settings world 3091 (learning rate 0.01, 3000 steps): {pairs.map(([a, b]) => { const row = at(k, a, b); return `${fixed(row.acc, 3)} at τ ${a}/${b} ms`; }).join('; ')}.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: inside the trained network */

export function InsideLab() {
  const [i, setI] = useState(0);
  const [arm, setArm] = useState('spike');
  const lab = snn.finals[arm].lab, base = snn.finals.spike.lab;
  const label = base.label[i], decision = lab.decision[i];
  return <FlowLab id="snn-inside-lab" label="Inside the trained networks: twenty test trials of world 3001">
    <Canvas label={`Test trial ${i + 1} of world 3001, true class ${label ? 'B' : 'A'}. Top: the 16 input channels over 100 milliseconds, with the volley outlined. Middle: the activity of the 32 hidden cells of the ${arm === 'spike' ? 'SNN, as spikes' : 'non-spiking twin, as shading'}. Bottom: the two readout voltages; the network decides ${decision ? 'B' : 'A'}.`} height={262} max={300} fit>
      {E => {
        const out = [], l = 62, r = E - 8, X = t => l + (r - l) * t / 100;
        const times = base.times[i], tv = base.tstar[i];
        for (let ch = 0; ch < 16; ch += 1) {
          const y = 12 + ch * 5;
          times[ch].forEach((t, k) => out.push(tick(`s${ch}${k}`, X(t), y, ch < 4 ? ink.A : ch < 8 ? ink.B : ink.neutral, 4.4, 1.6)));
        }
        out.push(<R key="v" x={X(tv) - 5} y={label ? 12 + 4 * 5 - 4 : 8} w={10} h={22} c={label ? ink.B : ink.A} dash="3 2" sw={1.1} />);
        out.push(<T key="lin" x={l - 4} y={50} a="end" c={ink.muted}>inputs</T>);
        const hy = 100;
        for (let h = 0; h < 32; h += 1) {
          const y = hy + h * 2.6;
          if (arm === 'spike') lab.hidden[i][h].forEach((t, k) => out.push(<R key={`h${h}${k}`} x={X(t)} y={y} w={Math.max(1.4, (r - l) / 100)} h={2} c="none" fill={ink.A} sw={0} r={0} />));
          else [...lab.hidden[i][h]].forEach((d, t) => { const v = Number(d) / 9; if (v > 0.05) out.push(<R key={`h${h}${t}`} x={X(2 * t)} y={y} w={(r - l) / 50 + 0.2} h={2.2} c="none" fill={ink.B} o={v} sw={0} r={0} />); });
        }
        out.push(<T key="lh" x={l - 4} y={hy + 44} a="end" c={ink.muted}>hidden</T>);
        const vo = lab.vout[i], vmax = Math.max(1e-9, ...vo.flat().map(Math.abs)), by = 236, bh = 40, Y = v => by - bh * v / vmax;
        out.push(<L key="vb" plain c={ink.axis} sw={0.8} p={[[l, by], [r, by]]} />);
        [[0, ink.A], [1, ink.B]].forEach(([c, col]) => out.push(<L key={`o${c}`} plain c={col} sw={1.8} dash={c ? '5 3' : undefined} p={vo[c].map((v, t) => [X(2 * t), Y(Math.max(v, -vmax * 0.1))])} />));
        out.push(<T key="lo" x={l - 4} y={by - 10} a="end" c={ink.muted}>readout</T>);
        out.push(<T key="xl" x={(l + r) / 2} y={by + 18} c={ink.muted}>0–100 ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'readout A', c: ink.A, line: true }, { name: 'readout B', c: ink.B, line: true, dash: '5 3' }]} />
    <FlowControls>
      <FlowSlider name="Test trial" value={i + 1} onChange={v => setI(v - 1)} min={1} max={20} step={1} format={v => String(v)} />
      <FlowChoice label="Network" options={[['spike', 'SNN'], ['twin', 'twin']]} value={arm} onChange={setArm} />
    </FlowControls>
    <FlowReadout>
      True class <strong>{label ? 'B' : 'A'}</strong>, volley at {fixed(base.tstar[i], 1)} ms. The {arm === 'spike' ? 'SNN' : 'twin'} decides <strong>{decision ? 'B' : 'A'}</strong> ({decision === label ? 'right' : 'wrong'}).
      {arm === 'spike' ? ` Its hidden cells fired ${lab.hidden[i].reduce((s, h) => s + h.length, 0)} spikes in this trial.` : ' The twin has no spikes: its hidden output is a smooth number in every step.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab D: conversion */

export function ConversionLab() {
  const [A, setA] = useState(40);
  const [N, setN] = useState(100);
  const sub = useMemo(() => convert(A, N, 'subtract'), [A, N]);
  const rest = useMemo(() => convert(A, N, 'rest'), [A, N]);
  const show = Math.min(N, 30);
  return <FlowLab id="snn-conversion-lab" label="A converted unit: its rate against the ReLU it stands in for">
    <Canvas label={`Input ${fixed(A / 100, 2)} per step, ${N} steps. The voltage of the unit over the first ${show} steps with reset by subtraction and with reset to rest; rates ${fixed(sub.rate, 3)} and ${fixed(rest.rate, 3)} against ReLU ${fixed(A / 100, 2)}.`} height={168} max={300} fit>
      {E => {
        const out = [], l = 30, r = E - 8, top = 14, bot = 112, X = k => l + (r - l) * k / show, Y = v => bot - (bot - top) * v / 1.05;
        out.push(<L key="ax" plain c={ink.axis} sw={1.1} p={[[l, top], [l, bot], [r, bot]]} />);
        out.push(<L key="th" plain c={ink.warn} sw={1.2} dash="4 3" p={[[l, Y(1)], [r, Y(1)]]} />);
        out.push(<T key="tht" x={l - 4} y={Y(1) + 4} a="end" c={ink.warn}>1</T>);
        [[sub, ink.A, undefined], [rest, ink.B, '5 3']].forEach(([m, c, dash], j) => out.push(<L key={`m${j}`} plain c={c} sw={1.8} dash={dash} p={[[X(0), Y(0)], ...m.trace.slice(0, show).map((v, k) => [X(k + 1), Y(v)])]} />));
        out.push(<T key="xl" x={(l + r) / 2} y={bot + 16} c={ink.muted}>{`first ${show} steps`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'reset by subtraction', c: ink.A, line: true }, { name: 'reset to rest', c: ink.B, line: true, dash: '5 3' }]} />
    <FlowControls>
      <FlowSlider name="Input a per step" value={A} onChange={setA} min={0} max={100} step={1} format={v => fixed(v / 100, 2)} />
      <FlowChoice label="Steps N" options={[[10, '10'], [100, '100'], [1000, '1000']]} value={N} onChange={setN} />
    </FlowControls>
    <FlowReadout>
      ReLU gives <strong>{fixed(A / 100, 2)}</strong>. Reset by subtraction: {sub.spikes} spikes in {N} steps, rate <strong>{fixed(sub.rate, 3)}</strong>. Reset to rest: {rest.spikes} spikes, rate <strong>{fixed(rest.rate, 3)}</strong>. (Exact: the voltage is kept in whole hundredths.)
    </FlowReadout>
  </FlowLab>;
}

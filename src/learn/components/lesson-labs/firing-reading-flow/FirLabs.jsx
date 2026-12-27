import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { ink, Key, L, T, fixed } from './FirShared.jsx';
import { EXAMPLE, Plot } from './FirFigures.jsx';
import { lifRate, lifTrace, simulate, squid } from '../../../data/firing-model.js';

/* Labs of the lesson Hodgkin-Huxley & Leaky Integrate-and-Fire Models.  Both run
 * firing-model.js, the arithmetic of hhlib.py; check_labs.mjs compares it with the saved runs. */

const path = (xs, ys, x, y) => xs.map((t, i) => [x(t), y(ys[i])]);

/* ---------------------------------------------------------------- Lab A: the integrator and a shunt */

export function IntegratorLab() {
  const P = EXAMPLE;
  const [I, setI] = useState(2);
  const [k, setK] = useState(1);
  const gc = k * P.gL;
  const r = useMemo(() => {
    const Is = Array.from({ length: 81 }, (_, i) => i * 0.05);
    const without = Is.map(v => lifRate(P, v)), withIt = Is.map(v => lifRate(P, v, gc));
    const divided = without.map(v => v / (1 + k));
    return { Is, without, withIt, divided, trace: lifTrace(P, I, 150, gc, 0.05), r0: lifRate(P, I), r1: lifRate(P, I, gc) };
  }, [I, gc, k]);
  const rh0 = P.gL * (P.theta - P.EL), rh1 = (P.gL + gc) * (P.theta - P.EL);
  const shiftAt = rate => { // current at which the shunted curve reaches the unshunted rate at I
    if (rate <= 0) return null;
    let lo = 0, hi = 40;
    for (let i = 0; i < 50; i += 1) { const mid = (lo + hi) / 2; if (lifRate(P, mid, gc) < rate) lo = mid; else hi = mid; }
    return (lo + hi) / 2 - I;
  };
  const shift = shiftAt(r.r0);
  return <FlowLab id="fir-integrator-lab" label="The example integrator with a shunt at rest: its voltage, and its rate against current with and without the shunt">
    <Plot label={`Voltage of the example integrator at ${fixed(I, 2)} microamperes per square centimetre with a shunt of ${fixed(k, 1)} times the leak, first 150 milliseconds: ${r.trace.spikes.length} spikes.`}
      height={140} xlo={0} xhi={150} ylo={-70} yhi={-45} xticks={[0, 50, 100, 150]} yticks={[-65, -50]} xname="time (ms)" yname="V (mV)" fit
      draw={(x, y, f) => [<L key="th" plain c={ink.warn} sw={1.4} dash="4 3" p={[[f.left, y(P.theta)], [f.right, y(P.theta)]]} />,
        <L key="v" plain c={ink.text} sw={1.8} p={path(r.trace.t, r.trace.V, x, y)} />]} />
    <Plot label={`Rate against current: without the shunt, with it, and the unshunted curve divided by ${fixed(1 + k, 1)}. The chosen current ${fixed(I, 2)} is marked.`}
      height={170} xlo={0} xhi={4} ylo={0} yhi={180} xticks={[0, 1, 2, 3, 4]} yticks={[0, 50, 100, 150]} xname="I_inj (µA/cm²)" yname="rate (Hz)" fit
      draw={(x, y, f) => [<L key="a" plain c={ink.text} sw={1.8} dash="5 3" p={path(r.Is, r.without, x, y)} />,
        <L key="b" plain c={ink.Cl} sw={2.2} p={path(r.Is, r.withIt, x, y)} />,
        <L key="d" plain c={ink.help} sw={1.8} dash="2 3" p={path(r.Is, r.divided, x, y)} />,
        <L key="i" plain c={ink.axis} sw={1} dash="2 3" p={[[x(I), f.top], [x(I), f.bot]]} />]} />
    <Key items={[{ name: 'without the shunt', c: ink.text, line: true, dash: '5 3' }, { name: 'with the shunt', c: ink.Cl, line: true }, { name: 'divided by 1 + g_c/g_L', c: ink.help, line: true, dash: '2 3' }, { name: 'the chosen current', c: ink.axis, line: true, dash: '2 3' }]} />
    <FlowControls>
      <FlowSlider name="Injected current (µA/cm²)" value={I} min={0} max={4} step={0.05} onChange={v => setI(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} />
      <FlowSlider name={<>Shunt at rest (× g<sub>L</sub>)</>} value={k} min={0} max={3} step={0.1} onChange={v => setK(Math.round(v * 10) / 10)} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>
      Rate <strong>{fixed(r.r0, 1)} Hz</strong> without the shunt and <strong>{fixed(r.r1, 1)} Hz</strong> with it; dividing would predict {fixed(r.r0 / (1 + k), 1)} Hz.
      {' '}Rheobase {fixed(rh0, 2)} → {fixed(rh1, 2)} µA/cm² (a rise of g<sub>c</sub>(θ − E<sub>L</sub>) = {fixed(rh1 - rh0, 2)}).
      {' '}{shift === null || k === 0 ? 'No shift to read at this current.' : <>To get back {fixed(r.r0, 1)} Hz with the shunt open takes {fixed(shift, 2)} µA/cm² more current.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: the gated membrane */

export function GatedLab() {
  const [amp, setAmp] = useState(16);
  const [gap, setGap] = useState(0);
  const [temp, setTemp] = useState(6.3);
  const r = useMemo(() => {
    const M = squid(temp);
    const drive = t => ((t >= 1 && t < 1.5) || (gap > 0 && t >= 1 + gap && t < 1.5 + gap) ? amp : 0);
    const run = simulate(M, { drive, T: 40, dt: 0.005, every: 20 });
    const peak = Math.max(...run.V);
    return { run, peak, M };
  }, [amp, gap, temp]);
  const { run, peak, M } = r;
  const cmin = M.C * (peak - (-65));
  const n = run.spikes.length;
  return <FlowLab id="fir-gated-lab" label="The squid membrane given one or two half-millisecond pulses: voltage, gates and currents">
    <Plot label={`Voltage of the squid set at ${temp} degrees for ${gap ? 'two pulses ' + gap + ' milliseconds apart' : 'one pulse'} of ${amp} microamperes per square centimetre: ${n} spike${n === 1 ? '' : 's'}.`}
      height={150} xlo={0} xhi={40} ylo={-85} yhi={60} xticks={[0, 10, 20, 30, 40]} yticks={[-65, 0, 50]} xname="time (ms)" yname="V (mV)" fit
      draw={(x, y, f) => [<L key="v" plain c={ink.text} sw={1.8} p={path(run.t, run.V, x, y)} />,
        ...[1, gap ? 1 + gap : null].filter(Boolean).map(t => <L key={`p${t}`} plain c={ink.warn} sw={1.4} p={[[x(t), f.bot], [x(t), f.bot - 8]]} />)]} />
    <Plot label="The gates m, h and n during the same run." height={120} xlo={0} xhi={40} ylo={0} yhi={1} xticks={[0, 10, 20, 30, 40]} yticks={[0, 1]} xname="time (ms)" yname="share open" fit
      draw={(x, y) => [<L key="m" plain c={ink.Na} sw={1.6} p={path(run.t, run.m, x, y)} />, <L key="h" plain c={ink.Na} sw={1.6} dash="5 3" p={path(run.t, run.h, x, y)} />, <L key="n" plain c={ink.K} sw={1.6} p={path(run.t, run.n, x, y)} />]} />
    <Key items={[{ name: 'm', c: ink.Na, line: true }, { name: 'h', c: ink.Na, line: true, dash: '5 3' }, { name: 'n', c: ink.K, line: true }, { name: 'pulse', c: ink.warn, shape: 'square' }]} />
    <FlowControls>
      <FlowSlider name="Pulse size (µA/cm², 0.5 ms)" value={amp} min={0} max={60} step={1} onChange={v => setAmp(Math.round(v))} format={v => fixed(v, 0)} />
      <FlowSlider name="Second pulse after (ms; 0 = none)" value={gap} min={0} max={30} step={1} onChange={v => setGap(Math.round(v))} format={v => fixed(v, 0)} />
      <FlowChoice label="Temperature" options={[[6.3, '6.3 °C'], [18, '18 °C']]} value={temp} onChange={setTemp} />
    </FlowControls>
    <FlowReadout>
      <strong>{n} spike{n === 1 ? '' : 's'}</strong>{gap > 0 ? (n >= 2 ? ': the second pulse fired too.' : n === 1 ? ': the second pulse did not fire.' : '.') : '.'}
      {' '}Peak {fixed(peak, 1)} mV. {n > 0 ? <>Sodium in over the whole 40 ms run, every spike and the small resting influx included: {fixed(run.qNa, 0)} nC/cm²; one rise from rest to the peak needs {fixed(cmin, 0)} nC/cm² of charge on the capacitance.</> : 'No spike: the voltage sinks back to rest.'}
    </FlowReadout>
  </FlowLab>;
}

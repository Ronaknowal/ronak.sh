import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, R, T, Tc, fixed } from './MbxShared.jsx';
import { MapDrawing, MAP_KEY, mapCell } from './MbxFigures.jsx';
import { CM, EL, THETA, T_ON, needed, run, steady } from '../../../data/membrane-model.js';
import { grid } from '../../../data/membrane-results.js';

/* Labs of the lesson Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance.
 * Both run membrane-model.js, the arithmetic of finals.py; check_labs.mjs compares the model
 * with the saved runs at the settings the page prints. */

const TAU = 10;
const GL = CM / TAU;

/** Voltage traces around the input, with the mark.  traces: [{trace, c, dash}] */
function Traces({ traces, label, from = T_ON - 45, to = T_ON + 40, vlo = -80, vhi = -40, extra = [] }) {
  return <Canvas label={label} height={160} max={300} fit>
    {E => {
      const out = [], left = 30, right = E - 6, top = 8, bot = 120;
      const x = t => left + (right - left) * (t - from) / (to - from);
      const y = v => bot - (bot - top) * (Math.max(vlo, Math.min(vhi, v)) - vlo) / (vhi - vlo);
      out.push(<L key="mark" plain c={ink.warn} sw={1.4} dash="4 3" p={[[left, y(THETA)], [right, y(THETA)]]} />);
      out.push(<L key="rest" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(EL)], [right, y(EL)]]} />);
      out.push(<L key="in" plain c={ink.axis} sw={1} p={[[x(T_ON), bot], [x(T_ON), bot + 4]]} />);
      extra.forEach((e, i) => out.push(<L key={`e${i}`} plain c={e.c} sw={1} dash="2 2" p={[[x(e.t), top], [x(e.t), bot]]} />));
      traces.forEach(({ trace, c, dash }, i) => out.push(<L key={`t${i}`} plain c={c} sw={2} dash={dash} p={trace.filter(([t]) => t >= from && t <= to).map(([t, v]) => [x(t), y(v)])} />));
      [vlo, THETA, vhi].forEach(v => out.push(<T key={`v${v}`} x={left - 4} y={y(v) + 4} a="end" c={v === THETA ? ink.warn : ink.axis}>{fixed(v, 0)}</T>));
      out.push(<Tc key="t0" x={x(T_ON)} y={bot + 14} c={ink.axis} lo={left} hi={E - 2}>input</Tc>);
      out.push(<T key="xl" x={(left + right) / 2} y={bot + 28} c={ink.muted}>{`${to - from} ms shown; voltage in mV`}</T>);
      return out;
    }}
  </Canvas>;
}

/* ---------------------------------------------------------------- Lab A: one extra channel, held open */

const TEST = 0.6; // peak of the test input, in units of g_L [choice]; below the mark on its own

export function ChannelLab() {
  const [ec, setEc] = useState(-65);
  const [g, setG] = useState(1);
  const r = useMemo(() => {
    const st = steady({ tauM: TAU, gc: g * GL, ec });
    const without = run({ tauM: TAU, gePeak: TEST * GL, keep: true });
    const withIt = run({ tauM: TAU, gePeak: TEST * GL, held: g * GL, ec, keep: true });
    return { st, without, withIt };
  }, [ec, g]);
  const riseWithout = r.without.vmax - EL, riseWith = r.withIt.vmax - r.st.v;
  const flow = Math.abs(EL - ec) < 0.05 || g === 0 ? 'no current through it at rest' : EL > ec ? 'current outward at rest: positive charge leaves, or chloride enters' : 'current inward at rest';
  return <FlowLab id="mbx-channel-lab" label="One extra channel held open: where the membrane settles, how fast, and how high the same input then reaches">
    <Traces label={`The same brief input with and without the channel held open. Without: the voltage starts at minus 65 and peaks at ${fixed(r.without.vmax, 1)} millivolts. With the channel at ${fixed(ec, 0)} millivolts and ${fixed(g, 1)} times the leak: it starts at ${fixed(r.st.v, 1)} and peaks at ${fixed(r.withIt.vmax, 1)}.`}
      traces={[{ trace: r.without.trace, c: ink.neutral, dash: '5 3' }, { trace: r.withIt.trace, c: ink.Cl }]} vlo={Math.min(-75, 5 * Math.floor((r.st.v - 4) / 5))} vhi={Math.max(-40, 5 * Math.ceil((Math.max(r.without.vmax, r.withIt.vmax) + 4) / 5))} />
    <Key items={[{ name: 'leak only', c: ink.neutral, line: true, dash: '5 3' }, { name: 'with the channel held open', c: ink.Cl, line: true }, { name: 'the mark, −50 mV', c: ink.warn, line: true, dash: '4 3' }]} />
    <FlowControls>
      <FlowSlider name="The channel’s reversal potential (mV)" value={ec} min={-90} max={10} step={1} onChange={setEc} format={v => fixed(v, 0)} />
      <FlowSlider name="Its conductance (× the leak)" value={g} min={0} max={5} step={0.1} onChange={v => setG(Math.round(v * 10) / 10)} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>
      Settles at <strong>{fixed(r.st.v, 1)} mV</strong> ({flow}); input resistance × {fixed(1 / (1 + g), 2)}, time constant <strong>{fixed(r.st.tau, 2)} ms</strong> (10 with the leak only).
      {' '}The same input rises {fixed(riseWithout, 1)} mV without the channel and {fixed(riseWith, 1)} mV with it, peaking at <strong>{fixed(r.withIt.vmax, 1)} mV</strong> against {fixed(r.without.vmax, 1)}:
      {' '}{r.withIt.vmax >= THETA ? 'the voltage now passes the mark.' : r.withIt.vmax < r.without.vmax - 0.05 ? 'it reaches less high.' : r.withIt.vmax > r.without.vmax + 0.05 ? 'it reaches higher, though still below the mark.' : 'it reaches the same height.'}
      {' '}Fixed: leak at −65 mV, τ<sub>m</sub> 10 ms, the input’s peak {TEST} × the leak.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: timing */

export function TimingLab() {
  const [iE, setIE] = useState(8);
  const [iO, setIO] = useState(7);
  const ec = grid.E_mV[iE], onset = grid.onset_ms[iO], strength = 1.4;
  const r = useMemo(() => {
    const base = needed({ tauM: TAU });
    const withNeed = needed({ tauM: TAU, gcPeak: strength * GL, ec, onset });
    const without = run({ tauM: TAU, gePeak: base, keep: true });
    const withIt = run({ tauM: TAU, gePeak: base, gcPeak: strength * GL, ec, onset, keep: true });
    return { base, withNeed, eff: Math.log(withNeed / base), without, withIt };
  }, [ec, onset]);
  const saved = mapCell(iE, iO);
  const hinders = r.eff > 0;
  const say = h => (h ? 'hinders' : 'helps');
  return <FlowLab id="mbx-timing-lab" label="When the opening comes matters: the input that just reaches the mark, with and without the opening">
    <Traces label={`The input that just reaches the mark without the opening, given again with an opening at ${fixed(ec, 2)} millivolts starting ${fixed(onset, 1)} milliseconds from the input. With the opening the voltage peaks at ${fixed(r.withIt.vmax, 1)} millivolts.`}
      traces={[{ trace: r.without.trace, c: ink.neutral, dash: '5 3' }, { trace: r.withIt.trace, c: ink.Cl }]} extra={[{ t: T_ON + onset, c: ink.Cl }]} />
    <Key items={[{ name: 'without the opening (reaches the mark)', c: ink.neutral, line: true, dash: '5 3' }, { name: 'same input, with the opening', c: ink.Cl, line: true }]} />
    <FlowControls>
      <FlowSlider name="Reversal potential of the opening (mV)" value={iE} min={0} max={grid.E_mV.length - 1} step={1} onChange={v => setIE(Math.round(v))} format={v => fixed(grid.E_mV[Math.round(v)], 2)} />
      <FlowSlider name="Onset of the opening (ms, input at 0)" value={iO} min={0} max={grid.onset_ms.length - 1} step={1} onChange={v => setIO(Math.round(v))} format={v => fixed(grid.onset_ms[Math.round(v)], 1)} />
    </FlowControls>
    <FlowReadout>
      {r.eff < -5 ? <>The opening alone carries the voltage to the mark: the input needed is <strong>under 1 %</strong> of its usual size (the search stops at its smallest step there, so no ratio is printed).</> : <>Input needed: <strong>× {fixed(Math.exp(r.eff), 3)}</strong> (natural log {fixed(r.eff, 3)}; saved run {fixed(saved, 3)}).</>} The opening <strong>{Math.abs(r.eff) < 0.02 ? 'hardly matters' : say(hinders)}</strong>; the rest test says {say(ec < EL)}, the mark rule {say(ec < THETA)}.
    </FlowReadout>
    <MapDrawing highlight={[iE, iO]} label={`The map of section 7 with the chosen cell outlined: E c ${fixed(ec, 2)} millivolts, onset ${fixed(onset, 1)} milliseconds.`} />
    <Key items={MAP_KEY} />
  </FlowLab>;
}

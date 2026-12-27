import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, sub, T, Tc, fixed } from './NmShared.jsx';
import { LAYER, odinPower, layerStep } from '../../../data/neuromorph-model.js';
import { nm } from '../../../data/neuromorph-results.js';

/* Labs of the lesson Neuromorphic Computing. Labs A and B compute neuromorph-model.js live
 * (check_claims.py compares it with energy.py); Labs C and D draw saved results. */

function Choice({ name, shown, options, value, onChange }) {
  return <div className="flow-choice" role="group" aria-label={name}>
    <span className="flow-choice-label">{shown}</span>
    {options.map(([key, text]) => <button key={String(key)} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}
  </div>;
}
const pj = v => (v >= 100 ? fixed(v, 0) : v >= 10 ? fixed(v, 1) : fixed(v, 2));
const rateText = r => (r >= 1e6 ? `${fixed(r / 1e6, r >= 1e7 ? 1 : 2)} million` : `${fixed(r / 1e3, r >= 1e5 ? 0 : 1)} thousand`);

/* ---------------------------------------------------------------- Lab A: one chip's three bills */

export const LAB_A_CLOCKS = [1.3, 10, 25, 75];
export function OdinLab() {
  const [logRate, setLogRate] = useState(5.8);
  const [f, setF] = useState(10);
  const rate = 10 ** logRate;
  const p = useMemo(() => odinPower(f, rate), [f, rate]);
  const per = p.globalPerOp * 1e12;
  const parts = [['operation', p.ops / rate * 1e12, ink.A], ['clock', p.clock / rate * 1e12, ink.B], ['leakage', p.leak / rate * 1e12, ink.warn]];
  return <FlowLab id="nm-odin-lab" label="One chip's three bills: energy per synaptic operation against activity and clock">
    <Canvas label={p.possible ? `At ${f} megahertz and ${rateText(rate)} operations per second, ODIN's model gives ${fixed(p.total * 1e6, 1)} microwatts and ${pj(per)} picojoules per operation: ${parts.map(([n, v]) => `${n} ${pj(v)}`).join(', ')}.` : `At ${f} megahertz the chip cannot do ${rateText(rate)} operations per second: at most half the clock.`} height={180} max={300} fit>
      {E => {
        const out = [], left = 92, right = E - 12, top = 26, rowH = 26, X = v => left + (right - 50 - left) * Math.log10(Math.max(1, Math.min(v, 1000))) / 3;
        out.push(<T key="t" x={6} y={12} a="start" c={ink.muted}>pJ per operation (log)</T>);
        if (!p.possible) {
          out.push(<T key="no" x={E / 2} y={80} c={ink.warn}>impossible: rate &gt; clock / 2</T>);
        } else {
          [...parts, ['total', per, ink.text]].forEach(([n, v, c], i) => {
            const y = top + i * rowH;
            const below = v < 1;   // below the axis's 1 pJ: no bar, the value printed as "<1 (…)" at the frame's edge
            if (!below) out.push(<R key={`b${n}`} x={left} y={y} w={X(v) - left} h={14} c={c} fill={c} o={n === 'total' ? 0.25 : 0.55} sw={n === 'total' ? 1.4 : 0} r={0} />);
            out.push(<T key={`n${n}`} x={left - 6} y={y + 11} a="end" c={c}>{n}</T>);
            out.push(<T key={`v${n}`} x={below ? left + 2 : X(v) + 4} y={y + 11} a="start" c={ink.neutral}>{v > 1000 ? '>1000' : below ? `<1 (${pj(v)})` : pj(v)}</T>);
          });
        }
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 136], [right - 50, 136]]} />);
        [1, 10, 100, 1000].forEach(v => out.push(<T key={`x${v}`} x={X(v)} y={152} c={ink.axis}>{String(v)}</T>));
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the operation', c: ink.A, shape: 'square' }, { name: 'clock', c: ink.B, shape: 'square' }, { name: 'leakage', c: ink.warn, shape: 'square' }]} />
    <FlowControls>
      <FlowSlider name="Synaptic operations per second" value={logRate} onChange={setLogRate} min={3} max={7.574} step={0.002} format={v => rateText(10 ** v)} />
      <Choice name="Clock (MHz)" shown="Clock (MHz)" options={LAB_A_CLOCKS.map(v => [v, String(v)])} value={f} onChange={setF} />
    </FlowControls>
    <FlowReadout>
      {p.possible ? <>The chip draws <strong>{fixed(p.total * 1e6, 1)} µW</strong>; divided by the rate, that is <strong>{pj(per)} pJ</strong> per synaptic operation, of which the operation itself is 8.43 pJ ({fixed(100 * p.ops / p.total, 0)} % of the power), the clock {fixed(100 * p.clock / p.total, 0)} % and leakage {fixed(100 * p.leak / p.total, 0)} %.</>
        : <>At {f} MHz the chip can do at most {rateText(f * 5e5)} operations per second, one every two clock cycles; raise the clock or lower the rate.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: when sparse activity reduces work */

export function LayerLab() {
  const [rIn, setRIn] = useState(0.1);
  const [kFan, setKFan] = useState(32);
  const [route, setRoute] = useState(0);
  const e = useMemo(() => layerStep(rIn, kFan, route), [rIn, kFan, route]);
  const net = layerStep(nm.energy.input_activity, 32, route);
  const bars = [['dense clocked', e.dense, ink.B], ['zero-skipping', e.skip, ink.B], ['event-driven', e.event, ink.A]];
  const max = Math.max(...bars.map(b => b[1] + e.updates), 1);
  const winner = e.event < e.skip - 1e-9 ? 'event-driven' : e.skip < e.event - 1e-9 ? 'zero-skipping' : 'neither';
  return <FlowLab id="nm-layer-lab" label="When sparse activity reduces the work of one layer in one time step">
    <Canvas label={`One step of a layer of ${LAYER.inputs} inputs, each feeding ${kFan} targets, with ${fixed(100 * rIn, 0)} percent of inputs spiking and a routing cost of ${route} picojoules per event. Dense clocked ${pj(e.dense / 1000)} nanojoules, zero-skipping ${pj(e.skip / 1000)}, event-driven ${pj(e.event / 1000)}; every target's update adds ${pj(e.updates / 1000)} nanojoules to each.`} height={200} max={300} fit>
      {E => {
        const out = [], left = 104, right = E - 12, top = 12, rowH = 44, X = v => left + (right - left) * v / max;
        bars.forEach(([n, v, c], i) => {
          const y = top + i * rowH;
          out.push(<R key={`u${i}`} x={left} y={y} w={X(e.updates) - left} h={18} c={ink.solver} fill={ink.solver} o={0.35} sw={0} r={0} />);
          out.push(<R key={`b${i}`} x={X(e.updates)} y={y} w={X(e.updates + v) - X(e.updates)} h={18} c={c} fill={c} o={0.6} sw={0} r={0} />);
          out.push(<T key={`n${i}`} x={left - 6} y={y + 13} a="end" c={c}>{n}</T>);
          out.push(<Tc key={`v${i}`} x={left} y={y + 32} a="start" c={ink.neutral} lo={left} hi={right}>{`${pj((v + e.updates) / 1000)} nJ`}</Tc>);
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top + 3 * rowH], [right, top + 3 * rowH]]} />);
        out.push(<T key="xl" x={(left + right) / 2} y={top + 3 * rowH + 16} c={ink.muted}>energy for one step (nJ)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'target updates (every step)', c: ink.solver, shape: 'square' }, { name: 'synaptic work, clocked', c: ink.B, shape: 'square' }, { name: 'synaptic work, events', c: ink.A, shape: 'square' }]} />
    <FlowControls>
      <FlowSlider name="Inputs spiking per step" value={rIn} onChange={setRIn} min={0} max={1} step={0.01} format={v => `${fixed(100 * v, 0)} %`} />
      <FlowSlider name="Targets per input" value={kFan} onChange={setKFan} min={1} max={256} step={1} format={v => String(v)} />
      <FlowSlider name="Routing cost per event (pJ)" value={route} onChange={setRoute} min={0} max={200} step={5} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>
      Events beat the dense pass below <strong>{fixed(100 * e.crossover, 1)} %</strong> of inputs spiking{e.crossoverRaw > 1 ? ' (at any activity)' : ''}. {route === 0 ? 'With no routing cost, event-driven and zero-skipping differ only by the zero-skipper’s checks: ' : `With ${route} pJ per event, events pay for routing and zero-skipping pays for checks; `}<strong>{winner === 'neither' ? 'the two cost the same' : `${winner} is cheaper`}</strong> here. The spiking-network lesson’s input layer ({fixed(100 * nm.energy.input_activity, 0)} % spiking, 32 targets) would need {pj(net.event / 1000)} nJ event-driven against {pj(net.dense / 1000)} nJ dense per step, plus {pj(net.updates / 1000)} nJ of updates.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: rounding the trained networks */

const C_ARMS = [['weights only', 'weights only', ink.solver, 'circle'], ['chip B_V 0', 'state at step', ink.warn, 'square'], ['chip B_V 6', '6 state bits', ink.B, 'circle'], ['toward zero', 'toward zero', ink.line, 'triangle'], ['clipped', 'clipped scale', ink.B, 'diamond'], ['fine-tuned', 'fine-tuned', ink.A, 'square'], ['table', 'table', ink.table, 'diamond']];
export function PrecisionLab() {
  const [bits, setBits] = useState(4);
  const S = nm.judge.summary;
  const arms = C_ARMS.filter(([k]) => S[`${k}|${bits}`]);
  return <FlowLab id="nm-precision-lab" label="Rounding the trained networks: accuracy of every arm at one weight width, one mark per world">
    <Canvas label={`At ${bits} bits: ${arms.map(([k, n]) => `${n}, mean ${fixed(S[`${k}|${bits}`].mean, 3)}`).join('; ')}. Floating point ${fixed(S.float.mean, 3)}.`} height={26 + 24 * arms.length + 34} max={300} fit>
      {E => {
        const out = [], left = 92, right = E - 10, top = 20, RS = 24, X = v => left + (right - left) * (Math.max(0.45, v) - 0.45) / 0.55;
        [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(v => out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.5} dash="2 4" p={[[X(v), top - 6], [X(v), top + RS * arms.length]]} />));
        [0.5, 0.7, 0.9].forEach(v => out.push(<T key={`gt${v}`} x={X(v)} y={top + RS * arms.length + 14} c={ink.axis}>{String(v).replace('0.', '.')}</T>));
        out.push(<L key="fl" plain c={ink.solver} sw={1.4} dash="5 3" p={[[X(S.float.mean), top - 6], [X(S.float.mean), top + RS * arms.length]]} />);
        arms.forEach(([k, n, c, shape], i) => {
          const y = top + RS / 2 + RS * i;
          out.push(<T key={`n${i}`} x={left - 8} y={y + 4} a="end" c={c === ink.line || c === ink.solver ? ink.neutral : c}>{n}</T>);
          S[`${k}|${bits}`].values.forEach((v, j) => out.push(<Mark key={`m${i}-${j}`} x={X(v)} y={y + (j - 4.5) * 1.6} shape={shape} c={c} size={2.6} />));
        });
        out.push(<T key="xl" x={(left + right) / 2} y={top + RS * arms.length + 30} c={ink.muted}>test accuracy</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'floating point, mean', c: ink.solver, line: true, dash: '5 3' }, { name: 'one mark per world, 3001–3010', c: ink.neutral, shape: 'circle' }]} />
    <FlowControls>
      <Choice name="Weight bits" shown={<span>Weight bits B<sub>w</sub></span>} options={nm.widths.map(b => [b, String(b)])} value={bits} onChange={setBits} />
    </FlowControls>
    <FlowReadout>
      At <strong>{bits} bits</strong> the chip with six extra state bits averages <strong>{fixed(S[`chip B_V 6|${bits}`].mean, 3)}</strong> and the best chip arm per world {fixed(S[`best chip|${bits}`].mean, 3)}, against {fixed(S.float.mean, 3)} in floating point; the coincidence table, rounded the same way, averages <strong>{fixed(S[`table|${bits}`].mean, 3)}</strong>.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab D: learning on the chip */

export function LearningLab() {
  const [bits, setBits] = useState(8);
  const cn = nm.curves[`nearest|${bits}`], cs = nm.curves[`stochastic|${bits}`], etas = nm.etas;
  const ch = nm.chosen.onchip, S = nm.judge.summary;
  const best = (c, mode) => ch[mode][String(bits)].eta;
  return <FlowLab id="nm-learning-lab" label="Learning the readout on the chip: accuracy against the step size, for both ways of rounding">
    <Canvas label={`At ${bits} bits, validation accuracy on the settings worlds against the step size from ${etas[0]} to ${etas[etas.length - 1]}. Rounding to the nearest: ${cn.acc.map(v => fixed(v, 3)).join(', ')}. Stochastic rounding: ${cs.acc.map(v => fixed(v, 3)).join(', ')}.`} height={200} max={300} fit>
      {E => {
        const out = [], left = 34, right = E - 12, top = 14, bot = 150;
        const X = i => left + (right - left) * i / (etas.length - 1), Y = v => bot - (bot - top) * (v - 0.45) / 0.5;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
        [0.5, 0.7, 0.9].forEach(v => out.push(<T key={`y${v}`} x={left - 6} y={Y(v) + 4} a="end" c={ink.axis}>{String(v).replace('0.', '.')}</T>));
        etas.forEach((e, i) => { if (i % 2 === 0) out.push(<T key={`x${i}`} x={X(i)} y={bot + 15} c={ink.axis}>{String(e)}</T>); });
        [[cn, ink.warn, 'square', 'nearest'], [cs, ink.B, 'circle', 'stochastic']].forEach(([c, col, shape, mode]) => {
          out.push(<L key={`l${mode}`} plain c={col} sw={1.8} p={c.acc.map((v, i) => [X(i), Y(v)])} />);
          c.acc.forEach((v, i) => out.push(<Mark key={`m${mode}${i}`} x={X(i)} y={Y(v)} c={col} shape={shape} size={etas[i] === best(c, mode) ? 4.2 : 2.6} hollow={etas[i] !== best(c, mode)} />));
        });
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 32} c={ink.muted}>step size η (log spacing)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rounded to nearest', c: ink.warn, shape: 'square' }, { name: 'stochastic rounding', c: ink.B, shape: 'circle' }, { name: 'filled: the chosen step', c: ink.neutral, shape: 'circle' }]} />
    <FlowControls>
      <Choice name="Weight bits" shown={<span>Weight bits B<sub>w</sub></span>} options={nm.chipWidths.map(b => [b, String(b)])} value={bits} onChange={setBits} />
    </FlowControls>
    <FlowReadout>
      At <strong>{bits} bits</strong>, each with its chosen step, the final worlds gave <strong>{fixed(S[`on nearest|${bits}`].mean, 3)}</strong> rounding to the nearest and <strong>{fixed(S[`on stochastic|${bits}`].mean, 3)}</strong> stochastically (mean of ten worlds); off-chip training with the weights rounded to {bits} bits gave {fixed(S[`on offchip|${bits}`].mean, 3)}.
    </FlowReadout>
  </FlowLab>;
}

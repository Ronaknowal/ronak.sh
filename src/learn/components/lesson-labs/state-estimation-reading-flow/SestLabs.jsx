import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, fixed, ink, Key, L, R, T, Tc } from './SestShared.jsx';
import { ellipse } from './SestFigures.jsx';
import { bagRun, filterBag, settledGain, stepMatrix, stationarySpread, eig2, transform, inv2, mul, mv } from '../../../data/state-estimation-model.js';

/* Labs of State Estimation and System Identification for Neural Dynamics.
 * Lab 1 runs the punchbag and its filter in the browser (one fixed run; the sliders scale its pushes and blur).
 * Lab 2 reads one neuron's 120 scored bins of world 2301 (lab_data.py) and the errors of the whole run.
 * Lab 3 is exact algebra: a change of hidden coordinates applied to the punchbag's model. */

/* ------------------------------------------------------------------ Lab 1: when to trust a reading */

export function TrustLab() {
  const [push, setPush] = useState(1);
  const [blur, setBlur] = useState(0.5);
  const run = useMemo(() => bagRun({ push, blur }), [push, blur]);
  const f = useMemo(() => filterBag(run.glimpse, run.A, run.q, blur * blur, run.spread), [run, blur]);
  const k = useMemo(() => settledGain(run.A, run.q, blur * blur, run.spread), [run, blur]);
  const n = 90;
  const span = Math.max(1.2, 1.25 * Math.sqrt(run.spread[0][0]) * 2.2);
  return <FlowLab id="sest-trust-lab" label="When to trust a new glimpse: push size and blur">
    <Key items={[
      { name: 'glimpse', shape: 'circle', c: ink.neutral },
      { name: 'true angle (no reader sees it)', line: true, c: ink.text },
      { name: 'estimate ± 1 SD', line: true, c: ink.state },
      { name: 'gain on the angle', line: true, c: ink.model },
    ]} />
    <Canvas label={`Ninety ticks of the punchbag with pushes scaled by ${push} and glimpses blurred by ${blur} stripe widths; hidden behind the pillar for ticks 40 to 51. The settled gain on the angle is ${fixed(k, 2)}.`} height={250} fit max={330}>
      {E => {
        const out = [], left = 30, right = E - 8, t1 = 16, b1 = 150, t2 = 176, b2 = 232;
        const px = t => left + (right - left) * t / (n - 1);
        const clamp = v => Math.max(-span, Math.min(span, v));
        const py = v => (t1 + b1) / 2 - (b1 - t1) / 2 * clamp(v) / span;
        out.push(<R key="gap" x={px(40)} y={t1} w={px(51) - px(40)} h={b2 - t1} c="none" fill={ink.axis} o={0.25} r={0} sw={0} />);
        const g = f.slice(0, n);
        out.push(<L key="band" plain close c={ink.state} fill={ink.state} o={0.18} sw={0} p={[...g.map((r, t) => [px(t), py(r.m[0] + r.sd)]), ...g.map((r, t) => [px(t), py(r.m[0] - r.sd)]).reverse()]} />);
        out.push(<L key="tru" plain c={ink.text} sw={1} p={run.truth.slice(0, n).map((x, t) => [px(t), py(x[0])])} />);
        run.glimpse.slice(0, n).forEach((y, t) => { if (y !== null) out.push(<C key={`y${t}`} x={px(t)} y={py(y)} r={1.6} c={ink.neutral} fill={ink.neutral} sw={0.5} />); });
        out.push(<L key="est" plain c={ink.state} sw={2} p={g.map((r, t) => [px(t), py(r.m[0])])} />);
        out.push(<L key="a1" plain c={ink.axis} sw={1} p={[[left, b1], [right, b1]]} />);
        out.push(<T key="sc" x={left - 5} y={t1 + 8} a="end" c={ink.axis}>{fixed(span, 1)}</T>);
        out.push(<T key="sc2" x={left - 5} y={b1 - 2} a="end" c={ink.axis}>{`−${fixed(span, 1)}`}</T>);
        out.push(<L key="a2" plain c={ink.axis} sw={1} p={[[left, t2], [left, b2], [right, b2]]} />);
        [[0, b2 - 2], [1, t2 + 8]].forEach(([v, y]) => out.push(<T key={`g${v}`} x={left - 5} y={y} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<L key="gain" plain c={ink.model} sw={2} p={g.map((r, t) => [px(t), b2 - (b2 - t2) * r.gain[0]])} />);
        [0, 40, 80].forEach(t => out.push(<Tc key={`x${t}`} x={px(t)} y={b2 + 14} c={ink.axis} hi={E - 2}>{`tick ${t}`}</Tc>));
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Push size (× the starting pushes)" value={push} min={0.1} max={4} step={0.1} onChange={setPush} format={v => fixed(v, 1)} />
      <FlowSlider name="Blur (stripe widths, SD)" value={blur} min={0.1} max={1.5} step={0.05} onChange={setBlur} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Settled gain on the angle: <strong>{fixed(k, 2)}</strong>. Each new glimpse moves the estimate by {fixed(100 * k, 0)}% of the surprise; behind the pillar the gain is 0 and the band widens.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ Lab 2: how long to wait */

const LAG_STEPS = ['0', '1', '2', '3', '5', '8', '12', '20', 'all'];
export function LagLab({ lab }) {
  const [i, setI] = useState(0);
  const key = LAG_STEPS[i];
  const est = lab.estimate[key], y = lab.reading, nf = lab.noise_free;
  const lo = Math.min(...nf, ...est) - 1.5, hi = Math.max(...nf, ...est) + 1.5;
  const lagText = key === 'all' ? 'all later readings (the smoother)' : `${key} bin${key === '1' ? '' : 's'} (${20 * Number(key)} ms)`;
  return <FlowLab id="sest-lag-lab" label="How long to wait before committing to an estimate">
    <Key items={[
      { name: `neuron ${lab.neuron}: reading`, shape: 'circle', c: ink.neutral },
      { name: 'noise-free value', line: true, c: ink.text },
      { name: 'estimate', line: true, c: ink.state },
    ]} />
    <Canvas label={`One neuron over 120 scored bins of one simulated world: its noisy readings, its noise-free value and the estimate after waiting ${lagText}. Error over the whole scored stretch: ${fixed(lab.error[key], 4)} of the signal variance.`} height={176} fit max={330}>
      {E => {
        const out = [], left = 8, right = E - 8, top = 12, bot = 150;
        const px = t => left + (right - left) * t / 119;
        const py = v => bot - (bot - top) * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo);
        y.forEach((v, t) => out.push(<C key={`y${t}`} x={px(t)} y={py(v)} r={1.5} c={ink.neutral} fill={ink.neutral} sw={0.4} />));
        out.push(<L key="nf" plain c={ink.text} sw={1.2} p={nf.map((v, t) => [px(t), py(v)])} />);
        out.push(<L key="es" plain c={ink.state} sw={2.2} p={est.map((v, t) => [px(t), py(v)])} />);
        out.push(<T key="xl" x={right} y={bot + 16} a="end" c={ink.muted}>120 bins = 2.4 s</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Wait (step)" value={i} min={0} max={LAG_STEPS.length - 1} step={1} onChange={setI} format={v => (LAG_STEPS[v] === 'all' ? 'all' : `${LAG_STEPS[v]} bins`)} />
    </FlowControls>
    <FlowReadout>Waiting {lagText}: error <strong>{fixed(lab.error[key], 4)}</strong> of the signal variance over the 2,000 scored bins (filter {fixed(lab.error['0'], 4)}, smoother {fixed(lab.error.all, 4)}).</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ Lab 3: same readings, other coordinates */

export function TransformLab() {
  const [turn, setTurn] = useState(0);
  const [stretch, setStretch] = useState(1);
  const A = stepMatrix(10, 0.97);
  const Tm = transform(turn * Math.PI / 180, stretch), Ti = inv2(Tm);
  const A2 = mul(mul(Tm, A), Ti);
  const c = [1, 0], c2 = [c[0] * Ti[0][0] + c[1] * Ti[1][0], c[0] * Ti[0][1] + c[1] * Ti[1][1]];
  const ev = eig2(A2)[0];
  const path = useMemo(() => { let x = [1, 0]; const p = [x]; for (let k = 0; k < 30; k += 1) { x = mv(A, x); p.push(x); } return p; }, []);
  const S = stationarySpread(A, 1 - 0.97 ** 2), S2 = mul(mul(Tm, S), [[Tm[0][0], Tm[1][0]], [Tm[0][1], Tm[1][1]]]);
  const reading = path.map(x => c[0] * x[0] + c[1] * x[1]);
  return <FlowLab id="sest-transform-lab" label="Same readings, other hidden coordinates">
    <Canvas label={`Top: the hidden path of 30 bins drawn in coordinates turned by ${turn} degrees and stretched by ${fixed(stretch, 2)} along the first axis, with the readout arrow. Bottom: the readings, the same for every choice. The step matrix's eigenvalues: fading ${fixed(ev.mod, 4)} per bin, turn ${fixed(ev.ang, 4)} radians per bin.`} height={280} fit max={330}>
      {E => {
        const out = [], cx = E / 2, cy = 92, sc = Math.min(30, (E - 40) / 7);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.text}>hidden path in the chosen coordinates</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[cx - 3.4 * sc, cy], [cx + 3.4 * sc, cy]]} />);
        out.push(<L key="ay" plain c={ink.axis} sw={1} p={[[cx, cy - 2.6 * sc], [cx, cy + 2.6 * sc]]} />);
        out.push(<L key="cl" plain close c={ink.neutral} fill={ink.neutral} o={0.1} sw={0.7} p={ellipse(cx, cy, S2.map(r => r.map(v => v * sc * sc)), 1)} />);
        const pts = path.map(x => { const z = mv(Tm, x); return [cx + sc * Math.max(-3.3, Math.min(3.3, z[0])), cy - sc * Math.max(-2.5, Math.min(2.5, z[1]))]; });
        out.push(<L key="p" plain c={ink.state} sw={1.6} p={pts} />);
        out.push(<C key="s" x={pts[0][0]} y={pts[0][1]} r={3} c={ink.state} fill={ink.state} />);
        const cn = Math.hypot(c2[0], c2[1]) || 1;
        out.push(<L key="c" c={ink.model} sw={1.8} p={[[cx, cy], [cx + 1.6 * sc * c2[0] / cn, cy - 1.6 * sc * c2[1] / cn]]} />);
        out.push(<T key="cl2" x={4} y={cy + 2.6 * sc + 14} a="start" c={ink.model}>blue arrow: what the reader reads</T>);
        const top = 214, bot = 262, left = 8, right = E - 8;
        out.push(<T key="h2" x={4} y={top - 8} a="start" c={ink.neutral}>readings: unchanged</T>);
        const py = v => (top + bot) / 2 - (bot - top) / 2 * v;
        out.push(<L key="r" plain c={ink.neutral} sw={1.6} p={reading.map((v, t) => [left + (right - left) * t / 30, py(v)])} />);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Turn the coordinates (degrees)" value={turn} min={-90} max={90} step={5} onChange={setTurn} format={v => `${v}°`} />
      <FlowSlider name="Stretch the first axis" value={stretch} min={0.5} max={2} step={0.1} onChange={setStretch} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Step matrix in these coordinates: first row {fixed(A2[0][0], 3)}, {fixed(A2[0][1], 3)}; second row {fixed(A2[1][0], 3)}, {fixed(A2[1][1], 3)}. Its eigenvalues: fading <strong>{fixed(ev.mod, 4)}</strong> per bin and turn <strong>{fixed(ev.ang, 4)}</strong> rad per bin, whatever the coordinates.</FlowReadout>
  </FlowLab>;
}

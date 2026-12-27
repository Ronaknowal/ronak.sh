import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, ink, Key, L, Mark, R, sub, T, num, fixed } from './CreditShared.jsx';
import { A, SETTLE, epUpdate, feedForward, twoPhases } from '../../../data/credit-model.js';
import { credit } from '../../../data/credit-results.js';

/* Labs of the lesson Biologically Plausible Learning Rules. Labs A and D run credit-model.js live
 * (check_claims.py recomputes it in Python); Labs B and C draw saved results of the final runs. */

function Choice({ name, options, value, onChange }) {
  return <div className="flow-choice" role="group" aria-label={name}>
    <span className="flow-choice-label">{name}</span>
    {options.map(([key, text]) => <button key={String(key)} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}
  </div>;
}

const column = (x, y0, y1, n) => Array.from({ length: n }, (_, i) => [x, y0 + (y1 - y0) * i / (n - 1)]);

/* ---------------------------------------------------------------- Lab A: what reaches the synapse */
const STEPS = {
  bp: ['forward pass', 'output error δ', 'signal at hidden cell 1', 'update of the synapse'],
  fa: ['forward pass', 'output error δ', 'signal at hidden cell 1', 'update of the synapse'],
  ep: ['free phase settles', 'nudge: outputs pulled', 'nudged state settles', 'update of the synapse'],
};
export function SynapseLab() {
  const [rule, setRule] = useState('bp');
  const [step, setStep] = useState(4);
  const ff = useMemo(() => feedForward(A), []);
  const beta = 0.5;
  const ep = useMemo(() => twoPhases(SETTLE, beta, 30, 30), []);
  const epu = epUpdate(ep, beta, 0, 0);
  // The chosen synapse: input 1 -> hidden cell 1 (indices 0, 0). eta_syn = 0.1 for the display.
  const items = [];
  const v2 = a => a.map(v => fixed(v, 2)).join(', '), v3 = a => a.map(v => fixed(v, 3)).join(', ');
  if (step >= 1) items.push(['own', rule === 'ep' ? <>its input x₁ and its own cell’s activity</> : <>its input x₁ = {fixed(A.x[0], 2)} and its cell’s slope {fixed(ff.slope[0], 3)}</>]);
  if (rule !== 'ep' && step >= 2) items.push(['err', <>the output errors {v3(ff.delta_out)}</>]);
  if (rule === 'bp' && step >= 3) items.push(['copy', <>copied forward weights W<sub>out</sub> leaving cell 1: {v2(A.W_out.map(r => r[0]))}</>]);
  if (rule === 'fa' && step >= 3) items.push(['fb', <>its cell’s own feedback weights B<sub>fb</sub>: {v2(A.B_fb[0])}</>]);
  if (rule === 'ep' && step >= 1) items.push(['store', <>stored at the free state: x₁ × activity = {fixed(epu.pre * epu.postFree, 4)}</>]);
  if (rule === 'ep' && step >= 3) items.push(['now', <>at the nudged state: x₁ × activity = {fixed(epu.pre * epu.postNudged, 4)}</>]);
  const copied = rule === 'bp' && step >= 3 ? A.W_out.length : 0;
  const signal = rule === 'bp' ? ff.bp[0] : ff.fa[0];
  const update = rule === 'ep' ? 0.1 * epu.update : -0.1 * signal * A.x[0];
  const colour = { own: ink.fwd, err: ink.warn, copy: ink.warn, fb: ink.fb, store: ink.nudge, now: ink.nudge };
  return <FlowLab id="credit-synapse-lab" label="Step through one update and see which numbers reach one synapse">
    <Canvas label={`A three-input, three-hidden, two-output network. The synapse from input 1 to hidden cell 1 is circled. Rule ${rule}, step ${step} of 4: ${STEPS[rule][step - 1]}. Numbers reaching the synapse are listed below the drawing.`} height={150} max={300} fit>
      {E => {
        const out = [], xin = column(14, 30, 120, 3), hid = column(E * 0.42, 30, 120, 3), o = column(E * 0.78, 50, 100, 2);
        xin.forEach(a => hid.forEach(b => out.push(<L key={`a${a[1]}${b[1]}`} plain c={ink.axis} sw={0.7} p={[a, b]} />)));
        hid.forEach(a => o.forEach(b => out.push(<L key={`b${a[1]}${b[1]}`} plain c={rule === 'ep' ? ink.fwd : ink.axis} sw={rule === 'ep' ? 1.2 : 0.7} p={[a, b]} />)));
        out.push(<L key="hl" plain c={ink.fwd} sw={2.4} p={[xin[0], hid[0]]} />);
        if (step >= 2 && rule !== 'ep') o.forEach((b, k) => out.push(<T key={`e${k}`} x={b[0] + 10} y={b[1] + 4} a="start" c={ink.warn}>{sub('δ', String(k + 1))}</T>));
        if (step >= 3 && rule === 'bp') o.forEach((b, k) => out.push(<L key={`c${k}`} c={ink.warn} sw={1.3} dash="2 2" p={[[b[0] - 6, b[1] + 6], [hid[0][0] + 8, hid[0][1] + 6]]} />));
        if (step >= 3 && rule === 'fa') o.forEach((b, k) => out.push(<L key={`c${k}`} c={ink.fb} sw={1.3} dash="4 3" p={[[b[0] - 6, b[1] + 6], [hid[0][0] + 8, hid[0][1] + 6]]} />));
        if (step >= 2 && rule === 'ep') o.forEach((b, k) => out.push(<L key={`n${k}`} c={ink.nudge} sw={2} p={[[E - 4, b[1]], [b[0] + 9, b[1]]]} />));
        xin.forEach(([x, y], i) => out.push(<C key={`x${i}`} x={x} y={y} r={5} c={ink.line} />));
        hid.forEach(([x, y], i) => out.push(<C key={`h${i}`} x={x} y={y} r={6} c={ink.fwd} />));
        o.forEach(([x, y], i) => out.push(<C key={`o${i}`} x={x} y={y} r={6} c={ink.fwd} />));
        const sx = (xin[0][0] + hid[0][0]) / 2, sy = (xin[0][1] + hid[0][1]) / 2;
        out.push(<C key="sy" x={sx} y={sy} r={6} c={ink.text} fill="none" sw={1.4} />);
        out.push(<T key="st" x={E / 2} y={146} c={ink.text}>{`step ${step}: ${STEPS[rule][step - 1]}`}</T>);
        return out;
      }}
    </Canvas>
    <ul className="credit-key">{items.map(([k, t], i) => <li key={i}><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><line x1="1" x2="25" y1="7" y2="7" stroke={colour[k]} strokeWidth="2.6" strokeDasharray={k === 'fb' ? '4 3' : k === 'copy' ? '2 2' : undefined} /></svg><span>{t}</span></li>)}</ul>
    <FlowControls>
      <Choice name="Rule" options={[['bp', 'backprop'], ['fa', 'feedback alignment'], ['ep', 'equilibrium propagation']]} value={rule} onChange={setRule} />
      <FlowSlider name="Step" value={step} onChange={setStep} min={1} max={4} step={1} format={v => `${v} of 4`} />
    </FlowControls>
    <FlowReadout>
      {step < 4 ? <>So far this synapse has needed <strong>{copied}</strong> copied forward weights.</>
        : <>This update needed <strong>{copied}</strong> copied forward weights{rule === 'ep' ? ' and one product stored across the switch' : rule === 'fa' ? ' and two fixed random weights' : ''}. Change of the weight with a learning rate of 0.1: <strong>{fixed(update, 4)}</strong>.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: alignment over training */
export function AlignmentLab() {
  const B = credit.labB;
  const [epoch, setEpoch] = useState(B.fa.angle_epoch.length);
  const [frozen, setFrozen] = useState(false);
  const run = frozen ? B.frozen : B.fa;
  const n = run.angle_epoch.length, k = Math.max(1, Math.min(n, epoch));
  return <FlowLab id="credit-alignment-lab" label="Feedback alignment over training: the angle to backprop's update and test accuracy">
    <Canvas label={`World ${B.world}, ${frozen ? 'readout frozen' : 'readout learning'}, after epoch ${k}: the angle between feedback alignment's hidden signal and backprop's is ${num(run.angle_epoch[k - 1], 1)} degrees, the angle between W out and B fb transposed ${num(run.wout_bfb[k - 1], 1)} degrees, and test accuracy ${num(run.test[k - 1], 3)}.`} height={170} max={300} fit>
      {E => {
        const out = [], left = 34, right = E - 34, top = 10, bot = 130;
        const X = e => left + (right - left) * (e - 1) / (n - 1), Y = a => bot - (bot - top) * a / 120, Ya = v => bot - (bot - top) * (v - 0.4) / 0.6;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot], [right, top]]} />);
        [0, 90].forEach(a => { out.push(<T key={`a${a}`} x={left - 4} y={Y(a) + 4} a="end" c={ink.muted}>{a}°</T>); out.push(<L key={`g${a}`} plain c={ink.axis} sw={0.6} dash="2 3" p={[[left, Y(a)], [right, Y(a)]]} />); });
        [0.5, 1].forEach(v => out.push(<T key={`r${v}`} x={right + 4} y={Ya(v) + 4} a="start" c={ink.fwd}>{num(v, 1)}</T>));
        out.push(<L key="an" plain c={ink.fb} sw={1.8} p={run.angle_epoch.map((a, i) => [X(i + 1), Y(Math.min(120, a))])} />);
        out.push(<L key="wb" plain c={ink.fb} sw={1.4} dash="4 3" p={run.wout_bfb.map((a, i) => [X(i + 1), Y(Math.min(120, a))])} />);
        out.push(<L key="te" plain c={ink.fwd} sw={1.8} p={run.test.map((a, i) => [X(i + 1), Ya(Math.max(0.4, a))])} />);
        out.push(<L key="cur" plain c={ink.text} sw={1} p={[[X(k), top], [X(k), bot]]} />);
        out.push(<T key="xl" x={left} y={bot + 14} a="start" c={ink.muted}>epoch 1</T>, <T key="xr" x={right} y={bot + 14} a="end" c={ink.muted}>{n}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'angle FA vs backprop (°)', c: ink.fb, line: true }, { name: <>angle W<sub>out</sub> vs B<sub>fb</sub>ᵀ (°)</>, c: ink.fb, line: true, dash: '4 3' }, { name: 'test accuracy (right scale)', c: ink.fwd, line: true }]} />
    <FlowControls>
      <FlowSlider name="Epoch" value={k} onChange={setEpoch} min={1} max={n} step={1} format={v => String(v)} />
      <Choice name="Readout" options={[[false, 'learning'], [true, 'frozen']]} value={frozen} onChange={setFrozen} />
    </FlowControls>
    <FlowReadout>After epoch {k}: the hidden signal is <strong>{num(run.angle_epoch[k - 1], 1)}°</strong> from backprop’s, W<sub>out</sub> is {num(run.wout_bfb[k - 1], 1)}° from B<sub>fb</sub>ᵀ, test accuracy <strong>{num(run.test[k - 1], 3)}</strong> (saved from the final run, world {B.world}).</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: nudge and settle */
export function NudgeLab() {
  const rows = credit.labC.rows, betas = [1, 0.5, 0.2, 0.1, 0.05, 0.01];
  const [free, setFree] = useState(2000);
  const [sym, setSym] = useState(false);
  const [beta, setBeta] = useState(0.1);
  const pick = (b, s = sym) => rows.find(r => r.free === free && r.nudge === 2000 && r.symmetric === s && r.beta === b);
  const cur = pick(beta);
  return <FlowLab id="credit-nudge-lab" label="Equilibrium propagation's estimate against the exact gradient">
    <Canvas label={`Relative error of the estimate against the exact gradient, by nudge size, free phase ${free} steps, ${sym ? 'symmetric' : 'one-sided'} nudge, nudged phase settled for 2000 steps. At nudge ${beta}: relative error ${num(cur.rel, 4)}, cosine ${num(cur.cos, 4)}.`} height={170} max={300} fit>
      {E => {
        const out = [], left = 40, right = E - 12, top = 10, bot = 124;
        const X = b => left + 10 + (right - left - 14) * (0 - Math.log10(b)) / 2, Y = v => bot - (bot - top) * (Math.log10(Math.min(100, Math.max(v, 1e-4))) + 4) / 6;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        [1e-4, 1e-2, 1, 100].forEach(v => out.push(<T key={`y${v}`} x={left - 4} y={Y(v) + 4} a="end" c={ink.muted}>{v >= 1 ? String(v) : v === 1e-2 ? '0.01' : '10⁻⁴'}</T>));
        out.push(<L key="one" plain c={ink.axis} sw={0.8} dash="1 4" p={[[left, Y(1)], [right, Y(1)]]} />);
        [1, 0.1, 0.01].forEach(b => out.push(<T key={`x${b}`} x={X(b)} y={bot + 13} c={ink.muted}>{b}</T>));
        [false, true].forEach(s => out.push(<L key={`l${s}`} plain c={s ? ink.nudge : ink.fb} sw={s === sym ? 2.4 : 1} p={betas.map(b => [X(b), Y(pick(b, s).rel)])} />));
        out.push(<Mark key="cur" x={X(beta)} y={Y(cur.rel)} size={4.5} c={ink.text} />);
        out.push(<T key="xl" x={right} y={bot + 26} a="end" c={ink.muted}>nudge size β (log)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'one-sided', c: ink.fb, line: true }, { name: 'symmetric ±β', c: ink.nudge, line: true }, { name: 'error 1 (no better than zero)', c: ink.axis, line: true, dash: '1 4' }, { name: 'current setting', shape: 'circle', c: ink.text }]} />
    <FlowControls>
      <Choice name="Nudge size β" options={betas.map(b => [b, String(b)])} value={beta} onChange={setBeta} />
      <Choice name="Free-phase steps" options={[[20, '20'], [40, '40'], [2000, '2000']]} value={free} onChange={setFree} />
      <Choice name="Nudge" options={[[false, 'one-sided'], [true, 'symmetric']]} value={sym} onChange={setSym} />
    </FlowControls>
    <FlowReadout>Relative error <strong>{num(cur.rel, 4)}</strong>, cosine {num(cur.cos, 4)} (world {credit.labC.world}, the settling network after 20 epochs of training; saved from the final run).</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab D: settle and nudge */
export function SettleLab() {
  const [beta, setBeta] = useState(0.5);
  const r = useMemo(() => twoPhases(SETTLE, beta, 30, 30), [beta]);
  const u = epUpdate(r, Math.max(beta, 1e-9), 0, 0);
  return <FlowLab id="credit-settle-lab" label="A small settling network: free phase, then nudged phase">
    <Canvas label={`Activities of three hidden and two output units over 30 free steps and then 30 nudged steps at nudge ${beta}. Output 1 moves from ${num(r.free.o[0], 3)} to ${num(r.nudged.o[0], 3)} toward its target 1; hidden unit 1 from ${num(r.free.h[0], 3)} to ${num(r.nudged.h[0], 3)}.`} height={170} max={300} fit>
      {E => {
        const out = [], left = 30, right = E - 40, top = 10, bot = 140, N = r.path.length - 1;
        const X = k => left + (right - left) * k / N, Y = v => bot - (bot - top) * v;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, top], [left, bot], [right, bot]]} />);
        out.push(<L key="sw" plain c={ink.nudge} sw={1.1} dash="3 3" p={[[X(30), top], [X(30), bot]]} />);
        [0, 1].forEach(v => out.push(<T key={`y${v}`} x={left - 4} y={Y(v) + 4} a="end" c={ink.muted}>{v}</T>));
        const traces = [['h', 0, ink.fwd, undefined, 'h1'], ['h', 1, ink.fwd, '2 2', 'h2'], ['h', 2, ink.fwd, '5 2', 'h3'], ['o', 0, ink.text, undefined, 'o1'], ['o', 1, ink.text, '4 3', 'o2']];
        traces.forEach(([g, i, c, dash, name]) => {
          out.push(<L key={name} plain c={c} sw={g === 'o' ? 2 : 1.6} dash={dash} p={r.path.map((s, k) => [X(k), Y(s[g][i])])} />);
        });
        const ends = traces.map(([g, i, c, , name]) => ({ name, c, y: Y(r.path[N][g][i]) })).sort((a, b) => a.y - b.y);
        for (let i = 1; i < ends.length; i += 1) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 12);
        ends[ends.length - 1].y = Math.min(ends[ends.length - 1].y, bot + 2);
        for (let i = ends.length - 2; i >= 0; i -= 1) ends[i].y = Math.min(ends[i].y, ends[i + 1].y - 12);
        ends.forEach(e => out.push(<T key={`n${e.name}`} x={right + 6} y={e.y + 4} a="start" c={e.c}>{e.name}</T>));
        out.push(<T key="f" x={X(15)} y={bot + 14} c={ink.muted}>free</T>, <T key="nn" x={X(45)} y={bot + 14} c={ink.nudge}>nudged</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'hidden units h1–h3', c: ink.fwd, line: true }, { name: 'outputs o1 (target 1), o2 (target 0)', c: ink.text, line: true }, { name: 'nudge switched on', c: ink.nudge, line: true, dash: '3 3' }]} />
    <FlowControls>
      <FlowSlider name="Nudge size β" value={beta} onChange={setBeta} min={0.05} max={1} step={0.05} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Hidden unit h1: {fixed(r.free.h[0], 3)} free, {fixed(r.nudged.h[0], 3)} nudged; its input x₁ = {fixed(SETTLE.x[0], 1)}. Equilibrium propagation’s update for that synapse, (nudged product − free product) ÷ β: <strong>{fixed(u.update, 4)}</strong>. Unit h2 sits on the clip at 0 and gets no update.</FlowReadout>
  </FlowLab>;
}

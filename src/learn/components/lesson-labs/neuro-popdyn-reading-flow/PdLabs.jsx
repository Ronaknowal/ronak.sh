import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, fixed, ink, Key, L, Mark, R, T } from './PdShared.jsx';
import { boards, chairTrial, poissonDraw, stream } from '../../../data/neuro-popdyn-model.js';
import { results } from '../../../data/neuro-popdyn-results.js';

/* Labs of the lesson Neural Population Dynamics & Latent-State Models.
 * Lab 0 runs one free-chair trial in the page (the rule of popdyn.py, a fixed seeded stream): the
 *   hidden path in the phase plane and the 40 boards' rates or counts. The switches change only the
 *   push and the view; the nudges' stream is fixed, so the hidden path with a push is always the same.
 * Lab A reads the medians of experiment A's final runs (horizon curves of every arm) from the results
 *   module, the same numbers as the table beside it.
 * Lab B reads every final run of experiment B (largest eigenvalue of each arm, strength diagnostic).
 * Nothing is fitted in the browser. */

export const share3 = v => (v === null || v === undefined ? '—' : Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));

/* ------------------------------------------------------------------ Lab 0 */

const BOARDS = boards(3);

export function HiddenLab() {
  const [push, setPush] = useState(true);
  const [view, setView] = useState('rates');
  const path = useMemo(() => chairTrial({ push: push ? 0.8 : 0, sig: 0.01, seed: 7 }), [push]);
  const rates = useMemo(() => path.map(x => BOARDS.map(bd => Math.exp(bd.b + bd.c[0] * x[0] + bd.c[1] * x[1]))), [path]);
  const counts = useMemo(() => { const r = stream(99); return rates.map(row => row.map(v => poissonDraw(v, r))); }, [rates]);
  const shown = view === 'rates' ? rates : counts;
  const top = Math.max(4, ...shown.flat());
  const amp = Math.max(...path.slice(20).map(([a, b]) => Math.hypot(a, b)));
  return <FlowLab id="pd-hidden-lab" label="The hidden state and what the boards show">
    <Canvas label={`First: the hidden state of one free-chair trial in the phase plane (tilt across, speed up), ${push ? 'pushed at 0.5 s' : 'not pushed'}. Then: the ${view} of 40 boards over 6 s as a grid, darker for more. Largest swing after 1 s: ${fixed(amp, 2)} tilt units.`} height={E => (E >= 300 ? 182 : 346)} fit max={340}>
      {E => {
        const out = [], wide = E >= 300, w = wide ? E * 0.42 : E;
        const cx = w / 2 - 10, cy = 98, rr = Math.min(70, w / 2 - 24);
        out.push(<T key="h1" x={4} y={11} a="start" c={ink.free}>hidden: tilt and speed</T>);
        out.push(<L key="a1" plain c={ink.axis} sw={1} p={[[cx - rr, cy], [cx + rr, cy]]} />);
        out.push(<L key="a2" plain c={ink.axis} sw={1} p={[[cx, cy - rr], [cx, cy + rr]]} />);
        out.push(<T key="ax1" x={cx + rr + 4} y={cy + 4} a="start" c={ink.muted}>tilt</T>);
        out.push(<T key="ax2" x={cx + 4} y={cy - rr - 2} a="start" c={ink.muted}>speed</T>);
        out.push(<L key="p" plain c={ink.free} sw={1.6} p={path.map(([a, b]) => [cx + rr * a, cy - rr * b])} />);
        const last = path[path.length - 1];
        out.push(<C key="end" x={cx + rr * last[0]} y={cy - rr * last[1]} r={3} c={ink.free} fill={ink.free} />);
        const gx = wide ? w + 10 : 8, gy = wide ? 30 : 200, gw = (wide ? E - w - 14 : E - 12), gh = wide ? 128 : 124;
        out.push(<T key="h2" x={gx} y={gy - 8} a="start" c={ink.neutral}>{view === 'rates' ? 'rates' : 'counts'}: 40 boards × 6 s</T>);
        const cw = gw / 60, ch = gh / 40;
        for (let t = 0; t < 120; t += 2) for (let i = 0; i < 40; i += 1) {
          const v = (shown[t][i] + shown[t + 1][i]) / 2;
          out.push(<R key={`g${t}-${i}`} x={gx + (t / 2) * cw} y={gy + i * ch} w={cw} h={ch} c="none" fill={ink.neutral} o={Math.min(1, v / top)} r={0} sw={0} />);
        }
        if (push) {
          const px = gx + 5 * cw;
          out.push(<L key="pm" c={ink.input} sw={1.4} p={[[px, gy + gh + 14], [px, gy + gh + 2]]} />);
          out.push(<T key="pl" x={px + 4} y={gy + gh + 14} a="start" c={ink.input}>push</T>);
        }
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Push at 0.5 s" options={[[true, 'on'], [false, 'off']]} value={push} onChange={setPush} />
      <FlowChoice label="Boards show" options={[['rates', 'rates'], ['counts', 'counts']]} value={view} onChange={setView} />
    </FlowControls>
    <FlowReadout>
      {push ? <>The push sets the chair rocking: the hidden state circles the middle and shrinks slowly; its largest swing after 1 s is <strong>{fixed(amp, 2)}</strong>.</>
        : <>Without a push only the nudges move the chair: the hidden state stays near the middle (largest swing <strong>{fixed(amp, 2)}</strong>).</>}
      {' '}{view === 'counts' ? 'The counts are the rates seen through Poisson noise: the same hidden path, a noisier view.' : 'The rates are what the counts would average to; switch to counts to see what is actually recorded.'}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ Lab A */

const ARMS = [
  ['flat_mean', 'flat mean', ink.muted, '2 3'], ['last_value', 'last value', ink.warn, '6 3'], ['trial_average', 'trial average', ink.input, '4 3'],
  ['factor_steps', 'factors with fitted steps', ink.neutral, undefined], ['state_space', 'state-space model', ink.free, undefined],
  ['average_plus_residual', 'trial average + residual model', ink.text, '1 2'],
];
const NUDGES = [['0.003', '.003'], ['0.01', '.01'], ['0.03', '.03']];

export function ForecastLab() {
  const [nudge, setNudge] = useState('0.01');
  const [h, setH] = useState(10);
  const w = results.a[`${nudge}/120`];
  if (!w) return null;
  const curves = ARMS.map(([k]) => w.forecast[k].by_h);
  // the axis is zoomed on the compared arms; the flat mean (1) and the last value sit above it
  // headroom of at least 15% above the largest compared median, so no compared curve runs along the top edge
  const ymax = Math.ceil(11.5 * Math.max(...ARMS.filter(([k]) => k !== 'flat_mean' && k !== 'last_value').flatMap(([k]) => w.forecast[k].by_h))) / 10;
  const at = k => w.forecast[k].by_h[h - 1];
  const best = ARMS.filter(([k]) => k !== 'flat_mean').reduce((b, [k, n]) => (at(k) < at(b[0]) ? [k, n] : b), ['state_space', 'state-space model']);
  return <FlowLab id="pd-forecast-lab" label="Forecasting the boards: unexplained share against the horizon">
    <Canvas label={`Median unexplained share U of each forecast against the horizon, 1 to 20 bins, nudges ${nudge}. At ${h} bins (${fixed(h * 0.05, 2)} s): ${ARMS.map(([k, n]) => `${n} ${share3(at(k))}`).join(', ')}. The axis runs to ${fixed(ymax, 1)}; the flat mean (1) and the last value are above it and drawn along the top edge.`} height={190} fit max={340}>
      {E => {
        const out = [], left = 34, right = E - 8, top = 20, bottom = 166;
        const px = k => left + (right - left) * k / 19, py = v => bottom - (bottom - top) * Math.min(v, ymax) / ymax;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [0, ymax / 2, ymax].forEach(v => { out.push(<T key={`y${v}`} x={left - 5} y={py(v) + 3.5} a="end" c={ink.axis}>{share3(v)}</T>); });
        curves.forEach((c, i) => out.push(<L key={`c${i}`} plain c={ARMS[i][2]} sw={i === 4 ? 2.4 : 1.7} dash={ARMS[i][3]} p={c.map((v, k) => [px(k), py(v)])} />));
        out.push(<L key="hl" plain c={ink.text} sw={1} dash="2 2" p={[[px(h - 1), top], [px(h - 1), bottom]]} />);
        out.push(<T key="x0" x={left} y={bottom + 14} a="start" c={ink.axis}>1 bin</T>);
        out.push(<T key="x1" x={right} y={bottom + 14} a="end" c={ink.axis}>20 bins = 1 s</T>);
        out.push(<T key="yl" x={left + 4} y={top - 6} a="start" c={ink.muted}>U (flat mean, last value above)</T>);
        return out;
      }}
    </Canvas>
    <Key items={ARMS.map(([k, n, c, dash]) => ({ name: `${n}: ${share3(at(k))}`, line: true, c, dash }))} />
    <FlowControls>
      <FlowChoice label="Nudges" options={NUDGES} value={nudge} onChange={setNudge} />
      <FlowSlider name="Horizon (bins)" value={h} min={1} max={20} step={1} onChange={setH} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      With nudges of <strong>{nudge.replace(/^0/, '')}</strong>, {h} {h === 1 ? 'bin' : 'bins'} ({fixed(h * 0.05, 2)} s) ahead, the lowest median U is <strong>{share3(at(best[0]))}</strong> ({best[1]}); the state-space model leaves <strong>{share3(at('state_space'))}</strong>, the trial average <strong>{share3(at('trial_average'))}</strong>, the last value <strong>{share3(at('last_value'))}</strong>. Medians over {w.runs} runs.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ Lab B */

const TRIALS = [['100', '100'], ['200', '200'], ['600', '600']];
const B_ARMS = [['whole_trial', 'whole-trial model', 'square', ink.warn], ['plain', 'plain regression', 'triangle', ink.muted], ['instrument_k2', 'instrument (2 bins back)', 'circle', ink.free]];

export function WhoLab() {
  const [world, setWorld] = useState('free');
  const [n, setN] = useState('600');
  const g = results.b[`${n}/0.03`];
  if (!g) return null;
  const e = g[world], truth = world === 'free' ? [0.996672, 0.10472] : [0.85, 0];
  const pass = e.pass_k2, npass = pass.filter(Boolean).length;
  const med = arr => { const s = [...arr].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
  const iv = e.instrument_k2.filter((_, i) => pass[i]);
  const ivS = iv.length ? med(iv.map(v => v[0])) : null, ivT = iv.length ? med(iv.map(v => v[1])) : null;
  const smax = Math.max(1.1, ...e.instrument_k2.map(v => Math.min(v[0], 1.6)));
  return <FlowLab id="pd-who-lab" label="Who moves the chair: eigenvalues read four ways, and the instrument's strength">
    <Canvas label={`The ${world} chair, ${n} training trials, nudges .03, ${g.runs} runs. Each run's largest eigenvalue drawn in the plane of shrink (distance from the centre) and turn (angle): whole-trial model, plain regression, instrument; the truth is a ring. ${npass} of ${g.runs} runs pass the strength diagnostic (above 3); runs below it are hollow.`} height={E => (E >= 300 ? 178 : 330)} fit max={340}>
      {E => {
        const out = [], wide = E >= 300, w = wide ? E * 0.55 : E;
        const cx = 16, cy = 150, rr = Math.min(w - 30, 140);
        out.push(<T key="h" x={4} y={11} a="start" c={ink.muted}>shrink and turn per bin</T>);
        const pol = (s, t) => [cx + rr * Math.min(s, smax) / smax * Math.cos(4 * t), cy - rr * Math.min(s, smax) / smax * Math.sin(4 * t)];
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[cx, cy], [cx + rr, cy]]} />);
        [0.5, 1].forEach(s => {
          const arc = []; for (let k = 0; k <= 20; k += 1) arc.push(pol(s, (Math.PI / 8) * k / 20));
          out.push(<L key={`arc${s}`} plain c={ink.axis} sw={0.8} dash="2 3" p={arc} />);
          out.push(<T key={`sl${s}`} x={pol(s, 0)[0]} y={cy + 13} c={ink.axis}>{String(s)}</T>);
        });
        // the true turn, drawn as a dotted ray past the ring (named in the footnote under the plane)
        const ta = 4 * 0.105, tr = rr * Math.min(1, smax) / smax + 14, tl = [cx + tr * Math.cos(ta), cy - tr * Math.sin(ta)];
        out.push(<L key="tline" plain c={ink.axis} sw={0.8} dash="2 3" p={[[cx, cy], tl]} />);
        B_ARMS.forEach(([k, , shape, c]) => e[k].forEach((v, i) => {
          const [x, y] = pol(v[0], v[1]);
          out.push(<Mark key={`${k}${i}`} x={x} y={y} shape={shape} size={2.8} c={c} hollow={k === 'instrument_k2' && !pass[i]} />);
        }));
        const [tx, ty] = pol(truth[0], truth[1]);
        out.push(<C key="truth" x={tx} y={ty} r={6} c={ink.text} fill="none" sw={2} />);
        out.push(<T key="xl" x={4} y={cy + 26} a="start" c={ink.muted}>dotted: true turn .105; angles ×4</T>);
        // strength diagnostic per run
        const gx = wide ? w + 16 : 8, gy = wide ? 24 : 196, gw = (wide ? E - w - 22 : E - 16), gh = wide ? 120 : 110;
        const s = e.strength_k2, top = Math.max(6, ...s);
        out.push(<T key="dh" x={gx} y={gy - 8} a="start" c={ink.neutral}>strength per run</T>);
        out.push(<L key="dax" plain c={ink.axis} sw={1} p={[[gx, gy], [gx, gy + gh], [gx + gw, gy + gh]]} />);
        const y3 = gy + gh - gh * 3 / top;
        out.push(<L key="d3" plain c={ink.warn} sw={1.2} dash="4 3" p={[[gx, y3], [gx + gw, y3]]} />);
        out.push(<T key="d3l" x={gx + gw} y={y3 - 4} a="end" c={ink.warn}>3</T>);
        s.forEach((v, i) => {
          const x = gx + gw * (i + 0.5) / s.length, y = gy + gh - gh * Math.min(v, top) / top;
          out.push(<Mark key={`ds${i}`} x={x} y={y} size={2.4} shape="circle" c={ink.free} hollow={!pass[i]} />);
        });
        return out;
      }}
    </Canvas>
    <Key items={[...B_ARMS.map(([, name, shape, c]) => ({ name, shape, c })), { name: 'instrument, weak run', shape: 'circle', c: ink.free, hollow: true }]} />
    <FlowControls>
      <FlowChoice label="Chair" options={[['free', 'free'], ['walked', 'walked']]} value={world} onChange={setWorld} />
      <FlowChoice label="Training trials" options={TRIALS} value={n} onChange={setN} />
    </FlowControls>
    <FlowReadout>
      The {world} chair with {n} trials: the truth is shrink <strong>{fixed(truth[0], 3)}</strong>, turn <strong>{fixed(truth[1], 3)}</strong> per bin. The whole-trial model reads a median shrink {fixed(med(e.whole_trial.map(v => v[0])), 3)} and turn {fixed(med(e.whole_trial.map(v => v[1])), 3)}; plain regression {fixed(med(e.plain.map(v => v[0])), 3)}.
      {' '}<strong>{npass}</strong> of {g.runs} runs pass the strength diagnostic{ivS === null ? ', so the instrument is not read.' : <>; on those the instrument reads <strong>{fixed(ivS, 3)}</strong> and turn <strong>{fixed(ivT, 3)}</strong>.</>}
    </FlowReadout>
  </FlowLab>;
}

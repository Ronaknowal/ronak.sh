import { Canvas, C, Figure, ink, L, R, sb, T, Units } from './OscShared.jsx';
import { HeadLateral, headPoint } from '../anatomy/Head.jsx';
import { Eye, eyePoint } from '../anatomy/Eye.jsx';
import { ScalpElectrode, scalpElectrodePoint } from '../anatomy/ScalpElectrode.jsx';
import { place } from '../anatomy/geom.js';
import { results } from '../../../data/oscillations-results.js';
import { f2 } from './OscFigures.jsx';

/* Drawings of the lesson Neural Oscillations & Attention in the Brain, sections 5 to 8.
 * Lags and traces come from the saved final runs of F2 (run 1 for traces, medians over 20 runs for lags). */

const W = 240;
const centre = (E, w = W) => (E - w) / 2;
const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const F2row = (wiring, pulses) => results.F2.rows.find(r => r.wiring === wiring && r.pulses === pulses);
export const lagText = v => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)} ms`;
const wave = (x0, x1, y, amp, cycles, phase = 0, n = 100) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n; return [x0 + (x1 - x0) * u, y - amp * Math.sin(2 * Math.PI * cycles * u + phase)];
});

/* --------------------------------------------------------------- D7: five wirings */

export const WIRINGS = ['A drives B', 'hidden source, 2 and 7 ms', 'hidden source, 4 and 4 ms', 'no link', 'A drives B and hidden source'];
function Site({ x, y, name, c, dash }) {
  return <g><C x={x} y={y} r={10} c={c} fill={ink.ground} sw={dash ? 1.4 : 1.8} />{dash && <C x={x} y={y} r={13} c={c} fill="none" sw={1} />}<T x={x} y={y + 4} c={c} b>{name}</T></g>;
}
export function WiringPanel({ wiring, x0, y0 }) {
  const A = [x0 + 30, y0 + 52], B = [x0 + 130, y0 + 52], S = [x0 + 80, y0 + 14];
  const arrow = (from, to, c, dash, label, lx, ly) => <g><L c={c} dash={dash} p={[[from[0] + (to[0] > from[0] ? 12 : to[0] < from[0] ? -12 : 0), from[1] + (to[1] > from[1] ? 9 : 0)], [to[0] + (to[0] > from[0] ? -13 : to[0] < from[0] ? 13 : 0), to[1] - (to[1] > from[1] ? 9 : 0)]]} />
    {label && <T x={lx} y={ly} c={c}>{label}</T>}</g>;
  const link = wiring.startsWith('A drives B'), hidden = wiring.includes('hidden');
  const d = wiring.includes('4 and 4') ? ['4 ms', '4 ms'] : ['2 ms', '7 ms'];
  return <g>
    <Site x={A[0]} y={A[1]} name="A" c={ink.exc} /><Site x={B[0]} y={B[1]} name="B" c={ink.b} />
    {hidden && <><Site x={S[0]} y={S[1]} name="S" c={ink.inh} dash />
      {arrow(S, A, ink.inh, '4 3', d[0], x0 + 36, y0 + 26)}{arrow(S, B, ink.inh, '4 3', d[1], x0 + 124, y0 + 26)}</>}
    {link && arrow(A, B, ink.exc, undefined, '5 ms', x0 + 80, y0 + 48)}
  </g>;
}
export function WiringsFigure() {
  return <Figure id="wirings"><Canvas label="Five wirings with the same two recorded sites A and B. 1: A drives B with a 5 ms delay. 2: a hidden source S, recorded by no electrode, drives A after 2 ms and B after 7 ms; no link between A and B. 3: S drives both after 4 ms. 4: no link. 5: A drives B and S drives both. Under each, the median lag of B behind A over 20 runs; wirings 1 and 2 give nearly the same lag, and wiring 3 shows a 'leader' too, because the two sites differ." max={W} height={5 * 92 + 10}>
    {E => { const o = centre(E); return <g>
      {WIRINGS.map((w, k) => { const y0 = 6 + 92 * k, r = F2row(w, false), lag = median(r.lag), plv = median(r.plv); return <g key={w}>
        <T x={o + 4} y={y0 + 10} a="start" c={ink.muted}>{k + 1}</T>
        <WiringPanel wiring={w} x0={o + 20} y0={y0} />
        <T x={o + 236} y={y0 + 40} a="end" c={ink.neutral}>{w === 'no link' ? 'no locking' : `lag ${lagText(lag)}`}</T>
        <T x={o + 236} y={y0 + 56} a="end" c={ink.muted}>{`PLV ${f2(plv)}`}</T>
        {w === 'hidden source, 4 and 4 ms' && <T x={o + 100} y={y0 + 82} c={ink.inh}>a "leader" anyway: sites differ</T>}
      </g>; })}
    </g>; }}
  </Canvas>
  <p className="osc-caption-note">Lag: how far B's rhythm runs behind A's, in ms (positive: A ahead), median of 20 simulated runs. PLV: phase-locking value of the two rhythms.</p></Figure>;
}

/* --------------------------------------------------------------- D8: the pulse test */

function PhaseDots({ cx, cy, r, phases, c }) {
  return <g><C x={cx} y={cy} r={r} c={ink.axis} fill="none" />
    {phases.map((p, i) => <C key={i} x={cx + r * Math.cos(p)} y={cy - r * Math.sin(p)} r={1.6} c={c} fill={c} sw={0.6} />)}</g>;
}
export function PulseFigure() {
  const L1 = results.F2.lab['A drives B|pulses'], L2 = results.F2.lab['hidden source, 2 and 7 ms|pulses'];
  const panel = (lab, y0, title) => {
    const all = [...lab.A, ...lab.B], lo = Math.min(...all), hi = Math.max(...all);
    const tr = (v, yA) => v.map((q, i) => [10 + 220 * i / (v.length - 1), yA - 22 * (q - lo) / (hi - lo)]);
    return <g>
      <T x={10} y={y0} a="start" c={ink.neutral} b>{title}</T>
      {lab.pulses_in_window.map(t => <g key={t}><L plain c={ink.rival} dash="2 2" p={[[10 + 220 * t / 400, y0 + 6], [10 + 220 * t / 400, y0 + 66]]} /><T x={10 + 220 * t / 400} y={y0 + 78} c={ink.rival}>pulse</T></g>)}
      <L plain c={ink.exc} sw={1.3} p={tr(lab.A, y0 + 32)} /><T x={236} y={y0 + 22} a="end" c={ink.exc}>A</T>
      <L plain c={ink.b} sw={1.3} p={tr(lab.B, y0 + 64)} /><T x={236} y={y0 + 54} a="end" c={ink.b}>B</T>
    </g>;
  };
  return <Figure id="pulse"><Canvas label="The pulse test. Brief pulses into A (dashed lines) reset A's rhythm. With the link, B's rhythm follows; with the hidden source, B carries on. Below, B's phase 20 ms after each of the pulses, as dots on a circle: gathered with the link, scattered with the hidden source." max={W} height={290}>
    {E => { const o = centre(E); return <g>
      {[[L1, 14, 'A drives B'], [L2, 110, 'hidden source, 2 and 7 ms']].map(([lab, y, t]) => <g key={t} transform={`translate(${o} 0)`}>{panel(lab, y, t)}</g>)}
      <PhaseDots cx={o + 60} cy={240} r={30} phases={L1.B_phase_20ms} c={ink.b} />
      <PhaseDots cx={o + 180} cy={240} r={30} phases={L2.B_phase_20ms} c={ink.b} />
      <T x={o + 60} y={286} c={ink.neutral}>link: gathered</T><T x={o + 180} y={286} c={ink.neutral}>source: scattered</T>
      <T x={o + 120} y={202} c={ink.muted}>B's phase 20 ms after each pulse</T>
    </g>; }}
  </Canvas>
  <p className="osc-caption-note">Traces: 400 ms of simulated run 1 (rates, no unit). Dots: one per pulse over the whole 30 s run.</p></Figure>;
}

/* --------------------------------------------------------------- D9: same locking, more spikes or a stronger rhythm */

export function CountingFigure() {
  const rows = [['base', 6, 1, 0.9], ['rate +20 %', 8, 1, 0.9], ['rhythm power +69 %', 6, 1.3, 0.45]];
  return <Figure id="counting"><Canvas label="Three rows on one field rhythm. Base: spikes near the troughs. Rate +20 %: more spikes with the same spread around the trough. Rhythm power +69 % under the same noise: the same spikes, and the phase read from the field has a narrower error band. On the right of each row the phase histogram has the same shape: the locking is unchanged." max={W} height={240}>
    {E => { const o = centre(E); return <g>
      {rows.map(([name, n, amp, err], k) => { const y = 34 + 72 * k; return <g key={name}>
        <T x={o + 6} y={y - 18} a="start" c={ink.neutral}>{name}</T>
        <L plain c={ink.neutral} sw={1.4} p={wave(o + 6, o + 166, y + 6, 10 * amp, 4, Math.PI / 2)} />
        <R x={o + 6} y={y - 4 - 10 * err} w={160} h={20 * err + 8} c="none" fill={ink.muted} o={0.12} r={0} />
        {Array.from({ length: n }, (_, i) => { const cyc = i % 4, x = o + 6 + 40 * cyc + 20 + ((i * 7) % 5 - 2) * 2.2; return <L key={i} plain c={ink.exc} sw={1.8} p={[[x, y + 22], [x, y + 30]]} />; })}
        {[1, 3, 6, 3, 1].map((h, j) => <R key={j} x={o + 186 + 9 * j} y={y + 28 - 4 * h * (name === 'rate +20 %' ? 1.3 : 1)} w={7} h={4 * h * (name === 'rate +20 %' ? 1.3 : 1)} c={ink.exc} fill={ink.exc} o={0.6} r={0} />)}
      </g>; })}
      <T x={o + 208} y={18} c={ink.muted}>phases</T>
      <T x={o + 120} y={232} c={ink.muted}>grey band: phase error</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D9b: how the three measures count */

export function MeasuresFigure() {
  const ph = [1.1, 1.5, 0.6, 2.2, 1.3, -0.2, 0.9, 1.8]; // a drawn example of eight spike phases
  const mean = [ph.reduce((s, p) => s + Math.cos(p), 0) / ph.length, ph.reduce((s, p) => s + Math.sin(p), 0) / ph.length];
  return <Figure id="measures"><Canvas label="How three measures count. PLV: each spike's phase is a unit arrow; PLV is the length of their mean arrow; its expected square is the squared locking plus one minus that, divided by the number of spikes, so it is never zero for a few spikes even without locking. PPC: the mean cosine of the angle between every pair of spikes taken from different trials; pairs within a trial are left out. Spike-field coherence: the cross-spectrum of the spike train and the field at the rhythm's frequency divided by both spectra, so it grows with the spike train's own regularity and rate." max={W} height={330}>
    {E => { const o = centre(E); const cx = o + 60, cy = 70, r = 40; return <g>
      <T x={o + 6} y={14} a="start" c={ink.neutral} b>PLV</T>
      <C x={cx} y={cy} r={r} c={ink.axis} fill="none" />
      {ph.map((p, i) => <L key={i} c={ink.exc} sw={1} head={3.5} p={[[cx, cy], [cx + r * Math.cos(p), cy - r * Math.sin(p)]]} />)}
      <L c={ink.neutral} sw={2.4} p={[[cx, cy], [cx + r * mean[0], cy - r * mean[1]]]} />
      <T x={o + 112} y={50} a="start" c={ink.neutral}>length of the</T><T x={o + 112} y={63} a="start" c={ink.neutral}>mean arrow;</T>
      <T x={o + 112} y={82} a="start" c={ink.muted}>{'E[PLV²] = '}{sb('L', 'φ')}{'² +'}</T><T x={o + 112} y={99} a="start" c={ink.muted}>(1 − {sb('L', 'φ')}²)/{sb('N', 'sp')}</T>
      <L plain c={ink.axis} p={[[o + 4, 126], [o + 236, 126]]} />
      <T x={o + 6} y={142} a="start" c={ink.neutral} b>PPC</T>
      {[['trial 1', 0], ['trial 2', 1]].map(([t, k]) => <g key={t}>
        <T x={o + 6} y={170 + 30 * k} a="start" c={ink.muted}>{t}</T>
        {[0, 1, 2].map(j => <C key={j} x={o + 70 + 30 * j} y={166 + 30 * k} r={3.5} c={ink.exc} fill={ink.exc} />)}
      </g>)}
      {[[0, 0], [1, 1], [2, 0], [0, 2]].map(([a, b], i) => <L key={i} plain c={ink.neutral} sw={1} p={[[o + 70 + 30 * a, 170], [o + 70 + 30 * b, 192]]} />)}
      <T x={o + 166} y={174} a="start" c={ink.neutral}>cos of each</T><T x={o + 166} y={187} a="start" c={ink.neutral}>cross pair,</T><T x={o + 166} y={200} a="start" c={ink.neutral}>averaged</T>
      <T x={o + 120} y={222} c={ink.muted}>pairs inside one trial: left out</T>
      <L plain c={ink.axis} p={[[o + 4, 234], [o + 236, 234]]} />
      <T x={o + 6} y={250} a="start" c={ink.neutral} b>spike-field coherence</T>
      <R x={o + 40} y={276} w={14} h={22} c={ink.exc} fill={ink.exc} o={0.5} r={0} /><T x={o + 47} y={312} c={ink.exc}>spikes</T>
      <R x={o + 84} y={262} w={14} h={36} c={ink.neutral} fill={ink.neutral} o={0.4} r={0} /><T x={o + 91} y={312} c={ink.neutral}>field</T>
      <R x={o + 128} y={270} w={14} h={28} c={ink.b} fill={ink.b} o={0.5} r={0} /><T x={o + 135} y={312} c={ink.b}>cross</T>
      <T x={o + 172} y={278} a="start" c={ink.neutral}>|cross|²</T><L plain c={ink.neutral} p={[[o + 168, 284], [o + 232, 284]]} />
      <T x={o + 168} y={298} a="start" c={ink.neutral}>spk × field</T>
      <T x={o + 120} y={326} c={ink.muted}>at the rhythm's frequency</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D9c: the matched comparison */

export function MatchedFigure() {
  const hb = [1, 3, 6, 8, 6, 3, 2, 1], hp = [0, 1, 2, 4, 6, 8, 6, 4];
  const kept = hb.map((v, i) => Math.min(v, hp[i]));
  const hist = (h, x0, y0, c, k = null) => h.map((v, i) => <g key={i}><R x={x0 + 9 * i} y={y0 - 5 * v} w={7} h={5 * v} c={c} fill={c} o={0.25} r={0} />
    {k && <R x={x0 + 9 * i} y={y0 - 5 * k[i]} w={7} h={5 * k[i]} c={c} fill={c} o={0.75} r={0} />}</g>);
  return <Figure id="matched"><Canvas label="The matched comparison as a pipeline. Trials of the two conditions are sorted into bins of band power; from each bin the same number of trials is kept in both conditions (dark bars), so both keep one distribution of power; then spikes are drawn down to one count in each condition; then PPC is computed in each." max={W} height={200}>
    {E => { const o = centre(E); return <g>
      <T x={o + 6} y={14} a="start" c={ink.neutral}>1 trials sorted by band power</T>
      {hist(hb, o + 10, 74, ink.exc, kept)}{hist(hp, o + 130, 74, ink.b, kept)}
      <T x={o + 46} y={90} c={ink.exc}>base</T><T x={o + 166} y={90} c={ink.b}>stronger rhythm</T>
      <T x={o + 120} y={106} c={ink.muted}>dark: kept, same count per bin</T>
      <L c={ink.neutral} p={[[o + 120, 114], [o + 120, 130]]} />
      <T x={o + 120} y={146} c={ink.neutral}>2 spikes drawn to one count</T>
      <L c={ink.neutral} p={[[o + 120, 154], [o + 120, 170]]} />
      <T x={o + 120} y={186} c={ink.neutral}>3 PPC in each condition</T>
    </g>; }}
  </Canvas>
  <p className="osc-caption-note">Base: the base condition of the simulation; stronger rhythm: the same with rhythm power +69 %. The bars are a drawn example.</p></Figure>;
}

/* --------------------------------------------------------------- D10: sender, link, receiver */

export function LinkFigure() {
  return <Figure id="link"><Canvas label="Sender field with a power dial, a link with gain 0.4 and an 8 ms delay, and a receiver field with its own rhythm and noise. Two readouts: coherence between the two fields, which grows with the sender's power, and the transfer (cross-spectrum over the sender's spectrum), which reads the link's gain." max={W} height={150}>
    {E => { const o = centre(E); return <g>
      <R x={o + 6} y={30} w={70} h={40} c={ink.exc} /><T x={o + 41} y={54} c={ink.exc}>sender</T>
      <C x={o + 41} y={92} r={9} c={ink.exc} fill="none" /><L plain c={ink.exc} sw={2} p={[[o + 41, 92], [o + 47, 86]]} /><T x={o + 41} y={116} c={ink.exc}>power</T>
      <L c={ink.neutral} p={[[o + 78, 50], [o + 160, 50]]} /><T x={o + 119} y={42} c={ink.neutral}>gain 0.4, 8 ms</T>
      <R x={o + 162} y={30} w={72} h={40} c={ink.b} /><T x={o + 198} y={54} c={ink.b}>receiver</T>
      <T x={o + 198} y={86} c={ink.muted}>+ own rhythm</T><T x={o + 198} y={99} c={ink.muted}>+ noise</T>
      <T x={o + 120} y={132} c={ink.neutral}>readouts: coherence |C|, transfer</T>
      <T x={o + 120} y={146} c={ink.muted}>(transfer = cross ÷ sender spectrum)</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D11: the eye's contribution */

export function EyeFigure() {
  return <Figure id="eye"><Canvas label="Schematic head seen from the side, facing right, with the brain inside; the eye in its orbit is drawn again, enlarged, with the muscles that turn it running back from the eyeball, and a small saccade arrow. An electrode sits on the brow near the eye and one at the back of the head. Below, a trial timeline: the stimulus at 0, a dip in the rate of small saccades, then a rebound after the stimulus, with a broadband 'gamma' burst at the scalp aligned to the rebound." max={W} height={236}>
    {E => { const o = centre(E), k = 0.6, head = { x: o + 112, y: 18, scale: k, flip: true }, eyeAt = { x: o + 206, y: 58, scale: 1.3, flip: true };
      const hEye = place([5, 62], head), back = place([134.6, 58], head), brow = place([-5.6, 49], head);
      const eFront = eyePoint('cornea', eyeAt), eTop = place([-2, -21], eyeAt), eBot = place([-2, 20], eyeAt), mus = eyePoint('superiorRectus', eyeAt);
      return <g>
      <T x={o + 4} y={12} a="start" c={ink.muted}>schematic</T>
      <Units><clipPath id="osc-eye-head"><path d={`M0 0H${E}V129H0Z`} /></clipPath>
        <g clipPath="url(#osc-eye-head)"><HeadLateral at={head} /></g></Units>
      {/* the eye, enlarged, and where it sits in the head */}
      <L plain c={ink.axis} sw={1} dash="2 3" p={[[hEye[0] + 2, hEye[1] - 3], eTop]} />
      <L plain c={ink.axis} sw={1} dash="2 3" p={[[hEye[0] + 2, hEye[1] + 3], eBot]} />
      <C x={hEye[0]} y={hEye[1]} r={4} c={ink.axis} fill="none" sw={1} />
      <Units><Eye at={eyeAt} muscleColour={ink.rival} /></Units>
      <L c={ink.exc} sw={1.4} p={[[eFront[0] + 3, eFront[1] - 6], [eFront[0] + 6, eFront[1] - 16]]} />
      <T x={o + 236} y={12} a="end" c={ink.exc}>small saccade</T>
      <L plain c={ink.rival} sw={1} p={[[mus[0] - 2, mus[1] - 3], [o + 166, 92]]} />
      <T x={o + 236} y={104} a="end" c={ink.rival}>eye muscles</T>
      {/* electrodes on the skin: on the brow near the eye, and at the back of the head */}
      <Units><ScalpElectrode at={{ x: brow[0], y: brow[1], rotate: 96, scale: 0.85 }} colour={ink.rival} lead={[[2, -5], [5, -9], [9, -11]]} /></Units>
      <Units><ScalpElectrode at={{ x: back[0], y: back[1], rotate: -88, scale: 0.85 }} colour={ink.rival} lead={[[2, -5], [5, -9], [9, -11]]} /></Units>
      <L plain c={ink.rival} sw={1} p={[[brow[0] + 4, brow[1] + 4], [o + 128, 109]]} />
      <T x={o + 124} y={121} a="start" c={ink.rival}>electrode near eye</T>
      <L plain c={ink.rival} sw={1} p={[[o + 14, back[1] + 12], [back[0] - 1, back[1] + 4]]} />
      <T x={o + 2} y={back[1] + 22} a="start" c={ink.rival}>back</T>
      <L plain c={ink.axis} p={[[o + 10, 196], [o + 230, 196]]} />
      <L plain c={ink.neutral} dash="2 3" p={[[o + 50, 130], [o + 50, 200]]} /><T x={o + 50} y={212} c={ink.neutral}>stimulus</T>
      <L plain c={ink.exc} sw={1.6} p={[[o + 10, 150], [o + 50, 150], [o + 70, 176], [o + 100, 178], [o + 130, 140], [o + 160, 146], [o + 230, 150]]} />
      <T x={o + 230} y={166} a="end" c={ink.exc}>saccade rate</T>
      <L plain c={ink.rival} sw={1.2} p={Array.from({ length: 40 }, (_, i) => [o + 118 + i * 0.8, 186 - (i % 2 ? 6 : -6) * Math.exp(-(((i - 20) / 8) ** 2))])} />
      <T x={o + 150} y={226} c={ink.rival}>scalp "gamma" burst</T>
      <T x={o + 230} y={212} a="end" c={ink.muted}>time</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D12: the reset-and-probe trial */

export function ResetFigure() {
  const ex = results.F4.rows.find(r => r.row === 'rho 0.8').example;
  const lo = Math.min(...ex), hi = Math.max(...ex);
  return <Figure id="reset"><Canvas label="The reset-and-probe trial. A timeline: fixation, two stimulus places, a reset flash at one place, a delay drawn from a grid of 50 delays from 100 to 1,080 ms, the target at one place, the report. Below: the group's detection rate against delay in one simulated experiment with no rhythm, and what each null keeps: the shuffle keeps only a flat band of chance, the surrogate keeps slow wandering." max={W} height={272}>
    {E => { const o = centre(E); const X = v => o + v; return <g>
      <L plain c={ink.axis} p={[[X(10), 40], [X(230), 40]]} />
      {[['fixate', 10, 28], ['flash', 60, 14], ['delay', 120, 28], ['target', 180, 14], ['report', 230, 28]].map(([s, x, y]) => <g key={s}><L plain c={ink.neutral} p={[[X(x), 34], [X(x), 46]]} /><T x={X(x)} y={y} a={x < 20 ? 'start' : x > 220 ? 'end' : 'middle'} c={ink.neutral}>{s}</T></g>)}
      <L c={ink.muted} p={[[X(66), 56], [X(174), 56]]} /><T x={X(120)} y={70} c={ink.muted}>100 to 1,080 ms, 20 ms steps</T>
      <L plain c={ink.axis} p={[[X(30), 98], [X(30), 190], [X(230), 190]]} />
      <L plain c={ink.exc} sw={1.6} p={ex.map((v, i) => [X(30) + 200 * i / (ex.length - 1), 186 - 88 * (v - lo) / (hi - lo)])} />
      <T x={X(30)} y={90} a="start" c={ink.exc}>detection rate, no rhythm in it</T>
      <T x={X(230)} y={204} a="end" c={ink.muted}>delay</T>
      <R x={X(30)} y={218} w={90} h={10} c="none" fill={ink.rival} o={0.35} r={0} /><T x={X(75)} y={244} c={ink.rival}>shuffle: flat</T>
      <L plain c={ink.rival} sw={1.2} p={wave(X(140), X(230), 222, 6, 1.3, 0.4)} /><L plain c={ink.rival} sw={1.2} p={wave(X(140), X(230), 226, 5, 0.8, 2)} />
      <T x={X(185)} y={244} c={ink.rival}>AR(1): wanders</T>
      <T x={X(120)} y={266} c={ink.muted}>what each null keeps</T>
    </g>; }}
  </Canvas></Figure>;
}

/* --------------------------------------------------------------- D13: the closing map */

export function ClosingMap() {
  const rows = [['a peak', 'filtered noise', 'envelope, at weak noise', ink.b], ['two sites lock', 'a hidden source', 'pulse one site', ink.exc],
    ['coherence rises', 'rate or power rose', 'PPC, matched', ink.neutral], ['a detection rhythm', 'slow wandering', 'aperiodic surrogate', ink.rival]];
  return <Figure id="closing"><Canvas label="A decision chain for four claims. A peak: the rival is filtered noise; the test is the envelope, at weak noise. Two sites lock: the rival is a hidden source; the test is to pulse one site. Coherence rises: the rival is that rate or power rose; the test is PPC, matched. A detection rhythm: the rival is slow wandering; the test is an aperiodic surrogate." max={W} height={4 * 70 + 20}>
    {E => { const o = centre(E); return <g>
      {rows.map(([a, b, c, col], k) => { const y = 8 + 70 * k; return <g key={a}>
        <T x={o + 4} y={y + 12} a="start" c={col} b>{a}</T>
        <L plain c={ink.line} p={[[o + 10, y + 18], [o + 10, y + 52]]} />
        <L c={ink.line} p={[[o + 10, y + 30], [o + 26, y + 30]]} />
        <R x={o + 28} y={y + 19} w={208} h={18} c={ink.line} dash="4 3" /><T x={o + 34} y={y + 32} a="start" c={ink.neutral}>{`rival: ${b}`}</T>
        <L c={ink.line} p={[[o + 10, y + 52], [o + 26, y + 52]]} />
        <R x={o + 28} y={y + 42} w={208} h={18} c={ink.neutral} /><T x={o + 34} y={y + 55} a="start" c={ink.neutral}>{`test: ${c}`}</T>
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

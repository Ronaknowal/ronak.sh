import { C, Canvas, Figure, ink, Key, L, Plot, T } from './PcShared.jsx';
import { logJoint, posterior } from './PcModel.js';
import { action, freeenergy, onecause } from '../../../data/predcode-results.js';

/* Drawings of the lesson Predictive Coding & Free Energy Principle that carry numbers.  Curves of the ferry world
 * are computed from the same formulas as the programs (PcModel.js); every other plotted value is read from
 * predcode-results.js, the saved final runs.  Series are named in a key under each plot. */

const fx = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−');
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

/* ---------------------------------------------------------------- the exact answer for one crossing */

export function PosteriorFigure() {
  const P = posterior(16 / 9, 4, 1, 0.2);
  const idx = P.xs.map((x, i) => (x >= 0.5 && x <= 8 ? i : -1)).filter(i => i >= 0 && i % 3 === 0);
  const top = Math.max(...idx.map(i => Math.max(P.post[i], P.prior[i])));
  const scale = Math.max(...idx.map(i => P.post[i])) / Math.max(...idx.map(i => P.lik[i]));
  return <Figure id="posterior">
    <Plot label={`One crossing on a grid. The plan, a bell centred at 400 m; the reading 16/9 horn units, whose likelihood as a function of distance is lopsided because loudness falls with the square of distance; their product, the posterior, peaks at ${fx(P.mode)} hundred metres (the mode) and has its mean at ${fx(P.mean)}.`}
      x={{ lo: 0.5, hi: 8, ticks: [1, 2, 3, 4, 6, 8], name: 'distance χ (hundreds of m)' }} y={{ lo: 0, hi: 1, ticks: [0, 0.5, 1], name: 'density', fmt: v => fx(v, 1) }}
      series={[{ pts: idx.map(i => [P.xs[i], P.prior[i]]), c: ink.pred, dash: '5 3' }, { pts: idx.map(i => [P.xs[i], P.lik[i] * scale]), c: ink.read, dash: '2 3' },
        { pts: idx.map(i => [P.xs[i], P.post[i]]), c: ink.neutral, sw: 2.6 }, { pts: [[P.mean, 0.05]], c: ink.rival, marks: true, marksOnly: true, shape: 'triangle', size: 4.5 },
        { pts: [[P.mode, 0.05]], c: ink.neutral, marks: true, marksOnly: true, shape: 'cross', size: 4 }]} height={176} left={36} />
    <Key items={[{ name: 'plan (prior)', c: ink.pred, line: true, dash: '5 3' }, { name: 'reading (likelihood, scaled)', c: ink.read, line: true, dash: '2 3' }, { name: 'posterior', c: ink.neutral, line: true }, { name: `mean ${fx(P.mean)}`, c: ink.rival, shape: 'triangle' }, { name: `mode ${fx(P.mode)}`, c: ink.neutral, shape: 'cross' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the landscape and the settle */

export function LandscapeFigure() {
  const ex = onecause.example.find(e => e.var_y === 0.2);
  const tr = ex['trace_every_0.05'];
  const xs = Array.from({ length: 141 }, (_, i) => 1.5 + 4 * i / 140);
  const e = xs.map(x => -logJoint(x, ex.y, 4, 1, 0.2));
  const lo = Math.floor(Math.min(...e)), hi = Math.ceil(Math.max(...e));
  const shown = [0, 4, 10, 20, 40, 120].map(k => tr[Math.min(k, tr.length - 1)]);
  return <Figure id="landscape">
    <Plot label={`The landscape the network walks on: minus the log joint probability against distance, for the reading of the example. Rings mark the estimate after 0, 0.2, 0.5, 1, 2 and 6 units of the nodes' time; it starts at the plan, 4, rolls downhill and stops at the bottom, ${fx(ex.mode, 3)}.`}
      x={{ lo: 1.5, hi: 5.5, ticks: [2, 3, 4, 5], name: 'distance χ (hundreds of m)' }} y={{ lo, hi, ticks: [lo, hi], name: '−ln p(y, χ) (nats)' }}
      series={[{ pts: xs.map((x, i) => [x, e[i]]), c: ink.neutral, sw: 2.2 }, { pts: shown.map(r => [r[0], -logJoint(r[0], ex.y, 4, 1, 0.2)]), c: ink.pred, marks: true, marksOnly: true, hollow: true, size: 4 }]}
      height={150} left={40} />
    <Plot label={`The same settle against time: the estimate falls from 4 to ${fx(ex.settled, 3)}; the reading error starts large and positive and the prior error grows negative until the two pulls balance.`}
      x={{ lo: 0, hi: 3, ticks: [0, 1, 2, 3], name: 'time (node time constants)' }} y={{ lo: -2, hi: 4, ticks: [-2, 0, 2, 4], name: 'value' }}
      series={[{ pts: tr.map((r, i) => [0.05 * i, r[0]]), c: ink.neutral, sw: 2.2 }, { pts: tr.map((r, i) => [0.05 * i, r[1]]), c: ink.err }, { pts: tr.map((r, i) => [0.05 * i, r[2]]), c: ink.pred, dash: '5 3' }]}
      height={140} left={40} />
    <Key items={[{ name: 'estimate χ̂ (hundreds of m)', c: ink.neutral, line: true }, { name: 'reading error ε_y', c: ink.err, line: true }, { name: 'prior error ε_χ', c: ink.pred, line: true, dash: '5 3' }, { name: 'estimate after 0, 0.2, 0.5, 1, 2, 6 units', c: ink.pred, hollow: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- errors of the estimates */

const ARMS = [['mode', 'settled mode', ink.neutral], ['mean', 'grid mean (limit)', ink.rival], ['prior', 'the prior alone', ink.pred], ['invert', 'invert the reading', ink.read], ['straightened', 'straightened average', ink.alt]];

export function RmseFigure() {
  const rows = onecause.levels.map(v => ARMS.map(([k]) => median(onecause.runs.filter(r => r.var_y === v).map(r => r.rmse[k]))));
  const top = Math.ceil(Math.max(...rows.flat()) * 2) / 2;
  const series = [];
  rows.forEach((vals, li) => vals.forEach((v, k) => series.push({ pts: [[li + (k - 2) * 0.15, 0], [li + (k - 2) * 0.15, v]], c: ARMS[k][2], sw: 7 })));
  return <Figure id="rmse">
    <Plot label={`Error of each estimate (root mean square, hundreds of metres), median of 20 seeds with 1,000 crossings each, at gust variances 0.05, 0.2 and 1. ${onecause.levels.map((v, li) => `${v}: ${ARMS.map(([, n], k) => `${n} ${fx(rows[li][k], 3)}`).join(', ')}`).join('; ')}.`}
      x={{ lo: -0.5, hi: 2.5, ticks: [0, 1, 2], name: 'gust variance σ²_y', fmt: i => String(onecause.levels[i]) }} y={{ lo: 0, hi: top, ticks: [0, top / 2, top], name: 'RMSE (hundreds of m)', fmt: v => fx(v, 1) }}
      series={series} height={170} left={40} />
    <Key items={ARMS.map(([, n, c]) => ({ name: n, c, shape: 'square' }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- the bound */

export function BoundFigure() {
  const F = freeenergy, s = F.surprise;
  const bars = [['best Gaussian q', F.best_gauss.F], ['Laplace q', F.laplace.F], ['q of sd 0.05', F.narrow.find(r => r.s === 0.05).F], ['q of sd 0.01', F.narrow.find(r => r.s === 0.01).F]];
  const top = Math.ceil(Math.max(...bars.map(b => b[1])));
  return <Figure id="bound">
    <Canvas label={`The free energy of four choices of q for one crossing, as stacked bars: the surprise, ${fx(s, 3)} nats, is the same bottom part of every bar; the KL divergence from the posterior is the part on top. Best Gaussian q: ${fx(bars[0][1], 3)}; Laplace q: ${fx(bars[1][1], 3)}; q of sd 0.05: ${fx(bars[2][1], 3)}; q of sd 0.01: ${fx(bars[3][1], 3)} nats. A point q would have an infinitely tall bar.`} height={196} max={300}>
      {E => {
        const out = [], left = 108, right = E - 12, X = v => left + (right - left) * v / top;
        bars.forEach(([name, v], i) => {
          const y = 16 + 40 * i;
          out.push(<T key={`n${i}`} x={left - 4} y={y + 14} a="end" c={ink.neutral}>{name}</T>);
          out.push(<L key={`bs${i}`} plain c={ink.read} sw={14} p={[[left, y + 10], [X(s), y + 10]]} />);
          out.push(<L key={`bk${i}`} plain c={ink.err} sw={14} p={[[X(s), y + 10], [X(v), y + 10]]} />);
          out.push(<T key={`v${i}`} x={left} y={y + 34} a="start" c={ink.muted}>{fx(v, 3)} nats</T>);
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 176], [right, 176]]} />);
        [0, top].forEach((t, i) => out.push(<T key={`t${i}`} x={X(t)} y={190} c={ink.muted}>{String(t)}</T>));
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `surprise −ln p(y) = ${fx(s, 3)} nats`, c: ink.read, shape: 'square' }, { name: 'KL(q ‖ posterior)', c: ink.err, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- why the point rule shrinks the spread */

export function ShrinkFigure() {
  const cloud = (k, y, s2, shrink, c, label) => {
    const out = [];
    for (let i = 0; i < 25; i++) {
      const z = -1.96 + 3.92 * i / 24, v = z * Math.sqrt(s2) * shrink;
      out.push(<C key={`${k}${i}`} x={130 + 26 * v} y={y} r={2.6} c={c} fill={c} />);
    }
    out.push(<T key={`${k}l`} x={6} y={y + 4} a="start" c={c}>{label}</T>);
    return out;
  };
  return <Figure id="shrink">
    <Canvas label="Why the point rule loses the spread. Top row: true distances around the plan, spread s squared equal to 2. Middle row: the settled estimates of the same crossings with the call noise of variance 1 and a learned plan variance of 2: each is pulled towards the plan by the share two thirds, so their spread is smaller. Bottom row: the next learned variance is the spread of those estimates, smaller again; the estimates then shrink further, and so on towards zero." height={130} max={300}>
      {E => {
        const out = [];
        out.push(...cloud('a', 24, 2, 1, ink.read, 'true'));
        out.push(...cloud('b', 64, 2, 2 / 3, ink.neutral, 'settled'));
        out.push(...cloud('c', 104, 2, 0.4, ink.warn, 'later'));
        out.push(<L key="pl" plain c={ink.pred} sw={1.4} dash="3 3" p={[[130, 10], [130, 116]]} />);
        out.push(<T key="pll" x={136} y={126} a="start" c={ink.pred}>plan</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- active inference against proportional control */

export function ActionPathFigure() {
  const row = action.rows.find(r => r.var_chi === 10), t = row.path_ai.map((_, i) => 0.5 * i);
  return <Figure id="action-paths">
    <Plot label={`Offset from the planned line after the cross-current starts at time 1, prior variance 10: the active-inference helmsman and a proportional controller with the matched gain reach the same offset, ${fx(row.theory, 2)} hundred metres, but along different paths (largest gap ${fx(row.dt.max_gap, 2)}).`}
      x={{ lo: 0, hi: 30, ticks: [0, 10, 20, 30], name: 'time' }} y={{ lo: 0, hi: 6, ticks: [0, 2, 4, 6], name: 'offset x' }}
      series={[{ pts: t.map((s, i) => [s, row.path_ai[i]]), c: ink.neutral, sw: 2.4 }, { pts: t.map((s, i) => [s, row.path_p[i]]), c: ink.rival, dash: '5 3' }, { pts: [[0, row.theory], [30, row.theory]], c: ink.muted, sw: 1, dash: '2 3' }]}
      height={150} left={36} />
    <Key items={[{ name: 'active inference', c: ink.neutral, line: true }, { name: 'proportional, matched gain', c: ink.rival, line: true, dash: '5 3' }, { name: 'shared steady offset', c: ink.muted, line: true, dash: '2 3' }]} />
  </Figure>;
}

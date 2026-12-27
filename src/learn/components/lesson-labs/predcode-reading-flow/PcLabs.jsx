import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Figure, htmlSub, ink, Key, Plot } from './PcShared.jsx';
import { chainSettle, posterior, settle, yPred } from './PcModel.js';
import { learning, sequences } from '../../../data/predcode-results.js';

/* Labs of the lesson Predictive Coding & Free Energy Principle.  Labs A and B compute the exact formulas of
 * PcModel.js in the page; labs C and D read the saved final runs through predcode-results.js. */

const fx = (v, d = 2) => (v === null || v === undefined || Number.isNaN(v) ? '—' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−'));
const CHI_P = 4;

/* ---------------------------------------------------------------- Lab A: one cause */

export function OneCauseLab() {
  const [vChi, setVChi] = useState(1);
  const [vY, setVY] = useState(0.2);
  const [y, setY] = useState(1.78);
  const P = useMemo(() => posterior(y, CHI_P, vChi, vY), [y, vChi, vY]);
  const S = useMemo(() => settle(y, CHI_P, vChi, vY, 600, 0.01, 5), [y, vChi, vY]);
  const lo = 0.5, hi = 8;
  const idx = P.xs.map((x, i) => (x >= lo && x <= hi ? i : -1)).filter(i => i >= 0);
  const top = Math.max(...idx.map(i => Math.max(P.post[i], P.prior[i])));
  const likScale = Math.max(...idx.map(i => P.post[i])) / Math.max(1e-12, ...idx.map(i => P.lik[i]));
  const pts = arr => idx.filter((_, k) => k % 4 === 0).map(i => [P.xs[i], arr[i]]);
  const yMax = Math.ceil(top * 1.15 * 10) / 10;
  const last = S.rows[S.rows.length - 1];
  const eMax = Math.max(1, ...S.rows.map(r => Math.max(Math.abs(r[2]), Math.abs(r[3]))));
  const eTop = Math.max(2, Math.ceil(eMax));
  const lap = P.laplaceSd;
  return <FlowLab id="pc-onecause-lab" label="One crossing: change how wide the plan is, how gusty it is and what the lookout hears; see the exact answer and the network settling">
    <Figure id="lab-a">
      <Plot label={`Densities over the distance, 50 to 800 metres. Plan (prior) centred at 400 m with variance ${fx(vChi)}; likelihood of the reading ${fx(y)} horn units, scaled to the posterior's height; posterior with mean ${fx(P.mean)} and mode ${fx(P.mode)} hundred metres. The Laplace width around the mode is ${lap ? fx(lap) : 'not defined'}.`}
        x={{ lo, hi, ticks: [1, 2, 4, 6, 8], name: 'distance χ (hundreds of m)' }} y={{ lo: 0, hi: yMax, ticks: [0, yMax], name: 'density', fmt: t => fx(t, 1) }}
        series={[{ pts: pts(P.prior), c: ink.pred, dash: '5 3' }, { pts: pts(P.lik.map(v => v * likScale)), c: ink.read, dash: '2 3' }, { pts: pts(P.post), c: ink.neutral, sw: 2.6 },
          { pts: [[P.mean, 0.04 * yMax]], c: ink.rival, marks: true, marksOnly: true, shape: 'triangle', size: 4.5 },
          { pts: [[P.mode, 0.04 * yMax]], c: ink.neutral, marks: true, marksOnly: true, shape: 'cross', size: 4 },
          ...(lap ? [{ pts: [[Math.max(lo, P.mode - lap), 0.9 * yMax], [Math.min(hi, P.mode + lap), 0.9 * yMax]], c: ink.alt, sw: 3 }] : [])]}
        height={176} left={40} />
      <Key items={[{ name: 'plan (prior)', c: ink.pred, line: true, dash: '5 3' }, { name: 'reading (likelihood, scaled)', c: ink.read, line: true, dash: '2 3' }, { name: 'posterior', c: ink.neutral, line: true },
        { name: 'mean', c: ink.rival, shape: 'triangle' }, { name: 'mode', c: ink.neutral, shape: 'cross' }, { name: 'Laplace width (mode ± sd)', c: ink.alt, line: true }]} />
    </Figure>
    <FlowControls>
      <FlowSlider name={htmlSub('Plan variance σ²_χ')} value={vChi} min={0.1} max={3} step={0.1} onChange={setVChi} format={v => fx(v, 1)} />
      <FlowSlider name={htmlSub('Gust variance σ²_y')} value={vY} min={0.02} max={2} step={0.02} onChange={setVY} format={v => fx(v, 2)} />
      <FlowSlider name="Reading y (horn units)" value={y} min={0.2} max={4} step={0.02} onChange={setY} format={v => fx(v, 2)} />
    </FlowControls>
    <Figure id="lab-a-settle">
      <Plot label={`The network settling over 6 units of its own time: the estimate chi hat starts at the plan, 4, and ends at ${fx(S.final, 3)} hundred metres; the reading error and the prior error end at ${fx(last[2])} and ${fx(last[3])}.`}
        x={{ lo: 0, hi: 6, ticks: [0, 2, 4, 6], name: 'time (node time constants)' }} y={{ lo: -eTop, hi: Math.max(8, eTop), ticks: eTop > 8 ? [-eTop, 0, eTop] : [-eTop, 0, 4, 8].filter((v, i, a) => a.indexOf(v) === i), name: 'value', fmt: t => fx(t, 0) }}
        series={[{ pts: S.rows.map(r => [r[0], r[2]]), c: ink.err }, { pts: S.rows.map(r => [r[0], r[3]]), c: ink.pred, dash: '5 3' }, { pts: S.rows.map(r => [r[0], Math.min(r[1], Math.max(8, eTop))]), c: ink.neutral, sw: 2.4 }]}
        height={150} left={40} />
      <Key items={[{ name: 'reading error ε_y', c: ink.err, line: true }, { name: 'prior error ε_χ', c: ink.pred, line: true, dash: '5 3' }, { name: 'estimate χ̂ (hundreds of m)', c: ink.neutral, line: true }]} />
    </Figure>
    <FlowReadout>
      Exact answer: mean <strong>{fx(P.mean)}</strong>, mode <strong>{fx(P.mode)}</strong>, spread (sd) {fx(P.sd)} hundred metres. The network settles at <strong>{fx(S.final)}</strong>{Math.abs(S.final - P.mode) < 0.005 ? ', the mode' : ', not yet at the mode after 6 units'}{S.hit ? '; its step was cut by the bound on the way' : ''}. Reading the loudness rule backwards gives {y > yPred(12) ? fx(Math.sqrt(16 / y)) : 'more than 12'}; the plan alone says 4.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: messages in the hierarchy */

export function HierarchyLab() {
  const [vPlan, setVPlan] = useState(1);
  const [vY, setVY] = useState(0.5);
  const [t, setT] = useState(0.5);
  const ys = [6, 6.4];
  const run = useMemo(() => chainSettle(ys, vPlan, vY, 10, 0.01), [vPlan, vY]);
  const at = run.rows.reduce((best, r) => (Math.abs(r.t - t) < Math.abs(best.t - t) ? r : best), run.rows[0]);
  const eTop = Math.ceil(Math.max(...run.rows.map(r => Math.max(Math.abs(r.eY), Math.abs(r.eDist), Math.abs(r.ePlan)))));
  return <FlowLab id="pc-hierarchy-lab" label="An unexpected pair of readings arrives at time 0: watch the errors appear at the bottom and move up, and change how much each level is trusted">
    <Figure id="lab-b">
      <Plot label={`Errors at the three levels after both lookouts call 600 and 640 metres where 400 were expected. At time ${fx(t, 1)}: summed reading error ${fx(at.eY)}, distance error ${fx(at.eDist)}, plan error ${fx(at.ePlan)}.`}
        x={{ lo: 0, hi: 10, ticks: [0, 2, 4, 6, 8, 10], name: 'time (node time constants)' }} y={{ lo: 0, hi: eTop, ticks: [0, eTop], name: 'error' }}
        series={[{ pts: run.rows.map(r => [r.t, r.eY]), c: ink.err, sw: 2.4 }, { pts: run.rows.map(r => [r.t, r.eDist]), c: ink.err, dash: '5 3' }, { pts: run.rows.map(r => [r.t, r.ePlan]), c: ink.pred, dash: '2 3' },
          { pts: [[t, 0], [t, eTop]], c: ink.muted, sw: 1 }]}
        height={160} left={36} />
      <Key items={[{ name: 'readings (bottom)', c: ink.err, line: true }, { name: 'distance (middle)', c: ink.err, line: true, dash: '5 3' }, { name: 'plan (top)', c: ink.pred, line: true, dash: '2 3' }]} />
      <Plot label={`Estimates: distance ${fx(at.dist)} and plan ${fx(at.plan)} at time ${fx(t, 1)}; exact settled values ${fx(run.exact.dist)} and ${fx(run.exact.plan)}.`}
        x={{ lo: 0, hi: 10, ticks: [0, 5, 10], name: 'time' }} y={{ lo: 3.5, hi: 7, ticks: [4, 5, 6, 7], name: 'hundreds of m' }}
        series={[{ pts: run.rows.map(r => [r.t, r.dist]), c: ink.neutral, sw: 2.4 }, { pts: run.rows.map(r => [r.t, r.plan]), c: ink.pred }, { pts: [[t, 3.5], [t, 7]], c: ink.muted, sw: 1 }]}
        height={120} left={36} />
      <Key items={[{ name: 'distance estimate', c: ink.neutral, line: true }, { name: 'plan estimate', c: ink.pred, line: true }]} />
    </Figure>
    <FlowControls>
      <FlowSlider name="Time after the readings" value={t} min={0} max={10} step={0.1} onChange={setT} format={v => fx(v, 1)} />
      <FlowSlider name="Plan variance" value={vPlan} min={0.1} max={4} step={0.1} onChange={setVPlan} format={v => fx(v, 1)} />
      <FlowSlider name="Reading variance" value={vY} min={0.1} max={4} step={0.1} onChange={setVY} format={v => fx(v, 1)} />
    </FlowControls>
    <FlowReadout>
      At time {fx(t, 1)}: the distance estimate is <strong>{fx(at.dist)}</strong> and the plan estimate <strong>{fx(at.plan)}</strong> (exact settled values {fx(run.exact.dist)} and {fx(run.exact.plan)}). The largest error is now at the <strong>{Math.abs(at.eY) >= Math.max(Math.abs(at.eDist), Math.abs(at.ePlan)) ? 'readings' : Math.abs(at.eDist) >= Math.abs(at.ePlan) ? 'distance level' : 'plan level'}</strong>.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: learning the spread */

const S2 = [0.5, 1, 2, 3, 4, 8];

export function SpreadLab() {
  const [s2, setS2] = useState(2);
  const row = learning.spread.find(r => r.s2 === s2);
  const traj = row.traj_median_start1;
  const xs = traj.point.map((_, i) => 500 * (i + 1));
  const top = Math.max(2, Math.ceil(1.25 * Math.max(s2, ...['point', 'floor', 'laplace'].flatMap(a => traj[a]))));
  const map = Array.from({ length: 81 }, (_, i) => { const v = 0.1 * i; return [v, v * v * (s2 + 1) / (v + 1) ** 2]; });
  const med = a => { const v = row['20000'][a].map(r => r[1]).sort((p, q) => p - q); return (v[9] + v[10]) / 2; };
  const counted = [...row.counted].sort((p, q) => p - q);
  return <FlowLab id="pc-spread-lab" label="Learning the plan's spread one crossing at a time: choose the true spread and compare the three local rules">
    <Figure id="lab-c">
      <Plot label={`Learned plan variance against crossings, median of 20 seeds starting at 1, true variance ${s2}: the point rule ends at ${fx(med('point'), 3)}, the floor at ${fx(med('floor'), 3)}, the Laplace rule at ${fx(med('laplace'), 3)}.`}
        x={{ lo: 0, hi: 20000, ticks: [0, 10000, 20000], name: 'crossings', fmt: v => v.toLocaleString('en-GB') }} y={{ lo: 0, hi: top, ticks: (s2 >= 2 && s2 <= top - 2 ? [0, s2, top] : [0, top]), name: 'learned σ²_χ', fmt: v => fx(v, 1) }}
        series={[{ pts: [[0, s2], [20000, s2]], c: ink.muted, sw: 1, dash: '2 3' }, { pts: xs.map((x, i) => [x, traj.point[i]]), c: ink.warn, sw: 2.4 }, { pts: xs.map((x, i) => [x, traj.floor[i]]), c: ink.rival, dash: '5 3' }, { pts: xs.map((x, i) => [x, traj.laplace[i]]), c: ink.alt }]}
        height={160} left={36} />
      <Key items={[{ name: 'true variance', c: ink.muted, line: true, dash: '2 3' }, { name: 'the point rule', c: ink.warn, line: true }, { name: 'the floor', c: ink.rival, line: true, dash: '5 3' }, { name: 'the Laplace rule', c: ink.alt, line: true }]} />
      <Plot label={`Where the point rule rests: the spread of the settled estimates against the learned variance, true variance ${s2}, with the diagonal. Resting points are where the curve meets the diagonal.`}
        x={{ lo: 0, hi: 8, ticks: [0, 2, 4, 6, 8], name: 'learned σ²_χ now' }} y={{ lo: 0, hi: 8, ticks: [0, 4, 8], name: 'next' }}
        series={[{ pts: [[0, 0], [8, 8]], c: ink.muted, sw: 1, dash: '2 3' }, { pts: map.filter(([, v]) => v <= 8), c: ink.warn, sw: 2.2 }]} height={150} left={36} />
      <Key items={[{ name: 'spread of settled estimates', c: ink.warn, line: true }, { name: 'diagonal (no change)', c: ink.muted, line: true, dash: '2 3' }]} />
    </Figure>
    <FlowControls>
      <FlowChoice label="True plan variance" options={S2.map(v => [v, String(v)])} value={s2} onChange={setS2} />
    </FlowControls>
    <FlowReadout>
      After 20,000 crossings (median of 20 seeds, start 1): point rule <strong>{fx(med('point'), 3)}</strong>, floor <strong>{fx(med('floor'), 3)}</strong>, Laplace rule <strong>{fx(med('laplace'), 3)}</strong>; the counted rule from all stored calls gives <strong>{fx((counted[9] + counted[10]) / 2, 3)}</strong>. True value {s2}.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab D: telling adaptation from prediction */

const DESIGNS = [['dev_std', 'oddball: deviant − standard'], ['dev_ctr', 'deviant − control'], ['rep_change', 'alternation: repetition − change']];
const SHARES = [0.2, 0.4, 0.6], CROSS = [0, 0.3, 0.6, 0.9], LEAKS = [0.8, 0.9, 0.95, 0.99];

const tci = v => { const n = v.length, m = v.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)), h = 2.093024 * sd / Math.sqrt(n); return [m, m - h, m + h]; };

export function DesignLab() {
  const [design, setDesign] = useState('rep_change');
  const [share, setShare] = useState(0.4);
  const [cross, setCross] = useState(0.3);
  const [leak, setLeak] = useState(0.95);
  const A = sequences.models.adaptation, F = sequences.models.frequency_counter, Tr = sequences.models.transition_counter;
  const ai = A.settings.findIndex(([a, b, c]) => a === share && b === 3 && c === cross);
  const li = LEAKS.indexOf(leak);
  const vals = [tci(A.contrasts[design][ai]), tci(F.contrasts[design][li]), tci(Tr.contrasts[design][li])];
  const names = [['adaptation alone', ink.rival], ['frequency counter', ink.pred], ['transition counter', ink.alt]];
  const hi = Math.max(0.2, ...vals.map(v => Math.max(Math.abs(v[1]), Math.abs(v[2]))));
  const top = Math.ceil(hi * 10) / 10;
  return <FlowLab id="pc-design-lab" label="Three response models in three sequence designs: which design tells them apart?">
    <Figure id="lab-d">
      <Plot label={`${DESIGNS.find(d => d[0] === design)[1]}, mean over 20 seeds with 95 % t intervals: adaptation alone ${fx(vals[0][0], 3)}, frequency counter ${fx(vals[1][0], 3)}, transition counter ${fx(vals[2][0], 3)}.`}
        x={{ lo: -0.5, hi: 2.5, ticks: [0, 1, 2], name: '', fmt: i => ['adapt', 'freq', 'trans'][i] }} y={{ lo: -top, hi: top, ticks: [-top, 0, top], name: 'contrast', fmt: v => fx(v, 1) }}
        series={[{ pts: [[-0.5, 0], [2.5, 0]], c: ink.axis, sw: 1 }, ...vals.map((v, i) => ({ pts: [[i, 0], [i, v[0]]], c: names[i][1], sw: 14 })), ...vals.map((v, i) => ({ pts: [[i + 0.22, v[1]], [i + 0.22, v[2]]], c: ink.text, sw: 1.6 }))]}
        height={160} left={40} />
      <Key items={names.map(([n, c]) => ({ name: n, c, shape: 'square' }))} />
    </Figure>
    <FlowControls>
      <FlowChoice label="Contrast" options={DESIGNS} value={design} onChange={setDesign} />
      <FlowChoice label="Share a blast uses" options={SHARES.map(v => [v, String(v)])} value={share} onChange={setShare} />
      <FlowChoice label="Cross share" options={CROSS.map(v => [v, String(v)])} value={cross} onChange={setCross} />
      <FlowChoice label="Counters' leak" options={LEAKS.map(v => [v, String(v)])} value={leak} onChange={setLeak} />
    </FlowControls>
    <FlowReadout>
      Adaptation alone gives <strong>{fx(vals[0][0], 3)}</strong> ({fx(vals[0][1], 3)} to {fx(vals[0][2], 3)}), the frequency counter <strong>{fx(vals[1][0], 3)}</strong>, the transition counter <strong>{fx(vals[2][0], 3)}</strong>. Recovery time of the freshness: 3 blasts.
    </FlowReadout>
  </FlowLab>;
}

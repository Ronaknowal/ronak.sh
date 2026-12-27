import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, C, ink, L, R, T } from './NeurostatesShared.jsx';
import { f3, hue, totalNote, trueTotal } from './NeurostatesFigures.jsx';
import { results } from '../../../data/neurostates-results.js';

/* Labs of the lesson Internally Generated States & Neural Correlates of Behavior.
 * Every lab reads saved runs from the data module; none simulates anything itself.
 * Lab 1: one simulated recording (run 1, 320 cells, inner coupling .25), cell 0, grating A trials.
 * Lab 2: the three wirings of F2 (first final run drawn; counts over all 20 runs).
 * Lab 3: the stimulus coefficient of F3 under each adjustment, 20 runs.
 * Lab 4: example pairs of unrelated slow series (same seeds as F4), with the shift test's curve. */

const pct = v => `${(100 * v).toFixed(1)}%`;

/* ------------------------------------------------------------ lab 1: the trial stack */

const lab = results.F1.lab;
const SORTS = [['order', 'trial order'], ['pupil', 'pupil'], ['running', 'running'], ['face', 'face motion'], ['peers', 'other cells'], ['arousal', 'hidden arousal']];
const CELLS = [5, 20, 80, 320];
const SHOWN = 120;

function corr2(a, b) {
  const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < n; i += 1) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
  return saa && sbb ? sab * sab / (saa * sbb) : 0;
}

function stackData(sort, cells) {
  const idx = lab.grating.map((g, i) => (g === 0 ? i : -1)).filter(i => i >= 0).slice(0, SHOWN);
  const key = { pupil: lab.pupil, running: lab.running, face: lab.face, arousal: lab.arousal, peers: lab[`peers_${cells}`] }[sort];
  const order = sort === 'order' ? idx : [...idx].sort((a, b) => key[a] - key[b] || a - b);
  const counts = order.map(i => lab.counts[i]);
  const third = Math.floor(order.length / 3);
  const mean = v => v.reduce((s, x) => s + x, 0) / v.length;
  return {
    counts, low: mean(counts.slice(0, third)), high: mean(counts.slice(-third)),
    r2: sort === 'order' ? null : corr2(idx.map(i => key[i]), idx.map(i => lab.counts[i])),
  };
}

const f1row = (cells, q = 0.25) => results.F1.rows.find(r => r.cells === cells && r.q_inner === q && r.rel === 0.5 && r.trials === 600);
const sortArm = { pupil: 'pupil', running: 'running split', face: 'camera readings', peers: 'peer reading', arousal: 'linear on true states' };

function StackCanvas({ d, sort }) {
  const top = Math.max(...lab.counts);
  return <Canvas fit label={`Spike counts of one simulated cell to grating A, ${SHOWN} trials, one bar per trial, sorted by ${sort}. Bar length is the count.`} max={320} height={150}>
    {E => {
      const x0 = 30, x1 = E - 4, y0 = 8, y1 = 128, h = (y1 - y0) / d.counts.length;
      const X = v => x0 + (x1 - x0) * v / top;
      return <g>
        {d.counts.map((v, i) => <R key={i} x={x0} y={y0 + h * i} w={X(v) - x0} h={Math.max(0.6, h * 0.8)} r={0} c={hue.cell} fill={hue.cell} o={0.7} sw={0} />)}
        <L plain c={ink.axis} sw={1.2} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 5, 10].filter(v => v <= top).map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[X(v), y1], [X(v), y1 + 3]]} /><T x={X(v)} y={y1 + 14} c={ink.muted}>{v}</T></g>)}
        <T x={x0 - 4} y={y0 + 8} a="end" c={ink.muted}>low</T>
        <T x={x0 - 4} y={y1 - 2} a="end" c={ink.muted}>high</T>
      </g>;
    }}
  </Canvas>;
}

export function StackLab() {
  const [sort, setSort] = useState('order'), [cells, setCells] = useState(80);
  const d = useMemo(() => stackData(sort, cells), [sort, cells]);
  const name = SORTS.find(s => s[0] === sort)[1];
  const row = f1row(sort === 'peers' ? cells : 320);
  return <FlowLab id="nst-stack-lab" label="Trial stack: one cell's counts to the same grating, sorted by a reading">
    <StackCanvas d={d} sort={name} />
    <FlowControls>
      <FlowChoice label="Sort trials by" options={SORTS} value={sort} onChange={setSort} />
      {sort === 'peers' && <FlowChoice label="Cells recorded" options={CELLS.map(c => [c, String(c)])} value={cells} onChange={setCells} />}
    </FlowControls>
    <FlowReadout>
      {sort === 'order'
        ? <>In the order they were shown, the {SHOWN} counts to grating A look like dice: the lowest third of rows averages <strong>{d.low.toFixed(2)}</strong> spikes and the highest third <strong>{d.high.toFixed(2)}</strong>. Sort by a reading to see whether it lines them up.</>
        : <>Sorted by {name}{sort === 'peers' ? ` (predicted from ${cells} cells, held out)` : ''}: the third of trials lowest on it averages <strong>{d.low.toFixed(2)}</strong> spikes, the highest third <strong>{d.high.toFixed(2)}</strong>; on these {SHOWN} trials the reading's squared correlation with the count is <strong>{d.r2 < 0.0005 ? 'below .001' : f3(d.r2)}</strong>. Over 20 simulated worlds at {sort === 'peers' ? cells : 320} cells, the {sortArm[sort]} arm explained a median <strong>{f3(row.median[sortArm[sort]])}</strong> of single-trial variation, held out.{sort === 'arousal' ? ' Hidden arousal is the simulation’s own record: no experiment can sort by it.' : ''}</>}
    </FlowReadout>
    <p className="nst-caption-note">One row per showing of grating A, bar length = spikes in the 1 s window. The bottom of the stack holds the trials highest on the chosen reading.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 2: three wirings */

const F2 = results.F2;
const SLOW = [[-10, 'camera 10'], [-5, 'camera 5'], [-2, 'camera 2'], [0, 'equal'], [2, 'cell 2'], [5, 'cell 5'], [10, 'cell 10']];
const caseFor = (wiring, slow) => {
  if (wiring !== 'A') return F2.find(c => c.wiring === wiring && c.kind === 'main');
  const [tf, ty] = slow < 0 ? [-slow, 0] : [0, slow];
  return F2.find(c => c.wiring === 'A' && c.tau_f === tf && c.tau_y === ty && (c.kind === 'lag' || (tf === 0 && ty === 5)));
};

function WiringCanvas({ cs, view }) {
  const pts = view === 'observe' ? cs.example.scatter : cs.example.set_scatter, cg = cs.example.correlogram;
  return <Canvas fit label={`Wiring ${cs.wiring}: left, the cell against the face for 200 bins (${view === 'observe' ? 'observed' : 'face set at random by the experimenter'}); right, the correlation of face and cell at lags from minus 30 to plus 30 bins, with the peak marked.`} max={320} height={142}>
    {E => {
      const w = (E - 12) / 2, sx0 = 4, sy0 = 104;
      const SX = v => sx0 + w / 2 + (w / 2 - 4) * Math.max(-1, Math.min(1, v / 4)), SY = v => sy0 - 48 - 36 * Math.max(-1, Math.min(1, v / 4));
      const cx0 = w + 12, cx1 = E - 4, CX = i => cx0 + (cx1 - cx0) * i / (cg.length - 1), CY = v => 96 - 80 * v;
      const peak = cg.indexOf(Math.max(...cg));
      return <g>
        <L plain c={ink.axis} sw={1} p={[[sx0, sy0 - 48], [sx0 + w, sy0 - 48]]} />
        <L plain c={ink.axis} sw={1} p={[[sx0 + w / 2, 18], [sx0 + w / 2, sy0 - 10]]} />
        {pts.map(([x, y], i) => <C key={i} x={SX(x)} y={SY(y)} r={1.4} c={hue.cell} fill={hue.cell} sw={0.5} />)}
        <T x={sx0 + w / 2} y={sy0 + 14} c={ink.muted}>{view === 'observe' ? 'face' : 'face, set'}</T>
        <T x={sx0 + w / 2 + 4} y={12} a="start" c={ink.muted}>cell</T>
        <L plain c={ink.axis} sw={1} p={[[cx0, 96], [cx1, 96]]} />
        <L plain c={ink.axis} sw={1} p={[[CX(30), 12], [CX(30), 99]]} />
        <L plain c={ink.line} sw={1.5} p={cg.map((v, i) => [CX(i), CY(v)])} />
        <C x={CX(peak)} y={CY(cg[peak])} r={3} c={hue.arousal} fill={ink.ground} sw={2} />
        <T x={cx0} y={110} a="start" c={ink.muted}>−30</T>
        <T x={CX(30)} y={110} c={ink.muted}>0</T>
        <T x={cx1} y={110} a="end" c={ink.muted}>+30</T>
        <T x={(cx0 + cx1) / 2} y={124} c={ink.muted}>observed lag,</T>
        <T x={(cx0 + cx1) / 2} y={137} c={ink.muted}>bins of 100 ms</T>
      </g>;
    }}
  </Canvas>;
}

export function WiringLab() {
  const [wiring, setWiring] = useState('A'), [view, setView] = useState('observe'), [slow, setSlow] = useState(5);
  const cs = caseFor(wiring, slow);
  const lags = cs.lag, lo = Math.min(...lags), hi = Math.max(...lags);
  const slopes = cs.set_slope, sMin = Math.min(...slopes), sMax = Math.max(...slopes);
  const lagText = lo === hi ? `${lo}` : `${lo} to ${hi}`;
  const pathText = wiring === 'A' ? (slow > 0 ? `the cell's path is slower (${slow} bins)` : slow < 0 ? `the camera's path is slower (${-slow} bins)` : 'both paths equally fast') : 'the path through the arrow takes 5 bins';
  return <FlowLab id="nst-wiring-lab" label="Three wirings: one correlation, three causes">
    <WiringCanvas cs={cs} view={view} />
    <FlowControls>
      <FlowChoice label="Wiring" options={[['A', 'A: common cause'], ['B', 'B: face drives cell'], ['C', 'C: cell drives face']]} value={wiring} onChange={setWiring} />
      <FlowChoice label="Experiment" options={[['observe', 'observe'], ['set', 'set the face']]} value={view} onChange={setView} />
      {wiring === 'A' && <FlowChoice label="Slower path (bins)" options={SLOW} value={slow} onChange={setSlow} />}
    </FlowControls>
    <FlowReadout>
      Wiring {wiring}, {pathText}. Observed, face and cell correlate by <strong>{f3(cs.corr[0])}</strong> in the drawn run, and the observed correlogram peaks at <strong>{lags[0] > 0 ? '+' : ''}{String(lags[0]).replace('-', '−')} {Math.abs(lags[0]) === 1 ? 'bin' : 'bins'}</strong> ({lags[0] > 0 ? 'the cell follows the face' : lags[0] < 0 ? 'the face follows the cell' : 'neither leads'}); over 20 runs the peak lay at {lagText.replace(/-/g, '−')} bins. With the face set at random, the slope of the cell on the set face was <strong>{f3(sMin)} to {f3(sMax)}</strong> over the 20 runs{Math.max(Math.abs(sMin), Math.abs(sMax)) < 0.1 ? ': setting the face does not move the cell.' : ': the cell follows the face.'}
    </FlowReadout>
    <p className="nst-caption-note">Left: cell against face, 200 bins of the drawn run (values beyond ±4 at the edge). Right: correlation of face and cell when the cell is shifted by each lag; amber circle, the peak. The lag is a property of the filters built into this simulation.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 3: regress out */

const F3c = results.F3.cells;
const ADJ = [['plain difference', 'nothing'], ['pupil (before the grating)', 'pupil, before'], ['uninstructed reading', 'uninstructed movement'], ['lick', 'lick'], ['pupil + lick', 'pupil + lick']];
const CELL_NAMES = [['lick-only', 'lick-only'], ['grating', 'grating'], ['decision', 'decision'], ['uninstructed', 'grating + uninstructed']];

function CoefCanvas({ c, arm }) {
  const v = c.coef[arm].every, lo = -0.8, hi = 1.4;
  return <Canvas fit label={`The grating coefficient of the ${c.cell} cell over 20 runs when ${arm} is in the regression, with ticks for the true direct and total effects.`} max={320} height={100}>
    {E => {
      const x0 = 8, x1 = E - 8, X = u => x0 + (x1 - x0) * (Math.max(lo, Math.min(hi, u)) - lo) / (hi - lo), y = 40;
      const tick = (u, c2, label, up) => <g><L plain c={c2} sw={2} p={[[X(u), y - 18], [X(u), y + 18]]} /><T x={X(u)} y={up ? y - 22 : y + 30} c={c2}>{label}</T></g>;
      const wrong = Math.abs(c.coef[arm].median - trueTotal(c)) > 0.1 && Math.abs(c.coef[arm].median - c.truth.direct) > 0.1;
      return <g>
        <L plain c={ink.axis} sw={1.2} p={[[x0, y], [x1, y]]} />
        {[-0.5, 0, 0.5, 1].map(u => <g key={u}><L plain c={ink.axis} sw={1} p={[[X(u), y], [X(u), y + 3]]} /><T x={X(u)} y={y + 50} c={ink.muted}>{u === 0 ? '0' : String(u).replace('0.', '.').replace('-', '−')}</T></g>)}
        {tick(c.truth.direct, hue.reading, 'direct', true)}
        {Math.abs(trueTotal(c) - c.truth.direct) > 0.05 && tick(trueTotal(c), ink.muted, 'total', false)}
        {v.map((u, i) => <C key={i} x={X(u)} y={y + ((i % 5) - 2) * 3} r={2} c={wrong ? hue.wrong : hue.cell} fill={wrong ? hue.wrong : hue.cell} sw={0.5} />)}
      </g>;
    }}
  </Canvas>;
}

export function RegressLab() {
  const [cell, setCell] = useState('grating'), [arm, setArm] = useState('plain difference');
  const c = F3c.find(x => x.cell === cell), k = c.coef[arm], s = c.shares;
  return <FlowLab id="nst-regress-lab" label="Regress out: what happens to the grating's effect">
    <CoefCanvas c={c} arm={arm} />
    <FlowControls>
      <FlowChoice label="Cell" options={CELL_NAMES} value={cell} onChange={setCell} />
      <FlowChoice label="Regressed out" options={ADJ} value={arm} onChange={setArm} />
    </FlowControls>
    <FlowReadout>
      {arm === 'plain difference' ? 'With nothing regressed out (the plain difference of trial means)' : `With the ${ADJ.find(a => a[0] === arm)[1]} reading in the regression`}, the {cell} cell's grating coefficient has median <strong>{f3(k.median)}</strong> over 20 runs (their mean {f3(k.interval.mean)}, 95% t interval of that mean {f3(k.interval.mean - k.interval.half)} to {f3(k.interval.mean + k.interval.half)}). The grating's true direct effect is <strong>{f3(c.truth.direct)}</strong> and its total effect (all paths) <strong>{f3(trueTotal(c))}</strong>{totalNote(c)}. Shares with grating and lick as regressors: total {f3(s.full)}, unique to the grating {f3(s.unique_grating_refit)}, unique to the lick {f3(s.unique_lick_refit)}, shared {f3(s.shared_refit)}.
    </FlowReadout>
    <p className="nst-caption-note">Dots: the 20 runs (2,000 trials each), red when the median is more than .1 from both the direct and the total effect. Ticks: the true effects, from the rules that made the data.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 4: two slow signals */

const TAUS = [0, 2, 5, 20, 100];
const F4 = results.F4;
const rowOf = tau => F4.find(r => r.cfg.kind === 'ar' && r.cfg.tau === tau);

function DriftCanvas({ ex }) {
  return <Canvas fit label="Top: two unrelated simulated series of 1,000 bins. Bottom: the size of their correlation when one is slid by each offset from minus 250 to plus 250 bins; the amber mark is the unshifted value." max={320} height={126}>
    {E => {
      const x0 = 46, x1 = E - 4;
      const line = (vals, y0, h, c) => {
        const lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
        return <L plain c={c} sw={1.3} p={vals.map((v, i) => [x0 + (x1 - x0) * i / (vals.length - 1), y0 + h - h * (v - lo) / sp])} />;
      };
      const cv = ex.curve, top = Math.max(...cv), mid = (cv.length - 1) / 2;
      return <g>
        <T x={2} y={14} a="start" c={hue.cell}>cell</T>{line(ex.x, 4, 18, hue.cell)}
        <T x={2} y={40} a="start" c={hue.reading}>pupil</T>{line(ex.y, 30, 18, hue.reading)}
        <T x={2} y={86} a="start" c={ink.muted}>|r|</T>
        <L plain c={ink.axis} sw={1} p={[[x0, 108], [x1, 108]]} />
        <L plain c={ink.line} sw={1.3} p={cv.map((v, i) => [x0 + (x1 - x0) * i / (cv.length - 1), 108 - 46 * v / top])} />
        <L plain c={hue.arousal} sw={2.2} p={[[(x0 + x1) / 2, 108], [(x0 + x1) / 2, 108 - 46 * cv[mid] / top]]} />
        <T x={x0} y={120} a="start" c={ink.muted}>−250</T>
        <T x={x1} y={120} a="end" c={ink.muted}>+250</T>
      </g>;
    }}
  </Canvas>;
}

export function DriftLab() {
  const [tau, setTau] = useState(20), [k, setK] = useState(0);
  const ex = results.figures.examples[`tau${tau}`][k], row = rowOf(tau);
  return <FlowLab id="nst-drift-lab" label="Two unrelated slow signals: the ordinary test and the shift test">
    <DriftCanvas ex={ex} />
    <FlowControls>
      <FlowChoice label="Time constant (bins)" options={TAUS.map(t => [t, String(t)])} value={tau} onChange={v => { setTau(v); setK(0); }} />
      <FlowChoice label="Pair" options={[0, 1, 2, 3, 4].map(i => [i, String(i + 1)])} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>
      Pair {k + 1} at a time constant of {tau} bins: correlation <strong>{f3(ex.r)}</strong>; the ordinary test gives <strong>p {ex.naive_p < 0.001 ? '< .001' : `= ${f3(ex.naive_p)}`}</strong>, the shift test <strong>p = {f3(ex.shift_p)}</strong>. The two series were made independently, so any “significant” call is false. Over 1,000 such pairs the ordinary test called <strong>{pct(row.rates.naive)}</strong> significant and the shift test <strong>{pct(row.rates.shift)}</strong>{row.hand_rule ? <>; the slow-drift hand rule predicts <strong>{pct(row.hand_rule)}</strong> for the ordinary test</> : null}.
    </FlowReadout>
    <p className="nst-caption-note">Bottom: |r| at every offset of the shift test (every fifth offset drawn); its p is the share of offsets whose |r| reaches the unshifted value.</p>
  </FlowLab>;
}


import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, ink, L, R, T } from './ExpdesignShared.jsx';
import { arm, p3 } from './ExpdesignFigures.jsx';
import { results } from '../../../data/expdesign-results.js';

/* Labs of the lesson Neuroscience Experimental Design, Pseudoreplication and Statistical Power.
 *
 * Lab 1 draws ONE simulated study (made in the browser, seeded by the controls) in which the
 *   coating does nothing, and puts the cell-level and the animal-means interval side by side.
 *   The false-positive rate it prints is the hand rule; where the final runs (F1) have the
 *   same setting, their simulated rate is printed beside it.
 * Lab 2 reads exact power from the data module (world.py's noncentral-t formulas); it
 *   computes nothing itself.
 * Lab 3 reads the counting trap's exact share and mean from the data module, and draws the
 *   lognormal curve of amplitudes. */

/* ------------------------------------------------------------ helpers */

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const normal = r => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
const erf = x => { // Abramowitz and Stegun 7.1.26, error below 1.5e-7
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
};
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
export const handRule = (icc, nC) => 2 * (1 - Phi(1.959964 / Math.sqrt(1 + (nC - 1) * icc)));
const tq = df => results.tq[String(df)] ?? 1.959964;
const one = v => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1).replace('-', '−'));
const signedOne = v => (v >= 0.05 ? '+' : '') + one(v);
const pct = v => `${(100 * v).toFixed(v < 0.1 ? 1 : 0)}%`;

/* ------------------------------------------------------------ lab 1 */

export const L1 = { icc: [0, 0.05, 0.2, 0.35, 0.5, 0.8], cells: [1, 2, 5, 10, 20, 50, 100, 200, 500], rats: [3, 6, 12] };
const TOTAL = 2000;          // animal + cell variance, microvolts squared: ICC .2 gives 20 and 40 microvolts
const SHOWN = 40;            // at most this many cells of a rat are drawn

export function study(icc, nC, nA) {
  const r = rng(1000003 * (1 + L1.icc.indexOf(icc)) + 7919 * nC + 31 * nA);
  const sa = Math.sqrt(TOTAL * icc), sc = Math.sqrt(TOTAL * (1 - icc));
  const rats = [];
  for (let g = 0; g < 2; g += 1) for (let j = 0; j < nA; j += 1) {
    const level = 100 + sa * normal(r), cells = Array.from({ length: nC }, () => level + sc * normal(r));
    rats.push({ g, cells, mean: cells.reduce((a, b) => a + b, 0) / nC });
  }
  const armMean = g => { const m = rats.filter(x => x.g === g).map(x => x.mean); return m.reduce((a, b) => a + b, 0) / m.length; };
  const diff = armMean(1) - armMean(0);
  // Cell-level: pooled variance of cells within arms over 2 nA nC - 2.
  let ssC = 0;
  for (let g = 0; g < 2; g += 1) { const all = rats.filter(x => x.g === g).flatMap(x => x.cells), m = armMean(g); ssC += all.reduce((a, v) => a + (v - m) ** 2, 0); }
  const dfC = 2 * nA * nC - 2, seC = Math.sqrt(ssC / dfC * 2 / (nA * nC));
  let ssA = 0;
  for (let g = 0; g < 2; g += 1) { const m = armMean(g); ssA += rats.filter(x => x.g === g).reduce((a, x) => a + (x.mean - m) ** 2, 0); }
  const dfA = 2 * nA - 2, seA = Math.sqrt(ssA / dfA * 2 / nA);
  return { rats, diff, cell: [diff - tq(dfC) * seC, diff + tq(dfC) * seC], animal: [diff - tq(dfA) * seA, diff + tq(dfA) * seA] };
}

function StudyCanvas({ s, nA, nC }) {
  const lo = -40, hi = 240;
  return <Canvas fit label={`One simulated study with ${nA} rats per arm and ${nC} cells per rat, the coating doing nothing. Dots are cells, bars are rat averages; below, the two 95% intervals for coated minus bare.`} max={320} height={204}>
    {E => {
      const x0 = 34, x1 = E - 4, y0 = 116, y1 = 8, n = s.rats.length, w = (x1 - x0) / n;
      const Y = v => y0 - (y0 - y1) * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo);
      const reach = Math.max(20, 20 * Math.ceil(Math.max(...[...s.cell, ...s.animal].map(Math.abs)) / 20)), iv = [-reach, reach], ix0 = 34, ix1 = E - 14;
      const X = v => ix0 + (ix1 - ix0) * (Math.max(iv[0], Math.min(iv[1], v)) - iv[0]) / (iv[1] - iv[0]);
      const rowY = [148, 172];
      return <g>
        <L plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />
        {[0, 100, 200].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0 - 3, Y(v)], [x0, Y(v)]]} /><T x={x0 - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
        {s.rats.map((rat, i) => {
          const c = rat.g === 1 ? arm.coated : arm.bare, cx = x0 + w * (i + 0.5);
          const shown = rat.cells.slice(0, SHOWN), jr = rng(97 + i);
          return <g key={i}>
            {shown.map((v, k) => <C key={k} x={cx + (jr() - 0.5) * Math.min(w * 0.6, 14)} y={Y(v)} r={1.5} c={c} fill={c} sw={0.6} />)}
            <L plain c={ink.text} sw={2.4} p={[[cx - Math.min(w * 0.42, 9), Y(rat.mean)], [cx + Math.min(w * 0.42, 9), Y(rat.mean)]]} />
          </g>;
        })}
        <T x={x0 + 2} y={y0 + 12} a="start" c={arm.bare}>bare</T>
        <T x={x1 - 2} y={y0 + 12} a="end" c={arm.coated}>coated</T>
        <L plain c={ink.axis} sw={1} dash="3 3" p={[[X(0), 136], [X(0), 180]]} />
        <T x={2} y={rowY[0] + 3.5} a="start" c={ink.warn}>cells</T>
        <T x={2} y={rowY[1] + 3.5} a="start" c={ink.text}>rats</T>
        {[iv[0], 0, iv[1]].map(v => <T key={v} x={X(v)} y={196} c={ink.muted}>{v > 0 ? `+${v}` : String(v).replace('-', '−')}</T>)}
        {[['cells', s.cell], ['animals', s.animal]].map(([name, [a, b]], k) => <g key={name}>
          <L plain c={k === 0 ? ink.warn : ink.text} sw={3} p={[[X(a), rowY[k]], [X(b), rowY[k]]]} />
          <C x={X(s.diff)} y={rowY[k]} r={3} c={k === 0 ? ink.warn : ink.text} fill={ink.ground} sw={2} />
        </g>)}
      </g>;
    }}
  </Canvas>;
}

export function NestedLab() {
  const [icc, setIcc] = useState(0.2), [nC, setNC] = useState(50), [nA, setNA] = useState(3);
  const s = useMemo(() => study(icc, nC, nA), [icc, nC, nA]);
  const deff = 1 + (nC - 1) * icc, rule = handRule(icc, nC);
  const f1 = results.F1.find(r => r.n_a === nA && r.n_c === nC && Math.abs(r.icc - icc) < 1e-9);
  const holds = (v) => v[0] <= 0 && v[1] >= 0;
  return <FlowLab id="xdes-nested-lab" label="Nested sample explorer: one simulated study, two intervals">
    <StudyCanvas s={s} nA={nA} nC={nC} />
    <FlowControls>
      <FlowChoice label="ICC" options={L1.icc.map(v => [v, String(v).replace('0.', '.')])} value={icc} onChange={setIcc} />
      <FlowChoice label="Cells per rat" options={L1.cells.map(v => [v, String(v)])} value={nC} onChange={setNC} />
      <FlowChoice label="Rats per arm" options={L1.rats.map(v => [v, String(v)])} value={nA} onChange={setNA} />
    </FlowControls>
    <FlowReadout>
      In this one study the coating does nothing and the arms differ by <strong>{signedOne(s.diff)} µV</strong>. Cells as units: 95% interval <strong>{one(s.cell[0])} to {one(s.cell[1])} µV</strong>{holds(s.cell) ? ', which holds zero' : ', which misses zero'}. Rats as units: <strong>{one(s.animal[0])} to {one(s.animal[1])} µV</strong>{holds(s.animal) ? ', which holds zero' : ', which misses zero'}. Design effect {deff.toFixed(2)}; the hand rule says the cell-level test calls a coating that does nothing significant in <strong>{pct(rule)}</strong> of such studies{f1 ? <>, and the final runs found <strong>{pct(f1.cells_t)}</strong> (1,000 studies)</> : null}.
    </FlowReadout>
    <p className="xdes-caption-note">Up: amplitude in µV (values beyond −40 or 240 are drawn at the edge). Interval lines, in µV: “cells” treats every cell as independent, “rats” uses one average per rat; the dashed line is zero, and the interval axis widens to hold both intervals.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 2 */

export const L2 = { cells: [5, 10, 20, 50, 100, 200], shank: [0, 5, 10, 20] };

function powerOf(row, design, shank) { return design === 'between' ? row.between : row.within[String(shank)]; }

function PlanCanvas({ design, nC, shank, animals }) {
  const rows = results.plan.filter(r => r.nC === nC), cap = results.plan.filter(r => r.nC === 0);
  return <Canvas fit label="Power against the number of animals in all, for the chosen design and cells per animal; dashed: the same design with unlimited cells; the dotted line marks 80%." max={320} height={152}>
    {E => {
      const x0 = 30, x1 = E - 6, y0 = 128, y1 = 8;
      const X = a => x0 + (x1 - x0) * (a - 4) / 36, Y = p => y0 - (y0 - y1) * p;
      const cur = rows.find(r => r.animals === animals);
      const pCapNow = design === 'between' || shank > 0;
      return <g>
        <L plain c={ink.axis} sw={1.2} p={[[x0, y1], [x0, y0], [x1, y0]]} />
        {[0, 0.5, 1].map(p => <g key={p}><L plain c={ink.axis} sw={1} p={[[x0 - 3, Y(p)], [x0, Y(p)]]} /><T x={x0 - 5} y={Y(p) + 3.5} a="end" c={ink.muted}>{p === 0.5 ? '.5' : String(p)}</T></g>)}
        {[4, 20, 40].map(a => <g key={a}><L plain c={ink.axis} sw={1} p={[[X(a), y0], [X(a), y0 + 3]]} /><T x={X(a)} y={y0 + 14} c={ink.muted}>{a}</T></g>)}
        <L plain c={ink.muted} sw={1} dash="1 3" p={[[x0, Y(0.8)], [x1, Y(0.8)]]} />
        {pCapNow && <L plain c={ink.neutral} sw={1.4} dash="5 3" p={cap.map(r => [X(r.animals), Y(powerOf(r, design, shank))])} />}
        <L plain c={design === 'between' ? ink.neutral : ink.text} sw={design === 'between' ? 2.4 : 3} p={rows.map(r => [X(r.animals), Y(powerOf(r, design, shank))])} />
        {cur && <C x={X(animals)} y={Y(powerOf(cur, design, shank))} r={4} c={ink.text} fill={ink.ground} sw={2} />}
      </g>;
    }}
  </Canvas>;
}

export function PlannerLab() {
  const [animals, setAnimals] = useState(6), [nC, setNC] = useState(20), [design, setDesign] = useState('between'), [shank, setShank] = useState(0);
  const row = results.plan.find(r => r.animals === animals && r.nC === nC);
  const capRow = results.plan.find(r => r.animals === animals && r.nC === 0);
  const p = powerOf(row, design, shank), cap = powerOf(capRow, design, shank);
  const enough = results.plan.filter(r => r.nC === nC && powerOf(r, design, shank) >= 0.8).map(r => r.animals);
  const need = enough.length ? Math.min(...enough) : null;
  return <FlowLab id="xdes-planner-lab" label="Animal planner: power of the right test for a 15 µV coating">
    <PlanCanvas design={design} nC={nC} shank={shank} animals={animals} />
    <FlowControls>
      <FlowSlider name="Animals in all" value={animals} min={4} max={40} step={2} onChange={setAnimals} format={v => String(v)} />
      <FlowChoice label="Cells per animal (per shank)" options={L2.cells.map(v => [v, String(v)])} value={nC} onChange={setNC} />
      <FlowChoice label="Design" options={[['between', 'split arms'], ['within', 'both arms per animal']]} value={design} onChange={setDesign} />
      {design === 'within' && <FlowChoice label="Shank wobble (µV)" options={L2.shank.map(v => [v, String(v)])} value={shank} onChange={setShank} />}
    </FlowControls>
    <FlowReadout>
      {design === 'between' ? <>{animals / 2} animals per arm</> : <>{animals} animals, each with a coated and a bare shank</>}, {nC} cells per {design === 'between' ? 'animal' : 'shank'}: power <strong>{p3(p)}</strong>; with unlimited cells it could reach only <strong>{p3(cap)}</strong>. {need ? <>80% needs <strong>{need} animals</strong> in all at this cell count.</> : <>80% is not reached with 40 animals at this cell count.</>}
    </FlowReadout>
    <p className="xdes-caption-note">Across: animals in all (half per arm when the arms are split). Up: power, exact. Solid: the chosen cells per animal; dashed: unlimited cells, the ceiling; dotted: 80%. The world is fixed: animal SD 20 µV, cell SD 40 µV, coating effect 15 µV.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 3 */

const LOGM = Math.log(60), LOGSD = 0.6;
const pdf = a => Math.exp(-((Math.log(a) - LOGM) ** 2) / (2 * LOGSD * LOGSD)) / (a * LOGSD * Math.sqrt(2 * Math.PI));

function TrapCanvas({ floor }) {
  const now = results.trap.find(r => Math.abs(r.floor - floor) < 1e-9), ref = results.trap.find(r => r.floor === 12);
  return <Canvas fit label={`Amplitudes of all cells near the probe (a lognormal curve, median 60 µV). Cells above six times the floor, ${(6 * floor).toFixed(0)} µV, are detected (shaded); the marks show the mean amplitude of detected cells now and at a floor of 12 µV.`} max={320} height={152}>
    {E => {
      const x0 = 10, x1 = E - 14, y0 = 104, y1 = 26, amax = 300;
      const X = a => x0 + (x1 - x0) * a / amax, top = pdf(Math.exp(LOGM - LOGSD * LOGSD));
      const Y = d => y0 - (y0 - y1) * d / top;
      const pts = Array.from({ length: 121 }, (_, i) => 1 + i * (amax - 1) / 120);
      const cut = 6 * floor, shade = [[cut, 0], ...pts.filter(a => a >= cut).map(a => [a, pdf(a)]), [amax, 0]];
      return <g>
        <L plain close c="none" fill={ink.neutral} o={0.16} p={[[X(cut), Y(0)], ...shade.slice(1).map(([a, d]) => [X(a), Y(d)])]} />
        <L plain c={ink.neutral} sw={2} p={pts.map(a => [X(a), Y(pdf(a))])} />
        <L plain c={ink.axis} sw={1.2} p={[[x0, y0], [x1, y0]]} />
        {[0, 100, 200, 300].map(a => <g key={a}><L plain c={ink.axis} sw={1} p={[[X(a), y0], [X(a), y0 + 3]]} /><T x={X(a)} y={y0 + 14} c={ink.muted}>{a}</T></g>)}
        <L plain c={ink.text} sw={1.6} p={[[X(cut), y1 - 6], [X(cut), y0]]} />
        <T x={X(cut)} y={y1 - 10} c={ink.text}>threshold</T>
        <L plain c={ink.text} sw={3.2} p={[[X(now.mean), y0 + 17], [X(now.mean), y0 + 30]]} />
        <L plain c={ink.neutral} sw={2.6} dash="3 2" p={[[X(ref.mean), y0 + 17], [X(ref.mean), y0 + 30]]} />
        <T x={x1} y={y0 + 42} a="end" c={ink.muted}>mean of detected cells</T>
      </g>;
    }}
  </Canvas>;
}

export function TrapLab() {
  const [floor, setFloor] = useState(9);
  const now = results.trap.find(r => Math.abs(r.floor - floor) < 1e-9), ref = results.trap.find(r => r.floor === 12);
  return <FlowLab id="xdes-trap-lab" label="The counting trap: what a lower floor does to the detected cells">
    <TrapCanvas floor={floor} />
    <FlowControls>
      <FlowSlider name="Floor (µV)" value={floor} min={6} max={15} step={0.5} onChange={setFloor} format={v => v.toFixed(1)} />
    </FlowControls>
    <FlowReadout>
      Threshold <strong>{(6 * floor).toFixed(0)} µV</strong>: <strong>{p3(now.share)}</strong> of the cells are detected, mean amplitude <strong>{now.mean.toFixed(1)} µV</strong> (at a floor of 12 µV: {p3(ref.share)} and {ref.mean.toFixed(1)} µV). Every cell is the same in both.
    </FlowReadout>
    <p className="xdes-caption-note">Across: spike amplitude in µV. No cell changes when the floor moves; only which cells pass six times the floor. Solid tick: mean of detected cells now; dashed tick: at a floor of 12 µV.</p>
  </FlowLab>;
}

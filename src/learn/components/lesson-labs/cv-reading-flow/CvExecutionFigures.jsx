import React, { useState } from 'react';
import { FlowLab, FlowControls, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Key, Source, ResetButton, tw, tint, wrapped } from './CvPrimitives.jsx';
import { packCells } from './CvFoundationFigures.jsx';

/* ---------- the job ledger as nested grids (D41, L14a) ---------- */
function JobTree({ O, M, I }) {
  const outer = O * (M * I + 1), final = M * I + 1, total = outer + final + O;
  return <Draw label={`Job ledger: ${O} outer blocks, each an ${M} by ${I} grid of candidate fits plus one refit (${outer}); a final ${M} by ${I} grid plus one refit (${final}); ${O} baseline fits; ${total} in all`} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, c = Math.max(5, Math.min(fs * 0.9, (w / Math.min(O, 4) - fs * 2) / (I + 2))), out = [];
    const block = (x, y, title, colour) => {
      out.push(<T key={`t${x}-${y}`} x={x} y={y + fs} size={fs} fill={C.muted}>{title}</T>);
      for (let m = 0; m < M; m++) for (let i = 0; i < I; i++) out.push(<rect key={`${x}-${y}-${m}-${i}`} x={x + i * (c + 1)} y={y + fs * 1.5 + m * (c + 1)} width={c} height={c} fill={tint(colour, 0.6)} />);
      out.push(<rect key={`r${x}-${y}`} x={x + I * (c + 1) + c * 0.6} y={y + fs * 1.5} width={c * 1.4} height={c * 1.4} fill={C.amber} />);
      return fs * 1.5 + M * (c + 1);
    };
    let y = 0;
    const head = wrapped(0, 0, `outer: O × (M·I + 1) = ${O} × ${M * I + 1} = ${outer}`, w, fs, C.text);
    out.push(<g key="h1">{head.el}</g>); y += head.height + fs * 0.4;
    const bw = I * (c + 1) + c * 2.4 + fs * 1.2, perLine = Math.max(1, Math.floor((w + fs) / bw));
    let rowH = 0;
    for (let o = 0; o < O; o++) {
      const x = (o % perLine) * bw;
      if (o && o % perLine === 0) { y += rowH + fs * 0.6; }
      rowH = block(x, y, `fold ${o + 1}`, C.T);
    }
    y += rowH + fs * 1.4;
    const fh = wrapped(0, 0, `final selection and refit: M·I + 1 = ${final}`, w, fs, C.text);
    out.push(<g key="h2" transform={`translate(0,${y})`}>{fh.el}</g>); y += fh.height + fs * 0.4;
    y += block(0, y, 'all development rows', C.peach) + fs * 1.4;
    const bh = wrapped(0, 0, `majority baselines: O = ${O}`, w, fs, C.text);
    out.push(<g key="h3" transform={`translate(0,${y})`}>{bh.el}</g>); y += bh.height + fs * 0.3;
    for (let o = 0; o < O; o++) out.push(<rect key={`b${o}`} x={o * (c * 1.4 + 3)} y={y} width={c * 1.4} height={c * 1.4} fill={C.neutral} />);
    y += c * 1.4 + fs * 1.2;
    out.push(<T key="tot" x={0} y={y + fs * 0.4} size={fs} fill={C.amber}>{`total ${outer} + ${final} + ${O} = ${total}`}</T>);
    L.height = y + fs;
    return out;
  }}</Draw>;
}
function D41() {
  const fields = [['selected index', 'which row the rule chose'], ['named metric cells', 'for example the mean and per-split test accuracy'], ['callable refit', 'no best-score attribute'], ['fitted state', 'the refit on all development rows'], ['protected score', 'computed separately, after the rule is fixed']];
  return <Figure id="D41" name="Fit ledger of the nested Penguins experiment and the anatomy of one reproducible result row">
    <JobTree O={3} M={6} I={3} />
    <Key items={[[C.T, 'candidate fit in an inner fold (inner training size)'], [C.amber, 'refit of the chosen configuration'], [C.peach, 'final search fits on all development rows'], [C.neutral, 'baseline fit']]} />
    <h4>One result row, field by field</h4>
    <Draw label="A result row: selected index, named metric cells, callable refit without a best-score attribute, fitted state, and a separate link to the protected score" layout={() => ({ height: 0 })}>{(L, tools) => {
      const { fs, w } = tools, rowH = fs * 1.9, out = [];
      let y = 0;
      fields.forEach(([a, b], i) => {
        const note = wrapped(0, 0, b, w - fs * 1.2, fs);
        out.push(<Cell key={i} x={0} y={y} w={Math.min(w, tw(a, fs) + 18)} h={rowH} size={fs} text={a} stroke={i === 4 ? C.A : C.cyan} />);
        out.push(<g key={`n${i}`} transform={`translate(${fs * 1.2},${y + rowH})`}>{note.el}</g>);
        y += rowH + note.height + fs * 0.5;
      });
      L.height = y;
      return out;
    }}</Draw>
    <Source>Exact calculation: O = 3, M = 6, I = 3 gives 57 + 19 + 3 = 79; O = 5, M = 8, I = 4 gives 165 + 33 + 5 = 203. Each inner fit trains on about two thirds of its outer training rows, each outer refit on 229 or 230 rows, the final refit on 344; the metric is accuracy and a failed fit raises. search_results_and_refit.py and ordinary_halving_audit.py print real result rows.</Source>
  </Figure>;
}
function L14a() {
  const [M, setM] = useState(6), [I, setI] = useState(3), [O, setO] = useState(3);
  const outer = O * (M * I + 1), final = M * I + 1;
  return <FlowLab id="cv-lab-fits" label="Change the candidate, inner-fold and outer-fold counts">
    <JobTree O={O} M={M} I={I} />
    <FlowControls>
      <FlowSlider name="Candidates M" value={M} min={1} max={12} step={1} onChange={setM} format={String} />
      <FlowSlider name="Inner folds I" value={I} min={2} max={10} step={1} onChange={setI} format={String} />
      <FlowSlider name="Outer folds O" value={O} min={2} max={10} step={1} onChange={setO} format={String} />
      <ResetButton onClick={() => { setM(6); setI(3); setO(3); }} />
    </FlowControls>
    <FlowReadout>Outer fits <strong>{outer}</strong> + final <strong>{final}</strong> + baselines <strong>{O}</strong> = <strong>{outer + final + O}</strong> fits.</FlowReadout>
  </FlowLab>;
}

/* ---------- L14b: memory-bounded waves ---------- */
function Waves({ workers }) {
  const running = Math.min(workers, 3), waves = Math.ceil(6 / running);
  return <Draw label={`Six equal jobs, each needing 2 memory units, with capacity 7 and 1 unit for the coordinator: ${running} run at once in ${waves} waves`} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, out = [], unit = Math.min(fs * 2.2, (w - 4) / 7 - 2), jobW = Math.min(fs * 4.2, (w - tw('wave 6', fs) - 16) / 3 - 6);
    out.push(<T key="mt" x={0} y={fs} size={fs} fill={C.muted}>memory: 7 units</T>);
    for (let u = 0; u < 7; u++) { const role = u === 0 ? 'coord.' : u <= running * 2 ? `job` : 'free'; out.push(<Cell key={`u${u}`} x={u * (unit + 2)} y={fs * 1.4} w={unit} h={unit} size={fs} text={u === 0 ? 'C' : ''} fill={u === 0 ? tint(C.neutral, 0.6) : u <= running * 2 ? tint(C.T, 0.6) : 'none'} />); }
    let y = fs * 1.4 + unit + fs * 1.6;
    out.push(<T key="wt" x={0} y={y} size={fs} fill={C.muted}>{`${workers} worker${workers > 1 ? 's' : ''} requested; ${running} job${running > 1 ? 's' : ''} fit at once`}</T>);
    y += fs * 0.8;
    for (let k = 0; k < waves; k++) {
      out.push(<T key={`w${k}`} x={0} y={y + fs * 1.3} size={fs} fill={C.muted}>{`wave ${k + 1}`}</T>);
      for (let j = 0; j < running; j++) { const id = k * running + j; if (id < 6) out.push(<Cell key={`j${id}`} x={tw('wave 6', fs) + 12 + j * (jobW + 6)} y={y} w={jobW} h={fs * 1.9} size={fs} text={`job ${id + 1}`} fill={tint(C.T, 0.35)} />); }
      y += fs * 1.9 + 6;
    }
    L.height = y + 4;
    return out;
  }}</Draw>;
}
function L14b() {
  const [workers, setWorkers] = useState(3), running = Math.min(workers, 3);
  return <FlowLab id="cv-lab-waves" label="Change the number of workers">
    <Waves workers={workers} />
    <FlowControls><FlowSlider name="Workers" value={workers} min={1} max={6} step={1} onChange={setWorkers} format={String} /><ResetButton onClick={() => setWorkers(3)} /></FlowControls>
    <FlowReadout><strong>{running}</strong> job{running > 1 ? 's' : ''} run per wave; <strong>{Math.ceil(6 / running)}</strong> waves{workers > 3 ? '; the extra workers wait, because memory holds only three jobs' : ''}.</FlowReadout>
    <p className="cv-source">Jobs are drawn with equal durations; real jobs differ in time, copying and communication.</p>
  </FlowLab>;
}

export const executionDrawings = { D41, L14a, L14b };

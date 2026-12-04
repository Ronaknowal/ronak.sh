import React, { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Path, Cell, Figure, Panels, Panel, Key, Source, Select, Toggle, ResetButton, Table, tw, widest, roleFill, tint, wrapped } from './CvPrimitives.jsx';
import { packCells, stackBands, BandArrows } from './CvFoundationFigures.jsx';
import { selectionOptimism, bitsOf, nestedOperation, nestedTargets, Fr } from './cv-models.js';

/* ---------- D16 and L05: finite selection ---------- */
const CONSTANTS = [[0, 0, 0, 0], [1, 1, 1, 1]];
const bitText = b => b.join('');
function OutcomeTable({ candidates, labels, excerpt }) {
  const r = selectionOptimism(candidates, labels);
  const current = r.rows.find(x => bitText(x.labels) === bitText(labels));
  const rows = excerpt ? [current] : r.rows;
  return <Draw label={`Outcome table: for each label pattern, the correct count of each candidate, the winner and the selected count. Mean selected score ${r.mean}`} layout={(w, fs) => {
    const heads = ['labels', ...candidates.map(bitText), 'winner', 'best'];
    const cw = Math.min(tw('winner', fs) + 18, (w - 2) / heads.length - 3);
    const foot = wrapped(0, 0, `mean selected score over all 16 patterns: ${r.mean}; fresh accuracy: 1/2`, w, fs, C.amber);
    return { heads, cw, foot, height: fs * 1.8 + rows.length * (fs * 1.75 + 2) + fs * 0.6 + foot.height };
  }}>{(L, tools) => {
    const { fs } = tools, rowH = fs * 1.75, y0 = fs * 1.8;
    return <g>
      {L.heads.map((h, j) => <T key={j} x={j * (L.cw + 3) + L.cw / 2} y={fs * 1.2} size={fs} anchor="middle" fill={j && j <= candidates.length ? C.text : C.muted}>{h}</T>)}
      {rows.map((row, i) => { const y = y0 + i * (rowH + 2), isCurrent = bitText(row.labels) === bitText(labels);
        const cells = [bitText(row.labels), ...row.counts.map(c => `${c}/4`), bitText(candidates[row.winner]), `${row.best}/4`];
        return <g key={i}>{cells.map((t, j) => <Cell key={j} x={j * (L.cw + 3)} y={y} w={L.cw} h={rowH} size={fs} text={t} fill={j === row.winner + 1 ? tint(C.amber, 0.22) : 'none'} outline={isCurrent && j === 0 ? C.amber : undefined} />)}</g>; })}
      <g transform={`translate(0,${y0 + rows.length * (rowH + 2) + fs * 0.4})`}>{L.foot.el}</g>
    </g>;
  }}</Draw>;
}
function D16() {
  const [open, setOpen] = useState(false);
  return <Figure id="D16" name="All sixteen four-bit label patterns, the correct counts of the all-zero and all-one rules, the winner and the selected count">
    <OutcomeTable candidates={CONSTANTS} labels={[1, 1, 1, 0]} excerpt={!open} />
    <p className="cv-excerpt"><span>{open ? 'All 16 patterns shown; the current labels 1110 are outlined.' : 'Showing the current labels 1110 of 16 patterns. The table below groups all 16.'}</span> <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show the current pattern only' : 'Show all 16 outcomes'}</button></p>
    <Source>Exact calculation; finite_selection_optimism.py prints all sixteen rows. Each pattern has probability 1/16.</Source>
  </Figure>;
}
function L05() {
  const [labels, setLabels] = useState([1, 1, 1, 0]), [cands, setCands] = useState(CONSTANTS), [sel, setSel] = useState(0);
  const r = selectionOptimism(cands, labels);
  const flip = (arr, k) => arr.map((b, i) => (i === k ? 1 - b : b));
  return <FlowLab id="cv-lab-selection" label="Edit the labels and the candidate rules">
    <Draw label={`Current labels ${bitText(labels)}; candidates ${cands.map(bitText).join(', ')}; winner ${bitText(cands[r.winner])} with ${r.best} of 4`} layout={(w, fs) => ({ height: fs * 2.2 + (cands.length + 1) * (fs * 2 + 3) })}>{(L, tools) => {
      const { fs, w } = tools, lab = tw('candidate 6', fs) + 10, cell = Math.min(fs * 2.4, (w - lab - tw('4/4 wins', fs) - 20) / 4), rowH = fs * 2;
      const row = (y, name, bits, compare, extra, win) => <g key={name}><T x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={win ? C.amber : C.muted}>{name}</T>
        {bits.map((b, k) => <Cell key={k} x={lab + k * cell} y={y} w={cell - 3} h={rowH} size={fs} text={String(b)} fill={compare ? (b === labels[k] ? tint(C.T, 0.3) : tint(C.red, 0.18)) : tint(C.peach, 0.3)} outline={!compare && sel === -1 ? C.amber : undefined} />)}
        {extra && <T x={lab + 4 * cell + 8} y={y + rowH / 2 + fs * 0.35} size={fs} fill={win ? C.amber : C.text}>{extra}</T>}</g>;
      return <g>
        <T x={0} y={fs * 1.2} size={fs} fill={C.muted}>blue cell: the rule matches that label</T>
        {row(fs * 2, 'labels', labels, false)}
        {cands.map((c, j) => row(fs * 2 + (j + 1) * (rowH + 3), `candidate ${j + 1}`, c, true, `${r.current[j]}/4${j === r.winner ? ' wins' : ''}`, j === r.winner))}
      </g>;
    }}</Draw>
    <FlowControls>
      <div className="cv-group" role="group" aria-label="Validation labels"><span className="cv-group-label">labels</span>{labels.map((b, k) => <Toggle key={k} pressed={b === 1} label={`label ${k + 1} is ${b}`} onClick={() => setLabels(flip(labels, k))}>{b}</Toggle>)}</div>
      <Select label="Candidate to edit" value={String(Math.min(sel, cands.length - 1))} onChange={v => setSel(Number(v))} options={cands.map((c, j) => [String(j), `candidate ${j + 1}`])} />
      <div className="cv-group" role="group" aria-label={`Bits of candidate ${sel + 1}`}><span className="cv-group-label">{`candidate ${Math.min(sel, cands.length - 1) + 1} bits`}</span>{cands[Math.min(sel, cands.length - 1)].map((b, k) => <Toggle key={k} pressed={b === 1} label={`bit ${k + 1} is ${b}`} onClick={() => setCands(cs => cs.map((c, j) => (j === Math.min(sel, cands.length - 1) ? flip(c, k) : c)))}>{b}</Toggle>)}</div>
      <button type="button" disabled={cands.length >= 6} onClick={() => { setCands(cs => [...cs, [0, 0, 0, 0]]); setSel(cands.length); }}>Add candidate</button>
      <button type="button" disabled={cands.length <= 1} onClick={() => { setCands(cs => cs.filter((_, j) => j !== Math.min(sel, cs.length - 1))); setSel(0); }}>Remove candidate</button>
      <ResetButton onClick={() => { setLabels([1, 1, 1, 0]); setCands(CONSTANTS); setSel(0); }} />
    </FlowControls>
    <FlowReadout>Winner <strong>candidate {r.winner + 1} ({bitText(cands[r.winner])})</strong> with <strong>{r.best}/4</strong>; mean selected score over all 16 label patterns <strong>{r.mean.toString()}</strong>; expected accuracy of any fixed rule on fresh labels <strong>1/2</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------- neighbour rulers for the sixteen-row line ---------- */
// train: [{id,x,y}] above the axis; queries: [{id,y,neighbours,prediction,correct}] below.
export function NeighbourRuler({ title, train, queries, trainRole = 'T', queryRole = 'V', label, domain = [0, 15], showAll = true }) {
  return <Draw label={label} layout={(w, fs) => { const head = title ? wrapped(0, 0, title, w, fs) : { height: 0, el: null }; return { head, height: head.height + fs * 2.4 + fs * 2.8 + (queries.length ? fs * 4.9 : fs * 0.6) }; }}>{(L, tools) => {
    const { fs, w } = tools, m = fs, X = v => m + (v - domain[0]) / (domain[1] - domain[0]) * (w - 2 * m);
    const tY = L.head.height + fs * 2.2, axisY = tY + fs * 1.5, qY = axisY + fs * 1.4;
    const tCol = trainRole === 'T' ? C.T : C.V, qCol = queryRole === 'A' ? C.A : C.V;
    return <g>
      {L.head.el}
      <line x1={X(domain[0])} x2={X(domain[1])} y1={axisY} y2={axisY} stroke={C.faint} />
      {queries.map(q => q.neighbours.map((n, i) => <Arrow key={`${q.id}-${n}`} x1={X(q.id)} y1={qY - 7} x2={X(n)} y2={tY + 7} colour={q.correct ? C.line : C.red} width={i ? 1 : 1.6} dashed={i > 0} tools={tools} gap={1} />))}
      {train.map(t => <g key={t.id}>{t.y ? <circle cx={X(t.x)} cy={tY} r={5.5} fill={tCol} /> : <rect x={X(t.x) - 5} y={tY - 5} width={10} height={10} fill="none" stroke={tCol} strokeWidth="2" />}
        <T x={X(t.x)} y={tY - 10} size={fs} anchor="middle" fill={tCol}>{t.id}</T></g>)}
      {queries.map(q => <g key={q.id}><path d={`M${X(q.id)},${qY - 7}l7,7l-7,7l-7,-7Z`} fill={q.y ? qCol : 'none'} stroke={qCol} strokeWidth="2" />
        <T x={X(q.id)} y={qY + 7 + fs * 1.05} size={fs} anchor="middle" fill={qCol}>{q.id}</T>
        <T x={X(q.id)} y={qY + 7 + fs * 2.55} size={fs} anchor="middle" fill={q.correct ? C.text : C.red}>{`${q.prediction}${q.correct ? '✓' : '✗'}`}</T></g>)}
    </g>;
  }}</Draw>;
}
const nestedRows = targets => targets.map((y, x) => ({ id: x, x, y }));
const RULER_KEY = [[C.T, 'training reference (● class 1, ▢ class 0)'], [C.V, 'inner held query'], [C.A, 'protected query (◆ target 1, ◇ target 0)'], [C.red, 'wrong prediction', 'line']];

function InnerTraces({ op, targets, k }) {
  const cand = op.candidates.find(c => c.k === k), rows = nestedRows(targets);
  return cand.folds.map((f, i) => <NeighbourRuler key={i} title={`k = ${k}, inner fold ${i + 1}: trains ${f.train.join(', ')} (mean ${f.mean}, variance ${f.variance}); holds ${f.held.join(', ')}; ${f.correct}/4 correct`} train={rows.filter(r => f.train.includes(r.id))} queries={f.queries.map(q => ({ ...q, y: targets[q.id] }))} label={`Inner fold ${i + 1} for k = ${k}: each held query joins its ${k === 1 ? 'nearest training source' : 'three nearest training sources'}; ${f.correct} of 4 correct`} />);
}
function D18() {
  const targets = nestedTargets(), op = nestedOperation(targets), rows = nestedRows(targets);
  const [k, setK] = useState(1);
  return <Figure id="D18" name="One complete nested operation on sixteen rows: inner selection between k = 1 and k = 3, then a fresh refit that predicts the protected even rows">
    <NeighbourRuler title="Outer fold 1: odd IDs train (T), even IDs are protected (A)" train={rows.filter(r => r.id % 2)} queries={[]} label="Sixteen rows on one ruler: odd IDs 1 to 15 are the outer training rows, even IDs are protected" />
    <InnerTraces op={op} targets={targets} k={k} />
    <div className="flow-controls"><div className="cv-group" role="group" aria-label="Inspect a candidate"><span className="cv-group-label">inspect candidate</span>{[1, 3].map(v => <Toggle key={v} pressed={k === v} onClick={() => setK(v)}>{`k = ${v}`}</Toggle>)}</div></div>
    <p className="cv-source">Pooled inner scores: k = 1: {op.candidates[0].correct}/8, k = 3: {op.candidates[1].correct}/8; the tie goes to the first candidate, k = 1.</p>
    <NeighbourRuler title={`Fresh refit of k = ${op.chosenK} on all odd rows (mean ${op.refit.mean}, variance ${op.refit.variance}); ${op.correct}/8 protected rows correct`} train={rows.filter(r => r.id % 2)} queries={op.predictions.map(p => ({ ...p, y: targets[p.id] }))} queryRole="A" label="The refit on all eight odd rows predicts the eight protected even rows 0, 0, 0, 0, 0, 1, 1, 1; row 8 is wrong" />
    <Key items={RULER_KEY} />
    <Source>Constructed example; nested_procedure_from_indices.py prints every value. Targets are 0 for x below 8 and 1 from 8. Equal distances go to the smaller source ID.</Source>
  </Figure>;
}

/* ---------- D19: which edit reaches which stage ---------- */
function D19() {
  const cases = [['Default', null], ['Training source 3: target 0 → 1', 3], ['Protected source 2: target 0 → 1', 2]].map(([title, edit]) => {
    const t = nestedTargets(); if (edit !== null) t[edit] = 1;
    return { title, edit, op: nestedOperation(t) };
  });
  const base = cases[0].op;
  return <Figure id="D19" name="Three cases: the default, a changed training label and a changed protected label, with the stages each edit reaches">
    <Draw label="Default: inner scores 0.875 and 0.875, k = 1, predictions 0 0 0 0 0 1 1 1, 7/8. Training source 3 changed: inner scores 0.5 and 0.625, k = 3, predictions unchanged, 7/8. Protected source 2 changed: choice and predictions unchanged, 6/8." layout={() => ({ height: 0 })}>{(L, tools) => {
      const { fs, w } = tools, rowH = fs * 1.9;
      let y = 0;
      const out = cases.map((c, i) => {
        const stages = [
          ['inner scores', `${c.op.candidates[0].score}, ${c.op.candidates[1].score}`, c.op.candidates.some((x, j) => x.score !== base.candidates[j].score)],
          ['choice', `k = ${c.op.chosenK}`, c.op.chosenK !== base.chosenK],
          ['protected predictions', c.op.predictions.map(p => p.prediction).join(' '), c.op.predictions.some((p, j) => p.prediction !== base.predictions[j].prediction)],
          ['score', `${c.op.correct}/8`, c.op.correct !== base.correct]];
        const cells = stages.map(([name, value, changed]) => ({ text: `${name}: ${value}`, changed, w: tw(`${name}: ${value}`, fs) + 16 }));
        const packed = packCells(cells, w - fs * 1.6, fs * 1.6, rowH, 8);
        const y0 = y;
        y += fs * 1.5 + packed.height + fs * 1.6;
        return <g key={i}>
          <T x={0} y={y0 + fs} size={fs} weight="600" fill={c.edit === null ? C.text : c.edit % 2 ? C.T : C.A}>{c.title}</T>
          {packed.cells.map((p, j) => <Cell key={j} x={p.x} y={y0 + fs * 1.5 + p.line * (rowH + 8)} w={p.w} h={rowH} size={fs} text={p.text} outline={p.changed ? C.amber : undefined} stroke={p.changed ? C.amber : C.faint} />)}
        </g>;
      });
      L.height = y;
      return out;
    }}</Draw>
    <Key items={[[C.amber, 'stage changed by the edit']]} />
    <Source>Constructed example; nested_procedure_from_indices.py. The protected edit reaches only the score. Source 2 is protected only in this outer fold; it trains the other outer fold.</Source>
  </Figure>;
}

/* ---------- D17: the selection enclosure ---------- */
function Enclosure({ mode }) {
  const nested = mode === 'nested';
  return <Draw label={nested ? 'Nested route: inner training and validation rows sit inside the outer training rows; the selector and its choices stay inside; the chosen configuration is refit on all outer training rows; protected inputs are predicted once and their targets meet the predictions only at the score' : 'Reserved-test route: search, preparation choices and refit use development rows; the chosen fitted object predicts the reserved inputs once'} layout={() => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, ax = fs * 0.7, x0 = fs * 1.8, inner = w - x0, cells = 12, nT = nested ? 8 : 9, cw = Math.min(fs * 2.2, inner / cells);
    const strip = (y, roles) => roles.map((r, i) => <Cell key={i} x={x0 + i * cw} y={y} w={cw - 2} h={fs * 1.8} size={fs} text={r} fill={roleFill(r, r === 'T' ? 0.25 : 0.5)} />);
    const text = (t, fill) => wrapped(0, 0, t, inner - fs, fs, fill);
    const encl1 = text(nested ? 'inner splits of the outer training rows; every candidate is freshly prepared and fitted in every inner fold' : 'development rows: every candidate is freshly prepared and fitted in each development split', C.muted);
    const encl2 = text('selector: inner scores → configuration. Thresholds, epochs and feature choices are chosen in here too.', C.amber);
    const innerRoles = nested ? ['T', 'T', 'V', 'V', 'T', 'T', 'T', 'T'] : ['T', 'T', 'T', 'V', 'V', 'V', 'T', 'T', 'T'];
    const bands = [
      { h: fs * 1.4 + fs * 1.8, draw: y => <g><T x={x0} y={y + fs} size={fs} fill={C.muted}>{nested ? 'outer fold: T rows, then protected A rows' : 'development rows, then reserved test rows'}</T>{strip(y + fs * 1.4, [...Array(nT).fill('T'), ...Array(cells - nT).fill('A')])}</g> },
      { h: fs * 1.8 + encl1.height + encl2.height + fs * 1.4, into: nested ? 'outer training rows' : 'development rows', colour: C.T, draw: y => <g>
        <rect x={x0 - 6} y={y} width={w - x0 + 4} height={fs * 1.8 + encl1.height + encl2.height + fs * 1.2} fill="none" stroke={C.amber} strokeDasharray="6 4" />
        {strip(y + fs * 0.6, innerRoles)}
        <g transform={`translate(${x0},${y + fs * 2.4})`}>{encl1.el}</g><g transform={`translate(${x0},${y + fs * 2.4 + encl1.height})`}>{encl2.el}</g></g> },
      { h: fs * 1.8, into: 'configuration', colour: C.amber, draw: y => <Cell x={x0} y={y} w={Math.min(inner, tw(nested ? 'refit on all outer training rows' : 'refit on all development rows', fs) + 16)} h={fs * 1.8} size={fs} text={nested ? 'refit on all outer training rows' : 'refit on all development rows'} stroke={C.cyan} fill={tint(C.cyan, 0.14)} /> },
      { h: fs * 1.8, into: nested ? 'fitted state + A inputs' : 'fitted state + test inputs', colour: C.A, draw: y => strip(y, Array(cells - nT).fill('A')).concat(<T key="p" x={x0 + (cells - nT) * cw + 8} y={y + fs * 1.25} size={fs} fill={C.muted}>predictions</T>) },
      { h: fs * 1.8, into: 'A targets meet predictions here only', colour: C.A, draw: y => <Cell x={x0} y={y} w={tw('assessment score', fs) + 16} h={fs * 1.8} size={fs} text="assessment score" stroke={C.amber} /> }
    ];
    const S = stackBands(bands, fs, 2.3);
    L.height = S.height;
    return <g>{S.placed.map((b, i) => <g key={i}>{b.draw(b.y)}</g>)}<BandArrows placed={S.placed} gap={S.gap} ax={ax} tools={tools} fs={fs} /></g>;
  }}</Draw>;
}
function D17() {
  return <Figure id="D17" name="The selection enclosure for a reserved test set and for nested assessment">
    <Panels min={22}>
      <Panel title="Reserved test set"><Enclosure mode="reserved" /></Panel>
      <Panel title="Nested: repeated inside each outer fold"><Enclosure mode="nested" /></Panel>
    </Panels>
    <Key items={[[C.T, 'T: training'], [C.V, 'V: inner selection-held'], [C.A, 'A: protected assessment'], [C.amber, 'selection enclosure', 'line']]} />
    <Source>After assessment, the final deployment search runs the same selector on all development rows and refits once more: a separate operation.</Source>
  </Figure>;
}

/* ---------- D20: lifetimes of fitted objects ---------- */
function D20() {
  const stages = ['inner fits', 'inner scoring', 'choose', 'outer refit', 'outer assessment', 'final selection and refit'];
  const objects = [
    { name: 'inner fitted states, one per candidate and inner fold (fit on inner training IDs)', from: 0, to: 1, colour: C.cyan, ends: true },
    { name: 'configuration k = 1 (no fitted values)', from: 2, to: 3, colour: C.amber, dashed: true },
    { name: 'outer refit state (fit on odd IDs 1–15)', from: 3, to: 4, colour: C.cyan, ends: true },
    { name: 'final selector and refit state (fit on all 16 rows)', from: 5, to: 5.9, colour: C.peach }
  ];
  return <Figure id="D20" name="Lifetimes: inner fitted states end after scoring; only the configuration continues into a new outer fit">
    <Draw label="Time runs left to right through six stages. Inner fitted states live from inner fitting to inner scoring and are discarded. Only the configuration k = 1 continues into a new outer refit, which is used for outer assessment. The final selector and its refit are a separate object." layout={(w, fs) => ({ height: fs * 2.2 + objects.length * fs * 2.6 + fs * 0.6, lab: tw('configuration', fs) + 12 })}>{(L, tools) => {
      const { fs, w } = tools, X = s => L.lab + s / 6 * (w - L.lab - fs * 0.6), short = ['inner states', 'configuration', 'outer refit', 'final refit'];
      const out = [<line key="ax" x1={X(0)} x2={X(6)} y1={fs * 1.6} y2={fs * 1.6} stroke={C.faint} />,
        ...stages.map((s, i) => <g key={s}><line x1={X(i)} x2={X(i)} y1={fs * 1.6 - 4} y2={fs * 1.6 + 4} stroke={C.faint} /><T x={X(i + 0.5)} y={fs * 1.1} size={fs} anchor="middle" fill={C.muted}>{i + 1}</T></g>)];
      const bars = objects.map((o, i) => fs * 2.2 + i * fs * 2.6 + fs * 1.2);
      objects.forEach((o, i) => {
        const yb = bars[i];
        out.push(<T key={`n${i}`} x={0} y={yb + fs * 0.35} size={fs} fill={o.colour}>{short[i]}</T>);
        out.push(<line key={`b${i}`} x1={X(o.from) + 2} x2={X(o.to + 1) - 4} y1={yb} y2={yb} stroke={o.colour} strokeWidth="5" strokeDasharray={o.dashed ? '8 5' : undefined} />);
        if (o.ends) out.push(<path key={`e${i}`} d={`M${X(o.to + 1) - 1},${yb - 6}l8,12M${X(o.to + 1) - 1},${yb + 6}l8,-12`} stroke={o.colour} strokeWidth="2" />);
      });
      out.push(<Arrow key="c1" x1={X(2) - 6} y1={bars[0] + 6} x2={X(2) - 6} y2={bars[1] - 4} colour={C.amber} tools={tools} />);
      out.push(<Arrow key="c2" x1={X(3) - 6} y1={bars[1] + 6} x2={X(3) - 6} y2={bars[2] - 4} colour={C.amber} tools={tools} />);
      return out;
    }}</Draw>
    <ul className="cv-key" style={{ display: 'block' }}>{objects.map((o, i) => <li key={i}>{o.name}</li>)}</ul>
    <ol className="cv-key" style={{ display: 'block' }}>{stages.map(s => <li key={s}>{`stage ${stages.indexOf(s) + 1}: ${s}`}</li>)}</ol>
    <Key items={[[C.cyan, 'fitted object'], [C.amber, 'configuration only', 'line'], [C.peach, 'separate final object']]} />
  </Figure>;
}

/* ---------- D21: choosing an epoch is choosing ---------- */
function D21() {
  const losses = [0.8, 0.5, 0.4, 0.45];
  return <Figure id="D21" name="A validation-loss trajectory over four epochs with its minimum at epoch 3, and where the stopping choice may legally come from">
    <Draw label="Validation loss 0.8, 0.5, 0.4, 0.45 at epochs 1 to 4; the minimum at epoch 3 sets the stopping policy" layout={(w, fs) => ({ height: fs * 13 })}>{(L, tools) => {
      const { fs, w } = tools, left = tw('0.8', fs) + 12, right = w - fs, top = fs * 1.2, bottom = fs * 10, X = e => left + (e - 1) / 3 * (right - left - fs * 4), Y = v => bottom - (v - 0.2) / 0.7 * (bottom - top);
      return <g>
        <line x1={left} x2={left} y1={top} y2={bottom} stroke={C.faint} /><line x1={left} x2={right} y1={bottom} y2={bottom} stroke={C.faint} />
        {[0.4, 0.6, 0.8].map(v => <T key={v} x={left - 6} y={Y(v) + fs * 0.35} size={fs} anchor="end" fill={C.muted}>{v}</T>)}
        {[1, 2, 3, 4].map(e => <T key={e} x={X(e)} y={bottom + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{e}</T>)}
        <T x={right} y={bottom + fs * 2.6} size={fs} anchor="end" fill={C.muted}>epoch</T>
        <polyline points={losses.map((v, i) => `${X(i + 1)},${Y(v)}`).join(' ')} fill="none" stroke={C.V} strokeWidth="2" />
        {losses.map((v, i) => <circle key={i} cx={X(i + 1)} cy={Y(v)} r={i === 2 ? 7 : 4.5} fill={i === 2 ? 'none' : C.V} stroke={i === 2 ? C.amber : C.V} strokeWidth="2.5" />)}
        <T x={X(3) + 10} y={Y(0.4) + fs * 1.5} size={fs} fill={C.amber}>minimum: stop at 3</T>
        <T x={left + 6} y={top + fs * 0.4} size={fs} fill={C.muted}>inner validation loss</T>
      </g>;
    }}</Draw>
    <h4>Which rows may move the marker</h4>
    <Draw label="Outer training rows split into inner training, a stopping subset and inner validation; the stopping subset chooses the epoch; a dashed crossed arrow from the outer assessment rows marks the invalid route" layout={(w, fs) => ({ height: fs * 9.6 })}>{(L, tools) => {
      const { fs, w } = tools, parts = [['T', 'T', 4], ['S', 'V', 2], ['V', 'V', 2], ['A', 'A', 3]], unit = (w - 12) / 11;
      let x = 0; const pos = parts.map(([t, r, n]) => { const p = { t, r, x, w: n * unit - 3 }; x += n * unit + 3; return p; });
      const yS = fs * 5.6, marker = { x: pos[1].x + pos[1].w / 2, y: fs * 1.6 };
      return <g>
        <Cell x={marker.x - tw('epoch 3', fs) / 2 - 8} y={0} w={tw('epoch 3', fs) + 16} h={fs * 1.8} size={fs} text="epoch 3" stroke={C.amber} />
        {pos.map((p, i) => <Cell key={i} x={p.x} y={yS} w={p.w} h={fs * 2} size={fs} text={p.t} fill={roleFill(p.r, p.r === 'T' ? 0.25 : 0.45)} />)}
        <Arrow x1={marker.x} y1={yS - 3} x2={marker.x} y2={fs * 1.9} colour={C.amber} tools={tools} />
        <Path d={`M${pos[3].x + pos[3].w / 2},${yS - 3}V${fs * 3.4}H${marker.x + tw('epoch 3', fs) / 2 + 14}V${fs * 1.9}`} colour={C.red} dashed tools={tools} />
        <path d={`M${pos[3].x + pos[3].w / 2 - 7},${fs * 3.4 - 7}l14,14M${pos[3].x + pos[3].w / 2 + 7},${fs * 3.4 - 7}l-14,14`} stroke={C.red} strokeWidth="2.5" />
        <T x={pos[3].x + pos[3].w / 2} y={yS + fs * 3.4} size={fs} anchor="middle" fill={C.red}>not allowed</T>
      </g>;
    }}</Draw>
    <Source>Constructed example. T: inner training rows; S: the stopping subset inside inner training; V: inner validation rows; A: the outer assessment rows, which never move the marker.</Source>
  </Figure>;
}

/* ---------- L06a and L06b ---------- */
const ODD = [1, 3, 5, 7, 9, 11, 13, 15], EVEN = [0, 2, 4, 6, 8, 10, 12, 14];
function L06a() {
  const [targets, setTargets] = useState(nestedTargets()), [row, setRow] = useState(3), [k, setK] = useState(1);
  const op = useMemo(() => nestedOperation(targets), [targets]);
  return <FlowLab id="cv-lab-inner" label="Change one training target and watch the inner selection">
    <InnerTraces op={op} targets={targets} k={k} />
    <FlowControls>
      <Select label="Training source (odd ID)" value={String(row)} onChange={v => setRow(Number(v))} options={ODD.map(i => [String(i), `source ${i}`])} />
      <button type="button" onClick={() => setTargets(t => t.map((y, i) => (i === row ? 1 - y : y)))}>{`Flip target of ${row} (now ${targets[row]})`}</button>
      <div className="cv-group" role="group" aria-label="Inspect a candidate"><span className="cv-group-label">inspect</span>{[1, 3].map(v => <Toggle key={v} pressed={k === v} onClick={() => setK(v)}>{`k = ${v}`}</Toggle>)}</div>
      <ResetButton onClick={() => { setTargets(nestedTargets()); setRow(3); setK(1); }} />
    </FlowControls>
    <FlowReadout>Pooled inner scores: k = 1: <strong>{op.candidates[0].score}</strong>, k = 3: <strong>{op.candidates[1].score}</strong>; chosen <strong>k = {op.chosenK}</strong>.</FlowReadout>
  </FlowLab>;
}
function L06b() {
  const [targets, setTargets] = useState(nestedTargets()), [row, setRow] = useState(2);
  const op = useMemo(() => nestedOperation(targets), [targets]), rows = nestedRows(targets);
  return <FlowLab id="cv-lab-outer" label="Change one protected target and watch the outer assessment">
    <NeighbourRuler title={`Refit of k = ${op.chosenK} on all odd rows; protected even rows below`} train={rows.filter(r => r.id % 2)} queries={op.predictions.map(p => ({ ...p, y: targets[p.id] }))} queryRole="A" label={`Protected predictions ${op.predictions.map(p => p.prediction).join(' ')}; ${op.correct} of 8 correct`} />
    <FlowControls>
      <Select label="Protected source (even ID)" value={String(row)} onChange={v => setRow(Number(v))} options={EVEN.map(i => [String(i), `source ${i}`])} />
      <button type="button" onClick={() => setTargets(t => t.map((y, i) => (i === row ? 1 - y : y)))}>{`Flip target of ${row} (now ${targets[row]})`}</button>
      <ResetButton onClick={() => { setTargets(nestedTargets()); setRow(2); }} />
    </FlowControls>
    <FlowReadout>Chosen <strong>k = {op.chosenK}</strong>; protected predictions <strong>{op.predictions.map(p => p.prediction).join(', ')}</strong>; correct <strong>{op.correct}/8</strong>.</FlowReadout>
    <p className="cv-source">Refit state: mean {op.refit.mean}, variance {op.refit.variance}; the inner fitted states were discarded after scoring. An even source protected here can train the other outer fold.</p>
  </FlowLab>;
}

export const selectionDrawings = { D16, D17, D18, D19, D20, D21, L05, L06a, L06b };

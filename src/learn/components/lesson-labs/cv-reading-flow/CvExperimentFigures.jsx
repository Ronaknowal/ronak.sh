import React, { useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Key, Source, NumField, Select, Toggle, ResetButton, Table, tw, roleFill, tint, wrapped } from './CvPrimitives.jsx';
import { PENGUINS } from './cv-penguins-record.js';
import { selectTable, decimalFraction, fmt, Fr } from './cv-models.js';

const F1 = PENGUINS.folds[0];
const d4 = v => v.toFixed(4);

/* ---------- D27: roles of 344 rows in outer fold 1 ---------- */
function D27() {
  const [inner, setInner] = useState(0), [probe, setProbe] = useState(37);
  const roleOf = id => (F1.test.includes(id) ? 'A' : 'T');
  const innerRoleOf = (id, s) => (roleOf(id) === 'A' ? 'not used (protected)' : F1.inner[s].includes(id) ? 'held (V)' : 'trains (T)');
  return <Figure id="D27" name="Role strip of all 344 Penguins rows in outer fold 1, the inner-score matrix and the refit">
    <Draw label={`344 cells in ID order, 43 per line: 229 training rows and 115 protected rows; the ${F1.inner[inner].length} rows held in inner fold ${inner + 1} are marked rose; source ${probe} is outlined`} layout={(w, fs) => { const lab = tw('301', fs) + 8, c = Math.min(fs * 1.3, (w - lab) / 43), pitch = Math.max(c + 3, fs * 1.45); return { lab, c, pitch, height: 8 * pitch + 4 }; }}>{(L, tools) => {
      const { fs } = tools, c = L.c, P = L.pitch, ch = P - 3;
      const out = [];
      for (let r = 0; r < 8; r++) out.push(<T key={`r${r}`} x={L.lab - 6} y={r * P + ch / 2 + fs * 0.35} size={fs} anchor="end" fill={C.muted}>{r * 43}</T>);
      for (let id = 0; id < 344; id++) {
        const r = Math.floor(id / 43), k = id % 43, role = roleOf(id), held = role === 'T' && F1.inner[inner].includes(id);
        out.push(<rect key={id} x={L.lab + k * c} y={r * P} width={c - 1} height={ch} fill={held ? C.V : role === 'A' ? tint(C.A, 0.75) : tint(C.T, 0.55)} onClick={() => setProbe(id)} style={{ cursor: 'pointer' }}><title>{`source ${id}: ${role === 'A' ? 'protected' : 'outer training'}`}</title></rect>);
      }
      const pr = Math.floor(probe / 43), pk = probe % 43;
      out.push(<rect key="probe" x={L.lab + pk * c - 2} y={pr * P - 2} width={c + 3} height={ch + 4} fill="none" stroke={C.amber} strokeWidth="2.5" />);
      return out;
    }}</Draw>
    <div className="flow-controls">
      <div className="cv-group" role="group" aria-label="Inner fold to overlay"><span className="cv-group-label">overlay inner fold</span>{[0, 1, 2].map(s => <Toggle key={s} pressed={inner === s} onClick={() => setInner(s)}>{s + 1}</Toggle>)}</div>
      <NumField label="Inspect source ID (0–343)" value={probe} min={0} max={343} onChange={v => setProbe(Math.round(v))} width={4} />
    </div>
    <p className="flow-readout" aria-live="polite">Source <strong>{probe}</strong>: outer fold 1 role <strong>{roleOf(probe) === 'A' ? 'protected (A)' : 'training (T)'}</strong>; inner folds 1, 2, 3: <strong>{[0, 1, 2].map(s => innerRoleOf(probe, s)).join('; ')}</strong>.</p>
    <Key items={[[C.T, `T: outer training, 229 rows`], [C.A, 'A: protected, 115 rows'], [C.V, `held in the selected inner fold (${F1.inner[inner].length} rows)`], [C.amber, 'inspected source']]} />
    <h4>Inner scores in outer fold 1</h4>
    <Draw label="Inner accuracy of each of the six candidates in inner folds 1 to 3 and their mean; 11 Standard has the largest mean, 0.9870, and its configuration is refit on all 229 rows, which then predicts 114 of the 115 protected rows correctly" layout={(w, fs) => ({ height: fs * 1.8 + 6 * (fs * 1.8 + 2) + fs * 2.4 + fs * 1.9 + fs * 2.4 + fs * 1.9 + 4 })}>{(L, tools) => {
      const { fs, w } = tools, lab = tw('11 Standard', fs) + 12, cw = Math.min(tw('0.9740', fs) + 16, (w - lab) / 4 - 3), rowH = fs * 1.8, y0 = fs * 1.8;
      const yR = y0 + 6 * (rowH + 2) + fs * 2.4, yP = yR + rowH + fs * 2.4;
      return <g>
        {['inner 1', 'inner 2', 'inner 3', 'mean'].map((h, j) => <T key={h} x={lab + j * (cw + 3) + cw / 2} y={fs * 1.2} size={fs} anchor="middle" fill={C.muted}>{h}</T>)}
        {PENGUINS.enumeration.map((name, i) => { const y = y0 + i * (rowH + 2), best = i === F1.best;
          return <g key={name}><T x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={best ? C.amber : C.text}>{name}</T>
            {[...F1.scores[i], F1.means[i]].map((v, j) => <Cell key={j} x={lab + j * (cw + 3)} y={y} w={cw} h={rowH} size={fs} text={d4(v)} outline={best && j === 3 ? C.amber : undefined} fill={j === 3 ? tint(C.V, 0.15) : 'none'} title={String(v)} />)}</g>; })}
        <Arrow x1={lab + 3 * (cw + 3) + cw / 2} y1={y0 + 6 * (rowH + 2) + 2} x2={lab + 3 * (cw + 3) + cw / 2} y2={yR - 2} colour={C.amber} tools={tools} />
        <T x={lab + 3 * (cw + 3) + cw / 2 - 8} y={yR - fs * 0.8} size={fs} anchor="end" fill={C.amber}>configuration 11 Standard</T>
        <Cell x={0} y={yR} w={Math.min(w, tw('fresh refit on all 229 outer training rows', fs) + 16)} h={rowH} size={fs} text="fresh refit on all 229 outer training rows" stroke={C.cyan} fill={tint(C.cyan, 0.14)} />
        <Arrow x1={fs} y1={yR + rowH + 2} x2={fs} y2={yP - 2} colour={C.A} tools={tools} />
        <T x={fs * 2} y={yR + rowH + fs * 1.6} size={fs} fill={C.muted}>115 protected inputs</T>
        <Cell x={0} y={yP} w={tw('114/115 correct', fs) + 16} h={rowH} size={fs} text="114/115 correct" stroke={C.amber} />
      </g>;
    }}</Draw>
    <Source>Measured on Penguins (nested-experiment.json, where this outer fold is numbered 0). Scores are rounded to four decimals; point at a cell for the exact value. The record holds no fitted medians or neighbour IDs, so none are drawn. The setup page links the full ID lists.</Source>
  </Figure>;
}

/* ---------- D28: three assessment denominators ---------- */
function D28() {
  const sel = PENGUINS.folds.map(f => PENGUINS.enumeration[f.best]);
  return <Figure id="D28" name="Correct counts of the three outer folds on one 0 to 1 axis, the majority baseline beside each, and the two aggregation routes">
    <Draw label="Outer fold 1: 11 Standard 114/115, baseline 51/115. Outer fold 2: 3 Standard 114/115, baseline 51/115. Outer fold 3: 3 Robust 112/114, baseline 50/114. Pooled 340/344 = 0.9883720930; mean of fold accuracies 0.9883549453." layout={(w, fs) => ({ height: fs * 1.6 + 3 * fs * 5.4 + fs * 2.4 })}>{(L, tools) => {
      const { fs, w } = tools, m = fs * 0.6, X = v => m + v * (w - 2 * m - tw('114/115', fs) - 10);
      return <g>
        {PENGUINS.folds.map((f, i) => { const y = fs * 1.2 + i * fs * 5.4;
          return <g key={i}><T x={0} y={y} size={fs} fill={C.text}>{`outer fold ${i + 1}: ${sel[i]}, ${f.correct}/${f.assessed}`}</T>
            <rect x={X(0)} y={y + fs * 0.6} width={X(f.correct / f.assessed) - X(0)} height={fs * 1.1} fill={C.A} /><T x={X(f.correct / f.assessed) + 6} y={y + fs * 1.5} size={fs}>{`${f.correct}/${f.assessed}`}</T>
            <rect x={X(0)} y={y + fs * 2.1} width={X(f.baseline / f.assessed) - X(0)} height={fs * 1.1} fill={tint(C.neutral, 0.6)} /><T x={X(f.baseline / f.assessed) + 6} y={y + fs * 3} size={fs} fill={C.muted}>{`baseline ${f.baseline}/${f.assessed}`}</T></g>; })}
        {[0, 0.5, 1].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={fs * 1.6 + 3 * fs * 5.4 - fs * 1.4} y2={fs * 1.6 + 3 * fs * 5.4 - fs} stroke={C.faint} /><T x={X(v)} y={fs * 1.6 + 3 * fs * 5.4 + fs * 0.2} size={fs} anchor="middle" fill={C.muted}>{v}</T></g>)}
        <line x1={X(0)} x2={X(1)} y1={fs * 1.6 + 3 * fs * 5.4 - fs * 1.2} y2={fs * 1.6 + 3 * fs * 5.4 - fs * 1.2} stroke={C.faint} />
      </g>;
    }}</Draw>
    <Table caption="Two ways to combine the three outer results" headers={['Route', 'Calculation', 'Value']} rows={[['add counts', '(114 + 114 + 112) / (115 + 115 + 114)', '340/344 = 0.9883720930'], ['average fold accuracies', '(114/115 + 114/115 + 112/114) / 3', '0.9883549453'], ['majority baseline', '(51 + 51 + 50) / 344', '152/344']]} />
    <Source>Measured on Penguins.</Source>
  </Figure>;
}

/* ---------- D29: the final selection and the ties ---------- */
function ScoreList({ title, names, means, winner, tieAt, label }) {
  return <Draw label={label} layout={(w, fs) => ({ height: fs * 1.6 + names.length * (fs * 1.8 + 2) + 4 })}>{(L, tools) => {
    const { fs, w } = tools, lab = tw('11 Standard', fs) + 16, cw = Math.min(tw('0.9913043478', fs) + 16, w - lab - tw('tie', fs) - 12), rowH = fs * 1.8;
    return <g><T x={0} y={fs * 1.1} size={fs} fill={C.muted}>{title}</T>
      {names.map((n, i) => { const y = fs * 1.6 + i * (rowH + 2), tie = Math.abs(means[i] - tieAt) < 1e-12;
        return <g key={n}><T x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={i === winner ? C.amber : C.text}>{n}</T>
          <Cell x={lab} y={y} w={cw} h={rowH} size={fs} text={means[i].toFixed(10)} outline={i === winner ? C.amber : undefined} fill={tie ? tint(C.amber, 0.12) : 'none'} />
          {tie && <T x={lab + cw + 6} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.amber}>tie</T>}</g>; })}</g>;
  }}</Draw>;
}
function D29() {
  const names = PENGUINS.enumeration, f2 = PENGUINS.folds[1], f3 = PENGUINS.folds[2];
  return <Figure id="D29" name="The final six-candidate selection on all 344 rows, and the ties inside outer folds 2 and 3">
    <ScoreList title="Final selection on all 344 rows, then a refit on all 344" names={names} means={PENGUINS.final.means} winner={PENGUINS.final.best} tieAt={Math.max(...PENGUINS.final.means)} label="Final inner means: 3 Standard and 3 Robust tie at 0.9913043478; 3 Standard is first and wins; k = 5 scores 0.9884057971 and k = 11 scores 0.9854818205" />
    <ScoreList title="Outer fold 2: a three-way tie" names={names} means={f2.means} winner={f2.best} tieAt={Math.max(...f2.means)} label="Outer fold 2: 3 Standard, 3 Robust and 5 Robust tie at 0.9825700615; 3 Standard wins by order" />
    <ScoreList title="Outer fold 3: a five-way tie" names={names} means={f3.means} winner={f3.best} tieAt={Math.max(...f3.means)} label="Outer fold 3: five candidates tie at 0.9870129870; 3 Robust is the first of them and wins" />
    <Source>Measured on Penguins. Ties go to the first candidate in enumeration order. The final selection score feeds no outer result, and the outer winners end at their own scores.</Source>
  </Figure>;
}

/* ---------- L08: a result table as a decision interface ---------- */
const L08_DEFAULT = { A: ['0.80', '0.90', '0.70'], B: ['0.85', '0.80', '0.90'], C: ['0.95', '0.94', null] };
const COSTS = { A: 10, B: 3, C: 1 };
function L08() {
  const [scores, setScores] = useState(L08_DEFAULT), [cap, setCap] = useState(5), [cell, setCell] = useState('A0'), [lastC, setLastC] = useState('0.90');
  const parsed = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, v.map(c => (c === null ? null : decimalFraction(c)))]));
  const r = selectTable(parsed, new Fr(Math.round(cap * 100), 100));
  const [name, idx] = [cell[0], Number(cell[1])], current = scores[name][idx];
  const setValue = v => setScores(s => ({ ...s, [name]: s[name].map((c, i) => (i === idx ? v.toFixed(2) : c)) }));
  const failed = scores.C[2] === null;
  return <FlowLab id="cv-lab-table" label="Move the cost cap and edit the score cells">
    <Draw label={`Mean cost ruler from 0 to 12 with the cap at ${cap}; candidates A, B, C at mean costs 10, 3 and 1; decision ${r.choice ? r.choice.name : 'refused'}`} layout={(w, fs) => ({ height: fs * 1.8 + 3 * (fs * 1.9 + 3) + fs * 6.4 })}>{(L, tools) => {
      const { fs, w } = tools, lab = tw('C', fs) + 14, cw = Math.min(tw('failed', fs) + 16, (w - lab) / 5 - 3), rowH = fs * 1.9;
      const heads = ['fold 1', 'fold 2', 'fold 3', 'mean', 'cost'];
      const yAxis = fs * 1.8 + 3 * (rowH + 3) + fs * 3.2, m = fs, X = v => m + v / 12 * (w - 2 * m);
      return <g>
        {heads.map((h, j) => <T key={h} x={lab + j * (cw + 3) + cw / 2} y={fs * 1.2} size={fs} anchor="middle" fill={C.muted}>{h}</T>)}
        {r.rows.map((row, i) => { const y = fs * 1.8 + i * (rowH + 3), win = r.choice && r.choice.name === row.name;
          return <g key={row.name}><T x={0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={win ? C.amber : row.eligible ? C.text : C.muted}>{row.name}</T>
            {scores[row.name].map((c, j) => <Cell key={j} x={lab + j * (cw + 3)} y={y} w={cw} h={rowH} size={fs} text={c === null ? 'failed' : c} hatch={c === null ? tools.hatch : undefined} textFill={c === null ? C.red : C.text} outline={cell === `${row.name}${j}` ? C.T : undefined} />)}
            <Cell x={lab + 3 * (cw + 3)} y={y} w={cw} h={rowH} size={fs} text={row.mean ? fmt(row.mean.value, 4) : 'none'} outline={win ? C.amber : undefined} />
            <Cell x={lab + 4 * (cw + 3)} y={y} w={cw} h={rowH} size={fs} text={row.cost.toString()} textFill={row.cost.value > cap ? C.red : C.text} /></g>; })}
        <line x1={X(0)} x2={X(12)} y1={yAxis} y2={yAxis} stroke={C.faint} />
        {[0, 3, 6, 9, 12].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={yAxis} y2={yAxis + 4} stroke={C.faint} /><T x={X(v)} y={yAxis + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{v}</T></g>)}
        <rect x={X(0)} y={yAxis - fs * 0.5} width={X(cap) - X(0)} height={fs * 0.5} fill={tint(C.amber, 0.35)} />
        <line x1={X(cap)} x2={X(cap)} y1={yAxis - fs * 1.9} y2={yAxis + 4} stroke={C.amber} strokeWidth="2" />
        {Object.entries(COSTS).map(([n, c]) => <g key={n}><circle cx={X(c)} cy={yAxis - fs * 1.2} r={5} fill={c <= cap ? C.T : 'none'} stroke={C.T} strokeWidth="2" /><T x={X(c) + (n === 'A' && cap > 9 ? -8 : 8)} y={yAxis - fs * 1.6} size={fs} anchor={n === 'A' && cap > 9 ? 'end' : 'start'} fill={C.T}>{n}</T></g>)}
        <T x={X(12)} y={yAxis + fs * 2.6} size={fs} anchor="end" fill={C.muted}>mean cost; amber: within the cap</T>
      </g>;
    }}</Draw>
    <FlowControls>
      <NumField label="Mean-cost cap (0–12)" value={cap} min={0} max={12} step={0.5} onChange={setCap} width={4} />
      <Select label="Score cell" value={cell} onChange={setCell} options={['A', 'B', 'C'].flatMap(n => [0, 1, 2].map(j => [`${n}${j}`, `${n}, fold ${j + 1}`]))} />
      {current === null ? <p className="cv-field"><span>Value</span><span>failed</span></p> : <NumField label="Score (0–1)" value={Number(current)} min={0} max={1} step={0.01} onChange={setValue} width={5} />}
      <button type="button" onClick={() => { if (failed) setScores(s => ({ ...s, C: [s.C[0], s.C[1], lastC] })); else { setLastC(scores.C[2]); setScores(s => ({ ...s, C: [s.C[0], s.C[1], null] })); } }}>{failed ? "Give C's fold 3 a score" : "Mark C's fold 3 failed"}</button>
      <ResetButton onClick={() => { setScores(L08_DEFAULT); setCap(5); setCell('A0'); setLastC('0.90'); }} />
    </FlowControls>
    <FlowReadout>{r.choice ? <>Decision: <strong>{r.choice.name}</strong>, mean accuracy <strong>{r.choice.mean.toString()}</strong> = {fmt(r.choice.mean.value, 4)}.</> : <>Decision: <strong>refused</strong>, no candidate is eligible.</>} {r.rows.map(row => `${row.name}: ${row.reason}`).join('; ')}.</FlowReadout>
  </FlowLab>;
}

export const experimentDrawings = { D27, D28, D29, L08 };

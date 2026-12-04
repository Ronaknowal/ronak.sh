import React, { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Panels, Panel, Key, Source, NumField, TextField, Select, Toggle, ResetButton, Table, tw, widest, roleFill, tint, wrapText } from './CvPrimitives.jsx';
import { packCells } from './CvFoundationFigures.jsx';
import { RECORDS, timeMask, parseIndexList } from './cv-models.js';

/* ---------- D09: what stratification preserves ---------- */
function D09() {
  const positives = [1, 5, 9], subjects = ['A', 'A', 'B', 'B', 'C', 'C', 'D', 'D', 'E', 'E', 'F', 'F'];
  return <Figure id="D09" name="Twelve rows with three positives allocated one per held fold, beside five folds that two positives cannot all reach">
    <Draw label="Twelve rows, positives at IDs 1, 5 and 9, held masks 0 to 3, 4 to 7 and 8 to 11 each containing one positive; each row also carries its subject letter" layout={(w, fs) => {
      const lab = tw('subject', fs) + 10, cell = Math.min(fs * 2.4, (w - lab) / 12);
      return { lab, cell, height: fs * 1.4 + cell * 2 + fs * 5 };
    }}>{(L, tools) => {
      const { fs } = tools, y0 = fs * 1.4, c = L.cell;
      return <g>
        {subjects.map((s, i) => <T key={i} x={L.lab + i * c + c / 2} y={fs * 1.05} size={fs} anchor="middle" fill={C.muted}>{i}</T>)}
        <T x={0} y={y0 + c / 2 + fs * 0.35} size={fs} fill={C.muted}>label</T>
        <T x={0} y={y0 + c * 1.5 + 4 + fs * 0.35} size={fs} fill={C.muted}>subject</T>
        {subjects.map((s, i) => <g key={i}><Cell x={L.lab + i * c} y={y0} w={c - 2} h={c} size={fs} text={positives.includes(i) ? '1' : '0'} fill={positives.includes(i) ? tint(C.peach, 0.55) : 'none'} />
          <Cell x={L.lab + i * c} y={y0 + c + 4} w={c - 2} h={c} size={fs} text={s} fill={tint(C.cyan, 0.12)} /></g>)}
        {[0, 1, 2].map(f => { const x1 = L.lab + f * 4 * c, x2 = x1 + 4 * c - 4, y = y0 + 2 * c + 10; return <g key={f}><path d={`M${x1},${y}v6H${x2}v-6`} fill="none" stroke={C.V} strokeWidth="2" /><T x={(x1 + x2) / 2} y={y + 6 + fs * 1.2} size={fs} anchor="middle" fill={C.V}>{`fold ${f + 1}`}</T><T x={(x1 + x2) / 2} y={y + 6 + fs * 2.65} size={fs} anchor="middle" fill={C.muted}>1 positive</T></g>; })}
      </g>;
    }}</Draw>
    <h4>Two positives, five held folds</h4>
    <Draw label="Five held folds; only two can receive one of the two positives, so at least three folds have none" layout={(w, fs) => ({ height: fs * 5.2 })}>{(L, tools) => {
      const { fs, w } = tools, bw = (w - 16) / 5;
      return <g>{[0, 1, 2, 3, 4].map(f => <g key={f}><rect x={f * (bw + 4)} y={fs * 0.2} width={bw} height={fs * 2.4} fill={tint(C.V, 0.12)} stroke={C.V} />
        <T x={f * (bw + 4) + bw / 2} y={fs * 1.75} size={fs} anchor="middle" fill={f < 2 ? C.peach : C.muted}>{f < 2 ? 'positive' : 'none'}</T>
        <T x={f * (bw + 4) + bw / 2} y={fs * 4.1} size={fs} anchor="middle" fill={C.muted}>{`fold ${f + 1}`}</T></g>)}</g>;
    }}</Draw>
    <Source>Constructed example. Stratification balances the labels; the subject letters show that two rows of one subject still travel together or apart regardless of class balance.</Source>
  </Figure>;
}

/* ---------- subject lanes on a day axis (D10, L03a) ---------- */
const SHAPE = { A: 'circle', B: 'square', C: 'triangle' };
function Mark({ x, y, subject, fill, stroke }) {
  if (SHAPE[subject] === 'square') return <rect x={x - 6} y={y - 6} width={12} height={12} fill={fill} stroke={stroke} strokeWidth="2" />;
  if (SHAPE[subject] === 'triangle') return <path d={`M${x},${y - 7}L${x + 7},${y + 6}L${x - 7},${y + 6}Z`} fill={fill} stroke={stroke} strokeWidth="2" />;
  return <circle cx={x} cy={y} r={6.5} fill={fill} stroke={stroke} strokeWidth="2" />;
}
function SubjectLanes({ roles, decision, label }) {
  return <Draw label={label} layout={(w, fs) => ({ height: fs * 1.2 + 3 * fs * 2.8 + fs * 2.4 })}>{(L, tools) => {
    const { fs, w } = tools, lab = tw('subject A', fs) + 12, X = d => lab + 8 + d / 10 * (w - lab - 20), laneY = k => fs * 1.2 + k * fs * 2.8 + fs * 1.6, axisY = laneY(2) + fs * 1.4;
    return <g>
      {['A', 'B', 'C'].map((s, k) => <g key={s}><T x={0} y={laneY(k) + fs * 0.35} size={fs} fill={C.muted}>{`subject ${s}`}</T><line x1={lab} x2={w - 4} y1={laneY(k)} y2={laneY(k)} stroke={C.faint} strokeDasharray="2 4" /></g>)}
      {decision !== undefined && <line x1={X(decision)} x2={X(decision)} y1={fs * 0.6} y2={axisY} stroke={C.amber} strokeWidth="2" strokeDasharray="6 4" />}
      <line x1={X(0)} x2={X(10)} y1={axisY} y2={axisY} stroke={C.faint} />
      {[0, 2, 4, 6, 8, 10].map(d => <g key={d}><line x1={X(d)} x2={X(d)} y1={axisY} y2={axisY + 4} stroke={C.faint} /><T x={X(d)} y={axisY + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{d}</T></g>)}
      {RECORDS.map(r => { const k = ['A', 'B', 'C'].indexOf(r.subject), role = roles[r.id], col = role === 'T' ? C.T : role === 'V' ? C.V : C.neutral;
        return <g key={r.id}><Mark x={X(r.event)} y={laneY(k)} subject={r.subject} fill={role === 'none' ? 'none' : tint(col, 0.6)} stroke={col} />
          <T x={X(r.event) + 10} y={laneY(k) - 8} size={fs} fill={col}>{`${r.id}`}</T></g>; })}
    </g>;
  }}</Draw>;
}
function D10() {
  const newPerson = Object.fromEntries(RECORDS.map(r => [r.id, r.subject === 'A' ? 'V' : 'T']));
  const later = { 0: 'T', 1: 'T', 2: 'T', 3: 'V', 4: 'none', 5: 'none' };
  return <Figure id="D10" name="Two requests on the same six records: hold a whole new person, or hold a later record of a known person">
    <Panels min={20}>
      <Panel title="New person: all of subject A held"><SubjectLanes roles={newPerson} label="Subject A's records 0, 2 and 3 are held; B's 1 and 4 and C's 5 train" /></Panel>
      <Panel title="Known person, later record: decision at day 5"><SubjectLanes roles={later} decision={5} label="Decision line at day 5: A's record 3 at day 5 is held; records 0, 1 and 2 before it train; records 4 and 5 lie in the future" /></Panel>
    </Panels>
    <Key items={[[C.T, 'trains'], [C.V, 'held for assessment'], [C.neutral, 'not yet available'], [C.amber, 'decision time', 'line']]} />
    <Source>Constructed example; days on the axis. Shape names the subject: ● A, ■ B, ▲ C.</Source>
  </Figure>;
}

/* ---------- event and label clocks (D11, L03b) ---------- */
function Clocks({ delay, decision, label }) {
  const rows = timeMask({ decision, delay, heldId: RECORDS.find(r => r.event === decision)?.id ?? null });
  return <Draw label={label} layout={(w, fs) => ({ height: fs * 12 })}>{(L, tools) => {
    const { fs, w } = tools, m = fs * 1.2, maxDay = 16, X = d => m + d / maxDay * (w - 2 * m);
    const eY = fs * 3.2, aY = fs * 6.6, axisY = fs * 8.8;
    return <g>
      <T x={0} y={fs * 1.1} size={fs} fill={C.muted}>{`events (top) and label arrivals (bottom), delay ${delay}`}</T>
      <line x1={X(0)} x2={X(maxDay)} y1={eY} y2={eY} stroke={C.faint} strokeDasharray="2 4" />
      <line x1={X(0)} x2={X(maxDay)} y1={aY} y2={aY} stroke={C.faint} strokeDasharray="2 4" />
      <line x1={X(decision)} x2={X(decision)} y1={eY - 8} y2={aY + 8} stroke={C.amber} strokeWidth="2" strokeDasharray="6 4" />
      {rows.map(r => { const col = r.trains ? C.T : r.reasons.includes('held') ? C.V : C.neutral; return <g key={r.id}>
        <Arrow x1={X(r.event)} y1={eY + 7} x2={X(r.arrival)} y2={aY - 8} colour={col === C.neutral ? C.line : col} tools={tools} />
        <circle cx={X(r.event)} cy={eY} r={6} fill={r.trains ? C.T : 'none'} stroke={col} strokeWidth="2" />
        <T x={X(r.event)} y={eY - 10} size={fs} anchor="middle" fill={col}>{`${r.id}`}</T>
        <rect x={X(r.arrival) - 6} y={aY - 6} width={12} height={12} fill={r.trains ? C.T : 'none'} stroke={col} strokeWidth="2" />
        <T x={X(r.arrival)} y={aY + 8 + fs} size={fs} anchor="middle" fill={col}>{`${r.id}`}</T></g>; })}
      <line x1={X(0)} x2={X(maxDay)} y1={axisY} y2={axisY} stroke={C.faint} />
      {Array.from({ length: maxDay / 2 + 1 }, (_, i) => i * 2).map(d => <g key={d}><line x1={X(d)} x2={X(d)} y1={axisY} y2={axisY + 4} stroke={C.faint} /><T x={X(d)} y={axisY + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{d}</T></g>)}
      <T x={w} y={axisY + fs * 2.8} size={fs} anchor="end" fill={C.muted}>day</T>
    </g>;
  }}</Draw>;
}
const clockRows = (delay, decision) => timeMask({ decision, delay, heldId: RECORDS.find(r => r.event === decision)?.id ?? null }).map(r => [r.id, r.event, r.arrival, r.trains ? 'trains' : r.reasons.join(', ')]);
function D11() {
  return <Figure id="D11" name="Event times and label-arrival times for six records, with a decision at day 5, at delays 3 and 4">
    <Clocks delay={3} decision={5} label="Delay 3: events at days 0, 1, 2, 5, 8, 9 arrive as labels at 3, 4, 5, 8, 11, 12. With the decision at day 5, IDs 0, 1 and 2 train: event before 5 and label by 5." />
    <Clocks delay={4} decision={5} label="Delay 4: labels arrive at 4, 5, 6, 9, 12, 13. ID 2's label arrives at day 6, after the decision, so only IDs 0 and 1 train." />
    <Table caption="Delay 4, decision at day 5: event, arrival and verdict per ID" headers={['ID', 'Event day', 'Label day', 'Verdict']} rows={clockRows(4, 5)} />
    <h4>Row positions are not days</h4>
    <Draw label="Rows 0 to 5 are equally spaced positions, but their days are 0, 1, 2, 5, 8 and 9; a gap of one row can be one day or three" layout={(w, fs) => ({ height: fs * 5.4 })}>{(L, tools) => {
      const { fs, w } = tools, cw = (w - 10) / 6;
      return <g>{RECORDS.map((r, i) => <g key={i}><Cell x={i * cw} y={fs * 0.2} w={cw - 3} h={fs * 2} size={fs} text={`row ${i}`} /><T x={i * cw + cw / 2} y={fs * 3.6} size={fs} anchor="middle" fill={C.muted}>{`day ${r.event}`}</T></g>)}</g>;
    }}</Draw>
    <Key items={[[C.T, 'trains'], [C.V, 'the assessed event'], [C.neutral, 'excluded'], [C.amber, 'decision at day 5', 'line']]} />
    <Source>Constructed example; split_information_contracts.py prints the same masks. A label arriving exactly at the decision is allowed.</Source>
  </Figure>;
}

/* ---------- per-ID mask bands (D12, L03c) ---------- */
function MaskBands({ heldSubject, delay, decision = 5, label }) {
  const rows = timeMask({ decision, delay, heldId: heldSubject === 'A' ? 3 : null, heldSubject });
  return <Draw label={label} layout={(w, fs) => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, rowH = fs * 1.8;
    let y = 0;
    const out = rows.map(r => {
      const head = `ID ${r.id} · subject ${r.subject} · event ${r.event}, label ${r.arrival}`;
      const cells = [[`not subject ${heldSubject}`, r.subject !== heldSubject], [`event < ${decision}`, r.event < decision], [`label ≤ ${decision}`, r.arrival <= decision]].map(([t, ok]) => ({ text: `${t} ${ok ? '✓' : '✗'}`, ok, w: tw(`${t} ✓`, fs) + 14 }));
      const packed = packCells(cells, w, 0, rowH, 5);
      const verdict = wrapText(r.trains ? 'trains' : `excluded: ${r.reasons.join('; ')}`, w, fs);
      const y0 = y;
      y += fs * 1.3 + packed.height + 4 + verdict.length * fs * 1.3 + fs * 1.1;
      return <g key={r.id}>
        <T x={0} y={y0 + fs} size={fs} fill={r.trains ? C.T : C.text} weight="600">{head}</T>
        {packed.cells.map((c, i) => <Cell key={i} x={c.x} y={y0 + fs * 1.3 + c.line * (rowH + 5)} w={c.w} h={rowH} size={fs} text={c.text} textFill={c.ok ? C.text : C.red} fill={c.ok ? tint(C.T, 0.14) : 'none'} />)}
        {verdict.map((line, i) => <T key={i} x={0} y={y0 + fs * 1.3 + packed.height + 4 + (i + 1) * fs * 1.2} size={fs} fill={r.trains ? C.T : C.muted}>{line}</T>)}
      </g>;
    });
    L.height = y;
    return out;
  }}</Draw>;
}
function D12() {
  return <Figure id="D12" name="Group and time masks intersected for the six records: only ID 1 may train">
    <MaskBands heldSubject="A" delay={3} label="For each ID: whether its subject differs from the held subject A, whether its event is before day 5, whether its label has arrived by day 5, and the verdict. Only ID 1 passes all three." />
    <Source>Constructed example; split_information_contracts.py prints the same reasons. The group rule alone would allow IDs 1, 4 and 5; the time rule alone, IDs 0, 1 and 2; both together, only ID 1.</Source>
  </Figure>;
}

/* ---------- incidence matrices (D13, L04a) ---------- */
function Incidence({ plans, n = 8, label }) {
  return <Draw label={label} layout={(w, fs) => {
    const lab = tw('split 4', fs) + 10, cell = Math.max(fs * 1.6, Math.min(fs * 2.4, 36 * (fs / 13), (w - lab) / n));
    let h = 0;
    plans.forEach(p => { h += (p.title ? fs * 1.5 : 0) + fs * 1.4 + p.splits.length * (cell + 3) + cell + fs * 1.4; });
    return { lab, cell, height: h };
  }}>{(L, tools) => {
    const { fs } = tools, c = L.cell;
    let y = 0;
    return plans.map((p, k) => {
      const y0 = y, coverage = Array.from({ length: n }, (_, i) => p.splits.filter(s => s.held.includes(i)).length);
      y += (p.title ? fs * 1.5 : 0) + fs * 1.4 + p.splits.length * (c + 3) + c + fs * 1.4;
      const top = y0 + (p.title ? fs * 1.5 : 0);
      return <g key={k}>
        {p.title && <T x={0} y={y0 + fs} size={fs} weight="600">{p.title}</T>}
        {Array.from({ length: n }, (_, i) => <T key={i} x={L.lab + i * c + c / 2} y={top + fs} size={fs} anchor="middle" fill={C.muted}>{i}</T>)}
        {p.splits.map((s, j) => <g key={j}><T x={0} y={top + fs * 1.4 + j * (c + 3) + c / 2 + fs * 0.35} size={fs} fill={C.muted}>{`split ${j + 1}`}</T>
          {Array.from({ length: n }, (_, i) => { const role = s.held.includes(i) ? 'V' : s.train.includes(i) ? 'T' : null; return <Cell key={i} x={L.lab + i * c} y={top + fs * 1.4 + j * (c + 3)} w={c - 2} h={c} size={fs} text={role || ''} fill={role ? roleFill(role, role === 'V' ? 0.5 : 0.22) : 'none'} hatch={role ? undefined : tools.hatch} />; })}</g>)}
        <T x={0} y={top + fs * 1.4 + p.splits.length * (c + 3) + c / 2 + fs * 0.35} size={fs} fill={C.amber}>held</T>
        {coverage.map((v, i) => <Cell key={i} x={L.lab + i * c} y={top + fs * 1.4 + p.splits.length * (c + 3)} w={c - 2} h={c} size={fs} text={String(v)} stroke={v === 1 ? C.faint : C.amber} textFill={v === 1 ? C.text : C.amber} />)}
      </g>;
    });
  }}</Draw>;
}
const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const FORWARD = [{ train: R(0, 3), held: [4, 5] }, { train: R(0, 5), held: [6, 7] }];
function D13() {
  const partition = [[0, 1], [2, 3], [4, 5], [6, 7]].map(h => ({ held: h, train: R(0, 7).filter(i => !h.includes(i)) }));
  const repeated = [...partition, ...[[0, 4], [1, 5], [2, 6], [3, 7]].map(h => ({ held: h, train: R(0, 7).filter(i => !h.includes(i)) }))];
  const predefined = [{ train: [0, 1, 4, 5], held: [2, 3] }, { train: [0, 1, 2, 3], held: [4, 5] }];
  const [open, setOpen] = useState(false);
  const pairs = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pairs.push([a, b]);
  const lpo = pairs.map(h => ({ held: h, train: R(0, 4).filter(i => !h.includes(i)) }));
  return <Figure id="D13" name="Incidence matrices for four split plans with each row's held count">
    <Incidence plans={[{ title: 'A partition: four held pairs', splits: partition }, { title: 'A repeated partition: two partitions', splits: repeated }, { title: 'A forward plan', splits: FORWARD }, { title: 'A predefined split that leaves rows 6 and 7 out', splits: predefined }]} label="Four plans on source rows 0 to 7. A partition holds every row once; the repeated partition holds every row twice; the forward plan never holds rows 0 to 3; the predefined split never uses rows 6 and 7. The bottom line of each plan counts each row's held turns." />
    <h4>Leave-two-out on five rows: 10 splits, each row held 4 times</h4>
    <Incidence plans={[{ splits: open ? lpo : lpo.slice(0, 3) }]} n={5} label={`Leave-two-out on rows 0 to 4: ${open ? 'all 10 splits' : 'the first 3 of 10 splits'}${open ? '; every row is held 4 times' : ''}`} />
    <p className="cv-excerpt"><span>{open ? 'All 10 splits shown; each row is held 4 times.' : 'Showing 3 of 10 splits; held counts above cover the splits shown.'}</span> <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show the first 3' : 'Show all 10'}</button></p>
    <Key items={[[C.T, 'T: trains in this split'], [C.V, 'V: held in this split'], [C.neutral, 'not used by this split', 'hatch'], [C.amber, 'held count other than 1']]} />
    <Source>Exact calculation.</Source>
  </Figure>;
}

/* ---------- D14: one prediction per row? ---------- */
function D14() {
  const preds = [null, null, null, null, 0, 1, 1, 1], ys = [0, 0, 0, 0, 0, 1, 1, 1], cov = [0, 0, 0, 0, 1, 1, 1, 1], fit = [null, null, null, null, '0–3', '0–3', '0–5', '0–5'];
  return <Figure id="D14" name="The forward plan's prediction table: rows 0 to 3 have no held-out prediction">
    <Draw label="Eight rows with x, target, prediction, held count and the fit IDs behind each prediction. Rows 0 to 3 show an absent prediction and held count 0; rows 4 to 7 carry the example predictions 0, 1, 1, 1 and are the aligned rows kept downstream." layout={(w, fs) => {
      const heads = ['ID', 'x', 'y', 'pred.', 'held', 'fit on'], cw = Math.max(...heads.map(h => tw(h, fs)), tw('absent', fs), tw('0–5', fs)) + 12;
      const total = cw * 6 + 5 * 3, bracket = fs * 1.6;
      return { heads, cw: Math.min(cw, (w - bracket) / 6 - 3), bracket, height: fs * 1.8 + 8 * (fs * 1.9 + 3) + fs * 2.6 };
    }}>{(L, tools) => {
      const { fs } = tools, rowH = fs * 1.9, x0 = L.bracket, y0 = fs * 1.8;
      return <g>
        {L.heads.map((h, j) => <T key={h} x={x0 + j * (L.cw + 3) + L.cw / 2} y={fs * 1.2} size={fs} anchor="middle" fill={C.muted}>{h}</T>)}
        {preds.map((p, i) => { const y = y0 + i * (rowH + 3), cells = [String(i), String(i), String(ys[i]), p === null ? 'absent' : String(p), String(cov[i]), fit[i] ?? 'absent'];
          return <g key={i}>{cells.map((t, j) => <Cell key={j} x={x0 + j * (L.cw + 3)} y={y} w={L.cw} h={rowH} size={fs} text={t} hatch={(j === 3 || j === 5) && p === null ? tools.hatch : undefined} fill={j === 3 && p !== null ? tint(C.V, 0.25) : 'none'} textFill={j === 4 && !cov[i] ? C.amber : C.text} />)}</g>; })}
        <path d={`M${x0 - 6},${y0 + 4 * (rowH + 3)}H${x0 - fs * 1.1}V${y0 + 8 * (rowH + 3) - 3}H${x0 - 6}`} fill="none" stroke={C.amber} strokeWidth="2" />
        <T x={0} y={y0 + 8 * (rowH + 3) + fs * 1.4} size={fs} fill={C.amber}>kept together: IDs 4–7 in x, y and pred.</T>
      </g>;
    }}</Draw>
    <Source>Constructed example: the predictions 0, 1, 1, 1 show alignment only; no model produced them. In a full partition every row would instead have exactly one prediction and held count 1.</Source>
  </Figure>;
}

/* ---------- D15 and L04b: local positions and their return map ---------- */
const OUTER = [1, 3, 5, 7, 9, 11, 13, 15], OUTER_Y = OUTER.map(x => (x < 8 ? 0 : 1));
function ReturnMap({ held, label }) {
  return <Draw label={label} layout={(w, fs) => {
    const lab = tw('targets', fs) + 10, slot = Math.min(fs * 3.1, (w - lab) / 8);
    return { lab, slot, height: fs * 1.4 + slot * 3 + fs * 3.4 + fs * 1.4 };
  }}>{(L, tools) => {
    const { fs } = tools, s = L.slot, yLocal = fs * 1.4, ySource = yLocal + s + fs * 2.6, yTarget = ySource + s + 6;
    return <g>
      <T x={0} y={yLocal + s / 2 + fs * 0.35} size={fs} fill={C.muted}>local</T>
      <T x={0} y={ySource + s / 2 + fs * 0.35} size={fs} fill={C.muted}>source</T>
      <T x={0} y={yTarget + s / 2 + fs * 0.35} size={fs} fill={C.muted}>targets</T>
      {OUTER.map((id, i) => { const isHeld = held.includes(i), x = L.lab + i * s;
        return <g key={i}>
          <Cell x={x} y={yLocal} w={s - 4} h={s} size={fs} text={String(i)} fill={isHeld ? roleFill('V', 0.5) : 'none'} />
          {isHeld && <Arrow x1={x + (s - 4) / 2} y1={yLocal + s + 2} x2={x + (s - 4) / 2} y2={ySource - 2} colour={C.V} tools={tools} />}
          <Cell x={x} y={ySource} w={s - 4} h={s} size={fs} text={String(id)} fill={isHeld ? roleFill('V', 0.5) : roleFill('T', 0.18)} />
          <Cell x={x} y={yTarget} w={s - 4} h={s} size={fs} text={String(OUTER_Y[i])} fill={isHeld ? roleFill('V', 0.3) : 'none'} />
        </g>; })}
      <T x={L.lab} y={yTarget + s + fs * 1.4} size={fs} fill={C.muted}>a local position 8 has no slot: out of range</T>
    </g>;
  }}</Draw>;
}
function D15() {
  return <Figure id="D15" name="Local positions 0 to 7 of the outer training subset mapped back to source IDs">
    <ReturnMap held={[0, 2, 4, 6]} label="Local positions 0 to 7 above the outer training source IDs 1, 3, 5, 7, 9, 11, 13, 15. The held local positions 0, 2, 4, 6 point down to sources 1, 5, 9, 13; the targets below follow the same order." />
    <Source>Constructed example. Applying 0, 2, 4, 6 directly to the full table would select sources 0, 2, 4, 6 instead, rows that belong to the protected assessment here.</Source>
  </Figure>;
}

/* ---------- L03a, L03b, L03c ---------- */
function L03a() {
  const [subject, setSubject] = useState('A');
  const roles = Object.fromEntries(RECORDS.map(r => [r.id, r.subject === subject ? 'V' : 'T']));
  const held = RECORDS.filter(r => r.subject === subject).map(r => r.id), train = RECORDS.filter(r => r.subject !== subject).map(r => r.id);
  return <FlowLab id="cv-lab-new-person" label="Hold out one whole subject">
    <SubjectLanes roles={roles} label={`Subject ${subject} held: records ${held.join(', ')}; training records ${train.join(', ')}`} />
    <FlowControls><div className="cv-group" role="group" aria-label="Held subject"><span className="cv-group-label">held subject</span>{['A', 'B', 'C'].map(s => <Toggle key={s} pressed={subject === s} onClick={() => setSubject(s)}>{s}</Toggle>)}</div><ResetButton onClick={() => setSubject('A')} /></FlowControls>
    <FlowReadout>Held IDs <strong>{held.join(', ')}</strong>; training IDs <strong>{train.join(', ')}</strong>.</FlowReadout>
  </FlowLab>;
}
function L03b() {
  const [decision, setDecision] = useState(5), [delay, setDelay] = useState(3);
  const rows = timeMask({ decision, delay, heldId: RECORDS.find(r => r.event === decision)?.id ?? null }), permitted = rows.filter(r => r.trains).map(r => r.id);
  return <FlowLab id="cv-lab-clocks" label="Move the decision time and the label delay">
    <Clocks delay={delay} decision={decision} label={`Decision at day ${decision}, delay ${delay}: permitted training IDs ${permitted.join(', ') || 'none'}`} />
    <FlowControls>
      <NumField label="Decision day (0–10)" value={decision} min={0} max={10} onChange={v => setDecision(Math.round(v))} width={3} />
      <NumField label="Label delay in days (0–6)" value={delay} min={0} max={6} onChange={v => setDelay(Math.round(v))} width={3} />
      <ResetButton onClick={() => { setDecision(5); setDelay(3); }} />
    </FlowControls>
    <FlowReadout>Permitted training IDs: <strong>{permitted.length ? permitted.join(', ') : 'none'}</strong>.</FlowReadout>
    <Table caption="Every ID with its event, label arrival and verdict" headers={['ID', 'Event day', 'Label day', 'Verdict']} rows={clockRows(delay, decision)} />
  </FlowLab>;
}
function L03c() {
  const [subject, setSubject] = useState('A'), [delay, setDelay] = useState(3);
  const rows = timeMask({ decision: 5, delay, heldId: subject === 'A' ? 3 : null, heldSubject: subject }), permitted = rows.filter(r => r.trains).map(r => r.id);
  return <FlowLab id="cv-lab-joint" label="Hold a subject and respect the clock together">
    <MaskBands heldSubject={subject} delay={delay} label={`Subject ${subject} held, decision at day 5, delay ${delay}: ${permitted.length ? `IDs ${permitted.join(', ')} may train` : 'no legal training rows'}`} />
    <FlowControls>
      <div className="cv-group" role="group" aria-label="Held subject"><span className="cv-group-label">held subject</span>{['A', 'B', 'C'].map(s => <Toggle key={s} pressed={subject === s} onClick={() => setSubject(s)}>{s}</Toggle>)}</div>
      <NumField label="Label delay in days (0–6)" value={delay} min={0} max={6} onChange={v => setDelay(Math.round(v))} width={3} />
      <ResetButton onClick={() => { setSubject('A'); setDelay(3); }} />
    </FlowControls>
    <FlowReadout>Decision at day 5. Permitted IDs: <strong>{permitted.length ? permitted.join(', ') : 'no legal training rows'}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ---------- L04a: coverage from editable split lists ---------- */
const L04_DEFAULT = [{ train: '0, 1, 2, 3', held: '4, 5' }, { train: '0, 1, 2, 3, 4, 5', held: '6, 7' }, { train: '', held: '' }, { train: '', held: '' }];
function L04a() {
  const [splits, setSplits] = useState(L04_DEFAULT), [which, setWhich] = useState(0);
  const parsed = splits.map(s => ({ train: parseIndexList(s.train, 8), held: parseIndexList(s.held, 8) }));
  let error = null;
  parsed.forEach((p, j) => {
    if (error) return;
    if (p.train.error) error = `Split ${j + 1} training list: ${p.train.error}.`;
    else if (p.held.error) error = `Split ${j + 1} held list: ${p.held.error}.`;
    else if (p.train.values.some(v => p.held.values.includes(v))) error = `Split ${j + 1}: a row cannot both train and be held.`;
  });
  const plans = error ? [] : parsed.map(p => ({ train: p.train.values, held: p.held.values })).filter(p => p.held.length || p.train.length);
  const coverage = Array.from({ length: 8 }, (_, i) => plans.filter(s => s.held.includes(i)).length), once = coverage.every(c => c === 1);
  const covered = coverage.map((c, i) => [c, i]).filter(([c]) => c > 0).map(([, i]) => i);
  const set = (field, v) => setSplits(ss => ss.map((s, j) => (j === which ? { ...s, [field]: v } : s)));
  return <FlowLab id="cv-lab-coverage" label="Edit the split lists and count held turns">
    {error ? <p className="cv-refusal" role="alert">{error} The last valid coverage is withdrawn until the lists are valid.</p>
      : <Incidence plans={[{ splits: plans.length ? plans : [{ train: [], held: [] }] }]} label={`Incidence of ${plans.length} splits; held counts ${coverage.join(', ')}`} />}
    <FlowControls>
      <Select label="Split" value={String(which)} onChange={v => setWhich(Number(v))} options={[0, 1, 2, 3].map(j => [String(j), `split ${j + 1}`])} />
      <TextField label={`Split ${which + 1} training rows`} value={splits[which].train} onChange={v => set('train', v)} width={14} />
      <TextField label={`Split ${which + 1} held rows`} value={splits[which].held} onChange={v => set('held', v)} width={8} />
      <ResetButton onClick={() => { setSplits(L04_DEFAULT); setWhich(0); }} />
    </FlowControls>
    {!error && <FlowReadout>Held counts <strong>[{coverage.join(', ')}]</strong>: {once ? 'every row is held exactly once, so one prediction per row is possible.' : 'not every row is held exactly once, so this plan cannot fill a one-prediction-per-row table.'}</FlowReadout>}
    {!error && <Table caption="Covered rows, kept aligned by ID" headers={['ID', 'x', 'y', 'Held turns', 'Example prediction']} rows={covered.map(i => [i, i, i < 5 ? 0 : 1, coverage[i], i >= 4 && coverage[i] === 1 ? `${[0, 1, 1, 1][i - 4]} (constructed)` : '—'])} />}
  </FlowLab>;
}
function L04b() {
  const [text, setText] = useState('0, 2, 4, 6');
  const parsed = parseIndexList(text, 8);
  return <FlowLab id="cv-lab-mapping" label="Map inner local positions back to source IDs">
    {parsed.error ? <p className="cv-refusal" role="alert">Refused: {parsed.error}. Local positions run from 0 to 7, each at most once.</p>
      : <ReturnMap held={parsed.values} label={`Local positions ${parsed.values.join(', ') || 'none'} map to source IDs ${parsed.values.map(p => OUTER[p]).join(', ') || 'none'}`} />}
    <FlowControls><TextField label="Inner held local positions (0–7)" value={text} onChange={setText} width={12} /><ResetButton onClick={() => setText('0, 2, 4, 6')} /></FlowControls>
    {!parsed.error && <FlowReadout>Local <strong>[{parsed.values.join(', ')}]</strong> → source IDs <strong>[{parsed.values.map(p => OUTER[p]).join(', ')}]</strong>; targets <strong>[{parsed.values.map(p => OUTER_Y[p]).join(', ')}]</strong>.</FlowReadout>}
  </FlowLab>;
}

export const splitDrawings = { D09, D10, D11, D12, D13, D14, D15, L03a, L03b, L03c, L04a, L04b };

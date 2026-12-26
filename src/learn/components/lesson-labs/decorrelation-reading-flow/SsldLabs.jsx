import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, R, T, fixed, ink } from './SsldShared.jsx';
import { DESK, FUNCTIONS, KINDS, OFFS, ORDER, STORE, WIDTHS, barlowParts, bestOutputs, cards, crossTable, directionsOfTwo } from '../../../data/decorrelation-model.js';

/* Labs of the lesson on Barlow Twins and VICReg. */

/** A drawn suitcase of the exact office: family colour, tall or wide, with or without a belt. */
export function Case({ x, y, k, size = 1 }) {
  const w = (k.shape > 0 ? 11 : 17) * size, h = (k.shape > 0 ? 16 : 11) * size, c = k.colour > 0 ? ink.blue : ink.amber;
  return <g><R x={x - 3 * size} y={y - h / 2 - 3 * size} w={6 * size} h={4 * size} c={ink.neutral} sw={1.2} r={1} />
    <R x={x - w / 2} y={y - h / 2} w={w} h={h} c={c} fill={c} o={0.55} sw={1.4} r={1.5} />
    {k.belt > 0 && <R x={x - w / 2} y={y - 1.7 * size} w={w} h={3.4 * size} c={ink.text} fill={ink.text} o={1} sw={0.6} r={0} />}</g>;
}
/** A number in a box; the darker the ground, the closer to 0. */
export function Cell({ x, y, w, h, v, digits = 1, top = 1.6 }) {
  return <g><R x={x} y={y} w={w} h={h} c={ink.line} fill={v < 0 ? ink.muted : ink.text} o={Math.min(0.42, 0.42 * Math.abs(v) / top)} r={0} sw={0.8} />
    <T x={x + w / 2} y={y + h / 2 + 3.7} c={ink.text}>{fixed(v, digits)}</T></g>;
}

/* ------------------------------------------------------- 1. three rules */
const RULES = [['match', 'cards must match'], ['vary', 'every box must vary'], ['unlike', 'no two boxes alike']];
const WHAT = {
  '000': 'No rule at all: the boxes hold whatever the clerks started with.',
  100: 'Every card is the same, so every pair matches. All rules that are on are satisfied, and the cards are useless.',
  '010': 'Every box varies, but nobody asked that the two cards match. The boxes hold accidental mixtures.',
  '001': 'No two boxes move together. Nothing asks them to mean anything.',
  110: 'Every box varies and matches as well as a box can. All four ask the same question: the colour.',
  101: 'Two equal columns of zeros have nothing in common, so the third rule does not stop this either.',
  '011': 'Four different boxes that all vary. But the two cards of one case often disagree, because agreement counts for nothing.',
  111: 'Four different questions that two photographs mostly answer alike. Boxes 3 and 4 share colour and shape between them; the less reliable boxes 1 and 2 are turned down.',
};
export function RulesLab() {
  const [on, setOn] = useState({ match: true, vary: true, unlike: true });
  const state = cards(on.match, on.vary, on.unlike), name = `${Number(on.match)}${Number(on.vary)}${Number(on.unlike)}`;
  return <FlowLab id="ssld-rules-lab" label="Which cards are best when a rule is missing?">
    <Canvas max={300} height={221} label={`Rules that are on: ${RULES.filter(([k]) => on[k]).map(([, t]) => t).join(', ') || 'none'}. Spread of the four boxes: ${state.boxes.map(b => fixed(b.spread, 2)).join(', ')}. Agreement of the two cards: ${state.boxes.map(b => fixed(b.same, 2)).join(', ')}. Directions: ${fixed(state.directions, 1)}.`}>
      {E => { const x0 = 74, w = (E - x0 - 2) / 4; return <g>
        {[0, 1, 2, 3].map(j => <T key={j} x={x0 + (j + 0.5) * w} y={11}>{`box ${j + 1}`}</T>)}
        {KINDS.map((k, i) => <g key={i}><Case x={36} y={28 + i * 20} k={k} size={0.86} />{state.values[i].map((v, j) => <Cell key={j} x={x0 + j * w} y={18 + i * 20} w={w} h={20} v={v} />)}</g>)}
        <T x={2} y={194} a="start" c={ink.muted}>spread</T><T x={2} y={212} a="start" c={ink.muted}>agreement</T>
        {state.boxes.map((b, j) => <g key={j}><T x={x0 + (j + 0.5) * w} y={194} c={ink.text} b>{fixed(b.spread, 2)}</T><T x={x0 + (j + 0.5) * w} y={212} c={ink.text} b>{fixed(b.same, 2)}</T></g>)}
      </g>; }}
    </Canvas>
    <FlowControls><div className="flow-choice" role="group" aria-label="Rules">{RULES.map(([key, text]) => <button key={key} type="button" aria-pressed={on[key]} onClick={() => setOn({ ...on, [key]: !on[key] })}>{text}</button>)}</div></FlowControls>
    <FlowReadout><strong>{state.directions < 0.05 ? 'No direction' : `${fixed(state.directions, 1)} ${state.directions < 1.05 ? 'direction' : 'directions'}`} of 4.</strong> {WHAT[name]}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 2. one table */
export function TableLab() {
  const [rows, setRows] = useState({ desk: DESK, store: STORE }), [at, setAt] = useState(['store', 0, 1]);
  const C = crossTable(rows.desk, rows.store), { diagonal, rest } = barlowParts(C), [who, i, j] = at, value = rows[who][i][j];
  const change = v => setRows({ ...rows, [who]: rows[who].map((r, a) => r.map((x, b) => (a === i && b === j ? v : x))) });
  const copy = () => setRows({ desk: rows.desk.map(r => [r[0], r[0]]), store: rows.store.map(r => [r[0], r[0]]) });
  const constant = () => setRows({ desk: rows.desk.map(r => [r[0], 1]), store: rows.store.map(r => [r[0], 1]) });
  const way = directionsOfTwo(rows.desk);
  const flat = [0, 1].filter(q => ['desk', 'store'].some(s => rows[s].every(r => r[q] === rows[s][0][q])));
  return <FlowLab id="ssld-table-lab" label="How do the cards change the table and its loss?">
    <table className="ssld-cards"><caption>What the two clerks wrote. Choose a number, then move the slider.</caption>
      <thead><tr><th scope="col">case</th>{['desk', 'store'].flatMap(s => [1, 2].map(n => <th key={s + n} scope="col">{s}<br />box {n}</th>))}</tr></thead>
      <tbody>{['a', 'b', 'c', 'd'].map((name, r) => <tr key={name}><th scope="row">{name}</th>{['desk', 'store'].flatMap(s => [0, 1].map(q => <td key={s + q}><button type="button" aria-pressed={who === s && i === r && j === q} aria-label={`case ${name}, ${s}, box ${q + 1}`} onClick={() => setAt([s, r, q])}>{fixed(rows[s][r][q], 0)}</button></td>))}</tr>)}</tbody></table>
    <Canvas max={300} height={92} label={`Cross-correlation table: ${C.flat().map(v => fixed(v, 2)).join(', ')}.`}>
      {E => { const w = Math.min(62, (E - 78) / 2), x0 = 72 + (E - 78 - 2 * w) / 2; return <g>
        {[0, 1].map(q => <T key={q} x={x0 + (q + 0.5) * w} y={11}>{`store ${q + 1}`}</T>)}
        {[0, 1].map(p => <g key={p}><T x={x0 - 6} y={38 + p * 36} a="end">{`desk ${p + 1}`}</T>{[0, 1].map(q => <g key={q}><Cell x={x0 + q * w} y={17 + p * 36} w={w} h={36} v={C[p][q]} digits={2} top={1} />{p === q && <R x={x0 + q * w + 2} y={19 + p * 36} w={w - 4} h={32} c={ink.text} sw={2.2} r={0} />}</g>)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name={`Case ${'abcd'[i]}, ${who}, box ${j + 1}`} value={value} min={-3} max={3} step={1} onChange={change} />
      <div className="flow-choice"><button type="button" onClick={copy}>box 2 copies box 1</button><button type="button" onClick={constant}>box 2 always 1</button><button type="button" onClick={() => setRows({ desk: DESK, store: STORE })}>start again</button></div></FlowControls>
    <FlowReadout>Diagonal part {fixed(diagonal, 3)}, off-diagonal part {fixed(rest, 3)}. With weight 0.1 the loss is <strong>{fixed(diagonal + 0.1 * rest, 3)}</strong>. The desk cards use {fixed(way, 2)} {way.toFixed(2) === '1.00' ? 'direction' : 'directions'}.{flat.length > 0 ? ` Box ${flat.map(q => q + 1).join(' and box ')} ${flat.length > 1 ? 'never change on at least one side: their correlations count as 0, and each costs 1.' : 'never changes on at least one side: its correlation counts as 0, and that costs 1.'}` : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 3. width and weight */
const offText = v => String(v).replace(/^0/, '');
export function WidthLab() {
  const [w, setW] = useState(3), [o, setO] = useState(3), d = WIDTHS[w], off = OFFS[o], best = bestOutputs(d, off), strict = off * (d - 1);
  const used = best.use.filter(u => u * d > 0.05).length, copies = d / best.rank;
  return <FlowLab id="ssld-width-lab" label="Which questions fill the boxes?">
    <Canvas max={300} height={7 * 20 + 28} label={`Width ${d}, off-diagonal weight ${off}. Boxes spent on each question: ${FUNCTIONS.map((f, i) => `${f} ${fixed(best.use[i] * d, 1)}`).join(', ')}. ${fixed(best.rank, 1)} directions.`}>
      {E => { const x0 = 108, full = E - x0 - 36; return <g>
        {ORDER.map((q, i) => { const y = 4 + i * 20; return <g key={q}><T x={x0 - 6} y={y + 12} a="end" c={ink.text}>{FUNCTIONS[q]}</T>
          <L plain c={ink.axis} p={[[x0, y], [x0, y + 16]]} /><R x={x0} y={y + 1} w={full * best.use[q]} h={14} c={ink.text} fill={ink.text} o={0.4} r={0} />
          <T x={E - 2} y={y + 12} a="end" c={ink.text}>{fixed(best.use[q] * d, 1)}</T></g>; })}
        <T x={E - 2} y={7 * 20 + 18} a="end" c={ink.muted}>{`boxes spent, of ${d}`}</T></g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Boxes on the card, d" value={w} min={0} max={WIDTHS.length - 1} step={1} onChange={setW} format={i => WIDTHS[i]} />
      <FlowSlider name="Off-diagonal weight" value={o} min={0} max={OFFS.length - 1} step={1} onChange={setO} format={i => offText(OFFS[i])} /></FlowControls>
    <FlowReadout><strong>{fixed(best.rank, 1)} {best.rank < 1.05 ? 'direction' : 'directions'}</strong> in {d} boxes{copies >= 1.5 ? `, so each direction is written about ${Math.round(copies)} times` : ''}. {used === 7 ? 'All seven questions are' : `${used} of the 7 questions ${used === 1 ? 'is' : 'are'}`} in use. Weight × (d − 1) = {strict < 0.1 ? strict.toPrecision(2).replace(/^0/, '0') : fixed(strict, 2)}.</FlowReadout>
  </FlowLab>;
}

import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, L, Mark, R, T, fixed, ink } from './FmfShared.jsx';
import { CELLS, LEAK, SIDE, TUNED } from '../../../data/fm-fewshot-results.js';
import { BELIEVED, CONDITIONS, DIFFERENT, KIND_NAMES, NOTES, labelled, score, tiedOn } from '../../../data/fm-fewshot-model.js';

/* Labs of "Foundation Models as Few-Shot Learners". Each shows a result at
 * once; none trains anything in the page. Lab 1 computes a rule's score from
 * closed arithmetic on the world; the others read the saved runs.
 *
 * Every lab draws rows of the same kind: a name on its own line, a bar under
 * it, the value in a column at the right. A reference line (chance, the floor)
 * is drawn only across the bars, never across a name or a value. */

function Bars({ label, rows, lo = 0, hi = 1, mark, markName }) {
  return <Canvas label={label} height={22 + rows.length * 30} max={300}>
    {E => {
      const x0 = 2, x1 = E - 36, xs = v => x0 + (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * (x1 - x0);
      return <g>
        {mark === undefined ? null : <T x={Math.max(x0 + 3 * markName.length + 1, xs(mark))} y={11} c={ink.muted}>{markName}</T>}
        {rows.map(({ name, value, c, worlds, hollow, text }, i) => {
          const r = 16 + i * 30;
          return <g key={name}>
            <T x={2} y={r + 10} a="start" c={c}>{name}</T>
            {value === null ? <T x={2} y={r + 23} a="start" c={ink.muted}>{text}</T> : <g>
              <R x={x0} y={r + 14} w={Math.max(1, xs(value) - x0)} h={11} c={c} fill={hollow ? ink.ground : c} o={hollow ? 1 : 0.42} dash={hollow ? '4 3' : undefined} />
              {mark === undefined ? null : <L plain c={ink.truth} dash="2 4" p={[[xs(mark), r + 12], [xs(mark), r + 27]]} />}
              {(worlds ?? []).map((v, w) => <Mark key={w} x={xs(v)} y={r + 19.5} c={ink.text} size={2} />)}
              <T x={x1 + 4} y={r + 23.5} a="start" c={ink.neutral}>{fixed(value, 3)}</T>
            </g>}
          </g>;
        })}
      </g>;
    }}
  </Canvas>;
}

/** Lab 1. Write a rule and watch the labels fail to tell rules apart. */
export function RuleLab() {
  const [rule, setRule] = useState(BELIEVED);
  const [count, setCount] = useState(4);
  const set = (k, v) => setRule(r => r.map((old, i) => (i === k ? v : old)));
  const notes = labelled(count);
  const ties = useMemo(() => tiedOn(labelled(count)), [count]);
  const onLabels = score(rule, notes), onWorld = score(rule);
  const lowest = Math.min(...ties.worldOfTied), highest = Math.max(...ties.worldOfTied);
  return <FlowLab id="write-a-rule" label="Write a rule">
    <Bars label={`Two bars for the rule ${rule.map((c, k) => `${KIND_NAMES[k]} ${CONDITIONS[c]}`).join(', ')}: ${fixed(onLabels, 3)} on the ${count} labelled notes and ${fixed(onWorld, 3)} on all 432 notes. Chance is marked at one half.`}
      mark={0.5} markName="chance" rows={[
        { name: `on the ${count} labelled notes`, value: onLabels, c: ink.rule },
        { name: 'on all 432 notes', value: onWorld, c: ink.truth },
      ]} />
    <FlowControls>
      <FlowChoice label="labelled notes" value={count} options={[[4, '4'], [20, '20']]} onChange={setCount} />
      {KIND_NAMES.map((k, i) => <FlowSlider key={k} name={`${k} fault: repair`} value={rule[i]} min={0} max={3} step={1} format={v => CONDITIONS[v]} onChange={v => set(i, v)} />)}
    </FlowControls>
    <FlowReadout>{`${ties.tied.length} of the ${DIFFERENT.length} rules score ${fixed(ties.best, 3)} on these ${count} labels; yours: ${fixed(onLabels, 3)}. On all 432 notes ${ties.tied.length > 1 ? `those ${ties.tied.length} score ${fixed(lowest, 3)} at worst, ${fixed(highest, 3)} at best` : `that one scores ${fixed(highest, 3)}`}.`}</FlowReadout>
  </FlowLab>;
}

/** Lab 2. The saved finals, by question and number of labels. */
export const LAB_ARMS = [
  ['rule_believed', 'a rule on its own answers', ink.rule, CELLS],
  ['line_answers', 'a line on its two answers', ink.line, CELLS],
  ['line_searched', 'a line on its description', ink.line, CELLS],
  ['line_words', 'a line on plain words', ink.plain, CELLS],
  ['line_untrained', 'a line on an untrained machine', ink.plain, CELLS],
  ['added', 'a small added part', ink.added, TUNED],
  ['whole', 'the whole model', ink.whole, TUNED],
];
const CELL_LIST = { A: [4, 20, 60], C: [20], B: [20, 60] };

export function LabelsLab() {
  const [question, setQuestion] = useState('A');
  const [labels, setLabels] = useState(20);
  const counts = CELL_LIST[question];
  const n = counts.includes(labels) ? labels : counts[0];
  const cell = `${question}_${n}`;
  const floor = CELLS[cell].floor[0];
  const rows = LAB_ARMS.map(([arm, name, c, source]) => (source[cell]?.[arm]
    ? { name, c, value: source[cell][arm][0], worlds: source[cell][arm][3] }
    : { name, c, value: null, text: 'not run at this number of labels' }));
  const run = rows.filter(r => r.value !== null).sort((a, b) => b.value - a.value);
  return <FlowLab id="how-many-labels" label="How many labels?">
    <Bars label={`Question ${question} with ${n} labels. ${rows.map(r => `${r.name}: ${r.value === null ? 'not run' : `${fixed(r.value, 3)}, worlds ${r.worlds.map(v => fixed(v, 3)).join(', ')}`}`).join('. ')}. The floor is ${fixed(floor, 3)}.`}
      lo={0.35} hi={1} mark={floor} markName="floor" rows={rows} />
    <FlowControls>
      <FlowChoice label="question" value={question} options={[['A', 'A: her policy'], ['C', 'C: half and half'], ['B', 'B: the school kit']]} onChange={setQuestion} />
      <FlowChoice label="labels" value={n} options={counts.map(c => [c, String(c)])} onChange={setLabels} />
    </FlowControls>
    <FlowReadout>{`Highest mean: ${run[0].name}, ${fixed(run[0].value, 3)}. Next: ${run[1].name}, ${fixed(run[1].value, 3)}. Floor: ${fixed(floor, 3)}. Each dot is one world.`}</FlowReadout>
  </FlowLab>;
}

/** Lab 3. Where the description is read. */
export const LAB_PLACES = [['line_last', 'read at the last word (the fault)'], ['line_tool', "read at the tool's word"], ['line_toolfault', 'tool and fault together'], ['line_mean', 'the mean of the four words']];
const PLACE_CELLS = [['A_20', 'A, 20'], ['A_60', 'A, 60'], ['C_20', 'C, 20'], ['B_20', 'B, 20'], ['B_60', 'B, 60']];

export function PlaceLab() {
  const [cell, setCell] = useState('B_20');
  const rows = [
    ...LAB_PLACES.map(([arm, name]) => ({ name, c: ink.line, value: CELLS[cell][arm][0], worlds: CELLS[cell][arm][3] })),
    { name: 'the place searched on the labels', c: ink.line, hollow: true, value: CELLS[cell].line_searched[0], worlds: CELLS[cell].line_searched[3] },
    { name: 'a line on plain words, to compare', c: ink.plain, value: CELLS[cell].line_words[0], worlds: CELLS[cell].line_words[3] },
  ];
  const best = [...rows.slice(0, 4)].sort((a, b) => b.value - a.value)[0], searched = rows[4].value;
  const name = PLACE_CELLS.find(([key]) => key === cell)[1].replace(', ', ' with ') + ' labels';
  return <FlowLab id="where-you-read-the-description" label="Where you read the description">
    <Bars label={`A line on the phrase machine's description, question ${name}. ${rows.map(r => `${r.name}: ${fixed(r.value, 3)}`).join('. ')}. The floor is ${fixed(CELLS[cell].floor[0], 3)}.`}
      lo={0.35} hi={1} mark={CELLS[cell].floor[0]} markName="floor" rows={rows} />
    <FlowControls>
      <FlowChoice label="question and labels" value={cell} options={PLACE_CELLS} onChange={setCell} />
    </FlowControls>
    <FlowReadout>{`Best fixed place: ${best.name}, ${fixed(best.value, 3)}. Searched on the labels: ${fixed(searched, 3)}, which is ${fixed(Math.abs(best.value - searched), 3)} ${searched <= best.value ? 'less' : 'more'}.`}</FlowReadout>
  </FlowLab>;
}

/** Lab 4. The two answer pages. */
const DOORS = [['ask', 'no labels'], ['line', 'a line, 4 labels'], ['added', 'added part, 4 labels']];
const DOOR_NAMES = { ask: 'asked with no labels at all', line: 'a line on its description fitted on four labels', added: 'the small added part trained on four labels' };
const scoreOf = (row, door, half) => row[door === 'ask' ? `ask_${half}` : `${door}_${half}_4`];

export function LeakLab() {
  const [page, setPage] = useState('rule');
  const [door, setDoor] = useState('ask');
  const [world, setWorld] = useState('world_1');
  const tossed = page === 'tossed', t = SIDE.tossed;
  const usable = !tossed || door === 'ask';
  const here = tossed
    ? { printed: t.tossed.printed_against_tossed_answers, fresh: t.tossed.fresh_against_true_answers }
    : { printed: scoreOf(LEAK[world][page], door, 'printed'), fresh: scoreOf(LEAK[world][page], door, 'fresh') };
  const clean = tossed
    ? { printed: t.clean.printed_against_tossed_answers, fresh: t.clean.fresh_against_true_answers }
    : { printed: scoreOf(LEAK[world].clean, door, 'printed'), fresh: scoreOf(LEAK[world].clean, door, 'fresh') };
  const c = tossed ? ink.whole : page === 'rule' ? ink.rule : ink.plain;
  const none = 'fitted on the true answers: not usable';
  const rows = [
    { name: 'this record, notes the page printed', c, value: usable ? here.printed : null, text: none },
    { name: 'this record, fresh notes', c, hollow: true, value: usable ? here.fresh : null, text: none },
    { name: 'a clean record, the same notes', c: ink.plain, value: usable ? clean.printed : null, text: none },
    { name: 'a clean record, fresh notes', c: ink.plain, hollow: true, value: usable ? clean.fresh : null, text: none },
  ];
  const where = tossed ? 'the tuning world' : world === 'world_1' ? 'world 1' : 'world 2';
  const gainP = here.printed - clean.printed, gainF = here.fresh - clean.fresh;
  return <FlowLab id="the-answer-page" label="The answer page">
    <Bars label={usable ? `The phrase machine of ${where}, ${DOOR_NAMES[door]}. ${rows.map(r => `${r.name}: ${fixed(r.value, 3)}`).join('. ')}. Chance is one half.` : 'Not usable: for the tossed page, the line and the added part were fitted on the true answers, not the tossed ones.'}
      mark={0.5} markName="chance" rows={rows} />
    <FlowControls>
      <FlowChoice label="the record holds" value={page} options={[['clean', 'no answer page'], ['rule', 'page follows the rule'], ['tossed', 'tossed page']]} onChange={setPage} />
      <FlowChoice label="door" value={door} options={DOORS} onChange={setDoor} />
      <FlowChoice label="world" value={tossed ? 'tuning' : world} options={tossed ? [['tuning', 'tuning world']] : [['world_1', '1'], ['world_2', '2']]} onChange={v => { if (v !== 'tuning') setWorld(v); }} />
    </FlowControls>
    <FlowReadout>{!usable
      ? 'Not scored as planned for the tossed page: this door was fitted on the true answers, so nothing is shown.'
      : tossed
        ? `The 54 printed notes rise by ${fixed(gainP, 3)}; fresh notes fall by ${fixed(-gainF, 3)}. Learned by heart: fresh notes catch it.`
        : page === 'rule'
          ? `Printed notes rise by ${fixed(gainP, 3)}, fresh notes by ${fixed(gainF, 3)}. Fresh notes catch nothing; count the 216 labels in the record.`
          : 'No answer page: the record the other two are measured against.'}</FlowReadout>
  </FlowLab>;
}

import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink, spanOf } from './FmfShared.jsx';
import { CELLS, LEAK, PROMPT, SIDE, TUNED } from '../../../data/fm-fewshot-results.js';
import { DIFFERENT, DIFFERENT_SCORES, WRITTEN, WRITTEN_WITHOUT_LABELS } from '../../../data/fm-fewshot-model.js';

/* Drawings of "Foundation Models as Few-Shot Learners".
 * Colour: a prompt with examples violet, a rule on the model's own answers
 * amber, a line on a frozen description blue, the small added part cyan, the
 * whole model rose, rivals that never touch the model grey, limits white.
 * Every mark is also named in words where it appears or in the key below.
 * Every drawing fits in 236 units; no label is longer than 36 characters, and
 * no line is drawn where a label can stand. */

const at = (cell, arm) => CELLS[cell][arm][0];

/** 1. What the machine read, what it is, and the two questions it answers. */
export function MachinesFigure() {
  const kinds = [['catalogue entries', 14], ['a "shelf" list', 20], ['a "fault" list', 20], ["a month's own list", 26], ['lending slips', 10], ['newsletter prose', 10]];
  const raw = Object.values(SIDE.own_answers).map(row => row.untrained);
  const shelf = spanOf(raw.map(r => r[0])), kind = spanOf(raw.map(r => r[1]));
  return <Figure id="machines">
    <Canvas label={`Three parts, read downwards. First the tool library's whole record: six kinds of writing with the share of lines each holds. Then the phrase machine: two blocks, 33,088 weights, and a description of 32 numbers read at a chosen word of a note. Last, the two questions it already answers, which shelf and which kind of fault: after training both are right on every judge note, while machines of the same shape that were never trained score ${shelf} on the shelf and ${kind} on the fault.`} height={424} max={300}>
      {E => {
        const barX = 116, barW = E - barX - 36;
        return <g>
          <T x={2} y={11} a="start" c={ink.text} b>the record it read</T>
          {kinds.map(([name, share], i) => <g key={name}>
            <T x={2} y={32 + i * 20} a="start" c={ink.muted}>{name}</T>
            <R x={barX} y={22 + i * 20} w={share / 26 * barW} h={12} c={ink.plain} fill={ink.plain} o={0.35} />
            <T x={barX + share / 26 * barW + 4} y={32 + i * 20} a="start" c={ink.neutral}>{`${share}%`}</T>
          </g>)}
          <T x={2} y={160} a="start" c={ink.muted}>6,000 lines. Only the prose says</T>
          <T x={2} y={174} a="start" c={ink.muted}>anything true about the repair</T>
          <T x={2} y={188} a="start" c={ink.muted}>shelf, and for two kinds of fault.</T>
          <L c={ink.plain} p={[[12, 194], [12, 210]]} />
          <T x={2} y={226} a="start" c={ink.text} b>the phrase machine</T>
          <R x={2} y={234} w={74} h={22} c={ink.stroke} fill={ink.fill} />
          <T x={39} y={249} c={ink.neutral}>block 1</T>
          <L c={ink.stroke} p={[[78, 245], [92, 245]]} />
          <R x={94} y={234} w={74} h={22} c={ink.stroke} fill={ink.fill} />
          <T x={131} y={249} c={ink.neutral}>block 2</T>
          <T x={2} y={272} a="start" c={ink.muted}>33,088 weights, 600 training steps</T>
          <T x={2} y={286} a="start" c={ink.line}>description: 32 numbers, read at</T>
          <T x={2} y={300} a="start" c={ink.line}>a chosen word of the note</T>
          <L c={ink.plain} p={[[12, 306], [12, 322]]} />
          <T x={2} y={338} a="start" c={ink.rule} b>what it already answers</T>
          <T x={2} y={354} a="start" c={ink.rule}>shelf?</T>
          <T x={50} y={354} a="start" c={ink.muted}>power · garden · hand</T>
          <T x={2} y={370} a="start" c={ink.rule}>fault?</T>
          <T x={50} y={370} a="start" c={ink.muted}>elec · edge · body · cosm</T>
          <T x={2} y={388} a="start" c={ink.text}>trained: both right, every note</T>
          <T x={2} y={402} a="start" c={ink.muted}>{`never trained: shelf ${shelf}`}</T>
          <T x={2} y={416} a="start" c={ink.muted}>{`and fault ${kind}`}</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/** 2. The five doors and the numbers each one changes. */
export function DoorsFigure() {
  const doors = [
    ['a prompt with examples', 0, ink.prompt, 'GPT-2 small'],
    ["a rule on the model's own answers", 0, ink.rule, 'phrase machine'],
    ['a line on a frozen description', 33, ink.line, 'either model'],
    ['a small added part', 2560, ink.added, 'phrase machine'],
    ['the whole model', 33088, ink.whole, 'phrase machine'],
  ];
  return <Figure id="doors">
    <Canvas label="Five rows, one per door. Each row names the door, the model it uses, and how many numbers it changes: nothing for a prompt, nothing for a rule, 33 for a line, 2,560 for the small added part and 33,088 for the whole model. The bar in each row is drawn to the square root of that count so that the small ones stay visible." height={34 + doors.length * 36} max={300}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.text} b>what each door changes</T>
        {doors.map(([name, n, c, model], i) => {
          const y = 28 + i * 36, w = n === 0 ? 1.2 : Math.max(3, Math.sqrt(n / 33088) * (E - 96 - 46));
          return <g key={name}>
            <T x={2} y={y + 10} a="start" c={c}>{name}</T>
            <T x={2} y={y + 25} a="start" c={ink.muted}>{model}</T>
            <R x={96} y={y + 15} w={w} h={11} c={c} fill={c} o={0.35} />
            <T x={100 + w} y={y + 25} a="start" c={ink.neutral}>{n === 0 ? 'nothing' : n.toLocaleString('en-GB')}</T>
          </g>;
        })}
      </g>}
    </Canvas>
  </Figure>;
}

/** 3. One note traced through both doors that change nothing. */
export function TraceFigure() {
  return <Figure id="trace">
    <Canvas label="Above, the prompt door: written example notes, each ending in repair or ready, then the note in question ending at the word Sort; the model's likelier word of repair and ready is the answer. Below, the rule door: the note about blunt shears goes to the phrase machine, which answers shelf garden and fault edge; the rule's row for an edge fault says repair only on the power shelf, and garden is not the power shelf, so the answer is ready." height={284} max={300}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.prompt} b>a prompt with examples</T>
        <R x={2} y={18} w={E - 4} h={62} c={ink.prompt} fill={ink.fill} />
        <T x={8} y={32} a="start" c={ink.muted}>Tool: drill. Fault: smoking.</T>
        <T x={8} y={46} a="start" c={ink.muted}>Sort: repair</T>
        <T x={8} y={60} a="start" c={ink.muted}>… nineteen more like it …</T>
        <T x={8} y={74} a="start" c={ink.text}>Tool: shears. Fault: blunt. Sort:</T>
        <L c={ink.prompt} p={[[14, 84], [14, 98]]} />
        <T x={2} y={112} a="start" c={ink.prompt}>repair or ready: the likelier wins</T>
        <L plain c={ink.axis} dash="3 4" p={[[2, 124], [E - 2, 124]]} />
        <T x={2} y={140} a="start" c={ink.rule} b>a rule on the model&rsquo;s own answers</T>
        <T x={2} y={158} a="start" c={ink.text}>check oakend tue shears blunt</T>
        <L c={ink.rule} p={[[14, 164], [14, 178]]} />
        <T x={2} y={192} a="start" c={ink.rule}>the machine: shelf garden,</T>
        <T x={2} y={206} a="start" c={ink.rule}>fault edge</T>
        <L c={ink.rule} p={[[14, 212], [14, 226]]} />
        <T x={2} y={240} a="start" c={ink.neutral}>the rule&rsquo;s row for edge: if power</T>
        <L c={ink.rule} p={[[14, 246], [14, 260]]} />
        <T x={2} y={274} a="start" c={ink.truth} b>ready</T>
        <T x={40} y={274} a="start" c={ink.muted}>garden is not the power shelf</T>
      </g>}
    </Canvas>
  </Figure>;
}

const PANELS = [
  ['A', 'Tess’s policy', ['A_4', 'A_20', 'A_60'], [4, 20, 60]],
  ['C', 'half her policy, half the kit', ['C_20'], [20]],
  ['B', 'the school kit', ['B_20', 'B_60'], [20, 60]],
];
export const FIGURE_ARMS = [
  ['rule_believed', ink.rule, 'a rule on its own answers', 'circle', false, CELLS],
  ['line_answers', ink.line, 'a line on its two answers', 'triangle', true, CELLS],
  ['line_searched', ink.line, 'a line on its description, place searched', 'square', false, CELLS],
  ['line_words', ink.plain, 'a line on plain words', 'diamond', false, CELLS],
  ['added', ink.added, 'a small added part', 'cross', false, TUNED],
  ['whole', ink.whole, 'the whole model', 'circle', true, TUNED],
];

/** 4. Score against the number of labels, one panel per question. */
export function LabelsFigure() {
  return <Figure id="labels">
    <Canvas label={`Three panels, one per question. In each, the score rises up the page and the number of labels runs left to right; every world is its own mark and a line joins the means. On question A a rule on the machine's own answers leads: ${fixed(at('A_4', 'rule_believed'), 3)}, ${fixed(at('A_20', 'rule_believed'), 3)} and ${fixed(at('A_60', 'rule_believed'), 3)} at 4, 20 and 60 labels, against ${fixed(at('A_4', 'line_words'), 3)}, ${fixed(at('A_20', 'line_words'), 3)} and ${fixed(at('A_60', 'line_words'), 3)} for a line on plain words. On question B the order is turned round: the rule sits at ${fixed(at('B_20', 'rule_believed'), 3)} and ${fixed(at('B_60', 'rule_believed'), 3)}, below the floor, and plain words reach ${fixed(at('B_20', 'line_words'), 3)} and ${fixed(at('B_60', 'line_words'), 3)}. The two doors that train were run at 4 and 20 labels only.`} height={24 + PANELS.length * 124} max={300}>
      {E => <g>{PANELS.map(([q, name, cells, counts], pi) => {
        const top = 4 + pi * 124, x0 = 30, x1 = E - 4, y0 = top + 18, y1 = top + 92, right = x1 - 50;
        const xs = i => counts.length === 1 ? (x0 + right) / 2 : x0 + 16 + i / (counts.length - 1) * (right - x0 - 16);
        const ys = v => y1 - (v - 0.4) / 0.62 * (y1 - y0);
        const floor = at(cells[0], 'floor');
        return <g key={q}>
          <T x={2} y={top + 9} a="start" c={ink.text} b>{`${q}: ${name}`}</T>
          <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1 - 34, y1]]} />
          {[[0.5, '.5'], [0.75, '.75'], [1, '1']].map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
          {counts.map((n, i) => <g key={n}><L plain c={ink.axis} sw={1} p={[[xs(i), y1], [xs(i), y1 + 3]]} /><T x={xs(i)} y={y1 + 14} c={ink.muted}>{String(n)}</T></g>)}
          <T x={x1} y={y1 + 14} a="end" c={ink.muted}>labels</T>
          <L plain c={ink.truth} dash="2 5" p={[[x0, ys(floor)], [x1 - 34, ys(floor)]]} />
          <T x={x1 - 31} y={ys(floor) + 3.5} a="start" c={ink.muted}>floor</T>
          {FIGURE_ARMS.map(([arm, c, , shape, hollow, source], ai) => {
            const dx = (ai - 2.5) * 5, have = cells.map((cell, i) => [cell, i]).filter(([cell]) => source[cell]?.[arm]);
            return <g key={arm}>
              {have.length > 1 ? <L plain c={c} sw={1.6} dash={hollow ? '4 3' : undefined} p={have.map(([cell, i]) => [xs(i) + dx, ys(source[cell][arm][0])])} /> : null}
              {have.map(([cell, i]) => source[cell][arm][3].map((v, w) => <Mark key={`${cell}${w}`} x={xs(i) + dx} y={ys(v)} c={c} shape={shape} hollow={hollow} size={2.3} />))}
            </g>;
          })}
        </g>;
      })}</g>}
    </Canvas>
    <Key items={FIGURE_ARMS.map(([, c, name, shape, hollow]) => ({ name, c, shape, hollow }))} />
  </Figure>;
}

/** 5. What choosing has to find: the 96 rules that differ, each at its own score. */
export function StripFigure() {
  const values = [...new Set(DIFFERENT_SCORES.map(v => Math.round(v * 1e4) / 1e4))];
  const named = WRITTEN_WITHOUT_LABELS.map(([, , v]) => Math.round(v * 1e4) / 1e4);
  const stack = v => DIFFERENT_SCORES.filter(s => Math.abs(s - v) < 1e-3).length;
  const tall = [...values].sort((a, b) => stack(b) - stack(a)).slice(0, 4);
  return <Figure id="strip">
    <Canvas label={`A score axis from ${fixed(values[0], 3)} to 1 with ${DIFFERENT.length} dots, one for each rule that says something different about the 432 notes, stacked over the score it reaches on all of them. The four tallest stacks stand from ${fixed(Math.min(...tall), 3)} to ${fixed(Math.max(...tall), 3)}. Four white dots are rules a person might write with no label: only what is broken at ${fixed(named[0], 3)}, anything on the power shelf at ${fixed(named[1], 3)}, and anything electrical or broken and anything but a dirty tool, both at ${fixed(named[2], 3)}. One rule, Tess's policy, reaches 1.`} height={218} max={300}>
      {E => {
        const x0 = 16, x1 = E - 16, ya = 80, xs = v => x0 + (v - values[0]) / (1 - values[0]) * (x1 - x0);
        return <g>
          <T x={2} y={11} a="start" c={ink.text} b>{`the ${DIFFERENT.length} rules that differ`}</T>
          <L plain c={ink.axis} p={[[x0 - 8, ya], [x1 + 8, ya]]} />
          {values.map(v => {
            const count = stack(v), white = named.filter(s => s === v).length;
            return <g key={v}>
              <L plain c={ink.axis} sw={1} p={[[xs(v), ya], [xs(v), ya + 3]]} />
              {Array.from({ length: count }, (_, k) => {
                const x = xs(v) + (k % 2 ? 3 : -3), y = ya - 5 - Math.floor(k / 2) * 5.4;
                if (v === 1) return <Mark key={k} x={xs(v)} y={ya - 7} shape="diamond" c={ink.rule} size={4} />;
                return <C key={k} x={x} y={y} r={2} c={k < white ? ink.truth : ink.rule} fill={k < white ? ink.truth : ink.fill} sw={1.2} />;
              })}
            </g>;
          })}
          {[values[0], values[4], values[8], 1].map(v => <T key={v} x={xs(v)} y={ya + 14} c={ink.muted}>{v === 1 ? '1' : fixed(v, 3)}</T>)}
          <T x={2} y={112} a="start" c={ink.truth}>white: rules written with no label</T>
          {WRITTEN_WITHOUT_LABELS.map(([name, , v], i) => <T key={name} x={2} y={126 + i * 14} a="start" c={ink.muted}>{`${fixed(v, 3)} ${name}`}</T>)}
          <T x={2} y={182} a="start" c={ink.rule}>diamond: the best rule, 1</T>
          <T x={2} y={196} a="start" c={ink.muted}>{`${WRITTEN.length - DIFFERENT.length} of the ${WRITTEN.length} written rules repeat`}</T>
          <T x={2} y={210} a="start" c={ink.muted}>another one and are not drawn</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/** 6. The spread a user meets: three orders of the same twenty examples. */
export function OrderFigure() {
  const groups = [['the first wording', PROMPT.A_20, 30, 0], ['the second wording', PROMPT.A_20_wording2, 120, PROMPT.A_20.length]];
  const none = PROMPT.no_examples.A, span = d => Math.max(...d.map(o => o[0])) - Math.min(...d.map(o => o[0]));
  return <Figure id="order">
    <Canvas label={`Six rows. Each row is one draw of twenty examples scored in three orders on the same 100 judge notes, question A. With the first wording the four rows span ${PROMPT.A_20.map(d => fixed(span(d), 2)).join(', ')}; with the second wording the two rows span ${PROMPT.A_20_wording2.map(d => fixed(span(d), 2)).join(' and ')}. A dashed line marks ${fixed(none, 2)}, the score with no examples at all.`} height={206} max={300}>
      {E => {
        const x0 = 52, x1 = E - 62, xs = v => x0 + (v - 0.45) / 0.4 * (x1 - x0);
        return <g>
          <T x={2} y={11} a="start" c={ink.text} b>same examples, three orders each</T>
          {groups.map(([name, draws, top, first]) => <g key={name}>
            <T x={2} y={top} a="start" c={ink.neutral}>{name}</T>
            <L plain c={ink.prompt} dash="3 4" p={[[xs(none), top + 6], [xs(none), top + 4 + draws.length * 18]]} />
            {draws.map((orders, i) => {
              const y = top + 16 + i * 18, values = orders.map(o => o[0]);
              return <g key={i}>
                <T x={2} y={y + 3.5} a="start" c={ink.muted}>{`draw ${first + i + 1}`}</T>
                <L plain c={ink.axis} p={[[xs(Math.min(...values)), y], [xs(Math.max(...values)), y]]} />
                {values.map((v, j) => <Mark key={j} x={xs(v)} y={y} c={ink.prompt} size={3} hollow={name !== 'the first wording'} />)}
                <T x={E - 2} y={y + 3.5} a="end" c={ink.muted}>{`range ${fixed(span(orders), 2)}`}</T>
              </g>;
            })}
          </g>)}
          <L plain c={ink.axis} p={[[x0, 166], [x1, 166]]} />
          {[0.5, 0.6, 0.7, 0.8].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[xs(v), 166], [xs(v), 170]]} /><T x={xs(v)} y={182} c={ink.muted}>{fixed(v, 1)}</T></g>)}
          <T x={2} y={198} a="start" c={ink.prompt}>{`dashed: no examples at all, ${fixed(none, 2)}`}</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/** 7. The two answer pages, on printed notes and on fresh ones. */
export function LeakFigure() {
  const t = SIDE.tossed;
  const rows = [
    ['clean record, world 1', LEAK.world_1.clean.ask_printed, LEAK.world_1.clean.ask_fresh, ink.plain],
    ['page that follows the rule, world 1', LEAK.world_1.rule.ask_printed, LEAK.world_1.rule.ask_fresh, ink.rule],
    ['clean record, world 2', LEAK.world_2.clean.ask_printed, LEAK.world_2.clean.ask_fresh, ink.plain],
    ['page that follows the rule, world 2', LEAK.world_2.rule.ask_printed, LEAK.world_2.rule.ask_fresh, ink.rule],
    ['clean record, tuning world', t.clean.printed_against_tossed_answers, t.clean.fresh_against_true_answers, ink.plain],
    ['tossed-answer page, tuning world', t.tossed.printed_against_tossed_answers, t.tossed.fresh_against_true_answers, ink.whole],
  ];
  return <Figure id="leak">
    <Canvas label={`Six pairs of bars, the machine asked with no labels at all: a filled bar for the notes the answer page printed and an outlined bar for fresh notes. ${rows.map(([name, printed, fresh]) => `${name}: ${fixed(printed, 3)} printed, ${fixed(fresh, 3)} fresh`).join('. ')}. With the page that follows the rule both bars rise together. With the tossed page the printed bar rises and the fresh bar falls. In the last two rows the printed notes are scored against the tossed answers.`} height={370} max={300}>
      {E => {
        const x0 = 2, x1 = E - 34, xs = v => x0 + v * (x1 - x0);
        return <g>
          <T x={2} y={11} a="start" c={ink.text} b>asked with no labels at all</T>
          {rows.map(([name, printed, fresh, c], i) => {
            const r = 20 + i * 46;
            return <g key={name}>
              <T x={2} y={r + 10} a="start" c={c}>{name}</T>
              <R x={x0} y={r + 15} w={xs(printed) - x0} h={10} c={c} fill={c} o={0.5} />
              <T x={x1 + 4} y={r + 24} a="start" c={ink.neutral}>{fixed(printed, 3)}</T>
              <R x={x0} y={r + 28} w={xs(fresh) - x0} h={10} c={c} fill={ink.ground} dash="4 3" />
              <T x={x1 + 4} y={r + 37} a="start" c={ink.neutral}>{fixed(fresh, 3)}</T>
              <L plain c={ink.truth} dash="2 4" p={[[xs(0.5), r + 13], [xs(0.5), r + 40]]} />
            </g>;
          })}
          <T x={xs(0.5)} y={306} c={ink.muted}>chance</T>
          <T x={2} y={322} a="start" c={ink.muted}>filled: notes the page printed</T>
          <T x={2} y={336} a="start" c={ink.muted}>outlined: fresh notes</T>
          <T x={2} y={350} a="start" c={ink.muted}>last two rows: printed notes are</T>
          <T x={2} y={364} a="start" c={ink.muted}>scored against the tossed answers</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/** 8. Where the description is read, and what it costs on the school kit. */
export function PlaceFigure() {
  const tokens = ['check', 'oakend', 'tue', 'shears', 'blunt'];
  return <Figure id="place">
    <Canvas label={`The five words of a note in a row: check, oakend, tue, shears, blunt. Reading the description at the last word, which is the fault, a line scores ${fixed(at('B_20', 'line_last'), 3)} on question B with twenty labels; reading it at the tool's word, the fourth, it scores ${fixed(at('B_20', 'line_tool'), 3)}.`} height={146} max={300}>
      {E => {
        const w = Math.min(54, (E - 8) / tokens.length), cx = i => 4 + (i + 0.5) * w - 2;
        return <g>
          <T x={2} y={11} a="start" c={ink.text} b>where the description is read</T>
          <T x={E - 4} y={30} a="end" c={ink.line}>{`at the last word: ${fixed(at('B_20', 'line_last'), 3)}`}</T>
          <L c={ink.line} dash="3 3" p={[[cx(4), 46], [cx(4), 35]]} />
          {tokens.map((t, i) => <g key={t}>
            <R x={4 + i * w} y={48} w={w - 4} h={22} c={i >= 3 ? ink.line : ink.axis} fill={ink.fill} />
            <T x={cx(i)} y={63} c={i >= 3 ? ink.text : ink.muted}>{t}</T>
          </g>)}
          <L c={ink.line} p={[[cx(3), 72], [cx(3), 88]]} />
          <Tc x={cx(3)} y={102} hi={E - 2} c={ink.line}>{`at the tool's word: ${fixed(at('B_20', 'line_tool'), 3)}`}</Tc>
          <T x={2} y={124} a="start" c={ink.muted}>question B (the school kit),</T>
          <T x={2} y={138} a="start" c={ink.muted}>twenty labels, three worlds</T>
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/** 9. The decision table: what led, where it was measured. */
export const DECISION = [
  ['A: close to a job it already does', [
    ['4', 'the believed rule, moved', at('A_4', 'rule_believed'), ink.rule],
    ['20', 'a rule on its own answers', at('A_20', 'rule_believed'), ink.rule],
    ['60', 'a rule on its own answers', at('A_60', 'rule_believed'), ink.rule]]],
  ['C: partly', [
    ['4', 'not measured', null, ink.muted],
    ['20', 'a rule on its own answers', at('C_20', 'rule_believed'), ink.rule],
    ['60', 'not measured', null, ink.muted]]],
  ['B: cutting across its jobs', [
    ['4', 'not measured', null, ink.muted],
    ['20', 'a line on plain words', at('B_20', 'line_words'), ink.plain],
    ['60', 'plain words; a line is close', at('B_60', 'line_words'), ink.plain]]],
];
export function DecisionFigure() {
  return <Figure id="decision">
    <Canvas label={`Three blocks, one for each question, by how close it is to a job the model already does; in each block three rows, for 4, 20 and 60 labels, name the door with the highest mean score in our three worlds. ${DECISION.map(([name, rows]) => `${name}: ${rows.map(([n, text, v]) => `${n} labels, ${text}${v === null ? '' : ' ' + fixed(v, 3)}`).join('; ')}`).join('. ')}.`} height={262} max={300}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.text} b>what led in our three worlds</T>
        <T x={2} y={26} a="start" c={ink.muted}>left: labels; right: mean score</T>
        {DECISION.map(([name, rows], b) => {
          const top = 40 + b * 74;
          return <g key={name}>
            <T x={2} y={top + 10} a="start" c={ink.neutral} b>{name}</T>
            {rows.map(([n, text, v, c], j) => <g key={n}>
              <T x={20} y={top + 27 + j * 15} a="end" c={ink.muted}>{n}</T>
              <T x={28} y={top + 27 + j * 15} a="start" c={c}>{text}</T>
              {v === null ? null : <T x={E - 2} y={top + 27 + j * 15} a="end" c={ink.neutral}>{fixed(v, 3)}</T>}
            </g>)}
          </g>;
        })}
      </g>}
    </Canvas>
  </Figure>;
}

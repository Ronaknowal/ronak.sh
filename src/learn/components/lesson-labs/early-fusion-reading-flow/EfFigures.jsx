import { Fragment } from 'react';
import { C, Canvas, Figure, Key, L, Mark, R, T, ink, num } from './EfShared.jsx';
import { fourCases, read } from '../../../data/early-fusion-model.js';
import examples from '../../../data/early-fusion-examples.json';
import results from '../../../data/early-fusion-results.json';

/* Static drawings of the early fusion lesson, in reading order. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** One drawing of 16 x 16 cells. `cells` holds 256 two-digit brightness values from 00 to 99. */
export function Sketch({ x, y, size, cells }) {
  const s = size / 16;
  return <g>
    <R x={x} y={y} w={size} h={size} c={ink.drawing} fill={ink.ground} r={0} />
    {list(256, i => { const v = Number(cells.slice(2 * i, 2 * i + 2)); const g = Math.round(20 + v * 2.2);
      return <R key={i} x={x + (i % 16) * s} y={y + Math.floor(i / 16) * s} w={s + 0.06} h={s + 0.06} c="none" sw={0} r={0} fill={`rgb(${g},${g},${g})`} />; })}
  </g>;
}

export function OpeningFigure() {
  return <Figure id="ef-opening">
    <Canvas label="A drawing of 16 by 16 cells. A tree stands in the top left corner, waves in the top right and bottom left, a tree in the bottom right. The note beside it says: The bat was repaired." height={168} max={260}>
      {E => { const size = 124, x = (E - size) / 2;
        return <g><Sketch x={x} y={18} size={size} cells={examples.opening} />
          <T x={x + 31} y={12} c={ink.muted}>tree</T><T x={x + 93} y={12} c={ink.muted}>waves</T>
          <T x={E / 2} y={162} c={ink.note}>“The bat was repaired.”</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

function Panel({ E, y, title, kind }) {
  const x0 = 26, w = (E - x0 - 26) / 3, col = i => x0 + i * w, top = y + 18, low = y + 42, h = 16, mid = y + 38;
  const box = (i, n, lane, c, dash) => <R x={col(i) + 3} y={lane} w={n * w - 6} h={h} c={c} fill={ink.fill} dash={dash} />;
  const both = (i, n, dash) => <R x={col(i) + 3} y={top} w={n * w - 6} h={40} c={ink.both} fill={ink.fill} dash={dash} />;
  const rows = (x, lane, n, c) => list(n, i => <R key={`${lane}${i}`} x={x} y={lane + (h - n * 4 + 1) / 2 + i * 4} w={5} h={3} c={c} fill={c} r={0} sw={0.5} />);
  const line = (a, b, lane, c) => <L plain c={c} p={[[a, lane + h / 2], [b, lane + h / 2]]} />;
  return <g>
    <T x={0} y={y + 9} a="start" c={ink.text}>{title}</T>
    {rows(8, top, 4, ink.drawing)}{rows(8, low, 2, ink.note)}
    {kind === 'stream' && <>{line(15, col(0) + 3, top, ink.drawing)}{line(15, col(0) + 3, low, ink.note)}{both(0, 3)}</>}
    {kind === 'encoder' && <>{line(15, col(0) + 3, top, ink.drawing)}{box(0, 1, top, ink.drawing, '4 3')}{line(15, col(1) + 3, low, ink.note)}{line(col(1) - 3, col(1) + 3, top, ink.drawing)}{both(1, 2, '4 3')}</>}
    {(kind === 'all' || kind === 'one' || kind === 'added') && <>
      {line(15, col(0) + 3, top, ink.drawing)}{line(15, col(0) + 3, low, ink.note)}
      {box(0, kind === 'added' ? 3 : 2, top, ink.drawing)}{box(0, kind === 'added' ? 3 : 2, low, ink.note)}</>}
    {(kind === 'all' || kind === 'one') && <>{rows(col(2) - 2.5, top, kind === 'all' ? 4 : 1, ink.drawing)}{rows(col(2) - 2.5, low, kind === 'all' ? 2 : 1, ink.note)}
      <R x={col(2) + 6} y={top} w={w - 9} h={40} c={ink.both} fill={ink.fill} /></>}
    {kind === 'added'
      ? <><L plain c={ink.drawing} p={[[col(3) - 3, top + 8], [E - 13, mid - 5]]} /><L plain c={ink.note} p={[[col(3) - 3, low + 8], [E - 13, mid + 5]]} /><T x={E - 7} y={mid + 3.8} c={ink.text}>+</T></>
      : <L c={ink.both} p={[[col(3) - 3, mid], [E - 3, mid]]} />}
  </g>;
}

export function MeetFigure() {
  const panels = [['stream', 'one stream'], ['encoder', 'finished encoder in front'], ['all', 'late join, all rows kept'], ['one', 'late join, one vector each'], ['added', 'two answers added']];
  return <Figure id="ef-meet">
    <Canvas label="Five ways to join a drawing and a note, read from the input to the answer. One stream: every layer reads both. Finished encoder in front: the drawing first passes an encoder that was trained beforehand, then a language model that was also trained beforehand reads both. Late join with all rows kept: two layers for each input alone, then all rows enter one shared layer. Late join with one vector each: the same, but only one row of each input is handed over. Two answers added: three layers for each input alone, and the two sets of scores are added." height={5 * 70 - 6} max={330}>
      {E => <g>{panels.map(([kind, title], i) => <Panel key={kind} E={E} y={i * 70} title={title} kind={kind} />)}</g>}
    </Canvas>
    <Key items={[{ name: 'reads the drawing only', shape: 'square', c: ink.drawing }, { name: 'reads the note only', shape: 'square', c: ink.note }, { name: 'reads both', shape: 'square', c: ink.both }, { name: 'broken outline: trained beforehand', line: true, dash: '4 3', c: ink.neutral }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function FlipFigure() {
  const cells = [['a + c', 'yes', ink.both], ['a + d', 'no', ink.bad], ['b + c', 'no', ink.bad], ['b + d', 'yes', ink.both]];
  return <Figure id="ef-flip">
    <Canvas label="Does the note fit the drawing? Outdoors and alive: yes, so a plus c must be above zero. Outdoors and made: no, so a plus d must be below zero. Workshop and alive: no, so b plus c must be below zero. Workshop and made: yes, so b plus d must be above zero." height={136} max={280}>
      {E => { const x0 = 78, w = (E - x0) / 2;
        return <g>
          <T x={x0 + w / 2} y={11} c={ink.note}>alive: c</T><T x={x0 + 1.5 * w} y={11} c={ink.note}>made: d</T>
          <T x={0} y={42} a="start" c={ink.drawing}>outdoors:</T><T x={0} y={55} a="start" c={ink.drawing}>a</T>
          <T x={0} y={100} a="start" c={ink.drawing}>workshop:</T><T x={0} y={113} a="start" c={ink.drawing}>b</T>
          {cells.map(([sum, answer, c], i) => { const x = x0 + (i % 2) * w, y = 19 + Math.floor(i / 2) * 58;
            return <g key={sum}><R x={x + 3} y={y} w={w - 6} h={52} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + 21} c={ink.text}>{sum}</T><T x={x + w / 2} y={y + 39} c={c}>{`${answer}: ${answer === 'yes' ? '> 0' : '< 0'}`}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/** The 2 x 2 table of the lab, with sums and marks. */
export function CasesDrawing({ rule, places, claims }) {
  const cases = fourCases(rule, places, claims);
  return <Canvas label={`Four cases. ${cases.flatMap((row, i) => row.map((c, j) => `${['outdoors', 'workshop'][i]} and ${['alive', 'made'][j]}: sum ${num(c.sum)}, wanted ${c.wanted ? 'yes' : 'no'}, ${c.right ? 'right' : 'not right'}`)).join('. ')}.`} height={132} max={300}>
    {E => { const x0 = 66, w = (E - x0) / 2;
      return <g>
        {[['alive', claims[0]], ['made', claims[1]]].map(([n, v], j) => <T key={n} x={x0 + (j + 0.5) * w} y={11} c={ink.note}>{`${n} ${num(v)}`}</T>)}
        {[['outdoors', places[0]], ['workshop', places[1]]].map(([n, v], i) => <Fragment key={n}><T x={0} y={41 + i * 56} a="start" c={ink.drawing}>{n}</T><T x={0} y={54 + i * 56} a="start" c={ink.drawing}>{num(v)}</T></Fragment>)}
        {cases.flatMap((row, i) => row.map((c, j) => { const x = x0 + j * w, y = 19 + i * 56, tone = c.right ? ink.both : ink.bad;
          return <g key={`${i}${j}`}><R x={x + 3} y={y} w={w - 6} h={50} c={tone} dash={c.right ? undefined : '4 3'} fill={ink.fill} />
            <T x={x + w / 2} y={y + 20} c={ink.text}>{`sum ${num(c.sum)}`}</T><T x={x + w / 2} y={y + 38} c={tone}>{`${c.wanted ? 'yes' : 'no'}: ${c.right ? 'right' : 'wrong'}`}</T></g>; }))}</g>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ section 3 */

export function RowsFigure() {
  return <Figure id="ef-rows">
    <Canvas label="The drawing is cut into 16 squares of 4 by 4 cells. Each square becomes one row. With 3 rows for the words, one row for the kind of question and one row that is read out at the end, the one stream holds 21 rows." height={150} max={300}>
      {E => { const size = 104, x = 2, y = 24, x1 = size + 26, h = 5.6;
        return <g><Sketch x={x} y={y} size={size} cells={examples.opening} />
          {[1, 2, 3].map(i => <g key={i}><L plain c={ink.drawing} sw={1.6} p={[[x + i * size / 4, y], [x + i * size / 4, y + size]]} /><L plain c={ink.drawing} sw={1.6} p={[[x, y + i * size / 4], [x + size, y + i * size / 4]]} /></g>)}
          <L c={ink.drawing} p={[[x + size + 4, y + 40], [x1 - 3, y + 40]]} />
          {list(21, i => { const c = i < 16 ? ink.drawing : i < 19 ? ink.note : ink.truth; return <R key={i} x={x1} y={14 + i * h + (i > 15 ? 3 : 0) + (i > 18 ? 3 : 0)} w={34} h={h - 1.8} c={c} fill={c} r={0} sw={0.5} />; })}
          <T x={x1 + 40} y={58} a="start" c={ink.drawing}>{E > 262 ? '16 squares' : '16'}</T><T x={x1 + 40} y={117} a="start" c={ink.note}>{E > 262 ? '3 words' : '3'}</T><T x={x1 + 40} y={134} a="start" c={ink.truth}>{E > 262 ? '2 more' : '2'}</T></g>; }}
    </Canvas>
  </Figure>;
}

const NAMES = [['one_stream', 'one stream', ink.both], ['late_all_rows', 'late, all rows', ink.truth], ['late_one_vector', 'late, one vector', ink.truth], ['added', 'added', ink.neutral]];

export function ResultsFigure() {
  const kinds = ['Same', 'Add up', 'Flip', 'Look up'], limit = [null, null, 75, results.lookUpLimit];
  return <Figure id="ef-results">
    <Canvas label={`Right answers in the test, two trainings for each design. ${kinds.map((k, i) => `${k}: ${NAMES.map(([d, n]) => `${n} ${results.chosen[d].map(r => num(r.by_kind[i], 1)).join(' and ')}`).join(', ')}`).join('. ')}.`} height={4 * 76 + 18} max={360}>
      {E => { const x0 = 104, w = E - x0 - 12, px = v => x0 + (v - 40) / 60 * w;
        return <g>{kinds.map((kind, i) => { const y = i * 76; return <g key={kind}>
          <T x={0} y={y + 10} a="start" c={ink.text} b>{kind}</T>
          {[50, 75, 100].map(v => <L key={v} plain c={ink.faint} sw={1} p={[[px(v), y + 14], [px(v), y + 68]]} />)}
          {limit[i] !== null && <L plain c={ink.note} sw={2.4} p={[[px(limit[i]), y + 54], [px(limit[i]), y + 69]]} />}
          {NAMES.map(([d, name, c], j) => <g key={d}><T x={0} y={y + 24 + j * 13.5} a="start" c={ink.muted}>{name}</T>
            {results.chosen[d].map((run, s) => <Mark key={s} x={px(run.by_kind[i])} y={y + 20.5 + j * 13.5} c={c} size={3.6} shape={s ? 'square' : 'circle'} hollow={s === 1} />)}</g>)}
        </g>; })}
        {[50, 75, 100].map(v => <T key={v} x={px(v)} y={4 * 76 + 12} c={ink.muted}>{`${v}%`}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'first training', shape: 'circle', c: ink.neutral }, { name: 'second training', shape: 'square', hollow: true, c: ink.neutral }, { name: 'adding: limit 75 for Flip; best we found, 77.1, for Look up', line: true, c: ink.note }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function SharesBar({ x, y, w, shares }) {
  const cut = shares[0] * w;
  return <g><R x={x} y={y} w={cut} h={13} c={ink.note} fill={ink.note} r={0} sw={0.8} /><R x={x + cut} y={y} w={w - cut} h={13} c={ink.drawing} fill={ink.drawing} r={0} sw={0.8} /></g>;
}

export function ArrowsFigure() {
  const states = [['as given', read(1, 1, false)], ['maps × 3', read(3, 1, false)], ['× 3, normalised', read(3, 1, true)]];
  return <Figure id="ef-arrows">
    <Canvas label="One query and two keys as arrows. As given, the drawing row gets 67.0 percent of the attention. With both maps three times as large, the arrows are three times as long and the drawing row gets 99.8 percent. Divided by their size, the arrows are short again, whatever the growth, and the drawing row gets 60.2 percent." height={3 * 78} max={320}>
      {E => <g>{states.map(([name, s], i) => { const y = i * 78, k = 15, ox = 8, oy = y + 66;
        const arrow = (row, c, sw) => <L c={c} sw={sw} head={6} p={[[ox, oy], [ox + row[0] * k, oy - row[1] * k]]} />;
        return <g key={name}><L plain c={ink.axis} sw={1} p={[[ox, oy], [ox + 56, oy]]} />
          <L plain c={ink.truth} sw={7} p={[[ox, oy], [ox + s.q[0] * k * 0.72, oy - s.q[1] * k * 0.72]]} />
          {arrow(s.keys[0], ink.note, 2.4)}{arrow(s.keys[1], ink.drawing, 2.4)}
          <T x={76} y={y + 20} a="start" c={ink.text}>{name}</T>
          <T x={76} y={y + 35} a="start" c={ink.muted}>{`scores ${num(s.scores[0], 2)}, ${num(s.scores[1], 2)}`}</T>
          <SharesBar x={76} y={y + 41} w={E - 78} shares={s.shares} />
          <T x={76} y={y + 67} a="start" c={ink.drawing}>{`drawing row ${num(100 * s.shares[1], 1)}%`}</T></g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'query (thick, beneath the blue arrow)', line: true, c: ink.truth }, { name: 'key of the note row', line: true, c: ink.note }, { name: 'key of the drawing row', line: true, c: ink.drawing }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const LOG = { score: [8, 9, 10, 11, 13, 16, 21, 29, 43, 66, 105, 170, 280], loss: [4.6, 3.6, 3.1, 2.85, 2.7, 2.6, 2.53, 2.48, 2.44, 2.42, 2.41, 3.6, 5.9] };
export function LogFigure() {
  return <Figure id="ef-log">
    <Canvas label="An invented training log over 12 thousand steps. The loss falls until step 10 thousand, then jumps from 2.4 to 5.9. The largest attention score climbs from step 4 thousand on, from 13 to 280, long before the loss moves." height={196} max={320}>
      {E => { const x0 = 32, w = E - x0 - 10, px = i => x0 + i / 12 * w, ly = v => 78 - (v - 2) * 15, sy = v => 172 - (Math.log10(v) - 0.8) * 42;
        return <g>
          <T x={0} y={10} a="start" c={ink.text}>loss</T>{[2, 4].map(v => <g key={v}><T x={x0 - 6} y={ly(v) + 3.6} a="end" c={ink.muted}>{v}</T><L plain c={ink.faint} sw={1} p={[[x0, ly(v)], [x0 + w, ly(v)]]} /></g>)}
          <L plain c={ink.bad} sw={2.4} p={LOG.loss.map((v, i) => [px(i), ly(v)])} />
          <T x={0} y={98} a="start" c={ink.text}>largest attention score</T>{[10, 100].map(v => <g key={v}><T x={x0 - 6} y={sy(v) + 3.6} a="end" c={ink.muted}>{v}</T><L plain c={ink.faint} sw={1} p={[[x0, sy(v)], [x0 + w, sy(v)]]} /></g>)}
          <L plain c={ink.both} sw={2.4} dash="7 3" p={LOG.score.map((v, i) => [px(i), sy(v)])} />
          <T x={px(0)} y={190} a="start" c={ink.muted}>0</T><T x={px(6)} y={190} c={ink.muted}>steps</T><T x={px(12)} y={190} a="end" c={ink.muted}>12,000</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function RateFigure() {
  const points = [['1/100', 28.8], ['1/10', 30.6], ['full', 32.9]];
  return <Figure id="ef-rate">
    <Canvas label="Brown and others, model of 1 billion weights, right answers to picture questions. With an encoder learning at one hundredth of the usual rate 28.8 percent, at one tenth 30.6, at the full rate 32.9. Without an encoder 29.1." height={158} max={300}>
      {E => { const x0 = 34, w = E - x0 - 8, px = i => x0 + (i + 0.5) / 3 * w, py = v => 104 - (v - 28) * 17;
        return <g>{[28, 30, 32].map(v => <g key={v}><T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T><L plain c={ink.faint} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /></g>)}
          <L plain c={ink.both} sw={2.4} dash="7 3" p={[[x0, py(29.1)], [x0 + w, py(29.1)]]} />
          {points.map(([name, v], i) => <g key={name}><Mark x={px(i)} y={py(v)} c={ink.drawing} size={5} /><T x={px(i)} y={i ? py(v) - 11 : py(v) + 27} c={ink.text}>{v}</T><T x={px(i)} y={136} c={ink.muted}>{name}</T></g>)}
          <T x={x0 + w / 2} y={151} c={ink.muted}>rate of the encoder</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'with a picture encoder, trained from scratch', shape: 'circle', c: ink.drawing }, { name: 'without an encoder: 29.1', line: true, dash: '7 3', c: ink.both }]} />
  </Figure>;
}

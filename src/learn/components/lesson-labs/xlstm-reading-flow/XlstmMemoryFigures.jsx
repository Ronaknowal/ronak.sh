import { Box, Canvas, Cells, Figure, Key, L, Mark, Op, Plot, R, T, ink, num, vec, writes } from './XlstmShared.jsx';
import { gateLearning, matrixScan, scalarScan } from '../../../data/xlstm-memory-models.js';
import { xlstmExamples as examples } from '../../../data/xlstm-example-inputs.js';

/* Sections 1 to 5: the cells, the weighted ledger, stored scales, the matrix memory and its schedules. */

/** The three writes followed in sections 2 and 3. */
export const ledger = [0.2, -0.6, 0.8].map((value, i) => ({ value, writeLog: Math.log([1, 3, 9][i]), retention: 0.5 }));
/** The three addressed writes followed in section 4. */
export const addressed = [[1, 0], [0, 1], [1, 0]].map((key, i) => ({ key, query: [...key], value: [[2, -1], [0, 3], [4, 1]][i], writeLog: Math.log([1, 1, 2][i]), retention: 0.5 }));
/** Seven records with three key and two value coordinates, followed in section 5. */
export const records = examples.chunk.queries.map((query, i) => ({ query, key: examples.chunk.keys[i], value: examples.chunk.values[i], writeLog: examples.chunk.write_logs[i], retention: Math.exp(examples.chunk.forget_logs[i]) }));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/* ---------------------------------------------------------------- the three cells, one layout */

const parts = {
  lstm: { title: 'LSTM', gates: [['f', 46], ['i', 92], ['z', 128], ['o', 206]], write: 'i × z', w: 60, mid: 110, state: 'c', read: 'tanh' },
  slstm: { title: 'sLSTM', gates: [['f', 46], ['i', 92], ['z', 128], ['o', 206]], write: 'i × z', w: 60, mid: 110, state: 'c, n', read: 'c ÷ n' },
  mlstm: { title: 'mLSTM', gates: [['f', 46], ['i', 84], ['k', 108], ['v', 132], ['q', 168], ['o', 206]], write: 'i × k ⊗ v', w: 64, mid: 108, state: 'C, n', read: 'read' },
};
/** One recurrent cell, read from top to bottom. The state line runs from left to right. */
function Cell({ x, y = 0, kind, values }) {
  const { title, gates, write, w, mid, state, read } = parts[kind], s = y + 178, loop = kind !== 'mlstm';
  return <g>
    <T x={x} y={y + 11} a="start" b c={ink.text}>{title}</T>
    <Cells x={x + 84} y={y + 16} w={24} rows={[['x']]} c={ink.input} /><L p={[[x + 96, y + 34], [x + 96, y + 51]]} />
    {loop && <><Cells x={x + 138} y={y + 16} w={48} rows={[['last h']]} /><L p={[[x + 162, y + 34], [x + 162, y + 51]]} c={ink.text} sw={2.4} /></>}
    <Box x={x + 126} y={y + 52} w={186} c={ink.param}>learned maps</Box>
    {gates.map(([name, gx]) => <g key={name}><L p={[[x + gx, y + 70], [x + gx, y + 85]]} /><Cells x={x + gx - 9} y={y + 86} w={18} rows={[[name]]} />
      {values && <T x={x + (name === 'o' ? gx - 4 : gx + 4)} y={y + 115} a={name === 'o' ? 'end' : 'start'}>{values[name]}</T>}</g>)}
    {gates.filter(([name]) => 'izkv'.includes(name)).map(([name, gx]) => <L key={name} p={[[x + gx, y + 104], [x + gx, y + 123]]} />)}
    <L p={[[x + 46, y + 104], [x + 46, s - 7]]} /><L p={[[x + 206, y + 104], [x + 206, s - 7]]} />
    {kind === 'mlstm' && <L p={[[x + 168, y + 104], [x + 168, s - 10]]} />}
    <Box x={x + mid} y={y + 124} w={w}>{write}</Box><L p={[[x + mid, y + 142], [x + mid, s - 7]]} />
    {values && <T x={x + mid + 5} y={y + 159} a="start">{values.write}</T>}
    <Cells x={x} y={s - 9} w={28} rows={[[values ? values.old : state]]} />
    <L p={[[x + 28, s], [x + 39, s]]} plain /><Op x={x + 46} y={s} sign="×" /><L p={[[x + 53, s], [x + mid - 7, s]]} /><Op x={x + mid} y={s} />
    {values && <T x={x + 76} y={s - 5}>{values.kept}</T>}
    <L p={[[x + mid + 7, s], [x + 147, s]]} /><Box x={x + 168} y={s - 9} w={40}>{read}</Box><L p={[[x + 188, s], [x + 199, s]]} plain /><Op x={x + 206} y={s} sign="×" />
    <L p={[[x + 130, s], [x + 130, s + 25]]} /><Cells x={x + 114} y={s + 26} w={32} rows={[[values ? values.next : state]]} />
    <L p={[[x + 206, s + 7], [x + 206, s + 25]]} /><Cells x={x + (values ? 186 : 194)} y={s + 26} w={values ? 40 : 24} rows={[[values ? values.h : 'h']]} />
    <T x={x} y={s + 22} a="start">old {state}</T><T x={x + 110} y={s + 39} a="end">new {state}</T>
    {values && <T x={x + 206} y={s + 56}>new h</T>}
    {loop && <L p={[[x + (values ? 226 : 218), s + 35], [x + 233, s + 35], [x + 233, y + 25], [x + 188, y + 25]]} c={ink.text} sw={2.4} />}
  </g>;
}
export function LstmFigure() {
  return <Figure id="lstm-cell"><Canvas label="One LSTM cell. Learned maps turn the input and the last output into f, i, z and o. Half of the old content 0.8 is kept, a quarter of minus 0.4 is added, and the new content is 0.3" height={240}>
    {E => <Cell x={(E - 236) / 2} kind="lstm" values={{ f: '0.5', i: '0.25', z: '−0.4', o: '0.5', write: '−0.1', old: '0.8', kept: '0.4', next: '0.3', h: '0.146' }} />}
  </Canvas></Figure>;
}
export function CellPairFigure() {
  return <Figure id="slstm-and-mlstm"><Canvas label="The sLSTM cell and the mLSTM cell in the same layout. The sLSTM sends its output h back into the learned maps. The mLSTM has no such wire, stores a matrix, and reads it with a query" max={500} height={E => (E >= 492 ? 226 : 462)}>
    {E => (E >= 492 ? <g><Cell x={0} kind="slstm" /><Cell x={E - 236} kind="mlstm" /></g> : <g><Cell x={(E - 236) / 2} kind="slstm" /><Cell x={(E - 236) / 2} y={236} kind="mlstm" /></g>)}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 2 */

export function LedgerFigure() {
  const trace = scalarScan(ledger, 0.75, false);
  return <Figure id="ledger-steps"><Canvas label="Three steps of the ledger. Each step halves the old totals c and n and adds the new write to both" height={222}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 36} y={11}>kept</T><T x={x + 88} y={11} c={ink.input}>written</T><T x={x + 140} y={11} c={ink.computed}>total</T>
      {trace.map((r, t) => { const y = 34 + t * 64, old = trace[t - 1] || { cell: 0, normalizer: 0 }, w = [1, 3, 9][t]; return <g key={t}>
        <T x={x} y={y - 5} a="start" c={writes[t]} b>write {t + 1}</T>
        {[['c', old.cell / 2, w * ledger[t].value, r.cell], ['n', old.normalizer / 2, w, r.normalizer]].map(([name, kept, add, total], i) => { const v = y + i * 19; return <g key={name}>
          <T x={x} y={v + 12.6} a="start" c={ink.text}>{name}</T><Cells x={x + 14} y={v} w={44} rows={[[num(kept)]]} /><T x={x + 62} y={v + 12.6}>+</T>
          <Cells x={x + 66} y={v} w={44} rows={[[num(add)]]} c={writes[t]} /><T x={x + 114} y={v + 12.6}>=</T><Cells x={x + 118} y={v} w={44} rows={[[num(total)]]} sw={2.4} />
        </g>; })}
        <T x={x + 186} y={y + 12.6} a="end">c÷n</T><Cells x={x + 190} y={y} w={45} rows={[[num(r.estimate)]]} /><T x={x + 186} y={y + 31.6} a="end">h</T><Cells x={x + 190} y={y + 19} w={45} rows={[[num(r.hidden)]]} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/** Which old outputs reach which gate scores: one block of recurrent weights per head. */
export function HeadsFigure() {
  return <Figure id="recurrent-heads"><Canvas label="Six old outputs along the top and six gate scores down the side. Recurrent weights fill two three by three blocks, one per head. The other places hold no weight" height={172}>
    {E => { const x = (E - 206) / 2; return <g>
      <T x={x + 134} y={11} c={ink.computed}>last h</T>
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i}><T x={x + 74 + i * 24} y={28} c={ink.computed}>{i + 1}</T><T x={x + 54} y={46 + i * 22} a="end" c={ink.computed}>score {i + 1}</T>
        {[0, 1, 2, 3, 4, 5].map(j => { const on = (i < 3) === (j < 3); return <R key={j} x={x + 63 + j * 24} y={33 + i * 22} w={22} h={20} r={0} c={on ? ink.param : ink.axis} fill={on ? ink.param : 'none'} o={0.35} dash={on ? undefined : '3 3'} sw={on ? 1.6 : 1} />; })}</g>)}
    </g>; }}
  </Canvas><Key items={[{ name: 'learned recurrent weight', shape: 'square', c: ink.param }, { name: 'no connection between heads', line: true, dash: '4 3', c: ink.muted }]} /></Figure>;
}

/* ---------------------------------------------------------------- section 3 */

export function ScaleFigure() {
  const raw = scalarScan(ledger, 0.75, false), kept = scalarScan(ledger, 0.75);
  return <Figure id="raw-and-stored"><Canvas label="Raw totals c and n at three steps, divided by 1, 3 and 9. The stored totals are small and their ratio is the same" height={170}>
    {E => { const x = (E - 236) / 2; return <g>
      {['c', 'n', '', 'c′', 'n′'].map((name, i) => <T key={i} x={x} y={[32, 51, 0, 107, 126][i]} a="start" c={ink.text}>{name}</T>)}
      {raw.map((r, t) => { const c = x + 32 + t * 69; return <g key={t}>
        <T x={c + 32} y={11}>step {t + 1}</T><Cells x={c} y={19} w={64} rows={[[num(r.cell)], [num(r.normalizer)]]} h={19} />
        <L p={[[c + 20, 58], [c + 20, 93]]} /><T x={c + 28} y={79} a="start" c={ink.param}>÷ {[1, 3, 9][t]}</T>
        <Cells x={c} y={94} w={64} rows={[[num(kept[t].cell)], [num(kept[t].normalizer)]]} h={19} sw={2.4} />
        <T x={c + 32} y={149} c={ink.computed}>{num(r.estimate)}</T>
      </g>; })}
      <T x={x} y={149} a="start" c={ink.text}>c÷n</T><T x={x + 118} y={166} c={ink.muted}>the same before and after</T>
    </g>; }}
  </Canvas></Figure>;
}

export function GateLearningFigure() {
  return <Figure id="gate-gradient"><Canvas label="Forward: theta 0 gives write weight 1, content 0.7, mass 1.5, prediction 0.467 and loss 0.027. Backward: the loss falls by 0.052 for each unit of theta" height={246}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 92} y={15} a="end" c={ink.param}>θ</T><Cells x={x + 97} y={2} w={26} rows={[['0']]} c={ink.param} /><L p={[[x + 110, 20], [x + 110, 33]]} />
      <Box x={x + 110} y={34} w={66}>w = exp θ</Box><T x={x + 148} y={64} a="start">w = 1</T>
      <L p={[[x + 98, 52], [x + 46, 77]]} /><L p={[[x + 122, 52], [x + 164, 77]]} />
      <Box x={x + 46} y={78} w={90}>−0.1 + 0.8 w</Box><Box x={x + 164} y={78} w={66}>0.5 + w</Box>
      <L p={[[x + 46, 96], [x + 46, 109]]} /><L p={[[x + 164, 96], [x + 164, 109]]} />
      <Cells x={x + 28} y={110} w={36} rows={[['0.7']]} /><Cells x={x + 146} y={110} w={36} rows={[['1.5']]} />
      <T x={x + 2} y={142} a="start">content</T><T x={x + 208} y={142} a="end">mass</T>
      <L p={[[x + 58, 128], [x + 98, 147]]} /><L p={[[x + 152, 128], [x + 118, 147]]} /><Op x={x + 108} y={154} sign="÷" />
      <L p={[[x + 108, 161], [x + 108, 173]]} /><Cells x={x + 86} y={174} w={44} rows={[['0.467']]} /><T x={x + 80} y={187} a="end">prediction</T>
      <L p={[[x + 108, 192], [x + 108, 205]]} /><Box x={x + 108} y={206} w={92}>½ (y − 0.7)²</Box>
      <T x={x + 108} y={241}>loss 0.027</T>
      <L p={[[x + 154, 215], [x + 230, 215], [x + 230, 11], [x + 126, 11]]} c={ink.backward} dash="5 4" />
      <T x={x + 224} y={26} a="end" c={ink.backward}>−0.052</T>
    </g>; }}
  </Canvas></Figure>;
}
export function GateCurveFigure() {
  let theta = 0; const path = [[0, 0]];
  for (let t = 1; t <= 200; t += 1) { theta = gateLearning(theta).next; if ([20, 50, 100, 200].includes(t)) path.push([t, theta]); }
  return <Figure id="gate-descent"><Plot label="Half squared error against theta. Two hundred gradient steps move theta from 0 towards the lowest point at 1.504" h={110} left={36} pad={8} x={[0, 1, 2, 3]} y={[0, 0.01, 0.02, 0.03]} xName="θ" yName="loss">
    {({ X, Y }) => <g><L plain c={ink.computed} sw={2.2} p={Array.from({ length: 91 }, (_, i) => [X(i / 30), Y(gateLearning(i / 30).loss)])} />
      {path.map(([t, v]) => <Mark key={t} x={X(v)} y={Y(gateLearning(v).loss)} c={ink.param} size={4} />)}</g>}
  </Plot><Key items={[{ name: 'loss', line: true, c: ink.computed }, { name: `θ after 0, 20, 50, 100 and 200 steps: ${path.map(([, v]) => num(v, 2)).join(', ')}`, shape: 'circle', c: ink.param }]} /></Figure>;
}

/* ---------------------------------------------------------------- section 4 */

export function OuterFigure() {
  return <Figure id="outer-product"><Canvas label="The value 2, −1 written under the key 1, 0 fills only the first row. Under the key 0.5, 1 it fills both rows" height={90}>
    {E => { const x = (E - 236) / 2; return [[[1, 0], 0], [[0.5, 1], 124]].map(([key, dx]) => { const c = x + dx; return <g key={dx}>
      <T x={c + 12} y={44 - 5} c={ink.input}>key</T><T x={c + 72} y={11} c={ink.input}>value</T>
      <Cells x={c + 36} y={17} w={36} rows={[['2', '−1']]} c={ink.input} /><Cells x={c} y={44} w={26} rows={key.map(v => [num(v)])} c={ink.input} />
      <Cells x={c + 36} y={44} w={36} rows={key.map(k => [num(2 * k), num(-k)])} />
    </g>; }); }}
  </Canvas></Figure>;
}
export function MatrixWritesFigure() {
  const trace = matrixScan(addressed, { stabilized: false });
  return <Figure id="matrix-writes"><Canvas label="Three writes into a two by two matrix. Each step halves the old matrix and adds the new outer product. The last column is the normalizer n" height={236}>
    {E => { const x = (E - 236) / 2; return <g>
      {['kept', 'written', 'C'].map((name, i) => <T key={name} x={x + 31 + i * 71} y={11} c={i === 1 ? ink.input : ink.computed}>{name}</T>)}<T x={x + 221} y={11} c={ink.computed}>n</T>
      {trace.map((r, t) => { const y = 38 + t * 72, w = [1, 1, 2][t], old = t ? trace[t - 1].cell : [[0, 0], [0, 0]], row = addressed[t]; return <g key={t}>
        <T x={x} y={y - 6} a="start" c={writes[t]}>key {vec(row.key)}, weight {w}</T>
        <Cells x={x} y={y} w={31} rows={old.map(a => a.map(v => num(v / 2)))} /><T x={x + 66.5} y={y + 21.6}>+</T>
        <Cells x={x + 71} y={y} w={31} rows={row.key.map(k => row.value.map(v => num(w * k * v)))} c={writes[t]} /><T x={x + 137.5} y={y + 21.6}>=</T>
        <Cells x={x + 142} y={y} w={31} rows={r.cell.map(a => a.map(v => num(v)))} sw={2.4} /><Cells x={x + 207} y={y} w={28} rows={r.normalizer.map(v => [num(v)])} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}
export function SignedReadFigure() {
  return <Figure id="signed-read"><Canvas label="Two writes with opposite keys. The matches +1 and −1 cancel, the products 2 and 1 add up to 3, and the read 3 lies outside the written values −1 to 2" height={140}>
    {E => { const x = (E - 236) / 2, X = v => x + 20 + (v + 2) * 33; return <g>
      <T x={x + 124} y={11} c={writes[0]}>write 1</T><T x={x + 176} y={11} c={writes[1]}>write 2</T><T x={x + 220} y={11}>sum</T>
      {[['q × key', '1', '−1', '0'], ['value', '2', '−1', ''], ['product', '2', '1', '3']].map(([name, a, b, total], i) => <g key={name}><T x={x} y={31 + i * 21} a="start" c={ink.text}>{name}</T>
        <Cells x={x + 102} y={18 + i * 21} w={44} rows={[[a]]} c={writes[0]} /><Cells x={x + 154} y={18 + i * 21} w={44} rows={[[b]]} c={writes[1]} />{total && <Cells x={x + 206} y={18 + i * 21} w={28} rows={[[total]]} />}</g>)}
      <L plain c={ink.axis} p={[[X(-2), 104], [X(4), 104]]} /><L plain sw={5} c={ink.axis} p={[[X(-1), 104], [X(2), 104]]} />
      <Mark x={X(2)} y={104} c={writes[0]} /><Mark x={X(-1)} y={104} c={writes[1]} /><Mark x={X(3)} y={104} c={ink.computed} shape="diamond" />
      {[-2, -1, 0, 1, 2, 3, 4].map(v => <T key={v} x={X(v)} y={125} c={ink.muted}>{num(v)}</T>)}
    </g>; }}
  </Canvas><Key items={[{ name: 'written values, 2 and −1', shape: 'circle', c: writes[0] }, { name: 'the read, 3', shape: 'diamond', c: ink.computed }]} /></Figure>;
}
export function FloorFigure() {
  const row = [{ key: [0.25], query: [0.5], value: [4], writeLog: 2, retention: 0.5 }], a = matrixScan(row, { stabilized: false })[0], b = matrixScan(row)[0];
  return <Figure id="read-floor"><Canvas label="The same read three ways. Raw numbers give 3.695. Scaled numbers with a scaled floor give 3.695. Scaled numbers with a floor of 1 give 0.5" height={178}>
    {E => { const x = (E - 236) / 2; return <g>
      {['total', 'match', 'floor', 'read'].map((name, i) => <T key={name} x={x + [24, 78, 130, 212][i]} y={11} c={ink.computed}>{name}</T>)}
      {[['raw numbers', a.numerator[0], a.mass, 1, a.read[0]], ['all scaled by exp(−2)', b.numerator[0], b.mass, b.floor, b.read[0]], ['floor left at 1', b.numerator[0], b.mass, 1, b.numerator[0]]].map(([name, total, mass, floor, read], i) => { const y = 34 + i * 52; return <g key={name}>
        <T x={x} y={y - 5} a="start" c={i === 2 ? ink.backward : ink.text}>{name}</T>
        <Cells x={x} y={y} w={48} rows={[[num(total)]]} /><Cells x={x + 54} y={y} w={48} rows={[[num(mass)]]} sw={mass > floor ? 3 : 1.2} /><Cells x={x + 106} y={y} w={48} rows={[[num(floor)]]} sw={floor > mass ? 3 : 1.2} />
        <L p={[[x + 157, y + 9], [x + 185, y + 9]]} /><Cells x={x + 188} y={y} w={48} rows={[[num(read)]]} c={i === 2 ? ink.backward : ink.computed} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}
/** The read circuit, forwards in grey and backwards in orange, on both sides of the floor. */
export function ReadGradientFigure() {
  const cases = [['floor decides', '[0.2, 0.1]', '[0.45, 0.1]', '0.12', '1', '[0.45, 0.1]', '[2.5, −1]'], ['match decides', '[2, 1]', '[4.5, 1]', '1.2', '1.2', '[3.75, 0.833]', '[0.694, −1.389]']];
  const Panel = ({ x, y, data: [title, q, u, s, d, r, g], both }) => <g>
    <T x={x} y={y + 11} a="start" b c={ink.text}>{title}</T><Cells x={x + 70} y={y + 19} w={96} rows={[[`q = ${q}`]]} c={ink.input} />
    <L p={[[x + 104, y + 37], [x + 70, y + 55]]} /><L p={[[x + 132, y + 37], [x + 172, y + 55]]} />
    <Box x={x + 66} y={y + 56} w={72}>u = Cᵀq</Box><Box x={x + 176} y={y + 56} w={66}>s = nᵀq</Box>
    <L p={[[x + 66, y + 74], [x + 66, y + 85]]} /><L p={[[x + 176, y + 74], [x + 176, y + 85]]} />
    <Cells x={x + 28} y={y + 86} w={76} rows={[[u]]} /><Cells x={x + 156} y={y + 86} w={40} rows={[[s]]} />
    <L p={[[x + 176, y + 104], [x + 176, y + 115]]} /><Box x={x + 172} y={y + 116} w={78}>max(|s|, 1)</Box>
    <L p={[[x + 172, y + 134], [x + 172, y + 145]]} /><Cells x={x + 152} y={y + 146} w={40} rows={[[d]]} /><T x={x + 146} y={y + 159} a="end">d</T>
    <L p={[[x + 66, y + 104], [x + 66, y + 175]]} /><L p={[[x + 172, y + 164], [x + 172, y + 185], [x + 104, y + 185]]} />
    <Box x={x + 66} y={y + 176} w={72}>r = u ÷ d</Box><L p={[[x + 66, y + 194], [x + 66, y + 205]]} /><Cells x={x + 14} y={y + 206} w={104} rows={[[r]]} />
    <L p={[[x + 14, y + 215], [x + 4, y + 215], [x + 4, y + 28], [x + 68, y + 28]]} c={ink.backward} dash="5 4" />
    {both && <L p={[[x + 118, y + 215], [x + 226, y + 215], [x + 226, y + 28], [x + 168, y + 28]]} c={ink.backward} dash="5 4" />}
    <T x={x + 118} y={y + 241} c={ink.backward}>slope for q {g}</T>
  </g>;
  return <Figure id="read-gradient"><Canvas label="The read circuit twice. When the floor decides, only the route through u carries a gradient to the query. When the match decides, both routes do" max={500} height={E => (E >= 492 ? 246 : 506)}>
    {E => (E >= 492 ? <g><Panel x={2} y={0} data={cases[0]} /><Panel x={E - 234} y={0} data={cases[1]} both /></g>
      : <g><Panel x={(E - 232) / 2} y={0} data={cases[0]} /><Panel x={(E - 232) / 2} y={260} data={cases[1]} both /></g>)}
  </Canvas><Key items={[{ name: 'forward', line: true, c: ink.line }, { name: 'gradient', line: true, dash: '5 4', c: ink.backward }]} /></Figure>;
}

/* ---------------------------------------------------------------- section 5 */

export function CausalFigure() {
  const trace = matrixScan(records, { stabilized: false });
  return <Figure id="causal-grid"><Canvas label="Seven queries down the side and seven writes along the top. Each query uses only its own and earlier writes. The fifth row is outlined" height={166}>
    {E => { const x = (E - 234) / 2; return <g>
      <T x={x + 124} y={11} c={ink.input}>write</T><T x={x} y={11} a="start" c={ink.input}>query</T>
      {records.map((_, t) => <g key={t}><T x={x + 31.5 + t * 31} y={26} c={ink.muted}>{t + 1}</T><T x={x + 8} y={44.6 + t * 19} a="end" c={ink.muted}>{t + 1}</T>
        {records.map((_, j) => (j <= t ? <Cells key={j} x={x + 16 + j * 31} y={31 + t * 19} w={31} rows={[[num(trace[t].coefficients[j], 1)]]} sw={t === 4 ? 2.8 : 1.1} c={t === 4 ? ink.text : ink.computed} />
          : <L key={j} plain c={ink.axis} p={[[x + 27 + j * 31, 36 + t * 19], [x + 35 + j * 31, 44 + t * 19]]} />))}</g>)}
    </g>; }}
  </Canvas></Figure>;
}
/** The first record of a chunk: old memory and the new write are added before the one division. */
export function JoinFigure() {
  const { cell, normalizer } = examples.incoming, row = records[0], keep = row.retention, a = Math.exp(row.writeLog) * dot(row.key, row.query);
  const old = [...[0, 1].map(j => keep * cell.reduce((s, r, k) => s + r[j] * row.query[k], 0)), keep * dot(normalizer, row.query)], fresh = [...row.value.map(v => a * v), a], sum = old.map((v, i) => v + fresh[i]), d = Math.max(Math.abs(sum[2]), 1);
  return <Figure id="chunk-join"><Canvas label={`Old memory gives ${old.map(v => num(v)).join(', ')} and the new write gives ${fresh.map(v => num(v)).join(', ')}. They are added column by column, and then divided once by ${num(d)}`} height={156}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 116} y={11} c={ink.computed}>total</T><T x={x + 206} y={11} c={ink.computed}>match</T>
      {[['old memory', old, writes[0]], ['new write', fresh, writes[1]], ['sum', sum, ink.text]].map(([name, v, c], i) => <g key={name}><T x={x} y={31.6 + i * 24} a="start" c={c}>{name}</T>
        {v.map((value, j) => <Cells key={j} x={x + 66 + j * 57 + (j === 2 ? 2 : 0)} y={18 + i * 24} w={54} rows={[[num(value)]]} c={c === ink.text ? ink.computed : c} sw={i === 2 ? 2.4 : 1.4} />)}</g>)}
      <L p={[[x + 93, 84], [x + 93, 131]]} /><L p={[[x + 150, 84], [x + 150, 131]]} /><L p={[[x + 207, 84], [x + 207, 108], [x + 153, 108]]} plain /><L p={[[x + 147, 108], [x + 96, 108]]} plain />
      <Op x={x + 93} y={108} sign="÷" /><Op x={x + 150} y={108} sign="÷" />
      <T x={x} y={145.6} a="start" c={ink.text}>read</T>{[0, 1].map(j => <Cells key={j} x={x + 66 + j * 57} y={132} w={54} rows={[[num(sum[j] / d)]]} sw={2.4} />)}
      <T x={x + 182} y={145.6} a="start">÷ {num(d)}</T>
    </g>; }}
  </Canvas></Figure>;
}

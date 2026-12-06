import { Canvas, Cells, Figure, Lines, Op, Plus, T, Wire, ink, num, panelDrawing, stack } from './TransformerBlockShared.jsx';
import { blockDefault, feedforwardTrace } from '../../data/transformer-block-models.js';

/* Static drawings. Coordinates are tenths of the label size (see TransformerBlockShared.jsx):
 * a phone column is 260 units wide, a desktop column about 585. */

const X = [[1, 2, 5, 8], [3, 0, 2, 1]], BLANK = [['', '', '', ''], ['', '', '', '']];

/* ------------------------------------------------------------ §1 */

export function BlockWorkspaceDrawing() {
  return <Figure><Canvas label="Two movement points with two coordinates each, at the left, multiply a learned map with two rows and four columns, above, to give two workspace rows of four features" draw={full => {
    const U = Math.min(full, 330), off = (full - U) / 2, left = 34, cw = Math.min(46, (U - 2 * left - 24) / 4), gx = U - 4 * cw - 2, px = gx - 2 * left - 20;
    return { height: 152, el: <g transform={`translate(${off} 0)`}>
      <T x={gx} y={10} a="start" c={ink.param}>learned map W</T>
      <Cells x={gx} y={16} cw={cw} rows={[[-.8, 3.2, 6.4, 12], [3.2, -.8, .4, -2]]} role="param" />
      <Wire points={[[gx + 2 * cw, 53], [gx + 2 * cw, 72]]} />
      <T x={px} y={70} a="start" c={ink.input}>points</T>
      <Cells x={px} y={76} cw={left} rows={[[.75, .5], [.25, 1]]} role="input" />
      <T x={px + left / 2} y={122} c={ink.muted}>x</T><T x={px + left * 1.5} y={122} c={ink.muted}>y</T>
      <Wire points={[[px + 2 * left + 2, 93], [gx - 2, 93]]} />
      <Cells x={gx} y={76} cw={cw} rows={X} />
      <T x={gx + 2 * cw} y={122} c={ink.muted}>features 1 to 4</T>
      <T x={gx} y={142} a="start" c={ink.computed}>workspace X</T>
    </g> };
  }} /></Figure>;
}

/** Two positions side by side: attention crosses between them, the feed-forward step does not. */
export function BlockCommunicationFigure() {
  return <Figure><Canvas label="Two positions drawn as two columns. Lines from both input rows reach both attention boxes. Each attention update is added to that position's saved row to give Z. The same feed-forward network then acts on each column separately, and its update is added to the saved Z to give Y." draw={full => {
    const U = Math.min(full, 400), off = (full - U) / 2, half = U / 2, cw = Math.min(27, (half - 26) / 4), w = 4 * cw;
    const cx = [half - 9 - w / 2, half + 9 + w / 2], outer = [cx[0] - w / 2 - 11, cx[1] + w / 2 + 11];
    const rows = (y, values, role) => [0, 1].map(i => <Cells key={i} x={cx[i] - w / 2} y={y} cw={cw} rows={values[i]} role={role} />);
    const rail = (i, from, to) => <Wire key={i} points={[[cx[i] + (i ? 1 : -1) * w / 2, from], [outer[i], from], [outer[i], to], [cx[i] + (i ? 7 : -7), to]]} />;
    return { height: 296, el: <g transform={`translate(${off} 0)`}>
      {[0, 1].map(i => <T key={i} x={cx[i]} y={10} c={ink.input}>position {i + 1}</T>)}
      {rows(16, X, 'input')}
      {[0, 1].map(i => [0, 1].map(j => <Wire key={`${i}${j}`} points={[[cx[i] + (j - i) * 9, 33], [cx[j] + (i - j) * 14, 68]]} />))}
      {[0, 1].map(i => <g key={i}><Op x={cx[i]} y={68} w={72} lines="attention" /><Wire points={[[cx[i], 86], [cx[i], 98]]} /><Plus x={cx[i]} y={105} /><Wire points={[[cx[i], 112], [cx[i], 124]]} /></g>)}
      {[0, 1].map(i => rail(i, 24.5, 105))}
      {rows(124, BLANK, 'computed')}
      <T x={half} y={156} c={ink.computed}>Z</T>
      {[0, 1].map(i => <g key={i}><Wire points={[[cx[i], 141], [cx[i], 168]]} /><Op x={cx[i]} y={168} w={72} lines="same FFN" /><Wire points={[[cx[i], 186], [cx[i], 198]]} /><Plus x={cx[i]} y={205} /><Wire points={[[cx[i], 212], [cx[i], 224]]} /></g>)}
      {[0, 1].map(i => rail(i, 132.5, 205))}
      {rows(224, BLANK, 'computed')}
      <T x={half} y={256} c={ink.computed}>Y</T>
      <T x={half} y={276} c={ink.muted}>outer lines: saved rows</T>
    </g> };
  }} /></Figure>;
}

export function BlockStackDrawing() {
  return <Figure><Canvas label="The input table passes through block 1 and block 2; each returns a table with the same number of rows and columns; a task readout follows" draw={full => {
    const U = Math.min(full, 300), off = (full - U) / 2, cw = 12, cx = U - 78, at = [0, 70, 140];
    return { height: 222, el: <g transform={`translate(${off} 0)`}>
      {at.map((y, i) => <g key={y}>
        {[0, 1].map(r => [0, 1, 2, 3].map(c => <rect key={`${r}${c}`} x={cx - 2 * cw + c * cw} y={y + r * 12 + 1} width={cw} height={12} fill="none" stroke={i ? ink.computed : ink.input} strokeWidth="1.2" />))}
        <Lines x={0} mid={y + 13} lines={i ? `after block ${i}: L × d` : 'input table: L × d'} c={i ? ink.computed : ink.input} />
        <Wire points={[[cx, y + 25], [cx, y + 37]]} />
        <Op x={cx} y={y + 37} w={i === 2 ? 96 : 60} lines={i === 2 ? 'task readout' : `block ${i + 1}`} />
        <Lines x={0} mid={y + 46} lines={i === 2 ? 'e.g. class scores' : 'own weights'} />
        {i < 2 && <Wire points={[[cx, y + 55], [cx, y + 70]]} />}
      </g>)}
    </g> };
  }} /></Figure>;
}

/* ------------------------------------------------------------ §2: the block itself */

const s = (name, role) => ({ strip: 4, name, role });
export const anatomy = {
  pre: [s('X', 'input'), { op: 'Norm₁' }, { op: 'Attention' }, { add: 0 }, s('Z'), { op: 'Norm₂' }, { op: 'FFN' }, { add: 4 }, s('Y')],
  post: [s('X', 'input'), { op: 'Attention' }, { add: 0 }, { op: 'Norm₁' }, s('Z'), { op: 'FFN' }, { add: 4 }, { op: 'Norm₂' }, s('Y')],
};
const small = (items, w) => stack(items, { w: Math.min(w, 170), x: Math.max(0, (w - 170) / 2), nameW: 20, railW: 18, opW: Math.min(70, Math.min(w, 170) - 42) });

export function BlockAnatomyFigure() {
  return <Figure><Canvas label="The two Transformer blocks, top to bottom. Pre-norm: X, Norm 1, Attention, add saved X, Z, Norm 2, FFN, add saved Z, Y. Post-norm: X, Attention, add saved X, Norm 1, Z, FFN, add saved Z, Norm 2, Y." draw={U =>
    panelDrawing(U, ['pre-norm', 'post-norm'], 120, (i, w) => small(anatomy[i ? 'post' : 'pre'], w), { most: 330 })} /></Figure>;
}

/* ------------------------------------------------------------ §3 */

export function BlockAxisDrawing() {
  const sequences = [X, [[2, 2, 6, 6], [0, 4, 0, 4]]];
  return <Figure><Canvas label="Two sequences with two positions each. Every row has its own mean; no statistic crosses to another position or sequence." draw={full => {
    const U = Math.min(full, 420), off = (full - U) / 2, nameW = 66, cw = (U - nameW - 78) / 4;
    return { height: 124, el: <g transform={`translate(${off} 0)`}>
      {sequences.map((rows, q) => rows.map((values, p) => {
        const y = 16 + q * 64 + p * 22;
        return <g key={`${q}${p}`}>
          {p === 0 && <T x={0} y={y - 5} a="start" c={ink.muted}>sequence {q + 1}</T>}
          <T x={0} y={y + 12} a="start" c={ink.input}>position {p + 1}</T>
          <Cells x={nameW} y={y} cw={cw} rows={values} role="input" />
          <Wire points={[[nameW + 4 * cw + 2, y + 8.5], [nameW + 4 * cw + 22, y + 8.5]]} />
          <T x={nameW + 4 * cw + 26} y={y + 12} a="start" c={ink.computed}>mean {num(values.reduce((a, b) => a + b) / 4)}</T>
        </g>;
      }))}
    </g> };
  }} /></Figure>;
}

/* ------------------------------------------------------------ §4: matrix panels shared by the FFN drawings */

/** Inputs at the left, one learned column per response. With `products`, each cell also prints
 * weight × input. The column sums appear below, then the activation. */
export function upPanel({ w, input, map, responses, products = false, title, activation, hidden, short = false }) {
  const inW = short ? 22 : 40, cw = (w - inW - 4) / map[0].length, ch = products ? 28 : 17, top = 15 + (products ? 13 : 0), bottom = top + map.length * ch;
  const el = <g>
    {title && <T x={0} y={9} a="start" c={ink.param}>{title}</T>}
    {products && map[0].map((_, j) => <T key={j} x={inW + 4 + (j + .5) * cw} y={23} c={ink.param}>{cw > 64 ? `detector ${j + 1}` : `det. ${j + 1}`}</T>)}
    {map.map((weights, i) => <g key={i}>
      <Cells x={0} y={top + i * ch} cw={inW} ch={ch} rows={[input[i]]} role="input" />
      {products
        ? weights.map((weight, j) => <g key={j}>
          <rect x={inW + 4 + j * cw} y={top + i * ch} width={cw} height={ch} fill="none" stroke={ink.param} strokeWidth="1" />
          <T x={inW + 4 + (j + .5) * cw} y={top + i * ch + 11.5} c={ink.param}>{num(weight, 2)}</T>
          <T x={inW + 4 + (j + .5) * cw} y={top + i * ch + 23.5} c={ink.computed}>{num(weight * input[i], cw > 64 ? 3 : 2)}</T></g>)
        : <Cells x={inW + 4} y={top + i * ch} cw={cw} rows={weights} role="param" digits={2} />}
    </g>)}
    <T x={inW} y={bottom + 18} a="end" c={ink.muted}>sum</T>
    <Cells x={inW + 4} y={bottom + 6} cw={cw} rows={responses} />
    {hidden && <g><T x={inW} y={bottom + 40} a="end" c={ink.muted}>{activation}</T><Wire points={[[inW + 4 + cw * map[0].length / 2, bottom + 23], [inW + 4 + cw * map[0].length / 2, bottom + 29]]} head={false} />
      <Cells x={inW + 4} y={bottom + 28} cw={cw} rows={hidden} /></g>}
  </g>;
  return { el, height: bottom + (hidden ? 46 : 24) };
}
/** Hidden responses at the left, one write direction per row; the column sums are the update. */
export function downPanel({ w, hidden, map, output, title }) {
  const inW = 40, cw = (w - inW - 4) / map[0].length, ch = 28, top = 28, bottom = top + map.length * ch;
  const el = <g>
    <T x={0} y={9} a="start" c={ink.param}>{title}</T>
    {map[0].map((_, j) => <T key={j} x={inW + 4 + (j + .5) * cw} y={23} c={ink.param}>out {j + 1}</T>)}
    {map.map((weights, i) => <g key={i}>
      <Cells x={0} y={top + i * ch} cw={inW} ch={ch} rows={[hidden[i]]} />
      {weights.map((weight, j) => <g key={j}>
        <rect x={inW + 4 + j * cw} y={top + i * ch} width={cw} height={ch} fill="none" stroke={ink.param} strokeWidth="1" />
        <T x={inW + 4 + (j + .5) * cw} y={top + i * ch + 11.5} c={ink.param}>{num(weight, 2)}</T>
        <T x={inW + 4 + (j + .5) * cw} y={top + i * ch + 23.5} c={ink.computed}>{num(weight * hidden[i], 2)}</T></g>)}
    </g>)}
    <T x={inW} y={bottom + 18} a="end" c={ink.muted}>sum</T>
    <Cells x={inW + 4} y={bottom + 6} cw={cw} rows={output} />
  </g>;
  return { el, height: bottom + 24 };
}

/* ------------------------------------------------------------ §6 */

export function BlockMovementArchitectureDrawing() {
  const steps = [
    { name: ['45 records', '(x, y, time)'], f: 3, rows: 45, role: 'input' }, { op: 'scale, map, add bias' },
    { name: ['45 rows ×', '24 features'], f: 24, rows: 45 }, { op: 'block 1' }, { op: 'block 2' }, { op: 'final LayerNorm' },
    { name: ['45 rows ×', '24 features'], f: 24, rows: 45 }, { op: 'mean of valid rows' },
    { name: ['one summary,', '24 features'], f: 24, rows: 1 }, { op: 'output map + bias' }, { name: ['15 class scores', '(logits)'], f: 15, rows: 1 },
  ];
  return <Figure><Canvas label="The movement classifier, top to bottom: 45 records of x, y and time; a fixed scaling and a learned map with bias; 45 rows of 24 features; block 1; block 2; a final LayerNorm; the mean of the valid rows; one 24-feature summary; an output map with bias; 15 class scores" draw={full => {
    const U = Math.min(full, 400), off = (full - U) / 2, nameW = 98, cx = nameW + (U - nameW) / 2, unit = (U - nameW - 8) / 24;
    let y = 0;
    const parts = steps.map((step, i) => {
      const h = step.op ? 18 : step.rows === 45 ? 34 : 16, top = y, next = i < steps.length - 1;
      y += h + 11;
      return <g key={i}>
        {step.op ? <Op x={cx} y={top} w={Math.max(60, step.op.length * 6 + 14)} lines={step.op} />
          : <g><rect x={cx - step.f * unit / 2} y={top} width={step.f * unit} height={h} fill={step.role ? '#13262b' : '#1d1730'} stroke={ink[step.role ?? 'computed']} strokeWidth="1.2" />
            {Array.from({ length: step.f - 1 }, (_, k) => <line key={k} x1={cx - step.f * unit / 2 + (k + 1) * unit} x2={cx - step.f * unit / 2 + (k + 1) * unit} y1={top} y2={top + h} stroke={ink[step.role ?? 'computed']} strokeWidth=".4" />)}
            <Lines x={0} mid={top + h / 2} lines={step.name} c={ink[step.role ?? 'computed']} /></g>}
        {next && <Wire points={[[cx, top + h], [cx, top + h + 11]]} />}
      </g>;
    });
    return { height: y - 4, el: <g transform={`translate(${off} 0)`}>{parts}</g> };
  }} /></Figure>;
}

/* ------------------------------------------------------------ §7 */

export function BlockGradientDirectionsDrawing() {
  const c = [-3, -2, 1, 4], s1 = Math.sqrt(7.5 + 1e-5);
  const rows = [['common offset', [1, 1, 1, 1], [0, 0, 0, 0]], ['radial: the centered row c', c, c.map(v => v * 1e-5 / s1 ** 3)], ['perpendicular contrast', [3, -4, 1, 0], [3, -4, 1, 0].map(v => v / s1)]];
  return <Figure><Canvas label="Three directions multiplied by the LayerNorm derivative. A common offset becomes zero, the radial direction almost zero, and the perpendicular contrast is divided by s." draw={full => {
    const U = Math.min(full, 440), off = (full - U) / 2, inW = (U - 34) * .44 / 4, outW = (U - 34) * .56 / 4;
    return { height: 156, el: <g transform={`translate(${off} 0)`}>
      <T x={2 * inW} y={10} c={ink.muted}>change in x</T><T x={4 * inW + 34 + 2 * outW} y={10} c={ink.backward}>change in output</T>
      {rows.map(([name, from, to], i) => <g key={name}><T x={0} y={32 + 46 * i} a="start">{name}</T>
        <Cells x={0} y={38 + 46 * i} cw={inW} rows={from} role="input" />
        <Wire points={[[4 * inW + 5, 46.5 + 46 * i], [4 * inW + 29, 46.5 + 46 * i]]} c={ink.backward} dash="4 3" />
        <Cells x={4 * inW + 34} y={38 + 46 * i} cw={outW} rows={to} role="backward" /></g>)}
    </g> };
  }} /></Figure>;
}

export function BlockDerivativeRoutesDrawing() {
  const x = s('x', 'input'), y = s('y');
  const items = [[x, { op: 'Norm' }, { op: 'F' }, { add: 0 }, y], [x, { op: 'F' }, { add: 0 }, { op: 'Norm' }, y]];
  return <Figure><Canvas label="One residual step. Pre-norm: x passes through Norm and F, and the saved x is added last. Post-norm: x passes through F, the saved x is added, and Norm acts on the sum." draw={U =>
    panelDrawing(U, ['pre-norm step', 'post-norm step'], 120, (i, w) => small(items[i], w), { most: 330 })} /></Figure>;
}

export function BlockVarianceDrawing() {
  const choose = [1, 8, 28, 56, 70, 56, 28, 8, 1];
  const data = [[[-8, .5], [8, .5]], choose.map((c, k) => [2 * k - 8, c / 256])];
  return <Figure><Canvas label="Probability of each total after eight additions of plus or minus one. The same sign eight times gives minus 8 or 8, each with probability one half. Eight independent signs give totals from minus 8 to 8 concentrated near zero." draw={U =>
    panelDrawing(U, ['the same sign, eight times', 'eight independent signs'], 230, (i, full) => {
      const w = Math.min(full, 290), x = v => 14 + (w - 28) * (v + 8) / 16, h = 64;
      return { height: h + 30, el: <g>
        <line x1={4} x2={w - 4} y1={h} y2={h} stroke={ink.axis} strokeWidth="1" />
        {data[i].map(([v, p]) => <rect key={v} x={x(v) - 4} y={h - p * 120} width={8} height={p * 120} fill={ink.computed} />)}
        {[-8, -4, 0, 4, 8].map(v => <T key={v} x={x(v)} y={h + 13} c={ink.muted}>{num(v)}</T>)}
        <T x={w / 2} y={h + 26} c={ink.muted}>total after 8 additions</T>
      </g> };
    })} /></Figure>;
}

/* ------------------------------------------------------------ §8 */

/** A small mask: rows receive, columns donate; a crossed cell may not be read. */
function Mask({ x, y, size, blocked }) {
  return <g>{[0, 1, 2].map(r => [0, 1, 2].map(c => { const bx = x + c * size, by = y + r * size, cut = blocked(r, c);
    return <g key={`${r}${c}`}><rect x={bx} y={by} width={size} height={size} fill={cut ? 'none' : '#241b3a'} stroke={ink.computed} strokeWidth="1" />
      {cut && <g stroke={ink.text} strokeWidth="1.2"><line x1={bx + 3} y1={by + 3} x2={bx + size - 3} y2={by + size - 3} /><line x1={bx + 3} y1={by + size - 3} x2={bx + size - 3} y2={by + 3} /></g>}</g>;
  }))}</g>;
}
export function BlockTaskFigure() {
  return <Figure><Canvas label="Encoder and decoder. The encoder reads source tokens A, B and padding; its self-attention never reads the padding column. The decoder reads BOS, a, b; its self-attention reads only the present and the past. Cross-attention takes queries from the decoder and keys and values from the encoder rows, and never reads padding. A next-token head predicts a, b, c." draw={full => {
    const U = Math.min(full, 420), off = (full - U) / 2, half = U / 2, cx = [half / 2 - 4, half * 1.5 + 4], cw = 30, box = 100;
    const tokens = (i, y, values, role) => <Cells x={cx[i] - 1.5 * cw} y={y} cw={cw} rows={values} role={role} />;
    const down = (i, a, b) => <Wire points={[[cx[i], a], [cx[i], b]]} />;
    return { height: 356, el: <g transform={`translate(${off} 0)`}>
      <T x={cx[0]} y={10} bold>encoder</T><T x={cx[1]} y={10} bold>decoder</T>
      {tokens(0, 18, ['A', 'B', 'PAD'], 'input')}{tokens(1, 18, ['BOS', 'a', 'b'], 'input')}
      {[0, 1].map(i => <g key={i}>{down(i, 35, 47)}<Op x={cx[i]} y={47} w={box} lines="self-attention" />
        <Mask x={cx[i] - 21} y={67} size={14} blocked={i ? (r, c) => c > r : (r, c) => c === 2} />{down(i, 109, 122)}</g>)}
      <Op x={cx[0]} y={122} w={60} lines="FFN" />{down(0, 140, 152)}
      {tokens(0, 152, ['e₁', 'e₂', 'e₃'])}<T x={cx[0]} y={182} c={ink.muted}>encoder rows</T>
      <Op x={cx[1]} y={122} w={box} lines="cross-attention" /><Mask x={cx[1] - 21} y={142} size={14} blocked={(r, c) => c === 2} />
      <Wire points={[[cx[0] + 1.5 * cw, 160.5], [cx[1] - 22, 160.5]]} /><T x={half + 1} y={176} c={ink.muted}>K, V</T>
      {down(1, 184, 197)}<Op x={cx[1]} y={197} w={60} lines="FFN" />{down(1, 215, 227)}<Op x={cx[1]} y={227} w={box} lines="next-token head" />{down(1, 245, 257)}
      {tokens(1, 257, ['p₁', 'p₂', 'p₃'])}<T x={cx[1] - 1.5 * cw - 6} y={269} a="end" c={ink.muted}>predictions</T>
      <Wire points={[[cx[1], 274], [cx[1], 288]]} dash="3 3" head={false} />
      {tokens(1, 288, ['a', 'b', 'c'], 'input')}<T x={cx[1] - 1.5 * cw - 6} y={300} a="end" c={ink.muted}>loss targets</T>
      <T x={U / 2} y={328} c={ink.muted}>mask rows receive, columns donate</T><T x={U / 2} y={342} c={ink.muted}>crossed cell: may not be read</T>
    </g> };
  }} /></Figure>;
}

export function BlockCopyDrawing() {
  const letters = [...'abcdefgh'], lines = [
    { inputs: ['BOS', ...letters], targets: [...letters, 'SEP'], notes: ['8 fresh random symbols', 'fixed'] },
    { inputs: ['SEP', ...letters], targets: [...letters, 'EOS'], notes: ['8 copies of the source', 'fixed'] }];
  return <Figure><Canvas label="The copying sequence in two lines. Each input token is drawn above the token it must predict. The first line predicts eight fresh random symbols and the separator; the second line predicts the eight copies and the end marker." draw={full => {
    const U = Math.min(full, 430), off = (full - U) / 2, nameW = full > 320 ? 48 : 0, cw = (U - nameW - 2) / 9;
    return { height: 172, el: <g transform={`translate(${off} 0)`}>{lines.map((line, i) => { const y = i * 88;
      return <g key={i}>
        {nameW > 0 && <g><T x={0} y={y + 12} a="start" c={ink.input}>input</T><T x={0} y={y + 41} a="start" c={ink.computed}>target</T></g>}
        <Cells x={nameW} y={y} cw={cw} rows={line.inputs} role="input" />
        {line.targets.map((_, j) => <Wire key={j} points={[[nameW + (j + .5) * cw, y + 17], [nameW + (j + .5) * cw, y + 29]]} />)}
        <Cells x={nameW} y={y + 29} cw={cw} rows={line.targets} />
        <path d={`M${nameW + 3} ${y + 50} v4 H${nameW + 8 * cw - 3} v-4`} fill="none" stroke={ink.edge} strokeWidth="1" /><T x={nameW + 4 * cw} y={y + 66} c={ink.muted}>{line.notes[0]}</T>
        <T x={nameW + 9 * cw} y={y + 66} a="end" c={ink.muted}>{line.notes[1]}</T>
      </g>; })}</g> };
  }} /></Figure>;
}

export function BlockVariantsFigure() {
  const X0 = s('X', 'input'), Y = s('Y');
  const items = [
    anatomy.pre,
    [X0, { op: 'Norm' }, { split: ['Attn', 'FFN'] }, { add: 0 }, Y],
    [X0, { op: 'F' }, { op: 'Norm' }, { add: 0 }, Y],
    [X0, { op: 'Norm in' }, { op: 'F' }, { op: 'Norm out' }, { add: 0 }, Y],
    [X0, { op: 'F' }, { add: 0, scale: 'α' }, { op: 'Norm' }, Y],
  ];
  return <Figure><Canvas label="Five wirings. Sequential pre-norm; parallel attention and FFN reading the same normalized X; a norm on the branch output; norms on the branch input and output; and a saved X scaled by alpha, with the norm after the addition." draw={U =>
    panelDrawing(U, ['1 sequential', '2 parallel', '3 output norm', '4 both norms', '5 scaled bypass'], 104, (i, w) => small(items[i], w), { gap: 14 })} /></Figure>;
}

/* ------------------------------------------------------------ §9 */

function Sheet({ x, y, w, h, role, name, below }) {
  const list = Array.isArray(below) ? below : [below];
  return <g><rect x={x} y={y} width={w} height={h} fill={role === 'param' ? '#2a210d' : '#1d1730'} stroke={ink[role]} strokeWidth="1.2" />
    <T x={x + w / 2} y={y + h / 2 + 3.5} c={ink[role]}>{name}</T>{list.map((text, i) => <T key={i} x={x + w / 2} y={y + h + 12 + 12 * i} c={ink.muted}>{text}</T>)}</g>;
}
export function BlockParameterDrawing() {
  return <Figure><Canvas label="The learned arrays of one block, to scale with f equal to 2d: four d by d attention maps, a d by f up map, an f by d down map, and four d-wide normalizer vectors" draw={full => {
    const U = Math.min(full, 400), off = (full - U) / 2, step = U / 4, d = 46;
    return { height: 216, el: <g transform={`translate(${off} 0)`}>
      {['Q', 'K', 'V', 'out'].map((name, i) => <Sheet key={name} x={i * step + (step - d) / 2} y={1} w={d} h={d} role="param" name={name} below="d × d" />)}
      <Sheet x={2} y={84} w={2 * d} h={d} role="param" name="FFN up" below="d × f" />
      <Sheet x={U / 2 + 6} y={84} w={d} h={2 * d} role="param" name="down" below="f × d" />
      <g>{[0, 1, 2, 3].map(i => <rect key={i} x={U - d - 12} y={88 + i * 14} width={d} height={7} fill="#2a210d" stroke={ink.param} strokeWidth="1.2" />)}
        {['two norms:', '4 vectors', 'of width d'].map((text, i) => <T key={text} x={U - d / 2 - 12} y={156 + 12 * i} c={ink.muted}>{text}</T>)}</g>
      <T x={0} y={212} a="start" c={ink.muted}>biases not drawn</T>
    </g> };
  }} /></Figure>;
}
export function BlockMemoryDrawing() {
  return <Figure><Canvas label="Three arrays that grow with the sequence: H attention score squares of L by L, one hidden array of L by f, and the key and value caches of L by d each" draw={full => {
    const L = 52, f = 92, d = 46;
    const wide = full >= 420, U = wide ? 420 : Math.min(full, 280), off = (full - U) / 2, place = wide ? [[12, 12], [112, 12], [252, 12], [336, 12]] : [[22, 12], [U - f - 12, 12], [26, 122], [U - d - 34, 122]];
    return { height: wide ? 104 : 208, el: <g transform={`translate(${off} 0)`}>
      {[10, 5].map(k => { const x = place[0][0] + k, y = place[0][1] - k; return <polyline key={k} points={`${x},${y + 5} ${x},${y} ${x + L},${y} ${x + L},${y + L} ${x + L - 5},${y + L}`} fill="none" stroke={ink.computed} strokeWidth="1" />; })}
      <Sheet x={place[0][0]} y={place[0][1]} w={L} h={L} role="computed" name="scores" below={['H copies of', 'L × L']} />
      <Sheet x={place[1][0]} y={place[1][1]} w={f} h={L} role="computed" name="FFN hidden" below="L × f" />
      <Sheet x={place[2][0]} y={place[2][1]} w={d} h={L} role="computed" name="K" below={['key cache', 'L × d']} />
      <Sheet x={place[3][0]} y={place[3][1]} w={d} h={L} role="computed" name="V" below={['value cache', 'L × d']} />
    </g> };
  }} /></Figure>;
}

export function BlockSystemsFigure() {
  const base = blockDefault(), trace = feedforwardTrace([1, 2, -1, -2], base.up, base.down);
  const device = [['device A', 0, 2], ['device B', 2, 3]];
  return <>
    <Figure><Canvas label="Device A holds the first two detectors and their write rows and forms the partial update 2, 4, 0, 0. Device B holds the third and forms 0, 0, 1.5, minus 1.5. The partial updates are sent and added to give 2, 4, 1.5, minus 1.5." draw={full => {
      const U = Math.min(full, 440), off = (full - U) / 2, half = U / 2, cw = Math.min(30, (half - 12) / 4);
      return { height: 254, el: <g transform={`translate(${off} 0)`}>
        {device.map(([name, from, to], i) => { const cx = half * (i + .5), partial = [0, 1, 2, 3].map(j => trace.contributions.slice(from, to).reduce((a, r) => a + r[j], 0));
          return <g key={name}><T x={cx} y={10} bold>{name}</T>
            <T x={cx} y={25} c={ink.param}>{i ? 'up column 3' : 'up columns 1–2'}</T>
            <Cells x={cx - (to - from) * cw / 2} y={30} cw={cw} ch={16} rows={base.up.map(r => r.slice(from, to))} role="param" />
            <Wire points={[[cx, 94], [cx, 106]]} /><T x={cx} y={117} c={ink.param}>{i ? 'write row 3' : 'write rows 1–2'}</T>
            <Cells x={cx - 2 * cw} y={122} cw={cw} ch={16} rows={base.down.slice(from, to)} role="param" />
            <Wire points={[[cx, 122 + 16 * (to - from)], [cx, 170]]} /><Cells x={cx - 2 * cw} y={170} cw={cw} rows={partial} />
            <Wire points={[[cx, 187], [cx, 204], [half + (i ? 7 : -7), 204]]} />
          </g>; })}
        <Plus x={half} y={204} /><Wire points={[[half, 211], [half, 224]]} /><Cells x={half - 2 * cw} y={224} cw={cw} rows={trace.output} /><T x={half - 2 * cw - 5} y={236} a="end" c={ink.computed}>update</T>
      </g> };
    }} /></Figure>
    <Figure><Canvas label="Activation checkpointing keeps X and Y and recomputes the hidden values for the backward pass. Pipeline parallelism sends the feature rows from a device that holds the first blocks to a device that holds the later blocks." draw={U =>
      panelDrawing(U, ['activation checkpointing', 'pipeline parallelism'], 250, (i, full) => {
        const w = Math.min(full, 290), side = 76, mid = w / 2;
        return { height: 62, el: i ? <g>
          <Op x={side / 2 + 1} y={4} w={side} h={30} lines={['device A', 'blocks 1–6']} /><Op x={w - side / 2 - 1} y={4} w={side} h={30} lines={['device B', 'blocks 7–12']} />
          <Wire points={[[side + 1, 19], [w - side - 1, 19]]} /><T x={mid} y={50} c={ink.muted}>sends L × d rows</T></g>
          : <g><Op x={31} y={4} w={60} h={30} lines={['X', 'kept']} c={ink.computed} /><Op x={mid} y={4} w={80} h={30} lines={['hidden', 'recomputed']} c={ink.computed} dash="4 3" /><Op x={w - 31} y={4} w={60} h={30} lines={['Y', 'kept']} c={ink.computed} />
            <Wire points={[[61, 19], [mid - 40, 19]]} /><Wire points={[[mid + 40, 19], [w - 61, 19]]} />
            <Wire points={[[w - 31, 36], [w - 31, 46], [31, 46], [31, 36]]} c={ink.backward} dash="4 3" /><T x={mid} y={60} c={ink.backward}>backward pass</T></g> };
      })} /></Figure>
  </>;
}


import { Box, Canvas, Cells, Digit, Figure, L, Op, R, T, down, ink, num, right, zero } from './XaShared.jsx';

/* Section 6: the small image-and-question experiment. */

export const classNames = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'even', 'odd'];
/** Twelve class probabilities as bars, in two columns. */
export function Classes({ x, y, probabilities, marked }) {
  return <g>{probabilities.map((p, i) => { const x0 = x + (i > 5 ? 124 : 0), y0 = y + (i % 6) * 17, c = i === marked ? ink.text : ink.computed; return <g key={i}>
    <T x={x0 + 24} y={y0 + 11.6} a="end" c={i === marked ? ink.text : ink.muted} b={i === marked}>{classNames[i]}</T><R x={x0 + 30} y={y0 + 2} w={Math.max(0.6, 50 * p)} h={11} r={0} c={c} fill={c} o={0.6} sw={1} />
    <T x={x0 + 112} y={y0 + 11.6} a="end" c={c}>{p.toFixed(2)}</T></g>; })}</g>;
}

export function SplitFigure() {
  const parts = [['train', 240, ink.input], ['check', 80, ink.param], ['test', 80, ink.computed]], w = n => n / 400 * 226;
  return <Figure id="image-split"><Canvas label="400 images are split into 240 for training, 80 for checking and 80 for testing. Then each image gets two questions, which gives 480, 160 and 160 rows" height={120}>
    {E => { let at = (E - 234) / 2; return <g>{parts.map(([name, n, c]) => { const x0 = at, m = x0 + w(n) / 2; at += w(n) + 4; return <g key={name}>
      <T x={m} y={12} b c={c}>{name}</T><Cells x={x0} y={20} w={w(n)} rows={[[n > 99 ? '240 images' : '80']]} c={c} />
      {[-1, 1].map(s => <L key={s} c={c} p={[[m, 39], [m + s * w(n) / 4, 59]]} />)}
      <Cells x={x0} y={61} w={w(n) / 2} rows={[['?', '?']]} c={c} /><T x={m} y={95} c={c}>{n * 2}</T></g>; })}
      <T x={E / 2} y={115} c={ink.muted}>question rows</T></g>; }}
  </Canvas></Figure>;
}

export function PatchesFigure() {
  return <Figure id="patches"><Canvas label="A handwritten zero cut into sixteen patches. Patch 1 holds the counts 10, 12, 16 and 16, which become 0.625, 0.75, 1 and 1" height={140}>
    {E => { const x = (E - 236) / 2; return <g><Digit x={x + 1} y={2} pixels={zero} cell={13} patch={1} />
      {right(x + 110, x + 142, 43)}<T x={x + 180} y={18} c={ink.text}>patch 1</T><Cells x={x + 154} y={25} w={26} rows={[['10', '12'], ['16', '16']]} c={ink.input} />
      <L p={[[x + 180, 63], [x + 180, 117]]} /><T x={x + 188} y={94} a="start">÷ 16</T>
      <Cells x={x + 56} y={119} w={45} rows={[['0.625', '0.75', '1', '1']]} c={ink.input} />
    </g>; }}
  </Canvas></Figure>;
}

/** The cross classifier from image and question to twelve scores. */
export function ClassifierFigure() {
  return <Figure id="classifier"><Canvas label="Sixteen patch rows and one question row meet in a read with three heads. The question row passes around the read and around a feed-forward network; the result gives twelve scores" height={262}>
    {E => { const x = (E - 232) / 2, q = x + 172, rail = x + 226; return <g>
      <Box x={x} y={2} w={96} c={ink.input}>16 patches</Box><Box x={q - 44} y={2} w={88} c={ink.input}>1 question</Box>
      {down(x + 48, 21, 31)}<Box x={x} y={33} w={96} c={ink.param}>map + place</Box>{down(q, 21, 31)}<Box x={q - 44} y={33} w={88} c={ink.param}>learned row</Box>
      {down(x + 48, 52, 62)}<R x={x + 24} y={64} w={48} h={32} r={0} c={ink.computed} fill={ink.computed} o={0.35} /><T x={x + 48} y={110} c={ink.computed}>16 × 24</T>
      {down(q, 52, 70)}{right(x + 74, q - 46, 81, ink.computed)}<Box x={q - 44} y={72} w={88} c={ink.computed}>read, 3 heads</Box>
      <L plain p={[[q, 91], [q, 104]]} /><Op x={q} y={111} /><L p={[[q, 60], [rail, 60], [rail, 111], [q + 8, 111]]} />
      {down(q, 119, 134)}<Box x={q - 44} y={136} w={88} c={ink.param}>FFN, 48 wide</Box><L plain p={[[q, 155], [q, 168]]} /><Op x={q} y={175} /><L p={[[q, 125], [rail, 125], [rail, 175], [q + 8, 175]]} />
      {down(q, 183, 196)}<Box x={q - 44} y={198} w={88} c={ink.param}>output map</Box>{down(q, 217, 229)}
      {Array.from({ length: 12 }, (_, i) => <R key={i} x={q - 48 + i * 8} y={231} w={7} h={10} r={0} c={i < 10 ? ink.computed : ink.text} fill={i < 10 ? ink.computed : ink.text} o={0.4} />)}
      <T x={x + 232} y={256} a="end">10 digits, even, odd</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Signed numbers: amber above zero, blue below; stronger colour means larger. */
export function Values({ x, y, values, w = 29, h = 19, max = 2, columns = 8 }) {
  return <g>{values.map((v, i) => { const cx = x + (i % columns) * w, cy = y + Math.floor(i / columns) * h; return <g key={i}>
    <R x={cx} y={cy} w={w} h={h} r={0} c="#3a3631" sw={1} fill={ink.ground} /><R x={cx} y={cy} w={w} h={h} r={0} c="none" fill={v > 0 ? '#e0a23c' : '#5b94d6'} o={Math.min(0.55, Math.abs(v) / max * 0.55)} />
    <T x={cx + w / 2} y={cy + h / 2 + 3.6} c={ink.text}>{num(v, Math.abs(v) < 9.95 ? 1 : 0)}</T></g>; })}</g>;
}

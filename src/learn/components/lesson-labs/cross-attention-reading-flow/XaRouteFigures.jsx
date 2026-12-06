import { Box, Canvas, Cells, Digit, Figure, Key, L, Op, R, T, down, hues, ink, num, right, zero } from './XaShared.jsx';

/* Sections 3 and 4: where images enter, what a state contains, smaller memories and gates. */

/** Two Transformer blocks: a separate image memory, and one shared stream. */
export function FusionFigure() {
  const stage = (cx, y, text, c, w = 84) => <g key={cx + text + y}><L p={[[cx, y], [cx, y + 13]]} /><Box x={cx - w / 2} y={y + 14} w={w} c={c}>{text}</Box>
    <L plain p={[[cx, y + 32], [cx, y + 39]]} /><Op x={cx} y={y + 46} r={6} /><L p={[[cx, y + 5], [cx + w / 2 + 6, y + 5], [cx + w / 2 + 6, y + 46], [cx + 7, y + 46]]} /></g>;
  return <Figure id="fusion"><Canvas label="Left: a text block with self-attention, then a read from a separate image memory, then a feed-forward network. Right: image and text rows share one stream with only self-attention and a feed-forward network" height={222}>
    {E => { const x = (E - 236) / 2, a = x + 78, b = x + 186; return <g>
      <T x={x + 62} y={12} b c={ink.text}>separate memory</T><T x={x + 190} y={12} b c={ink.text}>one stream</T>
      <Cells x={a - 33} y={20} w={22} rows={[['t', 't', 't']]} c={ink.computed} /><Cells x={b - 44} y={20} w={22} rows={[['i', 'i']]} c={ink.input} /><Cells x={b} y={20} w={22} rows={[['t', 't']]} c={ink.computed} />
      {stage(a, 39, 'self-attn', ink.text, 70)}{stage(a, 93, 'visual read', ink.computed, 70)}{stage(a, 147, 'FFN', ink.text, 70)}
      <Cells x={x} y={90} w={18} rows={[['i'], ['i'], ['i']]} c={ink.input} />{right(x + 20, a - 36, 116, ink.input)}
      {stage(b, 39, 'self-attn', ink.text, 76)}{stage(b, 93, 'FFN', ink.text, 76)}
      <L p={[[a, 199], [a, 214]]} /><L p={[[b, 145], [b, 214]]} />
    </g>; }}
  </Canvas><Key items={[{ name: 'i: a row of image features', shape: 'square', c: ink.input, hollow: true }, { name: 't: a row of text features', shape: 'square', c: ink.computed, hollow: true }]} /></Figure>;
}

/** What each encoded frame contains, for three encoders. Rows are states, columns are frames. */
export function SourceFigure() {
  const kinds = [['separate', (i, j) => i === j], ['causal', (i, j) => j <= i], ['two-way', () => true]];
  return <Figure id="source-dependencies"><Canvas label="Three encoders for three frames. Separate: each state holds its own frame. Causal: each state holds its own and earlier frames. Two-way: every state holds all frames, including later ones" height={114}>
    {E => { const x = (E - 232) / 2; return <g>{kinds.map(([name, f], g) => { const x0 = x + 14 + g * 79; return <g key={name}><T x={x0 + 30} y={12} b c={ink.text}>{name}</T>
      {[0, 1, 2].map(i => <g key={i}><T x={x0 + 10 + i * 20} y={28} c={ink.input}>{i + 1}</T><T x={x0 - 8} y={48 + i * 20} c={ink.computed}>{i + 1}</T>
        {[0, 1, 2].map(j => <R key={j} x={x0 + j * 20} y={34 + i * 20} w={19} h={19} r={0} c={f(i, j) ? (j > i ? ink.backward : ink.computed) : ink.axis} fill={f(i, j) ? (j > i ? ink.backward : ink.computed) : ink.fill} o={f(i, j) ? 0.5 : 1} />)}</g>)}
    </g>; })}<T x={x + 116} y={109} c={ink.muted}>columns: frames, rows: states</T></g>; }}
  </Canvas><Key items={[{ name: 'the state contains this frame', shape: 'square', c: ink.computed }, { name: 'a frame that comes later', shape: 'square', c: ink.backward }]} /></Figure>;
}

export function AnswerShiftFigure() {
  const panel = (x, y, title, inputs, bad) => <g><T x={x} y={y + 12} a="start" b c={bad ? ink.backward : ink.text}>{title}</T>
    <T x={x} y={y + 33} a="start" c={ink.input}>input</T><T x={x} y={y + 73} a="start" c={ink.computed}>target</T>
    <Cells x={x + 50} y={y + 20} w={58} rows={[inputs]} c={bad ? ink.backward : ink.input} />
    {[79, 137].map(cx => <L key={cx} p={[[x + cx, y + 39], [x + cx, y + 58]]} c={bad ? ink.backward : ink.line} />)}
    <Cells x={x + 50} y={y + 60} w={58} rows={[['red', 'bicycle']]} /></g>;
  return <Figure id="answer-shift"><Canvas label="Shifted inputs: start predicts red, red predicts bicycle. Without the shift, red predicts red and bicycle predicts bicycle" max={460} height={E => (E >= 400 ? 84 : 180)}>
    {E => { const wide = E >= 400, x = wide ? 0 : (E - 176) / 2; return <g>{panel(x, 0, 'shifted by one place', ['start', 'red'], false)}{panel(wide ? E - 176 : x, wide ? 0 : 98, 'not shifted: the answer leaks', ['red', 'bicycle'], true)}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 4 */

const amount = Array.from({ length: 16 }, (_, p) => { const r = (p >> 2) * 2, c = (p % 4) * 2; return (zero[r * 8 + c] + zero[r * 8 + c + 1] + zero[r * 8 + 8 + c] + zero[r * 8 + 9 + c]) / 64; });
/** Four slot queries; the scores are chosen by hand from ink and position. */
export const slots = [['ink', p => 4 * amount[p]], ['empty', p => -4 * amount[p]], ['top', p => -1.5 * (p >> 2)], ['bottom', p => 1.5 * (p >> 2)]].map(([name, f]) => {
  const mass = amount.map((_, p) => Math.exp(f(p))), total = mass.reduce((a, b) => a + b, 0); return [name, mass.map(v => v / total)];
});
export function ResamplerFigure() {
  return <Figure id="resampler"><Canvas label="Sixteen image patches are read by four slots. The slots look for ink, for empty paper, for the top and for the bottom, and each returns one row" height={212}>
    {E => { const x = (E - 236) / 2, k = 13; return <g>
      <Digit x={x + 82} y={2} pixels={zero} cell={9} /><T x={x + 160} y={42} a="start" c={ink.input}>16 rows</T>
      {slots.map(([name, shares], s) => { const x0 = x + 2 + s * 60; return <g key={name}><L plain c={ink.line} sw={1.2} p={[[x + 118, 75], [x0 + 26, 91]]} />
        <T x={x0 + 26} y={104} c={ink.param}>{name}</T>
        {shares.map((v, p) => <R key={p} x={x0 + (p % 4) * k} y={110 + (p >> 2) * k} w={k} h={k} r={0} c={ink.axis} sw={1} fill={ink.computed} o={Math.min(0.95, v * 5)} />)}
        {down(x0 + 26, 164, 175)}<Cells x={x0 + 2} y={177} w={48} h={16} rows={[[`row ${s}`]]} /></g>; })}
      <T x={x + 118} y={208} c={ink.computed}>4 rows</T>
    </g>; }}
  </Canvas></Figure>;
}

/** The gate at its starting point. Orange numbers are gradients of the loss. */
export function GateFigure() {
  const part = (x, y, w, text, c, g) => <g><Cells x={x} y={y} w={w} rows={[[text]]} c={c} /><T x={x + w / 2} y={y + 31} c={ink.backward}>{g}</T></g>;
  return <Figure id="gate"><Canvas label="The gate alpha is 0, so the update F is multiplied by 0 and Y equals X, which is 1. Gradients: alpha minus 4, F 0, X minus 2, Y minus 2" height={126}>
    {E => { const x = (E - 230) / 2; return <g>
      {part(x, 2, 48, 'α = 0', ink.param, '−4')}{right(x + 50, x + 66, 11)}<Box x={x + 68} y={2} w={40}>tanh</Box><L p={[[x + 108, 11], [x + 130, 11], [x + 130, 44]]} /><T x={x + 138} y={25} a="start" c={ink.computed}>0</T>
      {part(x, 43, 48, 'F = 2', ink.computed, '0')}{right(x + 50, x + 121, 52)}<Op x={x + 130} y={52} sign="×" />{down(x + 130, 60, 85)}
      {part(x, 84, 48, 'X = 1', ink.input, '−2')}{right(x + 50, x + 121, 93)}<Op x={x + 130} y={93} />{right(x + 138, x + 164, 93)}{part(x + 166, 84, 48, 'Y = 1', ink.computed, '−2')}
    </g>; }}
  </Canvas><Key items={[{ name: 'orange: how the loss changes with this number', line: true, dash: '5 3', c: ink.backward }]} /></Figure>;
}

export function FrozenFigure() {
  const row = (x, y, title, cut) => <g><T x={x} y={y + 12} a="start" b c={ink.text}>{title}</T>
    <Cells x={x} y={y + 20} w={44} rows={[['a = 1']]} c={ink.param} />{right(x + 46, x + 66, y + 29)}<Box x={x + 68} y={y + 20} w={80} frozen>× 2, frozen</Box>{right(x + 150, x + 170, y + 29)}<Cells x={x + 172} y={y + 20} w={44} rows={[['2']]} />
    <L c={ink.backward} dash="4 3" p={[[x + 194, y + 40], [x + 194, y + 54], [x + (cut ? 128 : 22), y + 54], ...(cut ? [] : [[x + 22, y + 41]])]} />
    {cut && <><L plain sw={2.4} c={ink.backward} p={[[x + 112, y + 49], [x + 122, y + 59]]} /><L plain sw={2.4} c={ink.backward} p={[[x + 112, y + 59], [x + 122, y + 49]]} /></>}
    <T x={x + 108} y={y + 70} c={ink.backward}>{cut ? 'nothing reaches a' : 'a receives −2'}</T></g>;
  return <Figure id="frozen-weight"><Canvas label="A frozen weight passes the gradient minus 2 back to a. Detaching the output stops it" max={480} height={E => (E >= 460 ? 76 : 160)}>
    {E => { const wide = E >= 460, x = wide ? 0 : (E - 218) / 2; return <g>{row(x, 0, 'frozen weight', false)}{row(wide ? E - 218 : x, wide ? 0 : 84, 'detached output', true)}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function BrokenRouteFigure() {
  return <Figure id="broken-route"><Canvas label="Frame 2 has not arrived, but the encoder mixes it into state 1. The answer may read only state 1, and still receives frame 2" height={138}>
    {E => { const x = (E - 220) / 2; return <g>
      <Box x={x} y={2} w={76} c={ink.input}>frame 1</Box><Box x={x + 120} y={2} w={96} c={ink.backward}>frame 2, later</Box>
      {down(x + 38, 22, 46)}<L c={ink.backward} sw={2.2} p={[[x + 150, 22], [x + 62, 47]]} />{down(x + 180, 22, 46)}
      <Box x={x} y={49} w={76} c={ink.computed}>state 1</Box><Box x={x + 120} y={49} w={96} c={ink.computed}>state 2</Box>
      <L c={ink.backward} sw={2.2} p={[[x + 38, 69], [x + 38, 115]]} />
      <L plain c={ink.axis} dash="3 3" p={[[x + 168, 69], [x + 168, 125], [x + 80, 125]]} /><T x={x + 124} y={96} c={ink.muted}>blocked</T>
      <Box x={x} y={117} w={76} c={ink.text}>answer</Box>
    </g>; }}
  </Canvas></Figure>;
}

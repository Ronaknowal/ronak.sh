import { Box, C, Canvas, Figure, Key, L, R, T, down, ink, right } from './XaShared.jsx';

/* Section 5: four published models in one layout. Row counts are drawn to one scale. */

const key = [{ name: 'frozen', line: true, dash: '4 3', c: ink.muted }, { name: 'trained', line: true, c: ink.param }];
const wide = rows => Math.max(4, rows / 729 * 106);
const Bar = ({ x, y, rows, c }) => <R x={x + 54 - wide(rows) / 2} y={y} w={wide(rows)} h={10} r={0} c={c} fill={c} o={0.4} />;

function ModelPath({ id, label, rowsIn, connector, rowsOut, inserted = false, frozen = true, note }) {
  return <Figure id={id}><Canvas label={label} height={176}>
    {E => { const x = (E - 236) / 2, m = x + 54, r = x + 134, trained = ink.param, mid = r + 51; return <g>
      <R x={m - 20} y={2} w={40} h={26} c={ink.input} fill={ink.fill} /><C x={m + 11} y={9} r={3} c={ink.input} /><L plain c={ink.input} p={[[m - 17, 25], [m - 6, 11], [m + 2, 21], [m + 8, 16], [m + 17, 25]]} />
      {down(m, 29, 37)}<Box x={x} y={39} w={108} c={trained} frozen={frozen}>vision encoder</Box>{down(m, 58, 66)}
      <T x={m} y={79} c={ink.input}>{rowsIn ? `${rowsIn} rows` : 'a grid of rows'}</T>{rowsIn ? <Bar x={x} y={84} rows={rowsIn} c={ink.input} /> : <R x={x + 24} y={84} w={60} h={10} r={0} c={ink.input} dash="3 3" />}
      {down(m, 96, 104)}<Box x={x} y={106} w={108} c={trained}>{connector}</Box>{down(m, 125, 133)}
      <Bar x={x} y={135} rows={rowsOut} c={ink.computed} /><T x={m} y={160} c={ink.computed}>{rowsOut} rows</T>
      <T x={mid} y={12} c={ink.text}>{note}</T>
      {inserted ? <>
        <L plain c={ink.computed} sw={2} p={[[m + wide(rowsOut) / 2 + 2, 140], [x + 121, 140], [x + 121, 63]]} />
        {[63, 123].map(y => <L key={y} c={ink.computed} sw={2} p={[[x + 121, y], [r - 2, y]]} />)}
        <Box x={r} y={20} w={102} c={ink.input}>text</Box>
        {['gated read', 'text layers', 'gated read', 'text layers'].map((t, i) => <g key={i}>{down(mid, i ? 43 + i * 30 : 39, 52 + i * 30)}<Box x={r} y={54 + i * 30} w={102} c={trained} frozen={i % 2 === 1}>{t}</Box></g>)}
      </> : <>
        <L c={ink.computed} sw={2} p={[[m + wide(rowsOut) / 2 + 2, 140], [x + 121, 140], [x + 121, 29], [r - 2, 29]]} />
        <Box x={r} y={20} w={50} c={ink.computed}>image</Box><Box x={r + 52} y={20} w={50} c={ink.input}>text</Box>
        {[0, 1, 2].map(i => <g key={i}>{down(mid, i ? 38 + i * 36 : 39, 53 + i * 36)}<Box x={r} y={55 + i * 36} w={102} c={trained} frozen={frozen}>text layers</Box></g>)}
      </>}
    </g>; }}
  </Canvas><Key items={frozen ? key : key.slice(1)} /></Figure>;
}

export const FlamingoFigure = () => <ModelPath id="flamingo" label="Flamingo: a frozen vision encoder, a trained resampler that returns 64 rows, and a trained gated read before each group of frozen text layers. Every gated read uses the same 64 rows" connector="resampler" rowsOut={64} inserted note="read inside" />;
export const BlipFigure = () => <ModelPath id="blip-2" label="BLIP-2: a frozen vision encoder gives 257 rows, a trained Q-Former returns 32 rows, and these stand before the text in a frozen language model" rowsIn={257} connector="Q-Former" rowsOut={32} note="put in front" />;
export const LlavaFigure = () => <ModelPath id="llava" label="LLaVA, first training stage: a frozen vision encoder gives 256 rows, a trained linear map keeps all 256, and these stand before the text in a frozen language model" rowsIn={256} connector="linear map" rowsOut={256} note="put in front" />;
export const IdeficsFigure = () => <ModelPath id="idefics2" label="Idefics2: a vision encoder gives 729 rows, learned pooling returns 64 rows, and these join the text. All parts are adapted" rowsIn={729} connector="learned pooling" rowsOut={64} note="put among text" frozen={false} />;

/** Who may read whom inside the Q-Former, for three training goals. Two queries and three text rows. */
export function ObjectivesFigure() {
  const q = i => i < 2, kinds = [['contrast', (i, j) => q(i) === q(j)], ['match', () => true], ['generate', (i, j) => (q(i) ? q(j) : j <= i)]], letters = ['q', 'q', 't', 't', 't'], tint = i => (q(i) ? ink.param : ink.input);
  return <Figure id="objectives"><Canvas label="Three permission grids. Contrast: queries read queries, text reads text. Match: everything reads everything. Generate: queries read queries; text reads queries and earlier text" height={104}>
    {E => { const x = (E - 234) / 2, k = 13; return <g>{kinds.map(([name, f], g) => { const x0 = x + 12 + g * 79; return <g key={name}><T x={x0 + 32} y={12} b c={ink.text}>{name}</T>
      {letters.map((l, i) => <g key={i}><T x={x0 + (i + 0.5) * k} y={28} c={tint(i)}>{l}</T><T x={x0 - 7} y={43 + i * k} c={tint(i)}>{l}</T>
        {letters.map((_, j) => <R key={j} x={x0 + j * k} y={33 + i * k} w={12} h={12} r={0} sw={1.2} c={f(i, j) ? tint(j) : ink.axis} fill={f(i, j) ? tint(j) : ink.fill} o={f(i, j) ? 0.55 : 1} />)}</g>)}
    </g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'q: learned query', shape: 'square', c: ink.param }, { name: 't: text', shape: 'square', c: ink.input }, { name: 'may not read', shape: 'square', c: ink.axis, hollow: true }]} /></Figure>;
}

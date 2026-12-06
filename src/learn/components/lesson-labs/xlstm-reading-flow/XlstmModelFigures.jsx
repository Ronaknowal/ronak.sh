import { Box, Canvas, Cells, Figure, Key, L, Mark, Op, R, T, Table, ink, num, writes } from './XlstmShared.jsx';
import { xlstmExamples as examples } from '../../../data/xlstm-example-inputs.js';

/* The opening drawing and sections 6 to 9: the complete reader, its data and results, other models and other tasks. */

const { worked, metrics } = examples;
export const modelName = { lstm: 'LSTM', slstm: 'sLSTM', mlstm: 'mLSTM' };

/** Eight rows of eight counts. `rows` is a pair [first, last] that gets an outline. */
export function Digit({ x, y, pixels, cell = 13, rows }) {
  return <g><R x={x} y={y} w={8 * cell} h={8 * cell} r={0} c={ink.axis} sw={1} />
    {pixels.flatMap((row, i) => row.map((v, j) => { const shade = Math.round(v / 16 * 228) + 10; return <R key={`${i}:${j}`} x={x + j * cell} y={y + i * cell} w={cell} h={cell} r={0} c="none" fill={`rgb(${shade},${shade},${shade})`} />; }))}
    {rows && <R x={x - 1} y={y + rows[0] * cell} w={8 * cell + 2} h={(rows[1] - rows[0] + 1) * cell} r={0} c="#ffcf5c" sw={2.6} />}</g>;
}

export function OpeningFigure() {
  return <Figure id="row-reader"><Canvas label="The first row of a handwritten 1 becomes eight numbers. They enter a memory, which passes its state on to the next row. After eight rows a classifier scores the ten digits" height={278}>
    {E => { const x = (E - 236) / 2; return <g>
      <Digit x={x + 66} y={3} pixels={worked.pixels} rows={[0, 0]} /><T x={x + 60} y={14} a="end" c={ink.input}>row 1</T>
      <L p={[[x + 118, 108], [x + 118, 125]]} /><T x={x + 126} y={121} a="start">÷ 16</T>
      <Cells x={x + 2} y={127} w={29} rows={[worked.pixels[0].map(v => num(v / 16, 2))]} c={ink.input} />
      <L p={[[x + 118, 145], [x + 118, 162]]} /><Box x={x + 118} y={163} w={64} c={ink.param}>memory</Box>
      <L p={[[x + 150, 168], [x + 196, 168], [x + 196, 190], [x + 138, 190], [x + 138, 183]]} c={ink.computed} /><T x={x + 202} y={183} a="start" c={ink.computed}>state</T>
      <T x={x} y={176} a="start">8 times</T>
      <L p={[[x + 106, 181], [x + 106, 208]]} /><Box x={x + 106} y={209} w={88} c={ink.param}>classifier</Box>
      <L p={[[x + 106, 227], [x + 106, 244]]} />
      {Array.from({ length: 10 }, (_, i) => <Cells key={i} x={x + 1 + i * 23.5} y={245} w={22} rows={[[String(i)]]} sw={i === 1 ? 3 : 1.2} c={i === 1 ? ink.text : ink.computed} />)}
      <T x={x + 118} y={275} c={ink.muted}>one score per digit</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 6 */

export function ReaderFigure() {
  return <Figure id="reader-block"><Canvas label="The reader from top to bottom. A memory and a gated feed-forward network each have their own bypass. The second bypass starts after the first addition" height={428}>
    {E => { const x = (E - 236) / 2, m = x + 110, rail = x + 8, W = (y, text) => <T x={x + 236} y={y} a="end" c={ink.computed}>{text}</T>; return <g>
      <Cells x={m - 34} y={2} w={68} rows={[['pixel row']]} c={ink.input} />{W(15, '8')}
      <L p={[[m, 20], [m, 31]]} /><Box x={m} y={32} w={68} c={ink.param}>linear</Box>{W(45, '16')}
      <L p={[[m, 50], [m, 71]]} /><L p={[[m, 58], [rail, 58], [rail, 138], [m - 8, 138]]} />
      <Box x={m} y={72} w={68}>RMS norm</Box><L p={[[m, 90], [m, 101]]} /><Box x={m} y={102} w={68} c={ink.param}>memory</Box>
      <L p={[[m + 34, 106], [m + 62, 106], [m + 62, 127], [m + 22, 127], [m + 22, 121]]} c={ink.computed} /><T x={m + 68} y={120} a="start" c={ink.computed}>state</T>
      <L plain p={[[m, 120], [m, 131]]} /><Op x={m} y={138} />{W(142, '16')}
      <L p={[[m, 145], [m, 165]]} /><L p={[[m, 152], [rail, 152], [rail, 308], [m - 8, 308]]} />
      <Box x={m} y={166} w={68}>RMS norm</Box>
      <L p={[[m - 12, 184], [m - 44, 199]]} /><L p={[[m + 12, 184], [m + 44, 199]]} />
      <Box x={m - 46} y={200} w={56} c={ink.param}>linear</Box><Box x={m + 46} y={200} w={56} c={ink.param}>linear</Box>{W(213, '32')}
      <L p={[[m - 46, 218], [m - 46, 227]]} /><Box x={m - 46} y={228} w={44}>SiLU</Box>
      <L p={[[m - 46, 246], [m - 46, 258], [m - 8, 258]]} /><L p={[[m + 46, 218], [m + 46, 258], [m + 8, 258]]} /><Op x={m} y={258} sign="×" />
      <L p={[[m, 265], [m, 275]]} /><Box x={m} y={276} w={68} c={ink.param}>linear</Box>{W(289, '16')}
      <L plain p={[[m, 294], [m, 301]]} /><Op x={m} y={308} />{W(312, '16')}
      <L p={[[m, 315], [m, 331]]} /><Box x={m} y={332} w={88} c={ink.param}>classifier</Box>{W(345, '10')}
      <L p={[[m, 350], [m, 361]]} /><Cells x={m - 44} y={362} w={88} rows={[['ten scores']]} />
      <L p={[[m, 380], [m, 391]]} /><Box x={m} y={392} w={96}>cross-entropy</Box><T x={m} y={422} c={ink.muted}>after row 8 only</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 7 */

export function RolesFigure() {
  const bars = [[[1000, ink.param], [300, ink.computed], [2523, null]], [[1797, ink.input]]];
  return <Figure id="data-roles"><Canvas label="Of 3,823 images from thirty writers, 1,000 fit the model, 300 choose the epoch and 2,523 are unused. The 1,797 test images come from thirteen other writers" height={88}>
    {E => { const x = (E - 236) / 2, s = 234 / 3823; return bars.map((bar, i) => { let at = x + 1; return <g key={i}><T x={x} y={11 + i * 44} a="start">{i ? '13 other writers' : '30 writers'}</T>
      {bar.map(([count, c]) => { const left = at; at += count * s; return <R key={count} x={left} y={17 + i * 44} w={count * s - 1} h={18} r={0} c={c || ink.axis} fill={c || 'none'} o={0.4} dash={c ? undefined : '3 3'} />; })}</g>; }); }}
  </Canvas><Key items={[{ name: 'fit the weights: 1,000', shape: 'square', c: ink.param }, { name: 'choose the epoch: 300', shape: 'square', c: ink.computed }, { name: 'unused: 2,523', shape: 'square', c: ink.muted, hollow: true }, { name: 'test: 1,797', shape: 'square', c: ink.input }]} /></Figure>;
}
export function ResultsFigure() {
  return <Figure id="reader-errors"><Canvas label="Test errors of six readers out of 1,797 images, with rows in order and reversed" max={460} height={166}>
    {E => { const X = v => 62 + v / 1200 * (E - 76); return <g>
      {[0, 300, 600, 900, 1200].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[X(v), 4], [X(v), 130]]} /><T x={X(v)} y={146} c={ink.muted}>{v}</T></g>)}
      {metrics.map((r, i) => { const y = 16 + i * 20; return <g key={r.id}><T x={0} y={y + 3.6} a="start">{modelName[r.kind]} {r.seed}</T><L plain c={ink.axis} sw={1.4} p={[[X(r.testErrors), y], [X(r.reverseErrors), y]]} /><Mark x={X(r.testErrors)} y={y} c={writes[0]} size={4.6} /><Mark x={X(r.reverseErrors)} y={y} c={writes[1]} shape="diamond" size={4.6} /></g>; })}
      <T x={(62 + E) / 2} y={162}>errors in 1,797 test images</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'rows from top to bottom', shape: 'circle', c: writes[0] }, { name: 'rows reversed', shape: 'diamond', c: writes[1] }]} /></Figure>;
}
export function ResultsTable() {
  return <Table caption="Six trained readers" headings={['Model', 'Seed', 'Parameters', 'Chosen epoch', 'Validation errors of 300', 'Test errors of 1,797', 'Test errors, rows reversed']}
    rows={metrics.map(r => [modelName[r.kind], r.seed, r.parameters.toLocaleString('en-US'), r.epoch, r.validationErrors, r.testErrors, r.reverseErrors.toLocaleString('en-US')])} />;
}
export function ErasedRowsFigure() {
  const erased = worked.pixels.map((row, i) => (i > 4 ? row.map(() => 0) : row));
  return <Figure id="erased-rows"><Canvas label={`The digit the sLSTM favours after each row. Whole image: ${worked.clean.predictions.join(', ')}. Last three rows erased: ${worked.bottomZero.predictions.join(', ')}`} height={158}>
    {E => { const x = (E - 236) / 2; return [[worked.pixels, worked.clean.predictions, 'whole image'], [erased, worked.bottomZero.predictions, '3 rows erased']].map(([pixels, seen, name], i) => { const c = x + i * 120; return <g key={name}>
      <T x={c + 52} y={11} c={ink.text}>{name}</T><Digit x={c} y={18} pixels={pixels} cell={13} rows={i ? [5, 7] : undefined} />
      {seen.map((digit, t) => <T key={t} x={c + 112} y={28.1 + t * 13} c={i && t > 4 ? '#ffcf5c' : ink.computed} b={i === 1 && t > 4}>{digit}</T>)}
      <T x={c + 52} y={137} c={ink.muted}>digit favoured</T><T x={c + 52} y={151} c={ink.muted}>after each row</T>
    </g>; }); }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 8 */

/** Two residual steps in a row. The second bypass starts after the first addition. */
function TwoStep({ x, title, names }) {
  const m = x + 66, rail = x + 10;
  return <g><T x={x + 58} y={11} b c={ink.text}>{title}</T>
    {[0, 1].map(k => { const y = 18 + k * 102; return <g key={k}>
      <L p={[[m, y], [m, y + 21]]} c={k ? ink.line : ink.input} /><L p={[[m, y + 8], [rail, y + 8], [rail, y + 95], [m - 8, y + 95]]} />
      <Box x={m} y={y + 22} w={72}>{names[k * 2]}</Box><L p={[[m, y + 40], [m, y + 51]]} /><Box x={m} y={y + 52} w={72} c={ink.param}>{names[k * 2 + 1]}</Box>
      <L plain p={[[m, y + 70], [m, y + 88]]} /><Op x={m} y={y + 95} />
    </g>; })}
    <L p={[[m, 222], [m, 238]]} c={ink.computed} /></g>;
}
function WideMatrixBlock({ x, y }) {
  const m = x + 122, rail = x + 8, a = x + 70, b = x + 188;
  return <g><T x={x + 118} y={y + 11} b c={ink.text}>original mLSTM block</T>
    <L p={[[m, y + 18], [m, y + 39]]} c={ink.input} /><L p={[[m, y + 26], [rail, y + 26], [rail, y + 247], [m - 8, y + 247]]} />
    <Box x={m} y={y + 40} w={72}>norm</Box>
    <L p={[[m - 14, y + 58], [a, y + 75]]} /><L p={[[m + 14, y + 58], [b, y + 75]]} />
    <Box x={a} y={y + 76} w={84} c={ink.param}>widen × 2</Box><Box x={b} y={y + 76} w={84} c={ink.param}>widen × 2</Box>
    <L p={[[a - 18, y + 94], [a - 18, y + 107]]} /><Box x={a - 18} y={y + 108} w={44} c={ink.param}>conv</Box>
    <L p={[[a - 18, y + 126], [a - 18, y + 147]]} /><T x={a - 13} y={y + 141} a="start">q, k</T>
    <L p={[[a + 28, y + 94], [a + 28, y + 147]]} /><T x={a + 33} y={y + 141} a="start">v</T>
    <Box x={a} y={y + 148} w={84} c={ink.param}>mLSTM</Box><L p={[[b, y + 94], [b, y + 147]]} /><Box x={b} y={y + 148} w={50}>SiLU</Box>
    <L p={[[a, y + 166], [a, y + 184], [m - 8, y + 184]]} /><L p={[[b, y + 166], [b, y + 184], [m + 8, y + 184]]} /><Op x={m} y={y + 184} sign="×" />
    <L p={[[m, y + 191], [m, y + 205]]} /><Box x={m} y={y + 206} w={72} c={ink.param}>narrow</Box><L plain p={[[m, y + 224], [m, y + 240]]} /><Op x={m} y={y + 247} /><L p={[[m, y + 254], [m, y + 270]]} c={ink.computed} />
  </g>;
}
export function BlocksFigure() {
  const pair = x => <g><TwoStep x={x} title="original sLSTM" names={['norm', 'sLSTM', 'norm', 'gated FFN']} /><TwoStep x={x + 120} title="xLSTM-7B" names={['RMS norm', 'mLSTM', 'RMS norm', 'SwiGLU']} /></g>;
  return <Figure id="published-blocks"><Canvas label="Three published blocks from top to bottom. The original sLSTM block and the xLSTM-7B block have two residual steps. The original mLSTM block widens first, runs its memory on one path and has one residual step" max={500} height={E => (E >= 492 ? 276 : 528)}>
    {E => (E >= 492 ? <g>{pair(0)}<WideMatrixBlock x={E - 236} y={0} /></g> : <g>{pair((E - 236) / 2)}<WideMatrixBlock x={(E - 236) / 2} y={252} /></g>)}
  </Canvas></Figure>;
}
export function HeadStateFigure() {
  return <Figure id="head-state"><Canvas label="One matrix head of the 7B model stores 256 by 512 numbers in C, 256 in n and one scale m" height={134}>
    {E => { const x = (E - 226) / 2, w = 512 * 0.3, h = 256 * 0.3; return <g>
      <T x={x + 34 + w / 2} y={11} c={ink.computed}>512 value columns</T><T x={x + 26} y={54} a="end">256</T><T x={x + 26} y={67} a="end">keys</T>
      <R x={x + 34} y={18} w={w} h={h} r={0} c={ink.computed} fill={ink.computed} o={0.25} /><T x={x + 34 + w / 2} y={60} c={ink.text}>C</T>
      <R x={x + 200} y={18} w={4} h={h} r={0} c={ink.computed} fill={ink.computed} o={0.6} /><T x={x + 202} y={108} c={ink.text}>n</T>
      <R x={x + 218} y={18} w={4} h={4} r={0} c={ink.computed} fill={ink.computed} o={0.6} /><T x={x + 220} y={37} c={ink.text}>m</T>
      <T x={x + 113} y={128}>8 heads × 32 layers</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 9 */

export function PatchScanFigure() {
  return <Figure id="patch-scan"><Canvas label="Nine image patches. Odd blocks scan from patch 1 to patch 9 and even blocks from patch 9 to patch 1" height={154}>
    {E => [0, 1].map(back => { const x = (E - 236) / 2 + 8 + back * 124; return <g key={back}>
      <T x={x + 48} y={11} c={ink.text}>{back ? 'even blocks' : 'odd blocks'}</T>
      {[0, 1, 2].map(r => { const y = 20 + r * 44, next = y + (back ? -44 : 44) + 24, from = back ? x + 94 : x + 2, to = back ? x + 2 : x + 94; return <g key={r}>
        {[0, 1, 2].map(c => { const n = r * 3 + c + 1; return <g key={c}><R x={x + c * 32} y={y} w={32} h={32} r={0} c={n === 1 || n === 9 ? ink.text : ink.input} sw={n === 1 || n === 9 ? 3 : 1.2} /><T x={x + c * 32 + 16} y={y + 13} c={ink.text}>{n}</T></g>; })}
        <L p={[[from, y + 24], [to, y + 24]]} c={ink.computed} sw={2} />
        {(back ? r > 0 : r < 2) && (() => { const side = back ? x - 6 : x + 102, other = back ? x + 102 : x - 6, gap = back ? y - 6 : y + 38; return <L plain c={ink.computed} sw={2} p={[[to, y + 24], [side, y + 24], [side, gap], [other, gap], [other, next], [from, next]]} />; })()}
      </g>; })}
    </g>; })}
  </Canvas></Figure>;
}
export function ForecastFigure() {
  return <Figure id="forecast-patches"><Canvas label="Four time patches with a value and a presence mark. The last two are unknown: value 0, mark 0. The state runs on through them, and each gives a range of nine quantiles" height={202}>
    {E => { const x = (E - 232) / 2; return <g>
      <T x={x + 87} y={11} c={ink.input}>observed</T><T x={x + 184} y={11} c={ink.muted}>unknown</T>
      {['value', 'known?'].map((name, i) => <T key={name} x={x} y={31.6 + i * 22} a="start" c={ink.text}>{name}</T>)}
      {[['0', '1'], ['2', '1'], ['0', '0'], ['0', '0']].map(([v, k], i) => { const c = x + 42 + i * 48, m = c + 20, off = i > 1; return <g key={i}>
        <Cells x={c} y={18} w={40} rows={[[v]]} c={off ? ink.axis : ink.input} dash={off ? '3 3' : undefined} text={off ? ink.muted : ink.text} /><Cells x={c} y={40} w={40} rows={[[k]]} c={ink.input} />
        <L p={[[m, 58], [m, 75]]} /><Box x={m} y={76} w={38} c={ink.param}>sLSTM</Box>{i < 3 && <L p={[[m + 19, 85], [m + 28.5, 85]]} c={ink.computed} sw={2} />}
        {off && <g><L p={[[m, 94], [m, 111]]} /><L plain c={ink.computed} p={[[m, 116], [m, 116 + 16 * (i - 1) + 24]]} />{Array.from({ length: 9 }, (_, q) => { const y = 116 + q * (3 + 2 * (i - 1)); return <L key={q} plain c={ink.computed} sw={q === 4 ? 4 : 1.6} p={[[m - (q === 4 ? 14 : 8), y], [m + (q === 4 ? 14 : 8), y]]} />; })}</g>}
      </g>; })}
      <T x={x + 88} y={142}>9 quantiles</T><T x={x + 88} y={156}>per step</T>
    </g>; }}
  </Canvas></Figure>;
}
export function MixerFigure() {
  return <Figure id="variable-rows"><Canvas label="A prefix row and three variables, each with three latent numbers. The recurrence runs down the rows. The second view has its columns in reverse order" height={118}>
    {E => { const x = (E - 236) / 2; return <g>
      {['prefix', 'A', 'B', 'C'].map((name, i) => <T key={name} x={x} y={37.6 + i * 22} a="start" c={ink.text}>{name}</T>)}
      {[[1, 2, 3], [3, 2, 1]].map((order, v) => { const c = x + 60 + v * 98; return <g key={v}><T x={c + 36} y={11} c={ink.computed}>view {v + 1}</T>
        <Cells x={c} y={24} w={24} h={22} rows={['P', 'A', 'B', 'C'].map(row => order.map(n => `${row}${n}`))} /><L p={[[c - 10, 26], [c - 10, 110]]} c={ink.computed} sw={2} /></g>; })}
    </g>; }}
  </Canvas></Figure>;
}
export function EpisodeFigure() {
  return <Figure id="episode"><Canvas label="Target, sensors and past rewards enter the model, which picks an action. The environment returns a reward and new sensor values for the next step. The state goes on to the next step and is cleared when an episode ends" height={250}>
    {E => { const x = (E - 236) / 2, m = x + 112; return <g>
      {[['target', 2, 46], ['sensors', 56, 50], ['past rewards', 114, 82]].map(([name, dx, w]) => <g key={name}><Cells x={x + dx} y={2} w={w} rows={[[name]]} c={ink.input} /><L p={[[x + dx + w / 2, 20], [m + (dx + w / 2 - 112) * 0.35, 39]]} /></g>)}
      <Box x={m} y={40} w={72} c={ink.param}>model</Box><L p={[[m, 58], [m, 71]]} /><Cells x={m - 24} y={72} w={48} rows={[['action']]} />
      <L p={[[m, 90], [m, 103]]} /><Box x={m} y={104} w={84}>environment</Box>
      <L p={[[m - 16, 122], [m - 40, 139]]} /><L p={[[m + 16, 122], [m + 40, 139]]} />
      <Cells x={m - 68} y={140} w={50} rows={[['reward']]} c={ink.input} /><Cells x={m + 18} y={140} w={50} rows={[['sensors']]} c={ink.input} />
      <L p={[[m - 40, 158], [m - 16, 175]]} /><L p={[[m + 40, 158], [m + 16, 175]]} /><Box x={m} y={176} w={118} c={ink.param}>model, next step</Box>
      <L p={[[m + 36, 49], [x + 222, 49], [x + 222, 185], [m + 60, 185]]} c={ink.computed} sw={2} /><T x={x + 217} y={100} a="end" c={ink.computed}>state</T>
      <L plain c={ink.backward} dash="5 4" p={[[x + 2, 214], [x + 234, 214]]} /><T x={x + 118} y={234} c={ink.backward}>new episode: empty state</T>
    </g>; }}
  </Canvas></Figure>;
}

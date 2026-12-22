import { useMemo } from 'react';
import { C, Canvas, Cells, Dot, Figure, Key, L, Mark, R, T, classHue, ink } from './CgShared.jsx';
import { PlaneFrame } from './CgLabs.jsx';
import { CENTRES, drawData } from '../../../data/cfg-models.js';

/* Static drawings of the classifier-free guidance lesson. Numbers of the guessed points are
 * those printed by guide_point.py. Colours: each class keeps one hue (top blue, left magenta,
 * right coral); the unconditional prediction is white; guided results amber. */

/* ------------------------------------------------------------ section 1: the labelled data */

export function DataFigure() {
  const data = useMemo(() => drawData(600, 5), []);
  return <Figure id="cg-data">
    <Canvas label="The plane from −2.6 to 2.6 on both axes with 600 labelled data points: blue dots around the top centre (0, 1), magenta dots around the left centre (−0.87, −0.5) and coral dots around the right centre (0.87, −0.5). Each blob has standard deviation 0.55, so the blobs overlap near the middle. Dashed rays from the origin are the boundaries of the exact classifier; crosses mark the three centres."
      height={E => Math.min(E - 24, 260) + 22} max={320}>
      {E => { const size = Math.min(E - 24, 260), x0 = 22 + (E - 24 - size) / 2;
        return <PlaneFrame x0={x0} y0={4} size={size} reach={2.6}>
          {(px, py) => <g>
            {data.map(([x, y, k], i) => <Dot key={i} x={px(x)} y={py(y)} r={1.5} c={classHue[k]} o={0.8} />)}
            {CENTRES.map(([x, y], k) => <Mark key={k} x={px(x)} y={py(y)} shape="cross" c={ink.text} size={3.4} />)}
          </g>}
        </PlaneFrame>; }}
    </Canvas>
    <Key items={[
      { name: 'top class', shape: 'circle', c: classHue[0] },
      { name: 'left class', shape: 'circle', c: classHue[1] },
      { name: 'right class', shape: 'circle', c: classHue[2] },
      { name: 'class centres', shape: 'cross', c: ink.text },
      { name: 'boundary of the exact classifier', line: true, c: ink.line, dash: '5 4' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3: guidance moves the guess along a line */

const point = { x: [0.5, 0], guesses: [
  { s: 0, at: [0.309, -0.019], name: 's = 0, unconditional', c: ink.exact },
  { s: 1, at: [0.132, 0.834], name: 's = 1, conditional', c: classHue[0] },
  { s: 2, at: [-0.046, 1.688], name: 's = 2', c: ink.param },
  { s: 3, at: [-0.223, 2.541], name: 's = 3', c: ink.param },
] };

export function GuessFigure() {
  return <Figure id="cg-guess">
    <Canvas label="The plane from −3 to 3. Crosses mark the three class centres: blue top, magenta left, coral right. A white dot is the noisy point x = (0.5, 0) at step 300. Four clean-data guesses lie on one dashed amber line: the unconditional guess (0.31, −0.02) in white, the conditional guess for the top class (0.13, 0.83) in blue, and the guided guesses for s = 2 at (−0.05, 1.69) and s = 3 at (−0.22, 2.54) in amber. Equal steps along the line separate s = 0, 1, 2 and 3, and the guided guesses lie beyond the top class's centre."
      height={E => Math.min(E - 24, 280) + 22} max={330}>
      {E => { const size = Math.min(E - 24, 280), x0 = 22 + (E - 24 - size) / 2;
        return <PlaneFrame x0={x0} y0={4} size={size} reach={3}>
          {(px, py) => { const ends = [point.guesses[0].at, point.guesses[3].at];
            return <g>
              {CENTRES.map(([x, y], k) => <Mark key={k} x={px(x)} y={py(y)} shape="cross" c={classHue[k]} size={3.2} />)}
              <L plain c={ink.param} sw={1.4} dash="4 3" p={ends.map(([x, y]) => [px(x), py(y)])} />
              <C x={px(point.x[0])} y={py(point.x[1])} r={3.2} c={ink.text} fill={ink.text} />
              <T x={px(point.x[0]) + 7} y={py(point.x[1]) + 3.6} a="start" c={ink.text}>x</T>
              {point.guesses.map(g => <g key={g.s}>
                <C x={px(g.at[0])} y={py(g.at[1])} r={3.4} c={g.c} fill={g.s === 0 ? ink.ground : g.c} sw={1.8} />
                {g.s > 0 && <T x={px(g.at[0]) + 7} y={py(g.at[1]) + 3.6} a="start" c={g.c}>{`s = ${g.s}`}</T>}
              </g>)}
            </g>; }}
        </PlaneFrame>; }}
    </Canvas>
    <Key items={[
      { name: 'noisy point x, step 300', shape: 'circle', c: ink.text },
      { name: 'unconditional guess (s = 0), just left of x', shape: 'circle', c: ink.exact, hollow: true },
      { name: 'conditional guess, top (s = 1)', shape: 'circle', c: classHue[0] },
      { name: 'guided guesses (s = 2, 3)', shape: 'circle', c: ink.param },
      { name: 'class centres', shape: 'cross', c: classHue[0] },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4: one network, two models */

const NULL = '∅';
const trainLabels = ['2', '0', NULL, '1', '1', '0', '2', NULL, '0', '1'];
const labelHue = l => (l === NULL ? ink.muted : classHue[Number(l)]);

/** A column of label cells, each coloured by its class; the null label is grey and dashed. */
function LabelColumn({ x, y, labels, h = 15, w = 20 }) {
  return <g>{labels.map((l, i) => <g key={i}>
    <R x={x} y={y + i * h} w={w} h={h} c={labelHue(l)} r={0} sw={1.4} dash={l === NULL ? '3 2' : undefined} />
    <T x={x + w / 2} y={y + i * h + h / 2 + 3.6} c={labelHue(l)}>{l === NULL ? NULL : ['top', 'left', 'right'][Number(l)].slice(0, 1).toUpperCase()}</T>
  </g>)}</g>;
}

/** A column of ε cells whose accent (hat or tilde) is drawn as its own stroke above the letter. */
function AccentCells({ x, y, n, w = 26, h = 15, c, accent }) {
  return <g>{Array.from({ length: n }, (_, i) => { const cx = x + w / 2, base = y + i * h + h / 2 + 3.6, top = base - 9.9, low = base - 8.4;
    const mark = accent === 'hat'
      ? [[cx - 2.4, low], [cx, top], [cx + 2.4, low]]
      : Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [cx - 2.8 + 5.6 * u, (top + low) / 2 - 0.8 * Math.sin(2 * Math.PI * u)]; });
    return <g key={i}>
      <R x={x} y={y + i * h} w={w} h={h} c={c} r={0} sw={1.4} />
      <T x={cx} y={base} c={ink.text}>ε</T>
      <L plain c={ink.text} sw={1.1} p={mark} />
    </g>; })}</g>;
}

function Net({ x, y, w, h, children }) {
  return <g><R x={x} y={y} w={w} h={h} c={ink.neutral} r={4} sw={1.6} />
    <T x={x + w / 2} y={y + h / 2 - 4} c={ink.neutral}>one</T><T x={x + w / 2} y={y + h / 2 + 12} c={ink.neutral}>{children}</T></g>;
}

export function BatchFigure() {
  const rows = 10, h = 15;
  return <Figure id="cg-batch">
    <Canvas label="Two batches of the same network. Training: ten rows, each a noisy point x_t with its label in a cell: T for top, L for left, R for right. Two of the ten labels have been replaced by the null label ∅, drawn grey and dashed. The batch goes into one network, which predicts the noise of every row; the loss compares each prediction with the noise that was added. Sampling: four noisy points are copied, the upper copy with the label T and the lower copy with the null label, run through the same network as one batch of eight rows; the two halves of the output, the conditional predictions and the unconditional ones, are combined row by row into four guided predictions."
      height={2 * (rows * h) + 70} max={320}>
      {E => { const o = Math.max(0, (E - 232) / 2);
        const xCol = o + 4, lab = xCol + 30, net = lab + 34, out = net + 70, mix = out + 52;
        const y1 = 18, y2 = y1 + rows * h + 46;
        const sampleLabels = ['0', '0', '0', '0', NULL, NULL, NULL, NULL];
        const cellRows = (n, text) => Array.from({ length: n }, () => [text]);
        return <g>
          <T x={o + 2} y={y1 - 6} a="start" c={ink.text} b>training batch</T>
          <Cells x={xCol} y={y1} rows={cellRows(rows, 'xₜ')} w={26} h={h} c={ink.line} fill="none" />
          <LabelColumn x={lab} y={y1} labels={trainLabels} h={h} />
          <L c={ink.line} sw={1.4} p={[[lab + 23, y1 + rows * h / 2], [net - 3, y1 + rows * h / 2]]} />
          <Net x={net} y={y1 + rows * h / 2 - 22} w={52} h={44}>network</Net>
          <L c={ink.line} sw={1.4} p={[[net + 55, y1 + rows * h / 2], [out - 3, y1 + rows * h / 2]]} />
          <AccentCells x={out} y={y1} n={rows} h={h} c={ink.computed} accent="hat" />
          <T x={o + 2} y={y2 - 6} a="start" c={ink.text} b>sampling batch</T>
          <Cells x={xCol} y={y2} rows={cellRows(8, 'xₜ')} w={26} h={h} c={ink.line} fill="none" />
          <LabelColumn x={lab} y={y2} labels={sampleLabels} h={h} />
          <L c={ink.line} sw={1.4} p={[[lab + 23, y2 + 4 * h], [net - 3, y2 + 4 * h]]} />
          <Net x={net} y={y2 + 4 * h - 22} w={52} h={44}>network</Net>
          <L c={ink.line} sw={1.4} p={[[net + 55, y2 + 4 * h], [out - 3, y2 + 4 * h]]} />
          <Cells x={out} y={y2} rows={cellRows(4, 'ε(c)')} w={32} h={h} c={classHue[0]} fill="none" />
          <Cells x={out} y={y2 + 4 * h} rows={cellRows(4, 'ε(∅)')} w={32} h={h} c={ink.exact} fill="none" dash="3 2" />
          <L c={ink.param} sw={1.4} p={[[out + 34, y2 + 2 * h], [out + 42, y2 + 2 * h], [out + 42, y2 + 3.5 * h], [mix - 3, y2 + 3.5 * h]]} />
          <L c={ink.param} sw={1.4} p={[[out + 34, y2 + 6 * h], [out + 42, y2 + 6 * h], [out + 42, y2 + 4.5 * h], [mix - 3, y2 + 4.5 * h]]} />
          <AccentCells x={mix} y={y2 + 2 * h} n={4} h={h} c={ink.param} accent="tilde" />
        </g>; }}
    </Canvas>
  </Figure>;
}

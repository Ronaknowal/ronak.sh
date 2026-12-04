import {
  Arrow, Axes, Canvas, Key, Label, SignCell, Table, asFraction, clampX, exact, fixed, ink, niceTicks, round,
  signShort, textWidth,
} from './RademacherKit.jsx';
import {
  empiricalComplexity, hingeMarginLoss, kernelComplexity, l1BestResponse, linearComplexity, logisticMarginLoss,
  massartSignBound, mistakeRows, sigmoid, signPatterns, thresholdRows,
} from '../../../data/rademacher-models.js';
import {
  experimentSettings, fittedModels, recordedMonteCarlo, roles,
} from '../../../data/rademacher-data.js';

/* Static drawings for the Rademacher-complexity lesson. Every value printed in a
 * drawing is computed here from `rademacher-models.js` or read from the recorded
 * programme results in `rademacher-data.js`. */

const THREE = [-1, 0, 1];
const signsText = pattern => pattern.map(signShort).join('');

/* ============================================================ §1 · the best-response table */

/** Four threshold rows against all eight sign patterns: the best row in each
 * column, the average of those bests, and the row averages for the other order. */
export function BestResponseMatrixFigure() {
  const rows = thresholdRows(THREE);
  const model = empiricalComplexity(rows);
  const describe = `A grid with the four threshold prediction rows down the side and the eight sign patterns across the top. Each cell is the row's match with that pattern. The best cell in each column is outlined; the eight bests are ${model.maxima.map(exact).join(', ')}, averaging ${exact(model.complexity)}. Every row's own average over the eight patterns is 0.`;
  return <figure className="rad-figure">
    <Canvas label={describe} maxWidth={760} height={(W, fs) => {
      const { blocks } = gridShape(W, fs);
      return blocks * (6.6 * 1.6 * fs + 0.8 * fs) + 2.6 * fs;
    }}>{({ width: W, fs }) => {
      const { per, blocks, labelW, cw } = gridShape(W, fs);
      const rowH = 1.6 * fs;
      const blockH = 6.6 * rowH + 0.8 * fs;
      const out = [];
      for (let block = 0; block < blocks; block += 1) {
        const top = block * blockH;
        const columns = model.patterns.slice(block * per, block * per + per).map((_p, k) => block * per + k);
        const last = block === blocks - 1;
        const yHead = top + fs;
        out.push(<g key={`b${block}`}>
          <Label x={2} y={yHead} fill={ink.muted}>σ</Label>
          {columns.map((column, k) => <Label key={column} x={labelW + (k + 0.5) * cw} y={yHead} anchor="middle" fill={ink.light}>
            {signsText(model.patterns[column])}</Label>)}
          {last && <Label x={labelW + (columns.length + 0.5) * cw} y={yHead} anchor="middle" fill={ink.muted}>avg</Label>}
          {rows.map((row, r) => {
            const y = top + (1.3 + r) * rowH;
            return <g key={r}>
              <Label x={2} y={y + 0.35 * fs} fill={ink.violet}>{signsText(row)}</Label>
              {columns.map((column, k) => {
                const winner = model.winners[column].includes(r);
                return <g key={column}>
                  {winner && <rect x={labelW + k * cw + 2} y={y - 0.5 * rowH + 1} width={cw - 4} height={rowH - 2} rx={3}
                    fill="none" stroke={ink.amber} strokeWidth={2} />}
                  <Label x={labelW + (k + 0.5) * cw} y={y + 0.35 * fs} anchor="middle" fill={winner ? ink.amber : ink.neutral}>
                    {exact(model.correlations[column][r])}</Label>
                </g>;
              })}
              {last && <Label x={labelW + (columns.length + 0.5) * cw} y={y + 0.35 * fs} anchor="middle" fill={ink.neutral}>
                {exact(model.rowAverages[r])}</Label>}
            </g>;
          })}
          <line x1={2} x2={labelW + (columns.length + (last ? 1 : 0)) * cw} y1={top + 5.35 * rowH} y2={top + 5.35 * rowH} stroke={ink.axis} />
          <Label x={2} y={top + 6 * rowH + 0.35 * fs} fill={ink.amber}>best</Label>
          {columns.map((column, k) => <Label key={column} x={labelW + (k + 0.5) * cw} y={top + 6 * rowH + 0.35 * fs} anchor="middle" fill={ink.amber}>
            {exact(model.maxima[column])}</Label>)}
        </g>);
      }
      const yEnd = blocks * blockH + 1.2 * fs;
      out.push(<Label key="sum" x={2} y={yEnd} fill={ink.amber}>average of the 8 bests = {exact(model.complexity)}</Label>);
      return out;
    }}</Canvas>
    <figcaption>Rows are the four threshold rows on the inputs −1, 0, 1; columns are the eight sign patterns. Each
      cell is the match (1/3)Σσ<sub>i</sub>h(x<sub>i</sub>); the outlined cell is the best row for that column. The
      last column averages each row over the eight patterns first: every such average is 0.</figcaption>
  </figure>;
}

function gridShape(W, fs) {
  const labelW = textWidth('best', fs) + 6;
  const cw = textWidth('−1/3', fs) + 10;
  let per = 8;
  while (per > 2 && labelW + (per + 1) * cw > W) per /= 2;
  return { per, blocks: 8 / per, labelW, cw };
}

/* ============================================================ §1 · nested classes */

export function NestedClassesFigure() {
  const families = [
    { name: 'the all-positive rule only', rows: [[1, 1, 1]] },
    { name: 'either constant sign', rows: [[-1, -1, -1], [1, 1, 1]] },
    { name: 'positive thresholds', rows: thresholdRows(THREE) },
    { name: 'thresholds, either orientation', rows: thresholdRows(THREE, { bothOrientations: true }) },
    { name: 'every sign row', rows: signPatterns(3) },
  ].map(entry => ({ ...entry, value: empiricalComplexity(entry.rows).complexity }));
  const describe = `Five classes on the inputs −1, 0, 1, each containing the one above it, drawn as bars of length equal to their exact empirical complexity: ${families.map(f => `${f.name}, ${f.rows.length} row${f.rows.length === 1 ? '' : 's'}, ${exact(f.value)}`).join('; ')}.`;
  return <figure className="rad-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => families.length * 3.4 * fs + 3.4 * fs}>{({ width: W, fs }) => {
      const left = 4;
      const valueW = textWidth('5/6', fs) + 8;
      const right = W - valueW;
      const x = value => left + (right - left) * value;
      return <>
        {families.map((family, index) => {
          const y = index * 3.4 * fs;
          return <g key={family.name}>
            <Label x={left} y={y + fs} fill={ink.light}>{family.name} · {family.rows.length} row{family.rows.length === 1 ? '' : 's'}</Label>
            <rect x={left} y={y + 1.6 * fs} width={Math.max(0, x(family.value) - left)} height={0.9 * fs} fill={ink.violet} />
            {family.value === 0 && <line x1={left} x2={left} y1={y + 1.5 * fs} y2={y + 2.6 * fs} stroke={ink.violet} strokeWidth={2.4} />}
            <Label x={x(family.value) + 6} y={y + 2.4 * fs} fill={ink.violet}>{exact(family.value)}</Label>
          </g>;
        })}
        <Axes box={{ left, right, top: 0, bottom: families.length * 3.4 * fs + 0.1 * fs }} sx={x} sy={() => 0}
          xTicks={[0, 0.5, 1]} fs={fs} width={W} />
      </>;
    }}</Canvas>
    <figcaption>Each class contains every row of the class above it, so its bar cannot be shorter. Bar length is the
      exact empirical complexity on these three inputs.</figcaption>
  </figure>;
}

/* ============================================================ §3 · the risk statement */

const POPULATION = Array.from({ length: 34 }, (_v, i) => [((i * 37) % 34) / 34, ((i * 11) % 7) / 7]);
const SAMPLED = [3, 9, 14, 20, 26, 31];

/** Where the three terms come from: one draw of the sample, the loss measured on
 * it, and the sign patterns that exist only inside the complexity calculation. */
export function TheoremTermsFigure() {
  const describe = 'A band of dots stands for the unknown population. Six of them are drawn once to form the sample S; the probability 1 − δ is over this draw, and the confidence term pays for drawing an unrepresentative sample. From S, one branch measures the loss of f on each observation and averages it: the training loss. A second branch pairs S with sign patterns, takes the best match for each pattern and averages: the complexity of the loss class, counted twice in the bound.';
  return <figure className="rad-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => 33 * fs}>{({ width: W, fs }) => {
      const cs = Math.min(2.6 * fs, (W - 8) / 6.6);
      const bandTop = 1.6 * fs;
      const bandH = 2.6 * fs;
      const px = value => 6 + value * (W - 12);
      const yDraw = bandTop + bandH + 0.6 * fs;
      const ySample = yDraw + 3.4 * fs;
      const sampleX = k => 4 + k * cs * 1.1;
      const yLoss = ySample + cs + 2.6 * fs;
      const yLossLabel = yLoss + cs + 1.2 * fs;
      const ySigns = yLossLabel + 2.6 * fs;
      const small = cs * 0.72;
      const ySignsLabel = ySigns + 3 * small * 1.15 + 1.2 * fs;
      const yConf = ySignsLabel + 3.2 * fs;
      return <>
        <Label x={4} y={fs} fill={ink.muted}>population D (unknown)</Label>
        {POPULATION.map(([a, b], i) => {
          const chosen = SAMPLED.includes(i);
          return <circle key={i} cx={px(a)} cy={bandTop + 0.4 * fs + b * (bandH - 0.8 * fs)} r={chosen ? 5 : 3.2}
            fill={chosen ? ink.light : ink.axis} stroke={chosen ? ink.amber : 'none'} strokeWidth={2} />;
        })}
        <Arrow x1={4 + cs / 2} y1={yDraw} x2={4 + cs / 2} y2={ySample - 4} colour={ink.rose} />
        <Label x={4 + cs + 0.4 * fs} y={yDraw + 1.1 * fs} fill={ink.rose}>sample drawn once;</Label>
        <Label x={4 + cs + 0.4 * fs} y={yDraw + 2.45 * fs} fill={ink.rose}>1 − δ is over this draw</Label>
        {SAMPLED.map((_i, k) => <g key={k}>
          <rect x={sampleX(k)} y={ySample} width={cs} height={cs} rx={3} fill={ink.cell} stroke={ink.light} strokeWidth={1.6} />
          <Label x={sampleX(k) + cs / 2} y={ySample + cs / 2 + 0.35 * fs} anchor="middle" fill={ink.light}>z{'₁₂₃₄₅₆'[k]}</Label>
        </g>)}
        <Arrow x1={4 + cs / 2} y1={ySample + cs + 2} x2={4 + cs / 2} y2={yLoss - 4} colour={ink.blue} />
        <Label x={4 + cs + 0.4 * fs} y={ySample + cs + 1.6 * fs} fill={ink.blue}>loss of f on each zᵢ</Label>
        {SAMPLED.map((_i, k) => <g key={k}>
          <rect x={sampleX(k)} y={yLoss} width={cs} height={cs} rx={3} fill={ink.cell} stroke={ink.blue} strokeWidth={1.6} />
          <Label x={sampleX(k) + cs / 2} y={yLoss + cs / 2 + 0.35 * fs} anchor="middle" fill={ink.blue}>ℓ{'₁₂₃₄₅₆'[k]}</Label>
        </g>)}
        <Label x={4} y={yLossLabel} fill={ink.blue}>average → training loss</Label>
        {[[1, -1, 1, 1, -1, -1], [-1, -1, 1, -1, 1, 1], [1, 1, -1, 1, -1, 1]].map((pattern, r) => pattern.map((value, k) =>
          <SignCell key={`${r}-${k}`} x={sampleX(k)} y={ySigns + r * small * 1.15} size={small} value={value} fs={fs * 0.9} />))}
        <Label x={4} y={ySignsLabel} fill={ink.violet}>2ⁿ sign patterns: best match</Label>
        <Label x={4} y={ySignsLabel + 1.4 * fs} fill={ink.violet}>for each, averaged → complexity (×2)</Label>
        <Label x={4} y={yConf} fill={ink.rose}>confidence 3√(ln(2/δ)/2n): pays for</Label>
        <Label x={4} y={yConf + 1.4 * fs} fill={ink.rose}>an unrepresentative draw</Label>
      </>;
    }}</Canvas>
    <figcaption>Two kinds of randomness feed the bound. The sample is drawn once from the population, and the
      probability 1 − δ belongs to that draw. The sign patterns exist only inside the complexity calculation; they
      never touch the labels. Blue marks the training-loss term, violet the complexity term and rose the confidence
      term.</figcaption>
  </figure>;
}

/* ============================================================ §3 · loss class */

const LOSS_LABELS = [1, -1, 1];

/** Prediction rows above, mistake rows below, joined by (1 − y·h)/2. */
export function LossClassFigure() {
  const rows = thresholdRows(THREE);
  const losses = mistakeRows(rows, LOSS_LABELS);
  const predictor = empiricalComplexity(rows).complexity;
  const loss = empiricalComplexity(losses).complexity;
  const describe = `Target labels y = +1, −1, +1 sit above the inputs −1, 0, 1. The four threshold prediction rows are turned into mistake rows by (1 − y·h)/2: a cell is 1 where the prediction disagrees with y and 0 where it agrees. The prediction rows have complexity ${exact(predictor)}; the mistake rows have ${exact(loss)}, exactly half.`;
  return <figure className="rad-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => {
      const s = lossShape(W, fs);
      return s.side ? s.blockH + 1.5 * fs : 2 * s.blockH + 3.4 * fs;
    }}>{({ width: W, fs }) => {
      const s = lossShape(W, fs);
      const block = (x0, y0, values, kind) => <g>
        <Label x={x0} y={y0 + fs} fill={kind === 'h' ? ink.violet : ink.rose}>{kind === 'h' ? 'predictions h' : 'mistakes (1 − y·h)/2'}</Label>
        <Label x={x0} y={y0 + 2.4 * fs} fill={ink.muted}>y</Label>
        {LOSS_LABELS.map((y, k) => <SignCell key={k} x={x0 + s.gutter + k * s.cs * 1.15 + 0.1 * s.cs} y={y0 + 1.6 * fs} size={s.cs * 0.8} value={y} fs={fs} />)}
        {values.map((row, r) => row.map((value, k) => {
          const cx = x0 + s.gutter + k * s.cs * 1.15;
          const cy = y0 + 1.6 * fs + s.cs * 0.95 + r * s.cs * 1.1;
          const mistake = kind === 'l' && value === 1;
          return <g key={`${r}-${k}`}>
            <rect x={cx} y={cy} width={s.cs} height={s.cs} rx={3} fill={mistake ? '#2a1a22' : ink.cell}
              stroke={kind === 'h' ? ink.violet : (mistake ? ink.rose : ink.axis)} strokeWidth={1.6} />
            <Label x={cx + s.cs / 2} y={cy + s.cs / 2 + 0.35 * fs} anchor="middle"
              fill={kind === 'h' ? ink.violet : (mistake ? ink.rose : ink.neutral)}>{kind === 'h' ? signShort(value) : String(value)}</Label>
          </g>;
        }))}
        <Label x={x0} y={y0 + s.blockH - 0.2 * fs} fill={kind === 'h' ? ink.violet : ink.rose}>
          complexity {exact(kind === 'h' ? predictor : loss)}</Label>
      </g>;
      if (s.side) {
        const x2 = s.blockW + s.arrowW;
        return <>
          {block(0, 0, rows, 'h')}
          {block(x2, 0, losses, 'l')}
          <Arrow x1={s.blockW + 6} y1={s.midY} x2={x2 - 10} y2={s.midY} colour={ink.light} />
          <Label x={s.blockW + s.arrowW / 2} y={s.midY - 0.6 * fs} anchor="middle" fill={ink.light}>(1 − y·h)/2</Label>
        </>;
      }
      const y2 = s.blockH + 2 * fs;
      return <>
        {block(0, 0, rows, 'h')}
        {block(0, y2, losses, 'l')}
        <Arrow x1={s.blockW + 1.2 * fs} y1={s.blockH * 0.45} x2={s.blockW + 1.2 * fs} y2={y2 + s.blockH * 0.45} colour={ink.light} />
        <Label x={s.blockW + 2 * fs} y={s.blockH + fs} fill={ink.light}>(1 − y·h)/2</Label>
      </>;
    }}</Canvas>
    <figcaption>The same four threshold rules, rewritten as the mistakes they make against the labels y = (+1, −1, +1).
      A rose cell marks a mistake. Each mistake entry is 1/2 − y<sub>i</sub>h(x<sub>i</sub>)/2: a fixed 1/2 plus the
      prediction times the fixed factor −y<sub>i</sub>/2, so the noise game on the mistake rows gives exactly half the
      prediction rows&rsquo; value.</figcaption>
  </figure>;
}

function lossShape(W, fs) {
  const cs = 2 * fs;
  const gutter = textWidth('y', fs) + 8;
  const titleW = textWidth('mistakes (1 − y·h)/2', fs) + 4;
  const blockW = Math.max(gutter + 3 * cs * 1.15, titleW, textWidth('complexity 1/3', fs));
  const blockH = 1.6 * fs + cs * 0.95 + 4 * cs * 1.1 + 1.6 * fs;
  const arrowW = textWidth('(1 − y·h)/2', fs) + 20;
  const side = 2 * blockW + arrowW <= W;
  return { cs, gutter, blockW, blockH, arrowW, side, midY: 1.6 * fs + cs * 0.95 + 2 * cs * 1.1 };
}

/* ============================================================ §4 · bounded differences */

const BD_SAMPLE = [0.2, 0.9, 0.4, 0.7, 0.1, 0.6, 0.3, 0.8];
const BD_INDEX = 1;
const BD_REPLACEMENT = 0;

export function BoundedDifferencesFigure() {
  const n = BD_SAMPLE.length;
  const changed = BD_SAMPLE.map((value, index) => (index === BD_INDEX ? BD_REPLACEMENT : value));
  const before = BD_SAMPLE.reduce((a, b) => a + b, 0) / n;
  const after = changed.reduce((a, b) => a + b, 0) / n;
  const describe = `A sample of ${n} loss values in [0, 1]: ${BD_SAMPLE.join(', ')}. Replacing observation 2 (${BD_SAMPLE[BD_INDEX]}) by ${BD_REPLACEMENT} moves the average from ${round(before, 4)} to ${round(after, 4)}, a change of ${round(before - after, 4)}, inside the largest possible change 1/n = ${round(1 / n, 4)}.`;
  return <figure className="rad-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => 13.2 * fs + 2 * Math.min(2.4 * fs, (W - 4 - textWidth('S′', fs)) / 8.8)}>{({ width: W, fs }) => {
      const gutter = textWidth('S′', fs) + 8;
      const cs = Math.min(2.4 * fs, (W - 4 - gutter) / 8.8);
      const row = (y, values, name) => <g>
        <Label x={0} y={y + cs / 2 + 0.35 * fs} fill={ink.light}>{name}</Label>
        {values.map((value, k) => {
          const focus = k === BD_INDEX && name === 'S′';
          return <g key={k}>
            <rect x={gutter + k * cs * 1.1} y={y} width={cs} height={cs} rx={3} fill={ink.cell}
              stroke={focus ? ink.amber : ink.blue} strokeWidth={focus ? 2.4 : 1.4} />
            <Label x={gutter + k * cs * 1.1 + cs / 2} y={y + cs / 2 + 0.35 * fs} anchor="middle" fill={focus ? ink.amber : ink.neutral}
              size={Math.max(13, Math.min(fs, cs / 2.1))}>{String(value).replace(/^0\./, '.')}</Label>
          </g>;
        })}
      </g>;
      const yLine = 2 * cs + 1.6 * fs + 3.4 * fs;
      const left = 10;
      const right = W - 10;
      const sx = value => left + (right - left) * value;
      const yBracket = yLine + 3.4 * fs;
      return <>
        {row(0, BD_SAMPLE, 'S')}
        {row(cs + 0.8 * fs, changed, 'S′')}
        <Label x={0} y={2 * cs + 2.2 * fs} fill={ink.amber}>S′ replaces observation 2 only</Label>
        <Axes box={{ left, right, top: yLine, bottom: yLine }} sx={sx} sy={() => yLine} xTicks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} />
        <circle cx={sx(before)} cy={yLine} r={6} fill={ink.blue} />
        <circle cx={sx(after)} cy={yLine} r={6} fill={ink.amber} />
        <Label x={clampX(sx(before), textWidth('S', fs), W)} y={yLine - 0.8 * fs} anchor="middle" fill={ink.blue}>S</Label>
        <Label x={clampX(sx(after), textWidth('S′', fs), W)} y={yLine - 0.8 * fs} anchor="middle" fill={ink.amber}>S′</Label>
        <line x1={sx(after)} x2={sx(after) + (sx(1 / n) - sx(0))} y1={yBracket} y2={yBracket} stroke={ink.light} strokeWidth={1.6} />
        <line x1={sx(after)} x2={sx(after)} y1={yBracket - 5} y2={yBracket + 5} stroke={ink.light} strokeWidth={1.6} />
        <line x1={sx(after) + sx(1 / n) - sx(0)} x2={sx(after) + sx(1 / n) - sx(0)} y1={yBracket - 5} y2={yBracket + 5} stroke={ink.light} strokeWidth={1.6} />
        <Label x={4} y={yBracket + 1.6 * fs} fill={ink.light}>largest possible move 1/n = {round(1 / n, 4)}</Label>
        <Label x={4} y={yBracket + 3 * fs} fill={ink.amber}>actual move {round(before - after, 4)}</Label>
      </>;
    }}</Canvas>
    <figcaption>One fixed loss function with values in [0, 1], on a sample of n = {n}. Changing a single observation
      changes one of the n terms, by at most 1, so the average (dots on the line) moves by at most 1/n — here
      from {round(before, 4)} to {round(after, 4)}. The bracket shows the 1/n allowance.</figcaption>
  </figure>;
}

/* ============================================================ §5 · kernels */

const KERNEL_R = 0.9;

export function KernelGramFigure() {
  const gram = [[1, KERNEL_R], [KERNEL_R, 1]];
  const model = kernelComplexity(gram, 1);
  const angle = Math.acos(KERNEL_R);
  const describe = `Two unit feature vectors at an angle of ${round(angle * 180 / Math.PI, 1)} degrees, so their inner product is r = ${KERNEL_R}. Their Gram matrix is [[1, ${KERNEL_R}], [${KERNEL_R}, 1]]. The four sign patterns give quadratic forms ${model.quadratics.map(q => round(q, 4)).join(', ')} and best values √(σᵀKσ)/2 of ${model.maxima.map(v => round(v, 4)).join(', ')}, averaging ${round(model.complexity, 4)}. The trace bound is ${round(model.traceUpper, 4)}.`;
  return <figure className="rad-figure">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => {
      const top = kernelTop(W, fs);
      return top.h + 14.8 * fs;
    }}>{({ width: W, fs }) => {
      const top = kernelTop(W, fs);
      const unit = top.unit;
      const ox = 6;
      const oy = unit * Math.sin(angle) + 3.2 * fs;
      const tip1 = [ox + unit, oy];
      const tip2 = [ox + unit * Math.cos(angle), oy - unit * Math.sin(angle)];
      const gx = top.side ? top.vecW + 1.5 * fs : 6;
      const gy = top.side ? 3.2 * fs : top.vecH + 1.8 * fs;
      const gc = top.gc;
      const yBars = top.h + 1.2 * fs;
      const labelW = textWidth('σ = −+', fs) + 6;
      const valueW = textWidth('0.975', fs) + 8;
      const scale = value => labelW + (W - labelW - valueW) * value;
      const patterns = model.patterns;
      return <>
        <Arrow x1={ox} y1={oy} x2={tip1[0]} y2={tip1[1]} colour={ink.light} />
        <Arrow x1={ox} y1={oy} x2={tip2[0]} y2={tip2[1]} colour={ink.light} />
        <path d={`M ${ox + 0.45 * unit} ${oy} A ${0.45 * unit} ${0.45 * unit} 0 0 0 ${ox + 0.45 * unit * Math.cos(angle)} ${oy - 0.45 * unit * Math.sin(angle)}`}
          fill="none" stroke={ink.amber} strokeWidth={1.6} />
        <Label x={tip1[0] - textWidth('φ(x₁)', fs)} y={oy + 1.3 * fs} fill={ink.light}>φ(x₁)</Label>
        <Label x={tip2[0]} y={tip2[1] - 0.6 * fs} anchor="middle" fill={ink.light}>φ(x₂)</Label>
        <Label x={ox} y={fs} fill={ink.amber}>angle {round(angle * 180 / Math.PI, 1)}°, cos = r = {KERNEL_R}</Label>
        <Label x={gx} y={gy - 0.5 * fs} fill={ink.muted}>Gram matrix K</Label>
        {gram.map((row, i) => row.map((value, j) => <g key={`${i}${j}`}>
          <rect x={gx + j * gc} y={gy + i * gc * 0.8} width={gc - 4} height={gc * 0.8 - 4} rx={3} fill={ink.cell}
            stroke={i === j ? ink.light : ink.amber} strokeWidth={1.4} />
          <Label x={gx + j * gc + (gc - 4) / 2} y={gy + i * gc * 0.8 + (gc * 0.8 - 4) / 2 + 0.35 * fs} anchor="middle"
            fill={i === j ? ink.light : ink.amber}>{round(value, 2)}</Label>
        </g>))}
        <Label x={0} y={yBars} fill={ink.muted}>best √(σᵀKσ)/n per pattern</Label>
        {patterns.map((pattern, k) => {
          const y = yBars + 0.8 * fs + k * 2.2 * fs;
          return <g key={k}>
            <Label x={0} y={y + 0.95 * fs} fill={ink.light}>σ = {signsText(pattern)}</Label>
            <rect x={labelW} y={y + 0.25 * fs} width={Math.max(0, scale(model.maxima[k]) - labelW)} height={fs} fill={ink.blue} />
            <Label x={scale(model.maxima[k]) + 6} y={y + 1.05 * fs} fill={ink.blue}>{round(model.maxima[k], 3)}</Label>
          </g>;
        })}
        {[['average', model.complexity, ink.amber, 0], ['trace bound', model.traceUpper, ink.light, 1]].map(([name, value, colour, k]) => {
          const yTop = yBars + 0.6 * fs;
          const yBottom = yBars + 0.8 * fs + 4 * 2.2 * fs + 0.2 * fs;
          const text = `${name} ${round(value, 3)}`;
          return <g key={name}>
            <line x1={scale(value)} x2={scale(value)} y1={yTop} y2={yBottom} stroke={colour} strokeWidth={1.8} strokeDasharray={k ? '6 4' : undefined} />
            <Label x={clampX(scale(value) + (k ? 4 : -4), textWidth(text, fs), W, k ? 'start' : 'end')}
              y={yBottom + (1.2 + 1.4 * k) * fs} anchor={k ? 'start' : 'end'} fill={colour}>{text}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>Two feature vectors are known only through their inner product r = {KERNEL_R}. Each sign pattern&rsquo;s
      best value needs only the quadratic form σ<sup>T</sup>Kσ: ++ and −− give 3.8, +− and −+ give 0.2. The
      average {round(model.complexity, 4)} sits below the trace bound {round(model.traceUpper, 4)}, which reads only the
      diagonal.</figcaption>
  </figure>;
}

function kernelTop(W, fs) {
  const unit = Math.min(9 * fs, W * 0.45);
  const vecW = unit + 2 * fs;
  const vecH = unit * Math.sin(Math.acos(KERNEL_R)) + 5 * fs;
  const gc = textWidth('0.9', fs) + 18;
  const gramW = 2 * gc;
  const side = vecW + 1.5 * fs + gramW <= W;
  const h = side ? Math.max(vecH, 3.6 * fs + 1.6 * gc) : vecH + 1.8 * fs + 1.6 * gc;
  return { unit, vecW, vecH, gc, side, h };
}

/* ============================================================ §5 · Massart */

/** Start a value label after a vertical reference line when it would otherwise cross it. */
const clearOf = (start, w, lineX, fs) => (start < lineX + 0.4 * fs && start + w > lineX - 0.4 * fs ? lineX + 0.5 * fs : start);

export function MassartFigure() {
  const n = 3;
  const groups = [
    { M: 2, name: 'either constant', rows: [[-1, -1, -1], [1, 1, 1]] },
    { M: 4, name: 'positive thresholds', rows: thresholdRows(THREE) },
    { M: 8, name: 'every sign row', rows: signPatterns(3) },
  ].map(g => ({ ...g, exact: empiricalComplexity(g.rows).complexity, bound: massartSignBound(g.M, n) }));
  const describe = `On the inputs −1, 0, 1 (n = 3): ${groups.map(g => `${g.name}, M = ${g.M}, exact ${exact(g.exact)}, Massart bound √(2 ln ${g.M} / 3) = ${round(g.bound, 4)}`).join('; ')}. The M = 8 bound exceeds 1, the largest value any sign-valued class can have.`;
  return <figure className="rad-figure">
    <Key items={[{ name: 'exact complexity', colour: ink.violet, mark: 'block' }, { name: 'Massart bound √(2 ln M / n)', colour: ink.peach, mark: 'block' }]} />
    <Canvas label={describe} maxWidth={720} height={(W, fs) => groups.length * 4.6 * fs + 3.4 * fs}>{({ width: W, fs }) => {
      const left = 4;
      const valueW = textWidth('1.177', fs) + 8;
      const right = W - valueW;
      const max = 1.2;
      const x = value => left + (right - left) * value / max;
      const bottom = groups.length * 4.6 * fs + 0.6 * fs;
      return <>
        {groups.map((g, index) => {
          const y = index * 4.6 * fs + 1.4 * fs;
          return <g key={g.M}>
            <Label x={left} y={y} fill={ink.light}>M = {g.M}: {g.name}</Label>
            <rect x={left} y={y + 0.5 * fs} width={x(g.exact) - left} height={0.9 * fs} fill={ink.violet} />
            <Label x={clearOf(x(g.exact) + 5, textWidth(exact(g.exact), fs), x(1), fs)} y={y + 1.3 * fs} fill={ink.violet}>{exact(g.exact)}</Label>
            <rect x={left} y={y + 1.7 * fs} width={x(g.bound) - left} height={0.9 * fs} fill={ink.peach} />
            <Label x={clearOf(x(g.bound) + 5, textWidth(round(g.bound, 3), fs), x(1), fs)} y={y + 2.5 * fs} fill={ink.peach}>{round(g.bound, 3)}</Label>
          </g>;
        })}
        <line x1={x(1)} x2={x(1)} y1={0.2 * fs} y2={bottom} stroke={ink.light} strokeWidth={1.4} strokeDasharray="5 4" />
        <Axes box={{ left, right, top: 0, bottom }} sx={x} sy={() => 0} xTicks={[0, 0.5, 1]} fs={fs} width={W} />
      </>;
    }}</Canvas>
    <figcaption>Three classes on the same three inputs. Massart&rsquo;s bound counts distinct rows and ignores
      everything else about them, so it sits above every exact value; at M = 8 it passes 1 (dashed), the ceiling for
      any sign-valued class, and says nothing.</figcaption>
  </figure>;
}

/* ============================================================ §5 · ℓ1 against ℓ2 */

const L1_VECTORS = [[0.9, 0.4], [0.3, 0.5]];

export function L1VersusL2Figure() {
  const signs = [1, 1];
  const l1 = l1BestResponse(L1_VECTORS, signs, 1);
  const v = l1.v;
  const length = Math.hypot(v[0], v[1]);
  const l2Best = [v[0] / length, v[1] / length];
  const describe = `Inputs x₁ = (0.9, 0.4) and x₂ = (0.3, 0.5), both with sign +1, so v = (${round(v[0], 2)}, ${round(v[1], 2)}). The Euclidean ball's best coefficient is (${round(l2Best[0], 2)}, ${round(l2Best[1], 2)}) on the circle, reaching ‖v‖₂/n = ${round(length / 2, 4)}. The ℓ₁ diamond's best coefficient is its vertex (1, 0), reaching ‖v‖∞/n = ${round(l1.optimum, 4)}.`;
  return <figure className="rad-figure">
    <Key items={[
      { name: 'ℓ₂ ball; dot: its best w', colour: ink.amber },
      { name: 'ℓ₁ ball; dot: its best w', colour: ink.cyan, dash: '6 4' },
      { name: 'signed sum v', colour: ink.blue },
    ]} />
    <Canvas label={describe} maxWidth={460} height={W => W}>{({ width: W, fs }) => {
      const span = 1.55;
      const c = W / 2;
      const s = value => (value / span) * (W / 2 - 4);
      const P = ([a, b]) => [c + s(a), c - s(b)];
      const o = P([0, 0]);
      const diamond = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(P).map(p => p.join(',')).join(' ');
      const vt = P(v);
      const b2 = P(l2Best);
      const b1 = P(l1.optimizer);
      const x1 = P(L1_VECTORS[0]);
      const x2 = P(L1_VECTORS[1]);
      return <>
        <line x1={0} x2={W} y1={o[1]} y2={o[1]} stroke={ink.grid} />
        <line x1={o[0]} x2={o[0]} y1={0} y2={W} stroke={ink.grid} />
        <circle cx={o[0]} cy={o[1]} r={s(1)} fill="none" stroke={ink.amber} strokeWidth={1.4} />
        <polygon points={diamond} fill="none" stroke={ink.cyan} strokeWidth={1.6} strokeDasharray="6 4" />
        <Arrow x1={o[0]} y1={o[1]} x2={x1[0]} y2={x1[1]} colour={ink.light} width={1.6} />
        <Arrow x1={o[0]} y1={o[1]} x2={x2[0]} y2={x2[1]} colour={ink.light} width={1.6} />
        <Arrow x1={o[0]} y1={o[1]} x2={vt[0]} y2={vt[1]} colour={ink.blue} width={2.4} />
        <circle cx={b2[0]} cy={b2[1]} r={6} fill={ink.amber} stroke={ink.ground} strokeWidth={1.5} />
        <circle cx={b1[0]} cy={b1[1]} r={6} fill={ink.cyan} stroke={ink.ground} strokeWidth={1.5} />
        <Label x={vt[0] + 6} y={vt[1] - 6} fill={ink.blue}>v</Label>
        <Label x={x1[0] + 0.65 * fs} y={x1[1] - 0.2 * fs} fill={ink.light}>x₁</Label>
        <Label x={x2[0] - 0.4 * fs} y={x2[1] - 0.5 * fs} anchor="end" fill={ink.light}>x₂</Label>
      </>;
    }}</Canvas>
    <figcaption>The circle&rsquo;s best coefficient points straight along v, so it collects the whole length
      ‖v‖<sub>2</sub> = {round(length, 4)}. The diamond&rsquo;s best coefficient sits on the vertex of the largest
      coordinate of v and collects only |v<sub>1</sub>| = {round(l1.infinityNorm, 4)}. Dividing by n = 2
      gives {round(length / 2, 4)} and {round(l1.optimum, 4)}.</figcaption>
  </figure>;
}

/* ============================================================ §6 · losses and slopes */

function CurvePanel({ label, fn, domain, range, colour, dash, extra, xTitle, yTicks }) {
  return <Canvas label={label} maxWidth={460} height={(W, fs) => Math.min(W * 0.62, 18 * fs) + 4.2 * fs}>{({ width: W, height: H, fs }) => {
    const left = textWidth('0.5', fs) + 12;
    const right = W - 8;
    const top = 0.8 * fs;
    const bottom = H - 3.4 * fs;
    const sx = value => left + (right - left) * (value - domain[0]) / (domain[1] - domain[0]);
    const sy = value => bottom - (bottom - top) * (value - range[0]) / (range[1] - range[0]);
    const curve = (f, c, d) => <polyline fill="none" stroke={c} strokeWidth={2.2} strokeDasharray={d}
      points={Array.from({ length: 161 }, (_v, i) => domain[0] + (domain[1] - domain[0]) * i / 160)
        .map(m => `${sx(m).toFixed(2)},${sy(Math.min(range[1], f(m))).toFixed(2)}`).join(' ')} />;
    return <>
      <Axes box={{ left, right, top, bottom }} sx={sx} sy={sy} xTicks={niceTicks(domain[0], domain[1], 4)} yTicks={yTicks} fs={fs} width={W} />
      {[].concat(fn).map((f, k) => <g key={k}>{curve(f, [].concat(colour)[k], [].concat(dash)[k])}</g>)}
      {extra && extra({ sx, sy, fs, W })}
      <Label x={right} y={H - 0.4 * fs} anchor="end" fill={ink.muted}>{xTitle}</Label>
    </>;
  }}</Canvas>;
}

export function LossSlopesFigure() {
  const slopeAtZero = 0.25;
  return <figure className="rad-figure">
    <div className="rad-panels">
      <div>
        <p className="rad-panel-title">Margin losses, range [0, ∞)</p>
        <Key items={[{ name: 'logistic ln(1 + e⁻ᵐ)', colour: ink.blue }, { name: 'hinge max(0, 1 − m)', colour: ink.peach, dash: '7 4' }]} />
        <CurvePanel label="Logistic and hinge margin losses for margins from −3 to 4, drawn up to loss 4. Both fall towards 0 as the margin grows, and both climb with slope approaching −1 as the margin becomes very negative."
          fn={[logisticMarginLoss, hingeMarginLoss]} colour={[ink.blue, ink.peach]} dash={[undefined, '7 4']}
          domain={[-3, 4]} range={[0, 4]} yTicks={[0, 2, 4]} xTitle="margin m" />
      </div>
      <div>
        <p className="rad-panel-title">Sigmoid probability map, range [0, 1]</p>
        <Key items={[{ name: 'sigmoid 1/(1 + e⁻ˢ)', colour: ink.violet }, { name: 'slope 1/4 at s = 0', colour: ink.amber, dash: '4 3' }]} />
        <CurvePanel label="The sigmoid probability map on scores from −4 to 4, rising from 0 to 1. A short tangent at s = 0 has slope 1/4, its steepest."
          fn={sigmoid} colour={ink.violet} domain={[-4, 4]} range={[0, 1]} yTicks={[0, 0.5, 1]} xTitle="score s"
          extra={({ sx, sy }) => <line x1={sx(-1.6)} y1={sy(0.5 - 1.6 * slopeAtZero)} x2={sx(1.6)} y2={sy(0.5 + 1.6 * slopeAtZero)}
            stroke={ink.amber} strokeWidth={1.8} strokeDasharray="4 3" />} />
      </div>
    </div>
    <figcaption>The margin-loss panel: two losses, unbounded as the margin becomes very negative, each with slope
      magnitude approaching 1. The sigmoid panel: a probability map, bounded in [0, 1], steepest at s = 0 where its slope
      is 1/4. They are
      different functions on different ranges.</figcaption>
  </figure>;
}

/* ============================================================ §7 · Monte Carlo */

export function MonteCarloFigure() {
  const table = recordedMonteCarlo.table;
  const describe = `Four runs with seed ${table[0].seed} at ${table.map(r => r.draws).join(', ')} sign draws. Estimates ${table.map(r => round(r.estimate, 4)).join(', ')}; upper endpoints ${table.map(r => round(r.endpoint, 4)).join(', ')}. The exact value is ${recordedMonteCarlo.exact}. Each row's statement covers everything at or below its endpoint.`;
  return <figure className="rad-figure">
    <Key items={[{ name: 'estimate', colour: ink.blue, mark: 'dot' }, { name: 'one-sided correction', colour: ink.blue }, { name: 'covered region (runs left)', colour: ink.neutral, dash: '4 4' }, { name: 'exact 0.5', colour: ink.amber }]} />
    <Canvas label={describe} maxWidth={720} height={(W, fs) => table.length * 2.4 * fs + 3.6 * fs}>{({ width: W, fs }) => {
      const left = textWidth('T = 1024', fs) + 10;
      const right = W - 10;
      const domain = [0.3, 0.8];
      const sx = value => left + (right - left) * (value - domain[0]) / (domain[1] - domain[0]);
      const bottom = table.length * 2.4 * fs + 0.6 * fs;
      return <>
        <line x1={sx(recordedMonteCarlo.exact)} x2={sx(recordedMonteCarlo.exact)} y1={0} y2={bottom} stroke={ink.amber} strokeWidth={1.8} />
        {table.map((row, k) => {
          const y = k * 2.4 * fs + 1.4 * fs;
          return <g key={row.draws}>
            <Label x={0} y={y + 0.35 * fs} fill={ink.light}>T = {row.draws}</Label>
            <line x1={left} x2={sx(row.estimate)} y1={y} y2={y} stroke={ink.neutral} strokeWidth={1.4} strokeDasharray="4 4" />
            <line x1={sx(row.estimate)} x2={sx(row.endpoint)} y1={y} y2={y} stroke={ink.blue} strokeWidth={4} strokeLinecap="round" />
            <circle cx={sx(row.estimate)} cy={y} r={5.5} fill={ink.blue} stroke={ink.ground} strokeWidth={1.5} />
          </g>;
        })}
        <Axes box={{ left, right, top: 0, bottom }} sx={sx} sy={() => 0} xTicks={[0.3, 0.4, 0.5, 0.6, 0.7, 0.8]} fs={fs} width={W} />
      </>;
    }}</Canvas>
    <figcaption>Each row is a separate statement for its own predeclared number of draws T: the true value lies at or
      below the right end of the solid bar with probability at least .95. The estimates (dots) wander around 0.5 rather
      than marching towards it; only the bar lengths shrink.</figcaption>
  </figure>;
}

/* ============================================================ §8 · data roles */

const ROLE_INK = { representation: ink.cyan, fit: ink.blue, validation: ink.violet, assessment: ink.peach };

export function DataRolesFigure() {
  const total = roles.reduce((sum, role) => sum + role.count, 0);
  const describe = `${total} rows in file order, divided into four disjoint roles: ${roles.map(r => `rows ${r.from + 1}–${r.to}, ${r.label.toLowerCase()}, ${r.count} rows`).join('; ')}. The feature means and scales are fitted on the first 80 rows and then frozen for every later row.`;
  return <figure className="rad-figure">
    <Key items={roles.map(role => ({ name: `${role.label} (rows ${role.from + 1}–${role.to})`, colour: ROLE_INK[role.key], mark: 'block' }))} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => 7.4 * fs}>{({ width: W, fs }) => {
      const x = row => 2 + (W - 4) * row / total;
      const yStrip = 2.8 * fs;
      const h = 1.8 * fs;
      const rep = roles[0];
      return <>
        <Arrow x1={x(rep.to / 2)} y1={yStrip - 0.3 * fs} x2={x(total) - 6} y2={yStrip - 0.3 * fs} colour={ink.cyan} width={1.6} />
        <Label x={x(rep.to) + 4} y={yStrip - 1.2 * fs} fill={ink.cyan}>means and scales frozen</Label>
        {roles.map(role => <g key={role.key}>
          <rect x={x(role.from)} y={yStrip} width={x(role.to) - x(role.from) - 2} height={h} fill={ROLE_INK[role.key]} />
          <Label x={(x(role.from) + x(role.to)) / 2} y={yStrip + h + 1.3 * fs} anchor="middle" fill={ROLE_INK[role.key]}>{role.count}</Label>
        </g>)}
      </>;
    }}</Canvas>
    <figcaption>The 480 rows in file order, each assigned one role before anything is fitted. The first 80 fix the
      feature transform; the next 240 fit coefficients; 80 choose the budget; the last 80 are scored once at the
      end.</figcaption>
  </figure>;
}

/* ============================================================ §8 · bound components */

export const TERM_INK = { ramp: ink.blue, complexity: ink.violet, confidence: ink.rose };

export function BoundComponentsFigure() {
  const rhoIndex = experimentSettings.rhoValues.indexOf(1);
  const rows = fittedModels.map(model => ({
    radius: model.radius,
    parts: [
      ['ramp', model.bounds[rhoIndex].empiricalRamp],
      ['complexity', model.bounds[rhoIndex].complexityAddend],
      ['confidence', experimentSettings.confidenceAddend],
    ],
    total: model.bounds[rhoIndex].rawUpper,
  }));
  const describe = `At ρ = 1, five stacked bars, one per budget B: ${rows.map(r => `B = ${r.radius}: training ramp ${round(r.parts[0][1], 3)} + complexity ${round(r.parts[1][1], 3)} + confidence ${round(r.parts[2][1], 3)} = ${round(r.total, 3)}`).join('; ')}. Every total is longer than the trivial ceiling 1.`;
  return <figure className="rad-figure">
    <Key items={[
      { name: 'training ramp', colour: TERM_INK.ramp, mark: 'block' },
      { name: 'complexity 2B·energy/ρ', colour: TERM_INK.complexity, mark: 'block' },
      { name: 'confidence', colour: TERM_INK.confidence, mark: 'block' },
      { name: 'trivial ceiling 1', colour: ink.light, dash: '5 4' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => rows.length * 2.4 * fs + 3.6 * fs}>{({ width: W, fs }) => {
      const left = textWidth('B = 0.25', fs) + 10;
      const valueW = textWidth('1.294', fs) + 8;
      const right = W - valueW;
      const max = 1.4;
      const sx = value => left + (right - left) * value / max;
      const bottom = rows.length * 2.4 * fs + 0.6 * fs;
      return <>
        {rows.map((row, k) => {
          const y = k * 2.4 * fs + 0.8 * fs;
          let cursor = 0;
          return <g key={row.radius}>
            <Label x={0} y={y + 0.95 * fs} fill={ink.light}>B = {row.radius}</Label>
            {row.parts.map(([key, value]) => {
              const x0 = sx(cursor);
              cursor += value;
              return <rect key={key} x={x0} y={y + 0.2 * fs} width={Math.max(0, sx(cursor) - x0 - 1)} height={1.1 * fs} fill={TERM_INK[key]} />;
            })}
            <Label x={sx(row.total) + 5} y={y + 1.05 * fs} fill={ink.light}>{round(row.total, 3)}</Label>
          </g>;
        })}
        <line x1={sx(1)} x2={sx(1)} y1={0} y2={bottom} stroke={ink.light} strokeWidth={1.6} strokeDasharray="5 4" />
        <Axes box={{ left, right, top: 0, bottom }} sx={sx} sy={() => 0} xTicks={[0, 0.5, 1]} fs={fs} width={W} />
      </>;
    }}</Canvas>
    <figcaption>At ρ = 1 every total passes the dashed ceiling 1, so none of the five rules anything out. Larger
      budgets shrink the blue training term and grow the violet complexity term; the rose confidence term is the same
      for all five.</figcaption>
  </figure>;
}

/* ============================================================ §9 · chaining */

const CHAIN_TARGET = 0.68;
const CHAIN_ROWS = [['coarse grid, step .5', 0.5], ['finer, step .25', 0.75], ['finer again, step .125', 0.625]];

export function ChainingCorrectionsFigure() {
  const describe = `Three approximations to the target value ${CHAIN_TARGET} on a 0-to-1 scale: ${CHAIN_ROWS.map(([name, value]) => `${name}: ${value}`).join('; ')}. Each correction is the gap between successive approximations.`;
  return <figure className="rad-figure">
    <Key items={[{ name: `target t = ${CHAIN_TARGET}`, colour: ink.light, dash: '4 3' }, { name: 'approximation and its gap to t', colour: ink.amber }]} />
    <Canvas label={describe} maxWidth={640} height={(W, fs) => CHAIN_ROWS.length * 3.2 * fs + 3.4 * fs}>{({ width: W, fs }) => {
      const left = 10;
      const right = W - 10;
      const sx = value => left + (right - left) * value;
      const bottom = CHAIN_ROWS.length * 3.2 * fs + 0.4 * fs;
      return <>
        {CHAIN_ROWS.map(([name, value], k) => {
          const y = k * 3.2 * fs + 2.4 * fs;
          return <g key={name}>
            <Label x={left} y={y - 0.8 * fs} fill={ink.light}>{name}: {value}</Label>
            <line x1={sx(0)} x2={sx(1)} y1={y + 0.4 * fs} y2={y + 0.4 * fs} stroke={ink.grid} strokeWidth={1.2} />
            <line x1={sx(CHAIN_TARGET)} x2={sx(CHAIN_TARGET)} y1={y - 0.35 * fs} y2={y + 1.15 * fs} stroke={ink.light} strokeWidth={1.4} strokeDasharray="4 3" />
            <line x1={sx(value)} x2={sx(CHAIN_TARGET)} y1={y + 0.4 * fs} y2={y + 0.4 * fs} stroke={ink.amber} strokeWidth={3} />
            <circle cx={sx(value)} cy={y + 0.4 * fs} r={5.5} fill={ink.amber} />
          </g>;
        })}
        <Axes box={{ left, right, top: 0, bottom }} sx={sx} sy={() => 0} xTicks={[0, 0.25, 0.5, 0.75, 1]} fs={fs} width={W} />
      </>;
    }}</Canvas>
    <figcaption>Constant prediction vectors f<sub>t</sub> = (t, t) with t in [0, 1]. Grids spaced .5, .25 and .125
      cover this class within empirical RMS radii .25, .125 and .0625. The target .68 is .5 + (.75 − .5) + (.625 − .75) +
      (.68 − .625): each correction may point either way, but its allowed size halves with each finer grid. This is a
      decomposition for intuition, not a computed generalization bound.</figcaption>
  </figure>;
}

export { Table, fixed, asFraction };

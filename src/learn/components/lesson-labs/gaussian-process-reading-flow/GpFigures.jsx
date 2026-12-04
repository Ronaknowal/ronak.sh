import { gaussianProcessData as data } from '../../../data/gaussian-process-data.js';
import { normal95, spatialKernel } from '../../../data/gaussian-process-model.js';
import {
  evidenceTerms, expectedImprovement, familyRows, grid, kernelFamilies, normalPdf, priorPosteriorDraws, sigmoid,
} from '../../../data/gaussian-process-flow.js';
import {
  Axes, Canvas, Diamond, Key, Label, Sub, Table, axesAbove, bandPath, clampX, ink, niceTicks, plotFrame, points, round, scales, textWidth,
} from './GpShared.jsx';

/* ============================================================ §1 · a vector becomes a curve */

const drawInk = [ink.sample, ink.rose, ink.peach];

export function VectorDrawsFigure() {
  const sample = data.tiny.prior_samples['1.0'];
  const draws = sample.y.map(values => [16, 32, 48].map(index => values[index]));
  const describe = `Three joint draws of the function values at x = 0, 1 and 2 under an RBF prior with length 1: ${draws.map((values, i) => `draw ${i + 1} is [${values.map(v => round(v, 2)).join(', ')}]`).join('; ')}. Below, each draw's three values are plotted at their positions and joined.`;
  const yTicks = [-1, 0, 1];
  return <figure className="gpf-figure" data-gp-figure="vector">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => {
      const rowH = 1.9 * fs;
      return 1.4 * fs + 3 * rowH + 10 + plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(230, W * 0.42)) }).height;
    }}>{({ width: W, fs }) => {
      const rowH = 1.9 * fs;
      const gutter = textWidth('draw 3', fs) + 10;
      const cell = Math.min((W - gutter - 4) / 3, 6 * fs);
      const headY = 1.1 * fs;
      const rowsTop = 1.4 * fs;
      const top = rowsTop + 3 * rowH + 10;
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(230, W * 0.42)), top, right: textWidth('3', fs) + 14 });
      const { x, y } = scales({ ...box, domain: [-0.25, 2.25], range: [-1.5, 1.2] });
      return <>
        {[0, 1, 2].map(slot => <Label key={slot} x={gutter + (slot + 0.5) * cell} y={headY} anchor="middle" fill={ink.text}>x = {slot}</Label>)}
        {draws.map((values, row) => <g key={row}>
          <Label x={2} y={rowsTop + row * rowH + 0.62 * rowH} fill={drawInk[row]}>draw {row + 1}</Label>
          {values.map((value, slot) => <g key={slot}>
            <rect x={gutter + slot * cell + 1} y={rowsTop + row * rowH + 3} width={cell - 2} height={rowH - 6} fill="#121417" stroke={drawInk[row]} strokeWidth="1.4" />
            <Label x={gutter + (slot + 0.5) * cell} y={rowsTop + row * rowH + 0.62 * rowH} anchor="middle" fill={ink.text}>{round(value, 2)}</Label>
          </g>)}
        </g>)}
        <Axes box={box} sx={x} sy={y} xTicks={[0, 1, 2]} yTicks={yTicks} fs={fs} width={W} xTitle="position x" yTitle="function value" />
        {draws.map((values, row) => <g key={row}>
          <polyline fill="none" stroke={drawInk[row]} strokeWidth="2.2" strokeDasharray={['', '7 4', '2 4'][row] || undefined} points={points(values.map((v, i) => [i, v]), x, y)} />
          {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill={drawInk[row]} stroke="#050505" strokeWidth="1" />)}
        </g>)}
        {spread(draws.map((values, row) => ({ row, y: y(values[2]) })), 1.45 * fs).map(item => <Label key={item.row} x={x(2) + 10} y={item.y + 0.35 * fs} fill={drawInk[item.row]}>{item.row + 1}</Label>)}
      </>;
    }}</Canvas>
    <figcaption>Each row is one random vector of three function values; the plot puts its first, second and third values at positions x = 0, 1 and 2. Solid, dashed and dotted lines are draws 1, 2 and 3. The values come from one joint draw per row, so neighbouring values tend to be similar. The joining lines are a drawing convention; the vector has only three numbers.</figcaption>
  </figure>;
}

/** Push labels apart vertically so none is closer than `gap` to the next. */
function spread(items, gap) {
  const sorted = [...items].sort((a, b) => a.y - b.y);
  for (let i = 1; i < sorted.length; i++) if (sorted[i].y - sorted[i - 1].y < gap) sorted[i].y = sorted[i - 1].y + gap;
  return sorted;
}

/* ============================================================ §3 · prior draws, then posterior draws */

export function PriorPosteriorFigure() {
  const d = priorPosteriorDraws({ count: 5, length: 1, seed: 23 });
  const yTicks = [-2, 0, 2];
  const panel = (which) => {
    const isPrior = which === 'prior';
    const draws = isPrior ? d.prior : d.posterior;
    const describe = isPrior
      ? 'Five functions drawn from the RBF prior with length 1 and unit variance, inside the prior 95% band from −1.96 to 1.96, over positions −1 to 4.'
      : 'The same five base draws after conditioning on readings (0, 1) and (2, −1) with noise variance 0.25: the posterior mean, the latent 95% band and the wider dashed new-observation limits. Guides mark x = 1, where the mean is 0 and the latent variance 0.468895, and x = 4, where the latent variance is 0.985182.';
    return <Canvas label={describe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(240, W * 0.4)), top: isPrior ? 0 : 1.6 * fs }).height}>{({ width: W, fs }) => {
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(240, W * 0.4)), top: isPrior ? 0 : 1.6 * fs });
      const { x, y } = scales({ ...box, domain: [-1.2, 4.2], range: [-3, 3] });
      const lower = isPrior ? grid.map(() => -normal95) : d.mean.map((m, i) => m - normal95 * d.latentSD[i]);
      const upper = isPrior ? grid.map(() => normal95) : d.mean.map((m, i) => m + normal95 * d.latentSD[i]);
      return <>
        <path d={bandPath(grid, lower, upper, x, y)} fill={isPrior ? ink.sample : ink.band} fillOpacity="0.18" />
        {!isPrior && ['lower', 'upper'].map(side => <polyline key={side} fill="none" stroke={ink.limits} strokeWidth="1.6" strokeDasharray="6 4"
          points={points(grid.map((v, i) => [v, d.mean[i] + (side === 'upper' ? 1 : -1) * normal95 * d.observationSD[i]]), x, y)} />)}
        {draws.map((values, i) => <polyline key={i} fill="none" stroke={ink.sampleFaint} strokeWidth="1.3" points={points(grid.map((v, j) => [v, values[j]]), x, y)} />)}
        {!isPrior && <polyline fill="none" stroke={ink.mean} strokeWidth="2.6" points={points(grid.map((v, i) => [v, d.mean[i]]), x, y)} />}
        {!isPrior && [1, 4].map(v => <g key={v}>
          <line className="gpf-leader" strokeDasharray="3 3" x1={x(v)} x2={x(v)} y1={box.top} y2={box.bottom} />
          <Label x={clampX(x(v), textWidth(`x = ${v}`, fs), W)} y={box.top - 2.25 * fs} anchor="middle" fill={ink.target}>x = {v}</Label>
        </g>)}
        {!isPrior && <><Diamond cx={x(1)} cy={y(d.mean[32])} r={6} /><Diamond cx={x(4)} cy={y(d.mean[80])} r={6} /></>}
        {!isPrior && [[0, 1], [2, -1]].map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="5.5" fill={ink.observed} stroke="#050505" strokeWidth="1.4" />)}
        <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="position x" yTitle="function value" />
      </>;
    }}</Canvas>;
  };
  return <figure className="gpf-figure" data-gp-figure="prior-posterior">
    <Key items={[
      { name: 'five sampled functions', colour: ink.sampleFaint },
      { name: '95% band', colour: ink.band, mark: 'block', opacity: 0.3 },
      { name: 'posterior mean', colour: ink.mean },
      { name: 'new-observation 95% limits', colour: ink.limits, dash: '6 4' },
      { name: 'readings', colour: ink.observed, line: false, mark: 'dot' },
      { name: 'targets x = 1 and x = 4', colour: ink.target, line: false, mark: 'diamond' },
    ]} />
    <p className="gpf-panel-title">Before any reading: the prior</p>
    {panel('prior')}
    <p className="gpf-panel-title">After the readings (0, 1) and (2, −1): the posterior</p>
    {panel('posterior')}
    <figcaption>Both panels use the same five vectors of standard normals, the RBF kernel with ℓ = 1 and the same vertical scale. Before conditioning every position has variance 1. Afterwards the draws pass close to the two readings (not through them, because each reading carries noise variance 0.25). At x = 1 the mean is 0 and the latent variance 0.468895; at x = 4 the band has almost returned to its prior width, with latent variance 0.985182.</figcaption>
  </figure>;
}

/* ============================================================ §3 · the partitioned covariance */

const blockInk = { C: ink.mean, cross: ink.limits, star: ink.sample };

export function BlockCovarianceFigure() {
  const describe = 'The joint covariance of two readings y and four targets f* is a 6 by 6 matrix in four blocks: C = K_XX + R, 2 by 2, at top left; K_X*, 2 by 4, at top right; K_*X, 4 by 2, at bottom left; K_**, 4 by 4, at bottom right. Below it, three traced operations at target x* = 1: alpha = C inverse times r = [0.897131, −0.897131]; the K_*X row [0.606531, 0.606531] times alpha gives mean 0; and K_** at (1, 1), equal to 1, minus VᵀV = 0.531105 gives latent variance 0.468895.';
  return <figure className="gpf-figure" data-gp-figure="blocks">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const cell = Math.min((W - 2.6 * fs) / 6, 3.4 * fs);
      return 2.9 * fs + 6 * cell + 1.4 * fs + 3 * 6.2 * fs + 8;
    }}>{({ width: W, fs }) => {
      const gutter = 2.6 * fs;
      const cell = Math.min((W - gutter) / 6, 3.4 * fs);
      const mx = gutter;
      const my = 2.9 * fs;
      const cx = i => mx + i * cell;
      const cy = i => my + i * cell;
      const block = (r0, c0, rows, cols, colour, name, shape, at = [c0 + cols / 2, r0 + rows / 2]) => <g>
        <rect x={cx(c0)} y={cy(r0)} width={cols * cell} height={rows * cell} fill={colour} fillOpacity="0.22" stroke={colour} strokeWidth="2" />
        <Label x={cx(at[0])} y={cy(at[1]) - 0.15 * fs} anchor="middle" fill={ink.text}>{name}</Label>
        <Label x={cx(at[0])} y={cy(at[1]) + 1.65 * fs} anchor="middle" fill={ink.neutral}>{shape}</Label>
      </g>;
      const lanesTop = my + 6 * cell + 1.4 * fs;
      const laneH = 6.2 * fs;
      const box = (x0, y0, w, text, colour) => <g>
        <rect x={x0} y={y0} width={w} height={1.7 * fs} fill="#121417" stroke={colour} strokeWidth="1.4" />
        <Label x={x0 + w / 2} y={y0 + 1.2 * fs} anchor="middle" fill={ink.text}>{text}</Label>
      </g>;
      const sym = (x0, y0, text) => <Label x={x0} y={y0 + 1.2 * fs} anchor="middle" fill={ink.neutral}>{text}</Label>;
      const vw = Math.max(textWidth('−0.897', fs) + 8, 3.2 * fs);
      const nw = Math.max(textWidth('0.135', fs) + 8, 2.9 * fs);
      const lane = (index, title, body) => <g key={index}>
        <Label x={2} y={lanesTop + index * laneH + 1.0 * fs} fill={ink.text}>{title}</Label>
        {body(lanesTop + index * laneH + 1.9 * fs)}
      </g>;
      return <>
        <Label x={cx(1)} y={1.1 * fs} anchor="middle" fill={ink.neutral}>readings</Label>
        <Label x={cx(4)} y={1.1 * fs} anchor="middle" fill={ink.neutral}>targets</Label>
        {[0, 2].map((v, i) => <Label key={`c${i}`} x={cx(i + 0.5)} y={2.5 * fs} anchor="middle" fill={ink.neutral}>{v}</Label>)}
        {[0, 1, 2, 4].map((v, i) => <Label key={`t${i}`} x={cx(i + 2.5)} y={2.5 * fs} anchor="middle" fill={ink.target}>{v}</Label>)}
        {[0, 2].map((v, i) => <Label key={`r${i}`} x={gutter - 8} y={cy(i + 0.5) + 0.35 * fs} anchor="end" fill={ink.neutral}>{v}</Label>)}
        {[0, 1, 2, 4].map((v, i) => <Label key={`s${i}`} x={gutter - 8} y={cy(i + 2.5) + 0.35 * fs} anchor="end" fill={ink.target}>{v}</Label>)}
        {block(0, 0, 2, 2, blockInk.C, 'C', '2 × 2')}
        {block(0, 2, 2, 4, blockInk.cross, <>K<Sub fs={fs}>X*</Sub></>, '2 × 4')}
        {block(2, 0, 4, 2, blockInk.cross, <>K<Sub fs={fs}>*X</Sub></>, '4 × 2', [1, 5])}
        {block(2, 2, 4, 4, blockInk.star, <>K<Sub fs={fs}>**</Sub></>, '4 × 4', [4.5, 5])}
        <rect x={cx(0)} y={cy(3)} width={2 * cell} height={cell} fill="none" stroke={ink.target} strokeWidth="2" strokeDasharray="4 3" />
        <rect x={cx(3)} y={cy(3)} width={cell} height={cell} fill="none" stroke={ink.target} strokeWidth="2" strokeDasharray="4 3" />
        {lane(0, <>α = C⁻¹r, with C = K<Sub fs={fs}>XX</Sub> + 0.25I</>, y0 => {
          let at = 2;
          const parts = [];
          parts.push(<g key="c">{box(at, y0, nw, '1.25', blockInk.C)}{box(at + nw, y0, nw, '0.135', blockInk.C)}{box(at, y0 + 1.7 * fs, nw, '0.135', blockInk.C)}{box(at + nw, y0 + 1.7 * fs, nw, '1.25', blockInk.C)}</g>);
          at += 2 * nw + 0.4 * fs;
          parts.push(<g key="i">{sym(at + 0.5 * fs, y0 - 0.15 * fs, '⁻¹')}</g>);
          at += 1.2 * fs;
          parts.push(<g key="r">{box(at, y0, vw, '1', ink.observed)}{box(at, y0 + 1.7 * fs, vw, '−1', ink.observed)}</g>);
          at += vw;
          parts.push(<g key="e">{sym(at + 0.7 * fs, y0 + 0.85 * fs, '=')}</g>);
          at += 1.4 * fs;
          parts.push(<g key="a">{box(at, y0, vw, '0.897', ink.mean)}{box(at, y0 + 1.7 * fs, vw, '−0.897', ink.mean)}</g>);
          return parts;
        })}
        {lane(1, <>mean at x* = 1: K<Sub fs={fs}>*X</Sub> row · α</>, y0 => {
          const yy = y0 + 0.85 * fs;
          let at = 2;
          const out = [<g key="k">{box(at, yy, nw, '0.607', blockInk.cross)}{box(at + nw, yy, nw, '0.607', blockInk.cross)}</g>];
          at += 2 * nw;
          out.push(<g key="d">{sym(at + 0.6 * fs, yy, '·')}</g>);
          at += 1.2 * fs;
          out.push(<g key="a">{box(at, y0, vw, '0.897', ink.mean)}{box(at, y0 + 1.7 * fs, vw, '−0.897', ink.mean)}</g>);
          at += vw;
          out.push(<g key="e">{sym(at + 0.7 * fs, yy, '=')}</g>);
          at += 1.4 * fs;
          out.push(<g key="m">{box(at, yy, vw, '0', ink.mean)}</g>);
          return out;
        })}
        {lane(2, <>variance at x* = 1: K<Sub fs={fs}>**</Sub> − VᵀV</>, y0 => {
          const yy = y0 + 0.85 * fs;
          let at = 2;
          const out = [<g key="k">{box(at, yy, vw, '1', blockInk.star)}</g>];
          at += vw;
          out.push(<g key="m">{sym(at + 0.6 * fs, yy, '−')}</g>);
          at += 1.2 * fs;
          out.push(<g key="v">{box(at, yy, vw, '0.531', ink.neutral)}</g>);
          at += vw;
          out.push(<g key="e">{sym(at + 0.7 * fs, yy, '=')}</g>);
          at += 1.4 * fs;
          out.push(<g key="s">{box(at, yy, vw, '0.469', blockInk.star)}</g>);
          return out;
        })}
      </>;
    }}</Canvas>
    <figcaption>Rows and columns are ordered as readings at x = 0 and 2, then targets at x* = 0, 1, 2 and 4. The dashed amber outlines pick out the row of K<sub>*X</sub> and the diagonal entry of K<sub>**</sub> that belong to target x* = 1. Printed values are rounded to three decimals; the walkthrough below gives them to six.</figcaption>
  </figure>;
}

/* ============================================================ §4 · length scale: draws and covariance */

function CovarianceHeatmap({ length }) {
  const positions = [-1, 0, 1, 2, 3, 4];
  const kernel = spatialKernel('rbf', length);
  const describe = `Heat map of the RBF covariance k(x, z) with length ${length} for positions −1 to 4. Shade runs from 0 (dark) to 1 (full). The row for x = 0 is printed: ${positions.map(z => round(kernel(0, z), 2)).join(', ')}.`;
  return <Canvas label={describe} maxWidth={420} height={(W, fs) => {
    const cell = Math.min((W - 2.4 * fs) / 6, 3.2 * fs);
    return 1.6 * fs + 6 * cell + 4;
  }}>{({ width: W, fs }) => {
    const gutter = 2.4 * fs;
    const cell = Math.min((W - gutter) / 6, 3.2 * fs);
    const top = 1.6 * fs;
    return <>
      {positions.map((z, j) => <Label key={`h${z}`} x={gutter + (j + 0.5) * cell} y={1.15 * fs} anchor="middle" fill={ink.neutral}>{round(z)}</Label>)}
      {positions.map((x, i) => <g key={x}>
        <Label x={gutter - 8} y={top + (i + 0.5) * cell + 0.35 * fs} anchor="end" fill={x === 0 ? ink.target : ink.neutral}>{round(x)}</Label>
        {positions.map((z, j) => {
          const value = kernel(x, z);
          return <rect key={z} x={gutter + j * cell} y={top + i * cell} width={cell - 1} height={cell - 1} fill={ink.limits} fillOpacity={0.06 + 0.8 * value} />;
        })}
      </g>)}
      <rect x={gutter} y={top + cell} width={6 * cell - 1} height={cell - 1} fill="none" stroke={ink.target} strokeWidth="1.6" />
      {positions.map((z, j) => <Label key={`v${z}`} x={gutter + (j + 0.5) * cell} y={top + 1.5 * cell + 0.35 * fs} anchor="middle" fill={ink.text}>{round(kernel(0, z), 2) === '0' ? '0.00' : kernel(0, z).toFixed(2)}</Label>)}
    </>;
  }}</Canvas>;
}

function DrawsPanel({ length, yDomain }) {
  const sample = data.tiny.prior_samples[length.toFixed(1)];
  const yTicks = [-2, 0, 2];
  const describe = `Three prior function draws with RBF length ${length}, from the same three base normal vectors used for every length, over positions −1 to 4.`;
  return <Canvas label={describe} maxWidth={520} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(130, Math.min(200, W * 0.45)) }).height}>{({ width: W, fs }) => {
    const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(130, Math.min(200, W * 0.45)) });
    const { x, y } = scales({ ...box, domain: [-1, 4], range: yDomain });
    return <>
      {sample.y.map((values, i) => <polyline key={i} fill="none" stroke={ink.sample} strokeWidth="2" strokeDasharray={['', '7 4', '2 4'][i] || undefined} points={points(sample.x.map((v, j) => [v, values[j]]), x, y)} />)}
      <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="position x" yTitle="f(x)" />
    </>;
  }}</Canvas>;
}

export function LengthScaleFigure() {
  const all = Object.values(data.tiny.prior_samples).flatMap(sample => sample.y.flat());
  const yDomain = [Math.min(-2.5, Math.min(...all) - 0.1), Math.max(2.5, Math.max(...all) + 0.1)];
  return <figure className="gpf-figure" data-gp-figure="length-scale">
    {[0.3, 1, 3].map(length => <div key={length}>
      <p className="gpf-panel-title">RBF length ℓ = {length}</p>
      <div className="gpf-pair"><DrawsPanel length={length} yDomain={yDomain} /><CovarianceHeatmap length={length} /></div>
    </div>)}
    <figcaption>For each length: three prior draws (solid, dashed and dotted reuse the same three vectors of standard normals at every length) beside the covariance k(x, z) for positions −1 to 4, shaded from 0 to 1. The outlined row prints the covariance of every position with f(0), rounded to two decimals, so 0.00 means less than 0.005, not exact independence. Longer ℓ spreads strong covariance across more of the row, and the draws bend less.</figcaption>
  </figure>;
}

/* ============================================================ §4 · kernel families */

const familyInk = { rbf: ink.mean, matern32: ink.rose, matern52: ink.peach, periodic: ink.limits, linear: ink.observed, rq: ink.sample };
const familyDash = { rbf: '', matern32: '7 4', matern52: '2 4', periodic: '', linear: '9 3 2 3', rq: '4 4' };

export function KernelFamiliesFigure() {
  const rows = familyRows();
  const yTicks = [0, 0.5, 1];
  const covDescribe = `Covariance of f(x) with f(1) for six kernels over x from −1 to 4: ${rows.map(row => `${row.name}: ${round(row.withOne[0], 3)} at x = −1, ${round(row.withOne[80], 3)} at x = 4`).join('; ')}.`;
  const stripTicks = [-2, 0, 2];
  return <figure className="gpf-figure" data-gp-figure="kernel-families">
    <Key items={kernelFamilies.map(family => ({ name: family.name, colour: familyInk[family.id], dash: familyDash[family.id] }))} />
    <p className="gpf-panel-title">Covariance with the value at x = 1</p>
    <Canvas label={covDescribe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(240, W * 0.4)) }).height}>{({ width: W, fs }) => {
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(150, Math.min(240, W * 0.4)) });
      const { x, y } = scales({ ...box, domain: [-1, 4], range: [0, 1.3] });
      return <>
        {rows.map(row => <polyline key={row.id} fill="none" stroke={familyInk[row.id]} strokeWidth="2.2" strokeDasharray={familyDash[row.id] || undefined} points={points(grid.map((v, i) => [v, row.withOne[i]]), x, y)} />)}
        <Axes box={box} sx={x} sy={y} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="position x" yTitle="k(x, 1)" />
      </>;
    }}</Canvas>
    <p className="gpf-panel-title">One prior draw per kernel, from the same standard normals</p>
    <Canvas label={`One prior draw for each of the six kernels over positions −1 to 4, all built from the same vector of standard normals so that only the covariance differs.`} maxWidth={760}
      height={(W, fs) => rows.length * (1.5 * fs + Math.max(56, 3.6 * fs)) + 1.3 * fs + 18}>{({ width: W, fs }) => {
      const stripH = Math.max(56, 3.6 * fs);
      const left = textWidth('−2', fs) + 14;
      const right = W - 10;
      const x = v => left + (right - left) * (v + 1) / 5;
      let bottom = 0;
      const strips = rows.map((row, index) => {
        const top = index * (1.5 * fs + stripH) + 1.5 * fs;
        const y = v => top + stripH / 2 - (v / 2.2) * (stripH / 2);
        bottom = top + stripH;
        return <g key={row.id}>
          <Label x={left} y={top - 0.35 * fs} fill={familyInk[row.id]}>{row.name}</Label>
          <line className="gpf-guide" x1={left} x2={right} y1={y(0)} y2={y(0)} />
          <line className="gpf-axis" x1={left} x2={left} y1={y(2)} y2={y(-2)} />
          {stripTicks.map(t => <g key={t}><line className="gpf-axis" x1={left - 4} x2={left} y1={y(t)} y2={y(t)} />{t === 0 && <text className="gpf-tick" x={left - 8} y={y(t) + 0.35 * fs} textAnchor="end">0</text>}</g>)}
          <polyline fill="none" stroke={familyInk[row.id]} strokeWidth="2" points={grid.map((v, i) => `${x(v).toFixed(2)},${y(row.sample[i]).toFixed(2)}`).join(' ')} />
        </g>;
      });
      return <>
        {strips}
        <line className="gpf-axis" x1={left} x2={right} y1={bottom + 4} y2={bottom + 4} />
        {[-1, 0, 1, 2, 3, 4].map(v => <g key={v}><line className="gpf-axis" x1={x(v)} x2={x(v)} y1={bottom + 4} y2={bottom + 9} /><text className="gpf-tick" x={clampX(x(v), textWidth(round(v), fs), W)} y={bottom + 12 + fs} textAnchor="middle">{round(v)}</text></g>)}
      </>;
    }}</Canvas>
    <figcaption>Upper drawing: how strongly each kernel ties f(x) to f(1). The RBF and Matérn curves fall with distance (Matérn 3/2 has a sharp corner at x = 1); the periodic kernel rises back to 1 at x = 3, one period away; the rational quadratic keeps a long tail; the linear kernel is not a function of distance at all and keeps growing with x. Lower drawing: every strip uses the same vector of normals and the same scale from −2 to 2, so the differences in roughness, recurrence and the linear kernel's straight line come from the covariance alone.</figcaption>
  </figure>;
}

/* ============================================================ §4 · recurrence with decay */

export function LocallyPeriodicFigure() {
  const separations = Array.from({ length: 481 }, (_, i) => i / 48);
  const periodic = d => Math.exp(-2 * Math.sin(Math.PI * d) ** 2);
  const product = d => periodic(d) * Math.exp(-(d * d) / 18);
  const marks = [3, 6, 9];
  const yTicks = [0, 0.5, 1];
  const describe = 'Covariance against separation in years, 0 to 10. A periodic kernel with period one year returns to 1 at every whole year. Multiplying it by an RBF with decay length 3 years gives peaks of 0.6065 after 3 years, 0.1353 after 6 years and 0.0111 after 9 years.';
  return <figure className="gpf-figure" data-gp-figure="locally-periodic">
    <Key items={[{ name: 'periodic, period 1 year', colour: ink.neutral, dash: '5 4' }, { name: 'periodic × RBF, decay length 3 years', colour: ink.mean }]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(140, Math.min(220, W * 0.36)) }).height + 2.6 * fs}>{({ width: W, fs }) => {
      const { box, height } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(140, Math.min(220, W * 0.36)) });
      const { x, y } = scales({ ...box, domain: [0, 10], range: [0, 1.08] });
      const laneY = height + 1.9 * fs;
      return <>
        <polyline fill="none" stroke={ink.neutral} strokeWidth="1.6" strokeDasharray="5 4" points={points(separations.map(d => [d, periodic(d)]), x, y)} />
        <polyline fill="none" stroke={ink.mean} strokeWidth="2.4" points={points(separations.map(d => [d, product(d)]), x, y)} />
        {marks.map(d => <circle key={d} cx={x(d)} cy={y(product(d))} r="4.5" fill={ink.mean} stroke="#050505" />)}
        <Axes box={box} sx={x} sy={y} xTicks={W > 420 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [0, 3, 6, 9]} yTicks={yTicks} fs={fs} width={W} xTitle="separation in years" yTitle="covariance" />
        <Label x={2} y={laneY - 1.25 * fs} fill={ink.text}>same month, decaying model:</Label>
        {marks.map(d => <Label key={d} x={clampX(x(d), textWidth(round(product(d), 4), fs), W)} y={laneY} anchor="middle" fill={ink.mean}>{round(product(d), 4)}</Label>)}
      </>;
    }}</Canvas>
    <figcaption>Unit variance throughout. Periodicity says which phases resemble one another: separations of whole years. The RBF factor says how long that resemblance lasts: after 3, 6 and 9 years the same calendar month keeps covariance e<sup>−0.5</sup> ≈ 0.6065, e<sup>−2</sup> ≈ 0.1353 and e<sup>−4.5</sup> ≈ 0.0111. These are computed covariance curves, not sampled functions or measurements.</figcaption>
  </figure>;
}

/* ============================================================ §5 · evidence geometry */

function EvidencePanel({ length }) {
  const covariance = Math.exp(-2 / length ** 2);
  const together = 1.25 + covariance;
  const opposite = 1.25 - covariance;
  const ticks = [-1, 0, 1];
  const describe = `Joint Gaussian of the two readings at length ${length}: the one-standard-deviation ellipse has variance ${together.toFixed(6)} along the together direction (1, 1) and ${opposite.toFixed(6)} along the opposite direction (1, −1). The observed vector (1, −1) lies along the opposite direction.`;
  return <Canvas label={describe} maxWidth={360} height={(W, fs) => {
    const side = Math.min(W - textWidth('−1', fs) - 24, 300);
    return axesAbove(fs) + side + 2.6 * fs + 18;
  }}>{({ width: W, fs }) => {
    const left = textWidth('−1', fs) + 14;
    const side = Math.min(W - left - 10, 300);
    const box = { left, right: left + side, top: axesAbove(fs), bottom: axesAbove(fs) + side };
    const { x, y } = scales({ ...box, domain: [-2, 2], range: [-2, 2] });
    const unit = side / 4;
    const rx = unit * Math.sqrt(together);
    const ry = unit * Math.sqrt(opposite);
    return <>
      <line className="gpf-guide" x1={x(-2)} x2={x(2)} y1={y(0)} y2={y(0)} />
      <line className="gpf-guide" x1={x(0)} x2={x(0)} y1={y(-2)} y2={y(2)} />
      <line stroke={ink.muted} strokeWidth="1.2" strokeDasharray="2 4" x1={x(-2)} x2={x(2)} y1={y(-2)} y2={y(2)} />
      <line stroke={ink.muted} strokeWidth="1.2" strokeDasharray="8 3 2 3" x1={x(-2)} x2={x(2)} y1={y(2)} y2={y(-2)} />
      <ellipse cx={x(0)} cy={y(0)} rx={rx} ry={ry} transform={`rotate(-45 ${x(0)} ${y(0)})`} fill={ink.mean} fillOpacity="0.12" stroke={ink.mean} strokeWidth="2.2" />
      <line stroke={ink.observed} strokeWidth="1.8" x1={x(0)} y1={y(0)} x2={x(1)} y2={y(-1)} />
      <circle cx={x(1)} cy={y(-1)} r="5.5" fill={ink.observed} stroke="#050505" strokeWidth="1.4" />
      <Axes box={box} sx={x} sy={y} xTicks={ticks} yTicks={ticks} fs={fs} width={W} xTitle="reading y₁" yTitle="reading y₂" />
    </>;
  }}</Canvas>;
}


export function EvidenceDirectionsFigure() {
  return <figure className="gpf-figure" data-gp-figure="evidence-directions">
    <Key items={[
      { name: 'one-standard-deviation ellipse of the readings', colour: ink.mean },
      { name: 'together direction (1, 1)', colour: ink.muted, dash: '2 4' },
      { name: 'opposite direction (1, −1)', colour: ink.muted, dash: '8 3 2 3' },
      { name: 'observed y = (1, −1)', colour: ink.observed, line: false, mark: 'dot' },
    ]} />
    <div className="gpf-pair">{[0.3, 3].map(length => {
      const covariance = Math.exp(-2 / length ** 2);
      return <div key={length}>
        <p className="gpf-panel-title">Length ℓ = {length}</p>
        <EvidencePanel length={length} />
        <p className="gpf-hint">Variance along (1, 1)/√2: {(1.25 + covariance).toFixed(6)}. Along (1, −1)/√2: {(1.25 - covariance).toFixed(6)}.</p>
      </div>;
    })}</div>
    <figcaption>Same two readings y = (1, −1) at inputs 0 and 2, noise variance 0.25. Each ellipse is the one-standard-deviation contour of the joint distribution of the two readings, not a 95% region. The long length scale stretches the ellipse along the together direction and squeezes it along the opposite direction, which is exactly where the observed vector points.</figcaption>
  </figure>;
}

/* ============================================================ §5 · evidence against length */

export function EvidenceCurveFigure() {
  const lengths = Array.from({ length: 391 }, (_, i) => 0.1 + i * 0.01);
  const terms = lengths.map(length => ({ length, ...evidenceTerms(length) }));
  const yTicks = [-4, -3, -2, -1, 0];
  const candidates = [0.3, 1, 3].map(length => ({ length, ...evidenceTerms(length) }));
  const describe = `Log marginal likelihood of the two readings against RBF length from 0.1 to 4, with its data-fit term and complexity term. The total is flat at −2.861021 for short lengths and falls to −4.437078 at length 4. Marked candidates: ${candidates.map(c => `length ${c.length}: total ${c.total.toFixed(6)}, data fit ${c.fit.toFixed(6)}, complexity ${c.complexity.toFixed(6)}`).join('; ')}.`;
  return <figure className="gpf-figure" data-gp-figure="evidence-curve">
    <Key items={[
      { name: 'log p(y | ℓ), the total', colour: ink.mean },
      { name: 'data fit −½ rᵀC⁻¹r', colour: ink.rose, dash: '7 4' },
      { name: 'complexity −½ log|C|', colour: ink.peach, dash: '2 4' },
      { name: 'candidates ℓ = 0.3, 1, 3', colour: ink.target, line: false, mark: 'diamond' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(170, Math.min(260, W * 0.45)) }).height}>{({ width: W, fs }) => {
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(170, Math.min(260, W * 0.45)) });
      const { x, y } = scales({ ...box, domain: [0.1, 4], range: [-4.6, 0.4] });
      return <>
        <line className="gpf-guide" x1={box.left} x2={box.right} y1={y(0)} y2={y(0)} />
        <polyline fill="none" stroke={ink.rose} strokeWidth="2" strokeDasharray="7 4" points={points(terms.map(t => [t.length, t.fit]), x, y)} />
        <polyline fill="none" stroke={ink.peach} strokeWidth="2" strokeDasharray="2 4" points={points(terms.map(t => [t.length, t.complexity]), x, y)} />
        <polyline fill="none" stroke={ink.mean} strokeWidth="2.6" points={points(terms.map(t => [t.length, t.total]), x, y)} />
        {candidates.map(c => <g key={c.length}>
          <line className="gpf-leader" strokeDasharray="3 3" x1={x(c.length)} x2={x(c.length)} y1={y(c.total) + 7} y2={box.bottom} />
          <Diamond cx={x(c.length)} cy={y(c.total)} r={6} />
        </g>)}
        <Axes box={box} sx={x} sy={y} xTicks={[0.3, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="RBF length ℓ" yTitle="log density" />
      </>;
    }}</Canvas>
    <figcaption>The total is the data-fit term plus the complexity term minus log 2π ≈ 1.837877. Short lengths treat the two readings as nearly independent, so every term settles at its independent-readings value (total −2.861021). Longer lengths correlate the readings: the complexity term improves (the determinant |C| shrinks), but the data-fit term drops much faster because these readings disagree. At the marked candidates the totals are −2.861021, −2.952256 and −4.022773.</figcaption>
  </figure>;
}

/* ============================================================ §6 · the reported forecast */

const monthName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthLabel = index => { const row = data.observations[index]; const [year, month] = row.month.split('-'); return `${monthName[Number(month) - 1]} ${year}`; };

export function forecastSeries(forecast, cutoff) {
  return forecast.mean.map((mean, i) => {
    const row = data.observations[cutoff + i];
    const latent = (forecast.latent_sd || forecast.latentSD)[i];
    const obs = (forecast.observation_sd || forecast.observationSD)[i];
    const residual = row.co2 - mean;
    return { t: 1990 + row.x, month: row.month, actual: row.co2, mean, latent, obs, residual, inside: Math.abs(residual) <= normal95 * obs };
  });
}

/** One forecast drawing: observed months, forecast mean, latent band and
 * new-observation limits; misses are rose rings. */
export function ForecastPlot({ segments, observed, domain, range, boundaries = [], label }) {
  const yTicks = niceTicks(range[0], range[1], 4).filter(v => v >= range[0] && v <= range[1]);
  const years = [];
  for (let year = Math.ceil(domain[0]); year <= Math.floor(domain[1]); year++) years.push(year);
  return <Canvas label={label} maxWidth={900} height={(W, fs) => plotFrame(W, fs, { yTicks, formatY: v => round(v, 0), plotHeight: Math.max(170, Math.min(280, W * 0.42)), top: boundaries.length ? 1.6 * fs : 0 }).height}>{({ width: W, fs }) => {
    const { box } = plotFrame(W, fs, { yTicks, formatY: v => round(v, 0), plotHeight: Math.max(170, Math.min(280, W * 0.42)), top: boundaries.length ? 1.6 * fs : 0 });
    const { x, y } = scales({ ...box, domain, range });
    const shownYears = years.length > 1 && x(years[1]) - x(years[0]) < textWidth('2000', fs) + 12 ? years.filter(year => year % 2 === 0) : years;
    return <>
      {segments.map((segment, s) => <g key={s}>
        <path d={bandPath(segment.map(p => p.t), segment.map(p => p.mean - normal95 * p.latent), segment.map(p => p.mean + normal95 * p.latent), x, y)} fill={ink.band} fillOpacity="0.25" />
        {[-1, 1].map(side => <polyline key={side} fill="none" stroke={ink.limits} strokeWidth="1.5" strokeDasharray="6 4" points={points(segment.map(p => [p.t, p.mean + side * normal95 * p.obs]), x, y)} />)}
        <polyline fill="none" stroke={ink.mean} strokeWidth="2.2" points={points(segment.map(p => [p.t, p.mean]), x, y)} />
      </g>)}
      {boundaries.map((b, i) => <g key={i}>
        {b.line !== false && <line className="gpf-leader" strokeDasharray="4 4" x1={x(b.t)} x2={x(b.t)} y1={box.top} y2={box.bottom} />}
        {b.label && <Label x={b.anchor === 'end' ? Math.max(textWidth(b.label, fs) + 2, x(b.t) - 6) : b.anchor === 'start' ? Math.min(W - textWidth(b.label, fs) - 2, x(b.t) + 6) : clampX(x(b.t), textWidth(b.label, fs), W)} y={box.top - 2.25 * fs} anchor={b.anchor || 'middle'} fill={ink.neutral}>{b.label}</Label>}
      </g>)}
      {observed.map((p, i) => (p.inside === false
        ? <circle key={i} cx={x(p.t)} cy={y(p.actual)} r="4" fill="none" stroke={ink.rose} strokeWidth="1.8" />
        : <circle key={i} cx={x(p.t)} cy={y(p.actual)} r="2.6" fill={ink.observed} stroke="#050505" strokeWidth="0.8" />))}
      <Axes box={box} sx={x} sy={y} xTicks={shownYears} yTicks={yTicks} fs={fs} width={W} formatX={v => String(v)} formatY={v => round(v, 0)} xTitle="calendar year" yTitle="CO₂ (ppm)" />
    </>;
  }}</Canvas>;
}

/** Residuals actual − mean, with the ±1.96 × observation SD envelope. */
export function ResidualStrip({ segments, domain, label }) {
  const all = segments.flat();
  const extent = Math.max(...all.map(p => Math.max(Math.abs(p.residual), normal95 * p.obs))) * 1.08;
  const range = [-extent, extent];
  const yTicks = niceTicks(-extent, extent, 4).filter(v => Math.abs(v) <= extent);
  const years = [];
  for (let year = Math.ceil(domain[0]); year <= Math.floor(domain[1]); year++) years.push(year);
  return <Canvas label={label} maxWidth={900} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(110, Math.min(170, W * 0.26)) }).height}>{({ width: W, fs }) => {
    const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(110, Math.min(170, W * 0.26)) });
    const { x, y } = scales({ ...box, domain, range });
    const shownYears = years.length > 1 && x(years[1]) - x(years[0]) < textWidth('2000', fs) + 12 ? years.filter(year => year % 2 === 0) : years;
    return <>
      <line className="gpf-guide" x1={box.left} x2={box.right} y1={y(0)} y2={y(0)} />
      {segments.map((segment, s) => <g key={s}>
        {[-1, 1].map(side => <polyline key={side} fill="none" stroke={ink.limits} strokeWidth="1.5" strokeDasharray="6 4" points={points(segment.map(p => [p.t, side * normal95 * p.obs]), x, y)} />)}
        {segment.map((p, i) => (p.inside
          ? <circle key={i} cx={x(p.t)} cy={y(p.residual)} r="3" fill={ink.observed} stroke="#050505" strokeWidth="0.8" />
          : <circle key={i} cx={x(p.t)} cy={y(p.residual)} r="4" fill="none" stroke={ink.rose} strokeWidth="1.8" />))}
      </g>)}
      <Axes box={box} sx={x} sy={y} xTicks={shownYears} yTicks={yTicks} fs={fs} width={W} formatX={v => String(v)} xTitle="calendar year" yTitle="actual − mean (ppm)" />
    </>;
  }}</Canvas>;
}

export function ReportedForecastFigure() {
  const development = forecastSeries(data.real.development.trend_periodic, 72);
  const test = forecastSeries(data.real.final_test, 96);
  const history = data.observations.slice(0, 72).map(row => ({ t: 1990 + row.x, actual: row.co2 }));
  const observed = [...history, ...development, ...test];
  const values = observed.flatMap(p => [p.actual, ...(p.mean === undefined ? [] : [p.mean - normal95 * p.obs, p.mean + normal95 * p.obs])]);
  const range = [Math.floor(Math.min(...values)) - 0.5, Math.ceil(Math.max(...values)) + 0.5];
  const describe = `NOAA Mauna Loa monthly CO₂, 1990 to 1999. The trend + periodic + RBF model fitted on 1990–1995 forecasts 1996–1997 with all 24 months inside its 95% new-observation limits. Refitted on 1990–1997, it forecasts 1998–1999 with ${data.real.final_test.covered} of 24 months inside the limits; the missed months are drawn as rings.`;
  const monthText = text => { const [year, month] = text.split('-'); return `${monthName[Number(month) - 1]} ${year}`; };
  const tableRows = segment => segment.map(p => [monthText(p.month), round(p.actual, 2), round(p.mean, 2), round(p.residual, 2), p.inside ? 'yes' : 'no']);
  const headings = ['month', 'actual', 'mean', 'actual − mean', 'inside 95% limits'];
  const narrow = { columns: [0, 3, 4], headings: ['month', 'error', 'in 95%?'], note: 'Narrow view: error is actual − mean in ppm, and the last column says whether the month fell inside the 95% limits; the drawing above shows actual and mean' };
  return <figure className="gpf-figure" data-gp-figure="forecast">
    <Key items={[
      { name: 'observed monthly mean', colour: ink.observed, line: false, mark: 'dot' },
      { name: 'outside the 95% limits', colour: ink.rose, line: false, mark: 'ring' },
      { name: 'forecast mean', colour: ink.mean },
      { name: 'latent 95% band', colour: ink.band, mark: 'block', opacity: 0.35 },
      { name: 'new-observation 95% limits', colour: ink.limits, dash: '6 4' },
    ]} />
    <ForecastPlot segments={[development, test]} observed={observed} domain={[1990, 2000]} range={range} label={describe}
      boundaries={[{ t: 1996 }, { t: 1998, label: 'development', anchor: 'end' }, { t: 1998, label: 'test', anchor: 'start', line: false }]} />
    <p className="gpf-panel-title">Forecast errors, same months</p>
    <ResidualStrip segments={[development, test]} domain={[1990, 2000]} label={`Residuals actual minus forecast mean for 1996–1997 and 1998–1999, with the 95% new-observation envelope. Development residuals stay inside; test residuals are positive and ${24 - data.real.final_test.covered} of them leave the envelope.`} />
    <figcaption>NOAA GML observations, historical subset retrieved 12 September 2026. The development forecast (1996–97) comes from the model fitted on 1990–95; the test forecast (1998–99) from the same kernel family refitted on 1990–97. All bands are pointwise and conditional on the fitted model.</figcaption>
    <details>
      <summary>Monthly values for both forecast periods (ppm)</summary>
      <Table caption="Development forecast, January 1996 to December 1997" headings={headings} rows={tableRows(development)} narrow={narrow} />
      <Table caption="Test forecast, January 1998 to December 1999" headings={headings} rows={tableRows(test)} narrow={narrow} />
    </details>
  </figure>;
}

/* ============================================================ §8 · expected improvement */

export function ExpectedImprovementFigure() {
  const candidates = [{ id: 'A', mu: 0.8, s: 0.1, colour: ink.mean }, { id: 'B', mu: 1, s: 0.5, colour: ink.rose }];
  const b = 1;
  const fs_ = Array.from({ length: 601 }, (_, i) => -0.5 + i * 0.005);
  const yTicks = [0, 1, 2, 3, 4];
  const describe = `Predictive densities of the objective for candidate A, mean 0.8 and standard deviation 0.1, and candidate B, mean 1 and standard deviation 0.5, with the incumbent b = 1. The shaded parts left of b are outcomes that would improve on b. Expected improvement: A ${expectedImprovement(b, 0.8, 0.1).toFixed(6)}, B ${expectedImprovement(b, 1, 0.5).toFixed(6)}.`;
  return <figure className="gpf-figure" data-gp-figure="expected-improvement">
    <Key items={[
      { name: 'A: mean 0.8, s = 0.1', colour: ink.mean },
      { name: 'B: mean 1, s = 0.5', colour: ink.rose, dash: '7 4' },
      { name: 'outcomes below b (improvements)', colour: ink.neutral, mark: 'block', opacity: 0.3 },
      { name: 'incumbent b = 1', colour: ink.target },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(170, Math.min(260, W * 0.42)), top: 1.6 * fs }).height}>{({ width: W, fs }) => {
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(170, Math.min(260, W * 0.42)), top: 1.6 * fs });
      const { x, y } = scales({ ...box, domain: [-0.5, 2.5], range: [0, 4.3] });
      const density = (c, v) => normalPdf((v - c.mu) / c.s) / c.s;
      return <>
        {candidates.map(c => {
          const left = fs_.filter(v => v <= b);
          return <path key={`f${c.id}`} d={`M${x(left[0])},${y(0)} L${left.map(v => `${x(v).toFixed(2)},${y(density(c, v)).toFixed(2)}`).join(' L')} L${x(b)},${y(0)} Z`} fill={c.colour} fillOpacity="0.22" />;
        })}
        {candidates.map(c => <polyline key={c.id} fill="none" stroke={c.colour} strokeWidth="2.4" strokeDasharray={c.id === 'B' ? '7 4' : undefined} points={points(fs_.map(v => [v, density(c, v)]), x, y)} />)}
        <line stroke={ink.target} strokeWidth="2" x1={x(b)} x2={x(b)} y1={box.top} y2={box.bottom} />
        <Label x={clampX(x(b), textWidth('b = 1', fs), W)} y={box.top - 2.25 * fs} anchor="middle" fill={ink.target}>b = 1</Label>
        <Label x={x(1.06)} y={y(3.75)} fill={ink.mean}>A</Label>
        <Label x={x(1.08)} y={y(0.95)} fill={ink.rose}>B</Label>
        <Axes box={box} sx={x} sy={y} xTicks={[-0.5, 0, 0.5, 1, 1.5, 2, 2.5].filter((v, i) => W > 440 || i % 2 === 1 || v === 1)} yTicks={yTicks} fs={fs} width={W} xTitle="objective value f" yTitle="density" />
      </>;
    }}</Canvas>
    <figcaption>Smaller objective values are better. A puts almost all its probability below b (probability about 0.977), but each gain is small, about 0.2. B has only probability 0.5 of improving, yet its long lower tail allows larger gains. Weighting each gain by its probability gives EI 0.200849 for A and 0.199471 for B.</figcaption>
  </figure>;
}

/* ============================================================ §9 · averaging through a sigmoid */

export function SigmoidAveragingFigure() {
  const lat = Array.from({ length: 281 }, (_, i) => -3 + i * 0.025);
  const lo = sigmoid(-1);
  const hi = sigmoid(3);
  const avg = (lo + hi) / 2;
  const atMean = sigmoid(1);
  const yTicks = [0, 0.5, 1];
  const marks = [
    { p: hi, text: `${hi.toFixed(4)}`, colour: ink.sample },
    { p: atMean, text: `${atMean.toFixed(4)}`, colour: ink.peach },
    { p: avg, text: `${avg.toFixed(4)}`, colour: ink.rose },
    { p: lo, text: `${lo.toFixed(4)}`, colour: ink.sample },
  ];
  const describe = `The sigmoid curve from latent −3 to 4. Latent values −1 and 3 map to probabilities ${lo.toFixed(4)} and ${hi.toFixed(4)}; the chord between them has midpoint ${avg.toFixed(4)} at latent 1, below sigmoid(1) = ${atMean.toFixed(4)}.`;
  return <figure className="gpf-figure" data-gp-figure="sigmoid-average">
    <Key items={[
      { name: 'sigmoid(f)', colour: ink.mean },
      { name: 'two equally likely latent values −1 and 3', colour: ink.sample, line: false, mark: 'dot' },
      { name: 'average of their probabilities', colour: ink.rose, dash: '6 4' },
      { name: 'sigmoid of the average latent value', colour: ink.peach, line: false, mark: 'dot' },
    ]} />
    <Canvas label={describe} maxWidth={760} height={(W, fs) => plotFrame(W, fs, { yTicks, plotHeight: Math.max(10.5 * fs, Math.min(280, W * 0.5)) }).height}>{({ width: W, fs }) => {
      const gutterRight = textWidth(marks[1].text, fs) + 16;
      const { box } = plotFrame(W, fs, { yTicks, plotHeight: Math.max(10.5 * fs, Math.min(280, W * 0.5)), right: gutterRight });
      const { x, y } = scales({ ...box, domain: [-3, 4], range: [0, 1] });
      return <>
        <polyline fill="none" stroke={ink.mean} strokeWidth="2.6" points={points(lat.map(v => [v, sigmoid(v)]), x, y)} />
        {[[-1, lo], [3, hi]].map(([v, p]) => <line key={v} className="gpf-leader" strokeDasharray="3 3" x1={x(v)} x2={x(v)} y1={box.bottom} y2={y(p) + 5} />)}
        <line className="gpf-leader" strokeDasharray="3 3" x1={x(1)} x2={x(1)} y1={box.bottom} y2={y(avg) + 5} />
        <line stroke={ink.rose} strokeWidth="1.8" strokeDasharray="6 4" x1={x(-1)} y1={y(lo)} x2={x(3)} y2={y(hi)} />
        {marks.map(m => <line key={m.text} stroke={m.colour} strokeWidth="1" strokeDasharray="2 3" x1={m.p === lo ? x(-1) : m.p === hi ? x(3) : x(1)} x2={box.right + 4} y1={y(m.p)} y2={y(m.p)} />)}
        <circle cx={x(-1)} cy={y(lo)} r="5" fill={ink.sample} stroke="#050505" />
        <circle cx={x(3)} cy={y(hi)} r="5" fill={ink.sample} stroke="#050505" />
        <circle cx={x(1)} cy={y(avg)} r="5" fill={ink.rose} stroke="#050505" />
        <circle cx={x(1)} cy={y(atMean)} r="5" fill={ink.peach} stroke="#050505" />
        {marks.map(m => <Label key={`t${m.text}`} x={box.right + 8} y={y(m.p) + 0.35 * fs} fill={m.colour}>{m.text}</Label>)}
        <Axes box={box} sx={x} sy={y} xTicks={[-3, -2, -1, 0, 1, 2, 3, 4]} yTicks={yTicks} fs={fs} width={W} xTitle="latent value f" yTitle="probability" />
      </>;
    }}</Canvas>
    <figcaption>Averaging probabilities follows the straight chord between the two outcomes, so the average 0.6108 sits on the chord at latent 1. Converting the average latent value instead reads the curve at 1, giving 0.7311. Because the sigmoid bends, the two orders of operation disagree.</figcaption>
  </figure>;
}

/* ============================================================ §9 · inducing residual */

export function InducingResidualFigure() {
  const rows = [-1, 0, 1].map(v => ({ x: v, represented: Math.exp(-v * v), residual: 1 - Math.exp(-v * v) }));
  const trace = rows.reduce((sum, row) => sum + row.residual, 0);
  const describe = `Prior variance 1 at training inputs −1, 0 and 1, split into the part represented by one inducing value u = f(0) and the residual: ${rows.map(row => `x = ${row.x}: represented ${row.represented.toFixed(6)}, residual ${row.residual.toFixed(6)}`).join('; ')}. Residual trace ${trace.toFixed(6)}.`;
  return <figure className="gpf-figure" data-gp-figure="inducing-residual">
    <Key items={[{ name: 'represented by u: Qᵢᵢ = exp(−xᵢ²)', colour: ink.mean, mark: 'block' }, { name: 'residual 1 − Qᵢᵢ', colour: ink.peach, mark: 'block' }]} />
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 1.4 * fs + Math.max(120, 7 * fs) + 4 * 1.3 * fs + 10}>{({ width: W, fs }) => {
      const barH = Math.max(120, 7 * fs);
      const col = W / 3;
      const barW = Math.min(2.8 * fs, col * 0.4);
      const top = 1.4 * fs;
      return <>
        <Label x={2} y={fs} fill={ink.neutral}>prior variance 1</Label>
        {rows.map((row, i) => {
          const cx = col * (i + 0.5);
          const restH = barH * row.residual;
          return <g key={row.x}>
            <rect x={cx - barW / 2} y={top} width={barW} height={restH} fill={ink.peach} />
            <rect x={cx - barW / 2} y={top + restH} width={barW} height={barH - restH} fill={ink.mean} />
            <rect x={cx - barW / 2} y={top} width={barW} height={barH} fill="none" stroke={ink.neutral} strokeWidth="1" />
            <Label x={cx} y={top + barH + 1.3 * fs} anchor="middle" fill={ink.text}>x = {round(row.x)}</Label>
            <Label x={cx} y={top + barH + 2.6 * fs} anchor="middle" fill={ink.mean}>Q {row.represented.toFixed(3)}</Label>
            <Label x={cx} y={top + barH + 3.9 * fs} anchor="middle" fill={ink.peach}>rest {row.residual.toFixed(3)}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <figcaption>Constructed RBF prior with length 1 and variance 1; training inputs −1, 0 and 1; one inducing value u = f(0). Given u, f(0) is known exactly, but f(−1) and f(1) keep residual variance 0.632. The residual trace is {trace.toFixed(6)}; with noise variance 0.25 the bound subtracts trace/(2 × 0.25) = {(trace / 0.5).toFixed(6)}.</figcaption>
  </figure>;
}

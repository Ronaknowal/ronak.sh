import { Box, Canvas, Label, Lines, Markers, ink, round, textWidth, wrap } from './NormShared.jsx';

/* Static drawings for the normalization lesson. Each is laid out in CSS pixels at
 * its measured width (see NormShared.jsx), so labels keep a readable size. Colour
 * roles follow the deep-learning visual vocabulary: cyan supplied values, amber
 * learned parameters, violet computed values, white-outlined operations, grey
 * forward arrows, orange gradients, thick white outline for the traced example. */

export const EPSILON = 1e-5;
export const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
export function normalize(values, epsilon = EPSILON) {
  const centre = mean(values);
  const variance = mean(values.map(value => (value - centre) ** 2));
  const spread = Math.sqrt(variance + epsilon);
  return { centre, variance, spread, output: values.map(value => (value - centre) / spread) };
}

/** A straight arrow; `kind` picks the arrowhead colour defined by <Markers id>. */
export function Arrow({ id, x1, y1, x2, y2, kind = 'fwd', colour = ink.axis, dash, width = 1.8 }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth={width} strokeDasharray={dash}
    markerEnd={`url(#${id}-${kind})`} />;
}

/** A small rounded tag with a thick white outline: the value the reader is tracing. */
export function Trace({ x, y, text, fs }) {
  const w = textWidth(text, fs) + 0.8 * fs, h = 1.5 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={ink.ground} stroke={ink.trace} strokeWidth="2.6" />
    <Label x={x + w / 2} y={y + h / 2 + 0.35 * fs} anchor="middle">{text}</Label>
  </g>;
}

const LETTERS = 'ABCD';

/* ------------------------------------------------------------ the drift and its repair */

const DRIFT_Z = [-3, 13];
function driftLayout(W, fs) {
  const padL = 2.4 * fs, padR = 0.8 * fs, pw = W - padL - padR;
  const ph = Math.max(8 * fs, Math.min(12 * fs, pw * 0.32));
  const notesA = wrap('Rings: early scores, slopes 0.18 to 0.79. Dots: the later scores, slopes at most 2.5 × 10⁻⁵.', fs, W - 4);
  const notesB = wrap('Violet: the later scores normalized, (z − 9) ÷ 2.236, slopes 0.24 to 0.82. Grey rings: where they were.', fs, W - 4);
  const aTop = 2.4 * fs, aBottom = aTop + ph;
  const aNotes = aBottom + 5.3 * fs;
  const bTitle = aNotes + (notesA.length - 1) * 1.3 * fs + 2.4 * fs;
  const bTop = bTitle + 1.9 * fs, bBottom = bTop + ph;
  const bNotes = bBottom + 2.8 * fs;
  const height = bNotes + (notesB.length - 1) * 1.3 * fs + 0.8 * fs;
  return { padL, pw, ph, aTop, aBottom, aNotes, bTitle, bTop, bBottom, bNotes, notesA, notesB, height };
}

function TanhPanel({ L, top, fs, children, ticks = true }) {
  const X = z => L.padL + (z - DRIFT_Z[0]) / (DRIFT_Z[1] - DRIFT_Z[0]) * L.pw;
  const Y = t => top + (1.15 - t) / 2.3 * L.ph;
  const points = [];
  for (let z = DRIFT_Z[0]; z <= DRIFT_Z[1] + 1e-9; z += 0.1) points.push(`${X(z).toFixed(1)},${Y(Math.tanh(z)).toFixed(1)}`);
  const bottom = top + L.ph;
  return <g>
    <line x1={L.padL} x2={L.padL} y1={top} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
    <line x1={L.padL} x2={L.padL + L.pw} y1={bottom} y2={bottom} stroke={ink.axis} strokeWidth="1.2" />
    {[-1, 0, 1].map(t => <g key={t}>
      <line x1={L.padL - 4} x2={L.padL} y1={Y(t)} y2={Y(t)} stroke={ink.axis} strokeWidth="1.2" />
      <Label x={L.padL - 0.45 * fs} y={Y(t) + 0.35 * fs} anchor="end" fill={ink.muted}>{round(t)}</Label>
    </g>)}
    {ticks && [-2, 0, 2, 4, 6, 8, 10, 12].map(z => <g key={z}>
      <line x1={X(z)} x2={X(z)} y1={bottom} y2={bottom + 4} stroke={ink.axis} strokeWidth="1.2" />
      <Label x={X(z)} y={bottom + 1.3 * fs} anchor="middle" fill={ink.muted}>{round(z)}</Label>
    </g>)}
    <polyline points={points.join(' ')} fill="none" stroke={ink.op} strokeWidth="2" />
    {children({ X, Y })}
  </g>;
}

function tangent(X, Y, z, half = 0.5) {
  const t = Math.tanh(z), slope = 1 - t * t;
  return <line x1={X(z - half)} y1={Y(t - slope * half)} x2={X(z + half)} y2={Y(t + slope * half)} stroke={ink.grad} strokeWidth="2.6" />;
}

export function DriftFigure() {
  const early = [-1.5, -0.5, 0.5, 1.5], later = [6, 8, 10, 12], normed = normalize(later).output;
  const label = 'Two plots of tanh against the score z from −3 to 13. Upper plot, without normalization: the early scores of examples A to D, −1.5, −0.5, 0.5 and 1.5, sit on the bending part of the curve with tangent slopes 0.18 to 0.79; the later scores 6, 8, 10 and 12 sit on the flat tail where every tangent is horizontal, slope at most 0.000025. Lower plot: the later scores normalized to −1.342, −0.447, 0.447 and 1.342 sit back on the bend with slopes 0.24 to 0.82.';
  return <Canvas label={label} maxWidth={900} height={(W, fs) => driftLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = driftLayout(W, fs);
    const X0 = z => L.padL + (z - DRIFT_Z[0]) / (DRIFT_Z[1] - DRIFT_Z[0]) * L.pw;
    const bracket = (z1, z2, text) => {
      const y = L.aBottom + 2.2 * fs;
      return <g>
        <path d={`M${X0(z1)} ${y - 5} V${y} H${X0(z2)} V${y - 5}`} fill="none" stroke={ink.muted} strokeWidth="1.3" />
        <Label x={(X0(z1) + X0(z2)) / 2} y={y + 1.25 * fs} anchor="middle" fill={ink.muted}>{text}</Label>
      </g>;
    };
    return <g>
      <Label x={0} y={1.2 * fs} fill={ink.text}>without normalization</Label>
      <TanhPanel L={L} top={L.aTop} fs={fs}>{({ X, Y }) => <g>
        {early.map(z => <g key={`e${z}`}>{tangent(X, Y, z)}</g>)}
        {later.map(z => <g key={`l${z}`}>{tangent(X, Y, z)}</g>)}
        {early.map((z, i) => <g key={`ed${z}`}>
          <circle cx={X(z)} cy={Y(Math.tanh(z))} r={0.32 * fs} fill={ink.ground} stroke={ink.data} strokeWidth="2.2" />
          <Label x={X(z) - 0.7 * fs} y={Y(Math.tanh(z)) - 0.6 * fs} anchor="end" fill={ink.data}>{LETTERS[i]}</Label>
        </g>)}
        {later.map((z, i) => <g key={`ld${z}`}>
          <circle cx={X(z)} cy={Y(Math.tanh(z))} r={0.32 * fs} fill={ink.data} />
          <Label x={X(z)} y={Y(Math.tanh(z)) + 1.45 * fs} anchor="middle" fill={ink.data}>{LETTERS[i]}</Label>
        </g>)}
      </g>}</TanhPanel>
      {bracket(-2, 2, 'tanh bends')}
      {bracket(4, 13, 'tanh is flat')}
      <Lines x={0} y={L.aNotes} lines={L.notesA} fs={fs} fill={ink.text} />
      <Label x={0} y={L.bTitle} fill={ink.text}>normalized before tanh</Label>
      <TanhPanel L={L} top={L.bTop} fs={fs}>{({ X, Y }) => <g>
        {later.map(z => <circle key={`g${z}`} cx={X(z)} cy={Y(Math.tanh(z))} r={0.3 * fs} fill={ink.ground} stroke={ink.dim} strokeWidth="1.8" />)}
        {normed.map(z => <g key={`n${z}`}>{tangent(X, Y, z)}</g>)}
        {normed.map((z, i) => <g key={`nd${z}`}>
          <circle cx={X(z)} cy={Y(Math.tanh(z))} r={0.32 * fs} fill={ink.computed} />
          <Label x={X(z) - 0.7 * fs} y={Y(Math.tanh(z)) - 0.6 * fs} anchor="end" fill={ink.computed}>{LETTERS[i]}</Label>
        </g>)}
      </g>}</TanhPanel>
      <Lines x={0} y={L.bNotes} lines={L.notesB} fs={fs} fill={ink.text} />
    </g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ one normalization layer */

export function LayerFigure() {
  const scores = [6, 8, 10, 12], stats = normalize(scores), xhat = stats.output[0];
  const label = `One unit with a normalization layer, drawn top to bottom. Three inputs x1, x2, x3 reach a sum-plus-bias operation along wires with learned weights w1, w2, w3. The sum gives one score per example; the four scores of examples A to D are 6, 8, 10 and 12. From them the statistics are computed: mean 9 and spread about ${round(stats.spread, 3)}. The normalize operation subtracts the mean and divides by the spread, the learned scale gamma 1 and shift beta 0 follow, then tanh. Example A is traced: z = 6, normalized ${round(xhat, 3)}, after scale and shift ${round(xhat, 3)}, output ${round(Math.tanh(xhat), 3)}.`;
  return <Canvas label={label} height={(W, fs) => 25.3 * fs}>{({ fs }) => {
    const u = fs, cx = 8.5 * u;
    const inputs = [1.6, 3.6, 5.6].map(v => v * u);
    const sigma = { x: 6.5 * u, y: 2.4 * u, w: 4 * u, h: 2.4 * u };
    const cell = 2.9 * u, gap = 0.2 * u, stripX = 14.3 * u, stripY = 1.7 * u, cellH = 1.5 * u;
    const stripMid = stripX + cell + gap / 2;
    const norm = { x: 4.5 * u, y: 8.6 * u, w: 8 * u, h: 2.6 * u };
    const stat = { x: 13.8 * u, y: 8.6 * u, w: 7 * u, h: 2.6 * u };
    const affine = { x: 5.5 * u, y: 13.8 * u, w: 6 * u, h: 2.2 * u };
    const act = { x: 6.5 * u, y: 18.6 * u, w: 4 * u, h: 2 * u };
    const outY = 23.6 * u;
    return <g transform="translate(1 0)">
      <Markers id="nm-layer" />
      {inputs.map((y, i) => <g key={i}>
        <line x1={3.2 * u} y1={y} x2={sigma.x} y2={sigma.y + sigma.h / 2} stroke={ink.axis} strokeWidth="1.8" />
        <circle cx={2.4 * u} cy={y} r={0.8 * u} fill={ink.dataFill} stroke={ink.data} strokeWidth="1.8" />
        <Label x={2.4 * u} y={y + 0.35 * u} anchor="middle" fill={ink.data}>{`x${'₁₂₃'[i]}`}</Label>
      </g>)}
      <Label x={3.95 * u} y={1.35 * u} anchor="middle" fill={ink.param}>w₁</Label>
      <Label x={4.3 * u} y={4.5 * u} anchor="middle" fill={ink.param}>w₂</Label>
      <Label x={3.95 * u} y={6.35 * u} anchor="middle" fill={ink.param}>w₃</Label>
      <Box x={sigma.x} y={sigma.y} w={sigma.w} h={sigma.h} fs={fs} lines={['Σ + b']} />
      <Label x={stripX} y={1.15 * u} fill={ink.computed}>z of A–D</Label>
      {scores.map((s, i) => { const x0 = stripX + (i % 2) * (cell + gap), y0 = stripY + Math.floor(i / 2) * (cellH + gap); return <g key={s}>
        <rect x={x0} y={y0} width={cell} height={cellH} rx="3" fill={ink.computedFill}
          stroke={i === 0 ? ink.trace : ink.computed} strokeWidth={i === 0 ? 2.6 : 1.4} />
        <Label x={x0 + cell / 2} y={y0 + 1.05 * u} anchor="middle">{`${LETTERS[i]} ${s}`}</Label>
      </g>; })}
      <Arrow id="nm-layer" x1={sigma.x + sigma.w} y1={sigma.y + 0.6 * u} x2={stripX - 3} y2={stripY + 1.1 * u} />
      <Arrow id="nm-layer" x1={cx} y1={sigma.y + sigma.h} x2={cx} y2={norm.y - 2} />
      <Trace x={cx + 0.8 * u} y={5.8 * u} text="A: z = 6" fs={fs} />
      <Arrow id="nm-layer" x1={stripMid} y1={stripY + 2 * cellH + gap + 1} x2={stripMid} y2={stat.y - 2} />
      <Box x={norm.x} y={norm.y} w={norm.w} h={norm.h} fs={fs} lines={['normalize', '(z − μ) ÷ s']} />
      <Box x={stat.x} y={stat.y} w={stat.w} h={stat.h} fs={fs} stroke={ink.computed} fill={ink.computedFill} colour={ink.computed}
        lines={['μ = 9', `s ≈ ${round(stats.spread, 3)}`]} />
      <Arrow id="nm-layer" x1={stat.x} y1={stat.y + stat.h / 2} x2={norm.x + norm.w + 2} y2={norm.y + norm.h / 2} />
      <Arrow id="nm-layer" x1={cx} y1={norm.y + norm.h} x2={cx} y2={affine.y - 2} />
      <Trace x={cx + 0.8 * u} y={11.75 * u} text={`A: x̂ = ${round(xhat, 3)}`} fs={fs} />
      <Box x={affine.x} y={affine.y} w={affine.w} h={affine.h} fs={fs} lines={['γ x̂ + β']} />
      <Label x={affine.x + affine.w + 0.7 * u} y={affine.y + affine.h / 2 + 0.35 * u} fill={ink.param}>γ = 1, β = 0</Label>
      <Arrow id="nm-layer" x1={cx} y1={affine.y + affine.h} x2={cx} y2={act.y - 2} />
      <Trace x={cx + 0.8 * u} y={16.55 * u} text={`A: y = ${round(xhat, 3)}`} fs={fs} />
      <Box x={act.x} y={act.y} w={act.w} h={act.h} fs={fs} lines={['tanh']} />
      <Arrow id="nm-layer" x1={cx} y1={act.y + act.h} x2={cx} y2={outY - 0.9 * u - 2} />
      <circle cx={cx} cy={outY} r={0.9 * u} fill={ink.computedFill} stroke={ink.computed} strokeWidth="1.8" />
      <Label x={cx} y={outY + 0.35 * u} anchor="middle" fill={ink.computed}>a</Label>
      <Trace x={cx + 1.4 * u} y={outY - 0.75 * u} text={`A: a = ${round(Math.tanh(xhat), 3)}`} fs={fs} />
    </g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ learned scale and shift */

export function AffineFigure() {
  const xhat = normalize([6, 8, 10, 12]).output, back = Math.sqrt(5 + EPSILON);
  const rows = [
    { name: 'x̂: γ = 1, β = 0', values: xhat, side: 'right', letters: true },
    { name: 'γ = 2, β = 1', values: xhat.map(v => 2 * v + 1), side: 'right' },
    { name: 'γ = √(5 + ε), β = 9', values: xhat.map(v => back * v + 9), side: 'left', numbers: true },
  ];
  const label = 'Three number lines on one scale from −2 to 13. Top: the normalized values of A to D, −1.342, −0.447, 0.447 and 1.342. Middle, gamma 2 and beta 1: −1.683, 0.106, 1.894, 3.683, twice as spread out and centred on 1. Bottom, gamma the square root of 5 plus epsilon and beta 9: exactly 6, 8, 10 and 12. Thin connectors join the same example on neighbouring lines; the order and the relative gaps never change.';
  return <Canvas label={label} maxWidth={900} height={(W, fs) => 15.4 * fs}>{({ width: W, fs }) => {
    const padL = 0.8 * fs, padR = 0.8 * fs, pw = W - padL - padR;
    const X = z => padL + (z + 2) / 15 * pw;
    const Y = [2.6, 6.2, 9.8].map(v => v * fs);
    return <g>
      {rows.map((row, r) => <g key={row.name}>
        <line x1={padL} x2={padL + pw} y1={Y[r]} y2={Y[r]} stroke={ink.axis} strokeWidth="1.2" />
        {row.side === 'right'
          ? <Label x={padL + pw} y={Y[r] - 0.8 * fs} anchor="end" fill={r === 0 ? ink.computed : ink.param}>{row.name}</Label>
          : <Lines x={padL} y={Y[r] + 1.5 * fs} lines={['γ = √(5 + ε)', 'β = 9']} fs={fs} fill={ink.param} />}
      </g>)}
      {[0, 1].map(r => xhat.map((_, i) => <line key={`${r}-${i}`} x1={X(rows[r].values[i])} y1={Y[r] + 0.4 * fs} x2={X(rows[r + 1].values[i])} y2={Y[r + 1] - 0.4 * fs}
        stroke={ink.dim} strokeWidth="1.2" strokeDasharray="3 3" />))}
      {rows.map((row, r) => row.values.map((v, i) => <g key={`${r}-${i}`}>
        <circle cx={X(v)} cy={Y[r]} r={0.3 * fs} fill={ink.computed} />
        {row.letters && <Label x={X(v)} y={Y[r] - 0.65 * fs} anchor="middle" fill={ink.computed}>{LETTERS[i]}</Label>}
        {row.numbers && <Label x={X(v)} y={Y[r] + 1.5 * fs} anchor="middle" fill={ink.text}>{round(v, 3)}</Label>}
      </g>))}
      <line x1={padL} x2={padL + pw} y1={13.4 * fs} y2={13.4 * fs} stroke={ink.dim} strokeWidth="1" />
      {[-2, 0, 2, 4, 6, 8, 10, 12].map(z => <g key={z}>
        <line x1={X(z)} x2={X(z)} y1={13.4 * fs - 4} y2={13.4 * fs + 4} stroke={ink.dim} strokeWidth="1" />
        <Label x={X(z)} y={14.6 * fs} anchor="middle" fill={ink.muted}>{round(z)}</Label>
      </g>)}
    </g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ BatchNorm versus LayerNorm on one layer */

const POOL = [[1, 6, -3], [0, 8, -1], [2, 10, 0], [1, 12, 4]];

function poolGrid({ x, y, fs, mode, title }) {
  const rowHead = 1.6 * fs, cw = 3 * fs, ch = 1.7 * fs, head = 1.8 * fs;
  const hit = (r, c) => (mode === 'batch' ? c === 1 : r === 0);
  const groupRect = mode === 'batch'
    ? { x: x + rowHead + cw, y: y + head, w: cw, h: 4 * ch }
    : { x: x + rowHead, y: y + head, w: 3 * cw, h: ch };
  return <g key={mode}>
    {[0, 1, 2].map(c => <Label key={c} x={x + rowHead + c * cw + cw / 2} y={y + 1.2 * fs} anchor="middle" fill={ink.muted}>{`u${c}`}</Label>)}
    {POOL.map((row, r) => <g key={r}>
      <Label x={x + rowHead - 0.5 * fs} y={y + head + r * ch + ch / 2 + 0.35 * fs} anchor="end" fill={ink.muted}>{LETTERS[r]}</Label>
      {row.map((v, c) => <g key={c}>
        <rect x={x + rowHead + c * cw} y={y + head + r * ch} width={cw} height={ch}
          fill={hit(r, c) ? ink.computedFill : ink.ground} stroke={hit(r, c) ? ink.computed : ink.dim} strokeWidth="1.2" />
        <Label x={x + rowHead + c * cw + cw / 2} y={y + head + r * ch + ch / 2 + 0.35 * fs} anchor="middle"
          fill={hit(r, c) ? ink.text : ink.muted}>{round(v)}</Label>
      </g>)}
    </g>)}
    <rect x={groupRect.x} y={groupRect.y} width={groupRect.w} height={groupRect.h} fill="none" stroke={ink.trace} strokeWidth="2.6" />
    <Lines x={x} y={y + head + 4 * ch + 1.4 * fs} lines={title} fs={fs} fill={ink.text} />
  </g>;
}

export function PoolingFigure() {
  const label = 'The same twelve scores, four examples A to D in rows and three units u0, u1, u2 in columns, drawn twice. In the BatchNorm grid one column is outlined: unit u1 down every example, 6, 8, 10 and 12, mean 9. In the LayerNorm grid one row is outlined: example A across its units, 1, 6 and −3, mean 4/3.';
  return <Canvas label={label} height={(W, fs) => {
    const gridW = 10.6 * fs, side = W >= 2 * gridW + 2 * fs;
    const one = 1.8 * fs + 4 * 1.7 * fs + 1.4 * fs + 2 * 1.3 * fs + 1 * fs;
    return side ? one : 2 * one + 1.2 * fs;
  }}>{({ width: W, fs }) => {
    const gridW = 10.6 * fs, side = W >= 2 * gridW + 2 * fs;
    const titles = [['BatchNorm group:', 'u1 over A–D', 'μ = 9'], ['LayerNorm group:', 'A over u0–u2', 'μ ≈ 1.333']];
    const one = 1.8 * fs + 4 * 1.7 * fs + 1.4 * fs + 2 * 1.3 * fs + 1 * fs;
    return <g transform="translate(1 0)">
      {poolGrid({ x: 0, y: 0, fs, mode: 'batch', title: titles[0] })}
      {poolGrid({ x: side ? gridW + 2 * fs : 0, y: side ? 0 : one + 1.2 * fs, fs, mode: 'layer', title: titles[1] })}
    </g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ the N × C × (H·W) block, four times */

const CUBE_GROUPS = [
  ['BatchNorm', (n, c) => c === 0],
  ['LayerNorm', n => n === 0],
  ['InstanceNorm', (n, c) => n === 0 && c === 0],
  ['GroupNorm, 2 groups', (n, c) => n === 0 && c < 2],
];

function Cube({ x, y, c, member }) {
  const d = 0.55 * c; // depth offset per example
  const front = [], top = [], side = [];
  for (let k = 0; k < 4; k += 1) for (let h = 0; h < 2; h += 1) front.push({ k, h });
  for (let n = 1; n >= 0; n -= 1) for (let k = 0; k < 4; k += 1) top.push({ n, k });
  for (let n = 1; n >= 0; n -= 1) for (let h = 0; h < 2; h += 1) side.push({ n, h });
  const fill = on => (on ? ink.computed : '#151515');
  const stroke = ink.muted;
  // Origin: front face top-left at (x, y + 2d); the block recedes up and to the right.
  const fx = x, fy = y + 2 * d;
  return <g>
    {top.map(({ n, k }) => {
      const ox = fx + k * c + n * d, oy = fy - n * d;
      return <path key={`t${n}${k}`} d={`M${ox} ${oy} L${ox + d} ${oy - d} L${ox + d + c} ${oy - d} L${ox + c} ${oy} Z`}
        fill={fill(member(n, k))} fillOpacity={member(n, k) ? 0.75 : 1} stroke={stroke} strokeWidth="1" />;
    })}
    {side.map(({ n, h }) => {
      const ox = fx + 4 * c + n * d, oy = fy + h * c - n * d;
      return <path key={`s${n}${h}`} d={`M${ox} ${oy} L${ox + d} ${oy - d} L${ox + d} ${oy - d + c} L${ox} ${oy + c} Z`}
        fill={fill(member(n, 3))} fillOpacity={member(n, 3) ? 0.6 : 1} stroke={stroke} strokeWidth="1" />;
    })}
    {front.map(({ k, h }) => <rect key={`f${k}${h}`} x={fx + k * c} y={fy + h * c} width={c} height={c}
      fill={fill(member(0, k))} stroke={stroke} strokeWidth="1" />)}
  </g>;
}

export function AxisCubeFigure() {
  const label = 'The tensor of shape N, C, H times W equal to 2, 4, 2 drawn as a block four times: channels C run left to right, the two positions H·W top to bottom, and the two examples N recede into the page. Filled cells form one statistics group. BatchNorm: one channel through both examples and both positions. LayerNorm: the whole front example. InstanceNorm: one channel of one example. GroupNorm with two groups: two adjacent channels of one example.';
  const layout = (W, fs) => {
    const cols = W >= 2 * 13 * fs ? 2 : 1;
    const panelW = (W - (cols - 1) * 1.2 * fs) / cols;
    const c = Math.min(2.2 * fs, (panelW - 4.3 * fs) / (4 + 2 * 0.55));
    const d = 0.55 * c;
    const cubeH = 2 * c + 2 * d;
    const titleLines = Math.max(...CUBE_GROUPS.map(([name]) => wrap(name, fs, panelW).length));
    const panelH = 1.2 * fs + cubeH + 2.6 * fs + titleLines * 1.3 * fs + 0.8 * fs;
    return { cols, panelW, c, d, cubeH, panelH, height: Math.ceil(4 / cols) * panelH };
  };
  return <Canvas label={label} maxWidth={1000} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs);
    return <g>{CUBE_GROUPS.map(([name, member], i) => {
      const col = i % L.cols, row = Math.floor(i / L.cols);
      const px = col * (L.panelW + 1.2 * fs), py = row * L.panelH;
      const x = px + 2.6 * fs, y = py + 1.2 * fs;
      const frontTop = y + 2 * L.d, frontBottom = frontTop + 2 * L.c;
      return <g key={name}>
        <Cube x={x} y={y} c={L.c} member={member} />
        <Label x={x - 0.4 * fs} y={frontTop + L.c + 0.35 * fs} anchor="end" fill={ink.muted}>H·W</Label>
        <Label x={x + 2 * L.c} y={frontBottom + 1.3 * fs} anchor="middle" fill={ink.muted}>C</Label>
        <Label x={x + 4 * L.c + 2 * L.d + 0.4 * fs} y={y + 0.9 * fs} fill={ink.muted}>N</Label>
        <Lines x={px} y={frontBottom + 2.9 * fs} lines={wrap(name, fs, L.panelW)} fs={fs} fill={ink.text} />
      </g>;
    })}</g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ how much each batch counts in the running mean */

export function RunningWeightsFigure() {
  const parts = [
    { name: ['initial', 'buffer'], weight: 0.729, mean: 0, colour: ink.muted },
    { name: ['batch 1'], weight: 0.081, mean: 4, colour: ink.computed },
    { name: ['batch 2'], weight: 0.09, mean: 8, colour: ink.computed },
    { name: ['batch 3'], weight: 0.1, mean: 2, colour: ink.computed },
  ];
  const label = 'Four columns whose heights are the weights in the running mean after three updates with momentum 0.1: the initial buffer 0.729, batch 1 0.081, batch 2 0.09, batch 3 0.1. Their means are 0, 4, 8 and 2, so the running mean is 0 + 0.324 + 0.72 + 0.2 = 1.244.';
  return <Canvas label={label} maxWidth={720} height={(W, fs) => 15.5 * fs}>{({ width: W, fs }) => {
    const colW = W / 4, barW = Math.min(3.2 * fs, colW * 0.6), base = 10.5 * fs, scale = 8 * fs / 0.729;
    return <g>
      <line x1={0} x2={W} y1={base} y2={base} stroke={ink.axis} strokeWidth="1.2" />
      {parts.map((p, i) => {
        const cx = colW * i + colW / 2, h = p.weight * scale;
        return <g key={i}>
          <rect x={cx - barW / 2} y={base - h} width={barW} height={h} fill={p.colour} fillOpacity={i === 0 ? 0.55 : 0.85} />
          <Label x={cx} y={base - h - 0.5 * fs} anchor="middle" fill={ink.text}>{round(p.weight, 3)}</Label>
          <Lines x={cx} y={base + 1.4 * fs} lines={[...p.name, `mean ${p.mean}`]} fs={fs} anchor="middle" fill={i === 0 ? ink.muted : ink.computed} />
        </g>;
      })}
    </g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ the three backward routes */

export function BackwardRoutesFigure() {
  const x = [1, 3, -2], u = [0.3, -0.2, 0.8];
  const s = normalize(x), h = s.output, meanU = mean(u), meanUH = mean(u.map((v, i) => v * h[i]));
  const rows = x.map((value, i) => {
    const direct = u[i] / s.spread, viaMean = -meanU / s.spread, viaSpread = -h[i] * meanUH / s.spread;
    return { value, h: h[i], parts: [['direct', direct], ['through the mean', viaMean], ['through the spread', viaSpread]], total: direct + viaMean + viaSpread };
  });
  const label = `Bars of each route's contribution to the input derivatives for x = [1, 3, −2] and incoming derivatives u = [0.3, −0.2, 0.8]. ${rows.map((r, i) => `Input ${i}: direct ${round(r.parts[0][1], 3)}, through the mean ${round(r.parts[1][1], 3)}, through the spread ${round(r.parts[2][1], 3)}, total ${round(r.total, 3)}.`).join(' ')}`;
  return <Canvas label={label} maxWidth={900} height={(W, fs) => 3 * 8.4 * fs + 0.4 * fs}>{({ width: W, fs }) => {
    const nameW = textWidth('through the spread', fs) + 0.6 * fs, valueW = textWidth('−0.146', fs) + 0.5 * fs;
    const barL = nameW, barR = W - valueW, zero = (barL + barR) / 2, half = (barR - barL) / 2, scale = 0.4;
    const bar = (v, y, hgt, fill, stroke) => <rect x={v < 0 ? zero - Math.abs(v) / scale * half : zero} y={y} width={Math.abs(v) / scale * half} height={hgt}
      fill={fill} stroke={stroke} strokeWidth={stroke ? 2 : 0} />;
    return <g>{rows.map((r, i) => {
      const top = i * 8.4 * fs;
      const rowY = k => top + 2.1 * fs + k * 1.55 * fs;
      return <g key={i}>
        <Label x={0} y={top + 1.1 * fs} fill={ink.text}>{`input ${i}: x = ${round(r.value)}, x̂ ≈ ${round(r.h, 3)}`}</Label>
        <line x1={zero} x2={zero} y1={rowY(0) - 0.2 * fs} y2={rowY(4) - 0.1 * fs} stroke={ink.axis} strokeWidth="1.2" />
        {r.parts.map(([name, v], k) => <g key={name}>
          <Label x={0} y={rowY(k) + 0.9 * fs} fill={ink.muted}>{name}</Label>
          {bar(v, rowY(k) + 0.2 * fs, 0.9 * fs, ink.grad)}
          <Label x={W} y={rowY(k) + 0.9 * fs} anchor="end" fill={ink.grad}>{round(v, 3)}</Label>
        </g>)}
        <Label x={0} y={rowY(3) + 0.9 * fs} fill={ink.text}>total</Label>
        {bar(r.total, rowY(3) + 0.2 * fs, 0.9 * fs, ink.grad, ink.trace)}
        <Label x={W} y={rowY(3) + 0.9 * fs} anchor="end" fill={ink.text}>{round(r.total, 3)}</Label>
      </g>;
    })}</g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ the experiment's network */

export function ModelFigure() {
  const label = 'The experiment network from top to bottom: 64 pixel values, a learned linear layer, 32 scores, the normalization slot (none, BatchNorm, LayerNorm or RMSNorm), 32 normalized values, tanh, 32 activations, a learned linear layer, and 10 logits, one per digit. Bar lengths are drawn to scale.';
  const stages = [
    { kind: 'vector', size: 64, text: '64 pixel values', colour: ink.data, fill: ink.dataFill },
    { kind: 'op', text: 'Linear: learned W, b', colour: ink.param },
    { kind: 'vector', size: 32, text: '32 scores', colour: ink.computed, fill: ink.computedFill },
    { kind: 'op', text: 'normalization slot', note: 'none, BatchNorm, LayerNorm or RMSNorm', colour: ink.trace, thick: true },
    { kind: 'vector', size: 32, text: '32 values', colour: ink.computed, fill: ink.computedFill },
    { kind: 'op', text: 'tanh', colour: ink.op },
    { kind: 'vector', size: 32, text: '32 activations', colour: ink.computed, fill: ink.computedFill },
    { kind: 'op', text: 'Linear: learned W, b', colour: ink.param },
    { kind: 'vector', size: 10, text: '10 logits', colour: ink.computed, fill: ink.computedFill },
  ];
  const layout = (W, fs) => {
    let y = 1.9 * fs;
    const rows = stages.map(stage => {
      const lines = stage.kind === 'op' ? [stage.text, ...(stage.note ? wrap(stage.note, fs, W - 2 * fs) : [])] : [];
      const h = stage.kind === 'op' ? lines.length * 1.3 * fs + 0.8 * fs : 1.2 * fs;
      const row = { ...stage, y, h, lines };
      y += h + 1.5 * fs;
      return row;
    });
    return { rows, height: y - 1.3 * fs };
  };
  return <Canvas label={label} maxWidth={760} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs), unit = (W - 2) / 64, ax = 1.6 * fs;
    return <g transform="translate(1 0)">
      <Markers id="nm-model" />
      {L.rows.map((row, i) => {
        const next = L.rows[i + 1];
        const arrow = next ? <Arrow id="nm-model" x1={ax} y1={row.y + row.h + 1} x2={ax} y2={next.y - 3} /> : null;
        if (row.kind === 'vector') {
          const w = row.size * unit;
          return <g key={i}>
            <rect x={0} y={row.y} width={w} height={row.h} rx="2" fill={row.fill} stroke={row.colour} strokeWidth="1.4" />
            {arrow}
            {row.size === 64
              ? <Label x={0} y={row.y - 0.45 * fs} fill={row.colour}>{row.text}</Label>
              : <Label x={w + 0.5 * fs} y={row.y + row.h / 2 + 0.35 * fs} fill={row.colour}>{row.text}</Label>}
          </g>;
        }
        const w = Math.max(...row.lines.map(line => textWidth(line, fs))) + 1.2 * fs;
        return <g key={i}>
          <Box x={0} y={row.y} w={w} h={row.h} fs={fs} lines={row.lines} stroke={row.colour} strokeWidth={row.thick ? 2.8 : 1.6} />
          {arrow}
        </g>;
      })}
    </g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ statistics and γ gradients reduce different axes */

export function AxesFigure() {
  const grid = [[1, 2, 3], [2, 4, 6]];
  const label = 'A grid of two tokens by three features, values 1, 2, 3 and 2, 4, 6, under LayerNorm over the three features. Each row, one token, is bracketed as one statistics group with its own mean and spread. Each column, one feature, shares one learned scale gamma; an orange arrow down each column collects that column\'s two gradient contributions into the gradient of its gamma.';
  return <Canvas label={label} height={(W, fs) => 12.4 * fs}>{({ fs }) => {
    const rowHead = textWidth('token 2', fs) + 0.6 * fs, cw = 3 * fs, ch = 1.9 * fs, top = 1.6 * fs;
    const gx = rowHead, right = gx + 3 * cw;
    return <g transform="translate(1 0)">
      <Markers id="nm-axes" />
      {[0, 1, 2].map(c => <Label key={c} x={gx + c * cw + cw / 2} y={1.05 * fs} anchor="middle" fill={ink.param}>{`γ${'₁₂₃'[c]}`}</Label>)}
      {grid.map((row, r) => <g key={r}>
        <Label x={0} y={top + r * ch + ch / 2 + 0.35 * fs} fill={ink.data}>{`token ${r + 1}`}</Label>
        {row.map((v, c) => <g key={c}>
          <rect x={gx + c * cw} y={top + r * ch} width={cw} height={ch} fill={ink.dataFill} stroke={ink.data} strokeWidth="1.2" />
          <Label x={gx + c * cw + cw / 2} y={top + r * ch + ch / 2 + 0.35 * fs} anchor="middle">{round(v)}</Label>
        </g>)}
        <path d={`M${right + 0.4 * fs} ${top + r * ch + 0.25 * fs} h${0.4 * fs} V${top + (r + 1) * ch - 0.25 * fs} h${-0.4 * fs}`} fill="none" stroke={ink.computed} strokeWidth="1.6" />
        <Label x={right + 1.2 * fs} y={top + r * ch + ch / 2 + 0.35 * fs} fill={ink.computed}>own μ, s</Label>
      </g>)}
      {[0, 1, 2].map(c => <Arrow key={c} id="nm-axes" kind="grad" colour={ink.grad} dash="5 3" x1={gx + c * cw + cw / 2} y1={top + 2 * ch + 0.3 * fs}
        x2={gx + c * cw + cw / 2} y2={top + 2 * ch + 2.4 * fs} />)}
      {[0, 1, 2].map(c => <Label key={c} x={gx + c * cw + cw / 2} y={top + 2 * ch + 3.6 * fs} anchor="middle" fill={ink.grad}>Σ</Label>)}
      <Lines x={0} y={top + 2 * ch + 5.2 * fs} lines={['∂L/∂γⱼ adds column j:', 'd₁ⱼ h₁ⱼ + d₂ⱼ h₂ⱼ']} fs={fs} fill={ink.grad} />
    </g>;
  }}</Canvas>;
}

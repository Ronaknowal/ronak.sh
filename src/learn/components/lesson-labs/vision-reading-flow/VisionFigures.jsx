import { Canvas, Cell, Label, Markers, StepArrow, ink, round, textWidth } from './VisionShared.jsx';

/* The running example: a 4 × 6 RGB image whose object pixels, rows 1–2 and
 * columns 1–3, hold [255, 64, 0]. */
const H = 4;
const W = 6;
const isObject = (y, x) => y >= 1 && y < 3 && x >= 1 && x < 4;
const RGB = [255, 64, 0];
const grey = v => { const g = Math.round(21 + (v / 255) * 200); return `rgb(${g},${g},${g})`; };
const signFill = v => (v > 1e-9 ? ink.positiveFill : v < -1e-9 ? ink.negativeFill : 'none');

/* ============================================================ §1 · HWC → CHW → NCHW */

function arrayLayout(width, fs) {
  const gutter = textWidth('3', fs) + 0.7 * fs;
  const c1 = Math.min(2.4 * fs, (width - gutter - 2) / W);
  const gap = 0.9 * fs;
  const cp = Math.max(6, Math.min(1.15 * fs, (width - 2 * gap - 0.8 * fs - 4) / (3 * W)));
  const plane = W * cp;
  const cv = textWidth('255', fs) + 0.9 * fs;
  const y = {};
  let at = 1.2 * fs;
  y.title1 = at; at += 1.5 * fs;
  y.wLine = at; at += 1.4 * fs;
  y.hLine = at; at += 1.5 * fs;
  y.colIndex = at; at += 0.6 * fs;
  y.grid = at; at += H * c1 + 1.5 * fs;
  y.vectorText = at; at += 1.0 * fs;
  y.letters = at + 0.3 * fs; at += 1.4 * fs;
  y.vector = at; at += 1.8 * fs + 0.6 * fs;
  y.arrow1 = at; at += 2.6 * fs + 1.4 * fs;
  y.title2 = at; at += 1.6 * fs;
  y.planeName = at; at += 0.6 * fs;
  y.planes = at; at += H * cp + 1.5 * fs;
  y.planeValue = at; at += 2.1 * fs;
  y.arrow2 = at; at += 2.6 * fs + 1.4 * fs;
  y.title3 = at; at += 0.9 * fs;
  y.batchBox = at; at += 0.8 * fs;
  y.batchName = at + 0.9 * fs; at += 1.6 * fs;
  y.batchPlanes = at; at += H * cp + 0.8 * fs;
  y.batchEnd = at; at += 0.6 * fs;
  return { gutter, c1, gap, cp, plane, cv, y, height: at };
}

function Plane({ x, y, cp, channel, traced = true }) {
  const cells = [];
  for (let r = 0; r < H; r += 1) for (let k = 0; k < W; k += 1) {
    cells.push(<rect key={`${r}-${k}`} x={x + k * cp} y={y + r * cp} width={cp} height={cp}
      fill={isObject(r, k) ? grey(RGB[channel]) : grey(0)} stroke={ink.grid} strokeWidth=".6" />);
  }
  return <g>{cells}
    {traced && <rect x={x + cp - 1} y={y + cp - 1} width={cp + 2} height={cp + 2} fill="none" stroke={ink.trace} strokeWidth="2.2" />}
  </g>;
}

export function ArrayAxesFigure() {
  return <Canvas label="The 4 by 6 RGB image as an HWC array with row and column indices, the pixel at row 1, column 1 holding 255, 64, 0; permute(2, 0, 1) turns it into three channel planes R, G and B of shape 3 by 4 by 6, holding 255, 64 and 0 at that pixel; unsqueeze(0) adds a batch axis of length 1, shape 1 by 3 by 4 by 6."
    layout={arrayLayout}>{({ width, fs, L }) => {
      const { gutter, c1, cp, plane, gap, cv, y } = L;
      const x0 = gutter;
      const planeX = i => 1 + i * (plane + gap);
      const midX = x0 + Math.min(W * c1, width - x0) / 2;
      return <>
        <Markers id="vl-axes" />
        <Label x={0} y={y.title1} weight={600}>HWC, shape [4, 6, 3]</Label>
        <Label x={0} y={y.wLine} fill={ink.muted}>W = 6 columns, index x</Label>
        <Label x={0} y={y.hLine} fill={ink.muted}>H = 4 rows, index y</Label>
        {Array.from({ length: W }, (_, k) => <Label key={k} x={x0 + (k + 0.5) * c1} y={y.colIndex} anchor="middle" fill={ink.muted}>{k}</Label>)}
        {Array.from({ length: H }, (_, r) => <Label key={r} x={gutter - 0.5 * fs} y={y.grid + (r + 0.5) * c1 + 0.36 * fs} anchor="end" fill={ink.muted}>{r}</Label>)}
        {Array.from({ length: H * W }, (_, i) => {
          const r = Math.floor(i / W), k = i % W;
          return <rect key={i} x={x0 + k * c1} y={y.grid + r * c1} width={c1} height={c1}
            fill={isObject(r, k) ? ink.object : ink.background} stroke={ink.grid} strokeWidth=".7" />;
        })}
        <rect x={x0 + c1 - 1} y={y.grid + c1 - 1} width={c1 + 2} height={c1 + 2} fill="none" stroke={ink.trace} strokeWidth="3" />
        <Label x={0} y={y.vectorText} fill={ink.trace}>image[1, 1] = [255, 64, 0]</Label>
        {['R', 'G', 'B'].map((name, i) => <Label key={name} x={1 + (i + 0.5) * cv} y={y.letters} anchor="middle" fill={ink.muted}>{name}</Label>)}
        {RGB.map((value, i) => <Cell key={i} x={1 + i * cv} y={y.vector} w={cv} h={1.8 * fs} value={value} fs={fs}
          stroke={ink.trace} strokeWidth={2} fill={ink.dataFill} />)}
        {1 + 3 * cv + 0.8 * fs + textWidth('C = 3 channels', fs) <= width
          && <Label x={1 + 3 * cv + 0.8 * fs} y={y.vector + 1.2 * fs} fill={ink.muted}>C = 3 channels</Label>}
        <StepArrow id="vl-axes" x={midX} y={y.arrow1} length={2.6 * fs} fs={fs} text="permute(2, 0, 1)" />
        <Label x={0} y={y.title2} weight={600}>CHW, shape [3, 4, 6]</Label>
        {['R, c = 0', 'G, c = 1', 'B, c = 2'].map((name, i) => <Label key={name} x={planeX(i)} y={y.planeName} fill={ink.muted}>{name}</Label>)}
        {[0, 1, 2].map(i => <Plane key={i} x={planeX(i)} y={y.planes} cp={cp} channel={i} />)}
        {RGB.map((value, i) => <g key={i}>
          <Label x={planeX(i)} y={y.planeValue} fill={ink.trace}>{`[${i}, 1, 1]`}</Label>
          <Label x={planeX(i)} y={y.planeValue + 1.3 * fs} fill={ink.trace}>{`= ${value}`}</Label>
        </g>)}
        <StepArrow id="vl-axes" x={midX} y={y.arrow2} length={2.6 * fs} fs={fs} text="unsqueeze(0)" />
        <Label x={0} y={y.title3} weight={600}>NCHW, shape [1, 3, 4, 6]</Label>
        <rect x={1} y={y.batchBox} width={Math.min(width - 2, 3 * plane + 2 * gap + 0.8 * fs)} height={y.batchEnd - y.batchBox}
          fill="none" stroke={ink.data} strokeWidth="1.6" strokeDasharray="6 4" />
        <Label x={0.6 * fs} y={y.batchName} fill={ink.data}>n = 0, the only batch item</Label>
        {[0, 1, 2].map(i => <Plane key={i} x={planeX(i) + 0.4 * fs} y={y.batchPlanes} cp={cp} channel={i} traced={false} />)}
      </>;
    }}</Canvas>;
}

/* ============================================================ §1 · channel order and scaling */

const orderRows = [
  { title: 'decoded by OpenCV: BGR, uint8', names: ['B', 'G', 'R'], values: [0, 64, 255], kind: 'data' },
  { title: 'cvtColor swaps B and R: RGB', names: ['R', 'G', 'B'], values: [255, 64, 0], kind: 'data', cross: true },
  { title: 'float32, ÷ 255', names: ['R', 'G', 'B'], values: [1, 64 / 255, 0], kind: 'float' },
  { title: 'normalize: (v − 0.5) / 0.25', names: ['R', 'G', 'B'], values: [2, (64 / 255 - 0.5) / 0.25, -2], kind: 'float' },
];

function orderLayout(width, fs) {
  const cw = Math.min(5.5 * fs, textWidth('−0.996', fs) + 1.2 * fs);
  const gap = 0.5 * fs;
  const rows = [];
  let at = 0.4 * fs;
  orderRows.forEach((row, i) => {
    const r = {};
    if (i === 0) { r.title = at + fs; at += 1.6 * fs; } else {
      r.title = at + 1.1 * fs; at += 1.6 * fs;
      r.bandTop = at; at += 2.2 * fs; r.bandBottom = at;
    }
    r.letters = at + 1.0 * fs; at += 1.4 * fs;
    r.cells = at; at += 1.9 * fs + 0.3 * fs;
    rows.push(r);
  });
  return { cw, gap, rows, height: at + 0.3 * fs };
}

export function ChannelOrderFigure() {
  return <Canvas label="One pixel through four steps: OpenCV decodes it as B 0, G 64, R 255; cvtColor swaps the outer channels to R 255, G 64, B 0; float32 division by 255 gives 1, 0.251, 0; normalization with mean 0.5 and standard deviation 0.25 gives 2, minus 0.996, minus 2."
    layout={orderLayout}>{({ fs, L }) => {
      const { cw, gap, rows } = L;
      const cx = i => 1 + i * (cw + gap) + cw / 2;
      return <>
        {orderRows.map((row, i) => {
          const r = rows[i];
          const float = row.kind === 'float';
          return <g key={i}>
            <Label x={0} y={r.title} weight={i === 0 ? 600 : undefined} fill={i === 0 ? ink.text : ink.text}>{i === 0 ? row.title : `→ ${row.title}`}</Label>
            {i > 0 && [0, 1, 2].map(k => {
              const from = row.cross ? 2 - k : k;
              return <line key={k} x1={cx(from)} y1={r.bandTop + 0.2 * fs} x2={cx(k)} y2={r.bandBottom - 0.1 * fs}
                stroke={ink.axis} strokeWidth="1.6" />;
            })}
            {row.names.map((name, k) => <Label key={k} x={cx(k)} y={r.letters} anchor="middle" fill={ink.muted}>{name}</Label>)}
            {row.values.map((value, k) => <Cell key={k} x={1 + k * (cw + gap)} y={r.cells} w={cw} h={1.9 * fs} fs={fs}
              value={round(value, 3)} stroke={float ? ink.computed : ink.data}
              fill={i === 3 ? signFill(value) : float ? ink.computedFill : ink.dataFill} />)}
          </g>;
        })}
      </>;
    }}</Canvas>;
}

/* ============================================================ §3 · pixel-edge coordinates */

function edgeLayout(width, fs) {
  const gutter = textWidth('4', fs) + 0.9 * fs;
  const c = Math.min(3.8 * fs, (width - gutter - 0.9 * fs) / W);
  const corner = Math.max(12, Math.min(fs, (c - 8) / (5 * 0.62)));
  const y = {};
  let at = 1.1 * fs;
  y.ticks = at; at += 0.7 * fs;
  y.grid = at; at += H * c + 1.6 * fs;
  y.box = at; at += 1.5 * fs;
  y.slice = at; at += 0.6 * fs;
  return { gutter, c, corner, y, height: at };
}

export function PixelEdgeFigure() {
  return <Canvas label="The 6 by 4 image with column edges numbered 0 to 6 along the top and row edges 0 to 4 down the side. The object box runs from corner x1, y1 = 1, 1 to corner x2, y2 = 4, 3, and covers exactly the pixels of the slice image[1:3, 1:4]."
    layout={edgeLayout}>{({ fs, L }) => {
      const { gutter, c, corner, y } = L;
      const X = e => gutter + e * c;
      const Y = e => y.grid + e * c;
      return <>
        {Array.from({ length: H * W }, (_, i) => {
          const r = Math.floor(i / W), k = i % W;
          return <rect key={i} x={X(k)} y={Y(r)} width={c} height={c} fill={isObject(r, k) ? ink.object : ink.background} stroke={ink.grid} strokeWidth=".7" />;
        })}
        {Array.from({ length: W + 1 }, (_, e) => <g key={e}>
          <line x1={X(e)} x2={X(e)} y1={y.grid - 0.45 * fs} y2={y.grid} stroke={ink.axis} strokeWidth="1.2" />
          <Label x={X(e)} y={y.ticks} anchor="middle" fill={ink.muted}>{e}</Label>
        </g>)}
        {Array.from({ length: H + 1 }, (_, e) => <g key={e}>
          <line x1={gutter - 0.35 * fs} x2={gutter} y1={Y(e)} y2={Y(e)} stroke={ink.axis} strokeWidth="1.2" />
          <Label x={gutter - 0.55 * fs} y={Y(e) + 0.36 * fs} anchor="end" fill={ink.muted}>{e}</Label>
        </g>)}
        <rect x={X(1)} y={Y(1)} width={3 * c} height={2 * c} fill="none" stroke={ink.data} strokeWidth="3" />
        <circle cx={X(1)} cy={Y(1)} r="4.5" fill={ink.data} />
        <circle cx={X(4)} cy={Y(3)} r="4.5" fill={ink.data} />
        <Label x={X(1) - 0.2 * fs} y={Y(0) + 0.42 * c + 0.36 * corner} anchor="end" fill={ink.data} size={corner}>x₁,y₁</Label>
        <Label x={X(4) + 0.2 * fs} y={Y(3) + 0.58 * c + 0.36 * corner} fill={ink.data} size={corner}>x₂,y₂</Label>
        <Label x={0} y={y.box} fill={ink.data}>box [x₁, y₁, x₂, y₂] = [1, 1, 4, 3]</Label>
        <Label x={0} y={y.slice} fill={ink.muted}>pixels image[1:3, 1:4]</Label>
      </>;
    }}</Canvas>;
}

/* ============================================================ §4 · resampling a class mask */

/* Values from OpenCV 5.0.0 cv2.resize of the row [0, 0, 2, 2] to length 8 (torchvision
 * 0.21.0 v2.Resize gives the same three rows): INTER_LINEAR on float32, INTER_LINEAR
 * on uint8, and INTER_NEAREST. */
const maskRows = [
  { title: 'source mask, 4 pixels', values: [0, 0, 2, 2], span: 2 },
  { title: 'bilinear, float32', values: [0, 0, 0, 0.5, 1.5, 2, 2, 2], span: 1 },
  { title: 'bilinear, stored as uint8', values: [0, 0, 0, 1, 2, 2, 2, 2], span: 1 },
  { title: 'nearest neighbor', values: [0, 0, 0, 0, 2, 2, 2, 2], span: 1 },
];

function maskLayout(width, fs) {
  const c = Math.min(3 * fs, (width - 2) / 8);
  const rows = [];
  let at = 0;
  maskRows.forEach(() => { const r = {}; r.title = at + 1.2 * fs; at += 1.6 * fs; r.cells = at; at += 1.9 * fs + 0.5 * fs; rows.push(r); });
  return { c, rows, height: at };
}

export function MaskResampleFigure() {
  return <Canvas label="A class mask row 0, 0, 2, 2 resized to eight pixels. Bilinear in float32 gives 0, 0, 0, 0.5, 1.5, 2, 2, 2; bilinear stored as uint8 gives 0, 0, 0, 1, 2, 2, 2, 2, inventing class 1; nearest neighbour gives 0, 0, 0, 0, 2, 2, 2, 2."
    layout={maskLayout}>{({ fs, L }) => {
      const { c, rows } = L;
      return <>
        {maskRows.map((row, i) => <g key={i}>
          <Label x={0} y={rows[i].title} weight={i === 0 ? 600 : undefined}>{row.title}</Label>
          {row.values.map((value, k) => {
            const invented = value !== 0 && value !== 2;
            return <Cell key={k} x={1 + k * row.span * c} y={rows[i].cells} w={row.span * c} h={1.9 * fs} fs={fs} value={round(value, 2)}
              stroke={invented ? ink.invalid : ink.data} dash={invented ? '4 3' : undefined} strokeWidth={invented ? 2 : 1.2}
              fill={invented ? ink.invalidFill : value === 2 ? ink.dataFill : ink.background} color={invented ? ink.invalid : ink.text} />;
          })}
        </g>)}
      </>;
    }}</Canvas>;
}

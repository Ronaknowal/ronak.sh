import { Box, Canvas, Cut, Label, Markers, boxSize, ink, textWidth } from './TensorShared.jsx';

/* Static drawings of the tensor-contract lesson, in reading order:
 *   AffineTensorFigure  §1  X × W + b → Ŷ, then Ŷ − Y → R → L, drawn as grids to scale
 *   PullbackFigure      §3  G pulled back to X, W and b, each gradient in its parameter's shape
 *   StorageGraphFigure  §4  tensor objects point to storage and, separately, to grad_fn
 *   DeviceDtypeFigure   §6  a CPU leaf through cuda and through two dtype conversions
 * Grids and flows are laid out in CSS pixels from the measured width and label size fs.
 * The flow helpers are shared with the broadcast investigation. */

/* ------------------------------------------------------------ cell styles */

export const cellStyle = {
  data: { stroke: ink.data, fill: ink.dataFill },
  param: { stroke: ink.param, fill: ink.paramFill },
  computed: { stroke: ink.computed, fill: ink.computedFill },
  grad: { stroke: ink.grad, fill: '#22150d' },
  ghost: { stroke: ink.dim, fill: 'none', dash: '4 3' },
  faded: { stroke: ink.dim, fill: '#141414' },
};

/* ------------------------------------------------------------ flow of grids and operators */

/** A grid of rows × cols cells of size c with its name above. `style(r, k)` picks a
 * cell style, `text(r, k)` an optional printed value, `trace` outlines cells in white:
 * { row }, { col } or { cells: [[r, k], …] }. `offset` lowers the body (in px). */
export function gridItem({ label, colour, rows, cols, c, style, text, textColour, trace, offset = 0 }, fs) {
  const w = Math.max(cols * c, textWidth(label, fs));
  return { kind: 'grid', label, colour, rows, cols, c, style, text, textColour, trace, offset, w, body: offset + rows * c };
}
/** An operator symbol between grids. */
export const opItem = (symbol, fs) => ({ kind: 'op', symbol, w: textWidth(symbol, fs) + 0.9 * fs, body: 0 });
/** Lines from each of `rows` rows (cell size c) converging on the middle of a strip at `to` px. */
export const collapseItem = (label, rows, c, to, fs) => ({ kind: 'collapse', label, rows, c, to, w: Math.max(3.2 * fs, textWidth(label, fs)), body: rows * c });
export const BREAK = { kind: 'break' };

/** Place items left to right, wrapping before an item (or before an operator and
 * its operand) that would pass the width. Bodies of one line share a top edge. */
export function flowLayout(items, W, fs) {
  const gapX = 0.5 * fs, labelH = 1.6 * fs, gapY = 1.2 * fs;
  const lines = [];
  let line = [], x = 0;
  const push = () => { if (line.length) lines.push(line); line = []; x = 0; };
  items.forEach((item, index) => {
    if (item.kind === 'break') { push(); return; }
    let need = item.w;
    const next = items[index + 1];
    if ((item.kind === 'op' || item.kind === 'collapse') && next && next.kind !== 'break') need += gapX + next.w;
    if (line.length && x + need > W) push();
    line.push({ ...item, x });
    x += item.w + gapX;
  });
  push();
  let y = 0;
  const placed = lines.map(row => {
    const body = Math.max(fs, ...row.map(item => item.body));
    const out = { items: row, bodyTop: y + labelH, body };
    y += labelH + body + gapY;
    return out;
  });
  return { lines: placed, height: Math.max(0, y - gapY) + 4 };
}

function GridCells({ item, x, y, fs }) {
  const { rows, cols, c, style, text, textColour, trace } = item;
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < cols; k += 1) {
      const s = style(r, k);
      cells.push(<rect key={`c${r}-${k}`} x={x + k * c + 1} y={y + r * c + 1} width={c - 2} height={c - 2}
        fill={s.fill} stroke={s.stroke} strokeWidth="1.3" strokeDasharray={s.dash} />);
      if (text) {
        cells.push(<Label key={`t${r}-${k}`} x={x + (k + 0.5) * c} y={y + (r + 0.5) * c + 0.35 * fs} anchor="middle"
          fill={textColour ? textColour(r, k) : ink.text}>{text(r, k)}</Label>);
      }
    }
  }
  const outlines = [];
  if (trace?.row !== undefined) outlines.push([x - 1, y + trace.row * c - 1, cols * c + 2, c + 2]);
  if (trace?.col !== undefined) outlines.push([x + trace.col * c - 1, y - 1, c + 2, rows * c + 2]);
  (trace?.cells || []).forEach(([r, k]) => outlines.push([x + k * c - 1, y + r * c - 1, c + 2, c + 2]));
  return <g>
    {cells}
    {outlines.map(([ox, oy, ow, oh], index) => <rect key={`o${index}`} x={ox} y={oy} width={ow} height={oh} fill="none" stroke={ink.trace} strokeWidth="2.5" />)}
  </g>;
}

/** Draw a flowLayout at vertical offset `top`. */
export function Flow({ layout, fs, top = 0, markerId }) {
  return <g>{layout.lines.map((row, li) => row.items.map((item, ii) => {
    const key = `${li}-${ii}`;
    const bodyTop = top + row.bodyTop;
    if (item.kind === 'grid') {
      const gx = item.x + (item.w - item.cols * item.c) / 2;
      return <g key={key}>
        <Label x={item.x + item.w / 2} y={bodyTop + item.offset - 0.5 * fs} anchor="middle" fill={item.colour}>{item.label}</Label>
        <GridCells item={item} x={gx} y={bodyTop + item.offset} fs={fs} />
      </g>;
    }
    if (item.kind === 'collapse') {
      const x1 = item.x + 0.2 * fs, x2 = item.x + item.w - 0.2 * fs;
      const yEnd = bodyTop + item.to;
      return <g key={key}>
        <Label x={item.x + item.w / 2} y={bodyTop - 0.5 * fs} anchor="middle" fill={ink.grad}>{item.label}</Label>
        {Array.from({ length: item.rows }, (_, r) => <line key={r} x1={x1} y1={bodyTop + (r + 0.5) * item.c} x2={x2} y2={yEnd}
          stroke={ink.grad} strokeWidth="1.8" strokeDasharray="5 3" markerEnd={markerId ? `url(#${markerId}-grad)` : undefined} />)}
      </g>;
    }
    return <Label key={key} x={item.x + item.w / 2} y={bodyTop + row.body / 2 + 0.35 * fs} anchor="middle" fill={ink.text}>{item.symbol}</Label>;
  }))}</g>;
}

/* ------------------------------------------------------------ §1 the affine layer as tensors */

const B = 3, F = 2, O = 2;

function affineItems(fs) {
  const c = 1.9 * fs;
  const traced = 1;
  const g = (spec) => gridItem({ c, ...spec }, fs);
  return [
    g({ label: 'X [B,F]', colour: ink.data, rows: B, cols: F, style: () => cellStyle.data, trace: { row: traced } }),
    opItem('×', fs),
    g({ label: 'W [F,O]', colour: ink.param, rows: F, cols: O, style: () => cellStyle.param, trace: { col: 0 } }),
    opItem('+', fs),
    g({ label: 'b [O]', colour: ink.param, rows: B, cols: O, style: r => (r === 0 ? cellStyle.param : cellStyle.ghost) }),
    opItem('→', fs),
    g({ label: 'Ŷ [B,O]', colour: ink.computed, rows: B, cols: O, style: () => cellStyle.computed, trace: { cells: [[traced, 0]] } }),
    BREAK,
    g({ label: 'Ŷ [B,O]', colour: ink.computed, rows: B, cols: O, style: () => cellStyle.computed, trace: { row: traced } }),
    opItem('−', fs),
    g({ label: 'Y [B,O]', colour: ink.data, rows: B, cols: O, style: () => cellStyle.data, trace: { row: traced } }),
    opItem('→', fs),
    g({ label: 'R [B,O]', colour: ink.computed, rows: B, cols: O, style: () => cellStyle.computed, trace: { row: traced } }),
    opItem('→', fs),
    g({ label: 'L: ΣR² ÷ 2BO', colour: ink.computed, rows: 1, cols: 1, offset: c, style: () => cellStyle.computed }),
  ];
}

export function AffineTensorFigure() {
  const describe = 'The affine layer drawn as grids to scale, with B = 3 observations, F = 2 features and O = 2 outputs. First line: X, 3 rows by 2 columns, times W, 2 by 2, plus b, one row of 2 whose two dashed copies stand for its reuse down the other rows, gives the prediction Ŷ, 3 by 2. Row 2 of X and column 1 of W are outlined: together they make the outlined cell of Ŷ, summing over the shared F axis. Second line: Ŷ minus the target Y, both 3 by 2, gives the residual R, 3 by 2, and summing R squared and dividing by 2 × B × O reduces it to the scalar loss L. Row 2 stays outlined in Ŷ, Y and R: each prediction row is compared with the target row of the same observation.';
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => flowLayout(affineItems(fs), W - 2, fs).height}>{({ width: W, fs }) => {
    const layout = flowLayout(affineItems(fs), W - 2, fs);
    return <g transform="translate(1 0)"><Flow layout={layout} fs={fs} /></g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ §3 pullback shapes */

function pullbackItems(fs) {
  const c = 1.9 * fs;
  const g = (spec) => gridItem({ c, ...spec }, fs);
  const grad = () => cellStyle.grad;
  return [
    g({ label: 'G [B,O]', colour: ink.grad, rows: B, cols: O, style: grad }),
    opItem('×', fs),
    g({ label: 'Wᵀ [O,F]', colour: ink.param, rows: O, cols: F, style: () => cellStyle.param }),
    opItem('→', fs),
    g({ label: '∂L/∂X [B,F]', colour: ink.grad, rows: B, cols: F, style: grad }),
    BREAK,
    g({ label: 'Xᵀ [F,B]', colour: ink.data, rows: F, cols: B, style: () => cellStyle.data }),
    opItem('×', fs),
    g({ label: 'G [B,O]', colour: ink.grad, rows: B, cols: O, style: grad }),
    opItem('→', fs),
    g({ label: '∂L/∂W [F,O]', colour: ink.grad, rows: F, cols: O, style: grad }),
    BREAK,
    g({ label: 'G [B,O]', colour: ink.grad, rows: B, cols: O, style: grad }),
    collapseItem('Σ over B', B, c, 1.5 * c, fs),
    g({ label: '∂L/∂b [O]', colour: ink.grad, rows: 1, cols: O, offset: c, style: grad }),
  ];
}

export function PullbackFigure() {
  const describe = 'Three pullbacks from the incoming derivative G, a 3 by 2 grid in orange. First line: G times W transposed, 2 by 2, gives ∂L/∂X, 3 by 2, the shape of X. Second line: X transposed, 2 by 3, times G gives ∂L/∂W, 2 by 2, the shape of W. Third line: the three rows of G are summed down the batch axis, drawn as three dashed lines converging on one strip, giving ∂L/∂b, one row of 2, the shape of b.';
  return <Canvas label={describe} maxWidth={720} height={(W, fs) => flowLayout(pullbackItems(fs), W - 2, fs).height}>{({ width: W, fs }) => {
    const layout = flowLayout(pullbackItems(fs), W - 2, fs);
    return <g transform="translate(1 0)"><Markers id="tb-pull" /><Flow layout={layout} fs={fs} markerId="tb-pull" /></g>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ §4 storage versus graph */

const tensorRows = [
  { name: 'p', sub: 'MulBackward0', buffer: 0, graph: 'op' },
  { name: 'p.detach()', sub: 'no grad_fn', buffer: 0, graph: null },
  { name: 'p.clone()', sub: 'CloneBackward0', buffer: 1, graph: 'p' },
  { name: 'p.detach().clone()', sub: 'no grad_fn', buffer: 2, graph: null },
];

function storageLayout(W, fs) {
  const channel = 2.4 * fs;
  const tensorBox = boxSize(['p.detach().clone()', 'CloneBackward0'], fs);
  const opBox = boxSize(['w × x'], fs);
  const bufferW = Math.max(textWidth('storage', fs), boxSize(['6.0'], fs).w + 0.4 * fs);
  const gap = Math.max(2.4 * fs, Math.min(5 * fs, W - channel - tensorBox.w - bufferW - 2));
  const x0 = channel;
  const xb = x0 + tensorBox.w + gap;
  const headY = 1.1 * fs;
  const opY = headY + 0.9 * fs;
  const rowGap = 1.1 * fs;
  const first = opY + opBox.h + 1.6 * fs;
  const ys = tensorRows.map((_, index) => first + index * (tensorBox.h + rowGap));
  return { channel, tensorBox, opBox, bufferW, x0, xb, headY, opY, ys, height: ys[3] + tensorBox.h + 4 };
}

export function StorageGraphFigure() {
  const describe = 'Four tensor objects made from the product p = w × x, drawn as name boxes. Solid grey arrows point from each object to its storage: p and p.detach() both point to buffer A, p.clone() to its own buffer B and p.detach().clone() to its own buffer C, each holding 6.0. Dashed orange arrows show grad_fn edges, the route backward takes: p points back to the multiplication w × x, and p.clone() points back to p. p.detach() and p.detach().clone() have no grad_fn edge. The two kinds of arrow answer two separate questions.';
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => storageLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = storageLayout(W, fs);
    const { tensorBox: tb, opBox, x0, xb, ys } = L;
    const mid = index => ys[index] + tb.h / 2;
    const buffers = [
      { name: 'A', top: ys[0], bottom: ys[1] + tb.h },
      { name: 'B', top: ys[2], bottom: ys[2] + tb.h },
      { name: 'C', top: ys[3], bottom: ys[3] + tb.h },
    ];
    const opX = x0;
    const lane = L.channel * 0.45;
    return <>
      <Markers id="tb-store" />
      <Label x={x0} y={L.headY} fill={ink.muted}>tensor object</Label>
      <Label x={xb} y={L.headY} fill={ink.muted}>storage</Label>
      <Box x={opX} y={L.opY} w={opBox.w} h={opBox.h} lines={['w × x']} fs={fs} />
      {/* grad_fn edges */}
      <line x1={opX + opBox.w / 2} x2={opX + opBox.w / 2} y1={ys[0] - 2} y2={L.opY + opBox.h + 3}
        stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#tb-store-grad)" />
      <polyline points={`${x0 - 2},${mid(2)} ${lane},${mid(2)} ${lane},${mid(0)}`} fill="none" stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" />
      <line x1={lane} x2={x0 - 3} y1={mid(0)} y2={mid(0)} stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#tb-store-grad)" />
      {/* storage pointers */}
      {tensorRows.map((row, index) => <line key={`s${index}`} x1={x0 + tb.w + 2} x2={xb - 3} y1={mid(index)} y2={mid(index)}
        stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#tb-store-fwd)" />)}
      {tensorRows.map((row, index) => <Box key={row.name} x={x0} y={ys[index]} w={tb.w} h={tb.h} fs={fs}
        stroke={row.graph ? ink.computed : ink.dim} fill={row.graph ? ink.computedFill : ink.ground}
        lines={[[row.name, ink.text], [row.sub, row.graph ? ink.grad : ink.muted]]} />)}
      {buffers.map(buffer => <Box key={buffer.name} x={xb} y={buffer.top} w={L.bufferW} h={buffer.bottom - buffer.top} fs={fs}
        stroke={ink.op} fill="#151515" lines={[buffer.name, ['6.0', ink.muted]]} />)}
    </>;
  }}</Canvas>;
}

/* ------------------------------------------------------------ §6 device and dtype boundaries */

function deviceLayout(W, fs) {
  const leaf = boxSize(['a = [2, −3] float32', 'cpu · leaf', 'grad [4, −6] on cpu'], fs);
  const gpu = boxSize(['a.to("cuda")', 'on cuda:0', 'ToCopyBackward0'], fs);
  const loss = boxSize(['L = 13', 'on cuda:0'], fs);
  const colW = Math.max(leaf.w, gpu.w, loss.w);
  const y1 = 1.7 * fs;
  const lane = y1 + leaf.h + 2.3 * fs;
  const y2 = lane + 2.1 * fs;
  const y3 = y2 + gpu.h + 2.6 * fs;
  const dtypeHead = y3 + loss.h + 3 * fs;
  const a2 = boxSize(['a  float32 leaf'], fs);
  const f64 = boxSize(['.to(torch.float64)', 'ToCopyBackward0', 'grad back to a: [4, −6]'], fs);
  const i64 = boxSize(['.to(torch.int64)', '[2, −3], no grad_fn', 'requires_grad False'], fs);
  const indent = 3.4 * fs;
  const ya = dtypeHead + 0.9 * fs;
  const yf = ya + a2.h + 1.6 * fs;
  const yi = yf + f64.h + 1.4 * fs;
  return { leaf, gpu, loss, colW, y1, y2, y3, lane, dtypeHead, a2, f64, i64, indent, ya, yf, yi, height: yi + i64.h + 4 };
}

export function DeviceDtypeFigure() {
  const describe = 'Top: a CPU leaf a = [2, −3], float32, requires gradients. a.to("cuda") makes a copy on cuda:0 whose grad_fn is ToCopyBackward0; squaring and summing on the GPU gives L = 13. A dashed orange path returns from L to the leaf: the gradient [4, −6] arrives on the CPU, where the leaf lives. Bottom: the same leaf converted twice. .to(torch.float64) keeps a grad_fn, so a gradient flows back to a. .to(torch.int64) gives [2, −3] with no grad_fn and requires_grad False: the edge is cut.';
  return <Canvas label={describe} maxWidth={620} height={(W, fs) => deviceLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = deviceLayout(W, fs);
    const ox = 1.6 * fs;
    const cx = ox + L.colW / 2;
    const leafX = cx - L.leaf.w / 2, gpuX = cx - L.gpu.w / 2, lossX = cx - L.loss.w / 2;
    const back = 0.5 * fs;
    const elbowX = 1.3 * fs, returnX = 0.5 * fs;
    const childX = L.indent;
    const fMid = L.yf + L.f64.h / 2, iMid = L.yi + L.i64.h / 2;
    return <>
      <Markers id="tb-dev" />
      <Label x={W - 2} y={1.15 * fs} anchor="end" fill={ink.muted}>CPU</Label>
      <line x1={0} x2={W} y1={L.lane} y2={L.lane} stroke={ink.dim} strokeWidth="1.2" strokeDasharray="6 5" />
      <Label x={W - 2} y={L.lane + 1.25 * fs} anchor="end" fill={ink.muted}>GPU cuda:0</Label>
      <line x1={cx} x2={cx} y1={L.y1 + L.leaf.h + 2} y2={L.y2 - 3} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#tb-dev-fwd)" />
      <Label x={cx + 0.7 * fs} y={L.y1 + L.leaf.h + 1.4 * fs} fill={ink.muted}>.to("cuda")</Label>
      <line x1={cx} x2={cx} y1={L.y2 + L.gpu.h + 2} y2={L.y3 - 3} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#tb-dev-fwd)" />
      <Label x={cx + 0.7 * fs} y={(L.y2 + L.gpu.h + L.y3) / 2 + 0.35 * fs} fill={ink.muted}>.square().sum()</Label>
      <polyline points={`${lossX - 2},${L.y3 + L.loss.h / 2} ${back},${L.y3 + L.loss.h / 2} ${back},${L.y1 + L.leaf.h / 2}`}
        fill="none" stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" />
      <line x1={back} x2={leafX - 3} y1={L.y1 + L.leaf.h / 2} y2={L.y1 + L.leaf.h / 2} stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#tb-dev-grad)" />
      <Box x={leafX} y={L.y1} w={L.leaf.w} h={L.leaf.h} fs={fs} stroke={ink.param} fill={ink.paramFill}
        lines={[['a = [2, −3] float32', ink.param], 'cpu · leaf', ['grad [4, −6] on cpu', ink.grad]]} />
      <Box x={gpuX} y={L.y2} w={L.gpu.w} h={L.gpu.h} fs={fs} stroke={ink.computed} fill={ink.computedFill}
        lines={['a.to("cuda")', 'on cuda:0', ['ToCopyBackward0', ink.grad]]} />
      <Box x={lossX} y={L.y3} w={L.loss.w} h={L.loss.h} fs={fs} stroke={ink.computed} fill={ink.computedFill}
        lines={['L = 13', 'on cuda:0']} />

      <Label x={0} y={L.dtypeHead} fill={ink.muted}>the same leaf, two dtype conversions</Label>
      <Box x={0} y={L.ya} w={L.a2.w} h={L.a2.h} fs={fs} stroke={ink.param} fill={ink.paramFill} lines={[['a  float32 leaf', ink.param]]} />
      <polyline points={`${elbowX},${L.ya + L.a2.h + 2} ${elbowX},${iMid} ${childX - 3},${iMid}`} fill="none" stroke={ink.axis} strokeWidth="1.8" />
      <line x1={elbowX} x2={childX - 3} y1={fMid} y2={fMid} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#tb-dev-fwd)" />
      <polyline points={`${childX - 2},${fMid + 0.55 * fs} ${returnX},${fMid + 0.55 * fs} ${returnX},${L.ya + L.a2.h + 3}`}
        fill="none" stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#tb-dev-grad)" />
      <Cut x={(elbowX + childX) / 2} y={iMid} size={0.45 * fs} />
      <Box x={childX} y={L.yf} w={L.f64.w} h={L.f64.h} fs={fs} stroke={ink.computed} fill={ink.computedFill}
        lines={['.to(torch.float64)', ['ToCopyBackward0', ink.grad], ['grad back to a: [4, −6]', ink.grad]]} />
      <Box x={childX} y={L.yi} w={L.i64.w} h={L.i64.h} fs={fs} stroke={ink.dim} dash="5 4"
        lines={['.to(torch.int64)', ['[2, −3], no grad_fn', ink.muted], ['requires_grad False', ink.muted]]} />
    </>;
  }}</Canvas>;
}

import { Canvas, Label, Lines, Markers, ink, round, textWidth, wrap } from './PyTorchShared.jsx';
import { forwardTrace as T } from './pytorch-models.js';

/* ============================================================ §1 · the forward pass as blocks */

function forwardLayout(W, fs) {
  const gutter = textWidth('114', fs) + 8;
  const sc = textWidth('−2.247', fs) + 0.6 * fs;
  const sh = 1.7 * fs;
  const yc = textWidth('y', fs) + 0.8 * fs;
  const gap = 0.8 * fs;
  const times = textWidth('×', fs) + fs;
  const plus1 = textWidth('+ b₁, ReLU', fs) + fs;
  const plus2 = textWidth('+ b₂', fs) + fs;
  const wideCell = (W - gutter - times - plus1 - 4) / 37;
  const scoresW = 3 * sc + gap + yc + gap + sc;
  const wide = wideCell >= 10 && gutter + 15 * Math.min(16, wideCell) + times + plus2 + scoresW <= W;
  const c = wide ? Math.min(16, wideCell) : Math.min(16, (W - gutter - 4) / 13);
  const showLoss = gutter + scoresW <= W - 2;
  return { gutter, sc, sh, yc, gap, times, plus1, plus2, wide, c, showLoss };
}

function grid({ x, y, rows, cols, c, stroke, fill, cellStyle, traceRow, traceCol }) {
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < cols; k += 1) {
      const style = cellStyle ? cellStyle(r, k) : { stroke, fill };
      cells.push(<rect key={`${r}-${k}`} x={x + k * c + 1} y={y + r * c + 1} width={c - 2} height={c - 2}
        fill={style.fill} stroke={style.stroke} strokeWidth="1" strokeDasharray={style.dash} />);
    }
  }
  return <g>
    {cells}
    {traceRow !== undefined && <rect x={x - 1} y={y + traceRow * c - 1} width={cols * c + 2} height={c + 2} fill="none" stroke={ink.trace} strokeWidth="2.5" />}
    {traceCol !== undefined && <rect x={x + traceCol * c - 1} y={y - 1} width={c + 2} height={rows * c + 2} fill="none" stroke={ink.trace} strokeWidth="2.5" />}
  </g>;
}

const reluStyle = (r, k) => (T.reluOn[r][k]
  ? { stroke: ink.computed, fill: ink.computedFill }
  : { stroke: ink.dim, fill: 'none', dash: '3 2' });

function Scores({ x, y, L, fs }) {
  const { sc, sh, yc, gap } = L;
  const xy = x + 3 * sc + gap;
  const xl = xy + yc + gap;
  return <g>
    <Label x={x} y={y - 0.45 * fs} fill={ink.computed}>S [B, 3]</Label>
    <Label x={xy + yc / 2} y={y - 0.45 * fs} anchor="middle" fill={ink.data}>y</Label>
    {L.showLoss && <Label x={xl + sc / 2} y={y - 0.45 * fs} anchor="middle" fill={ink.computed}>loss</Label>}
    {T.logits.map((row, r) => <g key={r}>
      {row.map((value, k) => <g key={k}>
        <rect x={x + k * sc + 1} y={y + r * sh + 1} width={sc - 2} height={sh - 2} fill={ink.computedFill}
          stroke={k === T.labels[r] ? ink.data : ink.computed} strokeWidth={k === T.labels[r] ? 2 : 1} />
        <Label x={x + (k + 0.5) * sc} y={y + r * sh + 1.15 * fs} anchor="middle" fill={r === T.traced ? ink.trace : ink.text}>{round(value, 3)}</Label>
      </g>)}
      <rect x={xy + 1} y={y + r * sh + 1} width={yc - 2} height={sh - 2} fill={ink.dataFill} stroke={ink.data} strokeWidth="1" />
      <Label x={xy + yc / 2} y={y + r * sh + 1.15 * fs} anchor="middle" fill={ink.data}>{T.labels[r]}</Label>
      {L.showLoss && <Label x={xl + sc / 2} y={y + r * sh + 1.15 * fs} anchor="middle" fill={ink.computed}>{T.rowLosses[r].toFixed(3)}</Label>}
    </g>)}
    <rect x={x - 1} y={y + T.traced * sh - 1} width={3 * sc + 2} height={sh + 2} fill="none" stroke={ink.trace} strokeWidth="2.5" />
  </g>;
}

function forwardHeight(W, fs) {
  const L = forwardLayout(W, fs);
  const { c, sh } = L;
  if (L.wide) {
    const stage1 = 1.6 * fs + 13 * c;
    const stage2 = 2.4 * fs + 1.6 * fs + Math.max(12 * c, 4 * sh);
    return stage1 + stage2 + 2.4 * fs + 6;
  }
  const label = 1.7 * fs;
  return label + 4 * c + label + 13 * c + label + 4 * c + label + 12 * c + label + 4 * sh + 2.4 * fs + 8;
}

export function ForwardPassFigure() {
  const describe = 'The classifier\'s forward pass for four Wine training rows, drawn as blocks of cells. X is 4 rows by 13 standardized measurements. It multiplies W1, 13 rows by 12 columns, and after adding b1 and applying ReLU gives H, 4 by 12, where dashed cells are zeros. H multiplies W2, 12 by 3, and after b2 gives the logits S, 4 by 3. Each row of S meets its integer label in y; the four row losses 1.478, 2.202, 1.184 and 3.056 average to the scalar loss 1.98. Row 114 is traced: its logits are −0.377, −1.877, −0.606 and its label is 1.';
  return <Canvas label={describe} maxWidth={760} height={forwardHeight}>{({ width: W, fs }) => {
    const L = forwardLayout(W, fs);
    const { c, gutter, sh } = L;
    const tracer = (y, rowH) => <Label x={gutter - 6} y={y + T.traced * rowH + rowH / 2 + 0.35 * fs} anchor="end" fill={ink.trace}>{T.rowIds[T.traced]}</Label>;
    const lossText = `L = mean of the ${L.showLoss ? '' : 'four '}row losses = ${round(T.loss, 3)}`;
    if (L.wide) {
      const yb = 1.6 * fs;
      const xW1 = gutter + 13 * c + L.times;
      const xH = xW1 + 12 * c + L.plus1;
      const y2 = yb + 13 * c + 2.4 * fs;
      const yb2 = y2 + 1.6 * fs;
      const xW2 = gutter + 12 * c + L.times;
      const xS = xW2 + 3 * c + L.plus2;
      const mid1 = yb + 2 * c;
      const mid2 = yb2 + 2 * c;
      return <>
        <Markers id="pt-fwd" />
        <Label x={gutter} y={fs} fill={ink.data}>X [B, 13]</Label>
        <Label x={xW1} y={fs} fill={ink.param}>W₁ [13, 12]</Label>
        <Label x={xH} y={fs} fill={ink.computed}>H [B, 12]</Label>
        {grid({ x: gutter, y: yb, rows: 4, cols: 13, c, stroke: ink.data, fill: ink.dataFill, traceRow: T.traced })}
        {tracer(yb, c)}
        <Label x={gutter + 13 * c + L.times / 2} y={mid1 + 0.35 * fs} anchor="middle">×</Label>
        {grid({ x: xW1, y: yb, rows: 13, cols: 12, c, stroke: ink.param, fill: ink.paramFill, traceCol: T.tracedUnit })}
        <Label x={xW1 + 12 * c + L.plus1 / 2} y={mid1 - 0.5 * fs} anchor="middle">+ b₁, ReLU</Label>
        <line x1={xW1 + 12 * c + 4} x2={xH - 4} y1={mid1} y2={mid1} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#pt-fwd-fwd)" />
        {grid({ x: xH, y: yb, rows: 4, cols: 12, c, cellStyle: reluStyle, traceRow: T.traced })}

        <Label x={gutter} y={y2 + fs} fill={ink.computed}>H [B, 12]</Label>
        <Label x={xW2} y={y2 + fs} fill={ink.param}>W₂ [12, 3]</Label>
        {grid({ x: gutter, y: yb2, rows: 4, cols: 12, c, cellStyle: reluStyle, traceRow: T.traced })}
        {tracer(yb2, c)}
        <Label x={gutter + 12 * c + L.times / 2} y={mid2 + 0.35 * fs} anchor="middle">×</Label>
        {grid({ x: xW2, y: yb2, rows: 12, cols: 3, c, stroke: ink.param, fill: ink.paramFill, traceCol: T.labels[T.traced] })}
        <Label x={xW2 + 3 * c + L.plus2 / 2} y={mid2 - 0.5 * fs} anchor="middle">+ b₂</Label>
        <line x1={xW2 + 3 * c + 4} x2={xS - 4} y1={mid2} y2={mid2} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#pt-fwd-fwd)" />
        <Scores x={xS} y={yb2} L={L} fs={fs} />
        <Label x={xS} y={yb2 + 4 * sh + 1.5 * fs} fill={ink.computed}>{lossText}</Label>
      </>;
    }
    const label = 1.7 * fs;
    let y = 0;
    const yX = y + label; y = yX + 4 * c;
    const yW1 = y + label; y = yW1 + 13 * c;
    const yH = y + label; y = yH + 4 * c;
    const yW2 = y + label; y = yW2 + 12 * c;
    const yS = y + label; y = yS + 4 * sh;
    const arrow = (from, to) => <line x1={gutter / 2} x2={gutter / 2} y1={from + 3} y2={to - 3} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#pt-fwd-fwd)" />;
    return <>
      <Markers id="pt-fwd" />
      <Label x={gutter} y={yX - 0.45 * fs} fill={ink.data}>X [B, 13]</Label>
      {grid({ x: gutter, y: yX, rows: 4, cols: 13, c, stroke: ink.data, fill: ink.dataFill, traceRow: T.traced })}
      {tracer(yX, c)}
      <Label x={gutter} y={yW1 - 0.45 * fs} fill={ink.param}>× W₁ [13, 12]</Label>
      {grid({ x: gutter, y: yW1, rows: 13, cols: 12, c, stroke: ink.param, fill: ink.paramFill, traceCol: T.tracedUnit })}
      {arrow(yX + 4 * c, yH)}
      <Label x={gutter} y={yH - 0.45 * fs} fill={ink.computed}>+ b₁, ReLU: H [B, 12]</Label>
      {grid({ x: gutter, y: yH, rows: 4, cols: 12, c, cellStyle: reluStyle, traceRow: T.traced })}
      {tracer(yH, c)}
      <Label x={gutter} y={yW2 - 0.45 * fs} fill={ink.param}>× W₂ [12, 3]</Label>
      {grid({ x: gutter, y: yW2, rows: 12, cols: 3, c, stroke: ink.param, fill: ink.paramFill, traceCol: T.labels[T.traced] })}
      {arrow(yH + 4 * c, yS - 1.2 * fs)}
      <Scores x={gutter} y={yS} L={L} fs={fs} />
      {tracer(yS, sh)}
      <Label x={gutter} y={yS + 4 * sh + 1.5 * fs} fill={ink.computed}>{lossText}</Label>
    </>;
  }}</Canvas>;
}

/* ============================================================ §4 · the module ownership tree */

const treeRows = [
  { level: 0, text: 'model: WineClassifier', role: 'module' },
  { level: 1, text: 'hidden: Linear(13 → 12)', role: 'module' },
  { level: 2, text: 'weight [12, 13] · 156', role: 'param' },
  { level: 2, text: 'bias [12] · 12', role: 'param' },
  { level: 1, text: 'output: Linear(12 → 3)', role: 'module' },
  { level: 2, text: 'weight [3, 12] · 36', role: 'param' },
  { level: 2, text: 'bias [3] · 3', role: 'param' },
  { level: 1, text: 'center [13] · 13 · buffer', role: 'buffer' },
  { level: 1, text: 'scale [13] · 13 · buffer', role: 'buffer' },
];
const parents = [null, 0, 1, 1, 0, 4, 4, 0, 0];
const roleInk = { module: [ink.op, ink.ground], param: [ink.param, ink.paramFill], buffer: [ink.computed, ink.computedFill] };

function treeLayout(W, fs) {
  const indent = 1.5 * fs;
  const rowH = 2 * fs;
  const boxH = 1.5 * fs;
  const textRight = Math.max(...treeRows.map(row => row.level * indent + 2 + textWidth(row.text, fs) + 0.8 * fs));
  const bracketA = Math.min(textRight + 0.9 * fs, W - 3.6 * fs);
  const bracketB = bracketA + 2.3 * fs;
  return { indent, rowH, boxH, bracketA, bracketB, height: treeRows.length * rowH + 0.4 * fs };
}

export function ModuleTreeFigure() {
  const describe = 'The WineClassifier module tree. The root owns two Linear submodules, hidden and output, and two buffers, center and scale. hidden owns weight [12, 13] with 156 numbers and bias [12] with 12; output owns weight [3, 12] with 36 and bias [3] with 3. The bracket parameters() collects the four weight and bias leaves, 207 numbers. The bracket state_dict() collects those four plus the two buffers of 13 numbers each.';
  return <Canvas label={describe} maxWidth={640} height={(W, fs) => treeLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = treeLayout(W, fs);
    const rowY = index => index * L.rowH + 0.2 * fs;
    const left = row => row.level * L.indent + 2;
    const mid = index => rowY(index) + L.boxH / 2;
    const bracket = (x, collected, text, colour) => {
      const y1 = mid(collected[0]);
      const y2 = mid(collected[collected.length - 1]);
      return <g>
        <line x1={x} x2={x} y1={y1} y2={y2} stroke={colour} strokeWidth="2" />
        {collected.map(index => <line key={index} x1={x - 0.6 * fs} x2={x} y1={mid(index)} y2={mid(index)} stroke={colour} strokeWidth="2" />)}
        <Label x={x + 1.25 * fs} y={(y1 + y2) / 2} anchor="middle" fill={colour} rotate={-90}>{text}</Label>
      </g>;
    };
    return <>
      {treeRows.map((row, index) => {
        const parent = parents[index];
        if (parent === null) return null;
        const px = left(treeRows[parent]) + 0.6 * fs;
        return <path key={`c${index}`} d={`M${px},${rowY(parent) + L.boxH} V${mid(index)} H${left(row) - 1}`} fill="none" stroke={ink.axis} strokeWidth="1.4" />;
      })}
      {treeRows.map((row, index) => {
        const [stroke, fill] = roleInk[row.role];
        const w = textWidth(row.text, fs) + 0.8 * fs;
        return <g key={index}>
          <rect x={left(row)} y={rowY(index)} width={w} height={L.boxH} rx={row.role === 'module' ? 6 : 2} fill={fill} stroke={stroke}
            strokeWidth="1.5" strokeDasharray={row.role === 'buffer' ? '5 3' : undefined} />
          <Label x={left(row) + 0.4 * fs} y={rowY(index) + 1.08 * fs} fill={stroke}>{row.text}</Label>
        </g>;
      })}
      {bracket(L.bracketA, [2, 3, 5, 6], 'parameters()', ink.param)}
      {bracket(L.bracketB, [2, 3, 5, 6, 7, 8], 'state_dict()', ink.text)}
    </>;
  }}</Canvas>;
}

/* ============================================================ §9 · a vector–Jacobian product */

const vjpRows = [
  { kind: 'value', text: 'z = [0.3, −0.7]', colour: ink.data, back: '∂(c · f)/∂z = [2 · 2z₁, −1 · 2z₂] = [1.2, 1.4]' },
  { kind: 'op', text: 'f(z) = [z₁², z₂²]', back: 'each output pulls back through its own derivative 2zᵢ' },
  { kind: 'value', text: 'f = [0.09, 0.49]', colour: ink.computed, back: 'the reverse pass starts here with the cotangent c = [2, −1]' },
  { kind: 'op', text: 'c · f = 2f₁ − f₂', back: '' },
  { kind: 'value', text: '2f₁ − f₂ = −0.31', colour: ink.computed, back: '' },
];

function vjpLayout(W, fs) {
  const spine = 0.8 * fs + 2;
  const tx = spine + 1.4 * fs;
  const max = W - tx - 4;
  let y = 2;
  const rows = vjpRows.map(row => {
    const main = wrap(row.text, fs, max);
    const back = row.back ? wrap(row.back, fs, max) : [];
    const h = (main.length + back.length) * 1.3 * fs + 0.3 * fs;
    const out = { ...row, y, h, main, back };
    y += h + 1.2 * fs;
    return out;
  });
  return { spine, tx, rows, height: y - 1.2 * fs + 6 };
}

export function DirectionalProductFigure() {
  const describe = 'A vector–Jacobian product. z = [0.3, −0.7] maps to f = [z1², z2²] = [0.09, 0.49]; the caller weights the outputs with the cotangent c = [2, −1], giving 2f1 − f2 = −0.31. The reverse pass carries c back through each output\'s derivative 2zi and returns [2 · 0.6, −1 · (−1.4)] = [1.2, 1.4].';
  return <Canvas label={describe} maxWidth={640} height={(W, fs) => vjpLayout(W, fs).height}>{({ width: W, fs }) => {
    const L = vjpLayout(W, fs);
    const cy = row => row.y + 0.75 * fs;
    return <>
      <Markers id="pt-vjp" />
      {L.rows.slice(0, -1).map((row, index) => {
        const next = L.rows[index + 1];
        return <g key={`e${index}`}>
          <line x1={L.spine + 0.3 * fs} x2={L.spine + 0.3 * fs} y1={cy(row) + 0.7 * fs} y2={cy(next) - 0.7 * fs - 2} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#pt-vjp-fwd)" />
          {index < 2 && <line x1={L.spine - 0.3 * fs} x2={L.spine - 0.3 * fs} y1={cy(next) - 0.7 * fs} y2={cy(row) + 0.7 * fs + 2} stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#pt-vjp-grad)" />}
        </g>;
      })}
      {L.rows.map((row, index) => <g key={index}>
        {row.kind === 'value'
          ? <circle cx={L.spine} cy={cy(row)} r={0.55 * fs} fill={ink.ground} stroke={row.colour} strokeWidth="2" />
          : <rect x={L.spine - 0.7 * fs} y={cy(row) - 0.55 * fs} width={1.4 * fs} height={1.1 * fs} rx="4" fill={ink.ground} stroke={ink.op} strokeWidth="1.4" />}
        <Lines x={L.tx} y={row.y + 1.05 * fs} fs={fs} lines={row.main} fill={row.kind === 'value' ? row.colour : ink.op} />
        {row.back.length > 0 && <Lines x={L.tx} y={row.y + 1.05 * fs + row.main.length * 1.3 * fs} fs={fs} lines={row.back} fill={ink.grad} />}
      </g>)}
    </>;
  }}</Canvas>;
}

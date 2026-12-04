import { Arrow, Box, Canvas, Cells, Figure, Key, Label, boxSize, ink, round, textWidth } from './FineTuningShared.jsx';

/* Static drawings of the fine-tuning lesson. Colour roles are declared in FineTuningShared.jsx. */

/* ============================================================ §2 packing boundaries */

const packed = ['BOS', 'pump', 'leak', 'EOS', 'BOS', 'fan', 'hum', 'EOS'];
const exampleOf = index => (index < 4 ? 0 : 1);

function AttentionGrid({ x, y, cell, fs, gutter, boundary }) {
  const top = y + 1.5 * fs;
  const split = 0.35 * fs;
  const at = index => index * cell + (index >= 4 ? split : 0);
  return <g>
    {packed.map((token, column) => <Label key={`c${column}`} x={x + gutter + at(column) + cell / 2} y={top - 0.5 * fs} anchor="middle"
      fill={ink.data}>{column}</Label>)}
    {packed.map((token, rowIndex) => <g key={`r${rowIndex}`}>
      <Label x={x + gutter - 0.4 * fs} y={top + at(rowIndex) + cell / 2 + 0.35 * fs} anchor="end" fill={ink.data}>{`${rowIndex} ${token}`}</Label>
      {packed.map((_, column) => {
        const future = column > rowIndex;
        const cross = exampleOf(rowIndex) !== exampleOf(column);
        const allowed = !future && (!cross || !boundary);
        const fill = !allowed ? ink.fill : cross ? ink.leak : ink.context;
        return <rect key={column} x={x + gutter + at(column) + 1} y={top + at(rowIndex) + 1} width={cell - 2} height={cell - 2}
          fill={fill} fillOpacity={allowed ? (cross ? 0.75 : 0.45) : 1} stroke={future ? '#24272b' : cross ? ink.leak : ink.box} strokeWidth="1" strokeDasharray={!allowed && cross ? '3 3' : undefined} />;
      })}
    </g>)}
  </g>;
}

export function PackingFigure() {
  const describe = 'Two attention grids for one packed sequence of eight tokens: example one is BOS pump leak EOS at positions 0 to 3, example two is BOS fan hum EOS at 4 to 7. Rows are the attending position, columns the position attended to; causal masking leaves the upper triangle empty. In naive packing the block where positions 4 to 7 attend to positions 0 to 3 is filled: the second example sees the first, straight past its EOS. In the boundary-aware mask that block is empty, so each example sees only itself.';
  return <Figure id="packing-boundaries" caption="Rows attend to columns. With naive packing, “fan” at position 5 attends to positions 0 to 5, including the first example and its EOS. A boundary-aware mask removes the shaded block, which matches what each example would see if trained alone. EOS is an ordinary token in the row, not a wall.">
    <Key items={[
      { name: 'attention inside one example', colour: ink.context, mark: 'block' },
      { name: 'attention across examples', colour: ink.leak, mark: 'block' },
      { name: 'blocked across the boundary', colour: ink.leak, mark: 'box', dash: '3 3' },
    ]} />
    <Canvas label={describe} maxWidth={760} divisor={40} layout={(W, fs) => {
      const gutter = textWidth('7 pump', fs) + 0.6 * fs;
      const split = 0.35 * fs;
      const sideCell = (W - 2 * (gutter + split) - 2 * fs) / 16;
      const side = sideCell >= 1.6 * fs;
      const cell = side ? Math.min(1.9 * fs, sideCell) : Math.max(1.6 * fs, Math.min(1.9 * fs, (W - gutter - split) / 8));
      const gridW = gutter + 8 * cell + split;
      const panelH = 2.9 * fs + 8 * cell + split + 1.2 * fs;
      return { gutter, cell, gridW, panelH, side, height: side ? panelH : 2 * panelH + fs };
    }}>{({ fs, gutter, cell, gridW, panelH, side }) => {
      const panels = [
        { title: 'naive packing', boundary: false },
        { title: 'boundary-aware mask', boundary: true },
      ];
      return <>{panels.map((panel, index) => {
        const px = side ? index * (gridW + 2 * fs) : 0;
        const py = side ? 0 : index * (panelH + fs);
        return <g key={panel.title}>
          <Label x={px} y={py + fs} fill={ink.data}>{panel.title}</Label>
          <AttentionGrid x={px} y={py + 1.4 * fs} cell={cell} fs={fs} gutter={gutter} boundary={panel.boundary} />
        </g>;
      })}</>;
    }}</Canvas>
  </Figure>;
}

/* ============================================================ §3 zero initialization */

const zeroPanels = [
  { title: 'A = [1, −1, 0.5], B = 0', a: [1, -1, 0.5], b: [0, 0] },
  { title: 'A = 0, B = 0', a: [0, 0, 0], b: [0, 0] },
];
const upstream = [-0.4, 0.2];
const scale = 2;
const inputX = [1, 2, -1];

function gradients({ a, b }) {
  const h = inputX.reduce((sum, value, index) => sum + value * a[index], 0);
  const gB = upstream.map(value => scale * value * h);
  const back = upstream.reduce((sum, value, index) => sum + value * b[index], 0);
  const gA = inputX.map(value => scale * back * value);
  return { h, gA, gB };
}

export function ZeroInitFigure() {
  const states = zeroPanels.map(panel => ({ ...panel, ...gradients(panel) }));
  const describe = states.map(s => `${s.title}: h = xAᵀ = ${round(s.h)}, gradient for A = [${s.gA.map(v => round(v)).join(', ')}], gradient for B = [${s.gB.map(v => round(v)).join(', ')}].`).join(' ');
  return <Figure id="zero-initialization" caption="Both panels use x = [1, 2, −1], s = 2 and the same returned gradient g = ∂L/∂y = [−0.4, 0.2]. Top: with B = 0 the correction is zero, yet B's gradient s·h·g = [1.2, −0.6] is not, so B moves on the first update; A's gradient passes through B and is exactly zero for that one step. Bottom: with both factors zero, h = 0 cuts B's gradient and B = 0 cuts A's, so neither factor ever moves.">
    <Key items={[
      { name: 'factor A', colour: ink.a, mark: 'box' },
      { name: 'factor B', colour: ink.b, mark: 'box' },
      { name: 'non-zero gradient', colour: ink.gradient, mark: 'box' },
      { name: 'zero gradient', colour: ink.axis, mark: 'box', dash: '4 3' },
    ]} />
    <Canvas label={describe} maxWidth={560} divisor={26} layout={(W, fs) => {
      const cell = textWidth('−0.5', fs) + 0.8 * fs;
      const ch = 1.6 * fs;
      const gap = Math.max(2.4 * fs, Math.min(4 * fs, (W - 5 * cell) / 2));
      const panelH = 14.6 * fs;
      return { cell, ch, gap, panelH, height: 2 * panelH + 0.4 * fs };
    }}>{({ width: W, fs, cell, ch, gap, panelH }) => <>{states.map((s, index) => {
      const y0 = index * panelH;
      const xA = 0, xH = 3 * cell + gap, xB = xH + cell + gap;
      const yHead = y0 + 3.2 * fs;
      const yCell = yHead + 0.5 * fs;
      const yGradHead = yCell + 2 * ch + 2.6 * fs;
      const yGrad = yGradHead + 0.5 * fs;
      const zero = values => values.every(value => Math.abs(value) < 1e-12);
      const gradRow = (values, x, column) => {
        const live = !zero(values);
        const rows = column ? values.map(value => [round(value)]) : [values.map(value => round(value))];
        return <Cells x={x} y={yGrad} rows={rows} cell={cell} h={ch} fs={fs} colour={live ? ink.gradient : ink.muted} stroke={live ? ink.gradient : ink.axis} dash={live ? undefined : '4 3'} />;
      };
      return <g key={s.title}>
        {index > 0 && <line x1={0} x2={W} y1={y0 + 0.2 * fs} y2={y0 + 0.2 * fs} stroke="#2a2d31" strokeWidth="1" />}
        <Label x={0} y={y0 + 1.4 * fs} fill={ink.data}>{s.title}</Label>
        <Label x={xA + 1.5 * cell} y={yHead} anchor="middle" fill={ink.a}>A</Label>
        <Cells x={xA} y={yCell} rows={[s.a.map(v => round(v))]} cell={cell} h={ch} fs={fs} colour={ink.a} stroke={ink.a} />
        <Arrow x1={xA + 3 * cell + 3} y1={yCell + ch / 2} x2={xH - 3} y2={yCell + ch / 2} />
        <Label x={xH + cell / 2} y={yHead} anchor="middle" fill={ink.data}>h</Label>
        <Cells x={xH} y={yCell} rows={[[round(s.h)]]} cell={cell} h={ch} fs={fs} />
        <Arrow x1={xH + cell + 3} y1={yCell + ch / 2} x2={xB - 3} y2={yCell + ch / 2} />
        <Label x={xB + cell / 2} y={yHead} anchor="middle" fill={ink.b}>B</Label>
        <Cells x={xB} y={yCell} rows={s.b.map(v => [round(v)])} cell={cell} h={ch} fs={fs} colour={ink.b} stroke={ink.b} />
        <Label x={xA + 1.5 * cell} y={yGradHead} anchor="middle" fill={zero(s.gA) ? ink.muted : ink.gradient}>∂L/∂A</Label>
        {gradRow(s.gA, xA, false)}
        <Label x={xB + cell / 2} y={yGradHead} anchor="middle" fill={zero(s.gB) ? ink.muted : ink.gradient}>∂L/∂B</Label>
        {gradRow(s.gB, xB, true)}
        {!zero(s.gB) && <Arrow x1={xB + cell / 2} y1={yGradHead - 1.1 * fs} x2={xB + cell / 2} y2={yCell + 2 * ch + 3} colour={ink.gradient} />}
        {!zero(s.gA) && <Arrow x1={xA + 1.5 * cell} y1={yGradHead - 1.1 * fs} x2={xA + 1.5 * cell} y2={yCell + ch + 3} colour={ink.gradient} />}
      </g>;
    })}</>}</Canvas>
  </Figure>;
}

/* ============================================================ §6 adapter artifact */

const adapterLines = [['adapter directory', ink.a], 'adapter_model.safetensors', 'adapter_config.json', '· target modules, r, α', '· base model name'];
const outsideLines = [['needed beside it', ink.frozen], 'exact base revision', 'matching tokenizer', 'chat template'];
const inferenceLines = [['inference or merge', ink.target], 'base + adapter'];
const resumeLines = [['resume checkpoint', ink.gradient], 'adapter weights', 'optimizer state', 'scheduler state', 'RNG states', 'data position'];
const continueLines = [['resume training', ink.target], 'same step and data order', 'plus the items beside it'];

function Folder({ x, y, w, h, lines, fs, colour }) {
  const tabW = Math.min(w * 0.4, 4 * fs);
  return <g>
    <path d={`M${x},${y + 0.5 * fs} L${x},${y - 0.2 * fs} L${x + tabW - 0.4 * fs},${y - 0.2 * fs} L${x + tabW},${y + 0.5 * fs}`} fill="none" stroke={colour} strokeWidth="1.4" />
    <Box x={x} y={y + 0.5 * fs} w={w} h={h} lines={lines} fs={fs} stroke={colour} align="start" />
  </g>;
}

export function AdapterArtifactFigure() {
  const describe = 'An adapter directory holds adapter_model.safetensors and adapter_config.json, which names the target modules, r, α and the base model. Beside it, inference also needs the exact base revision, the matching tokenizer and the chat template; together they feed inference or merging. A separate resume checkpoint holds the adapter weights, optimizer state, scheduler state, RNG states and data position; it feeds resumed training, which also needs the items beside the adapter.';
  return <Figure id="adapter-artifact" caption="An adapter export is small because it leaves out the base. That makes the items beside it part of the artifact: load the adapter onto a different base revision or tokenizer and it computes something else. Resuming training needs more state again; an inference export cannot continue a run at the same step.">
    <Canvas label={describe} maxWidth={760} divisor={36} layout={(W, fs) => {
      const sizes = [adapterLines, outsideLines, inferenceLines, resumeLines, continueLines].map(lines => boxSize(lines, fs, 0.6, 0.4));
      const plusW = 2 * fs;
      const side = sizes[0].w + plusW + sizes[1].w <= W;
      const arrow = 2.4 * fs;
      const tab = 0.7 * fs;
      const top = tab;
      const rowOneH = side ? Math.max(sizes[0].h, sizes[1].h) + 0.5 * fs : sizes[0].h + 0.5 * fs + plusW + sizes[1].h;
      const yInfer = top + rowOneH + arrow;
      const yResume = yInfer + sizes[2].h + 2.4 * fs + tab;
      const yContinue = yResume + sizes[3].h + 0.5 * fs + arrow;
      return { sizes, plusW, side, arrow, top, rowOneH, yInfer, yResume, yContinue, height: yContinue + sizes[4].h + 2 };
    }}>{({ width: W, fs, sizes, plusW, side, top, rowOneH, yInfer, yResume, yContinue }) => {
      const [adapter, outside, infer, resume, cont] = sizes;
      const outsideX = side ? adapter.w + plusW : 0;
      const outsideY = side ? top + 0.5 * fs : top + adapter.h + 0.5 * fs + plusW;
      const plusX = side ? adapter.w + plusW / 2 : Math.min(adapter.w, outside.w) / 2;
      const plusY = side ? top + 0.5 * fs + Math.min(adapter.h, outside.h) / 2 : top + adapter.h + 0.5 * fs + plusW / 2;
      const groupW = side ? adapter.w + plusW + outside.w : Math.max(adapter.w, outside.w);
      const inferX = Math.max(0, Math.min(W - infer.w, groupW / 2 - infer.w / 2));
      const rowOneBottom = top + rowOneH;
      return <>
        <Folder x={0} y={top} w={adapter.w} h={adapter.h} lines={adapterLines} fs={fs} colour={ink.a} />
        <Label x={plusX} y={plusY + 0.4 * fs} anchor="middle" fill={ink.data} weight={600}>+</Label>
        <Box x={outsideX} y={outsideY} w={outside.w} h={outside.h} lines={outsideLines} fs={fs} stroke={ink.frozen} dash="5 3" align="start" />
        <Arrow x1={inferX + infer.w / 2} y1={rowOneBottom + 0.3 * fs} x2={inferX + infer.w / 2} y2={yInfer - 2} colour={ink.target} />
        <Box x={inferX} y={yInfer} w={infer.w} h={infer.h} lines={inferenceLines} fs={fs} stroke={ink.target} align="start" />
        <line x1={0} x2={W} y1={yInfer + infer.h + 1.2 * fs} y2={yInfer + infer.h + 1.2 * fs} stroke="#2a2d31" strokeWidth="1" />
        <Folder x={0} y={yResume} w={resume.w} h={resume.h} lines={resumeLines} fs={fs} colour={ink.gradient} />
        <Arrow x1={Math.min(resume.w, cont.w) / 2} y1={yResume + resume.h + 0.5 * fs + 3} x2={Math.min(resume.w, cont.w) / 2} y2={yContinue - 2} colour={ink.target} />
        <Box x={0} y={yContinue} w={cont.w} h={cont.h} lines={continueLines} fs={fs} stroke={ink.target} align="start" />
      </>;
    }}</Canvas>
  </Figure>;
}

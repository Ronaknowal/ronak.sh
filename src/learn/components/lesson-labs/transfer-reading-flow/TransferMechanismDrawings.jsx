import { Canvas, Label, Arrow, Box, Cut, Figure, Table, ink, textWidth, boxSize, placeLabel, round, vec } from './TransferShared.jsx';

const lineText = line => (Array.isArray(line) ? line[0] : line);
const widest = (lines, fs) => Math.max(...lines.filter(Boolean).map(line => textWidth(lineText(line), fs))) + 1.1 * fs;

/* ------------------------------------------------------------ one layer and its three switches */

/**
 * One layer of a network with the three things a freeze policy controls:
 * ① whether backpropagation computes its parameters' gradients (orange dashed arrow),
 * ② whether the optimizer owns those parameters (step arrow),
 * ③ whether a training-mode forward pass rewrites stored statistics (write arrow).
 * Data flows top to bottom. `v` holds live values; without it the drawing is symbolic.
 */
export function SwitchDrawing({ label, kind = 'batchnorm', train, grad, optim, v = null, title }) {
  const norm = kind === 'batchnorm';
  const r3 = value => round(value, 3);
  const left = [
    { key: 'in', colour: ink.input, lines: norm ? ['batch x', ...(v ? [vec(v.input, 3)] : [])] : ['features h'], extra: v && v.inputGradient ? [['∂L/∂x', ink.backward], [vec(v.inputGradient, 3), ink.backward]] : [] },
    ...(norm ? [{ key: 'norm', colour: ink.text, lines: ['normalize', v ? `μ ${r3(v.usedMean)}, σ² ${r3(v.usedVariance)}` : (train ? 'batch μ, σ²' : 'stored μ, σ²')] }] : []),
    { key: 'op', colour: ink.text, lines: [norm ? 'γ·x̂ + β' : 'W h + b'] },
    { key: 'out', colour: ink.computed, lines: [norm ? 'output' : 'scores z', ...(v ? [vec(v.output, 3)] : []), ...(v && v.loss !== undefined ? [`loss ${r3(v.loss)}`] : [])] },
  ];
  const paramFrozen = !grad && !optim;
  const right = {
    ...(norm ? { norm: { colour: ink.computed, lines: v
      ? ['stored μ, σ²', train ? `μ ${r3(v.mean)} → ${r3(v.nextMean)}` : `μ ${r3(v.mean)}`, train ? `σ² ${r3(v.variance)} → ${r3(v.nextVariance)}` : `σ² ${r3(v.variance)}`, ['③ ' + (train ? 'rewritten' : 'read only'), ink.text]]
      : ['stored μ, σ²', ['③ ' + (train ? 'rewritten' : 'read only'), ink.text]] } } : {}),
    op: { colour: paramFrozen ? ink.frozen : ink.param, lines: [
      v ? `γ ${r3(v.gamma)}, β ${r3(v.beta)}` : (norm ? 'γ, β' : 'W, b'),
      paramFrozen ? ['frozen', ink.frozen] : ['trainable', ink.param],
      grad ? ['① gradient', ink.backward] : ['① no gradient', ink.muted],
      ...(v && grad ? [[`∂γ ${r3(v.gradGamma)}`, ink.backward], [`∂β ${r3(v.gradBeta)}`, ink.backward]] : []),
    ] },
    out: { colour: ink.text, lines: ['optimizer', optim ? ['② owns them', ink.text] : ['② lacks them', ink.muted]] },
  };
  const layout = (W, fs) => {
    const m = 0.3 * fs, gutter = v && v.inputGradient ? 1.4 * fs : 0.2 * fs;
    const leftLines = left.flatMap(row => [...row.lines, ...(row.extra || [])]);
    const rightLines = Object.values(right).flatMap(row => row.lines);
    const lw = widest(leftLines, fs), rw = widest(rightLines, fs);
    const gap = Math.max(2.4 * fs, Math.min(6 * fs, W - 2 * m - gutter - lw - rw));
    const x0 = Math.max(m + gutter, (W - (gutter + lw + gap + rw)) / 2 + gutter);
    const rowGap = 1.5 * fs;
    let y = 0.3 * fs;
    const rows = left.map(row => {
      const lines = [...row.lines, ...(row.extra || [])];
      const lh = boxSize(lines, fs).h;
      const rh = right[row.key] ? boxSize(right[row.key].lines, fs).h : 0;
      const h = Math.max(lh, rh);
      const out = { ...row, lines, y, h, lh, rh };
      y += h + rowGap;
      return out;
    });
    return { x0, lw, rw, gap, rows, gutter, height: y - rowGap + 0.4 * fs };
  };
  const faded = '#5d584f';
  return <div>
    {title && <p className="tr-panel-title">{title}</p>}
    <Canvas label={label} layout={layout} divisor={26}>
      {({ x0, lw, rw, gap, rows, fs }) => {
        const rx = x0 + lw + gap;
        const at = key => rows.find(row => row.key === key);
        const centreY = row => row.y + row.h / 2;
        const parts = [];
        rows.forEach((row, i) => {
          const ly = row.y + (row.h - row.lh) / 2;
          parts.push(<Box key={`l${row.key}`} x={x0} y={ly} w={lw} h={row.lh} fs={fs} lines={row.lines} stroke={row.colour} colour={row.key === 'out' ? ink.computed : row.key === 'in' ? ink.input : ink.text} />);
          if (i < rows.length - 1) {
            const next = rows[i + 1];
            parts.push(<Arrow key={`f${i}`} x1={x0 + lw / 2} y1={ly + row.lh} x2={x0 + lw / 2} y2={next.y + (next.h - next.lh) / 2} />);
          }
          const spec = right[row.key];
          if (spec) {
            const ry = row.y + (row.h - row.rh) / 2;
            const paramBox = row.key === 'op';
            parts.push(<Box key={`r${row.key}`} x={rx} y={ry} w={rw} h={row.rh} fs={fs} lines={spec.lines} stroke={spec.colour} colour={spec.colour}
              fill={paramBox && paramFrozen ? ink.frozenFill : ink.fill} dash={paramBox && !paramFrozen ? '5 3' : undefined} />);
          }
        });
        const yN = at('norm'), yO = at('op'), yOut = at('out');
        if (yN) {
          const cy = centreY(yN);
          if (train) parts.push(<Arrow key="write" x1={x0 + lw} y1={cy} x2={rx} y2={cy} colour={ink.text} />);
          else {
            parts.push(<Arrow key="read" x1={rx} y1={cy + 0.45 * fs} x2={x0 + lw} y2={cy + 0.45 * fs} colour={ink.muted} />);
            parts.push(<line key="write" x1={x0 + lw} y1={cy - 0.45 * fs} x2={rx} y2={cy - 0.45 * fs} stroke={faded} strokeWidth="1.6" strokeDasharray="3 3" />);
            parts.push(<Cut key="cut3" x={(x0 + lw + rx) / 2} y={cy - 0.45 * fs} size={0.3 * fs} />);
          }
        }
        if (yO) {
          const cy = centreY(yO);
          parts.push(<Arrow key="feed" x1={rx} y1={cy} x2={x0 + lw} y2={cy} colour={paramFrozen ? ink.frozen : ink.param} />);
        }
        if (yO && yOut) {
          // ① backward: from the output row up to the parameters.
          const x1 = x0 + lw, y1 = centreY(yOut) - 0.2 * fs, x2 = rx + 0.25 * rw, y2 = yO.y + (yO.h + yO.rh) / 2;
          parts.push(<Arrow key="grad" x1={x1} y1={y1} x2={x2} y2={y2} colour={grad ? ink.backward : faded} dash="5 4" />);
          if (!grad) parts.push(<Cut key="cut1" x={(x1 + x2) / 2} y={(y1 + y2) / 2} size={0.3 * fs} />);
          // ② optimizer step: from the optimizer box up to the parameters.
          const ox = rx + 0.7 * rw, oy1 = yOut.y + (yOut.h - yOut.rh) / 2, oy2 = yO.y + (yO.h + yO.rh) / 2;
          parts.push(<Arrow key="step" x1={ox} y1={oy1} x2={ox} y2={oy2} colour={optim ? ink.text : faded} dash={optim ? undefined : '3 3'} />);
          if (!optim) parts.push(<Cut key="cut2" x={ox} y={(oy1 + oy2) / 2} size={0.3 * fs} />);
        }
        if (v && v.inputGradient) {
          const first = rows[0], last = rows[rows.length - 1];
          const gx = x0 - 0.7 * fs;
          parts.push(<line key="back-l" x1={x0} y1={last.y + last.h / 2} x2={gx} y2={last.y + last.h / 2} stroke={ink.backward} strokeWidth="1.6" strokeDasharray="5 4" />);
          parts.push(<line key="back-v" x1={gx} y1={last.y + last.h / 2} x2={gx} y2={first.y + first.h / 2} stroke={ink.backward} strokeWidth="1.6" strokeDasharray="5 4" />);
          parts.push(<Arrow key="back-in" x1={gx} y1={first.y + first.h / 2} x2={x0} y2={first.y + first.h / 2} colour={ink.backward} />);
        }
        return <g>{parts}</g>;
      }}
    </Canvas>
  </div>;
}

/** Section 2: the policy for a frozen backbone and a trained head, drawn as switch settings. */
export function BatchNormPolicyFigure() {
  return <Figure id="transfer-batchnorm-policy" caption={<>Data flows top to bottom in each drawing. Grey arrows carry values forward; the orange dashed arrow is the gradient ① that backpropagation would compute for the parameters; the step arrow ② is the optimizer updating them; the write arrow ③ is a training-mode pass rewriting the stored statistics. A × marks a switch that is off. In the backbone all three are off: the layer reads its stored μ and σ² and its γ and β never change. In the head all three that exist are on; a linear head has no stored statistics.</>}>
    <div className="tr-pair is-wide-pair">
      <SwitchDrawing title="Backbone BatchNorm: eval mode, frozen" label="Backbone BatchNorm layer in evaluation mode: it reads its stored statistics without rewriting them; gamma and beta get no gradient and are not in the optimizer" train={false} grad={false} optim={false} />
      <SwitchDrawing title="New head: train mode, trains" kind="linear" label="New head in training mode: its weights receive gradients and the optimizer owns them" train grad optim />
    </div>
  </Figure>;
}

/* ------------------------------------------------------------ gradients through a frozen layer */

function ChainDrawing({ label, boxes, back }) {
  const layout = (W, fs) => {
    const m = 0.3 * fs;
    const bw = Math.max(...boxes.map(b => widest(b.lines, fs)));
    const labelW = Math.max(...back.map(b => textWidth(b.text, fs)));
    const used = bw + 1.4 * fs + labelW;
    const x0 = Math.max(m, (W - used) / 2);
    const gap = 2.4 * fs;
    let y = 0.3 * fs;
    const placed = boxes.map(b => { const h = boxSize(b.lines, fs).h; const out = { ...b, y, h }; y += h + gap; return out; });
    return { x0, bw, placed, height: y - gap + 0.3 * fs };
  };
  return <Canvas label={label} layout={layout} divisor={24}>
    {({ x0, bw, placed, fs }) => {
      const bx = x0 + bw + 0.7 * fs;
      const parts = [];
      placed.forEach((b, i) => {
        parts.push(<Box key={`b${i}`} x={x0} y={b.y} w={bw} h={b.h} fs={fs} lines={b.lines} stroke={b.stroke} fill={b.fill || ink.fill} colour={b.colour || ink.text} dash={b.dash} />);
        if (i < placed.length - 1) {
          const next = placed[i + 1];
          parts.push(<Arrow key={`f${i}`} x1={x0 + bw / 2} y1={b.y + b.h} x2={x0 + bw / 2} y2={next.y} />);
          const segment = back[i];
          const top = b.y + b.h / 2, bottom = next.y + next.h / 2;
          if (segment.stop) {
            parts.push(<line key={`k${i}`} x1={bx} y1={bottom} x2={bx} y2={(top + bottom) / 2 + 0.5 * fs} stroke={ink.backward} strokeWidth="1.6" strokeDasharray="5 4" />);
            parts.push(<Cut key={`c${i}`} x={bx} y={(top + bottom) / 2} size={0.3 * fs} colour={ink.backward} />);
          } else parts.push(<Arrow key={`k${i}`} x1={bx} y1={bottom} x2={bx} y2={top} colour={ink.backward} dash="5 4" />);
          parts.push(<Label key={`t${i}`} x={bx + 0.6 * fs} y={(b.y + b.h + next.y) / 2 + 0.35 * fs} fill={segment.colour || ink.backward}>{segment.text}</Label>);
        }
        if (b.note) parts.push(<Label key={`n${i}`} x={bx + 0.6 * fs} y={b.y + b.h / 2 + 0.35 * fs} fill={ink.muted}>{b.note}</Label>);
      });
      placed.forEach((b, i) => { if (i < placed.length - 1) parts.push(<line key={`s${i}`} x1={x0 + bw} y1={placed[i + 1].y + placed[i + 1].h / 2} x2={bx} y2={placed[i + 1].y + placed[i + 1].h / 2} stroke={ink.backward} strokeWidth="1.6" strokeDasharray="2 3" />); });
      return <g>{parts}</g>;
    }}
  </Canvas>;
}

/** Section 2: a frozen weight still passes gradients back; a probe's backward pass stops at its head. */
export function FrozenGradientFigure() {
  return <Figure id="transfer-frozen-gradient-path" caption={<>Data flows top to bottom; grey arrows carry values forward and orange dashed arrows carry gradients back. In the first drawing the frozen W stores no gradient of its own, yet the gradient crosses it and reaches u, so the trainable module above can still learn. In the second only the new head trains, so the backward pass stops at the head (×): nothing flows into the backbone, and its features h can be computed once and cached. See the <a href="https://docs.pytorch.org/docs/2.14/notes/autograd.html#setting-requires-grad">PyTorch autograd guide</a> for the difference between parameter gradients and graph recording.</>}>
    <div className="tr-pair is-wide-pair">
      <div><p className="tr-panel-title">Through a frozen layer</p>
        <ChainDrawing label="A trainable module produces u equal to 2, 1; a frozen W equal to the identity gives y equal to 2, 1; the loss against zero is 2.5. Backward, the output gradient 2, 1 crosses the frozen W and reaches u as 2, 1, while W stores no gradient."
          boxes={[
            { lines: ['trainable module', 'gives u = (2, 1)'], stroke: ink.param, colour: ink.param, dash: '5 3' },
            { lines: ['frozen W = I₂', 'y = Wu = (2, 1)'], stroke: ink.frozen, fill: ink.frozenFill, colour: ink.frozen, note: 'no ∂L/∂W' },
            { lines: ['loss vs (0, 0)', 'L = 2.5'], stroke: ink.text },
          ]}
          back={[{ text: '∂L/∂u = (2, 1)' }, { text: '∂L/∂y = (2, 1)' }]} />
      </div>
      <div><p className="tr-panel-title">A linear probe</p>
        <ChainDrawing label="A frozen backbone computes features h; only the new head trains; the backward pass stops at the head, so nothing flows into the backbone and h can be cached."
          boxes={[
            { lines: ['frozen backbone', 'computes h'], stroke: ink.frozen, fill: ink.frozenFill, colour: ink.frozen },
            { lines: ['new head', 'trains'], stroke: ink.param, colour: ink.param, dash: '5 3', note: '∂L/∂θ stored' },
            { lines: ['loss', 'L'], stroke: ink.text },
          ]}
          back={[{ text: 'stops: cache h', stop: true, colour: ink.text }, { text: 'gradient' }]} />
      </div>
    </div>
  </Figure>;
}

/* ------------------------------------------------------------ LoRA inside one layer, to scale */

/** Section 4: LoRA beside one frozen layer, with every matrix drawn to scale. */
export function LoraLocationFigure() {
  const layout = (W, fs) => {
    const m = 0.4 * fs, g = 1.3 * fs, rPlus = 0.65 * fs, tanhW = boxSize(['tanh'], fs).w;
    const u = Math.max(2.2, Math.min(7, (W - 2 * m - 5 * g - 2 * rPlus - tanhW - 1.6 * fs) / 70));
    const L = m;
    const topLabel = 1.3 * fs;
    const yW = topLabel + 0.3 * fs;
    const yX = yW + 32 * u + g;
    const yA = yX + u + g;
    const colX = L + 64 * u + g;
    const bX = colX + u + g;
    const sX = bX + 2 * u + g;
    const plusX = sX + u + g + rPlus;
    const plusY = (yW + 16 * u + yA + 16 * u) / 2;
    const tanhX = plusX + rPlus + g;
    const bottom = yA + 32 * u + 1.4 * fs;
    return { u, L, yW, yX, yA, colX, bX, sX, plusX, plusY, rPlus, tanhX, tanhW, topLabel, height: bottom + 0.4 * fs };
  };
  const rows = [
    ['x, the layer input', '64 values', '32 values', 'the image’s pixels or the lower layer’s outputs'],
    ['W, the base weight', '32 × 64', '16 × 32', 'copied from the source model, frozen'],
    ['A, measurement factor', '2 × 64', '2 × 32', 'random, Gaussian with standard deviation 0.1'],
    ['B, direction factor', '32 × 2', '16 × 2', 'zero, so BA = 0 at the start'],
    ['s B(Ax), the correction', '32 values', '16 values', 'zero until B moves'],
  ];
  return <Figure id="transfer-lora-location" caption={<>Every rectangle is drawn to scale for our lower layer, one small square per entry: the frozen W (grey) is 32 rows by 64 columns, the trained factors A and B (dashed amber) are a 2 × 64 strip and a 32 × 2 strip. The same input x (cyan) feeds both routes; Wx and s·B(Ax) are each 32 values (violet) and are added at ⊕ before the layer’s tanh. The bias b and the scale s = α/r = 1 are not drawn.</>}>
    <Canvas label="LoRA beside the lower layer, to scale: the input x of 64 values feeds the frozen 32 by 64 matrix W and the 2 by 64 factor A; A's two measurements feed the 32 by 2 factor B; the two 32-value results are added before tanh" layout={layout} maxWidth={760}>
      {({ u, L, yW, yX, yA, colX, bX, sX, plusX, plusY, rPlus, tanhX, tanhW, topLabel, fs }) => {
        const tanhH = boxSize(['tanh'], fs).h;
        const wLabel = 64 * u > textWidth('W 32 × 64, frozen', fs) + fs ? 'W 32 × 64, frozen' : 'W, frozen';
        return <g>
          <rect x={L} y={yW} width={64 * u} height={32 * u} fill={ink.frozenFill} stroke={ink.frozen} strokeWidth="1.5" />
          <Label x={L + 32 * u} y={yW + 16 * u + 0.35 * fs} anchor="middle" fill={ink.text}>{wLabel}</Label>
          <rect x={L} y={yX} width={64 * u} height={u} fill={ink.input} fillOpacity="0.35" stroke={ink.input} strokeWidth="1.2" />
          <Label x={L + 64 * u + 0.5 * fs} y={yX + u / 2 + 0.35 * fs} fill={ink.input}>x: 64</Label>
          <Arrow x1={L + 10 * u} y1={yX - 1} x2={L + 10 * u} y2={yW + 32 * u + 2} colour={ink.input} head={6} />
          <Arrow x1={L + 10 * u} y1={yX + u + 1} x2={L + 10 * u} y2={yA - 2} colour={ink.input} head={6} />
          <rect x={L} y={yA} width={64 * u} height={2 * u} fill={ink.fill} stroke={ink.param} strokeWidth="1.5" strokeDasharray="4 3" />
          <Label x={L} y={yA + 2 * u + 1.25 * fs} fill={ink.param}>A 2 × 64, trains</Label>
          <rect x={colX} y={yW} width={u} height={32 * u} fill={ink.computed} fillOpacity="0.45" stroke={ink.computed} strokeWidth="1.2" />
          <Label x={colX + u / 2} y={topLabel} anchor="middle" fill={ink.computed}>Wx</Label>
          <rect x={colX} y={yA} width={u} height={2 * u} fill={ink.computed} fillOpacity="0.45" stroke={ink.computed} strokeWidth="1.2" />
          <Label x={colX + u / 2} y={yA + 2 * u + 2.55 * fs} anchor="middle" fill={ink.computed}>Ax</Label>
          <rect x={bX} y={yA} width={2 * u} height={32 * u} fill={ink.fill} stroke={ink.param} strokeWidth="1.5" strokeDasharray="4 3" />
          <Label x={bX - 0.5 * fs} y={yA + 28 * u + 0.35 * fs} anchor="end" fill={ink.param}>B 32 × 2</Label>
          <rect x={sX} y={yA} width={u} height={32 * u} fill={ink.computed} fillOpacity="0.45" stroke={ink.computed} strokeWidth="1.2" />
          <Label x={sX + u / 2} y={yA + 32 * u + 1.25 * fs} anchor="middle" fill={ink.computed}>s·B(Ax)</Label>
          <Arrow x1={colX + u + 1} y1={yA + u} x2={bX - 1} y2={yA + u} colour={ink.computed} head={5} />
          <Arrow x1={bX + 2 * u + 1} y1={yA + 16 * u} x2={sX - 1} y2={yA + 16 * u} colour={ink.computed} head={5} />
          <Arrow x1={colX + u + 1} y1={yW + 16 * u} x2={plusX - rPlus * 0.8} y2={plusY - rPlus * 0.6} colour={ink.computed} />
          <Arrow x1={sX + u + 1} y1={yA + 16 * u} x2={plusX - rPlus * 0.8} y2={plusY + rPlus * 0.6} colour={ink.computed} />
          <circle cx={plusX} cy={plusY} r={rPlus} fill={ink.fill} stroke={ink.text} strokeWidth="1.6" />
          <line x1={plusX - rPlus * 0.55} x2={plusX + rPlus * 0.55} y1={plusY} y2={plusY} stroke={ink.text} strokeWidth="1.6" />
          <line x1={plusX} x2={plusX} y1={plusY - rPlus * 0.55} y2={plusY + rPlus * 0.55} stroke={ink.text} strokeWidth="1.6" />
          <Arrow x1={plusX + rPlus} y1={plusY} x2={tanhX} y2={plusY} />
          <Box x={tanhX} y={plusY - tanhH / 2} w={tanhW} h={tanhH} fs={fs} lines={['tanh']} stroke={ink.text} colour={ink.text} />
        </g>;
      }}
    </Canvas>
    <Table caption="The same symbols in our digit model (rank r = 2, α = 2, so s = α / r = 1)" headings={['Symbol', 'Lower layer', 'Upper layer', 'Starts as']} rows={rows} />
  </Figure>;
}

/* ------------------------------------------------------------ rank one: one correction direction */

/** Section 4: with a and b fixed, every correction lies on the line through b. */
export function LowRankDirectionFigure() {
  const examples = [{ x: [2, 1], m: 1 }, { x: [0, 2], m: -2 }, { x: [3, 3], m: 0 }];
  const layout = (W, fs) => {
    const unit = Math.min(2.2 * fs, (W - 2 * fs) / 6);
    const ox = W / 2 - 0.2 * unit, oy = 0.6 * fs + 3.4 * unit;
    const px = x => ox + x * unit, py = y => oy - y * unit;
    const height = py(-4.8) + 0.6 * fs;
    const linePts = Array.from({ length: 41 }, (_, i) => { const t = -2.4 + i * (3.9 / 40); return { left: px(t) - 3, right: px(t) + 3, top: py(2 * t) - 3, bottom: py(2 * t) + 3 }; });
    const axes = [...Array.from({ length: 31 }, (_, i) => { const t = -2.8 + i * (5.4 / 30); return { left: px(t) - 2, right: px(t) + 2, top: oy - 2, bottom: oy + 2 }; }),
      ...Array.from({ length: 41 }, (_, i) => { const t = -4.8 + i * (8.2 / 40); return { left: ox - 2, right: ox + 2, top: py(t) - 2, bottom: py(t) + 2 }; })];
    const bounds = { left: 2, right: W - 2, top: 2, bottom: height - 2 };
    const labels = [];
    const obstacles = () => [...linePts, ...axes, ...examples.map(e => ({ left: px(e.m) - 7, right: px(e.m) + 7, top: py(2 * e.m) - 7, bottom: py(2 * e.m) + 7 })), ...labels.map(l => l.box)];
    for (const e of examples) {
      const text = `(${round(e.m)}, ${round(2 * e.m)})`;
      const spot = placeLabel({ x: px(e.m), y: py(2 * e.m), w: textWidth(text, fs), fs, obstacles: obstacles(), bounds, gap: 0.4 });
      labels.push({ ...spot, text, colour: e.m < 0 ? '#b69ad8' : ink.computed });
    }
    const tag = placeLabel({ x: px(1.45), y: py(2.9), w: textWidth('along b', fs), fs, obstacles: obstacles(), bounds, gap: 0.4 });
    labels.push({ ...tag, text: 'along b', colour: ink.param });
    return { px, py, ox, oy, unit, labels, height };
  };
  return <Figure id="transfer-low-rank-direction" caption={<>Correction b (a · x) for a = [1, −1] and b = [1, 2]ᵀ, the pair from the grid above, held fixed. Each input gives one measurement a · x, and the correction is that number times b: x = (2, 1) measures 1 and gives (1, 2); x = (0, 2) measures −2 and gives (−2, −4); x = (3, 3) measures 0 and gives no correction. All three lie on the dashed amber line through b. Equal units on both axes; only the correction is drawn, not the full output.</>}>
    <Canvas label="Corrections (1, 2), (−2, −4) and (0, 0) lie on one line along b" layout={layout} maxWidth={640}>
      {({ px, py, ox, oy, labels, fs }) => <g>
        <line x1={px(-2.8)} x2={px(2.6)} y1={oy} y2={oy} stroke={ink.axis} strokeWidth="1.5" />
        <line x1={ox} x2={ox} y1={py(3.4)} y2={py(-4.8)} stroke={ink.axis} strokeWidth="1.5" />
        <line x1={px(-2.4)} y1={py(-4.8)} x2={px(1.5)} y2={py(3)} stroke={ink.param} strokeWidth="1.6" strokeDasharray="6 5" />
        <Arrow x1={ox} y1={oy} x2={px(1)} y2={py(2)} colour={ink.computed} width={2.6} />
        <Arrow x1={ox} y1={oy} x2={px(-2)} y2={py(-4)} colour="#b69ad8" width={2.6} />
        <circle cx={ox} cy={oy} r="5" fill={ink.computed} />
        {labels.map(l => <Label key={l.text} x={l.x} y={l.y} fill={l.colour}>{l.text}</Label>)}
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ bottleneck adapter */

function Trapezoid({ cx, y, top, bottom, h }) {
  return <path d={`M${cx - top / 2},${y} L${cx + top / 2},${y} L${cx + bottom / 2},${y + h} L${cx - bottom / 2},${y + h} Z`} fill={ink.fill} stroke={ink.param} strokeWidth="1.6" strokeDasharray="5 3" />;
}

/** Section 5: one feature vector through a bottleneck adapter and its skip connection. */
export function AdapterCorrectionFigure() {
  const hidden = Math.tanh(-1);
  const up = [0.5 * hidden, -0.25 * hidden];
  const s6 = value => round(value, 6);
  const notes = [
    ['D = [1, −1]: 2 → 1', 'Dh = 1 − 2 = −1'],
    [`tanh(−1) = ${s6(hidden)}`],
    ['U = [0.5, −0.25]ᵀ: 1 → 2', `(${s6(up[0])}, ${s6(up[1])})`],
    [`h′ = (${s6(1 + up[0])}, ${s6(2 + up[1])})`, 'goes on to the head'],
  ];
  const layout = (W, fs) => {
    const noteW = Math.max(...notes.flat().map(t => textWidth(t, fs)));
    const m = 0.4 * fs;
    const skipX = m + 0.6 * fs;
    const hW = boxSize(['h = (1, 2)'], fs).w;
    const cx = skipX + Math.max(2.6 * fs, hW / 2 + 1.0 * fs);
    const noteX = cx + 2.3 * fs;
    const shift = Math.max(0, (W - (noteX + noteW + m)) / 2);
    const hBox = boxSize(['h = (1, 2)'], fs);
    const tanhBox = boxSize(['tanh'], fs);
    const y0 = 0.3 * fs;
    const yD = y0 + hBox.h + 1.2 * fs, trapH = 2.4 * fs;
    const yT = yD + trapH + 1.1 * fs;
    const yU = yT + tanhBox.h + 1.1 * fs;
    const yPlus = yU + trapH + 1.4 * fs;
    const rPlus = 0.65 * fs;
    return { skipX: skipX + shift, cx: cx + shift, noteX: noteX + shift, hBox, tanhBox, y0, yD, yT, yU, yPlus, rPlus, trapH, height: yPlus + rPlus + 2.4 * fs };
  };
  return <Figure id="transfer-adapter-routes" caption={<>Data flows top to bottom with example values after some training, so the up-projection is no longer zero: h = (1, 2), D = [1, −1], U = [0.5, −0.25]ᵀ, both biases zero. The dashed amber trapezoids are the trained down- and up-projections: the down-projection narrows two values to one, the up-projection widens one back to two. The grey line on the left is the skip connection, which carries h unchanged to the addition ⊕.</>}>
    <Canvas label="A bottleneck adapter: h equal to 1, 2 goes down through D to one number, through tanh, and up through U to a two-value correction, which is added to the unchanged h carried by the skip line" layout={layout} maxWidth={720} divisor={26}>
      {({ skipX, cx, noteX, hBox, tanhBox, y0, yD, yT, yU, yPlus, rPlus, trapH, fs }) => {
        const noteY = (y, i) => y + 0.95 * fs + i * 1.3 * fs;
        return <g>
          <Box x={cx - hBox.w / 2} y={y0} w={hBox.w} h={hBox.h} fs={fs} lines={['h = (1, 2)']} stroke={ink.computed} colour={ink.computed} />
          <polyline points={`${cx - hBox.w / 2},${y0 + hBox.h / 2} ${skipX},${y0 + hBox.h / 2} ${skipX},${yPlus} ${cx - rPlus - 7},${yPlus}`} fill="none" stroke={ink.frozen} strokeWidth="2" />
          <Arrow x1={cx - rPlus - 8} y1={yPlus} x2={cx - rPlus} y2={yPlus} colour={ink.frozen} />
          <Arrow x1={cx} y1={y0 + hBox.h} x2={cx} y2={yD} />
          <Trapezoid cx={cx} y={yD} top={3.4 * fs} bottom={1.2 * fs} h={trapH} />
          <Label x={cx} y={yD + 0.95 * fs} anchor="middle" fill={ink.param}>D</Label>
          <Arrow x1={cx} y1={yD + trapH} x2={cx} y2={yT} />
          <Box x={cx - tanhBox.w / 2} y={yT} w={tanhBox.w} h={tanhBox.h} fs={fs} lines={['tanh']} stroke={ink.text} colour={ink.text} />
          <Arrow x1={cx} y1={yT + tanhBox.h} x2={cx} y2={yU} />
          <Trapezoid cx={cx} y={yU} top={1.2 * fs} bottom={3.4 * fs} h={trapH} />
          <Label x={cx} y={yU + trapH - 0.45 * fs} anchor="middle" fill={ink.param}>U</Label>
          <Arrow x1={cx} y1={yU + trapH} x2={cx} y2={yPlus - rPlus} />
          <circle cx={cx} cy={yPlus} r={rPlus} fill={ink.fill} stroke={ink.text} strokeWidth="1.6" />
          <line x1={cx - rPlus * 0.55} x2={cx + rPlus * 0.55} y1={yPlus} y2={yPlus} stroke={ink.text} strokeWidth="1.6" />
          <line x1={cx} x2={cx} y1={yPlus - rPlus * 0.55} y2={yPlus + rPlus * 0.55} stroke={ink.text} strokeWidth="1.6" />
          <Arrow x1={cx} y1={yPlus + rPlus} x2={cx} y2={yPlus + rPlus + 1.6 * fs} />
          {notes[0].map((t, i) => <Label key={`d${i}`} x={noteX} y={noteY(yD, i)} fill={i ? ink.computed : ink.param}>{t}</Label>)}
          {notes[1].map((t, i) => <Label key={`t${i}`} x={noteX} y={noteY(yT, i) - 0.1 * fs} fill={ink.computed}>{t}</Label>)}
          {notes[2].map((t, i) => <Label key={`u${i}`} x={noteX} y={noteY(yU, i)} fill={i ? ink.computed : ink.param}>{t}</Label>)}
          {notes[3].map((t, i) => <Label key={`p${i}`} x={noteX} y={yPlus + 0.35 * fs + i * 1.3 * fs} fill={i ? ink.muted : ink.computed}>{t}</Label>)}
        </g>;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ rise-and-decay schedule */

/** Section 9: a specified triangle learning-rate schedule. */
export function TransferScheduleFigure() {
  const floor = 0.01 / 32;
  const layout = (W, fs) => {
    const left = textWidth('0.0003125', fs) + 0.8 * fs, right = 0.8 * fs;
    const top = 2.2 * fs, plotH = Math.min(12 * fs, 0.45 * W);
    const px = t => left + t / 100 * (W - left - right);
    const py = rate => top + plotH - rate / 0.01 * plotH;
    return { px, py, left, top, plotH, height: top + plotH + 2.8 * fs };
  };
  return <Figure id="transfer-schedule" caption="Learning rate against step t for the teaching schedule: it starts at 0.0003125, climbs to 0.01 at t = 10, and falls back to 0.0003125 at t = 100, never reaching zero. A specified schedule, not a measured learning curve.">
    <Canvas label="Rate rises from 0.0003125 at step 0 to 0.01 at step 10, then decreases to 0.0003125 at step 100" layout={layout}>
      {({ px, py, top, plotH, fs }) => <g>
        <line x1={px(0)} x2={px(100)} y1={top + plotH} y2={top + plotH} stroke={ink.axis} strokeWidth="1.5" />
        <line x1={px(0)} x2={px(0)} y1={top - 0.4 * fs} y2={top + plotH} stroke={ink.axis} strokeWidth="1.5" />
        {[0.01, floor].map(rate => <g key={rate}><line x1={px(0) - 5} x2={px(0)} y1={py(rate)} y2={py(rate)} stroke={ink.axis} /><Label x={px(0) - 0.5 * fs} y={py(rate) + 0.35 * fs} anchor="end" fill={ink.muted}>{rate === 0.01 ? '0.01' : '0.0003125'}</Label></g>)}
        {[0, 10, 100].map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={top + plotH} y2={top + plotH + 5} stroke={ink.axis} /><Label x={px(t) + (t === 0 ? 0.2 * fs : 0)} y={top + plotH + 1.35 * fs} anchor={t === 100 ? 'end' : t === 0 ? 'start' : 'middle'} fill={ink.muted}>{t}</Label></g>)}
        <Label x={(px(10) + px(100)) / 2} y={top + plotH + 2.5 * fs} anchor="middle" fill={ink.muted}>step t</Label>
        <polyline points={[[0, floor], [10, 0.01], [100, floor]].map(([t, rate]) => `${px(t)},${py(rate)}`).join(' ')} fill="none" stroke={ink.param} strokeWidth="3" />
        {[[0, floor], [10, 0.01], [100, floor]].map(([t, rate]) => <circle key={t} cx={px(t)} cy={py(rate)} r="4" fill={ink.param} />)}
        <Label x={px(10) + 0.6 * fs} y={py(0.01) - 0.2 * fs} fill={ink.param}>peak at t = 10</Label>
      </g>}
    </Canvas>
  </Figure>;
}


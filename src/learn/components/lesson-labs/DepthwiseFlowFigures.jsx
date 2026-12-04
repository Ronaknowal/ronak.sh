// Worked-number drawings for Depthwise Separable & Dilated Convolutions. Same vocabulary and
// sizing rules as DepthwiseDrawings.jsx: cyan supplied values, amber learned weights, violet
// computed values, orange dashed backward sensitivities, thick white outline for the traced entry.
import './depthwise-flow.css';
import { Label, NumberCells, signed, Svg, Panels, Sym, ArrowDefs, Arrow } from './DepthwiseDrawings.jsx';
import { flowNumber as f } from './LessonFlow.jsx';

/* §1 Two output channels read both strips, each through its own kernel ------------------ */
const denseKernels = [{ A: [2, -2], B: [-0.5, -1] }, { A: [1, 0], B: [0, 1] }];
const strips = { A: [1, 2, 3], B: [2, 0, 1] };
const dot = (values, weights) => values[0] * weights[0] + values[1] * weights[1];

export function DenseChannelFigure() {
  return <figure className="dd-figure" data-figure="dense-channel-anatomy">
    <Panels>{denseKernels.map((kernel, o) => {
      const sums = ['A', 'B'].map(name => dot(strips[name], kernel[name]));
      return <Svg key={o} w={190} h={196} className="dd-panel" label={`Output channel ${o}: strip A = 1, 2, 3 and strip B = 2, 0, 1 with the first pair outlined. Its A weights ${kernel.A.join(' and ')} give ${sums[0]}; its B weights ${kernel.B.join(' and ')} give ${sums[1]}; the total is ${sums[0] + sums[1]}.`}>
        <Label x={4} y={16} className="dd-computed-text dd-heading">output channel {o}</Label>
        {['A', 'B'].map((name, row) => {
          const y = 30 + row * 74;
          return <g key={name}>
            <Label x={4} y={y + 25} className="dd-input-text">{name}</Label>
            <NumberCells x={18} y={y} values={strips[name]} cell={40} role="input" traced={[0, 1]} under={kernel[name]} />
            <Label x={142} y={y + 25} className="dd-computed-text">= {f(sums[row])}</Label>
          </g>;
        })}
        <Label x={4} y={190} className="dd-computed-text">Σ: {f(sums[0])} + {signed(sums[1])} = {f(sums[0] + sums[1])}</Label>
      </Svg>;
    })}</Panels>
    <figcaption className="dd-caption">The amber “× w” under a cell is that output channel’s own weight for it.</figcaption>
  </figure>;
}

/* §1 The backward route through one depthwise + pointwise output ------------------------- */
export function GradientRouteFigure() {
  const id = 'dw-grad';
  const lanes = [
    { x: 80, name: 'A', patch: [1, 2], filter: '[1, −1]', grad: '[−8, −16]', z: -1, dz: -8, p: 2, dp: 4, side: -1 },
    { x: 256, name: 'B', patch: [2, 0], filter: '[0.5, 1]', grad: '[8, 0]', z: 1, dz: 4, p: -1, dp: -4, side: 1 },
  ];
  return <figure className="dd-figure" data-figure="separable-gradient-route">
    <Svg w={336} h={352} label="Computation circuit drawn top to bottom. Patch A, 1 and 2, passes through D A = 1, −1 to z A = −1; patch B, 2 and 0, through D B = 0.5, 1 to z B = 1. Pointwise weights P A = 2 and P B = −1 feed a sum, y = −3, and the loss L = one half of y minus 1 squared = 8. Orange dashed arrows run backward: ∂L/∂y = −4; ∂L/∂z A = −8 and ∂L/∂z B = 4; ∂L/∂P A = 4 and ∂L/∂P B = −4; ∂L/∂D A = −8, −16 and ∂L/∂D B = 8, 0.">
      <ArrowDefs id={id} />
      {lanes.map(lane => {
        const outer = lane.side < 0 ? 4 : 332, anchor = lane.side < 0 ? 'start' : 'end';
        const inner = lane.side < 0 ? 1 : -1; // direction towards the centre
        return <g key={lane.name}>
          <Label x={lane.x} y={14} anchor="middle" className="dd-input-text">patch {lane.name}</Label>
          <NumberCells x={lane.x - 28} y={22} values={lane.patch} cell={28} role="input" />
          <Arrow id={id} d={`M ${lane.x} 51 V 65`} />
          <rect x={lane.x - 75} y={67} width={150} height={44} rx={6} className="dd-param-box" />
          <Label x={lane.x} y={85} anchor="middle" className="dd-param-text"><Sym s="D" i={lane.name} /> = {lane.filter}</Label>
          <Label x={lane.x} y={105} anchor="middle" className="dd-grad-text">∂L/∂<Sym s="D" i={lane.name} /> = {lane.grad}</Label>
          <Arrow id={id} d={`M ${lane.x} 111 V 131`} />
          <Arrow id={id} back d={`M ${lane.x - 14 * inner} 133 V 114`} />
          <circle cx={lane.x} cy={150} r={16} className="dd-node dd-node-computed" />
          <text x={lane.x} y={155} textAnchor="middle" className="dd-cell-text">{f(lane.z)}</text>
          <Label x={lane.x + 22 * inner} y={154} anchor={lane.side < 0 ? 'start' : 'end'} className="dd-computed-text"><Sym s="z" i={lane.name} /></Label>
          <Label x={outer} y={184} anchor={anchor} className="dd-grad-text">∂L/∂<Sym s="z" i={lane.name} /> = {f(lane.dz)}</Label>
          <line x1={lane.x + 10 * inner} y1={163} x2={168 - 12 * inner} y2={224} className="dd-weight-wire" />
          <Arrow id={id} back d={`M ${168 - 6 * inner} 216 L ${lane.x + 16 * inner} 160`} />
          <Label x={outer} y={211} anchor={anchor} className="dd-param-text"><Sym s="P" i={lane.name} /> = {f(lane.p)}</Label>
          <Label x={outer} y={232} anchor={anchor} className="dd-grad-text">∂L/∂<Sym s="P" i={lane.name} /> = {f(lane.dp)}</Label>
        </g>;
      })}
      <circle cx={168} cy={234} r={14} className="dd-op" /><text x={168} y={239} textAnchor="middle" className="dd-op-text">Σ</text>
      <Arrow id={id} d="M 168 248 V 262" />
      <circle cx={168} cy={280} r={16} className="dd-node dd-node-computed" />
      <text x={168} y={285} textAnchor="middle" className="dd-cell-text">−3</text>
      <Label x={190} y={285} className="dd-computed-text">y</Label>
      <Arrow id={id} d="M 168 296 V 312" />
      <Arrow id={id} back d="M 152 314 V 298" />
      <Label x={144} y={310} anchor="end" className="dd-grad-text">∂L/∂y = y − 1 = −4</Label>
      <rect x={98} y={314} width={140} height={32} rx={6} className="dd-op" />
      <Label x={168} y={335} anchor="middle" className="dd-op-text-small">L = ½(y − 1)² = 8</Label>
    </Svg>
    <figcaption className="dd-caption">Grey arrows: forward computation. Orange dashed arrows: backward sensitivities.</figcaption>
  </figure>;
}

/* §3 Shifted copies of the reachable set on one number line ------------------------------ */
export function DilationIntervalFigure() {
  const px = value => 28 + (value + 5) * 28;
  return <figure className="dd-figure" data-figure="dilation-interval-join">
    <Svg w={336} h={280} label="Two number lines from minus 5 to 5. Each shows three copies of the reachable set minus 1, 0, 1, shifted by minus d, 0 and plus d. With d = 3 the copies cover every integer from minus 4 to 4 with no gap. With d = 4 they cover minus 5 to 5 but miss minus 2 and 2, marked with crosses.">
      {[3, 4].map((d, block) => {
        const y0 = block * 142;
        const reached = new Set([-d, 0, d].flatMap(shift => [-1, 0, 1].map(v => v + shift)));
        const missing = Array.from({ length: 2 * d + 1 }, (_, i) => i - d).filter(v => !reached.has(v));
        return <g key={d}>
          <Label x={4} y={y0 + 14} className="dd-heading">next rate d = {d}</Label>
          <Label x={4} y={y0 + 31} className="dd-note">copies of −1, 0, 1 at −{d}, 0, +{d}</Label>
          {[-d, 0, d].map((shift, row) => {
            const y = y0 + 46 + row * 14;
            return <g key={shift}>
              <line x1={px(shift - 1)} y1={y} x2={px(shift + 1)} y2={y} className="dd-copy" />
              {[-1, 0, 1].map(v => <circle key={v} cx={px(shift + v)} cy={y} r={4} className="dd-copy-dot" />)}
            </g>;
          })}
          <line x1={px(-5)} y1={y0 + 92} x2={px(5)} y2={y0 + 92} className="dd-axis" />
          {Array.from({ length: 11 }, (_, i) => i - 5).map(v => <g key={v}>
            <line x1={px(v)} y1={y0 + 88} x2={px(v)} y2={y0 + 96} className="dd-axis" />
            <text x={px(v)} y={y0 + 112} textAnchor="middle" className={`dd-label ${reached.has(v) ? 'dd-computed-text' : 'dd-note'}`}>{f(v)}</text>
          </g>)}
          {missing.map(v => <path key={v} d={`M ${px(v) - 5} ${y0 + 87} l 10 10 m 0 -10 l -10 10`} className="dd-cross" />)}
          <Label x={4} y={y0 + 132} className={missing.length ? 'dd-note' : 'dd-computed-text'}>{missing.length ? `missing ${missing.map(v => f(v)).join(' and ')} (crosses)` : 'no gaps'}</Label>
        </g>;
      })}
    </Svg>
  </figure>;
}

/* §3 Receptive field and jump in original-input units ------------------------------------ */
export function ReceptiveJumpFigure() {
  const px = value => 24 + (value + 9) * 16;
  return <figure className="dd-figure" data-figure="receptive-field-jump">
    <Svg w={336} h={206} label="An axis of original-input offsets from minus 9 to 9. Three violet bands, each seven positions wide, are centred at minus 6, 0 and 6: the incoming features read by one output's three taps. Neighbouring tap centres are 6 apart, dilation 3 times incoming jump 2. Together the bands run from minus 9 to 9, width 19. Below, the next output's centre is 4 positions to the right, stride 2 times incoming jump 2.">
      <line x1={px(-9) - 8} y1={22} x2={px(-9) - 8} y2={104} className="dd-span" />
      <line x1={px(9) + 8} y1={22} x2={px(9) + 8} y2={104} className="dd-span" />
      <Label x={168} y={14} anchor="middle" className="dd-computed-text">combined field −9 … 9: width 19</Label>
      {[-6, 0, 6].map((centre, row) => <g key={centre}>
        <rect x={px(centre - 3) - 8} y={30 + row * 22} width={112} height={14} className="dd-band" />
        <circle cx={px(centre)} cy={37 + row * 22} r={4} className="dd-tap-dot" />
      </g>)}
      <line x1={px(-9) - 8} y1={104} x2={px(9) + 8} y2={104} className="dd-axis" />
      {Array.from({ length: 19 }, (_, i) => i - 9).map(v => <line key={v} x1={px(v)} y1={101} x2={px(v)} y2={107} className="dd-axis" />)}
      {[-9, -6, -3, 0, 3, 6, 9].map(v => <text key={v} x={px(v)} y={123} textAnchor="middle" className="dd-label">{f(v)}</text>)}
      <path d={`M ${px(-6)} 129 v 5 H ${px(0)} v -5`} className="dd-dimension" />
      <Label x={168} y={151} anchor="middle" className="dd-param-text">tap spacing 6 = dilation 3 × jump 2</Label>
      <circle cx={px(0)} cy={166} r={5} className="dd-node dd-node-computed" />
      <circle cx={px(4)} cy={166} r={5} className="dd-node dd-node-computed" />
      <path d={`M ${px(0)} 174 v 4 H ${px(4)} v -4`} className="dd-dimension" />
      <Label x={168} y={198} anchor="middle" className="dd-computed-text">next output centre: +4 = stride 2 × jump 2</Label>
    </Svg>
    <figcaption className="dd-caption">Bands: the incoming features (7 wide each). Amber dots: tap centres. Violet circles: two neighbouring output centres.</figcaption>
  </figure>;
}

/* §5 Expansion keeps the sign that a narrow ReLU would erase ----------------------------- */
function ValueNode({ x, y, value, role }) {
  return <g><circle cx={x} cy={y} r={14} className={`dd-node dd-node-${role}`} /><text x={x} y={y + 5} textAnchor="middle" className="dd-cell-text">{f(value)}</text></g>;
}

export function ExpansionSignFigure() {
  return <figure className="dd-figure" data-figure="linear-bottleneck-sign">
    <Panels>{[-2, 2].map(x => {
      const cx = 95;
      const channels = [x, -x], kept = channels.map(v => Math.max(0, v));
      return <Svg key={x} w={190} h={262} className="dd-panel" label={`Input x = ${x} is expanded by learned weights 1 and −1 into channels ${channels.join(' and ')}. ReLU keeps ${kept.join(' and ')}. A linear projection with weights 1 and −1 recovers ${x}. A ReLU applied directly to the narrow x would give ${Math.max(0, x)}.`}>
        <ValueNode x={cx} y={22} value={x} role="input" /><Label x={cx - 20} y={27} anchor="end" className="dd-input-text">x</Label>
        {[-1, 1].map((side, c) => <g key={side}>
          <line x1={cx + side * 8} y1={34} x2={cx + side * 36} y2={72} className="dd-weight-wire" />
          <Label x={cx + side * 36} y={52} anchor={side < 0 ? 'end' : 'start'} className="dd-param-text">× {signed(c ? -1 : 1)}</Label>
          <ValueNode x={cx + side * 40} y={84} value={channels[c]} role="computed" />
          <rect x={cx + side * 40 - 22} y={106} width={44} height={22} rx={5} className="dd-op" />
          <Label x={cx + side * 40} y={122} anchor="middle" className="dd-op-text-small">ReLU</Label>
          <ValueNode x={cx + side * 40} y={150} value={kept[c]} role="computed" />
          <line x1={cx + side * 36} y1={162} x2={cx + side * 8} y2={196} className="dd-weight-wire" />
          <Label x={cx + side * 36} y={186} anchor={side < 0 ? 'end' : 'start'} className="dd-param-text">× {signed(c ? -1 : 1)}</Label>
        </g>)}
        <ValueNode x={cx} y={208} value={kept[0] - kept[1]} role="computed" />
        <Label x={cx} y={240} anchor="middle" className="dd-computed-text">recovered: {f(x)}</Label>
        <Label x={cx} y={256} anchor="middle" className="dd-note">ReLU on narrow x: {f(Math.max(0, x))}</Label>
      </Svg>;
    })}</Panels>
  </figure>;
}

/* §5 The hard-swish curve against ReLU ------------------------------------------------- */
export function HardSwishFigure() {
  const value = x => x * Math.min(6, Math.max(0, x + 3)) / 6;
  const px = x => 40 + (x + 4) * 30, py = y => 150 - y * 30;
  const curve = fn => Array.from({ length: 81 }, (_, index) => { const x = -4 + index / 10; return `${px(x)},${py(fn(x))}`; }).join(' ');
  return <figure data-figure="hard-swish-curve">
    <svg className="dw-plot" viewBox="0 0 300 192" role="img" aria-label="Hard-swish and ReLU plotted from input minus 4 to 4. ReLU, dashed grey, is 0 for negative inputs and equals the input for positive ones. Hard-swish, violet, is 0 up to minus 3, dips below zero to a minimum of minus 0.375 at minus 1.5, crosses 0 at 0, rises below ReLU, and joins it from 3 onward.">
      <path d={`M ${px(-4)} ${py(0)} H ${px(4)} M ${px(0)} ${py(4)} V ${py(-0.6)}`} fill="none" stroke="#777" />
      {[1, 2, 3, 4].map(y => <g key={y}><line x1={px(0) - 3} x2={px(0) + 3} y1={py(y)} y2={py(y)} stroke="#777" /><text x={px(0) - 7} y={py(y) + 4} textAnchor="end">{f(y)}</text></g>)}
      <polyline points={curve(x => Math.max(0, x))} fill="none" stroke="#a8a8a8" strokeWidth="2" strokeDasharray="5 4" />
      <polyline points={curve(value)} fill="none" stroke="#be9cf5" strokeWidth="3" />
      {[-3, -2, 3].map(x => <circle key={x} cx={px(x)} cy={py(value(x))} r="4" fill="#be9cf5" />)}
      {[-4, -3, -2, -1, 1, 2, 3, 4].map(x => <g key={x}><line x1={px(x)} x2={px(x)} y1={py(0) - 3} y2={py(0) + 3} stroke="#777" /><text x={px(x)} y={py(0) + 34} textAnchor="middle">{f(x)}</text></g>)}
      <text x={px(4)} y={py(0) - 8} textAnchor="end">input x</text>
      <text x={px(1.6)} y={py(2) + 4} textAnchor="end" fill="#a8a8a8">ReLU</text>
      <text x={px(-3.9)} y={py(1)} fill="#be9cf5">hard-swish</text>
    </svg><p>Violet: hard-swish; dashed grey: ReLU. Marked points: h(−3) = 0, h(−2) = −1/3, h(3) = 3. Below −3 both curves are 0; from 3 on they coincide.</p>
  </figure>;
}

/* §6 The small digit model, with the one replaced layer outlined ------------------------- */
export function DigitPipelineFigure() {
  const centre = 150;
  const slab = (y, channels, side, role, label) => {
    const width = Math.max(8, channels * 6), height = side * 5;
    return <g>
      <rect x={centre - width / 2} y={y} width={width} height={height} className={`dd-slab dd-slab-${role}`} />
      <Label x={centre + width / 2 + 8} y={y + height / 2 + 5} className={`dd-${role}-text`}>{label}</Label>
    </g>;
  };
  const step = (y, text, weights) => <g>
    <Label x={centre} y={y} anchor="middle">↓ {text}</Label>
    {weights && <Label x={centre} y={y + 18} anchor="middle" className="dd-param-text">{weights}</Label>}
  </g>;
  return <figure className="dd-figure" data-figure="compressed-digit-pipeline">
    <Svg w={300} h={404} label="The digit model drawn top to bottom, slab width proportional to channels and height to grid size. A 1 by 8 by 8 image; a learned 3 by 3 stem with ReLU makes 8 by 8 by 8; the replaced layer, outlined in white, makes 12 by 8 by 8 either as a dense 3 by 3 layer or as depthwise then pointwise, followed by the same ReLU; 2 by 2 average pooling gives 12 by 4 by 4; flattening to 192 values and an unchanged linear head give 10 logits.">
      {slab(8, 1, 8, 'input', 'image 1 × 8 × 8')}
      {step(66, '3×3 stem, 1 → 8, then ReLU', 'learned: 80 parameters')}
      {slab(90, 8, 8, 'computed', '8 × 8 × 8')}
      <defs><marker id="dw-pipe-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" className="dd-head-fwd" /></marker></defs>
      <path d={`M ${centre} 131 V 140`} className="dd-wire" markerEnd="url(#dw-pipe-head)" />
      <path d={`M ${centre} 199 V 204`} className="dd-wire" markerEnd="url(#dw-pipe-head)" />
      <rect x={12} y={142} width={276} height={56} rx={6} className="dd-op dd-replaced" />
      <Label x={centre} y={160} anchor="middle" className="dd-heading">replaced layer: 3×3, 8 → 12, then ReLU</Label>
      <Label x={centre} y={176} anchor="middle" className="dd-param-text">dense: 876 parameters, or</Label>
      <Label x={centre} y={192} anchor="middle" className="dd-param-text">depthwise 8 → 8m, then 1×1 8m → 12</Label>
      {slab(206, 12, 8, 'computed', '12 × 8 × 8')}
      {step(264, 'average each 2×2 block')}
      {slab(276, 12, 4, 'computed', '12 × 4 × 4')}
      {step(314, 'flatten to 192, same linear head', 'learned: 1,930 parameters')}
      {Array.from({ length: 10 }, (_, digit) => <g key={digit}>
        <rect x={70 + digit * 16} y={344} width={16} height={22} className="dd-cell dd-computed" />
        <text x={78 + digit * 16} y={360} textAnchor="middle" className="dd-label">{digit}</text>
      </g>)}
      <Label x={centre} y={388} anchor="middle" className="dd-computed-text">10 logits, one score per digit 0–9</Label>
    </Svg>
  </figure>;
}


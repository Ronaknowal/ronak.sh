import { Arc, Arrow, Bars, DnaStrip, Drawing, Label, Matrix, Op, Plot, Route, Stems, Value, computed, f, gradient, input, learned, short } from './HyenaDrawingKit.jsx';
import { circularConvolution, finiteTruncation, fullConvolution, gatedConvolution, gatePaths, modalFilter, modalScan, toeplitz } from '../../data/hyena-convolution-models.js';
import { hyenaExamples as examples } from '../../data/hyena-example-inputs.js';

const range = n => Array.from({ length: n }, (_, i) => i);
const Sub = ({ base, sub }) => <><tspan fontSize="13.5">{base}</tspan><tspan fontSize="11.6" dy="3">{sub}</tspan></>;

export function DelayAddressFigure() {
  const x = i => 28 + 49 * i;
  return <div className="hy-pair">
    <Drawing title="Copy at a fixed distance" height={166} note="Every arrow moves three places to the right, whatever the value is.">
      {[4, 7, 2].map((v, i) => <g key={i}><Arc x1={x(i)} x2={x(i + 3)} y={80} cy={-20 + i * 24} /><Value x={x(i)} y={96} value={v} color={input} /><Value x={x(i + 3)} y={96} value={v} /></g>)}
      {range(6).map(i => <Label key={i} x={x(i)} y={130}>{i}</Label>)}
      <Label x={x(1)} y={154} color={input}>inputs</Label><Label x={x(4)} y={154} color={computed}>outputs</Label>
    </Drawing>
    <Drawing title="Find the matching key" height={178} note="Moving the pair B:2 changes its distance from the query, but not the match.">
      <Arc x1={252} x2={132} y={78} cy={2} /><Label x={192} y={24}>same key</Label>
      <Value x={44} y={94} value="A:7" color={input} /><Value x={132} y={94} value="B:2" color={input} /><Value x={252} y={94} value="B?" color={input} />
      <Arrow x1={132} y1={109} x2={132} y2={141} /><Label x={146} y={130} anchor="start">read its value</Label><Value x={132} y={157} value="2" />
    </Drawing>
  </div>;
}

export function EchoFigure() {
  return <div className="hy-pair">
    <Drawing title="One pulse leaves an echo" height={200}>
      <Label x={174} y={22} anchor="start">input at position 0</Label><Value x={150} y={18} value="1" color={input} />
      {[1, .5, .25, .125].map((h, r) => <g key={r}><Arrow x1={150} y1={33} x2={38 + 75 * r} y2={119} /><Value x={38 + 75 * r} y={135} value={h} /><Label x={38 + 75 * r} y={170}>output {r}</Label><Label x={38 + 75 * r} y={190} color={learned}>lag {r}</Label></g>)}
    </Drawing>
    <ContributionsDrawing u={[1, 2, 3, 4]} h={[1, .5, .25, .125]} t={2} />
  </div>;
}
export function ContributionsDrawing({ u, h, t }) {
  const terms = h.map((a, r) => ({ r, a, j: t - r, v: t >= r ? u[t - r] : 0 })), y = i => 22 + 56 * i, end = y(terms.length) + 2;
  return <Drawing title={`Output ${t} adds these delayed contributions`} height={end + 20}>
    {terms.map(({ r, a, j, v }, i) => <g key={r}>
      <Value x={36} y={y(i)} value={short(v)} color={j < 0 ? '#777' : input} /><Label x={4} y={y(i) + 31} anchor="start">{j < 0 ? 'before start' : `position ${j}`}</Label>
      <Arrow x1={62} y1={y(i)} x2={146} y2={y(i)} /><Label x={102} y={y(i) - 6} color={learned}>× {short(a)}</Label><Label x={102} y={y(i) + 18} color={learned}>lag {r}</Label>
      <Value x={176} y={y(i)} value={short(a * v)} width={58} /><line x1="206" x2="244" y1={y(i)} y2={y(i)} stroke="#8f8f8f" />
    </g>)}
    <Arrow x1={244} y1={y(0)} x2={244} y2={end - 15} /><Value x={244} y={end} value={f(terms.reduce((s, q) => s + q.a * q.v, 0), 4)} /><Label x={190} y={end + 4} anchor="end">sum</Label>
  </Drawing>;
}
export const ToeplitzFigure = () => <Matrix title="Equal distances repeat along diagonals" values={toeplitz([1, .5, .25, .125], 4)} selected={[2, 0]} causal />;

export function FourierBasisFigure() {
  return <div className="hy-pair">{[['Constant (DC)', [1, 1, 1, 1]], ['Cosine: one cycle', [1, 0, -1, 0]], ['Sine: one cycle', [0, 1, 0, -1]], ['Alternating (Nyquist)', [1, -1, 1, -1]]].map(([name, v]) =>
    <Drawing key={name} title={name} height={126}><line x1="20" y1="48" x2="285" y2="48" stroke="#888" />
      {v.map((a, j) => <g key={j}><line x1={38 + j * 75} x2={38 + j * 75} y1="48" y2={48 - a * 36} stroke={computed} strokeWidth="3" /><circle cx={38 + j * 75} cy={48 - a * 36} r="4" fill={computed} /><Label x={38 + j * 75} y={116}>t={j}: {short(a)}</Label></g>)}
    </Drawing>)}</div>;
}
export function FourierPipelineFigure() {
  return <Drawing title="Samples become frequency coordinates, multiply, and return" height={320} note="Each frequency bin multiplies as two complex numbers: (a + ib)(c + id) = (ac − bd) + i(ad + bc).">
    {[[75, 'input u', input, 'a + ib'], [225, 'filter h', learned, 'c + id']].map(([x, name, color, bin]) => <g key={name}><Value x={x} y={18} value={name} color={color} /><Arrow x1={x} y1={33} x2={x} y2={58} /><Op x={x} y={73} symbol="pad, FFT" /><Arrow x1={x} y1={88} x2={x} y2={113} /><Value x={x} y={128} value={bin} /><Arrow x1={x} y1={143} x2={x < 150 ? 139 : 161} y2={176} /></g>)}
    <Op x={150} y={191} symbol="×" /><Arrow x1={150} y1={206} x2={150} y2={231} /><Op x={150} y={246} symbol="inverse FFT" /><Arrow x1={150} y1={261} x2={150} y2={286} /><Value x={150} y={301} value="crop: output y" />
  </Drawing>;
}
export function PaddingFigure() {
  const full = fullConvolution([1, 2, 3, 4], [1, .5, .25, .125]), wrapped = circularConvolution([1, 2, 3, 4], [1, .5, .25, .125]), at = a => [150 + 86 * Math.cos(a), 112 + 86 * Math.sin(a)];
  return <div className="hy-pair">
    <Drawing title="Padded: 4 + 4 − 1 = 7 separate outputs" height={170} note="A length of 8 leaves one spare zero after the tail. Crop to the first four afterwards.">
      {full.map((v, i) => <g key={i}><Value x={40 + (i % 4) * 73} y={40 + Math.floor(i / 4) * 76} value={short(v)} color={i < 4 ? computed : learned} /><Label x={40 + (i % 4) * 73} y={18 + Math.floor(i / 4) * 76}>t={i}</Label></g>)}
      <Label x={12} y={160} anchor="start" color={learned}>the tail: t = 4, 5 and 6</Label>
    </Drawing>
    <Drawing title="Unpadded: only four slots, so the tail wraps round" height={224} note="Slots 0, 1 and 2 have each received a tail value that does not belong there.">
      {range(4).map(i => { const a = i * Math.PI / 2 - Math.PI / 2, side = i % 2, [xa, ya] = at(a + (side ? .22 : .36)), [xb, yb] = at(a + Math.PI / 2 - (side ? .36 : .22)); return <path key={i} d={`M${xa} ${ya}A86 86 0 0 1 ${xb} ${yb}`} fill="none" stroke="#8f8f8f" />; })}
      {wrapped.map((v, i) => { const a = i * Math.PI / 2 - Math.PI / 2, [x, y] = at(a); return <g key={i}><Value x={x} y={y} value={short(v)} /><Label x={i === 1 ? 280 : i === 3 ? 20 : 112} y={i % 2 ? y + 4 : y + (i ? 9 : 1)}>{i}</Label></g>; })}
      <Label x={150} y={96}>tail 4 → slot 0</Label><Label x={150} y={116}>tail 5 → slot 1</Label><Label x={150} y={136}>tail 6 → slot 2</Label>
    </Drawing>
  </div>;
}

export function GateCircuit() {
  return <Drawing title="One channel: gate, filter, gate" height={376}>
    <Value x={50} y={18} value="value v" color={input} /><Value x={210} y={18} value="sending gate k" color={input} />
    <Arrow x1={50} y1={33} x2={116} y2={64} /><Arrow x1={210} y1={33} x2={144} y2={64} /><Op x={130} y={79} symbol="×" />
    <Arrow x1={130} y1={94} x2={130} y2={121} /><Value x={130} y={136} value="sent z" /><Arrow x1={130} y1={151} x2={130} y2={178} /><Op x={130} y={193} symbol="filter h: add delayed z" color={learned} />
    <Arrow x1={130} y1={208} x2={130} y2={235} /><Value x={130} y={250} value="arrived r" /><Arrow x1={130} y1={265} x2={130} y2={292} /><Op x={130} y={307} symbol="×" />
    <Value x={232} y={307} value="receiving gate q" color={input} /><Arrow x1={166} y1={307} x2={147} y2={307} /><Arrow x1={130} y1={322} x2={130} y2={343} /><Value x={130} y={358} value="output y" />
  </Drawing>;
}
// Positions run down; each operation runs across. The fan shows which senders reach which receivers.
export function GateRails({ v, k, q, h }) {
  const r = gatedConvolution(v, h, q, k), y = t => 58 + 34 * t;
  const columns = [[26, 'v', v, input], [66, 'k', k, input], [106, 'z', r.transmitted, computed], [196, 'r', r.filtered, computed], [236, 'q', q, input], [276, 'y', r.output, computed]];
  return <Drawing title="The same route with numbers, one position per row" height={y(v.length - 1) + 22} note="Read across: v × k = z, the filter adds earlier z values into r, and r × q = y. Values are rounded to fit.">
    <Label x={66} y={14}>send gate</Label><Label x={151} y={14} color={learned}>filter h</Label><Label x={236} y={14}>receive gate</Label>
    {columns.map(([x, name, , color]) => <Label key={name} x={x} y={36} color={color}>{name}</Label>)}
    {range(v.length).flatMap(t => range(t + 1).map(j => Math.abs(h[t - j] ?? 0) > 1e-9 && Math.abs(r.transmitted[j]) > 1e-9 && <line key={`${t}-${j}`} x1="129" x2="173" y1={y(j)} y2={y(t)} stroke={learned} strokeOpacity=".6" />))}
    {columns.map(([x, name, values, color]) => values.map((value, t) => <Label key={`${name}${t}`} x={x} y={y(t) + 4} color={color}>{short(value)}</Label>))}
  </Drawing>;
}
export const GateRailsFigure = () => <div className="hy-pair"><GateCircuit /><GateRails v={[1, 2, 3, 4]} k={[1, 0, -1, 2]} q={[1, 2, -1, .5]} h={[1, .5, .25, .125]} /></div>;

export function CoefficientFigure() {
  const r = gatedConvolution([1, 2, 3, 4], [1, .5, .25, .125], [1, 2, -1, .5], [1, 0, -1, 2]);
  return <div className="hy-pair"><Matrix title="Coefficient from each sender to each receiver" values={r.matrix} selected={[3, 2]} causal />
    <Drawing title="The outlined coefficient multiplies one value" height={66}>
      <Label x={46} y={16}>coefficient</Label><Value x={46} y={42} value="−0.25" /><Label x={98} y={46}>×</Label><Label x={146} y={16} color={input}>v₂</Label><Value x={146} y={42} value="3" color={input} /><Label x={190} y={46}>=</Label><Label x={246} y={16}>contribution</Label><Value x={246} y={42} value="−0.75" />
    </Drawing></div>;
}
export function PathGeometry({ t, j, paths }) {
  const y = i => 40 + i * 84;
  return <Drawing title={`Routes from sender ${j} to receiver ${t}`} height={paths.length ? y(paths.length) - 12 : 40} note="Multiply the four numbers along a row, then add the rows. The middle circle is the intermediate position m.">
    {!paths.length && <Label x={150} y={24}>No route: this sender comes later.</Label>}
    {paths.map((s, i) => <g key={s.m}>
      <Label x={24} y={y(i) - 22}>j</Label><Label x={150} y={y(i) - 22}>m: k = {short(s.factors[2])}</Label><Label x={296} y={y(i) - 22} anchor="end">t: q = {short(s.factors[0])}</Label>
      <Value x={24} y={y(i)} value={j} color={input} /><Arrow x1={40} y1={y(i)} x2={134} y2={y(i)} /><Value x={150} y={y(i)} value={s.m} /><Arrow x1={166} y1={y(i)} x2={258} y2={y(i)} /><Value x={274} y={y(i)} value={t} />
      <Label x={86} y={y(i) + 18} color={learned}>φ = {short(s.factors[3])}</Label><Label x={212} y={y(i) + 18} color={learned}>h = {short(s.factors[1])}</Label>
      <Label x={150} y={y(i) + 36} color={computed}>product {f(s.coefficient, 4)}</Label>
    </g>)}
    {paths.length > 0 && <Label x={4} y={y(paths.length) - 18} anchor="start">Sum of the rows = {f(paths.reduce((a, b) => a + b.coefficient, 0), 5)}</Label>}
  </Drawing>;
}
export const HierarchyFigure = () => <PathGeometry j={1} t={3} paths={gatePaths([1, -.25, .5, 0], [1, -.5, 2, 1], [.5, 1, 0, -1], [1, -.5, 0, 0], 3, 1)} />;

export function FilterNetworkFigure() {
  const layers = [[40, 9, 'features', input, 5], [150, 32, 'sine units', computed, 7], [260, 16, 'raw values', computed, 5]], y = (n, i) => 106 + (i - (n - 1) / 2) * 25;
  return <>
    <Drawing title="Every lag r has a fixed place on the ruler s = r / 59" height={54} note="Nine features describe a place on the ruler: s itself, and a sine and a cosine at 1, 2, 4 and 8 cycles.">
      <line x1="25" x2="275" y1="18" y2="18" stroke={input} />{[0, 15, 30, 45, 59].map(r => <g key={r}><line x1={25 + 250 * r / 59} x2={25 + 250 * r / 59} y1="11" y2="25" stroke={input} /><Label x={25 + 250 * r / 59} y={46}>r = {r}</Label></g>)}
    </Drawing>
    <div className="hy-pair">
      <Drawing title="One shared network turns them into 16 channel values" height={232} note="Only some units are drawn in each layer.">
        {layers.slice(0, 2).map(([x, , , , n], l) => range(n).flatMap(i => range(layers[l + 1][4]).map(j => <line key={`${l}${i}${j}`} x1={x + 9} x2={layers[l + 1][0] - 9} y1={y(n, i)} y2={y(layers[l + 1][4], j)} stroke={learned} strokeOpacity=".3" />)))}
        {layers.map(([x, count, name, color, n]) => <g key={x}><Label x={x} y={14}>{count}</Label>{range(n).map(i => <circle key={i} cx={x} cy={y(n, i)} r="9" fill="#111" stroke={color} />)}<Label x={x} y={222}>{name}</Label></g>)}
      </Drawing>
      <Drawing title="A positive envelope scales each raw value" height={176} note="Envelope = exp(−s × rate). The learned rate is always positive.">
        <Value x={66} y={18} value="raw value" /><Value x={230} y={18} value="envelope" color={learned} /><Arrow x1={66} y1={33} x2={136} y2={72} /><Arrow x1={230} y1={33} x2={164} y2={72} /><Op x={150} y={87} symbol="×" /><Arrow x1={150} y1={102} x2={150} y2={139} /><Value x={150} y={154} value="coefficient hᵣ" />
      </Drawing>
    </div>
  </>;
}
export function CoordinateFigure() {
  const h = (r, d) => Math.exp(-r / d) * Math.cos(2 * Math.PI * r / d);
  return <Plot title="Appending samples must not move the old ruler" xLabel="lag r" yLabel="coefficient" series={[{ label: 'fixed ruler r/7', values: range(8).map(r => [r, h(r, 7)]) }, { label: 'stretched ruler r/3', values: range(4).map(r => [r, h(r, 3)]) }]} />;
}
export function GradientFigure() {
  return <Drawing title="Two coefficients share one error" height={306} note="One step of size 0.1 changes h from [0.5, 0.25] to [0.65, 0.325], and the output from 1.25 to 1.625.">
    <Value x={66} y={18} value="u₁ = 2" color={input} /><Value x={234} y={18} value="u₀ = 1" color={input} />
    <Arrow x1={66} y1={33} x2={136} y2={78} /><Arrow x1={234} y1={33} x2={164} y2={78} /><Label x={76} y={76} anchor="end" color={learned}>h₀ = 0.5</Label><Label x={224} y={76} anchor="start" color={learned}>h₁ = 0.25</Label>
    <Op x={150} y={93} symbol="+" /><Arrow x1={150} y1={108} x2={150} y2={131} /><Value x={150} y={146} value="output 1.25" /><Label x={206} y={150} anchor="start">target 2</Label>
    <Arrow x1={150} y1={161} x2={150} y2={184} /><Value x={150} y={199} value="error −0.75" />
    <Arrow x1={130} y1={214} x2={72} y2={249} color={gradient} dashed /><Arrow x1={170} y1={214} x2={228} y2={249} color={gradient} dashed />
    <Value x={66} y={264} value="−1.5" color={gradient} /><Value x={234} y={264} value="−0.75" color={gradient} />
    <Label x={66} y={296} color={gradient}>error × u₁</Label><Label x={234} y={296} color={gradient}>error × u₀</Label>
  </Drawing>;
}
function GateGraph({ names, color, back, title }) {
  const Edge = ({ x1, y1, x2, y2 }) => back ? <Arrow x1={x2} y1={y2} x2={x1} y2={y1} color={gradient} dashed /> : <Arrow x1={x1} y1={y1} x2={x2} y2={y2} />;
  return <Drawing title={title} height={296}>
    <Value x={60} y={18} value={names[0]} color={color} /><Value x={240} y={18} value={names[1]} color={color} />
    <Edge x1={60} y1={34} x2={134} y2={64} /><Edge x1={240} y1={34} x2={166} y2={64} /><Op x={150} y={80} symbol="×" /><Edge x1={150} y1={96} x2={150} y2={130} />
    <Value x={50} y={146} value={names[2]} color={back ? color : learned} /><Edge x1={67} y1={146} x2={133} y2={146} /><Op x={150} y={146} symbol="Σ" /><Edge x1={150} y1={162} x2={150} y2={196} />
    <Value x={250} y={212} value={names[3]} color={color} /><Edge x1={233} y1={212} x2={167} y2={212} /><Op x={150} y={212} symbol="×" /><Edge x1={150} y1={228} x2={150} y2={262} />
    <Value x={150} y={278} value={names[4]} color={back ? gradient : computed} />
  </Drawing>;
}
export function GatedBackwardFigure() {
  return <div className="hy-pair"><GateGraph title="Forward: four inputs meet" names={['k', 'v', 'h', 'q', 'output']} color={input} /><GateGraph title="Backward: four derivatives return" names={['dk', 'dv', 'dh', 'dq', 'output error']} color={gradient} back /></div>;
}
export function InputGradientChainFigure() {
  const xs = [50, 150, 250], names = ['q', 'k', 'v'];
  return <div className="hy-pair">
    <Drawing title="Forward: one input X makes three streams" height={176}><Value x={150} y={18} value="X" color={input} />
      {xs.map((x, i) => <g key={x}><Arrow x1={150 + (i - 1) * 12} y1={33} x2={x} y2={71} />{range(4).map(c => <rect key={c} x={x - 15 + 16 * (c % 2)} y={74 + 16 * (c >> 1)} width="13" height="13" fill="#e6bb6025" stroke={learned} />)}<text x={x + 20} y={94} fill={learned}><Sub base="W" sub={names[i]} /></text><Arrow x1={x} y1={108} x2={x} y2={143} /><Value x={x} y={158} value={names[i]} /></g>)}
    </Drawing>
    <Drawing title="Backward: each stream returns through its own weights" height={200} note="The total dX needs all three branches. Following v alone omits two of them.">
      {xs.map((x, i) => <g key={x}><Value x={x} y={18} value={`d${names[i]}`} color={gradient} /><Arrow x1={x} y1={33} x2={x} y2={59} color={gradient} dashed /><rect x={x - 25} y="60" width="50" height="28" rx="5" fill="#1b1b1b" stroke={gradient} /><text x={x - 17} y="78"><tspan>× </tspan><Sub base="W" sub={names[i]} /></text><Arrow x1={x} y1={89} x2={150 + (i - 1) * 12} y2={126} color={gradient} dashed /></g>)}
      <Op x={150} y={141} symbol="+" width={44} color={gradient} /><Arrow x1={150} y1={156} x2={150} y2={170} color={gradient} /><Value x={150} y={185} value="dX" color={gradient} />
    </Drawing>
  </div>;
}

const Cells = ({ x = 8, y, rows, cols, size = 5.8, color }) => range(rows * cols).map(i => <rect key={i} x={x + (i % cols) * size} y={y + Math.floor(i / cols) * 10} width={size - 1.2} height="8" fill={`${color}25`} stroke={color} strokeWidth=".7" />);
export function SequenceBlockFigure() {
  return <>
    <Drawing title="Look up one learned row for each symbol" height={158} note="Symbol A has token number 0, so a position holding A receives row 0 of the table: 16 features.">
      {['A', 'C', 'G', 'T', 'D', 'N', 'R', 'S'].map((s, r) => <g key={s}><Label x={44} y={14.5 + r * 15} color={r === 0 ? input : undefined}>{s}</Label>{range(16).map(c => <rect key={c} x={60 + c * 11} y={5 + r * 15} width="9.5" height="11" fill="#e6bb6025" stroke={learned} />)}</g>)}
      <rect x="57.5" y="2.5" width="180" height="16" fill="none" stroke="white" strokeWidth="1.6" />
      <Route points={[[239, 10], [270, 10], [270, 146], [240, 146]]} />{range(16).map(c => <rect key={c} x={60 + c * 11} y="140" width="9.5" height="11" fill="#c5a5e830" stroke={computed} />)}<Label x={50} y={150} anchor="end">x</Label>
    </Drawing>
    <Drawing title="Widths drawn to one scale: every feature column is shown" height={200} note="Four of the 60 positions are drawn. The projection makes three streams of 16 features from one.">
      <Label x={8} y={14} anchor="start">60 positions × 16 features</Label><Cells y={22} rows={4} cols={16} color={computed} />
      <Arrow x1={54} y1={66} x2={54} y2={104} /><Label x={68} y={90} anchor="start" color={learned}>linear 16 → 48</Label>
      <Cells y={110} rows={4} cols={16} color={computed} /><Cells x={103} y={110} rows={4} cols={16} color={input} /><Cells x={198} y={110} rows={4} cols={16} color={learned} />
      {['q', 'k', 'v'].map((n, i) => <Label key={n} x={54 + 95 * i} y={168}>{n}: 16</Label>)}<Label x={8} y={192} anchor="start">60 positions × 48 features</Label>
    </Drawing>
    <div className="hy-pair">
      <Drawing title="One block, first half: mix positions" height={612} note="Each “3 taps” step lets a position read itself and the two positions before it, one channel at a time.">
        <Value x={150} y={18} value="16 features in" color={input} /><Route points={[[92, 18], [8, 18], [8, 546], [186, 546]]} />
        <Arrow x1={150} y1={33} x2={150} y2={53} /><Op x={150} y={68} symbol="LayerNorm" /><Arrow x1={150} y1={83} x2={150} y2={103} /><Op x={150} y={118} symbol="linear 16 → 48" />
        {['q', 'k', 'v'].map((n, i) => <g key={n}><Arrow x1={150 + (i - 1) * 24} y1={133} x2={56 + 98 * i} y2={161} /><Value x={56 + 98 * i} y={176} value={n} /><Arrow x1={56 + 98 * i} y1={191} x2={56 + 98 * i} y2={211} /><Op x={56 + 98 * i} y={226} symbol="3 taps" /></g>)}
        <Arrow x1={154} y1={241} x2={190} y2={269} /><Arrow x1={252} y1={241} x2={214} y2={269} /><Op x={202} y={284} symbol="×" /><Label x={226} y={288} anchor="start">k × v</Label>
        <Arrow x1={194} y1={299} x2={146} y2={327} /><Arrow x1={210} y1={299} x2={244} y2={327} /><Op x={138} y={342} symbol="long filter h" color={learned} /><Op x={248} y={342} symbol="local skip" color={learned} />
        <Arrow x1={146} y1={357} x2={190} y2={385} /><Arrow x1={244} y1={357} x2={214} y2={385} /><Op x={202} y={400} symbol="+" />
        <Arrow x1={202} y1={415} x2={202} y2={431} /><Route points={[[56, 241], [56, 446], [186, 446]]} /><Op x={202} y={446} symbol="×" />
        <Arrow x1={202} y1={461} x2={202} y2={481} /><Op x={202} y={496} symbol="linear 16 → 16" /><Arrow x1={202} y1={511} x2={202} y2={531} /><Op x={202} y={546} symbol="+" /><Arrow x1={202} y1={561} x2={202} y2={579} /><Value x={202} y={594} value="16 features out" />
        <Label x={14} y={566} anchor="start">first residual</Label>
      </Drawing>
      <Drawing title="One block, second half: update each position" height={612} note="Four or six circles stand for each layer. The second block repeats both halves; the features at position 59 then give three class scores.">
        <Value x={134} y={18} value="16 features in" color={input} /><Route points={[[76, 18], [8, 18], [8, 346], [118, 346]]} />
        <Arrow x1={134} y1={33} x2={134} y2={53} /><Op x={134} y={68} symbol="LayerNorm" /><Arrow x1={134} y1={83} x2={134} y2={118} />
        {[[132, 4, '16'], [202, 6, '32, GELU'], [272, 4, '16']].map(([y, n, name], l, all) => <g key={y}>{l < 2 && range(n).flatMap(i => range(all[l + 1][1]).map(j => <line key={`${i}${j}`} x1={134 + (i - (n - 1) / 2) * 32} x2={134 + (j - (all[l + 1][1] - 1) / 2) * 32} y1={y + 9} y2={all[l + 1][0] - 9} stroke={learned} strokeOpacity=".35" />))}{range(n).map(i => <circle key={i} cx={134 + (i - (n - 1) / 2) * 32} cy={y} r="9" fill="#111" stroke={computed} />)}<Label x={238} y={y + 4} anchor="start">{name}</Label></g>)}
        <Arrow x1={134} y1={285} x2={134} y2={331} /><Op x={134} y={346} symbol="+" /><Label x={14} y={366} anchor="start">second residual</Label>
        <Arrow x1={134} y1={361} x2={134} y2={401} /><Op x={134} y={416} symbol="repeat both halves" /><Arrow x1={134} y1={431} x2={134} y2={461} /><Op x={134} y={476} symbol="take position 59" /><Arrow x1={134} y1={491} x2={134} y2={521} /><Op x={134} y={536} symbol="linear 16 → 3" /><Arrow x1={134} y1={551} x2={134} y2={579} /><Value x={134} y={594} value="EI, IE, N scores" />
      </Drawing>
    </div>
  </>;
}
export function NextTokenFigure() {
  return <Drawing title="Each output is trained to predict the next symbol" height={122}>{['A', 'C', 'G', 'T'].map((s, i) => <g key={s}><Label x={38 + 75 * i} y={14}>input {i}</Label><Value x={38 + 75 * i} y={38} value={s} color={input} />{i < 3 && <><Arrow x1={38 + 75 * i} y1={53} x2={38 + 75 * i} y2={89} /><Value x={38 + 75 * i} y={104} value={`predict ${'CGT'[i]}`} width={70} /></>}</g>)}</Drawing>;
}

export function DnaWindowFigure() {
  return <div className="hy-pair"><Drawing title="Splicing removes an intron from the RNA copy" height={158} note="The DNA itself is not cut. A window labelled N has neither kind of boundary at its centre.">
    <Label x={56} y={14}>exon</Label><Label x={150} y={14}>intron</Label><Label x={244} y={14}>exon</Label>
    <rect x="20" y="24" width="77" height="12" fill={input} /><rect x="97" y="27" width="109" height="6" fill="#777" /><rect x="206" y="24" width="77" height="12" fill={input} />
    <Label x={108} y={58}>EI</Label><Label x={196} y={58}>IE</Label><Arrow x1={46} y1={42} x2={84} y2={108} /><Arrow x1={256} y1={42} x2={218} y2={108} />
    <rect x="74" y="112" width="76" height="12" fill={computed} /><rect x="152" y="112" width="76" height="12" fill={computed} /><Label x={151} y={148}>joined exons in the mature RNA</Label>
  </Drawing><DnaStrip title="An observed window with an EI boundary (source row 3)" sequence={examples.workedSequence.sequence} /></div>;
}
export function DataRolesFigure() {
  return <Drawing title="Rows that share a source or a sequence stay together" height={194} note="3,190 rows contain 3,005 different sequences. Removing one sequence that has two conflicting labels leaves 3,004.">
    <Value x={72} y={18} value="source A" color={input} /><Value x={228} y={18} value="source B" color={input} />
    <Arrow x1={60} y1={33} x2={36} y2={75} /><Arrow x1={84} y1={33} x2={108} y2={75} /><Arrow x1={216} y1={33} x2={192} y2={75} /><Arrow x1={240} y1={33} x2={264} y2={75} />
    {[[36, 'GTA…'], [108, 'CCT…'], [192, 'CCT…'], [264, 'TGA…']].map(([x, s]) => <Value key={x} x={x} y={90} value={s} width={58} />)}
    <line x1="138" x2="162" y1="90" y2="90" stroke="white" strokeWidth="2" /><Label x={150} y={124}>same sequence</Label>
    <Arrow x1={150} y1={131} x2={150} y2={161} /><Op x={150} y={176} symbol="all four rows go to one role" />
  </Drawing>;
}
export function LearningCurvesFigure() {
  return <Plot title="Validation loss of four models over 80 epochs" xLabel="epoch" yLabel="validation cross-entropy" height={240} note="White-ringed dots mark the epoch chosen for each model: the lowest point of its curve."
    series={examples.fits.map(r => ({ label: `${r.kind}, seed ${r.seed}`, values: r.history.map(h => [h[0], h[1]]) }))} points={examples.fits.map((r, i) => ({ series: i, x: r.selected_epoch, y: r.history[r.selected_epoch - 1][1], label: `${r.kind}, seed ${r.seed}: epoch ${r.selected_epoch}` }))} />;
}
export function CounterfactualFigure() {
  const r = examples.workedSequence;
  return <div className="hy-pair"><DnaStrip title="Replace GT by AA at indices 30 and 31" sequence={r.edited_sequence} reference={r.sequence} selected={[30, 31]} note="Amber: edited symbols. Cyan: symbols as observed." /><Bars title="Class probabilities from the gated model, seed 29" current={r.after_probabilities} reference={r.before_probabilities} note="Filled bars: after the edit. White outlines: before the edit." /></div>;
}

export function OverlapFigure() {
  const h = [1, .5, .25, .125], blocks = [0, 2].map(start => ({ start, out: fullConvolution([1, 2, 3, 4].slice(start, start + 2), h) })), full = fullConvolution([1, 2, 3, 4], h), x = t => 58 + t * 36.6;
  return <Drawing title="Two blocks of two inputs, lined up by output position" height={156} note="Amber cells are tails: outputs that arrive after their block has ended. Add each column.">
    <Label x={2} y={16} anchor="start">time</Label>{full.map((_, t) => <Label key={t} x={x(t)} y={16}>{t}</Label>)}
    {blocks.map((b, i) => <g key={i}><Label x={2} y={46 + 38 * i} anchor="start">b{i}</Label>{b.out.map((v, k) => <g key={k}><rect x={x(b.start + k) - 18} y={27 + 38 * i} width="36" height="29" fill={k >= 2 ? '#e6bb6022' : '#c5a5e81c'} stroke={k >= 2 ? learned : computed} /><Label x={x(b.start + k)} y={46 + 38 * i} color={k >= 2 ? learned : computed}>{short(v)}</Label></g>)}</g>)}
    <line x1="42" x2="300" y1="110" y2="110" stroke="#888" /><Label x={2} y={134} anchor="start">sum</Label>{full.map((v, t) => <Label key={t} x={x(t)} y={134}>{short(v)}</Label>)}
  </Drawing>;
}
// One lane of stems per block; amber stems are the tail that belongs to later positions.
export function BlockLanes({ blocks, full }) {
  const bound = Math.max(1e-9, ...full.map(Math.abs), ...blocks.flatMap(b => b.convolved.map(Math.abs))), step = 246 / full.length, x = t => 52 + step * (t + .5), bottom = 24 + 46 * blocks.length;
  const lane = (values, start, own, y) => values.map((v, k) => Math.abs(v) > 1e-9 && <line key={k} x1={x(start + k)} x2={x(start + k)} y1={y} y2={y - v / bound * 19} stroke={k >= own ? learned : computed} strokeWidth={Math.min(8, step * .5)} />);
  return <Drawing title="What each block adds to every output position" height={bottom + 46} note="Violet stems fall inside the block. Amber stems are its tail. All lanes share one vertical scale.">
    {blocks.map((b, i) => <g key={i}><Label x={2} y={28 + 46 * i} anchor="start">block {i}</Label><line x1="50" x2="298" y1={24 + 46 * i} y2={24 + 46 * i} stroke="#555" />{lane(b.convolved, b.start, b.input.length, 24 + 46 * i)}</g>)}
    <Label x={2} y={bottom + 4} anchor="start">sum</Label><line x1="50" x2="298" y1={bottom} y2={bottom} stroke="#aaa" />{lane(full, 0, full.length, bottom)}
    {full.map((_, t) => <Label key={t} x={x(t)} y={bottom + 38}>{t}</Label>)}
  </Drawing>;
}
export function BlockToeplitzFigure() {
  const matrix = toeplitz([.5, 1, -.25, .125], 6), x = j => 50 + 41 * j, y = i => 22 + 41 * i;
  return <Drawing title="The lag matrix cut into 2 × 2 blocks (B = 2, K = 4)" height={272} note="Dashed outlines mark H₀, H₁ and H₂. The white cell is H₂[0, 1]: receiver 4, sender 1, lag 3, coefficient 0.125.">
    {range(6).map(j => <Label key={j} x={x(j) + 20} y={14}>{j}</Label>)}
    {matrix.map((row, i) => <g key={i}><Label x={38} y={y(i) + 24}>{i}</Label>{row.map((v, j) => j <= i ? <g key={j}><rect x={x(j) + 2} y={y(i) + 2} width="37" height="37" fill={v > 0 ? '#8e6b2355' : v < 0 ? '#315f8b77' : '#222'} stroke="#555" /><Label x={x(j) + 20.5} y={y(i) + 25}>{short(v)}</Label></g> : <rect key={j} x={x(j) + 2} y={y(i) + 2} width="37" height="37" fill="none" stroke="#2c2c2c" />)}</g>)}
    {[0, 1, 2].map(j => <g key={j}><rect x={x(0)} y={y(2 * j) + 1} width="82" height="80" fill="none" stroke={computed} strokeWidth="2" strokeDasharray="4 3" /><Label x={12} y={y(2 * j) + 45} color={computed}>{['H₀', 'H₁', 'H₂'][j]}</Label></g>)}
    <rect x={x(1) + 1.5} y={y(4) + 2} width="38" height="37" fill="none" stroke="white" strokeWidth="2.5" />
  </Drawing>;
}

export function ModalRegisters({ row, residues, poles, title = 'One state for each mode' }) {
  const y = i => 84 + 78 * i, end = y(residues.length) - 8;
  return <Drawing title={title} height={end + 18} note="Old state × λ, plus the input, gives the new state. The new state × R is what this mode adds to the output. Values are rounded to fit.">
    <Value x={112} y={18} value={`input ${short(row.input)}`} color={input} />
    <Label x={30} y={58}>old state</Label><Label x={168} y={58}>new state</Label>
    {residues.map((R, i) => <g key={i}>
      <Arrow x1={112} y1={i ? y(i - 1) + 11 : 33} x2={112} y2={y(i) - 11} color={input} />
      <Value x={30} y={y(i)} value={short(row.before[i])} width={52} /><Arrow x1={57} y1={y(i)} x2={101} y2={y(i)} /><Label x={78} y={y(i) - 7} color={learned}>×{short(poles[i])}</Label>
      <circle cx="112" cy={y(i)} r="10" fill="#1b1b1b" stroke="#d0d0d0" /><line x1="107" x2="117" y1={y(i)} y2={y(i)} stroke="#dedede" /><line x1="112" x2="112" y1={y(i) - 5} y2={y(i) + 5} stroke="#dedede" />
      <Arrow x1={123} y1={y(i)} x2={141} y2={y(i)} /><Value x={168} y={y(i)} value={short(row.state[i])} width={52} />
      <Arrow x1={195} y1={y(i)} x2={239} y2={y(i)} /><Label x={215} y={y(i) - 7} color={learned}>×{short(R)}</Label><Value x={266} y={y(i)} value={short(row.contributions[i])} width={52} />
      <Route points={[[168, y(i) + 15], [168, y(i) + 27], [30, y(i) + 27], [30, y(i) + 16]]} /><Label x={176} y={y(i) + 34} anchor="start">next old state</Label>
    </g>)}
    <Label x={4} y={end + 10} anchor="start" color={computed}>output = sum of last column = {f(row.output, 4)}</Label>
  </Drawing>;
}
export function ModesFigure() {
  const R = [.6, .4], p = [.5, -.25];
  return <div className="hy-pair"><Plot title="Two decay patterns add into one filter" xLabel="lag r" yLabel="coefficient" series={[{ label: 'mode 0: 0.6 × 0.5ʳ', values: range(6).map(r => [r, R[0] * p[0] ** r]) }, { label: 'mode 1: 0.4 × (−0.25)ʳ', values: range(6).map(r => [r, R[1] * p[1] ** r]) }, { label: 'their sum h', values: modalFilter(R, p, 6).map((v, r) => [r, v]) }]} />
    <ModalRegisters row={modalScan([1, -2, .5, 3, -1, 2], R, p)[2]} residues={R} poles={p} title="The two states as input 0.5 arrives at position 2" /></div>;
}
export function ApproximationFigure() {
  const h = modalFilter([.6, .4], [.5, -.25], 6), r = finiteTruncation([1, -2, .5, 3, -1, 2], h, 2);
  return <div className="hy-pair"><Stems title="Keep the first two taps and drop the rest" values={r.approximation} reference={h} names={['short', 'full']} note="White rings: the full filter. Solid stems: the shortened one." />
    <Plot title="The output error stays below its bound" xLabel="output position" yLabel="absolute error" series={[{ label: 'actual error', values: r.errors.map((v, i) => [i, v]) }, { label: 'largest input × dropped mass', values: r.errors.map((_, i) => [i, r.bound]) }]} /></div>;
}
export function HankelFigure() {
  const h = modalFilter([.6, .4], [.5, -.25], 11);
  return <Matrix title="Hankel matrix: row i, column j holds coefficient i + j" values={range(6).map(i => range(6).map(j => h[i + j]))} selected={[2, 1]} note="Equal coefficients run from lower left to upper right. The outlined cell is h₃. “≈0” marks values below 0.0005." />;
}
export function DistillationFigure() {
  return <div className="hy-pair">
    <Drawing title="First read: the current input and the old states" height={212}>
      <Value x={66} y={18} value="input uₜ" color={input} /><Value x={234} y={18} value="states sₜ₋₁" /><Arrow x1={66} y1={33} x2={66} y2={61} /><Arrow x1={234} y1={33} x2={234} y2={61} /><Op x={66} y={76} symbol="× h₀" color={learned} /><Op x={234} y={76} symbol="weighted sum" color={learned} /><Arrow x1={66} y1={91} x2={136} y2={123} /><Arrow x1={234} y1={91} x2={164} y2={123} /><Op x={150} y={138} symbol="+" /><Arrow x1={150} y1={153} x2={150} y2={179} /><Value x={150} y={194} value="output yₜ" />
    </Drawing>
    <Drawing title="Then update: the same two become the new states" height={212} note="States are read before the update, so the delayed part of this filter starts one step later.">
      <Value x={66} y={18} value="input uₜ" color={input} /><Value x={234} y={18} value="states sₜ₋₁" /><Arrow x1={234} y1={33} x2={234} y2={61} /><Op x={234} y={76} symbol="× λ" color={learned} /><Arrow x1={66} y1={33} x2={136} y2={123} /><Arrow x1={234} y1={91} x2={164} y2={123} /><Op x={150} y={138} symbol="+" /><Arrow x1={150} y1={153} x2={150} y2={179} /><Value x={150} y={194} value="states sₜ" />
    </Drawing>
  </div>;
}

export function MechanismMapFigure() {
  return <div className="hy-pair">
    <Drawing title="Fixed convolution: one weight per lag" height={186} note="Hyena also multiplies by k before this sum and by q after it.">
      {range(3).map(i => <g key={i}><Value x={42 + 108 * i} y={18} value={`u${'₀₁₂'[i]}`} color={input} /><Arrow x1={42 + 108 * i} y1={33} x2={[136, 150, 164][i]} y2={93} /></g>)}
      <Label x={66} y={80} anchor="end" color={learned}>h₂</Label><Label x={157} y={60} anchor="start" color={learned}>h₁</Label><Label x={234} y={80} anchor="start" color={learned}>h₀</Label>
      <Op x={150} y={108} symbol="+" /><Arrow x1={150} y1={123} x2={150} y2={153} /><Value x={150} y={168} value="y₂" />
    </Drawing>
    <Drawing title="Selective state: the input changes the update" height={186} note="Earlier inputs reach the output only through the carried state.">
      <Value x={80} y={18} value="old state s" /><Value x={234} y={18} value="input u" color={input} /><Arrow x1={80} y1={33} x2={134} y2={70} /><Arrow x1={234} y1={33} x2={180} y2={70} /><Op x={155} y={85} symbol="A(u) s + B(u) u" /><Arrow x1={155} y1={100} x2={155} y2={130} /><Value x={155} y={145} value="new state" /><Route points={[[114, 145], [8, 145], [8, 18], [32, 18]]} /><Label x={14} y={174} anchor="start">kept for the next input</Label>
    </Drawing>
  </div>;
}
export function StripedFigure() {
  return <Drawing title="What each kind of layer must keep" height={228} note="The lengths illustrate the idea. They are not the layer schedule of a released model.">
    {[['short filter', '7 recent values', 60, input], ['medium filter', '128 recent values', 150, input], ['long filter', 'a few state values', 24, computed], ['attention', 'a key and a value for every past token', 292, learned]].map(([name, store, w, color], i) => <g key={name}><Label x={4} y={14 + 58 * i} anchor="start">{name}</Label><rect x="4" y={21 + 58 * i} width={w} height="9" fill={color} /><Label x={4} y={45 + 58 * i} anchor="start" color="#b9b9b9">{store}</Label></g>)}
  </Drawing>;
}
export function BenchmarkFigure() {
  const L = [4, 8, 16, 32], y = v => 160 - v / 1024 * 136;
  return <Drawing title="Growth of two operation counts" height={188} note="Cyan: L² pairwise terms. Violet: L log₂ L transform terms. Both use one scale. These are counts, not times.">
    <line x1="20" x2="290" y1="160" y2="160" stroke="#888" />{L.map((n, i) => <g key={n}><rect x={36 + 66 * i} y={y(n * n)} width="16" height={160 - y(n * n)} fill={input} /><rect x={56 + 66 * i} y={y(n * Math.log2(n))} width="16" height={160 - y(n * Math.log2(n))} fill={computed} /><Label x={54 + 66 * i} y={180}>L = {n}</Label>{i > 1 && <><Label x={44 + 66 * i} y={y(n * n) - 6} color={input}>{n * n}</Label>{i > 2 && <Label x={64 + 66 * i} y={y(n * Math.log2(n)) - 6} color={computed}>{n * Math.log2(n)}</Label>}</>}</g>)}
  </Drawing>;
}
export function FlashFactorizationFigure() {
  const grid = (x0, byColumn) => <>{range(16).map(i => <circle key={i} cx={x0 + 26 * (i % 4)} cy={42 + 26 * Math.floor(i / 4)} r="7" fill="#111" stroke={computed} />)}{range(4).map(i => byColumn ? <rect key={i} x={x0 - 11 + 26 * i} y="30" width="22" height="102" rx="9" fill="none" stroke={learned} /> : <rect key={i} x={x0 - 12} y={31 + 26 * i} width="102" height="22" rx="9" fill="none" stroke={learned} />)}</>;
  return <Drawing title="A 16-point transform as a 4 × 4 grid" height={192} note="First transform each column, then multiply by phase factors called twiddles, then transform each row. The last step puts the frequencies back in order.">
    <Label x={57} y={16}>4 column FFTs</Label>{grid(18, true)}<Arrow x1={112} y1={81} x2={190} y2={81} /><Label x={150} y={70}>× twiddle</Label><Label x={244} y={16}>4 row FFTs</Label>{grid(205, false)}<Arrow x1={244} y1={136} x2={244} y2={158} /><Op x={212} y={173} symbol="restore the bin order" />
  </Drawing>;
}

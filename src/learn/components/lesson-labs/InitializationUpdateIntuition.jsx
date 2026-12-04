import { Canvas, Label, Table, ink, round, textWidth } from './weight-initialization/WiShared.jsx';
import './initialization-update-intuition.css';

// One linear output z = Σ wᵢxᵢ, w = 0, target 1, loss ½(z − 1)², SGD rate 0.01, four ±1 inputs.
// Gradient update: Δwᵢ = η xᵢ, so every contribution Δwᵢxᵢ = +η. Independent case: one fixed
// sign pattern for Δwᵢ (+, −, −, −), whose contributions (+, +, −, +) partly cancel to 2η = η√4.
const input = [1, -1, 1, -1];
const rate = 0.01;
const cases = [
  { key: 'gradient', title: 'gradient update: Δwᵢ = η xᵢ', changes: input.map(x => rate * x) },
  { key: 'random', title: 'independent random ±η changes', changes: [rate, -rate, -rate, -rate] },
];
const text = value => (value > 0 ? `+${round(value, 2)}` : round(value, 2));

function rowsLayout(fs) {
  const rowH = 2.3 * fs;
  return { rowH, titleY: 1.1 * fs, first: 2.2 * fs + rowH / 2, height: 2.2 * fs + 5 * rowH + 0.4 * fs };
}
function UpdatePanel({ title, changes }) {
  const contributions = changes.map((change, i) => change * input[i]);
  const total = contributions.reduce((sum, value) => sum + value, 0);
  const describe = `${title}. Four inputs ${input.map(text).join(', ')}; weight changes ${changes.map(text).join(', ')}; contributions Δwᵢxᵢ ${contributions.map(text).join(', ')} stack to Δz = ${text(total)}.`;
  return <Canvas maxWidth={560} label={describe} height={(W, fs) => rowsLayout(fs).height}>{({ width: W, fs }) => {
    const L = rowsLayout(fs);
    const r = 0.95 * fs, cx = r + 2;
    const dwX = cx + r + 0.5 * fs, dwW = textWidth('Δw −0.01', fs);
    const valueW = textWidth('Δz +0.04', fs);
    const t0 = dwX + dwW + 0.6 * fs, t1 = W - valueW - 0.6 * fs;
    const x = value => t0 + value / (4 * rate) * (t1 - t0);
    let running = 0;
    return <>
      <Label x={0} y={L.titleY} fill={ink.text}>{title}</Label>
      <line x1={x(0)} x2={x(0)} y1={L.first - L.rowH / 2} y2={L.first + 4.5 * L.rowH} stroke={ink.axis} strokeDasharray="2 3" />
      {input.map((value, i) => {
        const y = L.first + i * L.rowH, from = running, to = running + contributions[i];
        running = to;
        const positive = contributions[i] > 0;
        return <g key={i}>
          <circle cx={cx} cy={y} r={r} fill={ink.dataFill} stroke={ink.data} strokeWidth="2" />
          <Label x={cx} y={y + 0.35 * fs} anchor="middle" fill={ink.data}>{value > 0 ? '+1' : '−1'}</Label>
          <Label x={dwX} y={y + 0.35 * fs} fill={ink.param}>{`Δw ${text(changes[i])}`}</Label>
          <rect x={Math.min(x(from), x(to))} y={y - 0.45 * fs} width={Math.abs(x(to) - x(from))} height={0.9 * fs} fill={positive ? ink.computed : ink.negative} fillOpacity="0.8" />
          <Label x={t1 + 0.6 * fs} y={y + 0.35 * fs} fill={positive ? ink.computed : ink.negative}>{text(contributions[i])}</Label>
        </g>;
      })}
      <rect x={x(0)} y={L.first + 4 * L.rowH - 0.55 * fs} width={Math.max(2, x(total) - x(0))} height={1.1 * fs} fill={ink.computed} />
      <Label x={0} y={L.first + 4 * L.rowH + 0.35 * fs} fill={ink.text}>total</Label>
      <Label x={t1 + 0.6 * fs} y={L.first + 4 * L.rowH + 0.35 * fs} fill={ink.computed} weight={700}>{`Δz ${text(total)}`}</Label>
    </>;
  }}</Canvas>;
}

export function CorrelatedUpdateFigure() {
  return <figure className="init-update-intuition" id="correlated-update">
    <p>One linear output z = Σwᵢxᵢ starts with w = 0, target y = 1 and loss ½(z − 1)². One SGD step uses rate η = 0.01. In each panel a row is one input: its value xᵢ (cyan), the weight change Δwᵢ (amber) and the contribution Δwᵢxᵢ drawn as a bar that starts where the previous one ended.</p>
    <div className="wi-pair">{cases.map(item => <UpdatePanel key={item.key} title={item.title} changes={item.changes} />)}</div>
    <p>In the gradient update every change learned its sign from the same input it later multiplies, so all four contributions are +0.01 and stack to Δz = <strong>0.04</strong>. With independent random signs, the same size of change partly cancels: this sign pattern gives 0.02, which is also the typical size over random patterns, η√4.</p>
    <Table caption="Same per-weight change magnitude η; different dependence on the input" headers={['Number of ±1 inputs', 'Independent random ±η changes: output RMS', 'This gradient update: output change']} rows={[4, 16, 64].map(width => [width, `η√n = ${(rate * Math.sqrt(width)).toFixed(2)}`, `ηn = ${(rate * width).toFixed(2)}`])} />
    <figcaption>Random-change RMS is an expectation over independent sign draws; the gradient change is exact for this constructed state. Neither is a measured deep-network training curve. This SGD example explains why independence cannot be reused after an update; it does not derive the later architecture-specific Adam μP recipe.</figcaption>
  </figure>;
}

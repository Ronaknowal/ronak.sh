import { FlowCheck, FlowChoice, FlowLab, FlowSlider, flowNumber } from './LessonFlow.jsx';
import { AdaptiveTable, around, Axes, Canvas, clipPolyline, ink, Label, pathOf, place, textWidth } from './PerceptronCanvas.jsx';
import './perceptron-labs.css';

// The reading-flow building blocks are shared (LessonFlow.jsx); these names keep the lesson's call sites short.
// Numbers print with a true minus sign; float dust below 1e-12 prints as 0.
export const fmt = (value, digits = 6) => (value === null || value === undefined || Number.isNaN(value) ? '—'
  : !Number.isFinite(value) ? (value > 0 ? '∞' : '−∞')
    : Math.abs(value) < 1e-12 ? '0' : flowNumber(value, digits));
export const NumberControl = props => <FlowSlider format={fmt} {...props} />;
export const Choice = FlowChoice;
export { FlowCheck };

// One colour per activation function, used in every plot of the lesson (§1, §4, §5).
export const activationColors = { step: '#d8d3cc', sigmoid: '#e8c36f', tanh: '#83b4e8', relu: '#c49be2', leaky_relu: '#e99b88', gelu: '#e98fc0', silu: '#7dd5e9' };

// A table that wraps its cells first and turns each row into a labelled card when it still does not fit.
export function PerceptronTable({ caption, headers, rows, captionHidden }) {
  return <AdaptiveTable caption={caption} headers={headers} rows={rows} captionHidden={captionHidden} />;
}

// A lab or interactive figure; `kind` is its provenance note, shown under the controls.
export function Frame({ id, title, children, kind }) {
  return <FlowLab id={id} label={title} note={kind}>{children}</FlowLab>;
}

// Signed contributions on one shared scale; colour follows sign (amber positive, blue negative).
export function SignedBars({ labels, values, extent = Math.max(1, ...values.map(Math.abs)) }) {
  return <div className="perceptron-bars" role="img" aria-label={`Signed contributions on a shared scale from ${fmt(-extent)} to ${fmt(extent)}: ${labels.map((l, i) => `${l} ${fmt(values[i])}`).join('; ')}`}>{labels.map((label, index) => <div className="perceptron-bar-row" key={label}><span>{label}</span><div className="perceptron-bar-track"><span className="perceptron-bar-zero" /><span className={`perceptron-bar-fill ${values[index] < 0 ? 'is-negative' : 'is-positive'}`} style={{
    left: values[index] < 0 ? `${50 + values[index] / extent * 50}%` : '50%',
    width: `${Math.abs(values[index]) / extent * 50}%`
  }} /></div><strong>{fmt(values[index])}</strong></div>)}</div>;
}

const palette = ['#e8c36f', '#83b4e8', '#c49be2', '#e99b88', '#d8d3cc', '#7dd5e9'];

// A function plot laid out at its measured width. A curve may carry its own label, drawn
// beside its right end (with a short leader when labels had to be fanned apart), so no
// legend is needed. Point labels are placed where they cross no curve, axis or other label.
export function CurvePlot({ title, curves, xDomain = [-6, 6], yDomain, selected, points = [], hollowPoints = [], xLabel = 'Score z', yLabel = 'Value', xTicks, yTicks, log = false, pointLabels = [], maxWidth = 560, aspect = 0.62 }) {
  const [xmin, xmax] = xDomain, [ymin, ymax] = yDomain;
  const xt = xTicks ?? [xmin, 0, xmax].filter((v, i, a) => a.indexOf(v) === i);
  const yt = yTicks ?? [ymin, 0, ymax].filter((v, i, a) => a.indexOf(v) === i && v >= ymin && v <= ymax);
  const labelled = curves.filter(curve => curve.label);
  const description = `${title ? `${title}. ` : ''}${xLabel} from ${fmt(xmin)} to ${fmt(xmax)}; ${yLabel} from ${fmt(ymin)} to ${fmt(ymax)}${log ? ' on a log scale' : ''}.${labelled.map(c => ` ${c.label}.`).join('')}`;
  const layout = (width, fs) => {
    const left = Math.max(...yt.map(t => textWidth(fmt(t, 3), fs))) + 0.7 * fs;
    const gutter = labelled.length ? Math.max(...labelled.map(c => textWidth(c.label, fs))) + 1.5 * fs : 0;
    const useGutter = labelled.length > 0 && gutter <= 0.42 * width;
    const right = useGutter ? gutter : Math.max(0.9 * fs, textWidth(fmt(xt[xt.length - 1]), fs) / 2 + 2);
    const top = 1.8 * fs, plotW = width - left - right;
    const plotH = Math.max(labelled.length > 3 ? 1.45 * fs * labelled.length + fs : 7 * fs, Math.min(plotW * aspect, 15 * fs));
    return { left, right, top, plotW, plotH, useGutter, height: top + plotH + 3.3 * fs };
  };
  return <figure className="perceptron-plot">{title && <figcaption>{title}</figcaption>}
    <Canvas label={description} maxWidth={maxWidth} height={(w, fs) => layout(w, fs).height}>{({ width, fs }) => {
      const L = layout(width, fs);
      const box = { x0: L.left, x1: L.left + L.plotW, y0: L.top, y1: L.top + L.plotH };
      const tr = v => (log ? Math.log10(v) : v);
      const px = x => box.x0 + (x - xmin) / (xmax - xmin) * L.plotW;
      const py = y => box.y1 - (tr(y) - tr(ymin)) / (tr(ymax) - tr(ymin)) * L.plotH;
      const obstacles = { lines: [{ points: [[box.x0, box.y0], [box.x0, box.y1], [box.x1, box.y1]], width: 1.2 }], boxes: [], regions: [], bounds: { x0: box.x0 + 3, x1: box.x1 - 1, y0: box.y0 - 2, y1: box.y1 - 3 } };
      const zero = !log && ymin < 0 && ymax > 0 ? py(0) : null;
      if (zero !== null) obstacles.lines.push({ points: [[box.x0, zero], [box.x1, zero]], width: 1 });
      if (selected !== undefined) obstacles.lines.push({ points: [[px(selected), box.y0], [px(selected), box.y1]], width: 1.2 });
      const drawn = curves.map((curve, i) => {
        const pieces = clipPolyline(curve.data.map(([x, y]) => [px(x), py(log ? Math.max(y, ymin / 10) : y)]), { x0: box.x0 - 0.5, x1: box.x1 + 0.5, y0: box.y0 - 0.5, y1: box.y1 + 0.5 });
        pieces.forEach(points => obstacles.lines.push({ points, width: curve.width || 2.4 }));
        return { pieces, color: curve.color || palette[i % palette.length], width: curve.width, dash: curve.dash };
      });
      const r = Math.max(4.5, 0.3 * fs);
      [...points, ...hollowPoints].forEach(([x, y]) => obstacles.boxes.push({ x0: px(x) - r - 1, x1: px(x) + r + 1, y0: py(y) - r - 1, y1: py(y) + r + 1 }));
      // Curve labels beside the right end, fanned apart with leaders when they would collide.
      const ends = [];
      if (L.useGutter) {
        const spacing = 1.4 * fs;
        const want = labelled.map(curve => { const last = curve.data[curve.data.length - 1]; const y = curve.labelAt ?? last[1]; return { curve, want: Math.min(box.y1, Math.max(box.y0, py(y))) }; }).sort((a, b) => a.want - b.want);
        want.forEach((p, k) => { p.y = k ? Math.max(p.want, want[k - 1].y + spacing) : Math.max(p.want, box.y0 + 0.2 * fs); });
        for (let k = want.length - 1; k >= 0; k--) want[k].y = Math.min(want[k].y, k === want.length - 1 ? box.y1 - 0.1 * fs : want[k + 1].y - spacing);
        want.forEach(p => ends.push({ ...p, x: box.x1 + 1.2 * fs, leader: Math.abs(p.y - p.want) > 2 }));
      }
      const inner = L.useGutter ? [] : labelled.map(curve => {
        const last = curve.data[curve.data.length - 1];
        const at = [px(last[0]), py(curve.labelAt ?? last[1])];
        return { curve, ...place(curve.label, at, [[-4, -0.55 * fs, 'end'], [-4, 1.3 * fs, 'end'], ...around(fs).filter(c => c[2] === 'end')], fs, obstacles) };
      });
      const pointPlaced = pointLabels.map(([x, y, text]) => ({ text, ...place(text, [px(x), py(y)], around(fs, r + 0.25 * fs), fs, obstacles) }));
      return <>
        {zero !== null && <line className="pn-zero" x1={box.x0} x2={box.x1} y1={zero} y2={zero} />}
        <Axes layout={{ box, xTicks: xt, yTicks: yt, tickFormat: v => fmt(v, 3) }} xAt={px} yAt={py} fs={fs} xLabel={xLabel} yLabel={yLabel} />
        {selected !== undefined && <line className="pn-guide" x1={px(selected)} x2={px(selected)} y1={box.y0} y2={box.y1} />}
        {drawn.map((d, i) => d.pieces.map((points, k) => <path key={`${i}-${k}`} className="pn-curve" d={pathOf(points)} style={{ stroke: d.color, strokeWidth: d.width }} strokeDasharray={d.dash} />))}
        {hollowPoints.map(([x, y], i) => <circle key={`h${i}`} cx={px(x)} cy={py(y)} r={r - 0.5} fill={ink.ground} stroke="#e8c36f" strokeWidth="1.6" />)}
        {points.map(([x, y], i) => <circle key={`p${i}`} cx={px(x)} cy={py(y)} r={r} className="pn-dot" />)}
        {ends.map(e => <g key={e.curve.label}>
          {e.leader && <path className="pn-leader" d={`M${box.x1 + 3},${e.want} L${e.x - 0.3 * fs},${e.y - 0.3 * fs}`} style={{ stroke: e.curve.color }} />}
          <Label x={e.x} y={e.y} fill={e.curve.color || ink.text} weight={600}>{e.curve.label}</Label>
        </g>)}
        {inner.map(e => <Label key={e.curve.label} x={e.x} y={e.y} anchor={e.anchor} fill={e.curve.color || ink.text} weight={600}>{e.curve.label}</Label>)}
        {pointPlaced.map((p, i) => <Label key={`pl${i}`} x={p.x} y={p.y} anchor={p.anchor} fill="#f3d48f" weight={600}>{p.text}</Label>)}
      </>;
    }}</Canvas>
  </figure>;
}

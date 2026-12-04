import { Axes, Canvas, Label, ink, placeLabels, round, textWidth } from './EvaluationMetricsShared.jsx';
import './evaluation-metrics.css';

const durations = [1, 2, 3, 4, 10];
const objectives = [
  { name: 'absolute error', unit: 'minutes', minimum: 3, top: 10, loss: (actual, forecast) => Math.abs(actual - forecast) },
  { name: 'squared error', unit: 'minutes²', minimum: 4, top: 80, loss: (actual, forecast) => (actual - forecast) ** 2 },
  { name: '90% pinball loss', unit: 'minutes', minimum: 10, top: 4, loss: (actual, forecast) => (actual >= forecast ? 0.9 * (actual - forecast) : 0.1 * (forecast - actual)) },
];

function ObjectivePanel({ objective }) {
  const meanLoss = forecast => durations.reduce((sum, value) => sum + objective.loss(value, forecast), 0) / durations.length;
  const best = meanLoss(objective.minimum);
  const describe = `Mean ${objective.name} over the outcomes 1, 2, 3, 4 and 10 for forecasts from 0 to 12 minutes; lowest at ${objective.minimum} with mean loss ${round(best, 2)} ${objective.unit}.`;
  return <Canvas label={describe} maxWidth={420} height={(W, fs) => 2.8 * fs + 14 + Math.min(220, W * 0.62) + 14 + 2.3 * fs + 12}>{({ width: W, fs }) => {
    const left = textWidth(String(objective.top), fs) + 14, right = W - 12;
    const top = 2.8 * fs + 14, bottom = top + Math.min(220, W * 0.62);
    const sx = v => left + (right - left) * v / 12;
    const sy = v => bottom - (bottom - top) * v / objective.top;
    const curve = Array.from({ length: 121 }, (_, i) => [sx(i / 10), sy(meanLoss(i / 10))]);
    const segments = [[left, bottom, right, bottom], [left, top, left, bottom]];
    for (let i = 1; i < curve.length; i += 1) segments.push([...curve[i - 1], ...curve[i]]);
    const text = `best ${objective.minimum}`;
    const [spot] = placeLabels([{ x: sx(objective.minimum), y: sy(best), text, distance: 10 }], { segments, dots: [[sx(objective.minimum), sy(best), 6]] }, { x0: left + 2, x1: W - 1, y0: top - 0.5 * fs, y1: bottom - 3 }, fs);
    return <>
      <Label x={2} y={fs} fill={ink.light}>{objective.name}</Label>
      <text className="em-tick" x={2} y={2.2 * fs + 4}>mean loss, {objective.unit}</text>
      <Axes box={{ left, right, top, bottom }} sx={sx} sy={sy} xTicks={[0, 4, 8, 12]} yTicks={[0, objective.top]} fs={fs} width={W} />
      <text className="em-tick" x={right} y={bottom + 14 + 2.2 * fs} textAnchor="end">forecast c, minutes</text>
      <polyline points={curve.map(p => p.join(',')).join(' ')} fill="none" stroke={ink.light} strokeWidth="2" />
      <circle cx={sx(objective.minimum)} cy={sy(best)} r="6" fill={ink.focus} stroke={ink.ground} />
      {spot.leader && <line x1={spot.leader[0]} y1={spot.leader[1]} x2={spot.leader[2]} y2={spot.leader[3]} stroke={ink.focus} strokeWidth="1" />}
      <Label x={spot.x} y={spot.y} anchor={spot.anchor} fill={ink.focus}>{text}</Label>
    </>;
  }}</Canvas>;
}

export function ForecastTargetFigure() {
  return <figure className="em-figure">
    <div className="em-triple">{objectives.map(objective => <ObjectivePanel key={objective.name} objective={objective} />)}</div>
    <figcaption>Each curve averages one loss over the five equally likely durations 1, 2, 3, 4 and 10 minutes, for every single forecast c from 0 to 12. The amber dot is the lowest point: the median 3 for absolute error, the mean 4 for squared error and the upper value 10 for the 90% pinball loss. The vertical scales differ, so compare where each curve bottoms out, not how high the curves are.</figcaption>
  </figure>;
}

const classes = [
  { name: 'class 0', support: 10, f1: 16 / 21, colour: ink.cyan },
  { name: 'class 1', support: 4, f1: 0.5, colour: ink.rose },
  { name: 'class 2', support: 2, f1: 0, colour: ink.violet },
];
const schemes = [
  { name: 'macro: each class weight 1/3', weight: () => 1 / 3 },
  { name: 'support-weighted: weight n/16', weight: row => row.support / 16 },
];

export function AggregationWeightFigure() {
  const describe = schemes.map(scheme => `${scheme.name}: ${classes.map(row => `${row.name} weight ${round(scheme.weight(row), 4)} times F1 ${round(row.f1, 4)}`).join(', ')}; sum ${round(classes.reduce((sum, row) => sum + scheme.weight(row) * row.f1, 0), 6)}.`).join(' ');
  const rowH = fs => 2.4 * fs + 10;
  const blockH = fs => 1.6 * fs + 3 * rowH(fs) + 1.6 * fs + 14;
  return <figure className="em-figure">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => 2 * blockH(fs) + 8}>{({ width: W, fs }) => <>
      {schemes.map((scheme, s) => {
        const top = s * (blockH(fs) + 8);
        const total = classes.reduce((sum, row) => sum + scheme.weight(row) * row.f1, 0);
        const barW = W - 8;
        return <g key={scheme.name}>
          <Label x={2} y={top + fs} fill={ink.light} weight="600">{scheme.name}</Label>
          {classes.map((row, k) => {
            const y = top + 1.6 * fs + 6 + k * rowH(fs);
            const weight = scheme.weight(row);
            return <g key={row.name}>
              <Label x={2} y={y + fs} fill={row.colour}>{row.name}: {round(weight, 3)} × {round(row.f1, 3)} = {round(weight * row.f1, 3)}</Label>
              <rect x={2} y={y + 1.45 * fs} width={barW} height={0.7 * fs} fill="none" stroke={ink.axis} />
              <rect x={2} y={y + 1.45 * fs} width={barW * weight} height={0.7 * fs} fill={row.colour} />
            </g>;
          })}
          <Label x={2} y={top + 1.6 * fs + 6 + 3 * rowH(fs) + fs} fill={ink.focus}>sum = {round(total, 6)}</Label>
        </g>;
      })}
    </>}</Canvas>
    <figcaption>Each bar is a class's weight on a 0–1 scale; the text beside the class name multiplies that weight by the class's F1. Class 2 adds nothing to either sum because its F1 is 0, but under macro averaging it holds a third of the weight, so its failure pulls the average down much further. Micro averaging takes a different route: pool the individual decisions first, then form one ratio.</figcaption>
  </figure>;
}

import { wilsonInterval } from '../../data/endtoend-models.js';
import { Canvas, Label, clampX, ink, textWidth } from './EndToEndShared.jsx';

const three = value => value.toFixed(3);

/** Two Wilson intervals on one 0–1 rate axis: a constructed perfect sample of
 *  ten, and this study's 35 of 36 held-out specimens. */
export function PerfectSampleIntervalFigure({ heldOut }) {
  const perfect = wilsonInterval(10, 10, 1.96);
  const study = wilsonInterval(heldOut.successes, heldOut.trials, heldOut.z);
  const rows = [
    { name: '10 of 10, constructed', interval: perfect, observed: 1 },
    { name: `${heldOut.successes} of ${heldOut.trials}, held-out`, interval: study, observed: heldOut.successes / heldOut.trials },
  ];
  const describe = `A success-rate axis from 0 to 1 with two Wilson 95% intervals. Ten successes in ten constructed `
    + `trials: observed 1, interval ${three(perfect.lower)} to 1. ${heldOut.successes} of ${heldOut.trials} held-out `
    + `specimens correct: observed ${three(rows[1].observed)}, interval ${three(study.lower)} to ${three(study.upper)}.`;
  return <figure className="ete-figure">
    <Canvas label={describe} maxWidth={680} height={(W, fs) => 2 * 4.2 * fs + 4.2 * fs}>{({ width: W, fs }) => {
      const left = 0.8 * fs;
      const right = W - 1.0 * fs;
      const x = value => left + (right - left) * value;
      const axisY = 2 * 4.2 * fs + 0.3 * fs;
      return <>
        {rows.map((row, index) => {
          const top = index * 4.2 * fs;
          const y = top + 2.3 * fs;
          const lowText = three(row.interval.lower);
          return <g key={row.name}>
            <Label x={left} y={top + fs} fill={ink.light}>{row.name}</Label>
            <line x1={x(row.interval.lower)} x2={x(row.interval.upper)} y1={y} y2={y} stroke={ink.amber} strokeWidth="6" />
            <circle cx={x(row.observed)} cy={y} r={0.36 * fs} fill={ink.light} stroke={ink.ground} strokeWidth="1.5" />
            <Label x={clampX(x(row.interval.lower), textWidth(lowText, fs), W)} y={y + 1.6 * fs} anchor="middle"
              fill={ink.amber}>{lowText}</Label>
          </g>;
        })}
        <line className="ete-axis" x1={left} x2={right} y1={axisY} y2={axisY} />
        {[0, 0.5, 1].map(value => <g key={value}>
          <line className="ete-axis" x1={x(value)} x2={x(value)} y1={axisY} y2={axisY + 5} />
          <Label x={clampX(x(value), textWidth(String(value), fs), W)} y={axisY + 6 + fs} anchor="middle"
            fill={ink.muted}>{String(value)}</Label>
        </g>)}
        <Label x={right} y={axisY + 3.0 * fs} anchor="end" fill={ink.muted}>success rate</Label>
      </>;
    }}</Canvas>
    <figcaption>The amber bar is the Wilson 95% interval and the light dot the observed fraction, with each lower
      bound printed under its bar. Ten successes in ten constructed trials give an observed fraction of 1, yet the
      interval still reaches down to {three(perfect.lower)}: a small perfect sample does not establish a perfect
      rate. A plug-in normal interval would estimate zero variance at that boundary and collapse to [1, 1]. Neither
      interval repairs dependence or unrepresentative sampling.</figcaption>
  </figure>;
}

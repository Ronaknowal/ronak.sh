import { Canvas, Label, XAxis, YAxis, clampX, ink, linear, round, textWidth } from './CalibrationShared.jsx';

/* Two small drawings for the quantile and jackknife+ paragraphs, laid out at
 * the measured column width like every other drawing in the lesson. */

export function PinballTiltFigure() {
  const outcome = 2;
  const loss = (prediction, tau) => (prediction < outcome ? tau * (outcome - prediction) : (1 - tau) * (prediction - outcome));
  const describe = 'Pinball loss against a proposed prediction q, with the outcome fixed at y = 2. For tau .8 (solid amber) the loss falls from 1.6 at q = 0 to 0 at q = 2 and rises to .4 at q = 4. For tau .2 (dashed) it falls from .4 to 0 and rises to 1.6.';
  return <figure className="cal-figure" data-figure="pinball-asymmetric-cost">
    <Canvas label={describe} maxWidth={520} height={(W, fs) => 1.6 * fs + 8 + 180 + 2.6 * fs + 16}>{({ width: W, fs }) => {
      const left = textWidth('1.5', fs) + 14; const right = W - 12;
      const top = 1.6 * fs + 8; const bottom = top + 180;
      const x = linear([0, 4], [left, right]);
      const y = linear([0, 1.7], [bottom, top]);
      const path = tau => `M${x(0)},${y(loss(0, tau))} L${x(outcome)},${y(0)} L${x(4)},${y(loss(4, tau))}`;
      return <>
        <Label x={2} y={fs}>loss</Label>
        <line stroke={ink.muted} strokeWidth="1.2" strokeDasharray="3 3" x1={x(outcome)} x2={x(outcome)} y1={top} y2={bottom} />
        <path d={path(0.2)} fill="none" stroke={ink.neutral} strokeWidth="2.4" strokeDasharray="6 4" />
        <path d={path(0.8)} fill="none" stroke={ink.focus} strokeWidth="2.6" />
        <Label x={x(0) + 10} y={y(1.6) + 4} fill={ink.focus}>τ = .8</Label>
        <Label x={x(4) - 10} y={y(1.6) + 4} anchor="end" fill={ink.neutral}>τ = .2</Label>
        <Label x={clampX(x(outcome) + 8, textWidth('y = 2', fs), W, 'start')} y={top + fs} fill={ink.muted}>y = 2</Label>
        <XAxis x={x} y={bottom} ticks={[0, 1, 2, 3, 4]} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
        <YAxis x={left} y={y} ticks={[0, 0.5, 1, 1.5]} fs={fs} format={value => round(value, 1)} />
        <Label x={right} y={bottom + 2.3 * fs + 12} anchor="end">proposed prediction q</Label>
      </>;
    }}</Canvas>
    <figcaption>Solid amber is τ = .8 and dashed grey τ = .2. At τ = .8, predicting 1 when y = 2 costs .8 while
      predicting 3 costs .2, so the asymmetric cost pushes a fitted upper quantile upward. At τ = .5 the two sides
      would have equal slopes, which is absolute-error (median) fitting. These are single-outcome loss curves, not
      fitted quantiles.</figcaption>
  </figure>;
}

export function JackknifePairedCandidatesFigure() {
  const rows = [
    { name: 'omit 1', prediction: 10, residual: 1 },
    { name: 'omit 2', prediction: 14, residual: 2 },
    { name: 'omit 3', prediction: 8, residual: 1 },
  ];
  const describe = 'Three constructed leave-one-out fits at one query input: omit 1 predicts 10 with residual 1, giving candidates 9 and 11; omit 2 predicts 14 with residual 2, giving 12 and 16; omit 3 predicts 8 with residual 1, giving 7 and 9.';
  return <figure className="cal-figure" data-figure="jackknife-paired-candidates">
    <Canvas label={describe} maxWidth={560} height={(W, fs) => rows.length * (3.4 * fs + 10) + 2.6 * fs + 14}>{({ width: W, fs }) => {
      const left = 10; const right = W - 12;
      const x = linear([6, 17], [left, right]);
      const axisY = rows.length * (3.4 * fs + 10) + 2;
      return <>
        {rows.map((row, index) => {
          const top = index * (3.4 * fs + 10);
          const laneY = top + 1.6 * fs + 4;
          const low = row.prediction - row.residual; const high = row.prediction + row.residual;
          return <g key={row.name}>
            <Label x={left} y={top + fs}>{row.name}: centre {row.prediction}, residual {row.residual}</Label>
            <line stroke={ink.focus} strokeWidth="3" x1={x(low)} x2={x(high)} y1={laneY} y2={laneY} />
            <circle cx={x(row.prediction)} cy={laneY} r="5" fill={ink.light} stroke={ink.ground} strokeWidth="1.5" />
            <Label x={x(low)} y={laneY + fs + 6} anchor="middle" fill={ink.focus}>{low}</Label>
            <Label x={x(high)} y={laneY + fs + 6} anchor="middle" fill={ink.focus}>{high}</Label>
          </g>;
        })}
        <XAxis x={x} y={axisY} ticks={[6, 8, 10, 12, 14, 16]} fs={fs} width={W} format={value => round(value)} from={left} to={right} />
      </>;
    }}</Canvas>
    <figcaption>Each centre and residual belong to the same leave-one-out fit. Keep the lower candidates 9, 12 and 7
      and the upper candidates 11, 16 and 9, then apply the method's lower and upper order-statistic rules.
      Replacing all three centres by one final prediction would discard the variation between fits. The segments
      are intermediate candidates, not three separately guaranteed intervals.</figcaption>
  </figure>;
}

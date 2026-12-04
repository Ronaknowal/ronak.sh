import { Arrow, Canvas, Key, Label, Table, XAxis, ink, round } from './ActiveLearningShared.jsx';

/* §8 · Gaussian-process variance reduction at one target location. */
const gpNoise = 0.25;
const gpCandidates = [{ name: 'A', own: 4, covariance: 0.2 }, { name: 'B', own: 1, covariance: 0.8 }];

function VarianceBars({ candidate }) {
  const reduction = candidate.covariance ** 2 / (candidate.own + gpNoise);
  const label = `Measuring ${candidate.name}: target variance before 1; after, ${round(1 - reduction, 6)}. The amber part, ${round(reduction, 6)}, is the reduction.`;
  return <Canvas label={label} maxWidth={420} height={(W, fs) => 2 * (1.3 * fs + 1.2 * fs + 0.6 * fs) + 2.8 * fs}>{({ width: W, fs }) => {
    const left = 0.5 * fs, right = W - 0.8 * fs;
    const x = value => left + (right - left) * value;
    const row = 1.3 * fs + 1.2 * fs + 0.6 * fs;
    const after = 1 - reduction;
    return <>
      <Label x={left} y={fs} fill={ink.light}>before: 1</Label>
      <rect x={x(0)} y={1.3 * fs} width={x(1) - x(0)} height={1.2 * fs} fill={ink.light} />
      <Label x={left} y={row + fs} fill={ink.light}>{`after: ${round(after, 6)}`}</Label>
      <rect x={x(0)} y={row + 1.3 * fs} width={x(after) - x(0)} height={1.2 * fs} fill={ink.light} />
      <rect x={x(after)} y={row + 1.3 * fs} width={Math.max(1, x(1) - x(after))} height={1.2 * fs} fill={ink.focus} />
      <XAxis y={2 * row + 0.1 * fs} x={x} from={0} to={1} step={0.5} fs={fs} width={W} left={left} right={right} />
    </>;
  }}</Canvas>;
}

export function TargetVarianceFigure() {
  return <figure className="al-figure" data-al-figure="gp-target-variance">
    <div className="al-panels">{gpCandidates.map(candidate => {
      const reduction = candidate.covariance ** 2 / (candidate.own + gpNoise);
      return <div key={candidate.name}>
        <p className="al-panel-title">Measure candidate {candidate.name}</p>
        <p className="al-figure-note">Own variance {candidate.own}, covariance with the target {candidate.covariance}: reduction {candidate.covariance}²/({candidate.own} + {gpNoise}) = {round(reduction, 6)}.</p>
        <VarianceBars candidate={candidate} />
      </div>;
    })}</div>
    <Key items={[{ name: 'remaining target variance', colour: ink.light, mark: 'block' }, { name: 'reduction', colour: ink.focus, mark: 'block' }]} />
    <figcaption>A constructed GP with target variance 1, noise variance 0.25 and zero covariance between A and B; all values are in squared response units. A is far more uncertain about itself, but B shares more covariance with the target and removes about half its variance.</figcaption>
  </figure>;
}

/* §8 · BADGE: gradient embeddings and squared-distance sampling. */
const vectors = [{ name: 'A', z: [2, 0] }, { name: 'B', z: [1.9, 0.1] }, { name: 'C', z: [0, 2] }];
const gradientScale = 0.32;
const squared = vectors.slice(1).map(point => gradientScale * ((point.z[0] - 2) ** 2 + point.z[1] ** 2));
const squaredTotal = squared.reduce((sum, value) => sum + value, 0);

export function GradientDiversityFigure() {
  const label = 'Feature vectors from the origin: A at (2, 0), drawn amber because it is already selected; B at (1.9, 0.1), almost on top of A; C at (0, 2), at right angles to A.';
  return <figure className="al-figure" data-al-figure="badge-gradient-diversity">
    <Canvas label={label} maxWidth={420} height={(W, fs) => {
      const left = 2 * fs, right = W - 1.6 * fs;
      return 1.6 * fs + (right - left) + 3.6 * fs;
    }}>{({ width: W, fs }) => {
      const left = 2 * fs, right = W - 1.6 * fs;
      const unit = (right - left) / 2.6;
      const top = 1.6 * fs, bottom = top + 2.6 * unit;
      const x = value => left + (value + 0.2) * unit;
      const y = value => bottom - (value + 0.2) * unit;
      const place = { A: [0.3, 0.35, 'start'], B: [-0.3, -0.9, 'end'], C: [0.6, 0.35, 'start'] };
      return <>
        <line className="al-axis" x1={left} x2={left} y1={top} y2={bottom} />
        {[0, 1, 2].map(value => <g key={value}>
          <line className="al-axis" x1={left - 5} x2={left} y1={y(value)} y2={y(value)} />
          <text className="al-tick" x={left - 8} y={y(value) + 0.35 * fs} textAnchor="end">{value}</text>
        </g>)}
        <XAxis y={bottom} x={x} from={0} to={2} step={1} fs={fs} width={W} left={left} right={right} title="z₁" />
        <text className="al-tick" x={2} y={top - 0.5 * fs}>z₂</text>
        {vectors.map(point => {
          const colour = point.name === 'A' ? ink.focus : ink.light;
          const [ox, oy, anchor] = place[point.name];
          return <g key={point.name}>
            <Arrow x1={x(0)} y1={y(0)} x2={x(point.z[0])} y2={y(point.z[1])} colour={colour} width={2} dash={point.name === 'B' ? '5 3' : undefined} />
            <Label x={x(point.z[0]) + ox * fs} y={y(point.z[1]) + oy * fs} anchor={anchor} fill={colour} weight={600}>{point.name}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <Table caption="Squared gradient distance to A and the resulting chance of being the next centre"
      headings={['Candidate', 'd² to A', 'Probability']}
      rows={vectors.slice(1).map((point, index) => [point.name, round(squared[index], 4), round(squared[index] / squaredTotal, 4)])} />
    <figcaption>All three candidates have probabilities [0.6, 0.4] and predicted label 0, so each gradient embedding is [−0.4z, 0.4z] and squared gradient distance is 0.32 times squared feature distance. B points almost where A points; C receives {round(100 * squared[1] / squaredTotal, 2)}% of the sampling probability, so it is favoured but not guaranteed.</figcaption>
  </figure>;
}

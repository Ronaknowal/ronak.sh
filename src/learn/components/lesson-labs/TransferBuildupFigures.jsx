import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { Table } from './transfer-reading-flow/TransferShared.jsx';
import features from '../../data/transfer-learning-features.json';
import featureProgramUrl from '../../assets/transfer-learning/feature-inspection.py?url';
import './transfer-buildup.css';

export { featureProgramUrl };

// Colour vocabulary (docs/teaching/deep-learning-beginner/visual-vocabulary.md): value grids use
// amber for positive and blue for negative values; computed values are violet. Each figure labels its parts.

/** Visible source of the validation-only feature inspection. */
export function FeatureInspectionProgram() {
  return <RemoteCodeBlock source={featureProgramUrl} language="python" filename="feature-inspection.py" title="Read the feature-inspection program" />;
}
const seedOne = features.seeds[0];
const fixed = (value, digits = 2) => value.toFixed(digits).replace('-', '−');

function FeatureStrip({ label, values }) {
  return <div className="tb-strip-row"><p className="tb-strip-label">{label}</p><ol className="tb-strip" aria-label={`${label}: ${values.map(v => fixed(v)).join(', ')}`}>{values.map((value, i) => {
    const strength = Math.min(1, Math.abs(value));
    const limit = Math.abs(value) > .95;
    return <li key={i} className={`${value >= 0 ? 'is-positive' : 'is-negative'}${strength < .5 ? ' is-faint' : ''}${limit ? ' is-limit' : ''}`} style={{ '--tb-strength': strength }}><span className="tb-cell-index">f{i + 1}</span><span className="tb-cell-value">{fixed(value)}</span></li>;
  })}</ol></div>;
}

/** Sixteen actual feature values for one real target image, before and after source training. */
export function FeatureVectorFigure() {
  const five = seedOne.specimens.find(row => row.digit === 5);
  const limitCount = five.learned_features.filter(v => Math.abs(v) > .95).length;
  return <figure className="tb-figure" data-figure="transfer-feature-vector">
    <p className="tb-row-label">A handwritten 5 (source ID {five.source_id}), seed-1 backbone. Each cell is one of the 16 features f1–f16: amber when positive, blue when negative, stronger colour closer to tanh’s limits ±1; a white outline marks a value within 0.05 of a limit.</p>
    <FeatureStrip label="Untrained random backbone" values={five.random_features} />
    <FeatureStrip label="After 400 source updates on digits 0–4" values={five.learned_features} />
    <figcaption>{limitCount} of the learned values sit at a limit; every random value lies between −0.5 and 0.5. Values come from the feature-inspection program in section 3.</figcaption>
  </figure>;
}

const viewLabels = { raw_pixels: 'Raw pixels (64)', random_lower_layer: 'Random lower layer (32)', learned_lower_layer: 'Learned lower layer (32)', random_backbone: 'Random backbone (16)', learned_backbone: 'Learned backbone (16)' };
const countFor = (seed, key) => key.endsWith('_lower_layer') ? seed.lower_layer_nearest_centroid_correct_of_60[key] : seed.nearest_centroid_correct_of_60[key];

const countCell = (count, className) => <span className={`tr-count ${className}`}>{count}</span>;

function Confusion({ table, caption }) {
  return <Table caption={caption} headings={['True digit', 'Nearest 5', 'Nearest 6', 'Nearest 7', 'Nearest 8', 'Nearest 9']}
    rows={Object.entries(table).map(([digit, counts]) => [digit, ...counts.map((count, j) => countCell(count, j + 5 === Number(digit) ? 'is-diagonal' : count >= 4 ? 'is-collision' : count ? 'is-some' : ''))])} />;
}

/** Nearest-mean test on the features themselves: measured, validation rows only. */
export function FeatureTestFigure() {
  const confusion = seedOne.nearest_centroid_confusion;
  return <figure className="tb-figure" data-figure="transfer-feature-test">
    <Table caption="Validation images assigned their correct digit, out of 60, by the nearest-mean rule" headings={['Representation', ...features.seeds.map(s => `Seed ${s.seed}`)]}
      rows={Object.keys(viewLabels).map(key => [viewLabels[key], ...features.seeds.map(s => String(countFor(s, key)))])} />
    <p className="tb-row-label">Where the learned features go wrong: seed 1, the same 60 validation images. Each row is one true digit’s 12 images; each column is the digit whose mean was nearest.</p>
    <Confusion table={confusion.random_backbone} caption="Seed 1, 16 random-backbone features" />
    <Confusion table={confusion.learned_backbone} caption="Seed 1, 16 learned source features" />
    <figcaption>Outlined counts on the diagonal are correct; lightly shaded counts are mistakes; filled counts are 4 or more mistakes in one place. For example, in the 7 row the “Nearest 6” count is the number of sevens whose nearest mean was the six mean. Produced by the feature-inspection program in section 3, from target training and validation rows only.</figcaption>
  </figure>;
}

/** The old head's summary of the same images, all three seeds. */
export function SourceVotesFigure() {
  const votes = seedOne.source_head_votes;
  const pct = features.seeds.map(s => Math.round(100 * s.saturated_share.learned_backbone));
  return <figure className="tb-figure" data-figure="transfer-source-votes">
    <Table caption="Seed 1. Rows are the true new digit; columns the old digit the unchanged source model names" headings={['True digit', 'Called “0”', 'Called “1”', 'Called “2”', 'Called “3”', 'Called “4”']}
      rows={Object.entries(votes).map(([digit, counts]) => [digit, ...counts.map(count => countCell(count, count >= 10 ? 'is-collision' : count ? 'is-some' : ''))])} />
    <figcaption>Shaded counts are at least one image; filled counts are 10 or more. Fives called “3”: {features.seeds.map(s => s.source_head_votes['5'][3]).join(', ')} of 12 in seeds 1, 2, 3; nines called “3”: {features.seeds.map(s => s.source_head_votes['9'][3]).join(', ')}. Source training also pushed many features to tanh’s flat ends: {pct.join('%, ')}% of learned validation feature values are within 0.05 of ±1 in seeds 1, 2, 3; 0% for the random backbone.</figcaption>
  </figure>;
}

/** A rank-one weight change built from one input measurement and one output direction. */
export function OuterProductFigure() {
  const a = [1, -1], b = [1, 2], x = [2, 1];
  const delta = b.map(bi => a.map(aj => bi * aj));
  const measurement = a[0] * x[0] + a[1] * x[1];
  const full = delta.map(row => row[0] * x[0] + row[1] * x[1]);
  return <figure className="tb-figure" data-figure="transfer-outer-product">
    <div className="tb-outer">
      <div className="tb-outer-grid" role="table" aria-label="Outer product b times a">
        <div role="row" className="tb-outer-row"><span role="columnheader" className="tb-corner">b ↓ · a →</span>{a.map((value, j) => <span role="columnheader" key={j} className="tb-head">a{j + 1} = {fixed(value, 0)}</span>)}</div>
        {delta.map((row, i) => <div role="row" key={i} className="tb-outer-row"><span role="rowheader" className="tb-head">b{i + 1} = {b[i]}</span>{row.map((value, j) => <span role="cell" key={j} className="tb-outer-cell">{b[i]} × {fixed(a[j], 0)} = <strong>{fixed(value, 0)}</strong></span>)}</div>)}
      </div>
      <div className="tb-routes">
        <div><p className="tb-part-title">Route 1: multiply by the whole ΔW</p><p>ΔW x for x = (2, 1): row 1 gives 1·2 − 1·1 = {full[0]}; row 2 gives 2·2 − 2·1 = {full[1]}.</p><p className="tb-violet"><strong>Change = ({full.join(', ')})</strong></p></div>
        <div><p className="tb-part-title">Route 2: measure once, then distribute</p><p>a · x = 2 − 1 = <strong className="tb-violet">{measurement}</strong>. Multiply b by that one number: {measurement} × (1, 2).</p><p className="tb-violet"><strong>Change = ({b.map(v => v * measurement).join(', ')})</strong></p></div>
      </div>
    </div>
    <figcaption>Amber headers are the factors: the row a along the top, the column b down the side. The grid cells are their products, ΔW. Violet values are computed for this input x = (2, 1).</figcaption>
  </figure>;
}

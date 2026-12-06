import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { NeuralPlot } from './NeuralLessonElements.jsx';
import { AttentionHeatmap, AttentionTable } from './RecurrentAttentionDrawings.jsx';
import { attentionTokens } from '../../data/recurrent-attention-models.js';
import measurements from '../../data/recurrent-attention-measurements.json';
import './recurrent-attention-labs.css';

const assetBase = '/learn-code/attention-mechanism-bahdanau-luong/';
const palette = ['#e2b55a', '#eeeeee', '#bc9ce7'];

export function AttentionLearningCurves() {
  return <figure data-figure="learning-curves"><div className="attention-curve-grid">{['fixed', 'additive', 'general'].map(kind => <NeuralPlot key={kind} title={`${kind === 'fixed' ? 'Fixed context' : kind === 'additive' ? 'Additive attention' : 'General attention'} · development forms exactly right`} xLabel="optimizer updates" yLabel="exact forms / 447" xDomain={[0, 1200]} yDomain={[0, 1]} series={[...measurements.runs.filter(run => run.kind === kind).map((run, index) => ({ label: `seed ${run.seed}`, color: palette[index], dashed: index === 2, values: run.checkpoints.map(row => [row.update, row.exact / 447]) })), { label: 'suffix rules: 407/447', color: '#888888', dashed: true, values: [[0, 407 / 447], [1200, 407 / 447]] }]} points={measurements.runs.filter(run => run.kind === kind).flatMap((run, index) => run.checkpoints.map(row => ({ x: row.update, y: row.exact / 447, color: palette[index], label: `seed ${run.seed}, update ${row.update}: ${row.exact}/447` })))} />)}</div><figcaption>Dots are measured checkpoints; the lines only join them. All three panels use the same scale, from 0 to 1. The gray line is the suffix-rule count, not a trained curve.</figcaption><AttentionTable cards={22} caption="Development forms exactly right, out of 447, after each number of updates" headers={['Model', 'Seed', '0', '100', '400', '800', '1200']} rows={measurements.runs.map(run => [run.kind, run.seed, ...run.checkpoints.map(row => row.exact)])} /></figure>;
}

export function AttentionProgram({ file, title }) {
  return <RemoteCodeBlock source={assetBase + file} language="python" filename={file} title={title} />;
}

export function AttentionWorkedAlignment() {
  const sourceIds = [3, ...[...'lactate'].map(character => attentionTokens.indexOf(character)), 2];
  const name = id => id === 3 ? 'past' : id === 2 ? 'EOS' : attentionTokens[id];
  return <figure data-figure="worked-alignment">
    <AttentionHeatmap label="Source shares while the additive model writes lactated. Rows are output steps and columns are source positions."
      columns={sourceIds.map(name)} rows={measurements.worked.map((row, index) => ({ label: `${index + 1} ${name(row.emitted)}`, attention: row.attention }))} />
    <figcaption>Each row is one output step and its shares add to 1. Each column is one source position, so a repeated letter has its own column. Brightness and number show the same share, rounded to two decimals. These are the trained additive model’s own shares, not alignments written by hand.</figcaption>
  </figure>;
}

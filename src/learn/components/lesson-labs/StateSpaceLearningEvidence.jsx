import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowReadout, flowNumber as number } from './LessonFlow.jsx';
import StateTable from './StateSpaceTable.jsx';
import { movementLabels } from './StateSpaceLabs.jsx';
import measurements from '../../data/state-space-measurements.json';
import StateSpaceLinePlot from './StateSpaceLinePlot.jsx';
const yMaximum = Math.ceil(Math.max(...measurements.models.flatMap(model => model.history.flatMap(row => row.slice(1)))) * 2) / 2;
export function StateLearningCurves() {
  return <div className="ssm-two">{measurements.models.map(run => <StateSpaceLinePlot key={`${run.kind}${run.seed}`} title={`${run.kind}, seed ${run.seed}; chosen epoch ${run.selected_epoch}`} xLabel="epoch" yLabel="cross-entropy, nats" xDomain={[0, 100]} yDomain={[0, yMaximum]} series={[{
      label: 'Fitting before update',
      color: '#dedede',
      values: run.history.map(row => [row[0], row[1]])
    }, {
      label: 'Validation after update',
      color: '#baa1e3',
      dashed: true,
      values: run.history.map(row => [row[0], row[2]])
    }]} points={[{
      x: run.selected_epoch,
      y: run.history[run.selected_epoch - 1][2],
      label: 'Chosen epoch',
      color: '#e2b55a'
    }]} />)}</div>;
}
const quarters = ['', '¼', '½', '¾', '1'];
function ConfusionDrawing({
  model,
  recall
}) {
  const x = i => 36 + 21.4 * i,
    y = i => 78 + 21.4 * i;
  return <figure className="state-flow-drawing" data-figure="state-space-confusion"><svg viewBox="0 0 360 406" role="img" aria-label={`Fifteen true classes in rows and fifteen predicted classes in columns for the ${model.kind} model, seed ${model.seed}. Cells on the diagonal are correct.`}>
    <text x="36" y="24" fill="#dedede" fontSize="14">predicted class →</text><text x="4" y="48" fill="#dedede" fontSize="14">true ↓</text>
    {movementLabels.map((_, i) => <g key={i}><text x={x(i) + 10.7} y="70" textAnchor="middle" fill="#bdbdbd" fontSize="13">{i + 1}</text><text x="30" y={y(i) + 15} textAnchor="end" fill="#bdbdbd" fontSize="13">{i + 1}</text></g>)}
    {model.confusion.map((row, i) => row.map((count, j) => <g key={`${i}-${j}`}><rect x={x(j)} y={y(i)} width="21.4" height="21.4" fill="#baa1e3" fillOpacity={count * .13} stroke="#444" strokeWidth="1" />
      {count > 0 && <text x={x(j) + 10.7} y={y(i) + 15.5} textAnchor="middle" fill="#f2f2f2" fontSize="13">{recall ? quarters[count] : count}</text>}</g>))}
    {movementLabels.map((_, i) => <rect key={i} x={x(i)} y={y(i)} width="21.4" height="21.4" fill="none" stroke="#dedede" strokeWidth="1.5" />)}
  </svg></figure>;
}
export function StateLearningConfusionFlow() {
  const [selected, setSelected] = useState(0),
    [recall, setRecall] = useState(false);
  const model = measurements.models[selected];
  const correct = model.confusion.reduce((total, row, i) => total + row[i], 0);
  return <FlowLab id="ssm-recorded-confusion" label="Which movements does each model confuse?">
    <ConfusionDrawing model={model} recall={recall} />
    <FlowControls><FlowChoice label="Model and seed" value={selected} options={measurements.models.map((run, i) => [i, `${run.kind} ${run.seed}`])} onChange={setSelected} /><FlowChoice label="Show" value={recall} options={[[false, 'Counts'], [true, 'Share of row']]} onChange={setRecall} /></FlowControls>
    <FlowReadout>The {model.kind} model with seed {model.seed} makes <strong>{60 - correct} errors</strong> in 60 recordings. Cells on the diagonal are correct.</FlowReadout>
    <StateTable caption={`${model.kind}, seed ${model.seed}: loss at every epoch`} headers={['Epoch', 'Fitting before update', 'Validation after update']} rows={model.history.map(row => [row[0], number(row[1], 5), number(row[2], 5)])} />
    <p>Class numbers: {movementLabels.map((label, i) => `${i + 1} ${label}`).join(', ')}.</p>
  </FlowLab>;
}

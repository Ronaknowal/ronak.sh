import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { NeuralPlot, formatNeural as f } from './NeuralLessonElements.jsx';
import { SeqTable } from './Seq2SeqDrawings.jsx';
import measurements from '../../data/seq2seq-measurements.json';
import './seq2seq-labs.css';
export const seq2seqAsset = '/learn-code/sequence-to-sequence-encoder-decoder/';
export function Seq2SeqEvidenceFigure() {
  const colors = ['#e4b752', '#ddd', '#a996ca'];
  const updates = measurements.runs[0].checkpoints.map(point => point.update);
  return <figure className="seq-evidence" data-figure="seq2seq-recorded-development"><div className="neural-two">{[['teacher_forced_nll', 'Teacher-forced NLL', 'nats per valid target token'], ['exact', 'Generated exact match', 'correct / 447']].map(([key, title, units]) => <NeuralPlot key={key} title={title} xLabel="training updates" yLabel={units} xDomain={[0, 1200]} yDomain={[0, Math.max(...measurements.runs.flatMap(run => run.checkpoints.map(point => point[key])))]} series={measurements.runs.map((run, index) => ({ label: `Seed ${run.seed}`, color: colors[index], values: run.checkpoints.map(point => [point.update, point[key]]), dashed: index === 1 }))} />)}</div><p>Points are measured checkpoints; connecting lines guide the eye. No intermediate training measurements are invented.</p><section data-lesson-teaching="" className="lesson-teaching-section"><SeqTable caption="Every development checkpoint: NLL and exact matches out of 447" headers={['Update', 'Seed 1', 'Seed 2', 'Seed 3']} rows={updates.map((update, row) => [update, ...measurements.runs.map(run => `NLL ${f(run.checkpoints[row].teacher_forced_nll)} · exact ${run.checkpoints[row].exact}`)])} cards={40} /><SeqTable caption="Final development length groups; no causal memory threshold" headers={['Seed', '3–5 letters: exact / 168', '6–8 letters: exact / 279']} rows={measurements.runs.map(run => [run.seed, measurements.slices[run.seed].length3to5.exact, measurements.slices[run.seed].length6to8.exact])} cards={30} /></section></figure>;
}


export function Seq2SeqProgram({ file, title }) {
  return <RemoteCodeBlock source={seq2seqAsset + file} language="python" filename={file} title={title} />;
}

import { NeuralPlot, formatNeural as f } from './NeuralLessonElements.jsx';
import { recurrenceTrace } from '../../data/long-context-models.js';
import { LongTable } from './LongContextDrawings.jsx';
import './long-context-labs.css';

function Figure({ title, children }) { return <figure className="long-figure"><figcaption>{title}</figcaption>{children}</figure>; }

export function RetentionFigure() {
  const ordinary = recurrenceTrace(Array.from({ length: 6 }, (_, i) => ({ x: i ? 0 : 1, input: 1, recurrence: .125 })));
  const hold = recurrenceTrace(Array.from({ length: 6 }, (_, i) => ({ x: i ? 0 : 1, input: 1, recurrence: i ? .001 : .125 })));
  return <Figure title="One input of 1, then five zeros, under two recurrence gates"><NeuralPlot title="The recurrence gate controls decay through silence" xLabel="event" yLabel="state" xDomain={[1, 6]} yDomain={[0, .65]} series={[{ label: 'r = 1/8 throughout', color: '#bcbcbc', values: ordinary.map((r, i) => [i + 1, r.state]) }, { label: 'r = .001 after the first event', color: '#e2b55a', values: hold.map((r, i) => [i + 1, r.state]) }]} /><p>Both start at 0.6. The final states are 0.196608 and 0.594668.</p></Figure>;
}
const results = [['Mean coordinates', 45, 54], ['Ordered coordinates', 17, 22], ['N=1, seed 11', 36, 32], ['N=1, seed 29', 24, 25], ['N=4, seed 11', 29, 28], ['N=4, seed 29', 30, 34]];
export function TrajectoryEvidenceFigure() {
  return <Figure title="Error rate of every model, including the two simple baselines"><div className="long-measured-panels">{[['Validation', 50, 1], ['Test', 60, 2]].map(([title, count, column]) => <section key={title}><h4>{title} errors, 0 to 100%</h4>{results.map(row => <div className="long-measured-row" key={row[0]}><span>{row[0]}</span><div className="long-measured-track"><i style={{ left: `${100 * row[column] / count}%` }} /></div><span>{row[column]}/{count} = {f(100 * row[column] / count, 1)}%</span></div>)}</section>)}</div><p>The mean baseline receives two features; the ordered baseline receives 90. Two seeds do not define a confidence interval.</p></Figure>;
}
export function MemoryBudgetsFigure() {
  const rows = [['Dense, one layer', '4096²', 16777216], ['Segments, one layer', '16 × 256 × 384', 1572864], ['Local, one layer', '4096 × 128', 524288], ['Latents: one read + 8 latent layers', '4096 × 32 + 8 × 32²', 139264]];
  return <Figure title="Score comparisons and stored bytes are different counts"><div className="long-log-axis"><span>2¹⁷ score cells</span><span>2²⁴ score cells</span></div>{rows.map(([name, formula, value]) => <div key={name} className="long-cost-row"><strong>{name}</strong><div className="long-cost-track"><i style={{ left: `${(Math.log2(value) - 17) / 7 * 100}%` }} /></div><span>{formula} = {value.toLocaleString('en-US')}</span></div>)}<p>The position axis is logarithmic. These are counts of comparisons, not timings.</p><LongTable caption="Stored keys and values for one layer, width 64, float16" cards={24} headers={['Stored positions', '2 × positions × 64 × 2 bytes']} rows={[[4096, '1,048,576 bytes = 1 MiB'], [128, '32,768 bytes = 32 KiB']]} /></Figure>;
}

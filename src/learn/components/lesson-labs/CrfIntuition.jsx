import { useState } from 'react';
import { chainDistribution, initialFactors } from '../../data/crf-models.js';
import { Investigation } from './LessonInvestigation.jsx';
import { PathBars, TrellisBody, trellisLayout } from './CrfFigures.jsx';
import { Canvas, Choice, Figure, Key, Label, NumberSlider, Sub, ink, round, textWidth } from './CrfShared.jsx';

/* ============================================================ §8 · second-order memory */

const memoryRows = [
  { name: 'now', cells: ['A', 'B', ''], lines: ['remembered', 'pair (A, B)'] },
  { name: 'add A', cells: ['A', 'B', 'A'], lines: ['score (A, B, A)', 'keep (B, A)'] },
  { name: 'add B', cells: ['A', 'B', 'B'], lines: ['score (A, B, B)', 'keep (B, B)'] },
];

export function CrfPairMemoryFigure() {
  return <Figure label="A second-order chain remembers a pair of labels"
    caption={<><strong>A second-order score needs the last two labels before it can choose the next one.</strong> The state is the remembered pair; each step scores a triple, then slides the window by one label.</>}>
    <Canvas label="Three rows of label cells. Now: A and B are the remembered pair and the next cell is empty. Add A: the cells read A B A; the triple (A, B, A) is scored, the oldest A is dropped (dashed) and the pair (B, A) is kept (amber). Add B: the cells read A B B; the triple (A, B, B) is scored and the pair (B, B) is kept."
      height={(W, fs) => 3 * 3 * fs + 0.4 * fs}>
      {({ width: W, fs }) => {
        const nameW = textWidth('add A', fs) + 0.6 * fs;
        const cell = Math.max(1.3 * fs, Math.min(2 * fs, (W - nameW - textWidth('score (A, B, A)', fs) - 1.2 * fs) / 3));
        const textX = nameW + 3 * cell + 0.8 * fs;
        return memoryRows.map((row, index) => {
          const cy = index * 3 * fs + 1.5 * fs;
          return <g key={row.name}>
            <Label x={2} y={cy + 0.35 * fs} fill={ink.neutral}>{row.name}</Label>
            {row.cells.map((label, position) => {
              const kept = index === 0 ? position < 2 : position > 0;
              const dropped = index > 0 && position === 0;
              const empty = label === '';
              return <g key={position}>
                <rect x={nameW + position * cell + 2} y={cy - cell / 2 + 2} width={cell - 4} height={cell - 4}
                  fill={ink.ground} stroke={kept && !empty ? ink.focus : ink.muted} strokeWidth={kept && !empty ? 2 : 1.2}
                  strokeDasharray={dropped || empty ? '4 3' : undefined} />
                {!empty && <Label x={nameW + (position + 0.5) * cell} y={cy + 0.35 * fs} anchor="middle" fill={dropped ? ink.muted : ink.text}>{label}</Label>}
              </g>;
            })}
            <Label x={textX} y={cy - 0.4 * fs} fill={index ? ink.text : ink.focus}>{row.lines[0]}</Label>
            <Label x={textX} y={cy + 1.05 * fs} fill={ink.focus}>{row.lines[1]}</Label>
          </g>;
        });
      }}
    </Canvas>
    <p className="crf-figure-note">The kept pair must begin with B, the label both windows share. Jumping from the pair (A, B) straight to (A, A) would replace the shared label instead of sliding the window. There are K² remembered pairs but only K consistent extensions of each, so a position costs K³ triple scores, not K⁴: dense second-order inference is O(TK³). Input encoding is extra.</p>
  </Figure>;
}

/* ============================================================ §9 · partly labelled sequences */

const observationOptions = [['both', 'both: A B'], ['first', 'first only: A ?'], ['none', 'none: ? ?']];
const partialStart = { observation: 'first', pair: 4 };

export function CrfPartialLabelLab() {
  const [observation, setObservation] = useState(partialStart.observation);
  const [pair, setPair] = useState(partialStart.pair);
  const factors = [...initialFactors];
  factors[5] = pair;
  const model = chainDistribution(factors);
  const compatible = path => observation === 'none' || (observation === 'first' ? path.i === 0 : path.name === 'AB');
  const kept = model.paths.filter(compatible).map(path => path.name);
  const retained = model.paths.filter(compatible).reduce((sum, path) => sum + path.mass, 0);
  const probability = retained / model.partition;
  const loss = probability >= 1 - 1e-12 ? 0 : -Math.log(probability);
  const side = ['×1'];
  const describe = `Two-position trellis with A→B pair factor ${round(pair, 3)}. Paths compatible with the observed labels (${kept.join(', ')}) are drawn solid amber; the others are dashed. Compatible mass ${round(retained, 4)} out of ${round(model.partition, 4)}.`;
  return <Investigation id="crf-partial-labels" kicker="Investigation" title="What does a partly labelled sequence teach?">
    <Key items={[
      { name: 'matches the known labels', colour: ink.focus, line: true, width: 3.4 },
      { name: 'contradicts them', colour: ink.edge, line: true, dash: '5 5', width: 1.4 },
    ]} />
    <Canvas label={describe} height={(W, fs) => { const L = trellisLayout(W, fs, side); return L.yB + L.r + 1.6 * fs + 4; }}>
      {({ width: W, fs }) => {
        const L = trellisLayout(W, fs, side);
        return <TrellisBody L={L} fs={fs} model={model} pairLabels
          edgeStyle={name => (kept.includes(name) ? { stroke: ink.focus, width: 3.4 } : { stroke: ink.edge, width: 1.4, dash: '5 5' })} />;
      }}
    </Canvas>
    <PathBars model={model} highlight={kept} />
    <div className="crf-controls">
      <Choice label="Observed labels" options={observationOptions} value={observation} onChange={setObservation} />
      <NumberSlider label="A → B pair factor" value={pair} onChange={setPair} min={0.125} max={16} step={0.125} decimals={3} />
      <button type="button" className="crf-reset" onClick={() => { setObservation(partialStart.observation); setPair(partialStart.pair); }}>Reset</button>
    </div>
    <p className="crf-readout" aria-live="polite">Compatible mass {round(retained, 4)} ÷ all-path mass {round(model.partition, 4)} = {round(probability, 6)}; negative log-likelihood {round(loss, 6)}.
      {observation === 'none' ? ' With nothing observed every path is compatible, so the loss is 0 whatever the factors: this input alone carries no labeling information.' : ''}</p>
  </Investigation>;
}

/* ============================================================ §9 · backward sampling */

export function CrfBackwardSamplingFigure() {
  const tree = [
    { label: 'A', share: '4/30', children: [['AA', '× 3/4', '= 3/30'], ['BA', '× 1/4', '= 1/30']] },
    { label: 'B', share: '26/30', children: [['AB', '× 12/13', '= 24/30'], ['BB', '× 1/13', '= 2/30']] },
  ];
  return <Figure label="Sampling a whole path backward"
    caption={<><strong>Draw the last label first, then the one before it given that choice.</strong> Each path ends up with exactly its probability from the path table.</>}>
    <Canvas label="A sampling tree. From the start, draw y2: A with probability 4/30 or B with 26/30. Given y2 = A, draw y1: A with 3/4 (path AA, 3/30) or B with 1/4 (path BA, 1/30). Given y2 = B, draw y1: A with 12/13 (path AB, 24/30) or B with 1/13 (path BB, 2/30)."
      height={(W, fs) => fs + 4.2 * fs + 1.75 * fs + 4.2 * fs + 2.9 * fs + 0.7 * fs}>
      {({ width: W, fs }) => {
        const rootY = fs;
        const levelY = rootY + 4.2 * fs;
        const leafY = levelY + 1.75 * fs + 4.2 * fs;
        const line = (x1, y1, x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.neutral} strokeWidth="1.4" />;
        return <>
          <Label x={W / 2} y={rootY} anchor="middle" fill={ink.text}>draw <Sub fs={fs} base="y" index={2} /> first</Label>
          {tree.map((branch, b) => {
            const x = W * (b ? 0.75 : 0.25);
            return <g key={branch.label}>
              {line(W / 2, rootY + 0.6 * fs, x, levelY - 1.1 * fs)}
              <Label x={x} y={levelY} anchor="middle" fill={ink.text}><Sub fs={fs} base="y" index={2} /> = {branch.label}</Label>
              <Label x={x} y={levelY + 1.75 * fs} anchor="middle" fill={ink.focus}>{branch.share}</Label>
              {branch.children.map(([path, conditional, joint], c) => {
                const cx = W * (0.125 + 0.25 * (2 * b + c));
                return <g key={path}>
                  {line(x, levelY + 2.2 * fs, cx, leafY - 1.1 * fs)}
                  <Label x={cx} y={leafY} anchor="middle" fill={ink.text} weight="600">{path}</Label>
                  <Label x={cx} y={leafY + 1.45 * fs} anchor="middle" fill={ink.neutral}>{conditional}</Label>
                  <Label x={cx} y={leafY + 2.9 * fs} anchor="middle" fill={ink.focus}>{joint}</Label>
                </g>;
              })}
            </g>;
          })}
        </>;
      }}
    </Canvas>
    <p className="crf-figure-note">Given <i>y</i><sub>2</sub> = A, the label at <i>t</i> = 1 is weighted by α₁(i)·e<sup>A<sub>i,A</sub></sup>: 3·1 = 3 for A and 1·1 = 1 for B, hence 3/4 and 1/4. Given <i>y</i><sub>2</sub> = B the weights are 3·4 = 12 and 1·1 = 1. Drawing the first label from its own marginal 0.9 instead would give AB probability 0.9 · 26/30 = 0.78, which is not its 0.8: the joint distribution would change. These are exact sampling probabilities, not frequencies from a finite run.</p>
  </Figure>;
}

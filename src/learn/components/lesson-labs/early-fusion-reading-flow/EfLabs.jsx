import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, L, R, T, ink, num } from './EfShared.jsx';
import { CasesDrawing, SharesBar, Sketch } from './EfFigures.jsx';
import { fourCases, read } from '../../../data/early-fusion-model.js';
import examples from '../../../data/early-fusion-examples.json';

/** Four scores, four sums: can all four cases be right? */
export function AddLab() {
  const [rule, setRule] = useState('both'), [scores, setScores] = useState([1, -1, -1, 1]);
  const set = i => v => setScores(scores.map((old, j) => (j === i ? v : old)));
  const right = fourCases(rule, scores.slice(0, 2), scores.slice(2)).flat().filter(c => c.right).length;
  return <FlowLab id="ef-add-lab" label="Make four cases right">
    <CasesDrawing rule={rule} places={scores.slice(0, 2)} claims={scores.slice(2)} />
    <FlowControls>
      <FlowChoice label="Say yes when" options={[['both', 'workshop and made'], ['fit', 'the note fits']]} value={rule} onChange={setRule} />
      {['Outdoors', 'Workshop', 'Alive', 'Made'].map((name, i) => <FlowSlider key={name} name={name} value={scores[i]} min={-3} max={3} step={1} onChange={set(i)} format={v => num(v)} />)}
    </FlowControls>
    <FlowReadout><strong>{right} of 4</strong> cases are right. {right === 4 ? 'Two separate scores are enough for this question.' : right === 3 && rule === 'fit' ? 'For this question no four scores do better.' : 'A sum of 0 is no answer and counts as wrong.'}</FlowReadout>
  </FlowLab>;
}

const DESIGNS = ['one stream', 'late, all rows', 'late, one vector', 'added'];
const KINDS = ['Same', 'Add up', 'Flip', 'Look up'];

/** Saved test answers of the four trained networks. */
export function AskLab() {
  const [kind, setKind] = useState(2), [index, setIndex] = useState(1);
  const item = examples.items[kind][index - 1], wrong = item.answers.filter(a => a[0] !== item.answer).length;
  return <FlowLab id="ef-ask-lab" label="Ask the four networks">
    <Canvas label={`${KINDS[kind]}, example ${index}. Note: ${item.note} Right answer: ${item.answer}. ${item.answers.map((a, i) => `${DESIGNS[i]}: ${a[0]}, ${a[1]} percent`).join('. ')}.`} height={214} max={320}>
      {E => { const size = 100, x = (E - size) / 2;
        return <g><Sketch x={x} y={2} size={size} cells={item.cells} />
          <T x={E / 2} y={117} c={ink.note}>{item.note}</T><T x={E / 2} y={132} c={ink.truth}>{`right: ${item.answer}`}</T>
          {item.answers.map(([said, share], i) => { const y = 152 + i * 16, ok = said === item.answer, c = ok ? ink.both : ink.bad;
            return <g key={i}><T x={0} y={y} a="start" c={ink.muted}>{E > 285 ? DESIGNS[i] : ['stream', 'all rows', 'one vec.', 'added'][i]}</T>
              {ok ? <C x={E > 285 ? 114 : 60} y={y - 3.5} r={3.4} c={c} fill={c} /> : <><L plain c={c} sw={2.2} p={[[(E > 285 ? 114 : 60) - 3.4, y - 7], [(E > 285 ? 114 : 60) + 3.4, y]]} /><L plain c={c} sw={2.2} p={[[(E > 285 ? 114 : 60) - 3.4, y], [(E > 285 ? 114 : 60) + 3.4, y - 7]]} /></>}
              <T x={E > 285 ? 124 : 69} y={y} a="start" c={c}>{said}</T><T x={E} y={y} a="end" c={ink.neutral}>{`${share}%`}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Question" options={KINDS.map((k, i) => [i, k])} value={kind} onChange={setKind} />
      <FlowSlider name="Example" value={index} min={1} max={6} step={1} onChange={setIndex} />
    </FlowControls>
    <FlowReadout>{wrong === 0 ? 'All four networks are right here.' : <><strong>{wrong} of 4</strong> {wrong === 1 ? 'network is' : 'networks are'} wrong here.</>} {item.fresh ? 'This pair of noun and claim was not in the training notes. ' : ''}The percentage is the share the network gives to its own answer.</FlowReadout>
  </FlowLab>;
}

const tidy = v => { if (v >= 0.001) return num(v, 4); const e = Math.floor(Math.log10(v)); return `${num(v / 10 ** e, 1)} × 10${String(-e).split('').reduce((s, d) => s + '⁰¹²³⁴⁵⁶⁷⁸⁹'[d], '⁻')}`; };
const percent = p => (p > 0.99995 ? 'over 99.99%' : `${num(100 * p, p > 0.99 ? 2 : 1)}%`);

/** Growth of both maps, length of one key, normalising on or off. */
export function GrowLab() {
  const [growth, setGrowth] = useState(1), [key, setKey] = useState(1), [on, setOn] = useState(false);
  const s = read(growth, key, on);
  return <FlowLab id="ef-grow-lab" label="Let the maps grow">
    <Canvas label={`Scores ${num(s.scores[0], 2)} and ${num(s.scores[1], 2)}. The drawing row gets ${percent(s.shares[1])} of the attention. Slope ${tidy(s.slope)}.`} height={126} max={320}>
      {E => { const x0 = 6, w = E - 12, px = v => x0 + w + Math.log10(v) / 15 * w;
        return <g><T x={0} y={12} a="start" c={ink.muted}>{`scores ${num(s.scores[0], 2)} and ${num(s.scores[1], 2)}`}</T>
          <SharesBar x={2} y={20} w={E - 4} shares={s.shares} />
          <T x={0} y={49} a="start" c={ink.drawing}>{`drawing row ${percent(s.shares[1])}`}</T>
          <T x={0} y={76} a="start" c={ink.muted}>slope</T>
          <L plain c={ink.axis} sw={1.6} p={[[x0, 96], [x0 + w, 96]]} />
          {[-15, -10, -5, 0].map(e => <L key={e} plain c={ink.axis} sw={1.6} p={[[px(10 ** e), 92], [px(10 ** e), 100]]} />)}
          <C x={px(s.slope)} y={96} r={5} c={ink.both} fill={ink.both} />
          <T x={x0 - 4} y={116} a="start" c={ink.muted}>10⁻¹⁵</T><T x={px(1e-10)} y={116} c={ink.muted}>10⁻¹⁰</T><T x={px(1e-5)} y={116} c={ink.muted}>10⁻⁵</T><T x={x0 + w + 3} y={116} a="end" c={ink.muted}>1</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Both maps" value={growth} min={1} max={3} step={0.5} onChange={setGrowth} format={v => `×\u00a0${num(v, 1)}`} />
      <FlowSlider name="Key of the drawing, in addition" value={key} min={1} max={3} step={0.5} onChange={setKey} format={v => `×\u00a0${num(v, 1)}`} />
      <FlowChoice label="Normalise queries and keys" options={[[false, 'no'], [true, 'yes']]} value={on} onChange={setOn} />
    </FlowControls>
    <FlowReadout>The drawing row gets <strong>{percent(s.shares[1])}</strong> of the attention. The slope is <strong>{tidy(s.slope)}</strong>: raise its score by 0.01, and its share rises by about {tidy(s.slope)} percentage points.</FlowReadout>
  </FlowLab>;
}

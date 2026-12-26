import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, T, fixed, ink, signed } from './MclShared.jsx';
import { Arrows, Stairs, arrowsHeight, arrowsKey } from './MclFigures.jsx';
import { marks, season } from '../../../data/meta-continual-model.js';
import { TABLES } from '../../../data/meta-continual-results.js';

/* Labs. The first is computed in the page from the two-jar example; the second shows saved score tables of the final runs. */

const THIRTIETHS = { 0: '0', 5: '1/6', 10: '1/3', 15: '1/2', 20: '2/3', 30: '1' };
export function SharedPartLab() {
  const [k, setK] = useState(30), r = k / 30, s = season(r);
  const verdict = Math.abs(s.overlap) < 1e-9 ? 'The readings no longer overlap, so acacia’s step does not touch lime.'
    : s.share < -0.999 ? 'The readings are exact opposites: lime’s step has already taught acacia, so acacia takes no step.'
      : s.loss < 0.05 ? 'Lime’s answer has hardly moved.' : s.answer < 0 ? 'Lime’s answer is now on acacia’s side of zero.' : 'Lime’s answer has moved, but it is still on lime’s side of zero.';
  return <FlowLab id="mcl-shared-lab" label="How much of what the two honeys share should be let through?">
    <Canvas label={`The two readings with the shared part let through by the factor ${fixed(r, 2)}. Overlap ${fixed(s.overlap, 2)}. Lime's answer at the end ${fixed(s.answer, 2)}.`} height={arrowsHeight} max={300}>
      {E => <Arrows E={E} r={r} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Shared part let through, r" value={k} onChange={setK} min={0} max={30} step={1} format={v => THIRTIETHS[v] ?? fixed(v / 30, 2)} />
    </FlowControls>
    <FlowReadout>Overlap <strong>{fixed(s.overlap, 2)}</strong>. Lime’s answer goes from 1 to <strong>{fixed(s.answer, 2)}</strong>, its loss from 0 to <strong>{fixed(s.loss, 3)}</strong>. {verdict}</FlowReadout>
    <Key items={arrowsKey} />
  </FlowLab>;
}

const LEARNERS = [['plain best', 'plain steps', ink.steps], ['even10 best', 'replay, 10 jars', ink.replay], ['even22 best', 'replay, 22 jars', ink.replay], ['pre averages', 'averages', ink.sums], ['raw spread', 'with spread', ink.sums]];
export function SeasonLab() {
  const [key, setKey] = useState('plain best'), [region, setRegion] = useState('home'), [t, setT] = useState(10);
  const table = TABLES[region][key].map((row, i) => row.slice(0, i + 1)), c = LEARNERS.find(l => l[0] === key)[2], row = table[t - 1], m = marks(table);
  const now = row.reduce((a, b) => a + b, 0) / t;
  return <FlowLab id="mcl-season-lab" label="What does each learner still know after each delivery?">
    <Canvas label={`Score table of ${LEARNERS.find(l => l[0] === key)[1]}, ${region}, after delivery ${t}. Share right among the honeys heard so far ${fixed(now, 3)}; for the first honey ${fixed(row[0], 3)}.`} height={E => 10 * Math.min((E - 26) / 10, 24) * 0.66 + 34} max={300}>
      {E => { const cw = Math.min((E - 26) / 10, 24), ch = cw * 0.66; return <g>
        <T x={24} y={11} a="start" c={ink.muted}>honey 1 to 10</T>
        {[1, 5, 10].map(i => <T key={i} x={20} y={18 + (i - 1) * ch + ch / 2 + 3.5} a="end" c={i === t ? ink.text : ink.muted}>{i}</T>)}
        <Stairs x={24} y={18} table={table} cw={cw} ch={ch} c={c} numbers={false} upto={t} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="After delivery" value={t} onChange={setT} min={1} max={10} step={1} format={v => String(v)} />
      <FlowChoice label="Learner" options={LEARNERS.map(([k, name]) => [k, name])} value={key} onChange={setKey} />
      <FlowChoice label="Region" options={[['home', 'home'], ['abroad', 'abroad']]} value={region} onChange={setRegion} />
    </FlowControls>
    <FlowReadout>After delivery {t}: <strong>{fixed(now, 3)}</strong> right among the {t === 1 ? 'one honey' : `${t} honeys`} heard so far; the first honey <strong>{fixed(row[0], 3)}</strong>. Whole season: December {fixed(m.december, 3)}, right after {fixed(m.after, 3)}, change {signed(m.change, 3)}.</FlowReadout>
    <Key items={[{ name: 'a brighter cell: a larger share right (row: after which delivery; column: which honey)', shape: 'square', c }]} />
  </FlowLab>;
}

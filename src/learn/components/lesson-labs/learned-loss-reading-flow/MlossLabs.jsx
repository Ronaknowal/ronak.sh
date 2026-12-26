import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './MlossShared.jsx';
import { EFFECTS, scale } from './MlossFigures.jsx';
import data from '../../../data/learned-loss-results.js';
import { PULLS, average, cost, miss, oneStep, rest, ridge } from '../../../data/learned-loss-model.js';

/* Labs of the lesson Meta-Learned Loss Functions & Regularizers. */

const short = v => fixed(v, 2);

export function StepLab() {
  const [p, setP] = useState(1), [q, setQ] = useState(1), [later, setLater] = useState(24), r = oneStep(p, q, later);
  const outer = () => { setP(Math.max(0, Math.min(3, Math.round((p - 0.1 * r.slopeP) * 100) / 100))); setQ(Math.max(0, Math.min(3, Math.round((q - 0.1 * r.slopeQ) * 100) / 100))); };
  return <FlowLab id="mloss-step-lab" label="One step, followed backwards">
    <Canvas label={`Trips of 18 and 26 minutes, advice moves from 20 to ${short(r.advice)}, later trip ${later}.`} height={86} fit max={330}>
      {E => { const x = scale(14, 32, 14, E - 14); return <g><L plain c={ink.line} p={[[8, 44], [E - 8, 44]]} />
        {[18, 26].map(v => <g key={v}><Mark x={x(v)} y={44} size={4} c={ink.neutral} hollow /><T x={x(v)} y={62}>{v}</T></g>)}
        <L c={ink.free} sw={2.2} p={Math.abs(r.advice - 20) > 0.3 ? [[x(20), 30], [x(r.advice), 30]] : [[x(20), 27], [x(20), 38]]} /><T x={x(r.advice)} y={22} c={ink.free} b>{short(r.advice)}</T>
        {/* where the later trip falls on a past trip, the arrow stops below that trip's number */}
        <L c={ink.judged} p={[[x(later), 74], [x(later), [18, 26].some(v => Math.abs(x(later) - x(v)) < 9) ? 66 : 49]]} /><T x={Math.min(x(later), E - 34)} y={83} c={ink.judged}>later trip</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="p, trips above" value={p} min={0} max={3} step={0.05} onChange={setP} format={short} />
      <FlowSlider name="q, trips below" value={q} min={0} max={3} step={0.05} onChange={setQ} format={short} />
      <FlowSlider name="Later trip" value={later} min={16} max={30} step={1} onChange={setLater} format={v => fixed(v, 0)} />
      <div className="flow-choice" role="group" aria-label="Outer loop"><button type="button" onClick={outer}>Take one outer step</button></div>
    </FlowControls>
    <FlowReadout>New advice {short(r.advice)}, cost <strong>{short(r.cost)}</strong>. Slope in p {short(r.slopeP)}, in q {short(r.slopeQ)}.</FlowReadout>
  </FlowLab>;
}

const NONE = 12, BACK = 0.05, PEOPLE = [4, 13, 28, 38];
export const shapeOf = (extra, below, above) => u => Math.max(below >= NONE ? -1e9 : -below, Math.min(above >= NONE ? 1e9 : above, u)) + extra;
export function ShapeLab() {
  const [extra, setExtra] = useState(0), [above, setAbove] = useState(NONE), [below, setBelow] = useState(NONE), [who, setWho] = useState(0);
  const pull = shapeOf(extra, below, above), trips = data.lab.trips[PEOPLE[who]], at = rest(pull, trips, BACK);
  const all = useMemo(() => average(shapeOf(extra, below, above), BACK), [extra, below, above]);
  const marks = useMemo(() => ({ judged: average(PULLS.judged(), Math.exp(data.dials.judged[0][0])), free: average(PULLS['free loss'](data.dials['free loss'][0].slice(1)), Math.exp(data.dials['free loss'][0][0])) }), []);
  const cap = v => (v >= NONE ? 'none' : fixed(v, 1));
  return <FlowLab id="mloss-shape-lab" label="Three dials for a loss">
    <Canvas label={`Pull against surprise, and the commuter's five trips ${trips.map(v => fixed(v + 30, 1)).join(', ')} with the advice at rest at ${fixed(at + 30, 1)}. Average cost ${fixed(all, 2)}.`} height={150} fit max={340}>
      {E => { const x = scale(-12, 12, 22, E - 8), y = scale(-8, 8, 88, 6), z = scale(16, 72, 10, E - 10), us = Array.from({ length: 97 }, (_, i) => -12 + i / 4), seen = us.filter(u => Math.abs(pull(u)) <= 8), on = u => [x(u), y(pull(u))], low = seen[0], high = seen[seen.length - 1]; return <g>
        {[-6, 0, 6].map(v => <g key={v}><L plain c={v ? ink.axis : ink.muted} sw={0.7} p={[[22, y(v)], [E - 8, y(v)]]} /><T x={19} y={y(v) + 3.5} a="end">{fixed(v, 0)}</T></g>)}<L plain c={ink.muted} sw={0.7} p={[[x(0), 6], [x(0), 88]]} />
        <L plain c={ink.sentence} sw={2.4} p={seen.map(on)} />{/* an arrowhead where the pull goes on outside the frame */}{high < 12 && <L c={ink.sentence} sw={2.4} p={[on(high - 1), on(high)]} />}{low > -12 && <L c={ink.sentence} sw={2.4} p={[on(low + 1), on(low)]} />}
        {[-10, 10].map(v => <T key={v} x={x(v)} y={100}>{fixed(v, 0)}</T>)}<T x={x(0)} y={100}>surprise</T>
        <L plain c={ink.line} p={[[8, 124], [E - 8, 124]]} />{trips.map((v, i) => <Mark key={i} x={z(v + 30)} y={124} size={3.6} c={ink.neutral} hollow />)}{at + 30 > 72 ? <T x={E - 8} y={146} a="end" c={ink.sentence} b>{`${fixed(at + 30, 1)} →`}</T> : <><L c={ink.sentence} sw={2} p={[[z(at + 30), 146], [z(at + 30), 129]]} /><T x={at + 30 > 62 ? z(at + 30) - 8 : z(at + 30) + 8} y={146} a={at + 30 > 62 ? 'end' : 'start'} c={ink.sentence} b>{fixed(at + 30, 1)}</T></>}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Extra" value={extra} min={0} max={4} step={0.2} onChange={setExtra} format={v => fixed(v, 1)} />
      <FlowSlider name="Cap above" value={above} min={0.5} max={NONE} step={0.5} onChange={setAbove} format={cap} />
      <FlowSlider name="Cap below" value={below} min={0.5} max={NONE} step={0.5} onChange={setBelow} format={cap} />
      <FlowChoice label="Commuter" options={PEOPLE.map((v, i) => [i, 'ABCD'[i]])} value={who} onChange={setWho} />
    </FlowControls>
    <FlowReadout>600 commuters: <strong>{fixed(all, 2)}</strong> a trip. Judged score {fixed(marks.judged, 2)}, free loss {fixed(marks.free, 2)}. This commuter’s own advice costs {fixed(cost(at, data.lab.who[PEOPLE[who]]), 2)}.</FlowReadout>
  </FlowLab>;
}

const RULES = [['one strength, towards the average', 'one strength'], ['seven learned', 'seven learned'], ['seven counted, all together', 'seven counted from all']];
export function PenaltyLab() {
  const [rule, setRule] = useState(RULES[0][0]), [past, setPast] = useState(30), [who, setWho] = useState(1), s = data.strengths, r = s.rules[past][rule], w = ridge(s.X[who], s.y[who], r.strength, r.centre), truth = s.true[who];
  return <FlowLab id="mloss-penalty-lab" label="Seven weights from eight trips">
    <Canvas label={`Seven effects of commuter ${who + 1}, estimate and truth: ${EFFECTS.map((n, i) => `${n} ${fixed(w[i], 1)} and ${fixed(truth[i], 1)}`).join(', ')}.`} height={184} fit max={340}>
      {E => { const x = scale(-15, 15, 74, E - 10); return <g><L plain c={ink.muted} sw={0.7} p={[[x(0), 6], [x(0), 164]]} />
        {EFFECTS.map((name, i) => { const y = 16 + i * 22.5; return <g key={name}><T x={4} y={y + 3.5} a="start">{name}</T><L plain c={ink.axis} sw={0.7} p={[[74, y], [E - 8, y]]} /><L plain c={ink.free} sw={1.4} p={[[x(truth[i]), y], [x(w[i]), y]]} /><Mark x={x(truth[i])} y={y} shape="diamond" size={4} c={ink.best} hollow /><Mark x={x(w[i])} y={y} size={3} c={ink.free} /></g>; })}
        {[-10, 0, 10].map(v => <T key={v} x={x(v)} y={178}>{fixed(v, 0)}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'true effect, minutes', shape: 'diamond', c: ink.best, hollow: true }, { name: 'estimate from eight trips', shape: 'circle', c: ink.free }]} />
    <FlowControls>
      <FlowChoice label="Penalty" options={RULES} value={rule} onChange={setRule} />
      <FlowChoice label="Past commuters" options={[[10, '10'], [30, '30']]} value={past} onChange={setPast} />
      <FlowChoice label="New commuter" options={[0, 1, 2, 3, 4].map(v => [v, String(v + 1)])} value={who} onChange={setWho} />
    </FlowControls>
    <FlowReadout>Typical miss for this commuter {short(miss(w, truth))} minutes; over 4,000 new commuters <strong>{short(r.miss)}</strong>.</FlowReadout>
  </FlowLab>;
}

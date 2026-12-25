import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, fixed, ink } from './ImiShared.jsx';
import { Axes, MAP, Move, PathMap, Way, groundKey, pays, trueKey } from './ImiFigures.jsx';
import { CHANGED, OLD, best, copy, dice, explains, growth, guess, match, outcome, shares, value, visits, walk, way, world } from '../../../data/imitation-model.js';

/* Labs of the imitation lesson. Everything is computed in the page. */

const wet = world(), calm = world(OLD, 0), porter = best(wet).pi, right = porter.map(row => row.indexOf(1));
const seen = visits(wet, porter, 1).map(x => x > 1e-12), edge = E => (E - MAP.w) / 2;

export function GrowthLab() {
  const [eps, setEps] = useState(0.01), [T1, setT] = useState(100), [heal, setHeal] = useState(0), [when, setWhen] = useState('even');
  const p = growth(eps, T1, heal, when === 'first'), extra = p.at(-1), bound = Math.min(T1, T1 * T1 * eps);
  const top = Math.max(bound, 0.1) * 1.05;
  return <FlowLab id="imi-growth-lab" label="When does a small mistake become a large one?">
    <Canvas label={`Extra cost over a task of ${T1} steps: ${fixed(extra, 2)} at the end. The bound is ${fixed(bound, 2)}.`} height={172} max={300}>
      {E => { const x0 = 38, x1 = E - 8, y0 = 24, y1 = 140, xs = v => x0 + (v / T1) * (x1 - x0), ys = v => y1 - (v / top) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={bound > 0 ? [[0, '0'], [bound, fixed(bound, bound < 10 ? 2 : 0)]] : [[0, '0']]} xTicks={[[0, '0'], [T1, String(T1), 'end']]} xName="step" yName="extra cost so far" />
        <L plain c={ink.warn} sw={2} dash="7 4" p={[[x0, ys(bound)], [x1, ys(bound)]]} />
        <L plain c={ink.learner} sw={2.8} p={[[x0, y1], ...p.map((v, t) => [xs(t + 1), ys(v)])]} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Chance of a mistake" value={eps} onChange={setEps} min={0} max={0.05} step={0.005} format={v => fixed(v, 3)} />
      <FlowSlider name="Steps T" value={T1} onChange={setT} min={10} max={200} step={10} format={v => String(v)} />
      <FlowSlider name="Chance to find back, per step" value={heal} onChange={setHeal} min={0} max={1} step={0.1} format={v => fixed(v, 1)} />
      <FlowChoice label="Mistakes happen" value={when} onChange={setWhen} options={[['even', 'evenly'], ['first', 'all in step 1']]} />
    </FlowControls>
    <FlowReadout>Extra cost: <strong>{fixed(extra, 2)}</strong>. Bound: <strong>{fixed(bound, 2)}</strong>.</FlowReadout>
    <Key items={[{ name: 'extra cost so far', line: true, c: ink.learner }, { name: 'the bound for the whole task', line: true, dash: '7 4', c: ink.warn }]} />
  </FlowLab>;
}

const calmWalk = way(calm, porter).slice(0, -1);
const first = () => { const count = wet.places.map(() => 0); calmWalk.forEach(s => { count[s] += 1; }); return { count, labels: calmWalk.length, falls: { copy: 0, porter: 0 }, walks: 0, last: null }; };
export function AskLab() {
  const [notes, setNotes] = useState(first), [row, setRow] = useState(4), [column, setColumn] = useState(2), [rule, setRule] = useState('commonest'), [day, setDay] = useState('wet');
  const w = day === 'wet' ? wet : calm, s = wet.index[`${row - 1},${column - 1}`];
  const pi = useMemo(() => copy(wet, porter, notes.count, rule), [notes, rule]), x = useMemo(() => outcome(w, pi), [w, pi]);
  const ask = places => { const count = [...notes.count]; places.forEach(k => { count[k] += 1; }); return { ...notes, count, labels: notes.labels + places.length }; };
  const walking = own => { const step = walk(w, own ? pi : porter, dice(101 + 7919 * notes.walks)); setNotes({ ...ask(step.places), walks: notes.walks + 1, falls: { ...notes.falls, ...(step.end === 'ravine' ? { [own ? 'copy' : 'porter']: notes.falls[own ? 'copy' : 'porter'] + 1 } : {}) }, last: { own, end: step.end, steps: step.places.length } }); };
  const cannot = s === undefined;
  return <FlowLab id="imi-ask-lab" label="Where should the next answer be spent?">
    <Canvas label={`Map with ${notes.count.filter(Boolean).length} noted places. The copy reaches the hut with chance ${fixed(x.hut, 3)}.`} height={MAP.h + 6} max={260}>
      {E => <PathMap x={edge(E)} tint={k => (notes.count[k] ? 0.2 : 0)} shade={ink.porter}>{at => <g>
        {wet.places.map((_, k) => k !== wet.start && notes.count[k] > 0 && <Move key={k} at={at} s={k} a={right[k]} />)}
        <R x={edge(E) + (column - 1) * MAP.cell + 1.5} y={2 + (row - 1) * MAP.cell + 1.5} w={MAP.cell - 3} h={MAP.cell - 3} c={ink.learner} sw={2.6} />
      </g>}</PathMap>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Row, from the top" value={row} onChange={setRow} min={1} max={5} step={1} format={v => String(v)} />
      <FlowSlider name="Place in the row" value={column} onChange={setColumn} min={1} max={10} step={1} format={v => String(v)} />
      <div className="imi-actions">
        <button type="button" disabled={cannot} onClick={() => setNotes({ ...ask([s]), last: null })}>Ask here</button>
        <button type="button" onClick={() => walking(true)}>Copy walks</button>
        <button type="button" onClick={() => walking(false)}>Porter walks</button>
        <button type="button" onClick={() => setNotes(first())}>Start again</button>
      </div>
      <FlowChoice label="The path is" value={day} onChange={setDay} options={[['wet', 'wet'], ['calm', 'dry']]} />
      <FlowChoice label="No note: use the" value={rule} onChange={setRule} options={[['commonest', 'commonest move'], ['nearest', 'nearest']]} />
    </FlowControls>
    <FlowReadout>Answers so far: <strong>{notes.labels}</strong>, at {notes.count.filter(Boolean).length} places. The copy reaches the hut with chance <strong>{fixed(x.hut, 3)}</strong>. {notes.last ? `Last walk: ${notes.last.own ? 'the copy' : 'the porter'}, ${notes.last.steps} steps, ${notes.last.end === 'hut' ? 'reached the hut' : notes.last.end === 'ravine' ? 'fell into the ravine' : 'cut after 60 steps'}. ` : ''}Falls so far: copy {notes.falls.copy}, porter {notes.falls.porter}.{cannot ? ' There is nobody to ask at the frame: it is rock or the hut.' : ''}</FlowReadout>
    <Key items={[{ name: 'amber frame: the place you have chosen', shape: 'square', c: ink.learner, hollow: true }, { name: 'arrow: noted move of the porter', line: true, c: ink.porter }, groundKey[3]]} />
  </FlowLab>;
}

const straight = places => places.filter((s, i) => i === 0 || s !== places[i - 1]);
export function RewardLab() {
  const [mud, setMud] = useState(6), [c, setC] = useState(0), [after, setAfter] = useState('no'), [map, setMap] = useState('old');
  const x = useMemo(() => {
    const g = guess(OLD, mud, c, after === 'yes'), rows = map === 'old' ? OLD : CHANGED, h = map === 'old' ? g : guess(rows, mud, c, after === 'yes'), b = best(h.w, h.r), real = world(rows);
    return { fits: explains(porter, seen, g), rows, places: straight(way(h.w, b.pi)), ...outcome(real, b.pi), v: value(real, b.pi)[real.start], top: best(real).v[real.start] };
  }, [mud, c, after, map]);
  return <FlowLab id="imi-reward-lab" label="Which guesses of the reward explain the porter?">
    <Canvas label={`${map === 'old' ? 'Before' : 'After'} the rockfall: the best walk for this guess reaches the hut with chance ${fixed(x.hut, 3)}.`} height={MAP.h + 6} max={260}>
      {E => <PathMap x={edge(E)} rows={x.rows}>{at => <Way at={at} places={x.places} c={ink.learner} />}</PathMap>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Map" value={map} onChange={setMap} options={[['old', 'before the rockfall'], ['new', 'after']]} />
      <FlowSlider name="Guess: a step in mud costs" value={mud} onChange={setMud} min={0} max={12} step={1} format={v => String(v)} />
      <FlowSlider name="Guess: added to every step" value={c} onChange={setC} min={-5} max={5} step={1} format={v => fixed(v, 0)} />
      <FlowChoice label="Added after the end too, for ever" value={after} onChange={setAfter} options={[['no', 'no'], ['yes', 'yes']]} />
    </FlowControls>
    <FlowReadout>Explains the porter’s moves before the rockfall: <strong>{x.fits ? 'yes' : 'no'}</strong>. On this map its best walk reaches the hut with chance <strong>{fixed(x.hut, 3)}</strong> and has true value <strong>{fixed(x.v, 2)}</strong> (best possible {fixed(x.top, 2)}).</FlowReadout>
    <Key items={[{ name: 'best walk for your guess, if no foot slides', line: true, c: ink.learner }, ...trueKey]} />
  </FlowLab>;
}

const ROUNDS = [0, 1, 3, 10, 100], done = {};
const practise = (pay, end) => (done[pay + end] ??= match(wet, porter, pay, end === 'place', ROUNDS));
export function PayLab() {
  const [pay, setPay] = useState('minus'), [end, setEnd] = useState('zero'), [round, setRound] = useState(100);
  const x = useMemo(() => { const pi = practise(pay, end)[round], d = shares(wet, pi).d.map(row => row.reduce((a, b) => a + b, 0)); return { ...outcome(wet, pi), d, top: Math.max(...d) }; }, [pay, end, round]);
  return <FlowLab id="imi-pay-lab" label="What does this pay make the learner do?">
    <Canvas label={`Visits of the learner after ${round} rounds. Hut ${fixed(x.hut, 3)}, ravine ${fixed(x.fall, 3)}, still walking ${fixed(x.on, 3)}.`} height={MAP.h + 6} max={260}>
      {E => <PathMap x={edge(E)} shade={ink.learner} tint={s => (x.d[s] / x.top > 0.004 ? 0.12 + 0.85 * Math.sqrt(x.d[s] / x.top) : 0)} />}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Pay for a step" value={pay} onChange={setPay} options={pays.map(([k, name]) => [k, name])} />
      <FlowChoice label="The end" value={end} onChange={setEnd} options={[['place', 'counted as a place'], ['zero', 'worth 0']]} />
      <FlowChoice label="Rounds" value={round} onChange={setRound} options={ROUNDS.map(k => [k, String(k)])} />
    </FlowControls>
    <FlowReadout>Reaches the hut: <strong>{fixed(x.hut, 3)}</strong>. Falls: <strong>{fixed(x.fall, 3)}</strong>. Still walking after 60 steps: <strong>{fixed(x.on, 3)}</strong>.</FlowReadout>
    <Key items={[{ name: 'the learner’s visits: the stronger, the more', shape: 'square', c: ink.learner }, groundKey[3]]} />
  </FlowLab>;
}

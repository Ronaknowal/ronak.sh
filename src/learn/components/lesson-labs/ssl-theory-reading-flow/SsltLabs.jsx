import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink } from './SsltShared.jsx';
import { Island, Marks, Name, markKeys, scale } from './SsltFigures.jsx';
import { CLOUDS, FEW, ISLAND, N, QUESTIONS, agreements, bellTest, bestCut, fromSide, judge, numbering, pairTable, sharedBits } from '../../../data/ssl-theory-model.js';

/* Labs of the lesson Theoretical Foundations of SSL. */

export function RenameLab() {
  const [state, setState] = useState({ kind: 'all', seed: 3 });
  const number = useMemo(() => numbering(state.kind, state.seed), [state]), T0 = useMemo(() => pairTable(), []);
  const cut = bestCut(number, 0), bits = sharedBits(T0, number);
  return <FlowLab id="sslt-rename-lab" label="Does the score notice when the places get other numbers?">
    <Canvas label={`Number line. The best single cut answers “island A?” for ${cut.right} of 12 places.`} height={52} fit max={340}>
      {E => { const x = scale(0, 11, 14, E - 14); return <g><L plain c={ink.axis} p={[[8, 26], [E - 8, 26]]} />
        {number.map((p, i) => <g key={i}><C x={x(p)} y={26} r={6.8} c={ISLAND[i] === 0 ? ink.yes : ink.line} fill={ISLAND[i] === 0 ? ink.yes : ink.ground} /><Name x={x(p)} y={26} on={ISLAND[i] === 0}>{'ABC'[ISLAND[i]]}</Name></g>)}
        {cut.cut > 0 && cut.cut < N && <L plain c={ink.text} sw={2.4} p={[[x(cut.cut - 0.5), 6], [x(cut.cut - 0.5), 46]]} />}</g>; }}
    </Canvas>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="New numbers"><span className="flow-choice-label">New numbers</span>
        {[['order', 'island by island'], ['all', 'shuffle all'], ['inside', 'shuffle inside each island']].map(([kind, name]) => <button key={kind} type="button" aria-pressed={state.kind === kind} onClick={() => setState(s => ({ kind, seed: s.seed + 1 }))}>{name}</button>)}</div>
    </FlowControls>
    <FlowReadout>Shared information: <strong>{fixed(bits, 3)} bits</strong>. One cut answers “island A?” for <strong>{cut.right} of 12</strong> places{cut.right === 8 ? ', no more than always saying no' : ''}. (Always no: 8.)</FlowReadout>
  </FlowLab>;
}

const asked = Object.entries(QUESTIONS).map(([key, q]) => [key, q.name]);
const sameAs = yes => Object.keys(QUESTIONS).find(key => QUESTIONS[key].yes.every((v, i) => v === yes[i])) ?? 'own';
const percent = v => `${fixed(100 * v, 1)}%`;

/** One model, used twice: with places to tap in section 4, with roads and ferries to change in section 5. */
export function PromiseLab({ world = false }) {
  const [yes, setYes] = useState(world ? QUESTIONS.C.yes : QUESTIONS.A.yes), [k, setK] = useState(3), [pass, setPass] = useState(world ? 0.005 : 0.2), [ferry, setFerry] = useState(0.02);
  const T0 = useMemo(() => pairTable({ pass, ferry }), [pass, ferry]), r = useMemo(() => judge(T0, yes, k), [T0, yes, k]);
  const wrong = r.wrong.filter(Boolean).length;
  const promise = r.promise === null ? 'nothing: the next question left out never changes' : r.promise > 1 ? `nothing (the formula gives ${r.promise > 99 ? 'over 99' : fixed(r.promise, 2)})` : `at most ${fixed(r.promise, 3)}`;
  return <FlowLab id={world ? 'sslt-print-lab' : 'sslt-promise-lab'} label={world ? 'Which change of the world breaks the promise?' : 'Which questions are promised?'}>
    <Key items={[...markKeys, { name: 'beside a place: answered wrongly', shape: 'cross', c: ink.warn }]} />
    <Canvas label={`Question with ${yes.filter(Boolean).length} places answering yes. Promised ${promise}. Found ${r.tie ? 'open' : fixed(r.found, 3)}. The average leaves ${fixed(r.average, 3)}.`} height={130} fit max={300}>
      {E => <g><Island E={E} yes={yes} wrong={r.tie ? undefined : r.wrong} closed={pass < 0.05} ferries={ferry > 0} /><Marks x0={8} x1={E - 10} y={106} promise={r.promise} found={r.tie ? null : r.found} average={r.average} /><T x={8} y={125}>0</T><T x={E - 10} y={125}>1</T></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Question" options={asked} value={sameAs(yes)} onChange={key => setYes(QUESTIONS[key].yes)} />
      {!world && <div className="sslt-places flow-choice" role="group" aria-label="Your own question: switch single places">{[0, 1, 2].map(island => <div key={island}><span>{'ABC'[island]}</span>{[0, 1, 2, 3].map(j => { const i = 4 * island + j; return <button key={i} type="button" aria-label={`place ${i}`} aria-pressed={yes[i]} onClick={() => setYes(v => v.map((on, m) => (m === i ? !on : on)))}>{i}</button>; })}</div>)}</div>}
      <FlowSlider name="Questions kept k" value={k} min={1} max={8} step={1} onChange={setK} />
      {world && <FlowSlider name="Traffic over the pass" value={pass} min={0.005} max={0.2} step={0.005} onChange={setPass} format={v => fixed(v, 3)} />}
      {world && <FlowSlider name="Ferry traffic" value={ferry} min={0} max={0.1} step={0.005} onChange={setFerry} format={v => fixed(v, 3)} />}
    </FlowControls>
    {world && <p className="sslt-caption-note">Red strokes across a road appear when the traffic over the pass is below 0.05.</p>}
    <FlowReadout>Partners disagree in {percent(r.a)} of cases; the next rate is {fixed(r.next, 3)}. Promised unexplained: <strong>{promise}</strong>. {r.tie ? `The rates ${k} and ${k + 1} are equal, so it is open which question is kept and what is found.` : <>Found: <strong>{fixed(r.found, 3)}</strong>{r.noIdea ? ', and no idea about any place' : wrong ? `, ${wrong} ${wrong === 1 ? 'place' : 'places'} wrong or undecided` : ', no place wrong'}.</>} The average alone leaves {fixed(r.average, 3)}.</FlowReadout>
  </FlowLab>;
}

export function SideLab() {
  const [cloud, setCloud] = useState('square'), [turn, setTurn] = useState(0);
  const { points } = CLOUDS[cloud], all = useMemo(() => Array.from({ length: 60 }, (_, i) => bellTest(fromSide(points, 3 * i))).reduce((s, v) => s + v, 0) / 60, [points]);
  const seen = useMemo(() => fromSide(points, turn), [points, turn]), now = useMemo(() => bellTest(seen), [seen]);
  const bins = useMemo(() => { const b = Array(28).fill(0); seen.forEach(u => { const i = Math.floor((u + 3.5) * 4); if (i >= 0 && i < 28) b[i] += 4 / seen.length; }); return b; }, [seen]);
  return <FlowLab id="sslt-side-lab" label="From which side does a cloud look like a bell?">
    <Key items={[{ name: 'outputs of photographs; the arrow is the side', shape: 'circle', c: ink.muted }, { name: 'how they are spread, seen from there', shape: 'square', c: ink.yes }, { name: 'the bell', line: true, dash: '7 4', c: ink.bell }]} />
    <Canvas label={`Cloud: ${CLOUDS[cloud].name}, seen from ${turn} degrees. Bell test ${fixed(now, 3)}; average over all sides ${fixed(all, 3)}.`} height={186} fit max={340}>
      {E => { const cx = E / 2, cy = 50, u = 13.5, w = turn * Math.PI / 180, x = scale(-3.5, 3.5, 8, E - 8), y = v => 168 - Math.min(v, 1.6) * 38; return <g>
        {FEW.map(i => points[i]).filter(p => Math.abs(p[0]) < 3.5 && Math.abs(p[1]) < 3.4).map(([a, b], i) => <C key={i} x={cx + u * a} y={cy - u * b} r={1} c={ink.muted} fill={ink.muted} sw={1} />)}
        <L c={ink.text} sw={2} p={[[cx - 46 * Math.cos(w), cy + 46 * Math.sin(w)], [cx + 46 * Math.cos(w), cy - 46 * Math.sin(w)]]} />
        {bins.map((v, i) => <R key={i} x={x(-3.5 + i / 4)} y={y(v)} w={(E - 16) / 28} h={168 - y(v)} c={ink.yes} fill={ink.yes} o={0.45} sw={0.8} r={0} />)}
        <L plain c={ink.bell} dash="7 4" sw={2.4} p={Array.from({ length: 71 }, (_, i) => -3.5 + i / 10).map(v => [x(v), y(Math.exp(-v * v / 2) / Math.sqrt(2 * Math.PI))])} />
        <L plain c={ink.axis} p={[[8, 168], [E - 8, 168]]} />{[-3, 0, 3].map(v => <T key={v} x={x(v)} y={182}>{String(v).replace('-', '−')}</T>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Cloud" options={['truth', 'square', 'islands'].map(key => [key, CLOUDS[key].name])} value={cloud} onChange={setCloud} />
      <FlowSlider name="Side, degrees" value={turn} min={0} max={180} step={5} onChange={setTurn} />
    </FlowControls>
    <FlowReadout>Bell test from this side: <strong>{fixed(now, 3)}</strong>. Average over all sides: <strong>{fixed(all, 3)}</strong>. {all < 0.002 ? 'This cloud passes from everywhere.' : now < 0.005 ? 'From this side the cloud looks like a bell.' : ''}</FlowReadout>
  </FlowLab>;
}

export function RatesLab() {
  const [north, setNorth] = useState(0.9), [height, setHeight] = useState(0.5), fast = Math.min(height, north), a = agreements(north, fast);
  const rows = [['truth', a.truth, 'passes', 'yes'], ['square', a.square, 'fails', 'no'], ['fold', a.fold, 'passes', 'no']];
  const free = Math.max(...rows.map(r => r[1])), passing = Math.abs(a.fold - a.truth) < 5e-4 ? 'truth and fold level' : a.fold > a.truth ? 'the fold' : 'the truth';
  return <FlowLab id="sslt-rates-lab" label="When does the truth agree best?">
    <Canvas label={`Agreement of three pairs of outputs. Truth ${fixed(a.truth, 3)}, square ${fixed(a.square, 3)}, fold ${fixed(a.fold, 3)}.`} height={112} fit max={340}>
      {E => { const w = scale(0, 2, 0, E - 46); return <g>{rows.map(([name, v, test, reads], i) => <g key={name}><T x={2} y={11 + i * 37} a="start">{`${name}: ${test}, height ${reads}`}</T>
        <R x={2} y={16 + i * 37} w={w(v)} h={11} r={0} c={test === 'passes' ? ink.yes : ink.line} fill={test === 'passes' ? ink.yes : 'none'} dash={test === 'passes' ? undefined : '3 3'} /><T x={7 + w(v)} y={25.5 + i * 37} a="start" c={ink.text}>{fixed(v, 3)}</T></g>)}</g>; }}
    </Canvas>
    <p className="sslt-caption-note">“Passes” or “fails” is the bell test. “Height yes” means that a straight-line reader finds height.</p>
    <FlowControls>
      <FlowSlider name="Rate of north" value={north} min={0.5} max={0.99} step={0.01} onChange={setNorth} format={v => fixed(v, 2)} />
      <FlowSlider name="Rate of height" value={fast} min={0} max={0.99} step={0.01} onChange={v => setHeight(Math.min(v, north))} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Best of the three without the test: <strong>{Math.abs(a.truth - free) < 5e-4 ? 'the truth' : 'the square'}</strong>. Best of those that pass it: <strong>{passing}</strong>.</FlowReadout>
  </FlowLab>;
}

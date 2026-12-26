import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Photo, R, T, fixed, ink, num } from './JepaShared.jsx';
import { SHOWN, averageShare, best, holes, pictureAddress, quilt } from '../../../data/jepa-model.js';
import results from '../../../data/jepa-results.js';
import { mean } from './JepaFigures.jsx';

/* Labs of the lesson on joint embedding predictive architectures. */

const percent = v => `${Math.round(100 * v)}%`;
const TONE = t => (t > 0.5 ? '#e9e4d8' : t < -0.5 ? '#3d3932' : '#928c80');

/* ------------------------------------------------ 1. what is under the cat */
const SAY = { drawing: a => a.map(v => num(v, 2)).join(', '), count: a => num(a[0], 2), both: a => `${num(a[0], 2)}; ${num(a[1], 2)}`, word: () => '“cloth”' };
export function UnderTheCatLab() {
  const [cloth, setCloth] = useState('narrow'), [all, setAll] = useState(false), [asked, setAsked] = useState('drawing'), v = best(cloth, all, asked);
  const word = asked === 'word';
  return <FlowLab id="jepa-cat-lab" label="What is the best answer, and what does it still cost?">
    <Canvas label={`${v.ways.length} ways the four hidden threads can lie. Right answers: ${v.answers.map(a => SAY[asked](a)).join(' | ')}. Best single answer ${SAY[asked](v.answer)}, cost ${fixed(v.left, 2)}.`} height={118} fit max={340}>
      {E => { const w = E / 4, n = v.ways.length; return <g><T x={3} y={11} a="start" c={ink.muted}>equally likely; below: its answer</T>
        {v.ways.map((q, i) => { const x = (E - n * w) / 2 + (i + 0.5) * w; return <g key={i}>{q.map((t, j) => <R key={j} x={x - 22 + j * 11} y={20} w={11} h={34} r={0} sw={0} c="none" fill={TONE(t)} o={1} />)}<R x={x - 22} y={20} w={44} h={34} r={0} />
          {asked === 'drawing' ? <T x={x} y={69} c={ink.text}>{q.map(t => (t > 0 ? '+' : '−')).join('')}</T> : <T x={x} y={69} c={ink.text}>{SAY[asked](v.answers[i])}</T>}</g>; })}
        <L plain c={ink.axis} p={[[3, 79], [E - 3, 79]]} /><T x={3} y={95} a="start" c={ink.text}>{`best single answer: ${SAY[asked](v.answer)}`}</T><T x={3} y={111} a="start" c={ink.text} b>{`cost that remains: ${fixed(v.left, 2)}`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Asked for" value={asked} onChange={setAsked} options={[['drawing', 'a drawing'], ['count', 'number of changes'], ['both', 'changes; first thread'], ['word', 'one word for all']]} />
      <FlowChoice label="Cloth" value={cloth} onChange={setCloth} options={[['narrow', 'narrow'], ['wide', 'wide']]} />
      <FlowChoice label="Ways to sew it in" value={all} onChange={setAll} options={[[false, 'two'], [true, 'all four']]} />
    </FlowControls>
    <FlowReadout>{word ? <>Always right, cost <strong>0</strong>, and it says nothing: narrow and wide get the same answer.</> : v.left === 0 ? <>One answer fits every way of sewing. Cost <strong>0</strong>, and narrow and wide get different answers.</> : asked === 'count' ? <>The four ways do not agree on the count, so a cost of <strong>{fixed(v.left, 2)}</strong> remains.</> : asked === 'both' ? <>The first thread cannot be known. Asking for it as well leaves an average cost of <strong>{fixed(v.left, 2)}</strong> for each of the two numbers.</> : <>The best drawing is grey, a cloth that does not exist, and a cost of <strong>{fixed(v.left, 2)}</strong> for each thread remains.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 2. place the blocks */
const QUILT = pictureAddress(quilt({ kind: 1, seed: 4, grain: 0 }), 32);
export function BlocksLab() {
  const [count, setCount] = useState(4), [size, setSize] = useState(18), [how, setHow] = useState('blocks'), [seed, setSeed] = useState(5);
  const setting = { count, size: size / 100, how }, h = useMemo(() => holes({ count, size: size / 100, how, seed }), [count, size, how, seed]), usual = useMemo(() => averageShare(setting), [count, size, how]); // eslint-disable-line react-hooks/exhaustive-deps
  return <FlowLab id="jepa-blocks-lab" label="How many hidden patches lie in a piece of cloth that shows nothing?">
    <Key items={[{ name: 'its piece shows nothing', shape: 'cross', c: ink.warn }, { name: 'its piece shows at least one patch', shape: 'circle', hollow: true, c: ink.copy }]} />
    <Canvas label={`A quilt of 8 by 8 patches. ${h.targets.length} are to be predicted, ${h.shown.length} are shown. ${h.blind.length} of the hidden ones lie in a piece without a visible patch.`} height={168} fit={0.36} max={300}>
      {E => { const s = 160, x = (E - s) / 2, u = s / 8; return <g><Photo x={x} y={3} size={s} src={QUILT} />
        {Array.from({ length: 64 }, (_, p) => { const a = x + (p % 8) * u, b = 3 + Math.floor(p / 8) * u, m = [a + u / 2, b + u / 2], d = 4; if (h.shown.includes(p)) return null; const target = h.targets.includes(p), blind = h.blind.includes(p); return <g key={p}><R x={a} y={b} w={u} h={u} r={0} sw={0} c="none" fill={ink.ground} o={0.93} />
          {target && (blind ? <><L plain sw={2} c={ink.warn} p={[[m[0] - d, m[1] - d], [m[0] + d, m[1] + d]]} /><L plain sw={2} c={ink.warn} p={[[m[0] - d, m[1] + d], [m[0] + d, m[1] - d]]} /></> : <R x={m[0] - d} y={m[1] - d} w={2 * d} h={2 * d} r={d} c={ink.copy} sw={1.8} />)}</g>; })}
        {[1, 2, 3].map(i => <g key={i}><L plain c={ink.line} sw={1} p={[[x + i * s / 4, 3], [x + i * s / 4, 3 + s]]} /><L plain c={ink.line} sw={1} p={[[x, 3 + i * s / 4], [x + s, 3 + i * s / 4]]} /></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Blocks" value={count} min={1} max={5} step={1} onChange={setCount} />
      <FlowSlider name="Size of a block" value={size} min={4} max={20} step={2} onChange={setSize} format={v => `${v}%`} />
      <FlowChoice label="Holes" value={how} onChange={setHow} options={[['blocks', 'in blocks'], ['scattered', 'scattered, as many']]} />
      <div className="flow-choice"><button type="button" onClick={() => setSeed(seed + 1)}>Draw again</button></div>
    </FlowControls>
    <FlowReadout>Here <strong>{h.blind.length} of {h.targets.length}</strong> hidden patches have no visible patch in their own piece. On average over 400 drawings: <strong>{percent(usual)}</strong>. {h.shown.length < SHOWN && `Only ${h.shown.length} patches are left to show.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------ 3. read the log */
const RUNS = [['slow-copy', 'all parts'], ['one-sided', 'both sides corrected'], ['no-copy', 'no slow copy'], ['told-where', 'not told where']];
export function LogLab() {
  const [arm, setArm] = useState('slow-copy'), [k, setK] = useState(6), { steps, arms } = results.guards, r = arms[arm], at = (name, i) => mean(r[name].map(v => v[i])), end = steps.length - 1;
  const rows = [['loss', 'loss', 1.2, ink.text], ['spread', 'spread over pictures', 1.2, ink.copy], ['ten', 'cloth named, 10 labels', 1, ink.still]], start = at('ten', 0);
  return <FlowLab id="jepa-log-lab" label="Which number tells that a network says nothing?">
    <Canvas label={rows.map(([n, title]) => `${title}: ${fixed(at(n, k), 3)}`).join(', ') + ` after ${steps[k]} steps, average of ten networks.`} height={214} fit={0.4} max={340}>
      {E => rows.map(([n, title, top, c], i) => { const y0 = 18 + i * 68, y1 = y0 + 40, x = j => 8 + j / end * (E - 20), y = v => y1 - Math.min(v, top) / top * 40; return <g key={n}><T x={3} y={y0 - 5} a="start" c={c}>{title}</T><T x={E - 3} y={y0 - 5} a="end" c={ink.text} b>{fixed(at(n, k), n === 'loss' ? 3 : 2)}</T>
        <L plain c={ink.axis} p={[[x(0), y1], [x(end), y1]]} />{n === 'ten' && <L plain c={ink.muted} dash="3 3" p={[[x(0), y(start)], [x(end), y(start)]]} />}
        {r[n].map((v, q) => <L key={q} plain c={c} sw={1} p={v.map((z, j) => [x(j), y(z)]).filter((_, j) => n !== 'loss' || j)} />)}<L plain c={ink.text} sw={1} p={[[x(k), y0], [x(k), y1]]} /></g>; })}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Network" value={arm} onChange={setArm} options={RUNS} />
      <FlowSlider name="Step" value={k} min={1} max={end} step={1} onChange={setK} format={j => steps[j].toLocaleString('en-US')} />
    </FlowControls>
    <FlowReadout>After {steps[k].toLocaleString('en-US')} steps the average loss is <strong>{fixed(at('loss', k), 3)}</strong>, the target’s spread over pictures <strong>{fixed(at('spread', k), 2)}</strong>, and <strong>{fixed(at('ten', k), 2)}</strong> of the quilts are named rightly with ten labels. The dashed line is the same encoder before training, {fixed(start, 2)}.</FlowReadout>
  </FlowLab>;
}

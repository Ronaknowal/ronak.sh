import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, ink, num, signed } from './MtsShared.jsx';
import { parts, percent, plot } from './MtsFigures.jsx';
import { ARCHIVE, averageRight, countParts, dealWriters, inverse, mean, outline, pastWriters, shareRight, spreadOf } from '../../../data/meta-split-model.js';
import results from '../../../data/meta-split-results.js';

/* Labs of the lesson Meta-Train / Meta-Test Split. */

export function SplitLab() {
  const [fresh, setFresh] = useState('both'), [s, setS] = useState([2, 4]), [w, setW] = useState([2, 4]), script = fresh !== 'writer', writer = fresh !== 'script';
  const { parts: counts, unused } = countParts(script, writer, s, w), total = ARCHIVE.scripts * ARCHIVE.writers * ARCHIVE.signs;
  const group = ([choose, exam], i) => (i < 12 - choose - exam ? 'past' : i < 12 - exam ? 'choosing' : 'exam');
  const cell = (i, j) => { const a = script ? group(s, i) : null, b = writer ? group(w, j) : null; return a && b ? (a === b ? a : null) : a ?? b; };
  return <FlowLab id="mts-split-lab" label="What does a clean split cost?">
    <Key items={Object.values(parts).map(p => ({ name: p.name, shape: p.shape, c: p.c }))} />
    <Canvas label={`Twelve scripts down, twelve writers across. Past ${counts[0]} drawings, choosing ${counts[1]}, exam ${counts[2]}, unused ${unused}.`} height={206} fit max={300}>
      {E => { const size = Math.min(14.6, (E - 8) / 12), x0 = (E - 12 * size) / 2; return <g>
        <T x={E / 2} y={11}>12 scripts ↓  12 writers →</T>
        {Array.from({ length: 144 }, (_, k) => { const i = Math.floor(k / 12), j = k % 12, p = cell(i, j), x = x0 + j * size, y = 17 + i * size; return <g key={k}><R x={x + 0.5} y={y + 0.5} w={size - 1} h={size - 1} c="none" r={0} fill={p ? parts[p].c : ink.fill} o={p ? 0.2 : 1} />
          {p ? <Mark x={x + size / 2} y={y + size / 2} size={2.7} shape={parts[p].shape} c={parts[p].c} /> : <L plain c={ink.axis} sw={1.2} p={[[x + 3, y + size - 3], [x + size - 3, y + 3]]} />}</g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="New tomorrow" options={[['both', 'both'], ['script', 'script'], ['writer', 'writer']]} value={fresh} onChange={setFresh} />
      {script && <FlowSlider name="Scripts for the exam" value={s[1]} min={1} max={9} step={1} onChange={v => setS([2, v])} />}
      {writer && <FlowSlider name="Writers for the exam" value={w[1]} min={1} max={9} step={1} onChange={v => setW([2, v])} />}
    </FlowControls>
    <FlowReadout>Of {total.toLocaleString('en-US')} drawings, {counts[0].toLocaleString('en-US')} to learn from, {counts[1]} to choose on, {counts[2].toLocaleString('en-US')} for the exam. <strong>{percent(unused / total)}</strong> are used nowhere.</FlowReadout>
  </FlowLab>;
}

export function OverlapLab() {
  const [arm, setArm] = useState('same signs'), [size, setSize] = useState('64'), [step, setStep] = useState(3), ridges = results.ridges, ridge = ridges[ridges.length - 1 - step];
  const at = a => results.ladder[size].all[a].map(w => w[ridges.length - 1 - step]), clean = at('clean'), other = at(arm), floor = results.floors['stroke directions'], gap = mean(other) - mean(clean);
  return <FlowLab id="mts-overlap-lab" label="Which overlap lifts the score?">
    <Key items={[{ name: 'clean past', shape: 'circle', c: ink.exam }, { name: 'past with the overlap', shape: 'diamond', c: ink.wrong }, { name: 'nothing learned', line: true, dash: '2 4', c: ink.pixels }]} />
    <Canvas label={`Scores in ten worlds. Clean past ${percent(mean(clean), 1)}, ${arm} ${percent(mean(other), 1)}, nothing learned ${percent(mean(floor), 1)}.`} height={196} fit max={340}>
      {E => { const b = plot({ x0: 8, x1: E - 8, y0: 0, y1: 1, xs: [0.68, 1], ys: [0, 1] }), row = 15; return <g>
        <T x={4} y={10} a="start">one line for each world</T>
        {clean.map((v, i) => { const y = 21 + i * row; return <g key={i}><L plain c="#3a3631" p={[[8, y], [E - 8, y]]} /><L plain c={ink.pixels} dash="1.5 1.5" sw={2.4} p={[[b.x(floor[i]), y - 5], [b.x(floor[i]), y + 5]]} />
          <L plain c={ink.line} sw={2} p={[[b.x(v), y], [b.x(other[i]), y]]} /><Mark x={b.x(other[i])} y={y} shape="diamond" c={ink.wrong} size={3.4} /><C x={b.x(v)} y={y} r={3} c={ink.exam} fill={ink.exam} /></g>; })}
        <L plain c={ink.axis} p={[[8, 166], [E - 8, 166]]} />{[0.7, 0.8, 0.9, 1].map(v => <T key={v} x={b.x(v)} a={v === 1 ? 'end' : 'middle'} y={180}>{percent(v)}</T>)}<T x={E / 2} y={194}>share right, 5 ways, 1 shot</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Put back" options={[['same writers', 'writers'], ['same scripts', 'scripts'], ['sibling signs', 'sibling signs'], ['same signs', 'signs'], ['very drawings', 'very drawings']]} value={arm} onChange={setArm} />
      <FlowChoice label="Overlap in" options={[['264', 'a quarter of the past'], ['64', 'all of it']]} value={size} onChange={setSize} />
      <FlowSlider name="Ridge, cautious to free" value={step} min={0} max={ridges.length - 1} step={1} onChange={setStep} format={() => num(ridge)} />
    </FlowControls>
    <FlowReadout>Clean {percent(mean(clean), 1)}, with {arm} {percent(mean(other), 1)}: <strong>{signed(100 * gap, 1)} points</strong>. Nothing learned: {percent(mean(floor), 1)}.</FlowReadout>
  </FlowLab>;
}

export function WritersLab() {
  const [count, setCount] = useState(2), [shared, setShared] = useState(false), [seed, setSeed] = useState(3);
  const deal = useMemo(() => dealWriters(seed), [seed]), past = pastWriters(deal, count, shared), W = spreadOf(past), score = shareRight(deal, inverse(W)), plain = shareRight(deal, null), average = averageRight(count);
  return <FlowLab id="mts-writers-lab" label="When does the ruler fit strangers?">
    <Key items={[{ name: 'habit of a past writer', shape: 'square', c: ink.past }, { name: 'habit of an examined writer', shape: 'circle', hollow: true, c: ink.exam }, { name: 'one usual spread, by the ruler', line: true, c: ink.support }]} />
    <Canvas label={`Habits of ${count} past writers and of the two examined writers in a plane of two numbers, with the outline of the learned spread. On these two writers the ruler is right in ${percent(score)}.`} height={176} fit max={300}>
      {E => { const unit = Math.min(E / 14, 15), at = ([a, b]) => [E / 2 + Math.max(-6.7, Math.min(6.7, a)) * unit, 88 - Math.max(-5.6, Math.min(5.6, b)) * unit], middle = [0, 1].map(j => mean(past.map(h => h[j]))); return <g>
        <L plain c="#3a3631" p={[at([-6.7, 0]), at([6.7, 0])]} /><L plain c="#3a3631" p={[at([0, -5.6]), at([0, 5.6])]} />
        <L plain close c={ink.support} sw={2.2} fill={ink.support} o={0.08} p={outline(W).map(([a, b]) => at([a + middle[0], b + middle[1]]))} />
        {past.map((h, i) => <Mark key={i} x={at(h)[0]} y={at(h)[1]} shape="square" size={3} c={ink.past} />)}
        <L plain c={ink.exam} dash="3 3" p={deal.examined.map(at)} />{deal.examined.map((h, i) => <C key={i} x={at(h)[0]} y={at(h)[1]} r={5.6} c={ink.exam} fill="none" sw={2.2} />)}
        <T x={E - 4} y={at([0, 0])[1] - 4} a="end">first number</T><T x={at([0, 0])[0] + 5} y={12} a="start">second number</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Past writers" value={count} min={2} max={20} step={1} onChange={setCount} />
      <FlowChoice label="Examined pair" options={[[true, 'seen'], [false, 'never seen']]} value={shared} onChange={setShared} />
      <div className="flow-choice" role="group" aria-label="Deal"><button type="button" onClick={() => setSeed(seed + 1)}>Other people</button></div>
    </FlowControls>
    <FlowReadout>These two writers: ruler <strong>{percent(score)}</strong>, nothing learned {percent(plain)}. Mean of 60 deals: seen {percent(average[1])}, never seen {percent(average[2])}, nothing learned {percent(average[0])}.</FlowReadout>
  </FlowLab>;
}

const c = results.choose, ways = [['past drawings', 'past drawings'], ['past signs, new hands', 'new hands'], ['new signs', 'new signs']];
export function ChooseLab() {
  const [way, setWay] = useState('past drawings'), [world, setWorld] = useState(0);
  const field = c.fields[world], shown = field[way], best = c.pick[way][world], lo = Math.min(...shown), hi = Math.max(...shown), columns = c.numbers.length;
  const name = r => (r < 0.01 ? { 0.0001: '1/10000', 0.001: '1/1000' }[r] : num(r));
  return <FlowLab id="mts-choose-lab" label="Which yardstick leads to a good ruler?">
    <Canvas label={`Thirty-six settings. Score on ${way}. The setting chosen by ${way} is marked: ridge ${c.ridges[Math.floor(best / columns)]}, ${c.numbers[best % columns]} numbers.`} height={178} fit max={320}>
      {E => { const x0 = 58, w = (E - x0 - 4) / columns, h = 21; return <g><T x={4} y={14} a="start">ridge</T><T x={E - 4} y={14} a="end" c={ink.support}>framed: chosen</T>
        {c.ridges.map((r, i) => <T key={r} x={x0 - 5} y={24 + i * h + 14} a="end">{name(r)}</T>)}
        {shown.map((v, k) => { const i = Math.floor(k / columns), j = k % columns, t = (v - lo) / Math.max(1, hi - lo); return <g key={k}><R x={x0 + j * w + 0.7} y={24 + i * h + 0.7} w={w - 1.4} h={h - 1.4} r={0} c="none" fill={ink.wrong} o={0.06 + 0.5 * t} /><T x={x0 + (j + 0.5) * w} y={24 + i * h + 14} c={ink.text}>{Math.round(v / 10)}</T>{k === best && <R x={x0 + j * w} y={24 + i * h} w={w} h={h} c={ink.support} sw={3} r={0} />}</g>; })}
        {c.numbers.map((n, j) => <T key={n} x={x0 + (j + 0.5) * w} y={24 + 6 * h + 12}>{n}</T>)}<T x={x0 + 3 * w} y={24 + 6 * h + 25}>numbers kept</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Choose by the score on" options={ways} value={way} onChange={setWay} />
      <FlowSlider name="World" value={world + 1} min={1} max={c.fields.length} step={1} onChange={v => setWorld(v - 1)} />
    </FlowControls>
    <FlowReadout>Promised {percent(c.promised[way][world], 1)}, true <strong>{percent(c.true[way][world], 1)}</strong>. Nothing learned: {percent(c.nothing[world], 1)}.</FlowReadout>
  </FlowLab>;
}

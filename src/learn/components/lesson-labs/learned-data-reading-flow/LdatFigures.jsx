import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './LdatShared.jsx';
import data from '../../../data/learned-data-results.js';
import { readings } from '../../../data/learned-data-model.js';

/* Drawings of the lesson Meta-Learned Data Augmentation & Curriculum. Every one fits the narrowest column (236 units). */

export const scale = (from, to, a, b) => v => a + (v - from) / (to - from) * (b - a);
export const NEW = '#ee9cc7';
const Note = ({ children }) => <p className="ldat-caption-note">{children}</p>;

/** Eight bars that stand on y; `under` is drawn as an outline behind them. */
export function Bars({ x, y, w, h, v, top, c = ink.slip, under }) {
  const step = w / 8, at = q => Math.max(0, q / top * h);
  return <g>{v.map((q, j) => <R key={j} x={x + j * step + 0.8} y={y - at(q)} w={step - 1.6} h={at(q)} c="none" sw={0} fill={c} r={0.5} />)}
    {under && under.map((q, j) => <L key={j} plain c={ink.text} sw={1.3} p={[[x + j * step + 0.8, y - at(q)], [x + (j + 1) * step - 0.8, y - at(q)]]} />)}
    <L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} /></g>;
}

const FEET = [1.4, 3.1], HEN = readings(2.2, FEET, 0.6);
export function PerchFigure() {
  return <Figure id="perch"><Canvas label={`A hen stands on a perch between two posts, a little left of the middle. Eight feelers sit under the perch. Bars below show their readings: ${HEN.map(v => fixed(v, 1)).join(', ')}.`} height={170} max={300}>
    {E => { const a = 30, w = E - 60, at = j => a + (j + 0.5) * w / 8, foot = FEET.map(at), mid = (foot[0] + foot[1]) / 2; return <g>
      <R x={a - 14} y={66} w={7} h={104} c={ink.line} fill={ink.fill} /><R x={a + w + 7} y={66} w={7} h={104} c={ink.line} fill={ink.fill} />
      <R x={a - 14} y={72} w={w + 28} h={6} c={ink.line} fill={ink.line} o={0.5} />
      {foot.map(x => <L key={x} plain c={ink.slip} sw={2.4} p={[[x, 52], [x, 72]]} />)}
      <L plain close c={ink.slip} fill={ink.fill} sw={2.2} p={Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12; return [mid + 30 * Math.cos(t), 38 + 16 * Math.sin(t)]; })} />
      <L plain c={ink.slip} sw={2.2} p={[[mid - 27, 31], [mid - 42, 18], [mid - 34, 40]]} /><C x={mid + 31} y={21} r={8} c={ink.slip} sw={2.2} /><L plain close c={ink.slip} fill={ink.slip} p={[[mid + 38, 19], [mid + 46, 22], [mid + 38, 25]]} /><C x={mid + 33} y={19} r={1} c={ink.text} fill={ink.text} />
      {Array.from({ length: 8 }, (_, j) => <R key={j} x={at(j) - 7} y={81} w={14} h={7} c={ink.muted} fill={ink.fill} />)}
      <Bars x={a} y={150} w={w} h={48} v={HEN} top={1.35} /><T x={a + w / 2} y={164}>eight readings</T>
      <T x={E - 4} y={14} a="end">2.2 kg?</T><T x={E - 4} y={62} a="end">perch</T></g>; }}
  </Canvas><Note>The two feet press on the feelers beside them. Feelers near the posts give less than those in the middle.</Note></Figure>;
}

const wrongs = new Set([2, 5, 7, 11, 12, 16, 19, 22, 23, 26, 30, 31, 34, 38, 41, 42, 45, 48, 50, 51, 54, 56, 57, 59]);
export function HeapsFigure() {
  return <Figure id="heaps"><Canvas label="Sixty slips feed the rule. Twelve checked hens, the judge, may change how much each slip counts. New hens only give the final score; no arrow leads back from them." height={177} max={300}>
    {E => { const w = 118, right = E - 74; return <g>
      <T x={2} y={11} a="start">60 slips</T><R x={2} y={17} w={w} h={56} c={ink.slip} />
      {Array.from({ length: 60 }, (_, i) => <Mark key={i} x={11 + (i % 12) * 9.1} y={25 + Math.floor(i / 12) * 10} size={2.6} c={wrongs.has(i) ? ink.wrong : ink.slip} shape={wrongs.has(i) ? 'cross' : 'circle'} />)}
      <L c={ink.line} p={[[w + 3, 45], [right - 2, 45]]} /><R x={right} y={28} w={72} h={34} c={ink.dial} sw={2} /><T x={right + 36} y={43} c={ink.text}>rule,</T><T x={right + 36} y={55} c={ink.text}>9 numbers</T>
      <L c={ink.judge} p={[[34, 128], [34, 75]]} /><T x={41} y={96} a="start" c={ink.judge}>how much</T><T x={41} y={108} a="start" c={ink.judge}>each counts</T>
      <R x={2} y={129} w={w} h={16} c={ink.judge} />{Array.from({ length: 12 }, (_, i) => <Mark key={i} x={11 + i * 9.1} y={137} size={2.6} c={ink.judge} shape="diamond" />)}
      <T x={2} y={158} a="start" c={ink.judge}>12 checked hens:</T><T x={2} y={170} a="start" c={ink.judge}>the judge</T>
      <L c={ink.truth} p={[[right + 36, 64], [right + 36, 127]]} /><R x={right} y={129} w={72} h={16} c={ink.truth} /><T x={right + 36} y={141} c={ink.text}>new hens</T><T x={right + 72} y={158} a="end">only for</T><T x={right + 72} y={170} a="end">the score</T></g>; }}
  </Canvas><Key items={[{ name: 'right slip', c: ink.slip }, { name: 'wrong slip (nobody knows which)', c: ink.wrong, shape: 'cross' }]} /></Figure>;
}

export function StepFigure() {
  return <Figure id="step"><Canvas label="A line for phi from 0.5 to 3.5. Phi starts at 1. The judge wants 2. Slip 1 pulls up a little, slip 2 pulls down, slip 3 pulls up. With learned weights phi moves to 1.5, with equal weights to 1.1." height={128} max={300}>
    {E => { const x = scale(0.4, 3.2, 8, E - 10), y = 60, row = (i, to, c, name) => <g key={i}><L c={c} sw={2.2} p={[[x(1), 14 + i * 13], [x(to), 14 + i * 13]]} /><T x={x(Math.max(to, 1)) + 5} y={17.5 + i * 13} a="start" c={c}>{name}</T></g>; return <g>
      <L plain c={ink.muted} dash="2 3" p={[[x(1), 6], [x(1), y + 48]]} />
      {row(0, 1.3, ink.slip, 'slip 1')}{row(1, 0.4, ink.wrong, 'slip 2')}{row(2, 1.6, ink.slip, 'slip 3')}
      <L plain c={ink.axis} p={[[8, y], [E - 8, y]]} />{[1, 2, 3].map(v => <g key={v}><L plain c={ink.axis} p={[[x(v), y - 3], [x(v), y + 3]]} /></g>)}
      <Mark x={x(2)} y={y} c={ink.judge} shape="diamond" size={4.5} /><T x={x(2)} y={y + 16.5} c={ink.judge}>2: the judge</T><T x={x(3)} y={y + 16.5}>3</T><T x={x(1) - 5} y={y + 16.5} a="end">φ = 1</T>
      <L c={ink.truth} sw={2.4} p={[[x(1), y + 30], [x(1.5), y + 30]]} /><T x={x(1.5) + 5} y={y + 33.5} a="start" c={ink.text}>learned weights: 1.5</T>
      <L c={ink.muted} sw={2.4} p={[[x(1), y + 45], [x(1.1), y + 45]]} head={3.5} /><T x={x(1.1) + 5} y={y + 48.5} a="start">equal weights: 1.1</T></g>; }}
  </Canvas><Note>Above the line: where each slip alone would move φ in one step. Slip 2 pulls away from the judge and gets weight 0.</Note></Figure>;
}

const J = data.weights['new judge'], root = v => Math.sqrt(v);
export function JudgeFigure() {
  const lines = [['same 12', 'true', 'same 12 hens at every step', ink.truth], ['same 12', 'says', 'what these 12 hens say', ink.judge, '6 4'], ['12 new each step', 'true', '12 new hens at every step', NEW, '3 5'], ['same 400', 'true', 'same 400 hens', ink.muted]];
  const end = (k, s) => Math.round(J[k].find(r => r.step === s).true);
  return <Figure id="judge"><Canvas label={`Typical miss against learning steps. With the same twelve hens it falls from ${end('same 12', 0)} to ${end('same 12', 10)} grams after 10 steps and rises to ${end('same 12', 150)} after 150, while the twelve hens themselves report 0. With twelve new hens at every step it falls to ${end('12 new each step', 150)}, with the same 400 to ${end('same 400', 150)}.`} height={182} max={330}>
    {E => { const x = v => scale(0, root(150), 32, E - 8)(root(v)), y = scale(0, 320, 150, 10); return <g>
      {[0, 100, 200, 300].map(v => <g key={v}><L plain c={ink.axis} sw={0.7} p={[[32, y(v)], [E - 8, y(v)]]} /><T x={28} y={y(v) + 3.5} a="end">{v}</T></g>)}
      {[0, 10, 40, 150].map(v => <T key={v} x={v === 150 ? E - 14 : x(v)} y={163}>{v}</T>)}<T x={(E + 24) / 2} y={178}>learning steps</T>
      {lines.map(([k, f, name, c, dash]) => <L key={name} plain c={c} sw={f === 'true' ? 2.6 : 2.2} dash={dash} p={J[k].map(r => [x(r.step), y(r[f])])} />)}</g>; }}
  </Canvas><Key items={lines.map(([, , name, c, dash]) => ({ name, c, dash, line: true }))} />
  <Note>Typical miss in grams, mean of 500 flocks. Learning steps on a square-root scale. The rule is fitted on the slips alone. The blue broken line is what the judge says. All others show the true miss on new hens.</Note></Figure>;
}

const shifted = (v, d) => v.map((_, j) => v[j - d] ?? 0.02), KINDS = [
  ['turn round', [...HEN].reverse()], ['step aside', shifted(HEN, 1)], ['smear', HEN.map((v, j) => 0.5 * v + 0.25 * ((HEN[j - 1] ?? 0) + (HEN[j + 1] ?? 0)))], ['one silent', HEN.map((v, j) => (j === 1 ? 0 : v))],
  ['halves swapped', [...HEN.slice(4), ...HEN.slice(0, 4)]], ['shake', HEN.map((v, j) => Math.max(0, v + [0.12, -0.16, 0.1, 0.2, -0.1, 0.17, 0.05, 0.14][j]))], ['louder/quieter', HEN.map(v => 0.7 * v), true], ['louder', HEN.map(v => 1.3 * v), true]];
export function ChangesFigure() {
  return <Figure id="changes"><Canvas label="Eight changes of one reading. Turn round, step aside, smear, one silent, halves swapped and shake could belong to a hen of the same weight. Louder or quieter, and louder, could not." height={232} max={300}>
    {E => { const w = (E - 28) / 2; return <g>{KINDS.map(([name, v, lies], i) => { const x = 4 + (i % 2) * (w + 20), y = 48 + Math.floor(i / 2) * 58; return <g key={name}>
      <T x={x} y={y - 38} a="start" c={lies ? ink.wrong : ink.text}>{name}</T><Bars x={x} y={y} w={w} h={27} v={v} top={1.45} c={lies ? ink.wrong : ink.slip} under={HEN} /></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'the reading before the change', c: ink.text, line: true }, { name: 'copy, weight kept', c: ink.slip, shape: 'square' }, { name: 'copy that lies about the weight', c: ink.wrong, shape: 'square' }]} /></Figure>;
}

export function DialsFigure() {
  const knob = (x, y, turn, c, r = 4.2) => <g key={`${x}-${y}`}><C x={x} y={y} r={r} c={c} /><L plain c={c} sw={1.8} p={[[x, y], [x + r * Math.cos(turn), y - r * Math.sin(turn)]]} /></g>;
  return <Figure id="dials"><Canvas label="Left, an AutoAugment policy: five recipes of two changes each, and every change has three dials: which, how often, how strong. Thirty dials in all. Right, RandAugment: two dials, how many and how strong." height={160} max={300}>
    {E => { const right = E * 0.66; return <g>
      <T x={2} y={11} a="start" c={ink.text}>AutoAugment</T><T x={2} y={26} a="start">which, often, strong</T>
      {Array.from({ length: 10 }, (_, i) => { const y = 38 + i * 9.6 + Math.floor(i / 2) * 3; return <g key={i}>{i % 2 === 0 && <L plain c={ink.line} p={[[6, y - 3], [6, y + 13]]} />}{[0, 1, 2].map(k => knob(24 + k * 34, y, 0.4 + (i * 7 + k * 11) % 6 * 0.5, ink.slip))}</g>; })}
      <T x={2} y={157} a="start">30 dials</T>
      <T x={right} y={11} a="start" c={ink.text}>RandAug.</T>{knob(right + 14, 62, 2.2, ink.dial, 11)}<T x={right + 32} y={59} a="start">how</T><T x={right + 32} y={71} a="start">many</T>{knob(right + 14, 106, 0.9, ink.dial, 11)}<T x={right + 32} y={103} a="start">how</T><T x={right + 32} y={115} a="start">strong</T><T x={right} y={157} a="start">2 dials</T></g>; }}
  </Canvas></Figure>;
}

export function TriesFigure() {
  const c = n => data.copies.curves[`six kinds, judge of ${n}`];
  return <Figure id="tries"><Canvas label={`Best policy so far against the number of tries, for judges of 12, 48 and 200 hens. ${[12, 48, 200].map(n => { const e = c(n)[4]; return `After 1,000 tries the judge of ${n} says ${fixed(e.says, 0)}, the truth is ${fixed(e.true, 0)}`; }).join('. ')}.`} height={150} max={330}>
    {E => { const w = (E - 34) / 3, y = scale(145, 222, 112, 18); return <g>
      {[150, 180, 210].map(v => <g key={v}><T x={26} y={y(v) + 3.5} a="end">{v}</T><L plain c={ink.axis} sw={0.6} p={[[29, y(v)], [E - 2, y(v)]]} /></g>)}
      {[12, 48, 200].map((n, i) => { const x0 = 32 + i * w, x = v => scale(0, 3, x0 + 4, x0 + w - 8)(Math.log10(v)); return <g key={n}>
        <T x={x0 + w / 2 - 2} y={11} c={ink.judge}>{n} hens</T><L plain c={ink.judge} sw={2.2} dash="5 4" p={c(n).map(r => [x(r.tries), y(r.says)])} /><L plain c={ink.truth} sw={2.6} p={c(n).map(r => [x(r.tries), y(r.true)])} />
        <T x={x(1) + 4} y={126}>1</T><T x={x(1000) - 13} y={126}>1000</T></g>; })}<T x={E / 2 + 12} y={144}>tries</T></g>; }}
  </Canvas><Key items={[{ name: 'what the judge says about its favourite', c: ink.judge, dash: '5 4', line: true }, { name: 'its true miss', c: ink.truth, line: true }]} />
  <Note>Typical miss in grams over 1,000 flocks, twelve dials. The true line is the mean of each flock’s typical miss. The judge’s line is the root of its mean squared miss over all flocks.</Note></Figure>;
}

export function OrderFigure() {
  const rows = [['random', () => 1], ['calm first', t => Math.min(1, 0.2 + 1.6 * t)], ['end calm', t => Math.max(0.2, 1 - 0.8 * t)]], ts = Array.from({ length: 21 }, (_, i) => i / 20);
  return <Figure id="order"><Canvas label="Which slips may be drawn as time goes on. Random: always all. Calm first: at the start only the calmest fifth, from the middle on all. End with the calm: at the start all, at the end only the calmest fifth." height={122} max={320}>
    {E => { const left = 54, w = (E - left) / 3; return <g><T x={2} y={26} a="start">restless</T><T x={2} y={96} a="start">calm</T>
      {rows.map(([name, f], i) => { const x = scale(0, 1, left + i * w, left + i * w + w - 8), y = scale(0, 1, 98, 18); return <g key={name}><R x={x(0)} y={18} w={w - 8} h={80} c={ink.axis} r={0} sw={1} />
        <L plain close c={ink.slip} fill={ink.slip} o={1} sw={1.6} p={[[x(0), y(0)], ...ts.map(t => [x(t), y(f(t))]), [x(1), y(0)]]} /><T x={(x(0) + x(1)) / 2} y={11} c={ink.text}>{name}</T></g>; })}
      <L c={ink.line} p={[[E / 2 - 10, 110], [E / 2 + 50, 110]]} /><T x={E / 2 - 16} y={113.5} a="end">time</T></g>; }}
  </Canvas></Figure>;
}

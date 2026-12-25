import { Bar, C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MctShared.jsx';
import { targetMoments } from '../../../data/mc-td-model.js';
import { arrivals, curves, tuning } from '../../../data/mc-td-results.js';

/* Drawings of the Monte Carlo and TD lesson. Every one fits the narrowest column (236 units). */

const Box = ({ x, y, w = 46, h = 22, c = ink.line, text, dash }) => <g><R x={x - w / 2} y={y - h / 2} w={w} h={h} c={c} fill={ink.fill} dash={dash} /><T x={x} y={y + 3.6} c={ink.text}>{text}</T></g>;

export function DeskFigure() {
  return <Figure id="desk"><Canvas label="The repair desk. Post takes 1 hour and leads to Test. Counter takes 0 hours and leads to Test. Test takes 1 hour: with chance one half the radio passes and leaves, with chance one half it goes to Fix. Fix takes 2 hours and leads back to Test." height={196} max={300}>
    {E => { const m = E * 0.4, r = E - 34; return <g>
      <Box x={36} y={16} w={62} text="Post" /><Box x={m + 62} y={16} w={62} text="Counter" />
      <L p={[[36, 28], [m - 14, 72]]} c={ink.real} /><L p={[[m + 62, 28], [m + 14, 72]]} c={ink.real} />
      <T x={30} y={56} a="middle" c={ink.real}>1 h</T><T x={m + 66} y={56} a="middle" c={ink.real}>0 h</T>
      <Box x={m} y={86} w={62} h={26} text="Test" />
      <L p={[[m + 32, 86], [r - 30, 86]]} c={ink.real} /><Box x={r} y={86} w={58} text="gone" c={ink.muted} />
      <T x={(m + 32 + r - 30) / 2 - 1} y={78} c={ink.real}>1 h</T><T x={(m + 32 + r - 30) / 2 - 1} y={101}>0.5</T>
      <Box x={m} y={168} w={62} h={26} text="Fix" />
      <L p={[[m - 16, 100], [m - 16, 154]]} c={ink.real} /><L p={[[m + 16, 154], [m + 16, 100]]} c={ink.real} />
      <T x={m - 24} y={124} a="end" c={ink.real}>1 h</T><T x={m - 24} y={138} a="end">0.5</T><T x={m + 24} y={131} a="start" c={ink.real}>2 h</T>
    </g>; }}
  </Canvas></Figure>;
}

const names = ['Post', 'Test', 'Fix', 'Test', 'gone'], rewards = [1, 1, 2, 1];
const TimeLine = ({ xs, y }) => <g>
  {names.map((n, i) => <T key={i} x={xs[i]} y={y} c={i === 4 ? ink.muted : ink.text} b={i < 4}>{n}</T>)}
  {rewards.map((r, i) => <g key={i}><L p={[[xs[i] + 17, y - 4], [xs[i + 1] - 17, y - 4]]} c={ink.real} head={4.5} /><T x={(xs[i] + xs[i + 1]) / 2} y={y + 15} c={ink.real}>{r} h</T></g>)}
</g>;
const line = E => [0, 1, 2, 3, 4].map(i => 16 + i * (E - 32) / 4);

export function SheetFigure() {
  const sums = ['1 + 1 + 2 + 1 = 5', '1 + 2 + 1 = 4', '2 + 1 = 3', '1'];
  return <Figure id="sheet"><Canvas label="One job sheet: Post, Test, Fix, Test, gone, with 1, 1, 2 and 1 hours. The return of each step reaches to the end of the sheet: 5, 4, 3 and 1." height={132} max={330}>
    {E => { const xs = line(E); return <g><TimeLine xs={xs} y={12} />
      {sums.map((s, i) => { const y = 54 + i * 24; return <g key={s}><L plain c={ink.real} sw={2} p={[[xs[i], y - 5], [xs[i], y], [xs[4], y], [xs[4], y - 5]]} /><T x={xs[4] - 5} y={y - 5} a="end" c={ink.real}>{s}</T></g>; })}
    </g>; }}
  </Canvas></Figure>;
}

export function GuessFigure() {
  const sums = ['1 + V(Test)', '1 + V(Fix)', '2 + V(Test)', '1 + 0'];
  return <Figure id="guess"><Canvas label="The same job sheet. The target of each step holds one real reward and then the current guess for the next state: 1 plus V of Test, 1 plus V of Fix, 2 plus V of Test, and 1 plus 0 at the end." height={136} max={330}>
    {E => { const xs = line(E); return <g><TimeLine xs={xs} y={12} />
      {sums.map((s, i) => { const y = 56 + i * 24, end = i === 3, right = i < 2; return <g key={i}><L plain c={ink.real} sw={2} p={[[xs[i], y - 5], [xs[i], y], [xs[i + 1] - (end ? 0 : 6), y]]} />
        {end ? <L plain c={ink.real} sw={2} p={[[xs[4], y - 5], [xs[4], y]]} /> : <L plain close c={ink.guess} sw={1.8} dash="3 2" p={[[xs[i + 1] - 6, y - 6], [xs[i + 1] + 6, y - 6], [xs[i + 1] + 6, y + 6], [xs[i + 1] - 6, y + 6]]} />}
        <T x={right ? xs[i + 1] + 12 : xs[i] - 6} y={y + 3} a={right ? 'start' : 'end'} c={end ? ink.real : ink.guess}>{s}</T></g>; })}
    </g>; }}
  </Canvas><Key items={[{ name: 'a reward that was seen', line: true, c: ink.real }, { name: 'a guess taken from V', shape: 'square', c: ink.guess, hollow: true }]} /></Figure>;
}

/** Small trees: how many successors, and how far. */
function Tree({ x, y, w, wide, deep }) {
  const rows = deep ? 4 : 1, gap = 21, at = (r, k) => [x + w / 2 + (k - (wide ? r / 2 : 0)) * (wide && deep ? 13 : 26), y + 26 + r * gap];
  const nodes = [];
  for (let r = 0; r <= rows; r++) for (let k = 0; k <= (wide ? r : 0); k++) nodes.push([r, k]);
  return <g>{nodes.filter(([r]) => r < rows).flatMap(([r, k]) => (wide ? [k, k + 1] : [k]).map(j => <L key={`${r}${k}${j}`} plain sw={2} c={ink.real} p={[at(r, k), at(r + 1, j)]} />))}
    {nodes.map(([r, k]) => { const [a, b] = at(r, k), leaf = r === rows; return leaf && !deep ? <R key={`${r}${k}`} x={a - 5} y={b - 5} w={10} h={10} r={0} c={ink.guess} fill={ink.fill} dash="3 2" sw={1.8} /> : leaf ? <R key={`${r}${k}`} x={a - 4} y={b - 4} w={8} h={8} r={0} c={ink.muted} fill={ink.muted} /> : <C key={`${r}${k}`} x={a} y={b} r={4} c={ink.real} />; })}</g>;
}
export function DepthWidthFigure() {
  return <Figure id="depth-width"><Canvas label="Four kinds of update, by depth and width. One step deep: dynamic programming looks at every successor and then uses V; TD(0) looks at one sampled successor and then uses V. Down to the end: full search follows every path, Monte Carlo follows one sampled path." height={228} max={300}>
    {E => { const w = E / 2; return <g>
      <T x={w / 2} y={11} c={ink.text} b>one sample</T><T x={w * 1.5} y={11} c={ink.text} b>all successors</T>
      <L plain c={ink.axis} p={[[w, 0], [w, 226]]} /><L plain c={ink.axis} p={[[2, 92], [E - 2, 92]]} />
      <Tree x={0} y={4} w={w} /><Tree x={w} y={4} w={w} wide />
      <T x={w / 2} y={76} c={ink.neutral}>TD(0)</T><T x={w * 1.5} y={76} c={ink.neutral}>dynamic prog.</T>
      <Tree x={0} y={82} w={w} deep /><Tree x={w} y={82} w={w} deep wide />
      <T x={w / 2} y={218} c={ink.neutral}>Monte Carlo</T><T x={w * 1.5} y={218} c={ink.neutral}>full search</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'dashed square: stop after one step and use V', shape: 'square', c: ink.guess, hollow: true }, { name: 'filled square: go on until the episode ends', shape: 'square', c: ink.muted }]} /></Figure>;
}

export const looks = [1, 2, 3, 4, 5, 6, 7, 8, Infinity];
/** Stacked bars: squared bias and variance of the target for every n. */
export function LookBars({ E, start, share, picked, top = 0, unit = 6.2 }) {
  const V = [5, 4, 4, 6].map(v => v * share), w = (E - 8) / looks.length, base = top + 18 * unit + 14;
  return <g><T x={2} y={11} a="start">squared error of a target</T>{looks.map((n, i) => { const { bias, variance } = targetMoments(start, n, V), b = bias * bias * unit, v = variance * unit, x = 4 + i * w, on = n === picked, sum = bias * bias + variance; return <g key={n}>
    <Bar x={x + 3} y={base - b} w={w - 6} h={b} c={ink.guess} striped /><Bar x={x + 3} y={base - b - v} w={w - 6} h={v} c={ink.real} />
    <T x={x + w / 2} y={base - b - v - 4} c={on ? ink.text : ink.neutral} b={on}>{sum < 9.95 ? fixed(sum, 1) : fixed(sum, 0)}</T>
    {on && <R x={x + 0.5} y={base + 3} w={w - 1} h={15} c={ink.text} />}
    <T x={x + w / 2} y={base + 14} c={on ? ink.text : ink.neutral} b={on}>{n === Infinity ? 'end' : n}</T></g>; })}
    <L plain c={ink.axis} p={[[2, base], [E - 2, base]]} /></g>;
}
export const lookKey = [{ name: 'squared bias: the guess is off', shape: 'square', c: ink.guess, hollow: true }, { name: 'variance: jobs differ', shape: 'square', c: ink.real }];
export function LookFigure() {
  return <Figure id="look"><Canvas label="Squared error of the n-step target from Test when V is 0 everywhere. n = 1: 9, all bias. n = 2: 5. n = 3: 4.5, the least. n = 4: 5.5. Then it grows to 18 at the end, all variance." height={178} max={330}>
    {E => <g><LookBars E={E} start={2} share={0} picked={3} /><T x={E / 2} y={174}>steps looked ahead, n</T></g>}
  </Canvas><Key items={lookKey} /></Figure>;
}

export function PileFigure() {
  const jobs = [0, 1, 0, 2, 0, 0, 3, 0];
  return <Figure id="pile"><Canvas label="Eight job sheets. One came by post and had no failed test. Seven came over the counter, with 1, 0, 2, 0, 0, 3 and 0 failed tests. Monte Carlo takes the one Post sheet: 2 hours. TD takes 1 hour for unpacking and adds the value of Test counted from all eight sheets, 3.25: together 4.25." height={204} max={310}>
    {E => { const w = (E - 4) / 8, y = 30; return <g>
      <T x={2} y={12} a="start" c={ink.text} b>Post</T><T x={2 + w + 6} y={12} a="start" c={ink.text} b>Counter</T>
      {jobs.map((k, i) => <g key={i}><R x={2 + i * w + 2} y={y - 10} w={w - 4} h={54} c={i ? ink.line : ink.text} sw={i ? 1.4 : 2.4} />{[0, 1, 2].map(j => (j < k ? <Mark key={j} x={2 + (i + 0.5) * w} y={y + j * 16} shape="cross" c={ink.warn} size={3.6} /> : null))}{k === 0 && <T x={2 + (i + 0.5) * w} y={y + 21}>0</T>}</g>)}
      <L p={[[2 + w / 2, 77], [2 + w / 2, 104]]} c={ink.real} />
      <L plain c={ink.guess} dash="4 2" p={[[4, 84], [E - 4, 84]]} /><L p={[[E * 0.72, 85], [E * 0.72, 104]]} c={ink.guess} />
      <T x={2} y={120} a="start" c={ink.real} b>Monte Carlo</T><T x={2} y={135} a="start">this sheet only</T><T x={2} y={150} a="start">Post = 1 + 1</T><T x={2} y={168} a="start" c={ink.real} b>= 2</T>
      <T x={E * 0.44} y={120} a="start" c={ink.guess} b>TD(0)</T><T x={E * 0.44} y={135} a="start">1 + value of Test,</T><T x={E * 0.44} y={150} a="start">from all sheets</T><T x={E * 0.44} y={168} a="start" c={ink.guess} b>= 1 + 3.25 = 4.25</T>
      <T x={2} y={194} a="start" c={ink.muted}>true value of Post: 5</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'one failed test', shape: 'cross', c: ink.warn }]} /></Figure>;
}

export function ArrivalFigure() {
  const at = [5, 20, 80, 1000], top = 4.2;
  return <Figure id="arrival"><Canvas label={arrivals.map(s => `${s.name}. Typical error at Post with 5, 20, 80 and 1,000 sheets: Monte Carlo ${s.mc.join(', ')}; TD ${s.td.join(', ')}.`).join(' ')} height={314} max={320}>
    {E => <g><T x={2} y={11} a="start">typical error at Post, in hours</T>{arrivals.map((s, g) => { const y0 = 34 + g * 142, x = i => 30 + i * (E - 56) / 3, y = v => y0 + 104 - v / top * 96; return <g key={s.name}>
      <T x={2} y={y0 - 5} a="start" c={ink.text} b>{s.name}</T>
      {[0, 2, 4].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[18, y(v)], [E - 4, y(v)]]} /><T x={12} y={y(v) + 3.6} a="end">{v}</T></g>)}
      <L plain sw={2.2} c={ink.real} p={s.mc.map((v, i) => [x(i), y(v)])} /><L plain sw={2.2} c={ink.guess} dash="5 3" p={s.td.map((v, i) => [x(i), y(v)])} />
      {s.mc.map((v, i) => <Mark key={i} x={x(i)} y={y(v)} c={ink.real} size={3.6} />)}{s.td.map((v, i) => <Mark key={i} x={x(i)} y={y(v)} shape="square" hollow c={ink.guess} size={3.4} />)}
      {at.map((n, i) => <T key={n} x={x(i)} y={y0 + 118}>{n === 1000 ? '1,000' : n}</T>)}</g>; })}
      <T x={E / 2} y={310}>sheets in the pile</T></g>}
  </Canvas><Key items={[{ name: 'Monte Carlo', shape: 'circle', c: ink.real }, { name: 'TD(0)', shape: 'square', c: ink.guess, hollow: true }]} /></Figure>;
}

export function MixFigure() {
  const rows = [['1 step', 0.2, '1 + V(Test)'], ['2 steps', 0.16, '2 + V(Fix)'], ['3 steps', 0.128, '4 + V(Test)'], ['to the end', 0.512, '5']];
  return <Figure id="mix"><Canvas label="The lambda-return of the first step for lambda 0.8. Weight 0.2 on the one-step target 1 + V(Test), 0.16 on the two-step target 2 + V(Fix), 0.128 on the three-step target 4 + V(Test), and the rest, 0.512, on the full return 5." height={148} max={330}>
    {E => { const x0 = 72, k = (E - x0 - 42) / 0.55; return <g>{rows.map(([n, w, t], i) => { const y = 4 + i * 32, last = i === 3; return <g key={n}><T x={2} y={y + 10} a="start" c={ink.text}>{n}</T><T x={x0} y={y + 10} a="start" c={last ? ink.real : ink.guess}>{t}</T><Bar x={x0} y={y + 14} w={w * k} h={10} c={last ? ink.real : ink.guess} striped={!last} /><T x={x0 + w * k + 5} y={y + 23} a="start">{w}</T></g>; })}<T x={2} y={144} a="start">bar length: weight in the mixture</T></g>; }}
  </Canvas></Figure>;
}

export function ViewsFigure() {
  const marks = [0.512, 0.64, 0.8, 1];
  return <Figure id="views"><Canvas label="Two views of one sheet. Forward view: from the first step, look ahead to every later step and mix the targets. Backward view: at the last step there is one TD error; the steps before it hold marks that fade with age, 1, 0.8, 0.64 and 0.512, and each takes a share of the error." height={222} max={330}>
    {E => { const xs = line(E).map((x, i) => (i === 4 ? x : x)); return <g>
      <T x={2} y={11} a="start" c={ink.text} b>Forward: one step looks ahead</T>
      {[1, 2, 3, 4].map(i => <L key={i} c={i === 4 ? ink.real : ink.guess} dash={i === 4 ? undefined : '4 2'} p={[[xs[0], 64], [xs[0], 64 - 9 * i], [xs[i], 64 - 9 * i], [xs[i], 62]]} />)}
      {names.map((n, i) => <T key={i} x={xs[i]} y={78} c={i === 0 ? ink.text : ink.neutral} b={i === 0}>{n}</T>)}
      <T x={2} y={108} a="start" c={ink.text} b>Backward: one error is shared</T>
      {marks.map((m, i) => <g key={i}><Bar x={xs[i] - 8} y={186 - m * 34} w={16} h={m * 34} c={ink.real} /><T x={xs[i]} y={181 - m * 34} c={ink.real}>{m}</T><T x={xs[i]} y={200} c={i === 3 ? ink.text : ink.neutral} b={i === 3}>{names[i]}</T></g>)}
      <L c={ink.warn} p={[[xs[4], 128], [xs[4], 121], [xs[0], 121], [xs[0], 146]]} />{[1, 2].map(i => <L key={i} c={ink.warn} p={[[xs[i], 121], [xs[i], 170 - marks[i] * 34]]} />)}<L c={ink.warn} p={[[xs[3], 121], [xs[3], 135]]} />
      <T x={xs[4]} y={140} c={ink.warn}>TD</T><T x={xs[4]} y={152} c={ink.warn}>error</T><T x={xs[4]} y={200} c={ink.muted}>gone</T>
      <T x={2} y={218} a="start">the marks: trace, lambda = 0.8</T>
    </g>; }}
  </Canvas></Figure>;
}

const styles = { '1': [ink.guess, '5 3', 'square'], '4': [ink.text, undefined, 'diamond'], end: [ink.real, undefined, 'circle'] };
export function StepSweepFigure() {
  const top = 0.9, rows = tuning.lines;
  return <Figure id="step-sweep"><Canvas label={`Long walk, 50 tuning runs: mean error over the first 10 episodes for twelve step sizes from 0.01 to 1. ${rows.map(r => `n = ${r.n}: least error ${fixed(Math.min(...r.errors), 2)} at step ${fixed(tuning.steps[r.errors.indexOf(Math.min(...r.errors))], 2)}`).join('; ')}.`} height={206} max={330}>
    {E => { const x = i => 30 + i * (E - 42) / 11, y = v => 162 - (v - 0.2) / (top - 0.2) * 136; return <g><T x={2} y={11} a="start">mean error, first 10 episodes</T>
      {[0.2, 0.4, 0.6, 0.8].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[24, y(v)], [E - 4, y(v)]]} /><T x={20} y={y(v) + 3.6} a="end">{v}</T></g>)}
      {rows.map(r => { const [c, dash, shape] = styles[r.n], p = r.errors.map((v, i) => [x(i), y(v), v]).filter(q => q[2] <= top); return <g key={r.n}><L plain sw={2} c={c} dash={dash} p={p.map(q => q.slice(0, 2))} />{p.map((q, i) => <Mark key={i} x={q[0]} y={q[1]} shape={shape} c={c} size={2.8} hollow={shape === 'square'} />)}</g>; })}
      {[[0, '0.01'], [5.5, '0.1'], [11, '1']].map(([i, t]) => <T key={t} x={x(i)} y={177}>{t}</T>)}<T x={E / 2} y={198}>step size (log scale)</T>
    </g>; }}
  </Canvas><Key items={[{ name: 'n = 1', shape: 'square', c: ink.guess, hollow: true }, { name: 'n = 4', shape: 'diamond', c: ink.text }, { name: 'to the end, every visit', shape: 'circle', c: ink.real }]} /></Figure>;
}

export function CurveFigure() {
  const tall = w => 48 + w.arms.length * 15;
  return <Figure id="curves"><Canvas label={`${curves.map(w => `${w.name}: median error ${w.arms.map(a => `${a.name} ${fixed(a.median, 3)}`).join(', ')}. V = 0 has ${fixed(w.floor, 2)}.`).join(' ')} Each world has its own scale.`} height={curves.reduce((h, w) => h + tall(w), 0) + 14} max={330}>
    {E => { let y = 0; return <g>{curves.map(w => { const y0 = y, lo = 62, k = (E - lo - 54) / w.max, end = y0 + 19 + w.arms.length * 15; y += tall(w); return <g key={w.name}>
      <T x={2} y={y0 + 11} a="start" c={ink.text} b>{w.name}</T><T x={E - 2} y={y0 + 11} a="end">median</T>
      <L plain c={ink.muted} dash="3 3" p={[[lo + w.floor * k, y0 + 17], [lo + w.floor * k, end]]} />
      {w.arms.map((a, i) => { const yy = y0 + 25 + i * 15, c = a.name === 'n = 1' ? ink.guess : a.name === 'to end' ? ink.real : ink.neutral; return <g key={a.name}><T x={lo - 8} y={yy + 3.6} a="end" c={c}>{a.name}</T><L plain sw={4} c={c} p={[[lo + a.low * k, yy], [lo + a.high * k, yy]]} /><L plain sw={2.4} c={ink.text} p={[[lo + a.median * k, yy - 5], [lo + a.median * k, yy + 5]]} /><T x={E - 2} y={yy + 3.6} a="end" c={c}>{fixed(a.median, 2)}</T></g>; })}
      <L plain c={ink.axis} p={[[lo, y0 + 17], [lo, end], [lo + w.max * k, end]]} />
      <T x={lo} y={end + 13}>0</T><T x={lo + w.floor * k} y={end + 13}>{fixed(w.floor, 2)}</T></g>; })}
      <T x={2} y={y + 8} a="start">error; each world has its own scale</T></g>; }}
  </Canvas><Key items={[{ name: 'bar: the middle half of 200 runs', line: true, c: ink.neutral }, { name: 'white mark across it: the median run', line: true, c: ink.text }, { name: 'dashed: the starting guess V = 0', line: true, dash: '3 3', c: ink.muted }]} /></Figure>;
}

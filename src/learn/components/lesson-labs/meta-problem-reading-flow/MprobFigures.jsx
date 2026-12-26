import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './MprobShared.jsx';
import { familyError, people } from '../../../data/meta-problem-model.js';
import results from '../../../data/meta-problem-results.js';

/* Drawings of the lesson Meta-Learning Problem Formulation. Every one fits the narrowest column (236 units). */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const Support = p => <Mark shape="circle" hollow size={4} c={ink.walk} {...p} />;
export const Query = p => <Mark shape="square" size={3.6} c={ink.walk} {...p} />;
const middle = a => a.reduce((s, v) => s + v, 0) / a.length;

/** Axes with ticks; `b` is a plot(). */
export function Axes({ b, xs, ys, x0, x1, y0, y1, xName, yName }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {xs.map(v => <T key={`x${v}`} x={b.x(v)} y={y1 + 13}>{num(v)}</T>)}{ys.map(v => <T key={`y${v}`} x={x0 - 4} y={b.y(v) + 3.5} a="end">{num(v)}</T>)}
    <T x={(x0 + x1) / 2} y={y1 + 27}>{xName}</T><T x={2} y={10} a="start">{yName}</T></g>;
}

export function DinnerFigure() {
  return <Figure id="dinner"><Canvas label="A line of paces from 6 to 15 minutes per kilometre. Mara’s two walks lie at 8 and 10, their mean at 9. Everyone’s average lies at 12. A question mark stands between 9 and 12." height={84} max={330}>
    {E => { const b = plot({ x0: 14, x1: E - 14, y0: 0, y1: 1, xs: [6, 15], ys: [0, 1] }); return <g>
      <L plain c={ink.axis} p={[[8, 46], [E - 8, 46]]} />{[6, 9, 12, 15].map(v => <T key={v} x={b.x(v)} y={63}>{v}</T>)}
      <L plain c={ink.line} dash="3 3" p={[[b.x(9), 26], [b.x(12), 26]]} /><T x={b.x(10.5)} y={21} b c={ink.text}>?</T>
      <Support x={b.x(8)} y={46} /><Support x={b.x(10)} y={46} />
      <L plain sw={2.6} c={ink.adapted} p={[[b.x(9), 26], [b.x(9), 52]]} /><T x={b.x(9)} y={15} c={ink.adapted}>only Mara</T>
      <L plain sw={2.6} c={ink.shared} p={[[b.x(12), 26], [b.x(12), 52]]} /><T x={b.x(12)} y={15} c={ink.shared}>everyone</T>
      <T x={E / 2} y={79}>minutes per kilometre</T></g>; }}
  </Canvas><Key items={[{ name: 'one timed walk of Mara', shape: 'circle', hollow: true, c: ink.walk }]} /></Figure>;
}

const five = [['Ann', [16, 14], [12, 15, 14, 11, 13]], ['Ben', [13, 15], [13, 10, 14, 12, 16]], ['Cleo', [8, 10], [12, 9, 11, 13, 10]], ['Dev', [11, 7], [9, 12, 7, 10, 12]], ['Eda', [12, 14], [15, 11, 12, 10, 12]]];
export function FivePeopleFigure() {
  return <Figure id="five-people"><Canvas label="Five past people as rows. Each has two timed walks and five later walks. Below, each person has become one dot: the mean of the two walks across, the mean of the later walks upward." height={296} max={340}>
    {E => { const b = plot({ x0: 50, x1: E - 10, y0: 0, y1: 1, xs: [6, 17], ys: [0, 1] }), x0 = 34, x1 = E - 10, y0 = 146, y1 = 262, d = plot({ x0, x1, y0, y1, xs: [6, 17], ys: [6, 17] }); return <g>
      {five.map(([name, s, q], i) => { const y = 14 + i * 20; return <g key={name}><T x={4} y={y + 3.5} a="start" c={ink.text}>{name}</T><L plain c="#3a3631" p={[[b.x(6), y], [b.x(17), y]]} />
        {q.map((v, j) => <Query key={`q${j}`} x={b.x(v)} y={y + 4} size={2.8} />)}{s.map((v, j) => <Support key={j} x={b.x(v)} y={y - 3} size={3.4} />)}</g>; })}
      {[6, 9, 12, 15].map(v => <T key={v} x={b.x(v)} y={118}>{v}</T>)}
      <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />{[9, 12, 15].map(v => <g key={v}><T x={d.x(v)} y={275}>{v}</T><T x={30} y={d.y(v) + 3.5} a="end">{v}</T></g>)}
      <T x={2} y={138} a="start">mean of later walks</T><T x={(x0 + x1) / 2} y={290}>mean of the first two</T>
      {five.map(([name, s, q], i) => { const x = d.x(middle(s)), y = d.y(middle(q)); return <g key={name}><Mark x={x} y={y} c={ink.text} size={3} /><T x={x + (i === 1 || i === 2 ? -6 : 6)} y={y + (i === 1 ? -4 : i === 4 ? 11 : 3.5)} a={i === 1 || i === 2 ? 'end' : 'start'}>{name}</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'one of the first two walks', shape: 'circle', hollow: true, c: ink.walk }, { name: 'a later walk', shape: 'square', c: ink.walk }]} /></Figure>;
}

/** The scatter that the lesson returns to. */
export function Cloud({ E, rows, size = [2, 22], lines, h = 146, ticks = [5, 10, 15, 20] }) {
  const x0 = 34, x1 = E - 8, y0 = 23, y1 = y0 + h, b = plot({ x0, x1, y0, y1, xs: size, ys: size }), [lo, hi] = size;
  const inside = ([m, q]) => m > lo && m < hi && q > lo && q < hi;
  const cut = f => { const p = range(lo, hi, 100).map(m => [m, f(m)]).filter(([, y]) => y >= lo && y <= hi); return p.map(([m, y]) => [b.x(m), b.y(y)]); };
  return <g><Axes b={b} xs={ticks} ys={ticks} {...{ x0, x1, y0, y1 }} xName="mean of the first walks" yName="mean of later walks" />
    {rows.filter(inside).map((r, i) => (r[2] ? <Mark key={i} x={b.x(r[0])} y={b.y(r[1])} c="#a9a397" size={1.9} shape="triangle" /> : <C key={i} x={b.x(r[0])} y={b.y(r[1])} r={1.7} c="#a9a397" fill="#a9a397" sw={0} />))}
    {lines.map(({ f, c, dash, sw = 2.2 }, i) => <L key={i} plain sw={sw} c={c} dash={dash} p={cut(f)} />)}</g>;
}
export const lineKeys = { person: { name: 'believe the person', line: true, dash: '2 4', c: ink.walk }, everyone: { name: 'believe everyone', line: true, dash: '7 4', c: ink.shared }, mix: { name: 'best mix', line: true, c: ink.adapted } };

export function CloudFigure() {
  const rows = people(1.5, 2).map(([m, q]) => [m, q]);
  return <Figure id="cloud"><Canvas label="Sixty past people as dots. Across: the mean of their first two walks, from about 6 to 18. Upward: the mean of their later walks, much closer to 12. The diagonal believes the person, the flat line at 12 believes everyone. The dots lean between the two." height={200} max={340}>
    {E => <Cloud E={E} rows={rows} lines={[{ f: m => m, c: ink.walk, dash: '2 4' }, { f: () => 12, c: ink.shared, dash: '7 4' }]} />}
  </Canvas><Key items={[{ name: 'one past person', shape: 'circle', c: '#a9a397' }, lineKeys.person, lineKeys.everyone]} /></Figure>;
}

export function TradeFigure() {
  return <Figure id="trade"><Canvas label="Avoidable error against the weight w on the person’s own two walks. The part from ignoring the person falls from 2.25 to 0. The part from chance in two walks rises from 0 to 4.5. Their sum is lowest at one third, where it is 1.5." height={184} max={340}>
    {E => { const g = { x0: 28, x1: E - 8, y0: 23, y1: 150 }, b = plot({ ...g, xs: [0, 1], ys: [0, 4.6] }), curve = f => range(0, 1, 80).map(w => [b.x(w), b.y(f(w))]); return <g>
      <Axes b={b} xs={[0, 0.5, 1]} ys={[0, 1.5, 3, 4.5]} {...g} xName="weight w on the person" yName="avoidable error" />
      <L plain c={ink.shared} dash="7 4" sw={2} p={curve(w => (1 - w) ** 2 * 2.25)} /><L plain c={ink.walk} dash="2 4" sw={2} p={curve(w => w ** 2 * 4.5)} />
      <L plain c={ink.adapted} sw={2.6} p={curve(w => familyError(12, w, 2))} /><L plain c={ink.line} dash="3 3" p={[[b.x(1 / 3), b.y(1.5)], [b.x(1 / 3), g.y1]]} />
      <Mark x={b.x(1 / 3)} y={b.y(1.5)} c={ink.adapted} size={4} /><T x={b.x(1 / 3)} y={b.y(1.5) - 24} c={ink.adapted}>1.5 at w = 1/3</T></g>; }}
  </Canvas><Key items={[{ name: 'sum', line: true, c: ink.adapted }, { name: 'from pulling to the average', line: true, dash: '7 4', c: ink.shared }, { name: 'from chance in two walks', line: true, dash: '2 4', c: ink.walk }]} /></Figure>;
}

export function InnerStepFigure() {
  const rows = [['Cleo', [8, 10], 9, 9.5, 11], ['Ben', [13, 15], 14, 12, 13]];
  return <Figure id="inner-step"><Canvas label="The inner step for two people, from the shared start 10 with step size one half. Cleo: the mean of the walks 8 and 10 is 9, the adapted pace 9.5, the mean of the later walks 11. Ben: the mean of 13 and 15 is 14, the adapted pace 12, the mean of the later walks 13." height={176} max={340}>
    {E => { const b = plot({ x0: 16, x1: E - 12, y0: 0, y1: 1, xs: [7, 16], ys: [0, 1] }); return <g>
      {rows.map(([name, s, m, phi, q], i) => { const y = 48 + i * 70; return <g key={name}><T x={4} y={y - 34} a="start" b c={ink.text}>{name}</T>
        <L plain c={ink.axis} p={[[8, y], [E - 8, y]]} />
        <L c={ink.adapted} sw={2.4} p={[[b.x(10), y - 14], [b.x(phi), y - 14]]} head={4.5} /><L plain c={ink.shared} sw={2.6} p={[[b.x(10), y - 20], [b.x(10), y + 5]]} />
        <T x={b.x(phi)} y={y - 21} a={i ? 'start' : 'end'} c={ink.adapted}>{`adapted ${phi}`}</T>
        <Support x={b.x(s[0])} y={y} /><Support x={b.x(s[1])} y={y} /><Mark x={b.x(m)} y={y} shape="cross" size={2.8} c={ink.walk} /><Query x={b.x(q)} y={y + 9} />
        <Mark x={b.x(phi)} y={y} c={ink.adapted} size={3} /></g>; })}
      {[8, 10, 12, 14].map(v => <T key={v} x={b.x(v)} y={140}>{v}</T>)}<T x={E / 2} y={158}>minutes per kilometre</T></g>; }}
  </Canvas><Key items={[{ name: 'shared start 10', line: true, c: ink.shared }, { name: 'support walk', shape: 'circle', hollow: true, c: ink.walk }, { name: 'their mean', shape: 'cross', c: ink.walk }, { name: 'adapted pace', shape: 'circle', c: ink.adapted }, { name: 'mean of the later walks (query)', shape: 'square', c: ink.walk }]} /></Figure>;
}

export function LoopsFigure() {
  return <Figure id="two-loops"><Canvas label="The two loops. At the top the shared parameters theta and alpha. Arrows lead down to three people. Each person’s support walks give an adapted pace phi, which is scored on that person’s query walks. The three scores join in one dashed arrow that returns to the top and changes theta and alpha." height={226} max={360}>
    {E => { const w = (E - 20) / 3, xs = [0, 1, 2].map(i => 2 + w * (i + 0.5)), m = xs[1]; return <g>
      <R x={m - 46} y={4} w={92} h={24} c={ink.shared} sw={2} fill={ink.fill} r={3} /><T x={m} y={20} c={ink.shared} b>shared θ, α</T>
      {xs.map((x, i) => <g key={i}><L c={ink.shared} p={[[m + (i - 1) * 24, 29], [x, 52]]} head={4.5} /><T x={x} y={64} c={ink.text}>{`person ${i + 1}`}</T>
        <Support x={x - 7} y={77} /><Support x={x + 7} y={77} /><L c={ink.adapted} sw={2} p={[[x, 85], [x, 101]]} head={4.5} />
        <R x={x - 17} y={102} w={34} h={22} c={ink.adapted} sw={2} fill={ink.fill} r={3} /><T x={x} y={117} c={ink.adapted} b>{['φ₁', 'φ₂', 'φ₃'][i]}</T>
        <L c={ink.line} p={[[x, 125], [x, 139]]} head={4.5} />{[-14, -7, 0, 7, 14].map(k => <Query key={k} x={x + k} y={147} size={2.6} />)}
        <T x={x} y={168}>score</T><L plain c={ink.shared} dash="5 3" sw={2} p={[[x, 173], [x, 186]]} /></g>)}
      <L c={ink.shared} dash="5 3" sw={2} p={[[xs[0], 186], [E - 8, 186], [E - 8, 16], [m + 48, 16]]} />
      <T x={E / 2} y={203}>average score of the group</T><T x={E / 2} y={219}>changes θ and α</T></g>; }}
  </Canvas><Key items={[{ name: 'inner loop, once for each person', line: true, c: ink.adapted }, { name: 'outer loop, once for the group', line: true, dash: '5 3', c: ink.shared }, { name: 'support', shape: 'circle', hollow: true, c: ink.walk }, { name: 'query', shape: 'square', c: ink.walk }]} /></Figure>;
}

export function TrailFigure() {
  const { trail_query: q, trail_support: s } = results, at = k => Math.log10(k + 1);
  return <Figure id="trails"><Canvas label="Trust alpha during learning with 1,000 people, both from 0.5. Scored on later walks it settles at 0.362, near the best value one third. Scored on the same walks it climbs to 1." height={186} max={340}>
    {E => { const g = { x0: 30, x1: E - 10, y0: 23, y1: 148 }, b = plot({ ...g, xs: [0, 3.602], ys: [0, 1.05] }); return <g>
      <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />{[0, 0.5, 1].map(v => <T key={v} x={26} y={b.y(v) + 3.5} a="end">{num(v)}</T>)}
      {[[1, '1'], [10, '10'], [100, '100'], [1000, '1,000']].map(([k, name]) => <T key={k} x={b.x(at(k))} y={161}>{name}</T>)}<T x={(g.x0 + g.x1) / 2} y={176}>outer steps</T><T x={2} y={10} a="start">trust α</T>
      <L plain c={ink.muted} dash="2 4" p={[[g.x0, b.y(1 / 3)], [g.x1, b.y(1 / 3)]]} />
      <L plain c={ink.warn} dash="7 4" sw={2.4} p={s.map(([k, , a]) => [b.x(at(k)), b.y(a)])} /><L plain c={ink.shared} sw={2.4} p={q.map(([k, , a]) => [b.x(at(k)), b.y(a)])} /></g>; }}
  </Canvas><Key items={[{ name: 'scored on later walks', line: true, c: ink.shared }, { name: 'scored on the same two walks', line: true, dash: '7 4', c: ink.warn }, { name: 'best trust, 1/3', line: true, dash: '2 4', c: ink.muted }]} /></Figure>;
}

export function PeopleFigure() {
  const rows = results.people, top = 6;
  return <Figure id="how-many"><Canvas label="Avoidable error against the number of past people. Medians of the free line: 4.02 with 3 people, 2.74 with 5, 2.03 with 10, 1.74 with 20, then close to 1.5. Its band from the 10th to the 90th percentile reaches 19.97 with 3 people. The two spreads start at 2.32 and stay below. Everyone’s average falls only to 2.25." height={206} max={350}>
    {E => { const g = { x0: 26, x1: E - 12, y0: 23, y1: 162 }, b = plot({ ...g, xs: [Math.log10(3), 3], ys: [1, top] }), x = n => b.x(Math.log10(n)), y = v => b.y(Math.min(top, v)); return <g>
      <L plain close c="none" fill={ink.warn} o={0.2} p={[...rows.map(r => [x(r[0]), y(r[1][1])]), ...[...rows].reverse().map(r => [x(r[0]), y(r[1][2])])]} />
      <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />{[1, 2, 3, 4, 5, 6].map(v => <T key={v} x={22} y={b.y(v) + 3.5} a="end">{v}</T>)}
      {[3, 10, 30, 100, 300, 1000].map(v => <T key={v} x={x(v) - (v === 1000 ? 6 : 0)} y={175}>{v === 1000 ? '1,000' : v}</T>)}<T x={(g.x0 + g.x1) / 2} y={190}>past people</T><T x={2} y={10} a="start">avoidable error</T>
      <L plain c={ink.muted} dash="2 4" p={[[g.x0, b.y(1.5)], [g.x1, b.y(1.5)]]} />
      {[[3, ink.shared, '7 4'], [1, ink.warn, undefined], [2, ink.adapted, '3 2']].map(([j, c, dash]) => <L key={j} plain c={c} sw={2.4} dash={dash} p={rows.map(r => [x(r[0]), y(r[j][0])])} />)}</g>; }}
  </Canvas><Key items={[{ name: 'free line, median; shaded: 10% to 90% of repeats (cut at 6)', line: true, c: ink.warn }, { name: 'two spreads estimated, median', line: true, dash: '3 2', c: ink.adapted }, { name: 'everyone’s average, median', line: true, dash: '7 4', c: ink.shared }, { name: 'best possible, 1.5', line: true, dash: '2 4', c: ink.muted }]} /></Figure>;
}

export function StateFigure() {
  const boxes = [['at the start', '0 walks, sum 0', '12'], ['after 8', '1 walk, sum 8', '11.2'], ['after 10', '2 walks, sum 18', '11']];
  return <Figure id="state-box"><Canvas label="A memory that reads Mara’s walks one at a time. At the start: 0 walks, sum 0, answer 12. After the walk of 8: 1 walk, sum 8, answer 11.2. After the walk of 10: 2 walks, sum 18, answer 11." height={162} max={330}>
    {E => { const w = 112, x = 62; return <g>{boxes.map(([when, state, answer], i) => { const y = 8 + i * 60; return <g key={when}>
      {i > 0 && <g><Support x={14} y={y + 13} /><T x={22} y={y + 16.5} a="start">{i === 1 ? '8' : '10'}</T><L c={ink.line} p={[[38, y + 13], [x - 2, y + 13]]} head={4.5} /><L c={ink.adapted} sw={2} p={[[x + w / 2, y - 33], [x + w / 2, y - 2]]} head={4.5} /></g>}
      <R x={x} y={y} w={w} h={26} c={ink.adapted} sw={2} fill={ink.fill} r={3} /><T x={x + w / 2} y={y + 16.5} c={ink.text}>{state}</T>
      <L c={ink.line} p={[[x + w + 2, y + 13], [x + w + 20, y + 13]]} head={4.5} /><T x={x + w + 24} y={y + 16.5} a="start" b c={ink.adapted}>{answer}</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'a walk that is read in', shape: 'circle', hollow: true, c: ink.walk }, { name: 'the state, which adapts; its answer in min/km on the far side', line: true, c: ink.adapted }]} /></Figure>;
}

const mara = [[7, 0.58], [9, 0.63], [11, 0.59]], ben = [[12, 0.83], [14, 0.78], [16, 0.79]];
export function CompareFigure() {
  return <Figure id="whose-walk"><Canvas label="Pace across, stride upward. Mara’s three walks lie around pace 9 and stride 0.60, Ben’s around 14 and 0.80. The new walk, pace 13 and stride 0.62, lies near Ben in pace but level with Mara in stride." height={200} max={340}>
    {E => { const g = { x0: 34, x1: E - 10, y0: 23, y1: 164 }, b = plot({ ...g, xs: [5, 18], ys: [0.5, 0.9] }), n = [b.x(13), b.y(0.62)]; return <g>
      <Axes b={b} xs={[6, 9, 12, 15]} ys={[0.5, 0.6, 0.7, 0.8]} {...g} xName="pace, min/km" yName="stride, metres" />
      <L plain c={ink.line} dash="3 3" p={[n, [b.x(9), b.y(0.6)]]} /><L plain c={ink.line} dash="3 3" p={[n, [b.x(14), b.y(0.8)]]} />
      {[[mara, 9, 0.6, 'Mara'], [ben, 14, 0.8, 'Ben']].map(([rows, x, y, name]) => <g key={name}>{rows.map(([u, v], i) => <Support key={i} x={b.x(u)} y={b.y(v)} size={3.6} />)}
        <Mark x={b.x(x)} y={b.y(y)} shape="cross" c={ink.adapted} size={3.6} /><T x={b.x(x)} y={b.y(y) - 25} b c={ink.adapted}>{name}</T></g>)}
      <Query x={n[0]} y={n[1]} size={4} /><T x={n[0] + 4} y={n[1] + 18} c={ink.text}>new walk</T></g>; }}
  </Canvas><Key items={[{ name: 'support walk with a known walker', shape: 'circle', hollow: true, c: ink.walk }, { name: 'the walker’s centre', shape: 'cross', c: ink.adapted }, { name: 'the new walk (query)', shape: 'square', c: ink.walk }]} /></Figure>;
}

export function FamiliesFigure() {
  const f = results.families, names = [['start_well', 'start well', 'circle', ink.shared], ['remember', 'remember', 'triangle', ink.adapted], ['look_up', 'look up', 'diamond', ink.walk]];
  const groups = [['runners-20', '20 past people'], ['runners-100', '100 past people'], ['runners-1000', '1,000 past people']], lo = 2.8, hi = 6;
  return <Figure id="with-runners"><Canvas label="Twenty runs of three methods in the family with runners, for 20, 100 and 1,000 past people. With 20 the runs scatter from about 3.2 to beyond 6. With 1,000, starting well sits at the best line, 3.21, and the other two lie between it and the best rule, 2.93." height={252} max={350}>
    {E => { const g = { x0: 74, x1: E - 8 }, b = plot({ ...g, y0: 0, y1: 1, xs: [lo, hi], ys: [0, 1] }); return <g>
      <L plain c={ink.muted} dash="2 4" p={[[b.x(2.93), 6], [b.x(2.93), 214]]} /><L plain c={ink.shared} dash="7 4" p={[[b.x(3.214), 6], [b.x(3.214), 214]]} />
      {groups.map(([key, title], i) => <g key={key}><T x={E - 8} y={14 + i * 72} a="end" b c={ink.text}>{title}</T>
        {names.map(([k, name, shape, c], j) => { const y = 29 + i * 72 + j * 15; return <g key={k}><T x={2} y={y + 3.5} a="start" c={c}>{name}</T>
          {f[key][k].map((v, r) => <Mark key={r} x={b.x(Math.min(hi, v))} y={y} shape={shape} hollow={v > hi} c={c} size={2.3} />)}</g>; })}</g>)}
      <L plain c={ink.axis} p={[[g.x0, 218], [g.x1, 218]]} />{[3, 4, 5, 6].map(v => <T key={v} x={b.x(v) - (v === 6 ? 2 : 0)} y={231}>{v}</T>)}<T x={(g.x0 + g.x1) / 2} y={246}>avoidable error</T></g>; }}
  </Canvas><Key items={[{ name: 'best line, 3.21', line: true, dash: '7 4', c: ink.shared }, { name: 'best rule, 2.93', line: true, dash: '2 4', c: ink.muted }, { name: 'hollow at the edge: 6 or more', shape: 'circle', hollow: true, c: ink.walk }]} /></Figure>;
}

export function SeaFigure() {
  const t = results.seaTrust;
  return <Figure id="sea"><Canvas label={`Forty past years as dots. Across: how much warmer than usual June and July were. Upward: the same for August to December. The fitted line rises ${t} for each degree, less steeply than the diagonal.`} height={206} max={340}>
    {E => { const g = { x0: 30, x1: E - 10, y0: 23, y1: 170 }, b = plot({ ...g, xs: [-2.5, 4.5], ys: [-2.5, 4.5] }), line = k => [-2.4, 4.4].map(v => [b.x(v), b.y(k * v)]); return <g>
      <Axes b={b} xs={[-2, 0, 2, 4]} ys={[-2, 0, 2, 4]} {...g} xName="June and July, °C from usual" yName="August to December" />
      <L plain c={ink.shared} dash="7 4" sw={2} p={line(0)} /><L plain c={ink.walk} dash="2 4" sw={2} p={line(1)} /><L plain c={ink.adapted} sw={2.4} p={line(t)} />
      {results.seaPast.map(([year, m, q]) => <C key={year} x={b.x(m)} y={b.y(q)} r={2.2} c={ink.text} fill={ink.text} sw={0} />)}</g>; }}
  </Canvas><Key items={[{ name: 'one past year, 1950 to 1989', shape: 'circle', c: ink.text }, { name: `learned line, trust ${fixed(t, 2)}`, line: true, c: ink.adapted }, { name: 'believe June and July fully', line: true, dash: '2 4', c: ink.walk }, { name: 'believe the month’s average', line: true, dash: '7 4', c: ink.shared }]} /></Figure>;
}

export function NewYearsFigure() {
  const rows = results.seaNew.map(r => [r[0], r[4] - r[3]]);
  return <Figure id="new-years"><Canvas label={`Error of “believe fully” minus error of the learned line, for each new year. 1997 stands out at ${fixed(rows[7][1], 2)}, against the learned line; 1998 at ${fixed(rows[8][1], 2)}, for it. The other years lie between −0.4 and 0.4.`} height={162} max={350}>
    {E => { const g = { x0: 28, x1: E - 6, y0: 23, y1: 140 }, b = plot({ ...g, xs: [1989.3, 2010.7], ys: [-4.2, 2.4] }), w = (g.x1 - g.x0) / 21.4 * 0.62; return <g>
      {[-4, -2, 0, 2].map(v => <T key={v} x={24} y={b.y(v) + 3.5} a="end">{num(v)}</T>)}<L plain c={ink.axis} p={[[g.x0, b.y(0)], [g.x1, b.y(0)]]} />
      {rows.map(([year, d]) => <R key={year} x={b.x(year) - w / 2} y={d > 0 ? b.y(d) : b.y(0)} w={w} h={Math.max(0.8, Math.abs(b.y(d) - b.y(0)))} c={d > 0 ? ink.adapted : ink.walk} fill={d > 0 ? ink.adapted : 'none'} sw={1.4} r={0} />)}
      <T x={b.x(1997) - 8} y={b.y(-3.8)} a="end" c={ink.text}>1997</T><T x={b.x(1998)} y={b.y(2.1)} c={ink.text}>1998</T>
      {[1990, 2000, 2010].map(v => <T key={v} x={b.x(v) + (v === 1990 ? 6 : v === 2010 ? -6 : 0)} y={155}>{v}</T>)}<T x={2} y={10} a="start">difference in error</T></g>; }}
  </Canvas><Key items={[{ name: 'learned line better (filled)', shape: 'square', c: ink.adapted }, { name: '“believe fully” better (hollow)', shape: 'square', hollow: true, c: ink.walk }]} /></Figure>;
}

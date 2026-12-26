import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MrlShared.jsx';
import { PAST, holiday } from '../../../data/meta-rl-model.js';
import results from '../../../data/meta-rl-results.js';

/* Drawings of the lesson Meta-Reinforcement Learning. */

const Fish = ({ x, y, s = 5 }) => <L plain close c={ink.fish} fill={ink.fish} sw={1.5} p={[[x - s, y], [x - 0.2 * s, y - 0.65 * s], [x + 0.6 * s, y], [x + 1.4 * s, y - 0.6 * s], [x + 1.4 * s, y + 0.6 * s], [x + 0.6 * s, y], [x - 0.2 * s, y + 0.65 * s]]} />;
const Hill = ({ x, y, s = 9 }) => <g><L plain close c={ink.look} fill={ink.look} o={0.25} sw={1.8} p={[[x - 1.5 * s, y + s], [x, y - s], [x + 1.5 * s, y + s]]} /></g>;
const Birds = ({ x, y }) => <g>{[[-8, 0], [2, -6], [8, 3]].map(([a, b]) => <L key={a} plain c={ink.text} sw={1.6} p={[[x + a - 4, y + b - 2], [x + a, y + b + 1], [x + a + 4, y + b - 2]]} />)}</g>;

export function LakeFigure() {
  return <Figure id="mrl-lake">
    <Canvas label="The lake from above. The jetty is at the bottom. Five bays lie around the water: north at the top, and four others. From the jetty a trip leads to one bay: row out, row on, cast, cast. A hill with a lookout stands beside the jetty; from there you see the birds circle over the bay with the fish." height={188} max={300}>
      {E => { const m = E / 2, w = E / 2 - 30, bays = [[m, 24], [m - w * 0.92, 60], [m + w * 0.92, 60], [m - w * 0.86, 118], [m + w * 0.86, 118]]; return <g>
        <L plain close c={ink.line} fill="#1b2230" sw={1.6} p={Array.from({ length: 40 }, (_, i) => [m + w * 0.93 * Math.cos(i * Math.PI / 20), 88 + 62 * Math.sin(i * Math.PI / 20)])} />
        {bays.map(([x, y], i) => <g key={i}><C x={x} y={y} r={13} c={ink.neutral} fill="#1b2230" />{i === 2 ? <Fish x={x - 1} y={y} s={6} /> : null}</g>)}
        <T x={m + 18} y={16} a="start">north</T><Birds x={bays[2][0]} y={38} />
        <R x={m - 11} y={148} w={22} h={12} c={ink.text} fill="#3a3631" /><T x={m} y={173} c={ink.text}>jetty</T>
        <L c={ink.step} sw={2} p={[[m + 2, 146], [m + w * 0.42, 104], [bays[2][0] - 14, 68]]} />
        <C x={m + w * 0.42} y={104} r={3} c={ink.step} fill={ink.step} />
        <T x={m + w * 0.2 - 8} y={122} a="end" c={ink.step}>row out</T><T x={m + w * 0.55 - 10} y={82} a="end" c={ink.step}>row on</T>
        <Hill x={34} y={163} s={12} /><T x={54} y={173} a="start" c={ink.look}>hill</T>
        <T x={E - 2} y={150} a="end" c={ink.fish}>cast, cast</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one morning: row out, row on, cast, cast', line: true, c: ink.step }, { name: 'hill with the lookout: costs the whole morning', shape: 'triangle', c: ink.look, hollow: true }]} />
    <p className="mrl-caption-note">Each of the four parts takes half an hour. The birds circle over the bay with the fish, but only from the hill can you see where.</p>
  </Figure>;
}

export function DiffersFigure() {
  const rows = [['the start', 'you wake up at another jetty', 'before the first move'], ['the moves', 'the rudder is reversed', 'after one stroke'], ['the reward', 'fish in another bay', 'there, or from the hill']];
  return <Figure id="mrl-differs">
    <Canvas label="Three ways in which a new lake can differ. The start differs: you find out before the first move. The moves differ: you find out after one stroke. The reward differs: you find out only on the spot, or from the hill." height={196} max={330}>
      {E => rows.map(([name, how, when], i) => { const y = 34 + 65 * i, x = 32; return <g key={name}>
        <C x={x} y={y} r={25} c={ink.line} fill="#1b2230" /><Mark x={x} y={y + 22} shape="square" size={3.4} c={ink.text} /><C x={x} y={y - 18} r={4} c={ink.neutral} />
        {i === 0 && <><Mark x={x - 22} y={y + 4} shape="square" size={4.6} c={ink.tries} /></>}
        {i === 1 && <><L c={ink.muted} dash="3 3" p={[[x, y + 18], [x - 12, y - 2]]} /><L c={ink.tries} sw={2.2} p={[[x, y + 18], [x + 12, y - 2]]} /></>}
        {i === 2 && <><Fish x={x + 13} y={y - 6} s={5} /><C x={x - 15} y={y - 5} r={4} c={ink.neutral} /></>}
        <T x={66} y={y - 14} a="start" c={ink.text} b>{name}</T><T x={66} y={y + 2} a="start">{how}</T><T x={66} y={y + 18} a="start" c={ink.tries}>{when}</T></g>; })}
    </Canvas>
    <p className="mrl-caption-note">Last line of each: when you find out.</p>
  </Figure>;
}

const plans = [['favourite', 'north always'], ['turn', 'in turn'], ['climb', 'climb first']];
export function StripFigure() {
  const lakes = PAST.flatMap((n, bay) => Array(n).fill(bay)), total = plan => lakes.reduce((s, bay) => s + holiday(plan, bay, 4).reduce((a, m) => a + m[1], 0), 0);
  return <Figure id="mrl-strip">
    <Canvas label={plans.map(([k, name]) => `${name}: ${lakes.map(bay => holiday(k, bay, 4).map(m => (m[0] === 'climb' ? 'climb' : m[1] ? 'fish' : 'empty')).join(' ')).join('; ')}`).join('. ')} height={172} max={320}>
      {E => { const x0 = 14, g = 9, s = Math.min(22, (E - x0 - 2 * g) / 12); return <g>
        {plans.map(([k, name], j) => { const x = x0 + j * (4 * s + g); return <g key={k}><T x={x + 2 * s} y={11} c={ink.text}>{name}</T>
          {lakes.map((bay, i) => holiday(k, bay, 4).map(([did, fish], t) => { const cx = x + s * (t + 0.5), cy = 31 + 20 * i; return <g key={`${i}-${t}`}><R x={cx - s / 2 + 1} y={cy - 9} w={s - 2} h={18} c={fish ? ink.fish : did === 'climb' ? ink.look : ink.axis} fill={fish ? ink.fish : 'none'} o={0.22} sw={1.2} />
            {fish ? <Fish x={cx - 1} y={cy} s={4.6} /> : did === 'climb' ? <Mark x={cx} y={cy} shape="triangle" size={4.4} c={ink.look} hollow /> : <Mark x={cx} y={cy} shape="cross" size={2.6} c={ink.muted} />}</g>; }))}
          <T x={x + 2 * s} y={159} c={ink.text}>{`${total(k)} of 48`}</T></g>; })}
        {lakes.map((_, i) => <T key={i} x={8} y={34.5 + 20 * i}>{i + 1}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'two fish', shape: 'square', c: ink.fish }, { name: 'nothing', shape: 'cross', c: ink.muted }, { name: 'on the hill', shape: 'triangle', c: ink.look, hollow: true }]} />
    <p className="mrl-caption-note">Rows: the six lakes you know, two of them with the fish in the north bay. Columns: four mornings. Below: all fish on the six lakes, out of 48 that a visitor who knew every bay would catch.</p>
  </Figure>;
}

export function WaysFigure() {
  const rows = [['notes in a memory', 'the notes', ink.look], ['a step on the policy', 'the policy itself', ink.step], ['a belief about the lake', 'a list of chances', ink.tries]];
  return <Figure id="mrl-ways">
    <Canvas label="Three ways to adapt. With a memory, the first mornings change the notes and the policy stays. With a gradient step, they change the policy itself. With a belief, they change a list of chances over the possible lakes, and the policy that reads the list stays." height={190} max={330}>
      {E => rows.map(([name, what, c], i) => { const y = 16 + 62 * i, m = E / 2, w = Math.min(124, E - 134); return <g key={name}>
        <T x={2} y={y} a="start" c={c} b>{name}</T>
        <R x={2} y={y + 8} w={48} h={28} c={ink.neutral} /><T x={26} y={y + 19}>first</T><T x={26} y={y + 31}>days</T>
        <L c={c} sw={2.2} p={[[52, y + 22], [m - w / 2 - 2, y + 22]]} />
        <R x={m - w / 2} y={y + 8} w={w} h={28} c={c} fill={c} o={0.16} /><T x={m} y={y + 19}>changed:</T><T x={m} y={y + 31} c={ink.text}>{what.length * 6.2 > w ? what.replace('the policy itself', 'the policy').replace('a list of chances', 'chances') : what}</T>
        <L c={ink.neutral} p={[[m + w / 2 + 2, y + 22], [E - 52, y + 22]]} />
        <R x={E - 50} y={y + 8} w={48} h={28} c={ink.neutral} /><T x={E - 26} y={y + 19}>next</T><T x={E - 26} y={y + 31}>day</T></g>; })}
    </Canvas>
  </Figure>;
}

export function TwoWaysFigure() {
  return <Figure id="mrl-two-ways">
    <Canvas label="From the start to the later fish there are two ways. The start decides which tries are made; and the start is the place from which the step goes. Both meet in the new policy, which catches the later fish. The first programs of MAML counted only the way through the step." height={168} max={320}>
      {E => { const l = 34, r = E - 34, m = E / 2; return <g>
        <R x={2} y={66} w={64} h={26} c={ink.text} /><T x={l} y={83} c={ink.text}>start θ</T>
        <R x={m - 45} y={12} w={90} h={26} c={ink.tries} fill={ink.tries} o={0.16} /><T x={m} y={29} c={ink.text}>first tries</T>
        <R x={m - 45} y={66} w={90} h={26} c={ink.step} fill={ink.step} o={0.16} /><T x={m} y={83} c={ink.text}>one step</T>
        <R x={E - 66} y={62} w={64} h={34} c={ink.fish} fill={ink.fish} o={0.16} /><T x={r} y={75.5} c={ink.text}>later</T><T x={r} y={90} c={ink.text}>fish</T>
        <L c={ink.tries} sw={2.2} dash="6 4" p={[[l, 64], [l, 25], [m - 47, 25]]} /><L c={ink.tries} sw={2.2} dash="6 4" p={[[m, 40], [m, 64]]} />
        <L c={ink.step} sw={2.2} p={[[68, 79], [m - 47, 79]]} /><L c={ink.neutral} sw={2.2} p={[[m + 47, 79], [E - 68, 79]]} />
        <L plain c={ink.fish} p={[[r, 98], [r, 112]]} /><L c={ink.step} sw={2.2} p={[[r, 112], [l, 112], [l, 95]]} /><T x={m} y={125} c={ink.step}>slope through the step</T>
        <L c={ink.tries} dash="6 4" sw={2.2} p={[[r, 112], [r, 136], [l - 20, 136], [l - 20, 95]]} /><T x={m} y={150} c={ink.tries}>slope through the tries</T><T x={m} y={163}>(not in the first programs)</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'through the step', line: true, c: ink.step }, { name: 'through the tries', line: true, dash: '6 4', c: ink.tries }]} />
  </Figure>;
}

/** Rows of dots, one for each run, stacked where they lie together. */
function Dots({ values, x, y, c, r = 2.3 }) {
  const seen = {};
  return <g>{[...values].sort((a, b) => a - b).map((v, i) => { const key = Math.round(x(v) / (1.8 * r)); const n = (seen[key] = (seen[key] ?? 0) + 1) - 1; const k = n % 5, stack = Math.floor(n / 5); return <C key={i} x={x(v) + 0.8 * stack} y={y + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.75 * r} r={r} c={ink.ground} fill={c} sw={0.8} />; })}</g>;
}

export const reedArms = [['without', 'without credit', ink.step], ['without, keeps trying', 'without, keeps trying', ink.step], ['with', 'with credit', ink.tries], ['sent', 'without, sent to reeds', ink.look]];
export function ReedsFigure() {
  const rules = [[0.75, 'west always'], [1.3125, 'change'], [1.5, 'reeds']];
  return <Figure id="mrl-reeds">
    <Canvas label={reedArms.map(([k, name]) => `${name}: ${results.reeds[k].fish.map(v => fixed(v, 2)).join(', ')}`).join('. ')} height={206} max={340}>
      {E => { const x = v => 8 + (v - 0.45) / 1.1 * (E - 20); return <g>
        {rules.map(([v]) => <g key={v}><L plain c={ink.line} p={[[x(v), 14], [x(v), 18]]} /><L plain c={ink.line} p={[[x(v), 184], [x(v), 188]]} />
          {reedArms.map(([k], i) => <L key={k} plain c={ink.line} dash="3 4" p={[[x(v), 36 + 41 * i], [x(v), 58 + 41 * i]]} />)}</g>)}
        <T x={x(0.75)} y={10}>west always</T><T x={x(1.5) + 6} y={10} a="end">change · reeds</T>
        {reedArms.map(([k, name, c], i) => <g key={k}><T x={4} y={30 + 41 * i} a="start" c={c}>{`${name}: ${results.reeds[k].near} of 40`}</T><Dots values={results.reeds[k].fish} x={x} y={47 + 41 * i} c={c} /></g>)}
        <T x={x(0.75)} y={200}>.75</T><T x={x(1.3125) - 4} y={200}>1.31</T><T x={x(1.5)} y={200}>1.50</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one training run (40 in each row)', shape: 'circle', c: ink.neutral }, { name: 'what a plan of one line gets (drawn beside the dots only)', line: true, dash: '3 4', c: ink.line }]} />
    <p className="mrl-caption-note">Fish on the second morning after 1,000 training steps, and how many of the 40 runs come near the best (above 1.46). “Change”: stay after a catch, else go to the other bay. “Reeds”: go there first, then to the bay that they name.</p>
  </Figure>;
}

export const lakeArms = [['with', 'MAML, with credit', ink.tries], ['without', 'MAML, without credit', ink.step], ['nothing', 'from nothing', ink.muted]];
export function RunsFigure() {
  const { lake } = results, lines = [[lake.plain.mean, 'plain start, way learned'], [lake.written.mean, 'plain start, way written down'], [5 / 3, 'in turn'], [2, 'climb']];
  return <Figure id="mrl-runs">
    <Canvas label={`${lakeArms.map(([k, name]) => `${name}: ${lake[k].fourth.map(v => fixed(v, 2)).join(', ')}`).join('. ')}. Plain start with the way learned ${fixed(lake.plain.mean, 2)}, with the way written down ${fixed(lake.written.mean, 2)}, in turn 1.67, climb 2.`} height={176} max={340}>
      {E => { const x = v => 8 + v / 2.05 * (E - 18); return <g>
        {lines.map(([v, name], i) => <g key={name}><L plain c={i === 3 ? ink.look : i === 1 ? ink.neutral : ink.fish} dash={['2 3', '9 3 2 3', '6 4', undefined][i]} sw={i === 1 ? 2 : 1.5} p={[[x(v), 28], [x(v), 154]]} /></g>)}
        <T x={x(lines[1][0]) + 1} y={11} a="end">plain starts</T><T x={x(5 / 3)} y={23} a="end">in turn</T><T x={x(2)} y={11} a="end">climb</T>
        {lakeArms.map(([k, name, c], i) => <g key={k}><T x={4} y={42 + 41 * i} a="start" c={c}>{name}</T><Dots values={lake[k].fourth} x={x} y={59 + 41 * i} c={c} /></g>)}
        {[0, 0.5, 1, 1.5, 2].map(v => <T key={v} x={x(v)} y={168} a={v ? (v === 2 ? 'end' : 'middle') : 'start'}>{v}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'one of 20 runs', shape: 'circle', c: ink.neutral }, { name: `plain start, way learned: ${fixed(lake.plain.mean, 2)}`, line: true, dash: '2 3', c: ink.fish }, { name: `plain start, way written down: ${fixed(lake.written.mean, 2)}`, line: true, dash: '9 3 2 3', c: ink.neutral }, { name: 'in turn', line: true, dash: '6 4', c: ink.fish }, { name: 'climb first', line: true, c: ink.look }]} />
    <p className="mrl-caption-note">Fish on the fourth morning, after three free mornings. The lines of the two plain starts are means of 20 runs.</p>
  </Figure>;
}

export function LongFigure() {
  const { long } = results, sets = [['near', 'near lakes'], ['far', 'far lakes: the sixth bay']], series = [['list', ink.fish, '6 4'], ['nothing', ink.muted, undefined], ['maml', ink.tries, undefined]];
  return <Figure id="mrl-long">
    <Canvas label={sets.map(([s, name]) => `${name}: ${series.map(([k]) => `${k} ${long[s][k].mean.map(v => fixed(v, 2)).join(', ')}`).join('; ')}`).join('. ')} height={280} max={350}>
      {E => sets.map(([s, name], j) => { const y0 = 114 + 130 * j, x = m => 20 + m / 36 * (E - 30), y = v => y0 - v / 2 * 84; return <g key={s}>
        <T x={2} y={y0 - 98} a="start" c={ink.text}>{name}</T>{[0, 1, 2].map(v => <g key={v}><T x={14} y={y(v) + 3.5} a="end">{v}</T><L plain c={v ? '#2c2925' : ink.axis} p={[[18, y(v)], [E - 8, y(v)]]} /></g>)}
        {series.map(([k, c, dash]) => <g key={k}><L plain c={c} dash={dash} sw={2.4} p={long[s][k].mean.map((v, i) => [x(3 * i), y(v)])} />{k !== 'list' && long[s][k].mean.map((v, i) => <Mark key={i} x={x(3 * i)} y={y(v)} shape={k === 'maml' ? 'circle' : 'square'} size={2.3} c={c} />)}</g>)}
        {[0, 9, 18, 27, 36].map(m => <T key={m} x={x(m)} y={y0 + 13} a={m === 36 ? 'end' : 'middle'}>{m}</T>)}{j === 1 && <T x={E / 2} y={y0 + 27}>mornings spent on the lake</T>}</g>; })}
    </Canvas>
    <Key items={[{ name: 'MAML start', shape: 'circle', c: ink.tries }, { name: 'from nothing', shape: 'square', c: ink.muted }, { name: 'list: in turn, then the last bay', line: true, dash: '6 4', c: ink.fish }]} />
    <p className="mrl-caption-note">Expected fish on the next morning (2 at most), means of 20 runs. The two learners take one step after every three mornings.</p>
  </Figure>;
}

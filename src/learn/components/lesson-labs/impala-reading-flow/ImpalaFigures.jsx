import { C, Canvas, Figure, Key, L, Mark, R, T, Waiting, ink, num, useSaved } from './ImpalaShared.jsx';

/* Drawings of the A3C and IMPALA lesson. */

/* ------------------------------------------------------------ opening: sheets made by older plans */

export function DeskFigure() {
  const vans = [['A', 7], ['B', 6], ['C', 5], ['D', 7]], sheets = [4, 5, 5, 6];
  return <Figure id="imp-desk">
    <Canvas label="The planner has just finished plan 7. Four sheets wait on the desk, made under plans 4, 5, 5 and 6. Four vans drive by copies of plans 7, 6, 5 and 7." max={330} height={178}>
      {E => { const w = (E - 26) / 4, mid = E / 2;
        return <g>
          <R x={mid - 62} y={4} w={124} h={26} c={ink.fresh} fill={ink.fresh} o={0.14} /><T x={mid} y={21} c={ink.text} b>planner: plan 7</T>
          <T x={mid} y={48}>sheets on the desk, by plan</T>
          {sheets.map((v, i) => <g key={i}><R x={mid - 62 + i * 32} y={55} w={28} h={24} c={ink.old} fill={ink.old} o={0.2} /><T x={mid - 48 + i * 32} y={71} c={ink.text}>{v}</T></g>)}
          {vans.map(([name, v], i) => { const x = 4 + i * (w + 6);
            return <g key={name}><R x={x} y={122} w={w} h={36} c={ink.old} fill={ink.fill} /><T x={x + w / 2} y={137} c={ink.text}>van {name}</T><T x={x + w / 2} y={151} c={ink.old}>plan {v}</T>
              <L c={ink.old} sw={1.2} p={[[x + w / 2, 119], [mid - 48 + i * 32, 84]]} /></g>; })}
          <T x={mid} y={174} c={ink.muted}>each van drives by the plan it copied</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: three ways to share the work */

const blocks = (lengths, kind) => { let t = 0; return lengths.map(n => { const b = [t, t + n, kind]; t += n; return b; }); };
const withSlope = lengths => { let t = 0; return lengths.flatMap(n => { const b = [[t, t + n, 'play'], [t + n, t + n + 1, 'learn']]; t += n + 1; return b; }); };
const WAYS = [
  ['Rounds (A2C): all wait for the slowest, then the learner works', ['A', 'B', 'C', 'learner'], [
    [[0, 4, 'play'], [4, 9, 'wait'], [9, 12, 'idle'], [12, 18, 'play'], [18, 21, 'idle']], [[0, 5, 'play'], [5, 9, 'wait'], [9, 12, 'idle'], [12, 15, 'play'], [15, 18, 'wait'], [18, 21, 'idle']],
    [[0, 9, 'play'], [9, 12, 'idle'], [12, 17, 'play'], [17, 18, 'wait'], [18, 21, 'idle']], [[0, 9, 'idle'], [9, 12, 'learn'], [12, 18, 'idle'], [18, 21, 'learn']]]],
  ['A3C: every worker plays, computes its own gradient, and writes it into the shared weights', ['A', 'B', 'C'], [withSlope([4, 6, 4, 3]), withSlope([5, 3, 5, 4]), [...withSlope([9, 5]), [16, 21, 'play']]]],
  ['IMPALA: actors only play; the learner takes three finished pieces at a time', ['A', 'B', 'C', 'learner'], [blocks([4, 6, 4, 3, 4], 'play'), blocks([5, 3, 5, 4, 4], 'play'), blocks([9, 5, 5, 2], 'play'),
    [[0, 8, 'idle'], [8, 11, 'learn'], [11, 13, 'idle'], [13, 16, 'learn'], [16, 17, 'idle'], [17, 20, 'learn'], [20, 21, 'idle']]]],
];
export function WaysFigure() {
  return <Figure id="imp-ways">
    {WAYS.map(([title, names, lanes]) => <div key={title}><p className="imp-name">{title}</p>
      <Canvas label={`${title}. A drawing with made-up times over 21 units.`} max={420} height={lanes.length * 19 + 20}>
        {E => { const left = 54, X = t => left + t / 21 * (E - left - 4);
          return <g>{lanes.map((lane, i) => <g key={names[i]}><T x={left - 6} y={i * 19 + 14} a="end" c={ink.neutral}>{names[i]}</T>
            {lane.map(([a, b, kind], j) => (kind === 'idle' ? <L key={j} plain c={ink.axis} sw={1} p={[[X(a), i * 19 + 10], [X(b), i * 19 + 10]]} />
              : <R key={j} x={X(a) + 0.4} y={i * 19 + 3} w={X(b) - X(a) - 0.8} h={14} r={0} sw={1.2} c={ink[kind === 'play' ? 'old' : kind === 'learn' ? 'fresh' : 'wait']} dash={kind === 'wait' ? '3 3' : undefined} fill={kind === 'wait' ? 'none' : ink[kind === 'play' ? 'old' : 'fresh']} o={kind === 'play' ? 0.25 : 0.6} />))}</g>)}
            <T x={left} y={lanes.length * 19 + 14} a="start" c={ink.muted}>simulated time →</T></g>; }}
      </Canvas></div>)}
    <Key items={[{ name: 'playing a piece', shape: 'square', c: ink.old }, { name: 'computing a gradient', shape: 'square', c: ink.fresh }, { name: 'dashed: waiting for a slower one', shape: 'square', c: ink.wait, hollow: true }, { name: 'thin line: nothing to do', line: true, c: ink.axis }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: two kinds of old */

export function TwoOldFigure() {
  const rows = [['A3C worker', [['circle', 2, 'data'], ['square', 2, 'gradient'], ['triangle', 5, 'applied']]], ['IMPALA learner', [['circle', 2, 'data'], ['square', 5, 'gradient'], ['triangle', 5, 'applied']]]];
  return <Figure id="imp-two-old">
    <Canvas label="Versions of the weights from 0 to 6. For an A3C worker the data and the gradient both belong to version 2, and the gradient is applied to version 5. For the IMPALA learner the data belong to version 2, but the gradient is computed at version 5 and applied there." max={400} height={134}>
      {E => { const X = v => 16 + v / 6 * (E - 32);
        return <g>{rows.map(([name, marks], i) => { const y = 34 + i * 54;
          return <g key={name}><T x={4} y={y - 17} a="start" c={ink.text} b>{name}</T><L plain c={ink.axis} p={[[X(0), y], [X(6), y]]} />
            {[0, 1, 2, 3, 4, 5, 6].map(v => <L key={v} plain c={ink.axis} p={[[X(v), y - 3], [X(v), y + 3]]} />)}
            {marks.map(([shape, v], j) => { const same = marks.filter(m => m[1] === v), at = X(v) + (same.findIndex(m => m[0] === shape) - (same.length - 1) / 2) * 13;
              return <Mark key={j} x={at} y={y} size={5} shape={shape} c={shape === 'circle' ? ink.old : shape === 'square' ? ink.wait : ink.fresh} />; })}</g>; })}
          {[0, 1, 2, 3, 4, 5, 6].map(v => <T key={v} x={X(v)} y={108} c={ink.muted}>{v}</T>)}<T x={E / 2} y={126} c={ink.muted}>version of the weights</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'policy that made the data', shape: 'circle', c: ink.old }, { name: 'weights at which the gradient was computed', shape: 'square', c: ink.wait }, { name: 'weights it is applied to', shape: 'triangle', c: ink.fresh }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the van's map and the beach question */

export function MapFigure() {
  return <Figure id="imp-map">
    <Canvas label="Map of the van. Beach: selling earns 2 and then, half of the time, the ice is gone and the van is at the depot. Market: selling earns 8, and again the van is at the depot half of the time. Driving costs 1: from the beach to the market, from the market to the depot, and from the depot to beach or market, half each." max={330} height={146}>
      {E => { const b = [38, 34], m = [E - 38, 34], d = [E / 2, 118];
        const Stop = ({ at, name, line }) => <g><R x={at[0] - 34} y={at[1] - 18} w={68} h={34} fill={ink.fill} c={ink.neutral} /><T x={at[0]} y={at[1] - 3} c={ink.text} b>{name}</T><T x={at[0]} y={at[1] + 10} c={ink.old}>{line}</T></g>;
        return <g>
          <L c={ink.neutral} p={[[74, 28], [E - 74, 28]]} /><T x={E / 2} y={20}>drive −1</T>
          <L c={ink.wait} dash="4 3" p={[[30, 53], [30, 122], [E / 2 - 37, 122]]} /><L c={ink.neutral} p={[[E / 2 - 20, 98], [56, 53]]} />
          <L c={ink.wait} dash="4 3" p={[[E - 30, 53], [E - 30, 122], [E / 2 + 37, 122]]} />
          <L c={ink.neutral} p={[[E / 2 + 10, 98], [E - 72, 53]]} /><L c={ink.neutral} p={[[E - 50, 53], [E / 2 + 36, 104]]} />
          <Stop at={b} name="beach" line="sell +2" /><Stop at={m} name="market" line="sell +8" /><Stop at={d} name="depot" line="sell 0" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'drive, costs 1; from the depot to beach or market, half each', line: true, c: ink.neutral }, { name: 'after selling, half of the time: out of ice, back at the depot', line: true, c: ink.wait, dash: '4 3' }]} />
  </Figure>;
}
export const Arrow = ({ E, y, value, c, name, X }) => <g><T x={4} y={y - 9} a="start" c={ink.neutral}>{name}</T><T x={E - 4} y={y - 9} a="end" c={ink.text} b>{`${value > 0 ? '+' : ''}${num(value, 2)}`}</T>
  <L plain c={ink.axis} p={[[X(0), y - 6], [X(0), y + 6]]} />
  {Math.abs(X(value) - X(0)) > 6 ? <L c={c} sw={4} head={8} p={[[X(0), y], [X(value), y]]} /> : <L plain c={c} sw={4} p={[[X(0), y], [X(value), y]]} />}</g>;
export function BeachFigure() {
  const rows = [['worth under the old plan', 1.375, ink.old], ['worth under the new plan', -2.045, ink.fresh]];
  return <Figure id="imp-beach">
    <Canvas label="At the beach, worth of selling minus worth of driving. Under the old plan plus 1.38: sell. Under the new plan minus 2.04: drive." max={400} height={88}>
      {E => { const X = v => E / 2 + v / 3 * (E / 2 - 8);
        return <g>{rows.map(([name, v, c], i) => <Arrow key={name} {...{ E, y: 22 + i * 28, name, value: v, c, X }} />)}
          <T x={4} y={80} a="start" c={ink.muted}>← drive</T><T x={E - 4} y={80} a="end" c={ink.muted}>sell →</T></g>; }}
    </Canvas>
    <p className="imp-name">Length of an arrow: worth of selling minus worth of driving, at the beach.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the backward pass */

export function BackwardFigure() {
  const steps = [['market', 'sell', '+8', '2', '7', '11.68', '21.68'], ['market', 'sell', '+8', '2', '7', '5.20', '15.20'], ['depot', 'drive', '−1', '1', '−2', '−2.00', '8.00']];
  const names = ['reward', 'ratio', 'TD error', 'correction', 'target'];
  return <Figure id="imp-backward">
    <Canvas label="Three steps, computed from the last to the first. Corrections: minus 2.00 at the depot; 7 minus 1.80 is 5.20 at the second market step; 7 plus 4.68 is 11.68 at the first. Targets, ten more each: 8.00, 15.20 and 21.68." max={400} height={182}>
      {E => { const w = (E - 12) / 3, at = i => 6 + w * (i + 0.5);
        return <g>{steps.map((s, i) => <g key={i}><T x={at(i)} y={12} c={ink.text} b>{s[0]}</T><T x={at(i)} y={25} c={ink.old}>{s[1]}</T>
          {[s[2], s[3], s[4]].map((v, k) => <g key={k}><T x={at(i)} y={42 + k * 28} c={ink.text}>{v}</T><T x={at(i)} y={54.5 + k * 28} c={ink.muted}>{names[k]}</T></g>)}
          <R x={at(i) - 24} y={120} w={48} h={19} c={ink.vtrace} fill={ink.vtrace} o={0.15} /><T x={at(i)} y={133} c={ink.text}>{s[5]}</T>
          <T x={at(i)} y={176} c={ink.vtrace} b>{s[6]}</T>
          {i > 0 && <L c={ink.vtrace} p={[[at(i) - 26, 129.5], [at(i - 1) + 26, 129.5]]} />}</g>)}
          <T x={at(0.5)} y={153} c={ink.vtrace}>+4.68</T><T x={at(1.5)} y={153} c={ink.vtrace}>−1.80</T></g>; }}
    </Canvas>
    <p className="imp-name">Boxes: correction to V, read from right to left. Each arrow carries 0.9 × min(1, ratio) × the correction on its right. Bottom row: target, V = 10 plus the correction.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: runs */

export const NAMES = { none: 'no correction', policy: 'policy step only', vtrace: 'V-trace' };
const SHAPE = { none: 'circle', policy: 'square', vtrace: 'triangle' };
export function LagFigure() {
  const { data, error } = useSaved('runs-summary.json');
  if (!data) return <Waiting error={error} what="saved runs" />;
  return <Figure id="imp-lag">
    <Canvas label={`Scores of 40 runs for each of seven versions. ${data.lag.map(a => `${NAMES[a.correction]}, lag ${a.lag}: middle ${a.middle.toFixed(0)}`).join('; ')}.`} max={440} height={data.lag.length * 32 + 34}>
      {E => { const X = v => 8 + v / 500 * (E - 20), bottom = data.lag.length * 32 + 4;
        return <g>{[0, 100, 200, 300, 400, 500].map(v => <g key={v}>{data.lag.map((a, i) => <L key={i} plain c={ink.grid} sw={0.8} p={[[X(v), 17 + i * 32], [X(v), 31 + i * 32]]} />)}<T x={X(v)} y={bottom + 12} c={ink.muted}>{v}</T></g>)}
          {data.lag.map((a, i) => { const y = 22 + i * 32, c = ink[a.correction];
            return <g key={i}><T x={6} y={y - 8} a="start" c={c} halo={4}>{`lag ${a.lag}, ${NAMES[a.correction]}`}</T>{a.runs.map((v, k) => <Mark key={k} x={X(v)} y={y + 2} size={1.9} shape={SHAPE[a.correction]} c={c} hollow />)}
              <L plain c={ink.text} sw={2.6} p={[[X(a.middle), y - 4], [X(a.middle), y + 8]]} /></g>; })}
          <T x={E / 2} y={bottom + 27} c={ink.muted}>score of a run (evaluation return)</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one mark: one run', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'upright bar: middle of the 40 runs', line: true, c: ink.text }]} />
  </Figure>;
}
export function RatesFigure() {
  const { data, error } = useSaved('runs-summary.json');
  if (!data) return <Waiting error={error} what="saved runs" />;
  return <Figure id="imp-rates"><div className="imp-pair">{[32, 128].map(lag => { const arms = data.tuning.filter(a => a.lag === lag), rates = arms[0].rates;
    return <div key={lag}><p className="imp-name">Lag {lag}: score at each step size</p>
      <Canvas label={`Lag ${lag}. ${arms.map(a => `${NAMES[a.correction]}: ${a.scores.map((v, i) => `${v.toFixed(0)} at ${rates[i]}`).join(', ')}`).join('; ')}.`} max={300} height={156}>
        {E => { const left = 30, X = i => left + 12 + i / (rates.length - 1) * (E - left - 32), Y = v => 8 + (400 - v) / 400 * 108;
          return <g>{[0, 100, 200, 300, 400].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [E - 4, Y(v)]]} /><T x={left - 4} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
            {arms.map(a => <g key={a.correction}><L plain c={ink[a.correction]} sw={1.8} p={a.scores.map((v, i) => [X(i), Y(v)])} />{a.scores.map((v, i) => <Mark key={i} x={X(i)} y={Y(v)} size={3.6} shape={SHAPE[a.correction]} c={ink[a.correction]} />)}</g>)}
            {rates.map((v, i) => <T key={v} x={X(i)} y={132} c={ink.muted}>{String(v).replace('0.', '.')}</T>)}<T x={(left + E) / 2} y={149} c={ink.muted}>step size, about ×3 each</T></g>; }}
      </Canvas></div>; })}</div>
    <Key items={Object.keys(NAMES).map(k => ({ name: NAMES[k], shape: SHAPE[k], c: ink[k] }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9: more poles at once */

export function PolesFigure() {
  const { data, error } = useSaved('runs-summary.json');
  if (!data) return <Waiting error={error} what="saved runs" />;
  const panels = [['Steps of the world until the first good check', v => v / 1000, 'thousand steps', 210, [0, 50, 100, 150, 200]], ['The same runs on the simulated clock', (v, a) => v / a.speed / 1000, 'simulated seconds', 14, [0, 5, 10]]];
  return <Figure id="imp-poles">{panels.map(([title, f, unit, top, ticks]) => <div key={unit}><p className="imp-name">{title}</p>
    <Canvas label={`${title}, in ${unit}. ${data.poles.map(a => `${a.poles} poles: from ${num(f(Math.min(...a.steps), a), 1)} to ${num(f(Math.max(...a.steps), a), 1)}`).join('; ')}.`} max={440} height={122}>
      {E => { const X = v => 66 + v / top * (E - 82);
        return <g>{ticks.map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[X(v), 2], [X(v), 90]]} /><T x={X(v)} y={102} c={ink.muted}>{v}</T></g>)}
          {data.poles.map((a, i) => { const y = 16 + i * 29, seen = {};
            return <g key={a.poles}><T x={2} y={y + 3} a="start" c={ink.text}>{a.poles} poles</T>{[...a.steps].sort((p, q) => p - q).map((v, k) => { seen[v] = (seen[v] ?? 0) + 1; const n = seen[v] - 1, side = n % 2 ? 1 : -1;
              return <C key={k} x={X(f(v, a))} y={y + side * Math.ceil(n / 2) * 2.6} r={1.9} c={v === 204800 ? ink.wait : ink.fresh} fill={ink.ground} />; })}</g>; })}
          <T x={(66 + E) / 2} y={118} c={ink.muted}>{unit}</T></g>; }}
    </Canvas></div>)}
    <Key items={[{ name: 'one run', shape: 'circle', c: ink.fresh, hollow: true }, { name: 'one run that never got there, drawn at the end of its budget', shape: 'circle', c: ink.wait, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10: where the policy runs */

const LAYOUTS = [
  ['The policy sits with the actors (IMPALA)', ['world', 'policy copy'], ['learner'], 'pieces', 'weights'],
  ['The policy sits with the learner (SEED RL)', ['world'], ['policy', 'learner'], 'observations', 'actions'],
  ['Everything on one device (Anakin)', null, ['world', 'policy', 'learner'], null, null],
];
export function LayoutFigure() {
  return <Figure id="imp-layouts">{LAYOUTS.map(([title, left, right, out, back]) => <div key={title}><p className="imp-name">{title}</p>
    <Canvas label={left ? `${title}. Actors' machines hold ${left.join(' and ')}; the learner's device holds ${right.join(' and ')}. To the learner go ${out}, back come ${back}.` : `${title}. One device holds ${right.join(', ')}. Nothing crosses a border.`} max={400} height={left ? 78 : 44}>
      {E => { const w = 74, tall = left ? 70 : 36;
        return left ? <g>
          <R x={3} y={4} w={w} h={tall} c={ink.old} fill={ink.old} o={0.08} />{left.map((v, i) => <T key={v} x={3 + w / 2} y={42.5 + (i - (left.length - 1) / 2) * 18} c={ink.text}>{v}</T>)}
          <R x={E - w - 3} y={4} w={w} h={tall} c={ink.fresh} fill={ink.fresh} o={0.08} />{right.map((v, i) => <T key={v} x={E - 3 - w / 2} y={42.5 + (i - (right.length - 1) / 2) * 18} c={ink.text}>{v}</T>)}
          <L c={ink.old} p={[[w + 7, 30], [E - w - 7, 30]]} /><T x={E / 2} y={24} c={ink.old}>{out}</T><L c={ink.fresh} p={[[E - w - 7, 50], [w + 7, 50]]} /><T x={E / 2} y={64} c={ink.fresh}>{back}</T></g>
          : <g><R x={3} y={4} w={E - 6} h={tall} c={ink.fresh} fill={ink.fresh} o={0.08} />{right.map((v, i) => <T key={v} x={E * (i + 0.5) / 3} y={26} c={ink.text}>{v}</T>)}</g>; }}
    </Canvas></div>)}
    <Key items={[{ name: 'machines of the actors, usually processors', shape: 'square', c: ink.old, hollow: true }, { name: 'the learner’s device: graphics card or TPU', shape: 'square', c: ink.fresh, hollow: true }]} />
  </Figure>;
}

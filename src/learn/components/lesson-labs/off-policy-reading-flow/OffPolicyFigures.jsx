import { Axis, C, Canvas, Figure, Key, L, Mark, R, T, box, dark, hue, num } from './OffPolicyShared.jsx';
import { LONG_LOGS, TRUTH, oneLog, ordinaryExact, weightedExact } from '../../../data/off-policy-models.js';

/* Drawings of the off-policy lesson, in reading order. */

const State = ({ x, y, name, r = 17 }) => <g><C x={x} y={y} r={r} c={hue.text} fill={name === 'good' ? '#26241f' : '#0f0f0f'} /><T x={x} y={y + 3.6} c="#fff">{name}</T></g>;

/* ------------------------------------------------------------ section 1 */

export function PumpFigure() {
  const rows = [
    { y: 48, from: 0, action: 'run', reward: '+4', to: [['good', 34, '1/2'], ['worn', 70, '1/2']] },
    { y: 110, from: 0, action: 'service', reward: '−1', to: [['good', 110]] },
    { y: 158, from: 1, action: 'run', reward: '+1', to: [['worn', 158]] },
    { y: 202, from: 1, action: 'service', reward: '−1', to: [['good', 202]] },
  ];
  const start = [79, 180];
  return <Figure id="ofp-pump">
    <Canvas label="The pump from one morning to the next. A good pump that is run earns 4 and is then good or worn, half of the time each. A good pump that is serviced costs 1 and stays good. A worn pump that is run earns 1 and stays worn. A worn pump that is serviced costs 1 and is good again." max={330} height={222}>
      {E => { const knot = E * 0.66, end = E - 19;
        return <g>
          <T x={0} y={12} a="start" c={hue.muted}>this morning</T><T x={E} y={12} a="end" c={hue.muted}>next</T>
          {rows.map(row => <g key={row.y}>
            <L plain c={hue[row.action]} sw={2.4} p={[[38, start[row.from]], [47, row.y], [knot, row.y]]} />
            <R x={knot - 3.5} y={row.y - 3.5} w={7} h={7} r={0} c={hue[row.action]} fill={hue[row.action]} />
            <T x={49} y={row.y - 6} a="start" c={hue[row.action]}>{row.action} {row.reward}</T>
            {row.to.map(([name, y, chance]) => <g key={y}><L c={hue[row.action]} sw={1.8} p={[[knot + 4, row.y], [end - 18, y]]} />
              {chance && <T x={(knot + end) / 2 - 16} y={y < row.y ? row.y - 15 : row.y + 22} c={hue.text}>{chance}</T>}<State x={end} y={y} name={name} r={15} /></g>)}
          </g>)}
          <State x={20} y={start[0]} name="good" /><State x={20} y={start[1]} name="worn" />
          <L plain c={hue.axis} sw={1} dash="3 4" p={[[0, 134], [E, 134]]} />
        </g>; }}
    </Canvas>
  </Figure>;
}

export function PoliciesFigure() {
  const rows = [['Good pump', 'log', 0.5, '1/2', '1/2'], ['', 'new', 0.8, '4/5', '1/5'], ['Worn pump', 'log', 0.75, '3/4', '1/4'], ['', 'new', 0.25, '1/4', '3/4']];
  return <Figure id="ofp-policies">
    <Canvas label="Two policies. With a good pump the log's policy runs half of the time and the new policy four times in five. With a worn pump the log's policy runs three times in four and the new policy once in four." max={340} height={142}>
      {E => { const left = 32, w = E - left - 1;
        return <g>{rows.map(([title, who, run, a, b], i) => { const y = 16 + i * 26 + (i > 1 ? 18 : 0), solid = who === 'new';
          return <g key={i}>{title && <T x={0} y={y - 5} a="start" c="#fff">{title}</T>}
            <T x={0} y={y + 13} a="start">{who}</T>
            <R x={left} y={y} w={w * run} h={19} r={0} c={hue.run} fill={solid ? hue.run : '#0f0f0f'} />
            <R x={left + w * run} y={y} w={w * (1 - run)} h={19} r={0} c={hue.service} fill={solid ? hue.service : '#0f0f0f'} />
            <T x={left + w * run / 2} y={y + 13} c={solid ? '#0a0a0a' : hue.run} halo={solid ? 0.01 : undefined} b>{a}</T>
            <T x={left + w * (1 + run) / 2} y={y + 13} c={solid ? '#0a0a0a' : hue.service} halo={solid ? 0.01 : undefined} b>{b}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'run', line: true, c: hue.run }, { name: 'service', line: true, c: hue.service }]} />
  </Figure>;
}

/** The five episodes printed by off_policy_estimators.py. */
const FIVE = [
  ['good service −1', 'good run +4', 'worn service −1', '2'], ['good service −1', 'good service −1', 'good run +4', '2'],
  ['good run +4', 'good service −1', 'good service −1', '2'], ['good service −1', 'good service −1', 'good service −1', '−3'],
  ['good run +4', 'good run +4', 'good service −1', '7'],
];
export function LogFigure() {
  return <Figure id="ofp-log">
    <Canvas label={`Five episodes from the log. ${FIVE.map(e => e.slice(0, 3).join(', then ') + `, total ${e[3]}`).join('. ')}.`} max={340} height={5 * 37 + 16}>
      {E => { const w = (E - 30) / 3;
        return <g>{['morning 1', '2', '3'].map((name, j) => <T key={name} x={j * w + (j ? w / 2 : 0)} y={12} a={j ? 'middle' : 'start'} c={hue.muted}>{name}</T>)}<T x={E} y={12} a="end" c={hue.muted}>G</T>
          {FIVE.map((e, i) => <g key={i}>{e.slice(0, 3).map((cell, j) => { const [state, action, reward] = cell.split(' '), y = 19 + i * 37;
            return <g key={j}><R x={j * w + 1} y={y} w={w - 5} h={32} c={hue[action]} fill={dark[action]} />
              <T x={j * w + w / 2 - 1.5} y={y + 12} c="#fff">{state}</T><T x={j * w + w / 2 - 1.5} y={y + 26.5} c={hue[action]}>{action === 'run' ? 'run' : 'serv.'} {reward}</T></g>; })}
            <T x={E} y={19 + i * 37 + 20} a="end" c="#fff" b>{e[3]}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function EpisodeFigure() {
  const parts = [['run', '4/5', '1/2', '1.6'], [null, '1/2', '1/2', ''], ['service', '3/4', '1/4', '3'], [null, '1', '1', ''], ['run', '4/5', '1/2', '1.6']];
  return <Figure id="ofp-episode">
    <Canvas label="One logged episode: run while good, service while worn, run while good. The chance under the new policy is four fifths, times one half for the wear, times three quarters, times one for the repair, times four fifths. Under the log's policy it is one half, times one half, times one quarter, times one, times one half. The wear and repair chances are the same above and below, so they cancel. What is left is 1.6 times 3 times 1.6, which is 7.68." max={330} height={150}>
      {E => { const left = 36, w = (E - left) / 5, X = i => left + w * (i + 0.5);
        return <g>
          {[[0, 'good'], [2, 'worn'], [4, 'good']].map(([i, name]) => <State key={i} x={X(i)} y={18} name={name} r={16} />)}
          {[0, 2].map(i => <L key={i} c={hue[parts[i][0]]} sw={2} p={[[X(i) + 17, 18], [X(i + 2) - 17, 18]]} />)}
          {parts.map(([action], i) => action && <T key={i} x={X(i)} y={47} c={hue[action]}>{action === 'run' ? 'run' : 'serv.'}</T>)}
          <T x={0} y={70} a="start">new</T><T x={0} y={98} a="start">log</T><T x={0} y={125} a="start">ratio</T>
          {parts.map(([action, top, bottom, ratio], i) => <g key={i}>
            <T x={X(i)} y={70} c={action ? '#fff' : hue.muted} b={!!action}>{top}</T><T x={X(i)} y={98} c={action ? '#fff' : hue.muted} b={!!action}>{bottom}</T>
            <L plain c={hue.line} sw={1.2} p={[[X(i) - 11, 80], [X(i) + 11, 80]]} />
            {!action && <g><L plain c={hue.ordinary} sw={1.4} p={[[X(i) - 12, 71], [X(i) + 12, 61]]} /><L plain c={hue.ordinary} sw={1.4} p={[[X(i) - 12, 99], [X(i) + 12, 89]]} /></g>}
            {ratio && <T x={X(i)} y={125} c={hue[action]} b>{ratio}</T>}</g>)}
          {[1, 3].map(i => <T key={i} x={X(i)} y={125}>×</T>)}
          <T x={E} y={146} a="end" c="#fff" b>W = 7.68</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'struck out: the pump’s own chances, equal on both sides', line: true, c: hue.ordinary }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function TwoWorldsFigure() {
  const worlds = [['World A', '−1', 'good', '6.41'], ['World B', '−6', 'worn', '1.46']];
  return <Figure id="ofp-two-worlds">
    <Canvas label="In the log a worn pump was always run and never serviced. World A: service costs 1 and repairs the pump; the new policy is worth 6.41. World B: service costs 6 and the pump stays worn; the new policy is worth 1.46. Both worlds produce the same log, with an average of 4.16." max={330} height={196}>
      {E => <g>
        <T x={0} y={12} a="start" c="#fff">In the log</T>
        <State x={20} y={42} name="worn" /><L c={hue.run} sw={2.4} p={[[38, 42], [E - 38, 42]]} /><T x={E / 2} y={36} c={hue.run}>run +1, every time</T><State x={E - 19} y={42} name="worn" />
        {worlds.map(([name, cost, to, worth], i) => { const y = 84 + i * 62; return <g key={name}>
          <T x={0} y={y - 6} a="start" c="#fff">{name}</T><T x={E} y={y - 6} a="end" c="#fff">new policy: {worth}</T>
          <State x={20} y={y + 19} name="worn" /><L c={hue.service} sw={2.2} dash="5 4" p={[[38, y + 19], [E - 38, y + 19]]} /><T x={E / 2} y={y + 13} c={hue.service}>service {cost}</T><T x={E / 2} y={y + 34} c={hue.ordinary}>not in the log</T><State x={E - 19} y={y + 19} name={to} /></g>; })}
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const GRID = [...new Set(Array.from({ length: 40 }, (_, i) => Math.round(200 ** (i / 39))))];
const curve = f => GRID.map(N => [N, f(N)]);
const CURVES = { ordinary: curve(ordinaryExact), weighted: curve(N => weightedExact(N)) };
export function BiasFigure() {
  return <Figure id="ofp-bias">
    <Canvas label="Exact average and spread of both estimates against the number of episodes, from 1 to 200. The ordinary average is always 6.41, with a spread of 13.6 at one episode and 0.96 at 200. The weighted average starts at 3.875 and rises to 6.39, with a spread of 3.6 at one episode and 0.35 at 200." max={350} height={262}>
      {E => ['ordinary', 'weighted'].map((name, i) => { const b = box(0, Math.log(200), -8, 20, 24, E - 6, 18 + i * 118, 112 + i * 118), x = N => b.X(Math.log(N)), rows = CURVES[name];
        return <g key={name}>
          <T x={b.right} y={b.top + 2} a="end" c={hue[name]}>{name}</T>
          <L plain close c="none" sw={0} fill={hue[name]} o={0.25} p={[...rows.map(([N, r]) => [x(N), b.Y(r.mean + r.spread)]), ...[...rows].reverse().map(([N, r]) => [x(N), b.Y(r.mean - r.spread)])]} />
          <L plain c={hue.truth} sw={1.4} dash="5 4" p={[[b.left, b.Y(TRUTH)], [b.right, b.Y(TRUTH)]]} />
          <L plain c={hue[name]} sw={2.4} p={rows.map(([N, r]) => [x(N), b.Y(r.mean)])} />
          {[0, 10, 20].map(v => <T key={v} x={b.left - 5} y={b.Y(v) + 3.5} a="end" c={hue.muted}>{v}</T>)}
          <L plain c={hue.axis} sw={1} p={[[b.left, b.top], [b.left, b.bottom]]} /><L plain c={hue.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
          {i === 1 && <g>{[1, 5, 20, 100].map(N => <g key={N}><L plain c={hue.axis} sw={1} p={[[x(N), b.bottom], [x(N), b.bottom + 3]]} /><T x={x(N)} y={b.bottom + 14} c={hue.muted}>{N}</T></g>)}<T x={b.right} y={b.bottom + 28} a="end" c={hue.muted}>episodes in the log</T></g>}
        </g>; })}
    </Canvas>
    <Key items={[{ name: 'average estimate, with one spread either way', line: true, c: hue.text }, { name: 'true value 6.41', line: true, dash: '5 4', c: hue.truth }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const TWENTY = oneLog(20, 7);
const essOf = ratios => ratios.reduce((a, b) => a + b, 0) ** 2 / ratios.reduce((a, b) => a + b * b, 0);
export const TWENTY_ESS = essOf(TWENTY);
export function RatiosFigure() {
  return <Figure id="ofp-ratios">
    <Canvas label={`Two logs drawn as bars, one bar per episode, bar height the episode's ratio. Upper log: twenty pump episodes with ratios ${TWENTY.map(r => num(r, 2)).join(', ')}; effective sample size ${num(TWENTY_ESS, 1)} of 20. Lower log: fifty one-step episodes that never contain the rare action; every ratio is 0.505; effective sample size 50 of 50.`} max={350} height={208}>
      {E => { const w = E / 20, v = E / 50;
        return <g>
          <T x={0} y={12} a="start" c="#fff">Pump log</T><T x={E} y={12} a="end">worth {num(TWENTY_ESS, 1)} of 20</T>
          <L plain c={hue.axis} sw={1} p={[[0, 104], [E, 104]]} />
          {TWENTY.map((r, i) => <R key={i} x={i * w + 1} y={104 - r * 10.5} w={w - 2.5} h={r * 10.5} r={0} c={hue.weighted} sw={0.8} fill={dark.weighted} />)}
          <T x={0} y={133} a="start" c="#fff">Rare action missing</T><T x={E} y={148} a="end">“worth 50 of 50”</T>
          <L plain c={hue.axis} sw={1} p={[[0, 200], [E, 200]]} />
          {Array.from({ length: 50 }, (_, i) => <R key={i} x={i * v + 0.6} y={200 - 0.505 * 40} w={v - 1.4} h={0.505 * 40} r={0} c={hue.weighted} sw={0.8} fill={dark.weighted} />)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function TriangleFigure() {
  const ratios = ['1.6', '3', '1.6'], rows = [['+4', '6.4'], ['−1', '−4.8'], ['+4', '30.72']], kind = ['run', 'service', 'run'];
  return <Figure id="ofp-triangle">
    <Canvas label="Which ratios each reward carries, for the episode run, service, run. The first reward, 4, needs only the first ratio, 1.6, and contributes 6.4. The second, minus 1, needs 1.6 and 3 and contributes minus 4.8. The third, 4, needs all three and contributes 30.72. The sum is 32.32." max={330} height={160}>
      {E => { const left = 34, w = (E - left - 46) / 3;
        return <g>
          <T x={0} y={12} a="start" c={hue.muted}>reward</T>{[1, 2, 3].map((d, j) => <T key={d} x={left + w * (j + 0.5) + (j ? 0 : 8)} y={12} c={hue.muted}>{j ? d : 'morning 1'}</T>)}
          {rows.map(([reward, result], i) => { const y = 21 + i * 38; return <g key={i}>
            <T x={2} y={y + 18} a="start" c="#fff" b>{reward}</T>
            {ratios.map((r, j) => <g key={j}><R x={left + j * w + 2} y={y} w={w - 5} h={28} c={j <= i ? hue[kind[j]] : hue.axis} dash={j <= i ? undefined : '3 4'} fill={j <= i ? dark[kind[j]] : 'none'} />
              {j <= i && <T x={left + (j + 0.5) * w} y={y + 18} c={hue[kind[j]]}>{r}</T>}</g>)}
            <T x={E} y={y + 18} a="end" c="#fff">{result}</T></g>; })}
          <L plain c={hue.line} sw={1.2} p={[[E - 46, 134], [E, 134]]} /><T x={E} y={151} a="end" c="#fff" b>sum 32.32</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'dashed: a later choice, left out', shape: 'square', hollow: true, c: hue.axis }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function LongLogsFigure() {
  return <Figure id="ofp-long-logs">
    <Canvas label={`Ordinary estimates from 400 logs for each size; true value 5. ${[0.9, 0.5].map(p => `Crew runs with chance ${p}: ` + LONG_LOGS.sizes.map((N, i) => `${N} episodes, median ${LONG_LOGS[p][i][1]}, 5 to 95 percent ${LONG_LOGS[p][i][0]} to ${LONG_LOGS[p][i][2]}`).join('; ')).join('. ')}.`} max={350} height={286}>
      {E => { const b = box(0, 12, 0, 1, 50, E - 8, 0, 254);
        return <g>
          {[0.9, 0.5].map((p, g) => <g key={p}><T x={0} y={11 + g * 128} a="start" c="#fff">crew runs with chance {p}</T><T x={0} y={27 + g * 128} a="start" c={hue.muted}>episodes</T>
            {LONG_LOGS.sizes.map((N, i) => { const [lo, mid, hi] = LONG_LOGS[p][i], y = 44 + g * 128 + i * 21; return <g key={N}><T x={44} y={y + 3.5} a="end">{N.toLocaleString('en-US')}</T>
              <L plain c={hue.ordinary} sw={2.6} p={[[b.X(lo), y], [b.X(hi), y]]} /><Mark x={b.X(mid)} y={y} c={hue.ordinary} size={3.6} /></g>; })}</g>)}
          {[[32, 118], [160, 254]].map(([a, z]) => <L key={a} plain c={hue.truth} sw={1.3} dash="5 4" p={[[b.X(5), a], [b.X(5), z]]} />)}
          <Axis b={b} ticks={[0, 5, 10]} label="estimate" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'middle of 400 logs, and the range of 90% of them', shape: 'circle', c: hue.ordinary }, { name: 'true value 5', line: true, dash: '5 4', c: hue.truth }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function CorrectionFigure() {
  const rows = [['morning 3', 3, 3, 'guess 3, no surprise', 'run'], ['morning 2', -1, 11, 'guess −1, 3 × (+4)', 'service'], ['morning 1', 9, 13.8, 'guess 9, 1.6 × (+3)', 'run']];
  return <Figure id="ofp-correction">
    <Canvas label="Correcting a guess on the episode run, service, run, from the last morning backwards. Morning 3: the guess is 3 and nothing surprising happens. Morning 2: the guess is minus 1, the surprise is plus 4, the ratio 3, and the result 11. Morning 1: the guess is 9, the surprise plus 3, the ratio 1.6, and the result 13.8." max={350} height={156}>
      {E => { const b = box(-2, 15, 0, 1, 8, E - 8, 0, 122);
        return <g>{rows.map(([day, from, to, text, action], i) => { const y = 32 + i * 40; return <g key={day}>
          <T x={0} y={y - 14} a="start" c="#fff">{day}</T><T x={E} y={y - 14} a="end">{text}</T>
          {to !== from && <L c={hue[action]} sw={2.6} p={[[b.X(from), y], [b.X(to) - 4, y]]} />}
          <Mark x={b.X(from)} y={y} c={hue.text} size={4} hollow /><Mark x={b.X(to)} y={y} c={hue[action]} size={3.4} /></g>; })}
          <Axis b={b} ticks={[0, 5, 10, 15]} label="value from that morning on" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'guess', shape: 'circle', hollow: true, c: hue.text }, { name: 'corrected with the log', shape: 'circle', c: hue.run }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function TargetsFigure() {
  const word = { given: hue.text, sampled: hue.ordinary, computed: hue.weighted };
  const Act = ({ x, y, tag, up = false }) => <g><R x={x - 7} y={y - 7} w={14} h={14} r={0} c={word[tag]} fill={tag === 'given' ? '#26241f' : tag === 'sampled' ? dark.ordinary : dark.weighted} sw={2.2} /><T x={x} y={up ? y - 13 : y + 21} c={word[tag]}>{tag}</T></g>;
  const Node = ({ x, y }) => <C x={x} y={y} r={7} c={hue.text} fill="#0f0f0f" />;
  return <Figure id="ofp-targets">
    <Canvas label="Three learning targets as chains of states and actions. First, the value of a state after one step: the action is sampled, so a ratio is needed. Second, the best value of an action after one step: the first action is given and the next is computed, so no ratio is needed. Third, the value of an action after two steps: the first action is given, the second is sampled, so its ratio is needed." max={340} height={274}>
      {E => { const x = f => 12 + f * (E - 24), line = (y, a, b, ga = 8, gb = 8) => <L c={hue.line} sw={1.6} p={[[x(a) + ga, y], [x(b) - gb, y]]} />;
        return <g>
          <T x={0} y={12} a="start" c="#fff">Value of a state, one step</T>
          <Node x={x(0)} y={36} />{line(36, 0, 0.3)}<Act x={x(0.3)} y={36} tag="sampled" />{line(36, 0.3, 0.6)}<Node x={x(0.6)} y={36} />
          <T x={E} y={40} a="end" c={hue.ordinary}>ratio</T>
          <T x={0} y={90} a="start" c="#fff">Best action value, one step</T>
          <Act x={x(0.06)} y={142} tag="given" />{line(142, 0.06, 0.36)}<Node x={x(0.36)} y={142} />
          <L c={hue.line} sw={1.6} p={[[x(0.36) + 7, 138], [x(0.66) - 8, 126]]} /><L c={hue.line} sw={1.6} p={[[x(0.36) + 7, 146], [x(0.66) - 8, 158]]} />
          <Act x={x(0.66)} y={124} tag="computed" up /><R x={x(0.66) - 7} y={153} w={14} h={14} r={0} c={hue.weighted} fill={dark.weighted} sw={2.2} />
          <T x={E} y={146} a="end" c={hue.weighted}>none</T>
          <T x={0} y={198} a="start" c="#fff">Action value, two steps</T>
          <Act x={x(0.06)} y={224} tag="given" />{line(224, 0.06, 0.32)}<Node x={x(0.32)} y={224} />{line(224, 0.32, 0.55)}<Act x={x(0.55)} y={224} tag="sampled" />{line(224, 0.55, 0.78)}<Node x={x(0.78)} y={224} />
          <T x={E} y={266} a="end" c={hue.ordinary}>ratio for the second action</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'state', shape: 'circle', hollow: true, c: hue.text }, { name: 'action', shape: 'square', hollow: true, c: hue.text }]} />
  </Figure>;
}

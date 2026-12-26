import { Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink } from './LoptShared.jsx';
import data from '../../../data/learned-opt-results.js';

/* Drawings of the lesson Learned Optimizers & Learning to Optimize. Every one fits the narrowest column (236 units). */

export const scale = (from, to, a, b) => v => a + (v - from) / (to - from) * (b - a);
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
/** Drift: sharp is amber, flat is blue, in tune is dark. */
const shade = v => mix([32, 30, 27], v > 0 ? [240, 198, 100] : [138, 180, 248], Math.min(1, Math.abs(v) / 2.2));

export function MapsFigure() {
  return <Figure id="maps"><Canvas label={`Drift maps of three pianos, warmth to the right and dampness upward. Above, the invented drift; below, what a small network knows after 100 turns. The networks' errors are ${data.maps.error.map(v => fixed(v, 3)).join(', ')}.`} height={182} max={300}>
    {E => { const cell = 7, wide = 9 * cell, step = (E - 4 - wide) / 2; return <g>{['true', 'learned'].map((kind, row) => data.maps[kind].map((map, i) => <g key={kind + i}>
      {map.map((v, k) => <R key={k} x={2 + i * step + (k % 9) * cell} y={14 + row * 88 + (8 - Math.floor(k / 9)) * cell} w={cell} h={cell} r={0} sw={0} c="none" fill={shade(v)} />)}
      {row === 0 && <T x={2 + i * step} y={10} a="start">{`piano ${i + 1}`}</T>}
    </g>))}<T x={2} y={98} a="start">after 100 turns</T><T x={2} y={179} a="start">warmth → , dampness ↑</T></g>; }}
  </Canvas><Key items={[{ name: 'too high', shape: 'square', c: 'rgb(240,198,100)' }, { name: 'too low', shape: 'square', c: 'rgb(138,180,248)' }]} />
  <p className="lopt-caption-note">Upper row: how far each piano really drifts. Lower row: what its network has learned. Dark means in tune.</p></Figure>;
}

export function LoopsFigure() {
  return <Figure id="loops"><Canvas label="One training is a row of turns. The rule, a box with its numbers theta, acts in every turn. The end score sends an arrow back to the rule." height={128} max={300}>
    {E => { const w = 40, xs = [2, 62, E - 116], end = E - 52; return <g>
      {['turn 1', 'turn 2', 'turn J'].map((name, i) => <g key={name}><R x={xs[i]} y={10} w={w + 6} h={26} c={ink.line} /><T x={xs[i] + 23} y={26.5}>{name}</T></g>)}
      <L c={ink.line} p={[[49, 23], [61, 23]]} /><L c={ink.line} dash="2 3" p={[[109, 23], [xs[2] - 1, 23]]} /><L c={ink.line} p={[[xs[2] + 47, 23], [end - 1, 23]]} />
      <R x={end} y={6} w={50} h={34} c={ink.plain} /><T x={end + 25} y={20} c={ink.text}>end</T><T x={end + 25} y={32} c={ink.text}>score</T>
      <R x={16} y={84} w={E - 90} h={28} c={ink.network} sw={2.2} /><T x={16 + (E - 90) / 2} y={101.5} c={ink.network} b>rule, numbers θ</T>
      {xs.map(x => <L key={x} c={ink.network} p={[[x + 23, 83], [x + 23, 38]]} />)}
      <L c={ink.plain} dash="5 4" p={[[end + 25, 41], [end + 25, 98], [E - 72, 98]]} /><T x={E - 2} y={122} a="end">outer loop</T></g>; }}
  </Canvas><p className="lopt-caption-note">Solid arrows: one training, the inner loop. Dashed return: the outer loop changes θ, so that the next training ends better.</p></Figure>;
}

export function UnrollFigure() {
  return <Figure id="unroll"><Canvas label="The errors 1, .5 and .15 in a row, with the slopes 1 and .5 below. Each slope moves the pin by minus p times the slope, the first slope also moves the second turn by minus q. The arrow from the error .5 to the second slope is dashed: it is the one that is often dropped." height={128} max={290}>
    {E => { const x = [26, E / 2, E - 26], box = (cx, y, value, c) => <g><R x={cx - 21} y={y} w={42} h={24} c={c} /><T x={cx} y={y + 15.5} c={ink.text} b>{value}</T></g>; return <g>
      {box(x[0], 16, '1', ink.line)}{box(x[1], 16, '.5', ink.line)}{box(x[2], 16, '.15', ink.line)}
      {box(x[0], 88, '1', ink.schedule)}{box(x[1], 88, '.5', ink.schedule)}
      <T x={2} y={10} a="start">error</T><T x={2} y={125} a="start">slope heard</T>
      <L c={ink.line} p={[[x[0] + 22, 28], [x[1] - 22, 28]]} /><L c={ink.line} p={[[x[1] + 22, 28], [x[2] - 22, 28]]} />
      <L c={ink.line} p={[[x[0], 41], [x[0], 87]]} /><L c={ink.greedy} dash="5 4" sw={2.2} p={[[x[1], 41], [x[1], 87]]} />
      <L c={ink.blocks} p={[[x[0] + 22, 92], [x[1] - 20, 41]]} /><L c={ink.blocks} p={[[x[1] + 22, 92], [x[2] - 20, 41]]} />
      <L c={ink.network} p={[[x[0] + 22, 104], [x[1] - 34, 118], [x[1] + 40, 118], [x[2], 41]]} />
      <T x={(x[0] + x[1]) / 2 - 8} y={62} c={ink.blocks}>−p</T><T x={(x[1] + x[2]) / 2 - 4} y={62} c={ink.blocks}>−p</T><T x={x[2] - 4} y={106} c={ink.network}>−q</T></g>; }}
  </Canvas><p className="lopt-caption-note">p = .5, q = .1. The dashed arrow says: a larger p changes the first error, and so also the second slope.</p></Figure>;
}

const CURVES = [['schedule', 'best sequence for turn 50', ink.schedule], ['greedy', 'greedy: best for the next score', ink.greedy, '6 3'], ['fixed', 'best single step', ink.plain, '2 4']];
export function PinsFigure() {
  return <Figure id="pins"><Canvas label={`Two panels over 50 turns. Score: greedy falls fastest at first and ends at ${fixed(data.pins.greedy[50], 3)}; the best sequence lags and ends at ${fixed(data.pins.schedule[50], 4)}; the best single step ends at ${fixed(data.pins.fixed[50][1], 3)}. Steps: the best sequence stays at 1.9 for a long time, greedy falls below .4 within six turns.`} height={262} max={330}>
    {E => { const x = scale(0, 50, 34, E - 8), log = v => Math.log10(v), y = scale(-2.2, 0.35, 118, 12), z = scale(0, 2, 226, 146); return <g>
      <T x={2} y={11} a="start">score</T>{[[1, '1'], [0.1, '.1'], [0.01, '.01']].map(([v, t]) => <g key={t}><L plain c={ink.axis} sw={0.7} p={[[34, y(log(v))], [E - 8, y(log(v))]]} /><T x={30} y={y(log(v)) + 3.5} a="end">{t}</T></g>)}
      <T x={2} y={133} a="start">step</T>{[0, 1, 2].map(v => <g key={v}><L plain c={ink.axis} sw={0.7} p={[[34, z(v)], [E - 8, z(v)]]} /><T x={30} y={z(v) + 3.5} a="end">{v}</T></g>)}
      {CURVES.map(([key, , c, dash]) => <g key={key}><L plain c={c} sw={2.2} dash={dash} p={data.curves[key].score.map((v, t) => [x(t), y(log(v))])} /><L plain c={c} sw={2.2} dash={dash} p={data.curves[key].steps.map((v, t) => [x(t + 1), z(v)])} /></g>)}
      {[0, 10, 20, 30, 40, 50].map(t => <T key={t} x={Math.min(x(t), E - 10)} y={242}>{t}</T>)}<T x={x(25)} y={257}>turns</T></g>; }}
  </Canvas><Key items={CURVES.map(([, name, c, dash]) => ({ name, c, dash, line: true }))} /></Figure>;
}

export function ValleyFigure() {
  const { steps } = data.valley;
  return <Figure id="valley"><Canvas label="Height where the walk ends, against the step from .03 to .055. After 5 turns a smooth curve. After 20 and 100 turns the curve jumps near step .0437; after 100 turns it is flat at 0 on one side and flat at −3.1 on the other." height={272} max={320}>
    {E => { const x = scale(0.03, 0.055, 32, E - 8); return <g>{[5, 20, 100].map((J, i) => { const top = 12 + i * 78, y = scale(-4, 9, top + 60, top), rows = data.valley[J].map((v, k) => [x(steps[k]), y(v)]);
      const cut = rows.findIndex((r, k) => k && Math.abs(data.valley[J][k] - data.valley[J][k - 1]) > 2.5);
      return <g key={J}>{[0, 5].map(v => <g key={v}><L plain c={ink.axis} sw={0.7} p={[[32, y(v)], [E - 8, y(v)]]} /><T x={28} y={y(v) + 3.5} a="end">{v}</T></g>)}
        {(cut > 0 ? [rows.slice(0, cut), rows.slice(cut)] : [rows]).map((part, k) => <L key={k} plain c={ink.blocks} sw={2.2} p={part} />)}
        {cut > 0 && <L plain c={ink.greedy} sw={1.4} dash="2 3" p={[rows[cut - 1], rows[cut]]} />}<T x={36} y={top + 2} a="start" c={ink.text} b>{`${J} turns`}</T></g>; })}
      {[0.03, 0.04, 0.05].map(v => <T key={v} x={x(v)} y={250}>{fixed(v, 2).slice(1)}</T>)}<T x={E / 2} y={266}>step</T></g>; }}
  </Canvas><p className="lopt-caption-note">Vertical: the height where the walk ends. Dotted red: a jump, there is no slope.</p></Figure>;
}

export function WindowsFigure() {
  const lanes = [['truncated', ink.greedy, ['ε₁', 'ε₂', 'ε₃'], false], ['persistent', ink.schedule, ['ε₁', 'ε₁+ε₂', 'ε₁+ε₂+ε₃'], true]];
  return <Figure id="windows"><Canvas label="Three windows of one training with a mirrored pair. Truncated: both lanes start again from the held middle in every window, and each window's difference is multiplied by its own draw. Persistent: the lanes run on, and the differences are multiplied by the sum of all draws so far." height={200} max={300}>
    {E => { const w = (E - 8) / 3; return <g>{lanes.map(([name, c, labels, keep], i) => { const top = 16 + i * 98, mid = top + 30; return <g key={name}>
      <T x={4} y={top - 5} a="start" c={c} b>{name}</T><L plain c={ink.axis} dash="2 3" p={[[4, mid], [E - 4, mid]]} />
      {[0, 1, 2].map(k => { const a = 4 + k * w, b = a + w - 2, from = keep ? k * 8 : 0, to = keep ? (k + 1) * 8 : 11; return <g key={k}>
        {[-1, 1].map(s => <L key={s} plain c={c} sw={2.2} p={[[a, mid + s * from], [b, mid + s * to]]} />)}<L plain c={ink.axis} p={[[b + 1, mid - 26], [b + 1, mid + 28]]} />
        <T x={a + w / 2} y={mid + 42} c={ink.text}>{labels[k]}</T></g>; })}</g>; })}</g>; }}
  </Canvas><p className="lopt-caption-note">Under each window: the number by which its score difference is multiplied.</p></Figure>;
}

export const NAMES = { network: 'network rule, 137 numbers', blocks: '15 numbers', schedule: 'Adam, learned schedule, 11 numbers', '2 dials, small list': 'plain Adam, 2 dials, 8 settings', '3 dials, small list': 'plain Adam, 3 dials, 24 settings', '4 dials': 'plain Adam, 4 dials' };
export const HUES = { network: ink.network, blocks: ink.blocks, schedule: ink.schedule, '2 dials, small list': ink.plain, '3 dials, small list': ink.plain, '4 dials': ink.plain };
export function RulesFigure() {
  const order = ['4 dials', 'blocks', '3 dials, small list', 'network', 'schedule', '2 dials, small list'], short = { blocks: '15 numbers', '4 dials': 'plain, 4 dials', '3 dials, small list': 'plain, 3 dials, 24 tries', network: 'network rule', schedule: 'learned schedule', '2 dials, small list': 'plain, 2 dials, 8 tries' };
  return <Figure id="rules"><Canvas label={`Error at home, 100 turns, 300 new pianos. ${order.map(k => `${NAMES[k]}: ${data.seeds.home[k] ? data.seeds.home[k].map(v => fixed(v, 4)).join(', ') : fixed(data.errors.home[k], 4)}`).join('. ')}.`} height={206} max={330}>
    {E => { const x = scale(0.024, 0.044, 12, E - 12); return <g>{order.map((k, i) => { const y = 23 + i * 28; return <g key={k}>
      <T x={4} y={y - 9} a="start" c={HUES[k]}>{short[k]}</T><L plain c={ink.axis} sw={0.8} p={[[12, y], [E - 12, y]]} />
      {data.seeds.home[k] ? data.seeds.home[k].map((v, s) => <Mark key={s} x={x(v)} y={y} size={3.4} c={HUES[k]} hollow />) : <Mark x={x(data.errors.home[k])} y={y} shape="diamond" size={4} c={HUES[k]} />}</g>; })}
      {[0.025, 0.03, 0.035, 0.04].map(v => <T key={v} x={Math.min(x(v), E - 14)} y={186}>{fixed(v, 3).slice(1)}</T>)}<T x={E / 2} y={202}>error (left is better)</T></g>; }}
  </Canvas><Key items={[{ name: 'one learning run', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'dials found by trying', shape: 'diamond', c: ink.plain }]} /></Figure>;
}

export const USES = [['home', 'home, 100 turns'], ['25 turns', '25 turns'], ['400 turns', '400 turns'], ['1000 turns', '1,000 turns'], ['48 hidden units', '48 hidden units'], ['two hidden layers', 'two hidden layers'], ['ReLU', 'ReLU'], ['5 times louder', '5 times louder']];
export function UsesFigure() {
  const marks = [['network', 'network rule', 'circle', ink.network], ['blocks', '15 numbers', 'square', ink.blocks], ['3 dials, small list, tuned at home', 'plain Adam, 3 dials from home', 'diamond', ink.plain], ['4 dials, tuned at home', 'plain Adam, 4 dials from home', 'triangle', ink.plain]];
  const ratio = (use, key) => (data.errors[use][key] ?? data.errors[use][key.replace(', tuned at home', '')]) / data.errors[use]['4 dials'];
  return <Figure id="uses"><Canvas label={`Error of what was carried along, divided by the error of a plain Adam whose four dials were tuned on the new job. ${USES.map(([u, name]) => `${name}: ${marks.map(([k, n]) => `${n} ${fixed(ratio(u, k), 2)}`).join(', ')}`).join('. ')}.`} height={282} max={340}>
    {E => { const x = v => scale(Math.log(0.7), Math.log(6.6), 14, E - 14)(Math.log(v)); return <g>
      <L plain c={ink.muted} dash="3 3" p={[[x(1), 8], [x(1), 248]]} />
      {USES.map(([use, name], i) => { const y = 26 + i * 30; return <g key={use}><Tc x={E - 4} y={y - 9} a="end" hi={E - 2} c={ink.neutral}>{name}</Tc><L plain c={ink.axis} sw={0.8} p={[[14, y], [E - 14, y]]} />
        {[...marks].reverse().map(([k, , shape, c]) => <Mark key={k} x={x(ratio(use, k))} y={y} shape={shape} size={3.8} c={c} hollow />)}</g>; })}
      {[1, 2, 4, 6].map(v => <T key={v} x={x(v)} y={260}>{v}</T>)}<T x={E / 2} y={276}>times the error of tuned there</T></g>; }}
  </Canvas><Key items={marks.map(([, name, shape, c]) => ({ name, shape, c, hollow: true }))} /></Figure>;
}

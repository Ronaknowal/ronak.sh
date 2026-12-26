import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './ArmtShared.jsx';
import data from '../../../data/arch-meta-results.js';

/* Drawings of the lesson Meta-Learned Architectures. Every number comes from the results file.
 * A label is 10 units tall and about 6.2 units a letter; no drawing puts a line through a label:
 * names stand in the key below a plot or on a line of their own above a bar. */

export const ARM = {
  winner: 'winner unchanged', plain: 'plain shape, default dials', soft: 'even soft sheet, penalty 1',
  softTuned: 'even soft sheet, penalty tuned', whole: 'all 28 shapes, default dials',
  padded: 'random search, all 924', tried: 'random search, all 924: best setting it tried (needs the exam)',
  allJobs: 'random search, all-jobs settings', shapesRandom: 'shapes in random order, default dials',
  shapesRecord: "shapes in the record's order, default dials", ranked: 'ranked order of the 924',
  hedge: 'winner first, then random all-jobs settings', plain33: 'plain shape, 33 dial settings', winner33: "winner's shape, 33 dial settings",
};
export const BUDGETS = [1, 2, 4, 8, 16, 28, 32, 64, 128, 256, 308, 512, 924];
export const condition = name => data.conditions[name];
/** Mean lost share of an arm after `budget` trainings; a search that has tried its whole pool stays where it is. */
export const level = (name, arm, budget) => {
  const by = condition(name).arms[arm], known = BUDGETS.filter(b => by[b] !== undefined && b <= budget);
  return known.length ? by[known[known.length - 1]].mean : null;
};
export const points = (name, arm) => BUDGETS.filter(b => condition(name).arms[arm][b] !== undefined).map(b => [b, condition(name).arms[arm][b].mean]);

const LEFT = 30, RIGHT = 10;
export const across = E => b => LEFT + (E - LEFT - RIGHT) * Math.log2(b) / Math.log2(924);
export const up = (top, height, max) => v => top + height * (1 - v / max);

/** Axes of a plot of lost share against trainings (log scale). Tick labels stand outside the plot area. */
export function Frame({ E, top, height, max, ticks, title = true }) {
  const x = across(E), y = up(top, height, max);
  return <g>
    {ticks.map(v => <g key={v}><L plain c={ink.axis} sw={v ? 0.7 : 1.2} dash={v ? '2 4' : undefined} p={[[LEFT, y(v)], [E - RIGHT, y(v)]]} /><T x={LEFT - 4} y={y(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 1)}</T></g>)}
    {[1, 4, 16, 64, 256].map(b => <T key={b} x={x(b)} y={top + height + 12} c={ink.muted}>{b}</T>)}
    <T x={E - RIGHT} y={top + height + 12} a="end" c={ink.muted}>924</T>
    {title && <T x={(LEFT + E - RIGHT) / 2} y={top + height + 25} c={ink.neutral}>trainings on the new kind of job</T>}
  </g>;
}
export function Curve({ E, top, height, max, rows, c, shape, hollow, dash }) {
  const x = across(E), y = up(top, height, max);
  return <g><L plain c={c} sw={1.6} dash={dash} p={rows.map(([b, v]) => [x(b), y(v)])} />
    {shape && rows.map(([b, v]) => <Mark key={b} x={x(b)} y={y(v)} shape={shape} c={c} size={3} hollow={hollow} />)}</g>;
}

/* ---------------------------------------------------------------- 1. the reckoning sheet */
export function SheetFigure() {
  const box = (x, y, w, h, lines, c = ink.line) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} />{lines.map((t, i) => <T key={t} x={x + w / 2} y={y + h / 2 + 3.5 + (i - (lines.length - 1) / 2) * 12} c={i ? ink.text : ink.muted}>{t}</T>)}</g>;
  return <Figure id="sheet"><Canvas max={300} height={150} label="A reckoning sheet as a small graph. Four readings on the left: length, width, obstacles, wear. Length and width go into the first term, here length times width. Obstacles and wear go into the second term, here obstacles times wear. Both terms lead to the hours. Below the graph, apart from it, stand the dials of the fitting: the penalty and the share of the newest jobs.">
    {E => { const a = 4, w = 46, n = E / 2 - 44, nw = 92, o = E - 4 - 40; return <g>
      {[['length', 4], ['width', 28], ['obstacles', 62], ['wear', 86]].map(([name, y]) => <g key={name}>{box(a, y, w + (name === 'obstacles' ? 12 : 0), 18, [name])}</g>)}
      <L c={ink.line} p={[[a + w, 13], [n, 20]]} /><L c={ink.line} p={[[a + w, 37], [n, 30]]} />
      <L c={ink.line} p={[[a + w + 12, 71], [n, 78]]} /><L c={ink.line} p={[[a + w, 95], [n, 88]]} />
      {box(n, 8, nw, 34, ['first term', 'L times W'], ink.whole)}{box(n, 66, nw, 34, ['second term', 'K times U'], ink.whole)}
      <L c={ink.line} p={[[n + nw, 25], [o, 48]]} /><L c={ink.line} p={[[n + nw, 83], [o, 60]]} />
      {box(o, 42, 40, 24, ['hours'], ink.order)}
      <L plain c={ink.axis} dash="3 4" p={[[4, 114], [E - 4, 114]]} />
      <T x={4} y={129} a="start" c={ink.muted}>dials (fitting, not wiring):</T>
      <T x={4} y={143} a="start" c={ink.text}>penalty · share of newest jobs</T></g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 2. a search, with and without the dial */
export function SearchFigure() {
  const name = 'likeness 0.5', top = 6, height = 120, max = 0.6, c = condition(name);
  const sentence = arm => points(name, arm).map(([b, v]) => `${b}: ${fixed(v, 3)}`).join(', ');
  return <Figure id="search"><Canvas max={340} height={156} label={`Lost share against trainings on a new kind of job, likeness 0.5. Random search over all 924 settings: ${sentence(ARM.padded)}. The best setting that search had tried, seen only by the exam: ${sentence(ARM.tried)}. Random search over the 308 settings fitted on all jobs: ${sentence(ARM.allJobs)}. All 28 shapes at default dials, 28 trainings: ${fixed(c.arms[ARM.whole][28].mean, 3)}.`}>
    {E => <g><Frame E={E} top={top} height={height} max={max} ticks={[0, 0.2, 0.4, 0.6]} />
      <Curve E={E} top={top} height={height} max={max} rows={points(name, ARM.tried)} c={ink.padded} dash="2 4" />
      <Curve E={E} top={top} height={height} max={max} rows={points(name, ARM.padded)} c={ink.padded} shape="square" />
      <Curve E={E} top={top} height={height} max={max} rows={points(name, ARM.allJobs)} c={ink.allJobs} shape="circle" hollow />
      <Mark x={across(E)(28)} y={up(top, height, max)(c.arms[ARM.whole][28].mean)} shape="diamond" c={ink.whole} size={4.4} /></g>}
  </Canvas>
  <Key items={[{ name: 'random search over all 924 settings', shape: 'square', c: ink.padded, line: true }, { name: 'the best setting that search had tried (only the exam sees it)', c: ink.padded, line: true, dash: '2 4' }, { name: 'random search over the 308 settings fitted on all jobs', shape: 'circle', c: ink.allJobs, hollow: true, line: true }, { name: 'all 28 shapes at default dials', shape: 'diamond', c: ink.whole }]} /></Figure>;
}

/* ---------------------------------------------------------------- 3. one training */
const ONE = [['plain shape at default dials', ARM.plain, 1, ink.padded], ['old winner, unchanged', ARM.winner, 1, ink.winner], ['even soft sheet', ARM.soft, 1, ink.soft], ['all 28 shapes (28 trainings)', ARM.whole, 28, ink.whole]];
export function OneTrainingFigure() {
  const groups = ['likeness 0', 'likeness 0.5', 'likeness 0.9'], row = 13, gap = 20;
  const text = groups.map(g => `${g}: ${ONE.map(([n, arm, b]) => `${n} ${fixed(condition(g).arms[arm][b].mean, 3)}`).join(', ')}`).join('. ');
  return <Figure id="one-training"><Canvas max={330} height={groups.length * (ONE.length * row + gap)} label={`Lost share of the answers that cost one training, and of the whole search of 28 shapes. ${text}.`}>
    {E => { const x = v => 6 + (E - 6 - 44) * v / 0.3; return <g>{groups.map((g, i) => { const y0 = i * (ONE.length * row + gap); return <g key={g}>
      <T x={6} y={y0 + 11} a="start" c={ink.text} b>{g}</T>
      {ONE.map(([n, arm, b, c], k) => { const v = condition(g).arms[arm][b].mean, y = y0 + 16 + k * row; return <g key={n}>
        <R x={6} y={y} w={x(v) - 6} h={9} c={c} fill={c} o={0.7} r={1} /><T x={x(v) + 5} y={y + 8.5} a="start" c={ink.text}>{fixed(v, 3)}</T></g>; })}</g>; })}</g>; }}
  </Canvas>
  <Key items={ONE.map(([name, , , c]) => ({ name, c, line: true }))} /></Figure>;
}

/* ---------------------------------------------------------------- 4. the record's order */
export function OrderFigure() {
  const groups = ['likeness 0', 'likeness 0.5', 'likeness 0.9'], height = 62, step = height + 34, max = 0.45;
  const line = (g, arm) => points(g, arm).map(([b, v]) => `${b}: ${fixed(v, 3)}`).join(', ');
  return <Figure id="order"><Canvas max={340} height={groups.length * step + 14} label={`Shapes tried at default dials, lost share against trainings, one panel for each likeness. ${groups.map(g => `${g}: in the record's order ${line(g, ARM.shapesRecord)}; in random order ${line(g, ARM.shapesRandom)}; old winner unchanged ${fixed(condition(g).arms[ARM.winner][1].mean, 3)}`).join('. ')}.`}>
    {E => { const x = b => LEFT + (E - LEFT - RIGHT) * Math.log2(b) / Math.log2(28); return <g>{groups.map((g, i) => { const top = i * step + 16, y = up(top, height, max), rows = arm => points(g, arm).map(([b, v]) => [x(b), y(v)]), w = condition(g).arms[ARM.winner][1].mean; return <g key={g}>
      <T x={LEFT} y={top - 5} a="start" c={ink.text} b>{g}</T>
      {[0, 0.2, 0.4].map(v => <g key={v}><L plain c={ink.axis} sw={v ? 0.7 : 1.2} dash={v ? '2 4' : undefined} p={[[LEFT, y(v)], [E - RIGHT, y(v)]]} /><T x={LEFT - 4} y={y(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 1)}</T></g>)}
      {[1, 2, 4, 8, 16].map(b => <T key={b} x={x(b)} y={top + height + 12} c={ink.muted}>{b}</T>)}<T x={E - RIGHT} y={top + height + 12} a="end" c={ink.muted}>28</T>
      <L plain c={ink.winner} sw={1.3} dash="5 3" p={[[LEFT, y(w)], [E - RIGHT, y(w)]]} />
      <L plain c={ink.whole} sw={1.6} p={rows(ARM.shapesRandom)} />{rows(ARM.shapesRandom).map(([a, b]) => <Mark key={a} x={a} y={b} shape="circle" hollow c={ink.whole} size={3} />)}
      <L plain c={ink.order} sw={1.6} p={rows(ARM.shapesRecord)} />{rows(ARM.shapesRecord).map(([a, b]) => <Mark key={a} x={a} y={b} shape="triangle" c={ink.order} size={3} />)}</g>; })}
      <T x={(LEFT + E - RIGHT) / 2} y={groups.length * step + 8} c={ink.neutral}>shapes tried (trainings)</T></g>; }}
  </Canvas>
  <Key items={[{ name: 'shapes in the record’s order', shape: 'triangle', c: ink.order, line: true }, { name: 'shapes in random order', shape: 'circle', hollow: true, c: ink.whole, line: true }, { name: 'old winner, unchanged (one training)', c: ink.winner, line: true, dash: '5 3' }]} /></Figure>;
}

/* ---------------------------------------------------------------- 5. two measures of an axis */
export function AxesFigure() {
  const c = condition('likeness 0.5'), axes = ['first term', 'second term', 'penalty', 'recency'], step = 48;
  return <Figure id="axes"><Canvas max={330} height={axes.length * step} label={`For each of the four axes at likeness 0.5: its share of the variance of the check scores in the record, and the price of fixing it at the winner’s value, in lost share on the exam. ${axes.map(a => `${a}: share ${fixed(c.variance_share[a], 3)}, price ${fixed(c.price_of_fixing[a], 3)}`).join('; ')}.`}>
    {E => { const x = v => 6 + (E - 6 - 44) * v / 0.3; return <g>{axes.map((a, i) => { const y0 = i * step; return <g key={a}>
      <T x={6} y={y0 + 11} a="start" c={ink.text} b>{a}</T>
      {[[c.variance_share[a], ink.padded], [c.price_of_fixing[a], ink.order]].map(([v, col], k) => <g key={k}><R x={6} y={y0 + 16 + k * 14} w={Math.max(1, x(v) - 6)} h={8} c={col} fill={col} o={0.75} r={1} /><T x={x(v) + 5} y={y0 + 23.5 + k * 14} a="start" c={ink.text}>{fixed(v, 3)}</T></g>)}</g>; })}</g>; }}
  </Canvas>
  <Key items={[{ name: 'share of the variance (in the record)', c: ink.padded, line: true }, { name: 'price of fixing it at the winner’s value (lost share)', c: ink.order, line: true }]} /></Figure>;
}

/* ---------------------------------------------------------------- 6. how large must the record be */
const SIZES = [['1', 'likeness 0.5, record of 1'], ['3', 'likeness 0.5, record of 3'], ['6', 'likeness 0.5, record of 6'], ['12', 'likeness 0.5, record of 12'], ['24', 'likeness 0.5, record of 24, first ten worlds']];
export const DOTS = "record's order minus random order of shapes at 8";
export function RecordFigure() {
  const top = 8, height = 110, low = -0.2, high = 0.1, y = v => top + height * (high - v) / (high - low);
  const text = SIZES.map(([n, key]) => { const d = condition(key).differences[DOTS]; return `${n} past kinds of job: median ${fixed(d.median, 3)}, lowest ${fixed(Math.min(...d.per_world), 3)}, highest ${fixed(Math.max(...d.per_world), 3)}, better in ${d.first_better} of ${d.worlds} worlds`; }).join('; ');
  return <Figure id="record"><Canvas max={330} height={150} label={`Eight shapes tried in the record’s order minus eight in random order, lost share, one dot for each of ten worlds, by the size of the record. Below 0 the record helped. ${text}.`}>
    {E => { const x = i => LEFT + 16 + (E - LEFT - RIGHT - 32) * i / (SIZES.length - 1); return <g>
      {[-0.2, -0.1, 0, 0.1].map(v => <g key={v}><L plain c={ink.axis} sw={v ? 0.7 : 1.4} dash={v ? '2 4' : undefined} p={[[LEFT, y(v)], [E - RIGHT, y(v)]]} /><T x={LEFT - 4} y={y(v) + 3.5} a="end" c={ink.muted}>{fixed(v, 1).replace('-', '−')}</T></g>)}
      {SIZES.map(([n, key], i) => { const d = condition(key).differences[DOTS]; return <g key={n}>
        {d.per_world.map((v, k) => <Mark key={k} x={x(i) + (k - 4.5) * 2.4} y={y(v)} shape="circle" c={ink.order} size={2.2} hollow />)}
        <L plain c={ink.text} sw={2.4} p={[[x(i) - 13, y(d.median)], [x(i) + 13, y(d.median)]]} />
        <T x={x(i)} y={top + height + 13} c={ink.muted}>{n}</T></g>; })}
      <T x={(LEFT + E - RIGHT) / 2} y={top + height + 27} c={ink.neutral}>past kinds of job in the record</T></g>; }}
  </Canvas>
  <Key items={[{ name: 'one world', shape: 'circle', hollow: true, c: ink.order }, { name: 'median of the ten worlds', c: ink.text, line: true }]} />
  <p className="armt-caption-note">Upward: lost share after eight shapes in the record’s order, minus the same after eight shapes in random order. Below 0 the record helped.</p></Figure>;
}

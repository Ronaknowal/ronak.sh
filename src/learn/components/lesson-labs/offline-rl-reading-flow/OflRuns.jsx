import { C, Canvas, Figure, Key, L, Mark, T, ink, num } from './OflShared.jsx';
import { plot } from './OflFigures.jsx';
import { lengths, runs } from '../../../data/offline-rl-results.js';

/* Results of the training runs: every run is a mark. */

/** Mean of the middle half; the runs at the edges count in part. Same rule as compare.py. */
export function iqm(values) {
  const x = [...values].sort((a, b) => a - b), n = x.length;
  return x.reduce((s, v, i) => s + v * Math.max(0, Math.min(i + 1, 0.75 * n) - Math.max(i, 0.25 * n)), 0) / (0.5 * n);
}
const names = { clone: 'clone', trips: 'best-trips clone', plain: 'plain Q-learning', allowed: 'allowed actions', cql: 'CQL' };
const colour = { clone: ink.logged, trips: ink.logged, plain: ink.missing, allowed: ink.care, cql: ink.care };

/** One kind of notebook: a row for each method, a dot for each run. `lines` are [score, name, dash]. */
export function ScoresFigure({ kind, lines }) {
  const rows = Object.keys(names), gap = 34, top = 20, bottom = top + rows.length * gap, words = list => list.map(v => Math.round(v)).join(', ').replaceAll('-', '−');
  return <Figure id={`scores-${kind}`}><Canvas label={`${kind} notebooks, normalised score of 20 runs for each method. ${rows.map(a => `${names[a]}: ${words(runs[kind][a].score)}`).join('. ')}. ${lines.map(([v, n]) => `${n}: ${num(v, 1)}`).join('. ')}.`} height={bottom + 34} max={360}>
    {E => { const x = v => 14 + (v + 30) / 132 * (E - 26); return <g>
      <T x={E / 2} y={11} c={ink.text} b>{kind} notebooks</T>
      {rows.map((a, i) => { const y = top + i * gap; return <g key={a}>
        <T x={6} y={y + 10} a="start" c={ink.text}>{names[a]}</T>
        <L plain sw={0.8} c={ink.axis} p={[[6, y + 22], [E - 6, y + 22]]} />
        {lines.map(([v, n, dash]) => <L key={n} plain sw={1.6} dash={dash} c={ink.truth} p={[[x(v), y + 14], [x(v), y + 31]]} />)}
        {runs[kind][a].score.map((v, j) => <C key={j} x={x(v)} y={y + 22} r={2.8} c={colour[a]} fill={a === 'plain' ? 'none' : colour[a]} sw={1.2} />)}
        <L plain sw={3} c={ink.warn} p={[[x(iqm(runs[kind][a].score)), y + 15], [x(iqm(runs[kind][a].score)), y + 30]]} /></g>; })}
      {[-20, 0, 20, 40, 60, 80, 100].map(v => <T key={v} x={x(v)} y={bottom + 13}>{num(v)}</T>)}<T x={E / 2} y={bottom + 29}>normalised score</T></g>; }}
  </Canvas><Key items={[{ name: 'one run', shape: 'circle', c: ink.neutral }, { name: 'mean of the middle half', line: true, c: ink.warn }, ...lines.map(([v, name, dash]) => ({ name: `${name}, ${num(v, 1)}`, line: true, dash, c: ink.truth }))]} /></Figure>;
}

export function PromiseFigure() {
  const kinds = [['plain', 'cross', ink.missing], ['allowed', 'triangle', ink.care], ['cql', 'diamond', ink.truth]], all = kinds.flatMap(([a]) => [...runs.mixed[a].promise, ...runs.mixed[a].value]), lo = 2 * Math.floor(Math.min(...all) / 2), hi = 2, every = (from, to) => Array.from({ length: Math.floor((to - from) / 2) + 1 }, (_, i) => from + 2 * i);
  const above = kinds.map(([a]) => `${names[a]} ${runs.mixed[a].promise.filter((v, i) => v > runs.mixed[a].value[i]).length} of 20`).join(', ');
  return <Figure id="promise"><Canvas label={`Mixed notebooks: true value at the start across, promise up. A mark on the slanted line is a fair promise. Above the line: ${above}. The dashed line at 0.25 is the most that any policy could get.`} height={201} max={330}>
    {E => { const b = plot({ x0: 34, x1: E - 10, y0: 20, y1: 154, xs: [lo, -4], ys: [lo, hi] }); return <g>
      <T x={2} y={11} a="start" c={ink.text}>promise</T>
      {every(lo, hi).map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[34, b.y(v)], [E - 10, b.y(v)]]} /><T x={29} y={b.y(v) + 3.6} a="end">{num(v)}</T></g>)}
      <L plain sw={1.8} c={ink.truth} p={[[b.x(lo), b.y(lo)], [b.x(-4), b.y(-4)]]} /><L plain sw={1.8} dash="6 4" c={ink.warn} p={[[34, b.y(0.25)], [E - 10, b.y(0.25)]]} />
      {kinds.map(([a, shape, c]) => runs.mixed[a].promise.map((v, i) => <Mark key={a + i} x={b.x(runs.mixed[a].value[i])} y={b.y(v)} shape={shape} c={c} size={3} />))}
      {every(lo, -4).map(v => <T key={v} x={b.x(v)} y={174}>{num(v)}</T>)}<T x={(34 + E) / 2} y={191}>true value at the start</T></g>; }}
  </Canvas><Key items={[...kinds.map(([a, shape, c]) => ({ name: names[a], shape, c })), { name: 'a fair promise', line: true, c: ink.truth }, { name: 'the most that is possible, 0.25', line: true, dash: '6 4', c: ink.warn }]} /></Figure>;
}

/** Score over the length of training, mixed notebooks: mean of the middle half with its 95% interval. */
export function LengthFigure() {
  const kinds = [['plain', 'cross', ink.missing, '6 4'], ['allowed', 'triangle', ink.care], ['cql', 'diamond', ink.truth, '2 4']], shift = { plain: 0, allowed: -4, cql: 4 };
  const told = kinds.map(([a]) => `${names[a]}: ${lengths[a].map(([n, v]) => `${n.toLocaleString('en-US')} updates ${num(v, 1)}`).join(', ')}`).join('. ');
  return <Figure id="length"><Canvas label={`Mixed notebooks, normalised score over the number of updates. ${told}. Upright bars are 95% intervals.`} height={201} max={330}>
    {E => { const b = plot({ x0: 40, x1: E - 18, y0: 22, y1: 152, xs: [Math.log(500), Math.log(20000)], ys: [-5, 100] }); return <g>
      <T x={2} y={11} a="start" c={ink.text}>normalised score</T>
      {[0, 50, 100].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[34, b.y(v)], [E - 6, b.y(v)]]} /><T x={29} y={b.y(v) + 3.6} a="end">{v}</T></g>)}
      {kinds.map(([a, shape, c, dash]) => { const at = lengths[a].map(([n, ...v]) => [b.x(Math.log(n)) + shift[a], ...v.map(b.y)]); return <g key={a}>
        <L plain sw={1.8} dash={dash} c={c} p={at.map(([x, y]) => [x, y])} />
        {at.map(([x, y, low, high]) => <g key={x}><L plain sw={1.4} c={c} p={[[x, low], [x, high]]} /><Mark x={x} y={y} shape={shape} c={c} size={3.4} /></g>)}</g>; })}
      {[[500, '500'], [2000, '2,000'], [5000, '5,000'], [20000, '20,000']].map(([n, t]) => <T key={n} x={Math.min(b.x(Math.log(n)), E - 21)} y={174}>{t}</T>)}<T x={(34 + E) / 2} y={191}>updates (a log scale)</T></g>; }}
  </Canvas><Key items={[...kinds.map(([a, shape, c]) => ({ name: names[a], shape, c })), { name: 'upright bar: 95% interval; marks at one length stand a little apart', line: true, c: ink.neutral }]} /></Figure>;
}

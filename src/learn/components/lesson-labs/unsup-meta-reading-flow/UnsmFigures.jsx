import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './UnsmShared.jsx';
import results from '../../../data/unsup-meta-results.js';

/* Drawings of the lesson Task-Agnostic & Unsupervised Meta-Learning. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
/** A share of right answers, three decimals, without the leading zero: .687 */
export const s3 = v => fixed(v, 3).replace(/^0\./, '.').replace(/^−0\./, '−.');
export const d3 = v => (v >= 0.0005 ? '+' : '') + s3(v);
export const arm = (name, exam = 0, key = 'median') => results.arms[name][key][exam];
export const A = 0, B = 1, C = 2;

/* The six pieces of the hand case: stain, glaze, pot. */
export const PIECES = [[1, 2, 'A'], [1, 8, 'B'], [2, 5, 'C'], [8, 3, 'A'], [9, 7, 'B'], [9, 5, 'C']];
export const potShape = { A: 'circle', B: 'square', C: 'triangle', D: 'diamond', E: 'cross' };

/* ---------------------------------------------------------------- 1. what a piece is made of */

const SOURCES = [['its pot: glaze and clay', '5 numbers', ink.pot], ['its patch: soil stain', '3 numbers', ink.patch], ['its part: rim, belly, base', '2 numbers', ink.part]];
/* A fixed, made-up piece: what each source adds to each of the 20 readings (for the drawing only). */
const wave = (k, f, a) => Array.from({ length: 20 }, (_, i) => a * Math.sin(f * i + k));
const ADDS = [wave(0.4, 1.3, 7), wave(2.0, 0.7, 10), wave(1.1, 2.1, 5)];
export function HeapFigure() {
  return <Figure id="heap"><Canvas label="A piece has twenty readings. Each reading is a sum of three things: what its pot adds (glaze and clay, five numbers), what the patch of earth adds (soil stain, three numbers) and what the part of the pot adds (rim, belly or base, two numbers), plus a little noise. Only the readings are seen." height={196} max={330}>
    {E => { const x0 = 8, w = (E - 16) / 20; return <g>
      {SOURCES.map(([name, count, c], i) => <g key={name}><R x={2} y={4 + 38 * i} w={E - 4} h={33} c={c} />
        <T x={8} y={15 + 38 * i} a="start" c={c} b>{name}</T><T x={8} y={31 + 38 * i} a="start">{count}</T>
        {ADDS[i].map((v, j) => (j > 14 ? <R key={j} x={x0 + j * w + 0.5} y={26 + 38 * i - Math.max(v, 0)} w={w - 1.5} h={Math.max(1, Math.abs(v))} r={0} c="none" fill={c} /> : null))}</g>)}
      <L c={ink.line} p={[[20, 116], [20, 130]]} /><T x={30} y={127} a="start">added up, plus noise</T>
      <L plain c={ink.axis} p={[[x0, 158], [E - 8, 158]]} />
      {ADDS[0].map((_, j) => { const v = ADDS[0][j] + ADDS[1][j] + ADDS[2][j]; return <R key={j} x={x0 + j * w + 0.5} y={158 - Math.max(v, 0)} w={w - 1.5} h={Math.max(1, Math.abs(v))} r={0} c="none" fill={ink.plain} />; })}
      <T x={E / 2} y={192}>the 20 readings: all that is seen</T></g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 2. the plane of the six pieces */

/** The six pieces in the plane of stain (across) and glaze (up). `b` maps values to units. */
export function Plane({ b, x0, x1, y0, y1, labels = true }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {labels && <><T x={x1} y={y1 + 12} a="end" c={ink.patch}>stain</T><T x={x0 + 3} y={y0 + 2} a="start" c={ink.pot}>glaze</T></>}
    {PIECES.map(([s, g, pot], i) => <Mark key={i} x={b.x(s)} y={b.y(g)} shape={potShape[pot]} c={ink.pot} size={4} />)}</g>;
}
export function DealFigure() {
  return <Figure id="deal"><Key items={[{ name: 'pot A', shape: 'circle', c: ink.pot }, { name: 'pot B', shape: 'square', c: ink.pot }, { name: 'pot C', shape: 'triangle', c: ink.pot }, { name: 'a pretend class', c: ink.truth, line: true, dash: '3 3' }, { name: 'a changed copy', shape: 'circle', c: ink.patch, hollow: true }]} />
    <Canvas label="The same six pieces dealt in two ways. By groups: two groups are found, the three pieces with little stain and the three with much stain, and each group is one pretend class. By copies: every piece is its own pretend class, and its question is a copy of itself moved along the stain." height={E => (E > 290 ? 150 : 292)} max={330}>
      {E => { const wide = E > 290, w = wide ? (E - 14) / 2 : E - 4; const panel = (ox, oy, title, body) => { const x0 = ox + 14, x1 = ox + w - 6, y0 = oy + 20, y1 = oy + 118, b = plot({ x0, x1, y0, y1, xs: [0, 14], ys: [0, 10] }); return <g><T x={ox + 2} y={oy + 10} a="start" b c={ink.text}>{title}</T><Plane b={b} x0={x0} x1={x1} y0={y0} y1={y1} />{body(b)}</g>; };
        return <g>{panel(2, 0, 'by groups', b => <g><R x={b.x(0.1)} y={b.y(9.2)} w={b.x(2.9) - b.x(0.1)} h={b.y(0.8) - b.y(9.2)} c={ink.truth} dash="3 3" r={6} /><R x={b.x(7.1)} y={b.y(9.2)} w={b.x(9.9) - b.x(7.1)} h={b.y(0.8) - b.y(9.2)} c={ink.truth} dash="3 3" r={6} /><T x={b.x(12.2)} y={b.y(9.3)}>2</T><T x={b.x(12.2)} y={b.y(7.9)}>classes</T></g>)}
          {panel(wide ? w + 12 : 2, wide ? 0 : 146, 'by copies', b => <g>{PIECES.map(([s, g], i) => { const to = s < 5 ? s + 4.2 + i : s - 4.2 - (i - 3); return <g key={i}><L c={ink.patch} sw={1.2} head={4} p={[[b.x(s) + (to > s ? 5 : -5), b.y(g)], [b.x(to) + (to > s ? -5 : 5), b.y(g)]]} /><Mark x={b.x(to)} y={b.y(g)} c={ink.patch} hollow size={3.4} /></g>; })}<T x={b.x(12.2)} y={b.y(9.3)}>6</T><T x={b.x(12.2)} y={b.y(7.9)}>classes</T></g>)}</g>; }}
    </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 4. the curve of wrong practice */

const STEPS = ['0', '50', '150', '500', '1500'];
export function CurveFigure() {
  const cv = results.curve, col = [ink.pot, ink.pot, ink.patch], names = ['which pot, pile’s patches', 'which pot, new patches', 'which patch'];
  return <Figure id="curve"><Key items={[{ name: names[0], c: ink.pot, shape: 'circle' }, { name: names[1], c: ink.pot, shape: 'diamond', hollow: true }, { name: names[2], c: ink.patch, shape: 'square' }, { name: 'guessing', c: ink.muted, line: true, dash: '2 4' }]} />
    <Canvas label={`Share of right answers while a description is practised on cards made from the six natural groups, median of twelve gardens. Which pot, pile's patches: ${STEPS.map(s => `${s3(cv[s].median[0])} after ${s} steps`).join(', ')}. Which pot, new patches: ${STEPS.map(s => s3(cv[s].median[1])).join(', ')}. Which patch: ${STEPS.map(s => s3(cv[s].median[2])).join(', ')}.`} height={176} max={330}>
      {E => { const x0 = 26, x1 = E - 10, y0 = 12, y1 = 140, b = plot({ x0, x1, y0, y1, xs: [-0.3, 4.3], ys: [0.1, 1] }); return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><L plain c={ink.muted} dash="2 4" p={[[x0, b.y(0.2)], [x1, b.y(0.2)]]} />
        {[0.2, 0.4, 0.6, 0.8, 1].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{s3(v).replace('1.000', '1').replace(/00$/, '')}</T>)}
        {[0, 1, 2].map(e => <g key={e}>{STEPS.map((s, i) => <L key={s} plain c={col[e]} sw={1} p={[[b.x(i), b.y(cv[s].min[e])], [b.x(i), b.y(cv[s].max[e])]]} />)}
          <L plain c={col[e]} sw={e === 1 ? 1.6 : 2.2} dash={e === 1 ? '4 3' : undefined} p={STEPS.map((s, i) => [b.x(i), b.y(cv[s].median[e])])} />
          {STEPS.map((s, i) => <Mark key={s} x={b.x(i)} y={b.y(cv[s].median[e])} c={col[e]} shape={['circle', 'diamond', 'square'][e]} hollow={e === 1} size={3.4} />)}</g>)}
        {STEPS.map((s, i) => <T key={s} x={b.x(i)} y={y1 + 13}>{s === '1500' ? '1,500' : s}</T>)}
        <T x={x1} y={y1 + 28} a="end">steps of practice on the groups</T></g>; }}
    </Canvas><p className="unsm-caption-note">Median of twelve gardens; the thin upright lines run from the lowest to the highest garden. Start: the whitened description. Constant rate .003.</p></Figure>;
}

/* ---------------------------------------------------------------- dots: one mark for each garden */

/** Rows of twelve dots (one a garden) with a tick at the median. rows: [label, arm name, colour]. */
export function Strips({ E, rows, exam, top = 0, shape = 'circle', title }) {
  const x0 = 4, x1 = E - 30, b = plot({ x0, x1, y0: 0, y1: 1, xs: [0.15, 1], ys: [0, 1] }), step = 25, base = top + (title ? 16 : 2);
  return <g>{title && <T x={2} y={top + 10} a="start" b c={ink.text}>{title}</T>}
    {rows.map(([label, name, c], i) => { const r = results.arms[name], y = base + step * i; return <g key={name}>
      <T x={2} y={y + 9} a="start">{label}</T><L plain c={ink.axis} sw={1} p={[[x0, y + 17], [x1, y + 17]]} />
      {(r.gardens ?? []).map((g, j) => <Mark key={j} x={b.x(g[exam])} y={y + 17} c={c} shape={shape} hollow size={2.6} />)}
      <L plain c={ink.truth} sw={2.4} p={[[b.x(r.median[exam]), y + 12], [b.x(r.median[exam]), y + 22]]} /><T x={E - 1} y={y + 20.5} a="end" b>{s3(r.median[exam])}</T></g>; })}
    {rows.map((_, i) => <L key={i} plain c={ink.muted} sw={1.4} p={[[b.x(0.2), base + step * i + 13], [b.x(0.2), base + step * i + 21]]} />)}</g>;
}
const stripLabel = (rows, exam) => rows.map(([label, name]) => `${label}: median ${s3(arm(name, exam))}, gardens from ${s3(arm(name, exam, 'min'))} to ${s3(arm(name, exam, 'max'))}`).join('; ');

const SQUARE = [['6 groups as classes, practised', 'groups as classes, cards (chosen for patches)', ink.patch], ['6 groups as what to ignore', '6 groups as what to ignore', ink.patch], ['copies with another stain, practised', 'copies (stain), cards', ink.pot], ['no knowledge: directions of the pile', 'directions of the pile, chosen for pots', ink.plain]];
// For the patch question the same family is shown at the setting chosen for patches, its best form there.
const SQUARE_C = SQUARE.map(r => r[1] === 'directions of the pile, chosen for pots' ? ['no knowledge: directions, for patches', 'directions of the pile, chosen for patches', ink.plain] : r);
export function SquareFigure() {
  return <Figure id="square"><Canvas label={`Two questions to the same pile, twelve gardens each. Which pot, new patches. ${stripLabel(SQUARE, B)}. Which patch. ${stripLabel(SQUARE_C, C).replace('no knowledge: directions, for patches', 'no knowledge: directions of the pile, chosen for patches')}.`} height={2 * (18 + 25 * SQUARE.length) + 22} max={330}>
    {E => <g><Strips E={E} rows={SQUARE} exam={B} title="Which pot? (new patches)" /><Strips E={E} rows={SQUARE_C} exam={C} top={22 + 25 * SQUARE.length} shape="square" title="Which patch?" />
      <T x={4} y={2 * (18 + 25 * SQUARE.length) + 18} a="start" c={ink.muted}>grey tick: guessing, .2</T></g>}
  </Canvas><p className="unsm-caption-note">One mark for each of twelve gardens, a white tick and the number at the median. The scale runs from .15 to 1.</p></Figure>;
}

/* ---------------------------------------------------------------- 6. the ladder: what each description was given */

const LADDER = [
  ['Given: the card alone', [['raw readings', 'raw readings']]],
  ['Given: the pile', [['directions of pile', 'directions of the pile, chosen for pots'], ['6 groups as classes', 'groups as classes, cards (chosen for patches)'], ['6 groups ignored', '6 groups as what to ignore'], ['30 groups ignored', 'groups as what to ignore']]],
  ['Given: pile, what soil does', [['stain copies, formula', 'copies (stain), formula'], ['stain copies, cards', 'copies (stain), cards']]],
  ['Given: also the parts', [['+ part, formula', 'copies (stain+part), formula'], ['+ part, cards', 'copies (stain+part), cards']]],
  ['Given: pile and names', [['1 named pot', '1 named pots, formula'], ['5 named pots', '5 named pots, formula'], ['5 named + copies', '5 named pots + stain copies'], ['300 named, formula', '300 named pots, formula'], ['300 named, cards', '300 named pots, cards']]],
];
export function LadderFigure() {
  const flat = LADDER.flatMap(([group, rows]) => [[group], ...rows]), h = 21;
  return <Figure id="ladder"><Key items={[{ name: 'which pot, pile’s patches', c: ink.pot, shape: 'circle' }, { name: 'which pot, new patches', c: ink.pot, shape: 'diamond', hollow: true }, { name: 'lowest to highest garden, new patches', c: ink.line, line: true }]} />
    <Canvas label={`Every description on the pot question, median of twelve gardens, grouped by what it was given. ${LADDER.map(([group, rows]) => `${group}: ${rows.map(([label, name]) => `${label} ${s3(arm(name, A))} in the pile's patches and ${s3(arm(name, B))} in new patches`).join('; ')}`).join('. ')}.`} height={8 + h * flat.length + 16} max={330}>
      {E => { const x0 = E - 92, x1 = E - 6, b = plot({ x0, x1, y0: 0, y1: 1, xs: [0.2, 1], ys: [0, 1] }); return <g>
        {flat.map(([label, name], i) => { const y = 8 + h * i; if (!name) return <T key={label} x={2} y={y + 10} a="start" b c={ink.text}>{label}</T>;
          return <g key={name}><T x={8} y={y + 10} a="start">{label}</T>{[0.2, 0.6, 1].map(v => <L key={v} plain c={ink.axis} sw={1} dash="2 4" p={[[b.x(v), y], [b.x(v), y + 14]]} />)}
            <L plain c={ink.line} sw={1.2} p={[[b.x(arm(name, B, 'min')), y + 7], [b.x(arm(name, B, 'max')), y + 7]]} />
            <Mark x={b.x(arm(name, A))} y={y + 7} c={ink.pot} size={3.2} /><Mark x={b.x(arm(name, B))} y={y + 7} c={ink.pot} shape="diamond" hollow size={3} /></g>; })}
        {[0.2, 0.6, 1].map(v => <g key={v}><T x={b.x(v)} y={8 + h * flat.length + 12} a={v === 1 ? 'end' : v === 0.2 ? 'start' : 'middle'}>{v === 1 ? '1' : s3(v).replace(/00$/, '')}</T></g>)}</g>; }}
    </Canvas><p className="unsm-caption-note">Median of twelve gardens. “Ignored” means groups read as what to ignore; “cards” means practised on invented or named cards; “formula” means no practice. The scale runs from .2, guessing, to 1.</p></Figure>;
}

/* ---------------------------------------------------------------- 7. how many named pots */

const COUNTS = [1, 2, 3, 5, 10, 20, 300];
export function NamesFigure() {
  const name = n => `${n} named pots, formula`, copies = 'copies (stain), formula';
  return <Figure id="names"><Key items={[{ name: 'named pots alone, pile’s patches', c: ink.pot, shape: 'circle' }, { name: 'named pots alone, new patches', c: ink.pot, shape: 'diamond', hollow: true }, { name: 'named pots and stain copies together, new patches', c: ink.patch, shape: 'square' }, { name: 'stain copies alone, no names, new patches', c: ink.patch, line: true, dash: '5 3' }]} />
    <Canvas label={`Share of right pot answers against the number of named pots, median of twelve gardens. Named pots alone, pile's patches: ${COUNTS.map(n => `${n}: ${s3(arm(name(n), A))}`).join(', ')}. New patches: ${COUNTS.map(n => `${n}: ${s3(arm(name(n), B))}`).join(', ')}. Together with stain copies, new patches: 1 pot ${s3(arm('1 named pots + stain copies', B))}, 5 pots ${s3(arm('5 named pots + stain copies', B))}. Stain copies alone: ${s3(arm(copies, B))}.`} height={170} max={330}>
      {E => { const x0 = 26, x1 = E - 10, y0 = 10, y1 = 134, b = plot({ x0, x1, y0, y1, xs: [-0.4, 6.4], ys: [0.5, 1] }); return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v === 1 ? '1' : s3(v).replace(/00$/, '')}</T>)}
        <L plain c={ink.patch} dash="5 3" sw={1.8} p={[[x0, b.y(arm(copies, B))], [x1, b.y(arm(copies, B))]]} />
        {[A, B].map(e => <g key={e}><L plain c={ink.pot} sw={e ? 1.6 : 2.2} dash={e ? '4 3' : undefined} p={COUNTS.map((n, i) => [b.x(i), b.y(arm(name(n), e))])} />
          {COUNTS.map((n, i) => <Mark key={n} x={b.x(i)} y={b.y(arm(name(n), e))} c={ink.pot} shape={e ? 'diamond' : 'circle'} hollow={!!e} size={3.4} />)}</g>)}
        {[[0, '1 named pots + stain copies'], [3, '5 named pots + stain copies']].map(([i, nm]) => <Mark key={nm} x={b.x(i)} y={b.y(arm(nm, B))} c={ink.patch} shape="square" size={3.6} />)}
        {COUNTS.map((n, i) => <T key={n} x={b.x(i)} y={y1 + 13}>{n}</T>)}<T x={x1} y={y1 + 28} a="end">named pots (8 pieces each)</T></g>; }}
    </Canvas></Figure>;
}

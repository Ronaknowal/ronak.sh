import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MoverShared.jsx';
import { TRUTH, LOOKS_LIKE, answer, bestPossible, exact, pastScales, perfectPlain } from '../../../data/meta-overfit-model.js';
import results from '../../../data/meta-overfit-results.js';

/* Drawings of the lesson Meta-Overfitting & When Meta-Learning Helps. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const g1 = v => fixed(v, 1);
export const cellNames = {
  '0|10': 'look tells nothing, 10 past scales', '0|40': 'look tells nothing, 40 past scales', '0|200': 'look tells nothing, 200 past scales',
  '0.5|40': 'look tells half, 40 past scales', '1|10': 'look tells all, 10 past scales', '1|40': 'look tells all, 40 past scales',
  '1|200': 'look tells all, 200 past scales', '1|200|curved': 'look tells all along a curve, 200',
};
const ten = results.final['0|10'];

/* ---------------------------------------------------------------- 1. the opening */

export function OpeningFigure() {
  const app = ten.nets['reader, untouched'];
  const rows = [['the app, new photos of its ten scales', app.past, ink.net], ['the app, the next scale', app.new, ink.wrong], ['no correction at all', ten.rules.average.new, ink.average],
    ['the three photos alone', ten.rules['examples alone'].new, ink.own], ['a start and a trust, no network', ten.rules['look + trust'].inside, ink.rule]];
  return <Figure id="opening"><Canvas label={`Typical miss in grams. ${rows.map(([name, value]) => `${name}: ${g1(value)}`).join('; ')}.`} height={12 + 27 * rows.length} max={330}>
    {E => { const w = plot({ x0: 2, x1: E - 34, y0: 0, y1: 1, xs: [0, 75], ys: [0, 1] }); return <g>
      {rows.map(([name, value, c], i) => <g key={name}><T x={2} y={12 + 27 * i} a="start">{name}</T><R x={2} y={16 + 27 * i} w={w.x(value) - 2} h={9} r={0} c="none" fill={c} /><T x={w.x(value) + 4} y={24.5 + 27 * i} a="start" b>{g1(value)}</T></g>)}</g>; }}
  </Canvas><p className="mover-caption-note">Typical miss in grams, mean of 12 invented worlds with ten past scales whose look tells nothing. Shorter is better.</p></Figure>;
}

/* ---------------------------------------------------------------- 2. a curve through three scales */

const KNOWN = [[0.2, -30, '#f08a7a'], [0.5, 50, ink.truth], [0.8, 10, ink.rule]], NEW_AT = 0.66, NEW_TRUTH = -20;
/** The parabola through the three known scales. */
const through = x => KNOWN.reduce((sum, [xi, yi], i) => sum + yi * KNOWN.reduce((p, [xj], j) => (i === j ? p : p * (x - xj) / (xi - xj)), 1), 0);
export function HeartFigure() {
  const says = through(NEW_AT);
  return <Figure id="heart"><Key items={[{ name: 'three past scales: red, white, blue', c: ink.truth, shape: 'circle' }, { name: 'a curve through all three', c: ink.net, line: true }, { name: 'what it says for the new scale', c: ink.wrong, shape: 'square' }, { name: 'true error of the new scale', c: ink.own, shape: 'diamond' }]} />
    <Canvas label={`Zero error against one number of the look. Three past scales at minus 30, plus 50 and plus 10 grams lie on a curve. For a new scale the curve says ${fixed(says, 0)} grams; its true error is ${NEW_TRUTH} grams.`} height={170} max={330}>
      {E => { const x0 = 34, x1 = E - 6, y0 = 18, y1 = 138, b = plot({ x0, x1, y0, y1, xs: [0, 1], ys: [-60, 70] }); return <g>
        <T x={2} y={10} a="start">zero error, g</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><L plain c={ink.axis} dash="2 4" p={[[x0, b.y(0)], [x1, b.y(0)]]} />
        {[-40, 0, 40].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{fixed(v, 0)}</T>)}
        <L plain c={ink.net} sw={2.2} p={Array.from({ length: 61 }, (_, i) => 0.15 + 0.73 * i / 60).map(x => [b.x(x), b.y(through(x))])} />
        <L plain c={ink.line} dash="3 3" p={[[b.x(NEW_AT), b.y(says)], [b.x(NEW_AT), b.y(NEW_TRUTH)]]} />
        {KNOWN.map(([x, y, c]) => <Mark key={x} x={b.x(x)} y={b.y(y)} c={c} size={4.6} />)}
        <Mark x={b.x(NEW_AT)} y={b.y(says)} shape="square" c={ink.wrong} size={4} /><Mark x={b.x(NEW_AT)} y={b.y(NEW_TRUTH)} shape="diamond" c={ink.own} size={4} />
        <T x={x1} y={y1 + 14} a="end">one number of the look</T></g>; }}
    </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 3. what training sees */

export function AlongFigure() {
  const run = results.along['reader, untouched'], stops = results.stops, top = 80;
  const lines = [['training', 'score that training sees', ink.net, 'cross', undefined], ['past', 'new photos of the ten known scales', ink.net, 'circle', '6 3'], ['new', 'new scales', ink.wrong, 'triangle', undefined]];
  return <Figure id="along"><Key items={lines.map(([key, name, c, shape]) => ({ name, c, shape, hollow: key === 'past' })).concat([{ name: 'no correction at all', c: ink.average, line: true, dash: '6 4' }])} />
    <Canvas label={`Typical miss of the app in grams after ${stops.join(', ')} training steps. Score that training sees: ${run.training.map(g1).join(', ')}. New photos of known scales: ${run.past.map(g1).join(', ')}. New scales: ${run.new.map(g1).join(', ')}.`} height={166} max={330}>
      {E => { const x0 = 26, x1 = E - 12, y0 = 18, y1 = 132, b = plot({ x0, x1, y0, y1, xs: [-0.3, stops.length - 0.7], ys: [0, top] }); return <g>
        <T x={2} y={10} a="start">typical miss, g</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 20, 40, 60, 80].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        <L plain c={ink.average} sw={1.6} dash="6 4" p={[[x0, b.y(ten.rules.average.new)], [x1, b.y(ten.rules.average.new)]]} />
        {lines.map(([key, , c, shape, dash]) => <g key={key}><L plain c={c} sw={2} dash={dash} p={run[key].map((v, i) => [b.x(i), b.y(v)])} />{run[key].map((v, i) => <Mark key={i} x={b.x(i)} y={b.y(v)} shape={shape} c={c} size={3.2} hollow={key === 'past'} />)}</g>)}
        {stops.map((s, i) => <T key={s} x={b.x(i)} y={y1 + 13}>{s}</T>)}<T x={x1} y={y1 + 28} a="end">training steps</T></g>; }}
    </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 4. the answer against the examples */

export const RANGE = 120;
const learnerInk = { heart: ink.net, list10: ink.net, list200: ink.net, plain: ink.average, pull: ink.rule };
/** One panel: the zero of the answer against the zero that the three photos give. The photos' stretch is read right. */
export function Response({ E, top = 18, height = 128, kind, at = null, truth = false, title }) {
  const x0 = 34, x1 = E - 6, y0 = top, y1 = top + height, b = plot({ x0, x1, y0, y1, xs: [-RANGE, RANGE], ys: [-RANGE, RANGE] });
  const grid = Array.from({ length: 121 }, (_, i) => -RANGE + 2 * i), zero = s => answer(kind, [s, TRUTH[1]])[0];
  const stored = kind === 'heart' ? [LOOKS_LIKE[0]] : kind.startsWith('list') ? pastScales.slice(0, kind === 'list10' ? 10 : 200).map(p => p.stored[0]).filter(v => Math.abs(v) < RANGE) : [];
  return <g>
    <T x={2} y={top - 8} a="start">{title ?? 'answer, g'}</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {[-100, 0, 100].map(v => <g key={v}><T x={x0 - 4} y={b.y(v) + 3.5} a="end">{fixed(v, 0)}</T><T x={b.x(v)} y={y1 + 13}>{fixed(v, 0)}</T></g>)}
    <L plain c={ink.axis} dash="2 4" p={[[x0, b.y(0)], [x1, b.y(0)]]} /><L plain c={ink.axis} dash="2 4" p={[[b.x(0), y0], [b.x(0), y1]]} />
    {stored.map((v, i) => <L key={i} plain c={ink.muted} sw={1.2} p={[[x0, b.y(v)], [x0 + 7, b.y(v)]]} />)}
    {truth && <L plain c={ink.truth} sw={1.4} dash="7 4" p={[[x0, b.y(TRUTH[0])], [x1, b.y(TRUTH[0])]]} />}
    <L plain c={ink.own} sw={1.8} dash="2 3" p={[[b.x(-RANGE), b.y(-RANGE)], [b.x(RANGE), b.y(RANGE)]]} />
    <L plain c={learnerInk[kind]} sw={2.4} p={grid.map(s => [b.x(s), b.y(zero(s))])} />
    {at !== null && <g><L plain c={ink.line} dash="3 3" p={[[b.x(at), y1], [b.x(at), b.y(zero(at))]]} /><Mark x={b.x(at)} y={b.y(zero(at))} c={learnerInk[kind]} size={4.6} /></g>}
  </g>;
}
export function ListFigure() {
  return <Figure id="lists"><Key items={[{ name: 'the list rule', c: ink.net, line: true }, { name: 'the photos taken at their word', c: ink.own, line: true, dash: '2 3' }, { name: 'stored past scales', c: ink.muted, line: true }]} />
    <Canvas label="The zero of the answer against the zero that the three photos give, for the list rule. With 10 past scales the answer moves in steps from one stored scale to the next. With 200 it follows the photos almost evenly, a little below the diagonal." height={356} max={330}>
      {E => <g><Response E={E} kind="list10" title="answer, g, with 10 past scales" /><Response E={E} top={196} kind="list200" title="answer, g, with 200 past scales" /><T x={E - 6} y={352} a="end">what the three photos say, g</T></g>}
    </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 5. how much the look tells */

const SHARES = [0, 0.25, 0.5, 0.75, 0.9, 1];
export function ShareFigure() {
  const learned = n => SHARES.map(s => [s, results.e1[`30|${s}|${n}`].lookAlone]), both = SHARES.map(s => [s, results.e1[`30|${s}|200`].lookTrust]);
  return <Figure id="share"><Key items={[{ name: 'perfect plain model', c: ink.average, line: true }, { name: 'plain model learned from 200 past scales', c: ink.average, shape: 'square' }, { name: 'from 20 past scales', c: ink.average, shape: 'square', hollow: true },
    { name: 'pull to the average, best trust', c: ink.own, line: true, dash: '6 4' }, { name: 'look as start, then the best trust', c: ink.rule, line: true }, { name: 'the same, learned from 200 past scales', c: ink.rule, shape: 'circle' }]} />
    <Canvas label={`Typical miss in grams against the look's share. The perfect plain model falls from ${g1(exact.average)} to 0 and crosses the best pull (${g1(exact.pull)}) at a share of 0.79. Learned from 200 past scales the plain model gets ${learned(200).map(([, v]) => g1(v)).join(', ')} at shares ${SHARES.join(', ')}; from 20 past scales ${learned(20).map(([, v]) => g1(v)).join(', ')}. Look and trust together, learned from 200: ${both.map(([, v]) => g1(v)).join(', ')}.`} height={170} max={330}>
      {E => { const x0 = 26, x1 = E - 10, y0 = 18, y1 = 136, b = plot({ x0, x1, y0, y1, xs: [0, 1], ys: [0, 55] }), grid = Array.from({ length: 101 }, (_, i) => i / 100); return <g>
        <T x={2} y={10} a="start">typical miss, g</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[0, 20, 40].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        <L plain c={ink.line} dash="3 3" p={[[b.x(0.794), y0], [b.x(0.794), y1]]} />
        <L plain c={ink.own} sw={1.8} dash="6 4" p={[[x0, b.y(exact.pull)], [x1, b.y(exact.pull)]]} />
        <L plain c={ink.average} sw={2} p={grid.map(s => [b.x(s), b.y(perfectPlain(s))])} /><L plain c={ink.rule} sw={2} p={grid.map(s => [b.x(s), b.y(bestPossible(s))])} />
        {learned(20).map(([s, v]) => <Mark key={s} x={b.x(s)} y={b.y(v)} shape="square" c={ink.average} size={3.2} hollow />)}
        {learned(200).map(([s, v]) => <Mark key={s} x={b.x(s)} y={b.y(v)} shape="square" c={ink.average} size={3.2} />)}
        {both.map(([s, v]) => <Mark key={s} x={b.x(s)} y={b.y(v)} c={ink.rule} size={3.2} />)}
        {[[0, '0'], [0.5, '0.5'], [0.794, '0.79'], [1, '1']].map(([v, text]) => <T key={text} x={b.x(v)} y={y1 + 13}>{text}</T>)}<T x={x1} y={y1 + 28} a="end">the look’s share</T></g>; }}
    </Canvas></Figure>;
}

/* ---------------------------------------------------------------- 6. the final worlds */

export function FinalFigure() {
  const cells = Object.keys(cellNames), row = 50;
  return <Figure id="finals"><Key items={[{ name: 'look + trust, straight form', c: ink.rule, shape: 'circle' }, { name: 'with squares (last row)', c: ink.rule, shape: 'circle', hollow: true }, { name: 'best network by tuning', c: ink.net, shape: 'diamond' }]} />
    <Canvas label={`Typical miss on new scales in each of 12 worlds. ${cells.map(c => `${cellNames[c]}: rule ${g1(results.final[c].rules['look + trust'].new)}, network ${g1(results.final[c].nets[results.final[c].picked].new)}`).join('; ')}. In the last cell the rule with squares and products gets ${g1(results.final['1|200|curved'].rules['look + trust, squares'].new)}.`} height={row * cells.length + 30} max={330}>
      {E => { const x0 = 8, x1 = E - 10, w = plot({ x0, x1, y0: 0, y1: 1, xs: [0, 30], ys: [0, 1] }); return <g>
        {cells.map((c, i) => { const y = row * i, f = results.final[c], lanes = [[f.worlds.rule, 'circle', false, ink.rule], [f.worlds.net, 'diamond', false, ink.net]].concat(c.endsWith('curved') ? [[f.worlds.squares, 'circle', true, ink.rule]] : []); return <g key={c}>
          <T x={2} y={y + 11} a="start">{cellNames[c]}</T><L plain c={ink.axis} p={[[x0, y + 42], [x1, y + 42]]} />
          {[0, 10, 20, 30].map(v => <L key={v} plain c={ink.axis} p={[[w.x(v), y + 39], [w.x(v), y + 42]]} />)}
          {lanes.map(([values, shape, hollow, colour], k) => values.map((v, j) => <Mark key={`${k}-${j}`} x={w.x(Math.min(v, 30))} y={y + (lanes.length === 3 ? 19 + 8.5 * k : 21 + 12 * k)} shape={shape} hollow={hollow} c={colour} size={2.6} />))}</g>; })}
        {[0, 10, 20, 30].map(v => <T key={v} x={w.x(v)} y={row * cells.length + 6}>{v}</T>)}<T x={x1} y={row * cells.length + 20} a="end">typical miss, g</T></g>; }}
    </Canvas></Figure>;
}

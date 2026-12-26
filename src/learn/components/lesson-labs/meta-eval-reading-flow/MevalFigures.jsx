import { Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './MevalShared.jsx';
import { GRID, added, averageCurve, boxes, habitCurve } from '../../../data/meta-eval-model.js';
import results from '../../../data/meta-eval-results.js';

/* Drawings of the lesson Meta-Learning Evaluation, Task Shift & Adaptation Baselines. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
export const looks = {
  'average kiosk': { name: 'average kiosk, not adapted', c: ink.average, dash: '6 4', shape: 'cross' },
  'own notes alone': { name: 'own notes alone', c: ink.own, shape: 'triangle' },
  'pull to the average': { name: 'pull to the average', c: ink.pull, shape: 'diamond' },
  'learned habit': { name: 'learned habit', c: ink.habit, shape: 'square' },
};
const lineKey = names => names.map(n => ({ name: looks[n].name, c: looks[n].c, dash: looks[n].dash, line: true }));
const markKey = names => names.map(n => ({ name: looks[n].name, c: looks[n].c, shape: looks[n].shape }));

/** Axes for boxes against degrees. */
export function Weather({ b, x0, x1, y0, y1, ys = [0, 10, 20], name = 'boxes', last = true }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {ys.map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}<T x={x0 + 4} y={y0 + 3} a="start">{name}</T>
    {last && [0, 10, 20, 30].map(v => <T key={v} x={b.x(v / 30)} y={y1 + 13} a={v === 30 ? 'end' : v ? 'middle' : 'start'}>{`${v}°`}</T>)}</g>;
}
export const path = (b, f) => GRID.map(x => [b.x(x), b.y(f(x))]);
export const five = (kind, size, n = 5) => {
  const k = results.kiosk, f = boxes(k, kind, size), days = k.x.slice(0, n), notes = days.map((x, i) => f(x) + k.chance[i]);
  return { f, days, notes };
};

export function OpeningFigure() {
  const panels = [['parks', 0, 'in a park'], ['cold', 3, 'at the sledging hill']], freedom = results.settings['parks|5|learned habit'][1];
  return <Figure id="opening"><Key items={[{ name: 'what the kiosk really uses', c: ink.truth, line: true }, { name: 'forecast after five noted days', c: ink.habit, line: true, dash: '6 3' }, { name: 'noted day', shape: 'circle', c: ink.own }]} />
    <Canvas label="Boxes of cups against temperature for one kiosk, drawn twice. In a park the forecast after five noted days stays close to what the kiosk really uses. At the foot of the sledging hill the kiosk uses about ten boxes at 0 degrees, and the forecast says about five." height={276} max={340}>
      {E => <g>{panels.map(([kind, size, title], i) => { const y0 = 22 + i * 130, y1 = y0 + 92, x0 = 26, x1 = E - 6, b = plot({ x0, x1, y0, y1, xs: [0, 1], ys: [0, 20] }), { f, days, notes } = five(kind, size), g = habitCurve(days, notes, freedom); return <g key={kind}>
        <T x={2} y={y0 - 10} a="start" b c={ink.text}>{title}</T><Weather b={b} x0={x0} x1={x1} y0={y0} y1={y1} />
        <L plain c={ink.truth} sw={2.2} p={path(b, f)} /><L plain c={ink.habit} sw={2.4} dash="6 3" p={path(b, g)} />
        {days.map((x, n) => <Mark key={n} x={b.x(x)} y={b.y(notes[n])} size={3.4} c={ink.own} />)}</g>; })}</g>}
    </Canvas></Figure>;
}

export function KindsFigure() {
  const rows = [['busier', undefined, 'busier'], ['cold', '7 4', 'new on cold days'], ['hot', '2 3', 'new on hot days']];
  return <Figure id="kinds"><Key items={rows.map(([, dash, name]) => ({ name, dash, c: ink.truth, line: true }))} />
    <Canvas label="Boxes used above the usual, against temperature, for three kinds of changed kiosk, each with a typical height of two boxes. Busier rises from nothing on cold days to about three boxes on warm days. New on cold days starts at about five boxes at 0 degrees and is zero from 12 degrees on. New on hot days is its mirror image: zero up to 18 degrees and about five boxes at 30 degrees." height={134} max={340}>
      {E => { const x0 = 26, x1 = E - 6, y0 = 10, y1 = 116, b = plot({ x0, x1, y0, y1, xs: [0, 1], ys: [0, 6.6] }); return <g>
        <Weather b={b} x0={x0} x1={x1} y0={y0} y1={y1} ys={[0, 2, 4, 6]} name="boxes more" />
        {rows.map(([kind, dash]) => <L key={kind} plain c={ink.truth} sw={2.2} dash={dash} p={path(b, added(results.kiosk, kind, 2))} />)}</g>; }}
    </Canvas><figcaption className="meval-caption-note">Three kinds of change, each of size 2.</figcaption></Figure>;
}

export function HandFigure() {
  const rows = [['past cold days never differed', [[4.8, 4.8], [2.67, 2.66]]], ['past cold days differed too', [[5.33, 2.67], [4.97, 0.83]]]];
  return <Figure id="by-hand"><Key items={[{ name: 'really used', c: ink.truth, shape: 'circle' }, { name: 'forecast after the cold note', c: ink.habit, shape: 'square', hollow: true }, { name: 'forecast after both notes', c: ink.habit, shape: 'square' }]} />
    <Canvas label="Boxes above the average kiosk on a cold day and on a warm day, for two beliefs. The kiosk really uses 6 and 0. If past cold days never differed, the forecast is 4.80 and 4.80 after one note, 2.67 and 2.66 after two. If they differed too, it is 5.33 and 2.67, then 4.97 and 0.83." height={262} max={330}>
      {E => <g>{rows.map(([title, [one, two]], i) => { const y0 = 26 + i * 130, y1 = y0 + 84, x0 = 22, b = plot({ x0, x1: E - 4, y0, y1, xs: [0, 1], ys: [0, 6.5] }), at = [0.25, 0.75]; return <g key={title}>
        <T x={2} y={y0 - 12} a="start" b c={ink.text}>{title}</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [E - 4, y1]]} />{[0, 3, 6].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        <T x={b.x(0.25)} y={y1 + 15}>cold day</T><T x={b.x(0.75)} y={y1 + 15}>warm day</T>
        <L plain c={ink.habit} dash="2 3" p={at.map((x, n) => [b.x(x) - 9, b.y(one[n])])} /><L plain c={ink.habit} p={at.map((x, n) => [b.x(x) + 9, b.y(two[n])])} />
        {at.map((x, n) => <g key={x}><Mark x={b.x(x)} y={b.y([6, 0][n])} c={ink.truth} size={4} /><Mark x={b.x(x) - 9} y={b.y(one[n])} shape="square" hollow c={ink.habit} size={3.6} /><Mark x={b.x(x) + 9} y={b.y(two[n])} shape="square" c={ink.habit} size={3.6} /></g>)}</g>; })}</g>}
    </Canvas></Figure>;
}

export function SizesFigure() {
  const names = ['average kiosk', 'own notes alone', 'pull to the average', 'learned habit'], miss = results.miss.parks[5];
  const kinds = [['busier', 'busier'], ['cold', 'new on cold days'], ['hot', 'new on hot days']], cell = (kind, s) => (s ? `${kind} ${s}` : 'parks 0');
  return <Figure id="sizes"><Key items={markKey(names)} />
    <Canvas label={`Typical miss against the size of the change, 0 to 3 boxes, for three kinds of new kiosk. ${kinds.map(([k, t]) => `${t}, size 3: ${names.map(n => `${n} ${fixed(miss[n][`${k} 3`], 2)}`).join(', ')}`).join('. ')}.`} height={384} max={340}>
      {E => <g>{kinds.map(([kind, title], i) => { const y0 = 22 + i * 124, y1 = y0 + 84, x0 = 20, b = plot({ x0, x1: E - 12, y0, y1, xs: [-0.12, 3], ys: [0, 4] }); return <g key={kind}>
        <T x={2} y={y0 - 9} a="start" b c={ink.text}>{`${title}: typical miss`}</T><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [E - 6, y1]]} />{[0, 2, 4].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        {[0, 1, 2, 3].map(s => <T key={s} x={b.x(s)} y={y1 + 13}>{s}</T>)}
        {names.map(n => <g key={n}><L plain c={looks[n].c} sw={2} dash={looks[n].dash} p={[0, 1, 2, 3].map(s => [b.x(s), b.y(miss[n][cell(kind, s)])])} />{[0, 1, 2, 3].map(s => <Mark key={s} x={b.x(s)} y={b.y(miss[n][cell(kind, s)])} shape={looks[n].shape} c={looks[n].c} size={2.8} />)}</g>)}</g>; })}
        <T x={E - 4} y={381} a="end">size of the change, boxes</T></g>}
    </Canvas></Figure>;
}

export function DaysFigure() {
  const names = ['own notes alone', 'pull to the average', 'learned habit'], base = results.miss.parks[5]['average kiosk']['parks 0'], range = Array.from({ length: 12 }, (_, i) => i + 1), at = (n, k) => results.days['parks 0'][n][k][0];
  return <Figure id="days"><Key items={lineKey(['average kiosk', ...names])} />
    <Canvas label={`Typical miss in parks against the number of noted days, 1 to 12. Without adapting it is ${fixed(base, 2)}. Own notes alone: ${range.map(k => fixed(at(names[0], k), 2)).join(', ')}. They are above the line without adapting for the first three days. The learned habit and the pull to the average are below it from the first day.`} height={204} max={340}>
      {E => { const x0 = 20, x1 = E - 6, y0 = 22, y1 = 168, b = plot({ x0, x1, y0, y1, xs: [0, 12.3], ys: [0, 6] }), own = range.map(k => [b.x(k), b.y(at(names[0], k))]), cut = 3 + (at(names[0], 3) - base) / (at(names[0], 3) - at(names[0], 4)); return <g>
        <L plain close c="none" fill={ink.wrong} o={0.28} p={[...own.slice(0, 3), [b.x(cut), b.y(base)], [b.x(1), b.y(base)]]} />
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />{[0, 2, 4, 6].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}{[1, 3, 5, 7, 9, 11].map(k => <T key={k} x={b.x(k)} y={y1 + 13}>{k}</T>)}<T x={x1} y={y1 + 28} a="end">noted days</T>
        <L plain c={ink.average} sw={2} dash="6 4" p={[[x0, b.y(base)], [x1, b.y(base)]]} />
        {names.map(n => <L key={n} plain c={looks[n].c} sw={2.4} p={range.map(k => [b.x(k), b.y(at(n, k))])} />)}
        <T x={2} y={11} a="start">typical miss, boxes</T><T x={b.x(2.7)} y={b.y(3.6)} a="start" c={ink.wrong}>adapting does harm</T></g>; }}
    </Canvas></Figure>;
}

export function KiosksFigure() {
  const dots = results.scatter, harmed = dots.filter(([a, b]) => b > a).length, top = Math.ceil(Math.max(...dots.flat()));
  return <Figure id="kiosks"><Key items={[{ name: `made worse by adapting: ${harmed} of ${dots.length}`, shape: 'cross', c: ink.wrong }, { name: `made better: ${dots.length - harmed}`, shape: 'circle', c: ink.own }, { name: 'no change', line: true, dash: '4 3', c: ink.average }]} />
    <Canvas label={`${dots.length} park kiosks, one mark each: typical miss without adapting to the right, typical miss of own notes alone after five days upwards. ${harmed} marks lie above the line of no change: adapting made these kiosks worse.`} height={E => E - 6} max={300}>
      {E => { const x0 = 22, x1 = E - 4, y0 = 20, y1 = E - 38, b = plot({ x0, x1, y0, y1, xs: [0, top], ys: [0, top] }), ticks = Array.from({ length: Math.floor(top / 2) + 1 }, (_, i) => 2 * i); return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />{ticks.map(v => <g key={v}><T x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T><T x={b.x(v)} y={y1 + 13}>{v}</T></g>)}
        <T x={2} y={12} a="start">miss with own notes</T><T x={x1} y={y1 + 28} a="end">miss without adapting</T>
        <L plain c={ink.average} dash="4 3" p={[[x0, y1], [x1, y0]]} />
        {dots.map(([a, c], i) => <Mark key={i} x={b.x(a)} y={b.y(c)} shape={c > a ? 'cross' : 'circle'} size={c > a ? 1.7 : 1.3} c={c > a ? ink.wrong : ink.own} />)}</g>; }}
    </Canvas></Figure>;
}

/* ---------------------------------------------------------------- the plan */

const LINES = ['New kiosks', 'The change', 'Beside the method', 'Said beforehand', 'Reported', 'Settings', 'When we do not adapt'];
/** The whole sheet: `filled` maps line numbers to text, other lines stay open. */
export function PlanSheet({ filled = {}, open = {}, id }) {
  return <ol className="meval-plan" data-figure={id} aria-label="The plan of the test">{LINES.map((name, i) => <li key={name}><span><strong>{name}.</strong> {filled[i + 1] ?? <span className="meval-empty">{open[i + 1] ?? 'still open'}</span>}</span></li>)}</ol>;
}
/** One line of the sheet, filled in at the end of a section. */
export function PlanLine({ n, children }) {
  return <ol className="meval-plan meval-plan-one" aria-label={`Line ${n} of the plan`}><li data-line={n}><span><strong>{LINES[n - 1]}.</strong> {children}</span></li></ol>;
}

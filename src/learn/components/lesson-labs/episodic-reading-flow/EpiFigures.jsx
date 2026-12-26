import { C, Canvas, Figure, Key, L, Mark, Picture, R, T, fixed, ink, num } from './EpiShared.jsx';
import { mean, nearChance, pulls } from '../../../data/episodic-model.js';
import results from '../../../data/episodic-results.js';

/* Drawings of the lesson Episodic Training. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
/** One look for each way of training, in every drawing. */
export const looks = {
  names: { name: 'classifier over 360 names', short: 'classifier', shape: 'square', c: ink.names },
  '5-way': { name: 'three 5-way cards', short: '5-way cards', shape: 'circle', c: ink.cards },
  '60-way': { name: 'one 60-way card', short: '60-way card', shape: 'triangle', c: ink.wide },
};
export const simple = { 'stroke directions': { name: 'stroke directions, nothing learned', dash: '2 4' }, 'stroke directions + linear map': { name: 'stroke directions + learned linear map', dash: '8 4' } };

/* The 120 drawings of one batch: 15 signs, one column each, 8 drawings of each. */
function Batch({ x, y, size, frames }) {
  return <g>{Array.from({ length: 15 }, (_, s) => Array.from({ length: 8 }, (_, w) => <Picture key={`${s},${w}`} sign={s} writer={w} x={x + s * size} y={y + w * size} size={size - 0.8} />))}
    {frames && Array.from({ length: 15 }, (_, s) => <R key={s} x={x + s * size - 0.4} y={y - 0.4} w={size} h={size} c={ink.support} sw={1.6} r={0} />)}</g>;
}
const Bracket = ({ x0, x1, y, c }) => <L plain c={c} sw={2} p={[[x0, y - 4], [x0, y], [x1, y], [x1, y - 4]]} />;
export function BatchFigure() {
  return <Figure id="batch"><Canvas label="The same 120 drawings, 15 signs with 8 drawings each, used twice. Above, a naming lesson: every drawing is compared with 360 stored columns. Below, three cards of five signs: the first drawing of each sign is framed as the example, the other seven are asked, and each is compared with the five signs of its own card." height={E => 2 * 8 * Math.min(18, (E - 8) / 15) + 106} max={300}>
    {E => { const size = Math.min(18, (E - 8) / 15), x = (E - 15 * size) / 2, h = 8 * size; return <g>
      <T x={x} y={10} a="start" c={ink.names} b>as a naming lesson</T><Batch x={x} y={17} size={size} />
      {Array.from({ length: 45 }, (_, i) => <R key={i} x={x + i * 15 * size / 45} y={h + 25} w={15 * size / 45 - 1.4} h={9} c="none" sw={0} r={0} fill={ink.names} />)}
      <T x={x} y={h + 46} a="start">in the sum: all 360 names</T>
      <T x={x} y={h + 66} a="start" c={ink.cards} b>as three cards</T><Batch x={x} y={h + 73} size={size} frames />
      {[0, 1, 2].map(c => <Bracket key={c} x0={x + c * 5 * size + 2} x1={x + (c + 1) * 5 * size - 3} y={2 * h + 82} c={ink.cards} />)}
      <T x={x} y={2 * h + 97} a="start">in the sum: the 5 on its card</T></g>; }}
  </Canvas><Key items={[{ name: 'example on a card', shape: 'square', hollow: true, c: ink.support }, { name: 'a stored column (45 of the 360 are drawn)', shape: 'square', c: ink.names }]} /></Figure>;
}

export function MatchFigure() {
  const Card = ({ from, x, y, size, gap }) => <g>{[0, 1, 2, 3, 4].map(i => <g key={i}><Picture sign={from + i} writer={(i * 3) % 8} x={x + i * (size + gap)} y={y} size={size} /><R x={x + i * (size + gap) - 1.5} y={y - 1.5} w={size + 3} h={size + 3} c={ink.support} sw={2.4} r={1} /><Picture sign={from + i} writer={(i * 3 + 4) % 8} x={x + i * (size + gap)} y={y + size + 7} size={size} /></g>)}</g>;
  return <Figure id="match"><Canvas label="Two cards of the same shape, each with five signs, one example and one query of each shown. The upper one is a training card with past signs, the lower one an exam card with new signs. The rule is the same, the signs are not." height={178} max={300}>
    {E => { const size = 27, gap = (E - 12 - 5 * size) / 4; return <g><T x={4} y={10} a="start" c={ink.text}>a practice card: past signs</T><Card from={0} x={6} y={19} size={size} gap={gap} />
      <T x={4} y={101} a="start" c={ink.text}>an exam card: new signs</T><Card from={15} x={6} y={110} size={size} gap={gap} /></g>; }}
  </Canvas><Key items={[{ name: 'example', shape: 'square', hollow: true, c: ink.support }, { name: 'query: which of the five?', shape: 'square', c: '#4a4640' }]} /></Figure>;
}

/* The hand example of section 4. */
export const pinch = [2, 2], jars = { cumin: [1, 2], mustard: [4, 2], vanilla: [1, 5], 'far jar': [9, 9], caraway: [2.5, 3] };
export const shelf = names => names.map(name => ({ name, at: jars[name] }));
/* Where a name can stand: beside its mark on the first side on which it covers no other name. */
const span = 6.2;
function placeNames(b, names, at, grain, arrows, title = true) {
  const taken = [[b.x(grain[0]) - 5, b.y(grain[1]) - 5, b.x(grain[0]) + 5, b.y(grain[1]) + 5], title ? [20, b.y(10) - 4, 94, b.y(10) + 13] : [8, b.y(10) - 19, 82, b.y(10) - 6]], where = {};
  names.forEach(n => { const [x, y] = at[n]; taken.push([b.x(x) - 5, b.y(y) - 5, b.x(x) + 5, b.y(y) + 5]); });
  arrows.forEach(([dx, dy]) => { for (let t = 0.1; t <= 1.01; t += 0.1) { const x = b.x(grain[0]) + t * dx, y = b.y(grain[1]) - t * dy; taken.push([x - 4, y - 3, x + 4, y + 3]); } });
  [...names].sort((a, c) => (c === 'caraway') - (a === 'caraway')).forEach(n => {
    const x = b.x(at[n][0]), y = b.y(at[n][1]), w = n.length * span, above = [x - w / 2, y - 18], below = [x - w / 2, y + 6], right = [x + 8, y - 6], left = [x - w - 8, y - 6];
    const choices = (n === 'mustard' || n === 'far jar' ? [below, above, right, left] : n === 'caraway' ? [right, [x + 7, y - 13], left, above, below, [x - w / 2, y + 18]] : [above, left, right, below, [x - w - 7, y - 18], [x - w - 7, y + 7], [x + 7, y - 18], [x + 7, y + 7], [x - w / 2, y - 30], [x - w / 2, y + 18], [x - w / 2, y + 30], [x - w / 2, y - 42]]).map(([u, v]) => [Math.max(b.x(0) + 3, Math.min(b.x(10) + 4 - w, u)), v]);
    const free = choices.find(([u, v]) => taken.every(([p, q, r, s]) => u + w < p + 0.5 || u > r - 0.5 || v + 12 < q + 0.5 || v > s - 0.5) && v + 12 < b.y(-1.5) + 1 && v > b.y(10.4) - 12) ?? choices[0];
    where[n] = free; taken.push([free[0], free[1], free[0] + w, free[1] + 12]);
  });
  return where;
}
/** Jars, the pinch, and one arrow per rival, 26 units long for a pull of 1. */
export function Plane({ b, names, at = jars, grain = pinch, off = [], long = 26, title = true }) {
  const on = names.filter(n => !off.includes(n)), r = pulls(on.map(name => ({ name, at: at[name] })), grain), spot = placeNames(b, names, at, grain, r.pull.slice(1).map(v => v.map(k => k * long)).filter(v => Math.hypot(...v) > 6), title), px = b.x(grain[0]), py = b.y(grain[1]);
  return <g>{names.map(n => { const [x, y] = at[n], out = off.includes(n); return <g key={n}><Mark x={b.x(x)} y={b.y(y)} shape={n === 'cumin' ? 'square' : 'circle'} size={4} hollow={out} c={out ? ink.axis : n === 'cumin' ? ink.cards : ink.simple} />
    <T x={spot[n][0]} y={spot[n][1] + 10} a="start" c={n === 'cumin' ? ink.cards : ink.neutral}>{n}</T></g>; })}
    {on.map((n, i) => { const [dx, dy] = r.pull[i].map(v => v * long), size = Math.hypot(dx, dy); return i && size > 1 ? <L key={n} c={ink.pull} sw={2.4} head={Math.min(5.5, 0.6 * size + 1)} p={[[px, py], [px + dx, py - dy]]} /> : null; })}
    <Mark x={px} y={py} shape="diamond" size={3.4} c={ink.text} /></g>;
}
export function PullFigure() {
  const panels = [['three jars and a far one', ['cumin', 'mustard', 'vanilla', 'far jar']], ['with caraway on the card', ['cumin', 'mustard', 'vanilla', 'caraway']]];
  const said = panels.map(([, names]) => pulls(shelf(names), pinch));
  return <Figure id="pull"><Canvas label={`A pinch of cumin at sharpness 2, sweetness 2, between jars. Above, mustard pulls it with ${num(said[0].strength, 2)}, vanilla hardly at all, and the far jar has no arrow. Below, with caraway close by, the total pull is ${num(said[1].strength, 2)}.`} height={282} max={320}>
    {E => <g>{panels.map(([title, names], i) => { const y0 = 20 + i * 140, b = plot({ x0: 16, x1: E - 12, y0, y1: y0 + 98, xs: [-0.6, 10], ys: [-1.6, 10] }); return <g key={title}>
      <T x={4} y={y0 - 8} a="start" c={ink.text}>{title}</T><L plain c={ink.axis} p={[[16, y0], [16, y0 + 98], [E - 12, y0 + 98]]} /><T x={E - 12} y={y0 + 111} a="end">sharpness →</T><T x={22} y={y0 + 8} a="start">↑ sweetness</T>
      <Plane b={b} names={names} long={34} /><T x={E - 12} y={y0 + 90} a="end" c={ink.pull}>{`total pull ${fixed(said[i].strength, 2)}`}</T></g>; })}</g>}
  </Canvas><Key items={[{ name: 'the pinch', shape: 'diamond', c: ink.text }, { name: 'its own jar', shape: 'square', c: ink.cards }, { name: 'a rival', shape: 'circle', c: ink.simple }, { name: 'pull of one rival', line: true, c: ink.pull }]} /></Figure>;
}

export function NearFigure() {
  const dots = [5, 15, 30, 60, 120, 360], log = v => Math.log(v);
  return <Figure id="near"><Canvas label={`Chance that at least one of three near signs is a rival, against the number of signs that compete. ${dots.map(n => `${n}: ${percent(nearChance(n), 0)}`).join(', ')}.`} height={184} max={330}>
    {E => { const g = { x0: 36, x1: E - 16, y0: 22, y1: 146 }, b = plot({ ...g, xs: [log(4), log(360)], ys: [0, 1] }); return <g><Axes b={{ ...b, x: v => b.x(log(v)) }} xs={dots} ys={[0, 0.5, 1]} {...g} yText={v => percent(v)} xName="signs in the sum" yName="chance of a near rival" />
      <L plain c={ink.simple} sw={2} p={Array.from({ length: 90 }, (_, i) => { const n = 4 * 90 ** (i / 89); return [b.x(log(n)), b.y(nearChance(n))]; })} />
      {dots.map(n => <g key={n}><Mark x={b.x(log(n))} y={b.y(nearChance(n))} shape={n === 360 ? 'square' : 'circle'} c={n === 360 ? ink.names : ink.cards} size={3.6} />{n < 360 && <T x={b.x(log(n)) - (n > 5 ? 6 : 0)} y={b.y(nearChance(n)) - (n > 5 ? 5 : 8)} a={n > 5 ? 'end' : 'middle'} c={ink.text}>{percent(nearChance(n))}</T>}</g>)}</g>; }}
  </Canvas></Figure>;
}
export function Axes({ b, xs, ys, x0, x1, y0, y1, xName, yName, xText = num, yText = num }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {xs.map(v => <T key={`x${v}`} x={b.x(v)} y={y1 + 13}>{xText(v)}</T>)}{ys.map(v => <T key={`y${v}`} x={x0 - 4} y={b.y(v) + 3.5} a="end">{yText(v)}</T>)}
    <T x={(x0 + x1) / 2} y={y1 + 28}>{xName}</T><T x={2} y={10} a="start">{yName}</T></g>;
}

/** Rows of runs: a small dot for each run, a mark for the mean. rows: [name, values, look]. */
export function Runs({ id, label, rows, xs, ticks, xName, note }) {
  return <Figure id={id}><Canvas label={label} height={rows.length * 31 + 35} max={330}>
    {E => { const y1 = rows.length * 31 + 4, b = plot({ x0: 10, x1: E - 12, y0: 0, y1: 1, xs, ys: [0, 1] }); return <g>
      {ticks.map(v => <g key={v}>{rows.map((_, i) => <L key={i} plain c="#4a4640" p={[[b.x(v), 21 + i * 31], [b.x(v), 29 + i * 31]]} />)}<T x={b.x(v)} y={y1 + 13}>{percent(v)}</T></g>)}<T x={E / 2} y={y1 + 26}>{xName}</T>
      {rows.map(([name, values, look], i) => { const y = 25 + i * 31; return <g key={name}><T x={10} y={y - 9} a="start">{name}</T><L plain c="#4a4640" p={[[10, y], [E - 12, y]]} />
        {values.map((v, j) => <C key={j} x={b.x(v)} y={y} r={1.7} c={look.c} fill={ink.ground} sw={1.3} />)}<Mark x={b.x(mean(values))} y={y} shape={look.shape} c={look.c} size={3.9} /></g>; })}</g>; }}
  </Canvas>{note}</Figure>;
}

/* One sign, eight drawings, three uses. */
export function ShotUsesFigure() {
  const uses = [['1 + 7', 1, 7, 1], ['5 + 3', 5, 3, 5], ['5 + 3, one used', 5, 3, 1]];
  return <Figure id="uses"><Canvas label="Eight drawings of one sign used in three ways. One example and seven judged. Five examples and three judged. Five examples dealt but only the first one used, and three judged." height={150} max={300}>
    {E => { const size = Math.min(27, (E - 8 - 7 * 3) / 8); return <g>{uses.map(([name, k, , used], r) => { const y = 4 + r * 50; return <g key={name}><T x={4} y={y + 7} a="start" c={ink.text}>{name}</T>
      {Array.from({ length: 8 }, (_, w) => { const x = 6 + w * (size + 2.6), idle = w >= used && w < k; return <g key={w}><g opacity={idle ? 0.28 : 1}><Picture sign={3} writer={w} x={x} y={y + 13} size={size} /></g>{w < used && <R x={x - 1} y={y + 12} w={size + 2} h={size + 2} c={ink.support} sw={2.4} r={0} />}{idle && <L plain c={ink.muted} sw={1.6} p={[[x + 2, y + 11 + size], [x + size - 2, y + 15]]} />}</g>; })}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'example, part of the mean', shape: 'square', hollow: true, c: ink.support }, { name: 'no frame: judged', shape: 'square', c: '#4a4640' }, { name: 'struck out: dealt, not used', line: true, c: ink.muted }]} /></Figure>;
}

/** Every world as a line from the classifier to the 5-way cards to the 60-way card. */
export function FightFigure() {
  const conditions = [['bare', 'bare, 1,000 steps'], ['tuned', 'tuned, 1,000 steps'], ['long', 'tuned, 3,000 steps']], keys = Object.keys(looks), s = '20-way 1-shot';
  const all = conditions.flatMap(([c]) => keys.flatMap(k => results.runs[c][k][s])).concat(Object.keys(simple).flatMap(k => results.floors[k][s])), lo = Math.floor(20 * Math.min(...all)) / 20, hi = Math.ceil(20 * Math.max(...all)) / 20;
  const ticks = Array.from({ length: Math.round((hi - lo) / 0.05) + 1 }, (_, i) => lo + 0.05 * i);
  return <Figure id="fight"><Canvas label={conditions.map(([c, name]) => `${name}: ${keys.map(k => `${looks[k].short} ${percent(mean(results.runs[c][k][s]), 1)}`).join(', ')}`).join('. ') + `. ${Object.keys(simple).map(k => `${simple[k].name} ${percent(mean(results.floors[k][s]), 1)}`).join(', ')}.`} height={conditions.length * 148 + 4} max={330}>
    {E => <g>{conditions.map(([c, name], i) => { const g = { x0: 36, x1: E - 10, y0: 18 + i * 148, y1: 128 + i * 148 }, b = plot({ ...g, xs: [-0.35, 2.35], ys: [lo, hi] }); return <g key={c}><T x={36} y={g.y0 - 7} a="start" c={ink.text}>{name}</T>
      <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />{ticks.filter((_, j) => j % 2 === 0).map(v => <T key={v} x={32} y={b.y(v) + 3.5} a="end">{percent(v)}</T>)}
      {Object.entries(simple).map(([k, { dash }]) => <L key={k} plain c={ink.simple} sw={2} dash={dash} p={[[g.x0, b.y(mean(results.floors[k][s]))], [g.x1, b.y(mean(results.floors[k][s]))]]} />)}
      {results.runs[c].names[s].map((_, w) => <L key={w} plain c="#6e675c" sw={1} p={keys.map((k, j) => [b.x(j), b.y(results.runs[c][k][s][w])])} />)}
      {keys.map((k, j) => <Mark key={k} x={b.x(j)} y={b.y(mean(results.runs[c][k][s]))} size={4.6} {...looks[k]} />)}</g>; })}</g>}
  </Canvas><Key items={[...Object.values(looks).map(l => ({ ...l, name: `${l.name}, mean` })), { name: 'one world', line: true, c: '#6e675c' }, ...Object.values(simple).map(({ name, dash }) => ({ name, dash, line: true, c: ink.simple }))]} /></Figure>;
}

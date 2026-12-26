import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './RelShared.jsx';
import { found, handRuler, morning, names, usual } from '../../../data/relation-model.js';
import results from '../../../data/relation-results.js';

/* Drawings of the lesson Relation Networks. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
export const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
export const children = [{ shape: 'circle', c: ink.ada }, { shape: 'square', c: ink.bela }, { shape: 'triangle', c: ink.cleo }];
export const childKey = [...names.map((name, i) => ({ name: `${name}, morning`, ...children[i] })), { name: 'found, evening', shape: 'cross', c: ink.text }];

/** A pencil lying from x to x + w. The stroke it writes stands at `mark`: the darker, the thicker. */
export function Pencil({ x, y, w, dark, c, mark }) {
  const tip = Math.min(9, w * 0.3);
  return <g><R x={x} y={y - 4} w={w - tip} h={8} r={0.5} c={c} fill={c} o={0.28} />
    <L plain close c={c} fill={c} o={0.28} p={[[x + w - tip, y - 4], [x + w, y], [x + w - tip, y + 4]]} />
    <L plain close c={c} fill={c} p={[[x + w - 2.6, y - 1.2], [x + w, y], [x + w - 2.6, y + 1.2]]} />
    {mark !== undefined && <L plain c={ink.text} sw={dark * 0.85} p={[[mark, y], [mark + 16, y]]} />}</g>;
}

export function DeskFigure() {
  const rows = [...morning.map((at, i) => ({ name: names[i], at, c: children[i].c })), { name: 'found', at: found, c: ink.text }];
  return <Figure id="desk"><Canvas label="Four pencils drawn to length. In the morning Ada's was 10 cm, Bela's 15 cm and Cleo's 12 cm long. The one found in the evening is 11 cm long. Cleo's writes much darker than the others." height={122} max={320}>
    {E => { const x0 = 44, k = (E - x0 - 60) / 15; return <g>
      <T x={x0} y={11} a="start" c={ink.muted}>length</T><T x={E - 4} y={11} a="end" c={ink.muted}>darkness</T>
      {rows.map(({ name, at, c }, i) => { const y = 27 + i * 21 + (i === 3 ? 12 : 0); return <g key={name}><T x={4} y={y + 4} a="start" c={c}>{name}</T><Pencil x={x0} y={y} w={at[0] * k} dark={at[1]} c={c} mark={E - 38} /><T x={x0 + 8} y={y + 4} a="start" c={ink.text}>{at[0]}</T><T x={E - 4} y={y + 4} a="end">{at[1]}</T></g>; })}
      <L plain c={ink.faint} p={[[4, 83], [E - 4, 83]]} /><L plain dash="2 3" c={ink.line} p={[[x0 + 11 * k, 18], [x0 + 11 * k, 112]]} /></g>; }}
  </Canvas></Figure>;
}

/** Lengths on a line. After the usual 2 cm are added, 10.5 and 15.5 are equally far from 13. */
export function ShiftFigure() {
  return <Figure id="shift"><Canvas label="A line of morning lengths from 9 to 18 cm. The found pencil at 11 is moved to 13. The lengths 10.5 and 15.5 are both 2.5 cm away. The curve of how likely each morning length is starts at 11 and falls: 10.5 is impossible and 15.5 is not." height={132} max={320}>
    {E => { const b = plot({ x0: 12, x1: E - 12, y0: 16, y1: 76, xs: [9, 18], ys: [0, 1] }), curve = Array.from({ length: 71 }, (_, i) => [b.x(11 + i / 10), b.y(Math.exp(-i / 10 / usual))]); return <g>
      <T x={E - 8} y={24} a="end" c={ink.muted}>how likely each</T><T x={E - 8} y={38} a="end" c={ink.muted}>morning length is</T>
      <L plain c={ink.ruler} sw={2.2} fill={ink.ruler} o={0.14} close p={[[b.x(11), b.y(0)], ...curve, [b.x(18), b.y(0)]]} />
      <L plain c={ink.axis} p={[[8, 76], [E - 8, 76]]} />{[9, 12, 15, 18].map(v => <g key={v}><L plain c={ink.axis} p={[[b.x(v), 76], [b.x(v), 79]]} /></g>)}
      <Mark shape="cross" c={ink.text} x={b.x(11)} y={76} /><T x={b.x(11)} y={92} c={ink.text}>11</T>
      <L c={ink.text} p={[[b.x(11) + 6, 101], [b.x(13), 101]]} /><T x={b.x(12.1)} y={114}>+2</T>
      <Mark shape="cross" c={ink.muted} x={b.x(13)} y={76} /><T x={b.x(13)} y={92}>13</T>
      {[10.5, 15.5].map(v => <g key={v}><Mark shape={v < 11 ? 'circle' : 'square'} c={v < 11 ? ink.ada : ink.bela} x={b.x(v)} y={76} /><T x={b.x(v) - (v < 11 ? 9 : 0)} y={92} c={v < 11 ? ink.ada : ink.bela}>{v}</T></g>)}
      <L plain c={ink.muted} dash="3 3" p={[[b.x(13) + 5, 101], [b.x(15.5), 101]]} /><T x={b.x(14.4)} y={114}>2.5 away</T><T x={b.x(10.5) - 9} y={114} a="middle" c={ink.ada}>2.5 away</T><T x={12} y={128} a="start" c={ink.muted}>morning length in cm</T></g>; }}
  </Canvas></Figure>;
}

/** The ruler by hand, drawn as a network: four inputs, four units, one sum. */
export function UnitsFigure() {
  const e = morning[1], h = handRuler(found, e);
  return <Figure id="units"><Canvas label={`The ruler by hand for the found pencil and Bela's. Inputs 11, 5, 15, 5. Units: grown ${h.grown}, worn ${h.worn}, darker 0, paler 0. The sum is ${h.s}, the score ${fixed(h.r, 3)}.`} height={206} max={330}>
    {E => { const xi = 50, xu = E * 0.5, xs = E - 32, ys = [34, 72, 128, 166], uy = [34, 78, 122, 166], mid = 100;
      const wires = [[0, 0], [2, 0], [0, 1], [2, 1], [1, 2], [3, 2], [1, 3], [3, 3]], out = ['−5', '−0.5', '−1', '−1'], value = [h.grown, h.worn, 0, 0], name = ['grown', 'worn', 'darker', 'paler'];
      return <g>{wires.map(([i, u]) => <L key={`${i}${u}`} plain c={i < 2 ? ink.neutral : ink.bela} sw={1.3} dash={i < 2 ? undefined : '5 3'} p={[[xi + 11, ys[i]], [xu - 13, uy[u]]]} />)}
        {uy.map((y, u) => <L key={u} plain c={ink.ruler} sw={1.5} p={[[xu + 13, y], [xs - 13, mid]]} />)}
        <T x={4} y={14} a="start">found</T>{[0, 1].map(i => <g key={i}><C x={xi} y={ys[i]} r={11} c={ink.text} /><T x={xi} y={ys[i] + 4} c={ink.text}>{found[i]}</T><T x={4} y={ys[i] + 4} a="start" c={ink.muted}>{i ? 'dark' : 'long'}</T></g>)}
        <T x={4} y={106} a="start" c={ink.bela}>Bela</T>{[2, 3].map(i => <g key={i}><C x={xi} y={ys[i]} r={11} c={ink.bela} /><T x={xi} y={ys[i] + 4} c={ink.bela}>{e[i - 2]}</T><T x={4} y={ys[i] + 4} a="start" c={ink.muted}>{i > 2 ? 'dark' : 'long'}</T></g>)}
        {uy.map((y, u) => <g key={u}><C x={xu} y={y} r={13} c={ink.ruler} /><T x={xu} y={y + 4} c={ink.text} b>{value[u]}</T><T x={xu} y={y + 25} c={ink.ruler}>{name[u]}</T></g>)}
        {uy.map((y, u) => { const t = [0.34, 0.1, 0.1, 0.34][u]; return <T key={u} x={xu + 13 + t * (xs - xu - 26) + 3} y={y + t * (mid - y) + [-5, 21, 13, 13][u]} a="start">{out[u]}</T>; })}
        <C x={xs} y={mid} r={13} c={ink.ruler} /><T x={xs} y={mid + 4} b c={ink.text}>{fixed(h.s, 0)}</T><T x={E - 3} y={mid - 21} a="end">4 + sum</T><L c={ink.ruler} p={[[xs, mid + 14], [xs, mid + 40]]} /><T x={E - 3} y={mid + 54} a="end" c={ink.ruler} b>{`r = ${fixed(h.r, 3)}`}</T></g>; }}
  </Canvas></Figure>;
}

/** Around the found pencil: where a pencil of the morning counts as "near", for a distance and for the ruler. */
export function RegionFigure() {
  const f = found, half = 0.5;
  return <Figure id="region"><Canvas label="Two planes of morning length and darkness around the found pencil. With a distance the region that counts as near is a circle around it: Ada lies inside. With the ruler it starts just beside the found pencil and stretches far towards longer pencils: Bela lies inside, Ada outside." height={148} max={340}>
    {E => { const w = (E - 10) / 2; return <g>{['distance', 'ruler'].map((name, i) => { const x = 2 + i * (w + 6), b = plot({ x0: x + 6, x1: x + w - 6, y0: 22, y1: 122, xs: [6, 20], ys: [0, 10] });
      const edge = i ? [[f[0] - 4 / 5, f[1]], [f[0], f[1] + 4], [f[0] + 4 / half, f[1]], [f[0], f[1] - 4]] : Array.from({ length: 48 }, (_, j) => [f[0] + 2 * Math.cos(j * Math.PI / 24), f[1] + 2 * Math.sin(j * Math.PI / 24)]);
      return <g key={name}><R x={x} y={16} w={w} h={110} c={ink.faint} r={1} /><T x={x + w / 2} y={11} c={ink.text}>{name}</T><L plain close c={ink.ruler} fill={ink.ruler} o={0.16} sw={1.8} p={edge.map(([u, v]) => [b.x(u), b.y(v)])} />
        {morning.map((at, j) => <Mark key={j} x={b.x(at[0])} y={b.y(at[1])} size={4} {...children[j]} />)}<Mark x={b.x(f[0])} y={b.y(f[1])} size={4} shape="cross" c={ink.text} /></g>; })}
      <T x={2} y={142} a="start" c={ink.muted}>→ longer, ↑ darker in the morning</T></g>; }}
  </Canvas><Key items={childKey} /></Figure>;
}

/** Rows of dots, one dot a run, with the mean as a large mark. */
function Runs({ b, y, values, look }) {
  return <g>{values.map((v, i) => <C key={i} x={b.x(v)} y={y} r={1.8} c={look.c} fill={ink.ground} sw={1.2} />)}<Mark x={b.x(mean(values))} y={y} size={4} {...look} /></g>;
}
function Rows({ E, rows, xs, ticks, top = 16, step = 25, note }) {
  const b = plot({ x0: 12, x1: E - 14, y0: 0, y1: 1, xs, ys: [0, 1] }), floor = top + rows.length * step;
  return <g>{ticks.map(v => <g key={v}>{rows.map((_, i) => <L key={i} plain c={ink.faint} p={[[b.x(v), top + i * step + 3], [b.x(v), top + i * step + 15]]} />)}<T x={b.x(v)} y={floor + 13}>{percent(v)}</T></g>)}
    {rows.map(({ name, values, look }, i) => <g key={name}><T x={4} y={top + i * step} a="start">{name}</T><Runs b={b} y={top + i * step + 9} values={values} look={look} /></g>)}{note && <T x={E / 2} y={floor + 27} c={ink.muted}>{note}</T>}</g>;
}
const looks = { none: { shape: 'square', c: ink.plain }, weights: { shape: 'diamond', c: ink.neutral }, network: { shape: 'circle', c: ink.ruler }, law: { shape: 'cross', c: ink.text } };
export function LadderFigure() {
  const p = results.pencils, at = n => p[n]['as in training'].right, list = [['plain distance', 'none', 'plain distance'], ['usual 2 cm added', 'none', 'usual 2 cm added'], ['weights and a shift', 'weights', 'weights and shift'], ['weights for two sides', 'weights', 'two-sided'], ['learned ruler', 'network', 'joined'], ['knows the law', 'law', 'knows the law']];
  return <Figure id="ladder"><Canvas label={list.map(([name, , key]) => `${name} ${percent(mean(at(key)), 1)}`).join(', ')} height={list.length * 25 + 48} max={330}>
    {E => <Rows E={E} rows={list.map(([name, look, key]) => ({ name, look: looks[look], values: at(key) }))} xs={[0.7, 0.9]} ticks={[0.7, 0.75, 0.8, 0.85, 0.9]} note="right answers, 5 children" />}
  </Canvas><Key items={[{ name: 'nothing learned', ...looks.none }, { name: 'a few weights learned', ...looks.weights }, { name: 'network', ...looks.network }, { name: 'the law of this world', ...looks.law }, { name: 'one seed', shape: 'circle', hollow: true, c: ink.neutral }]} /></Figure>;
}

const signRows = [['plain distance', 'none', 'plain distance'], ['one weight per number', 'weights', 'weights'], ['weights for two sides', 'weights', 'two-sided'], ['our learned ruler', 'network', 'helped']];
export function SignsFigure() {
  const exam = '20 ways, 1 example', at = (part, key) => results.signs[part][key][exam], every = ['usual', 'wear'].flatMap(q => signRows.flatMap(r => at(q, r[2]))), low = Math.floor(10 * Math.min(...every)) / 10, high = Math.ceil(10 * Math.max(...every)) / 10, ticks = Array.from({ length: Math.round((high - low) * 10) + 1 }, (_, i) => low + i / 10);
  return <Figure id="signs"><Canvas label={['usual', 'wear'].map(q => `${q === 'usual' ? 'Same sign' : 'Signs that wear'}: ${signRows.map(([name, , key]) => `${name} ${percent(mean(at(q, key)), 1)}`).join(', ')}`).join('. ')} height={278} max={330}>
    {E => { const b = plot({ x0: 12, x1: E - 14, y0: 0, y1: 1, xs: [low, high], ys: [0, 1] }); return <g>{ticks.map(v => <g key={v}>{[0, 1].map(j => signRows.map((_, i) => <L key={`${j}${i}`} plain c={ink.faint} p={[[b.x(v), 32 + j * 123 + i * 25], [b.x(v), 44 + j * 123 + i * 25]]} />))}<T x={b.x(v)} y={259}>{percent(v)}</T></g>)}
      {['usual', 'wear'].map((q, j) => <g key={q}><T x={4} y={12 + j * 123} a="start" b c={ink.text}>{j ? 'control: signs that wear' : 'the same sign?'}</T>{signRows.map(([name, look, key], i) => <g key={key}><T x={4} y={29 + j * 123 + i * 25} a="start">{name}</T><Runs b={b} y={38 + j * 123 + i * 25} values={at(q, key)} look={looks[look]} /></g>)}</g>)}
      <T x={E / 2} y={274} c={ink.muted}>right answers, 20 ways, 1 example</T></g>; }}
  </Canvas><Key items={[{ name: 'nothing learned', ...looks.none }, { name: 'weights learned', ...looks.weights }, { name: 'network', ...looks.network }, { name: 'one world', shape: 'circle', hollow: true, c: ink.neutral }]} /></Figure>;
}

/** One question, three passes: the found pencil beside each child's, through the same small network. */
export function PassFigure() {
  return <Figure id="pass"><Canvas label="Three rows, one for each child. In each row the two numbers of the found pencil stand beside the two numbers of the child's pencil; all four go through the same small network, which gives one score between 0 and 1." height={148} max={340}>
    {E => { const cell = 19, x0 = 4, nx = x0 + 4 * cell + 24, nw = 46, bx = nx + nw + 26; return <g>
      <T x={x0 + cell} y={12} c={ink.text}>found</T><T x={x0 + 3 * cell} y={12}>child</T><T x={nx + nw / 2} y={12} c={ink.ruler}>network</T><T x={E - 4} y={12} a="end">score</T>
      {morning.map((e, i) => { const y = 24 + i * 38, r = handRuler(found, e).r, w = E - bx - 34; return <g key={i}>
        {[...found, ...e].map((v, j) => <g key={j}><R x={x0 + j * cell} y={y} w={cell} h={20} r={0} c={j < 2 ? ink.text : children[i].c} sw={1.4} /><T x={x0 + (j + 0.5) * cell} y={y + 14} c={j < 2 ? ink.text : children[i].c}>{v}</T></g>)}
        <L c={ink.line} p={[[x0 + 4 * cell + 4, y + 10], [nx - 2, y + 10]]} /><L plain close c={ink.ruler} fill={ink.ruler} o={0.14} p={[[nx, y - 4], [nx + nw, y + 5], [nx + nw, y + 15], [nx, y + 24]]} /><L c={ink.line} p={[[nx + nw + 4, y + 10], [bx - 2, y + 10]]} />
        <R x={bx + 2} y={y + 5} w={w} h={10} r={0} c={ink.faint} sw={1} /><R x={bx + 2} y={y + 5} w={r * w} h={10} r={0} c="none" sw={0} fill={children[i].c} /><T x={E - 4} y={y + 14} a="end">{fixed(r, 2)}</T></g>; })}
      <L plain c={ink.ruler} dash="2 3" p={[[nx + nw / 2, 42], [nx + nw / 2, 58]]} /><L plain c={ink.ruler} dash="2 3" p={[[nx + nw / 2, 80], [nx + nw / 2, 96]]} /><T x={nx + nw / 2} y={140} c={ink.ruler}>the same weights in every row</T></g>; }}
  </Canvas></Figure>;
}

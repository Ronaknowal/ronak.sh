import { C, Canvas, Figure, Key, L, Mark, Print, R, T, fixed, ink, num } from './SslpShared.jsx';
import { BOX_TURNS } from '../../../data/ssl-pretext-data.js';
import { RESULTS } from '../../../data/ssl-pretext-results.js';

/* Drawings of the lesson on pretext tasks. Every one fits the narrowest column (236 units). */

const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
const { boxes, steps, colour } = RESULTS;
const HERO = 12;

export function BoxFigure() {
  return <Figure id="box"><Canvas max={330} height={E => (E - 4) / 6 * 2 + 4} label="Twelve small drawn prints as they came off the scanner, lying any way round: houses, trees, mugs, lamps, boats and other things. Each has an orange date in what was its lower right corner.">
    {E => { const w = (E - 4) / 6; return BOX_TURNS.map((k, i) => <Print key={i} x={2 + (i % 6) * w + 1.5} y={2 + Math.floor(i / 6) * w + 1.5} size={w - 3} i={i} />); }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ the exam */
const SHARES = [0.58, 0.13, 0.21, 0.08];
export function ExamFigure() {
  return <Figure id="exam"><Canvas max={300} height={334} label="One print is turned by zero, one, two and three quarter turns against the clock. The number of turns k is the right answer. The print goes through an encoder of three layers, 12 maps of 16 by 16, 24 of 8 by 8 and 36 of 4 by 4, which are the features h, 576 numbers. A small head gives four shares: 0.58 for no turn, 0.13, 0.21 and 0.08.">
    {E => { const w = E / 4, s = 42, mid = E / 2, x0 = 12, bar = E - x0 - 92; return <g>
      {[0, 1, 2, 3].map(k => <g key={k}><Print x={(k + 0.5) * w - s / 2} y={3} size={s} i={HERO} k={k} /><T x={(k + 0.5) * w} y={59} c={ink.text} b>{`k = ${k}`}</T></g>)}
      <L p={[[w / 2, 64], [w / 2, 76], [mid - 74, 76], [mid - 74, 88]]} />
      {[[-74, 34, 5, '12 maps', '16 × 16'], [-6, 24, 7, '24 maps', '8 × 8'], [58, 15, 9, '36 maps', '4 × 4']].map(([dx, size, n, a, b], i) => <g key={a}>
        {Array.from({ length: n }, (_, j) => <R key={j} x={mid + dx - size / 2 + (j - n / 2) * 2.6} y={100 + (34 - size) / 2 + (j - n / 2) * 1.6} w={size} h={size} r={0} c={ink.neutral} fill={ink.fill} sw={1} />)}
        {i < 2 && <L p={[[mid + dx + size / 2 + 13, 117], [mid + [-6, 58][i] - [12, 7.5][i] - 13, 117]]} />}
        <T x={mid + dx} y={155}>{a}</T><T x={mid + dx} y={168} c={ink.muted}>{b}</T></g>)}
      <T x={2} y={193} a="start" c={ink.text} b>encoder f: kept</T><T x={E - 2} y={193} a="end" c={ink.text}>h: 576 numbers</T>
      <L plain c={ink.muted} dash="5 4" p={[[2, 201], [E - 2, 201]]} /><L p={[[mid + 58, 172], [mid + 58, 184]]} />
      <T x={2} y={217} a="start" c={ink.text} b>head: thrown away later</T>
      {SHARES.map((p, k) => { const y = 226 + k * 22; return <g key={k}><T x={x0} y={y + 11} a="start">{`k = ${k}`}</T><R x={x0 + 40} y={y} w={bar} h={15} r={0} c={ink.axis} /><R x={x0 + 40} y={y} w={bar * p} h={15} r={0} c={ink.text} fill={ink.text} o={k ? 0.18 : 0.5} /><T x={E - 4} y={y + 11} a="end" c={ink.text} b={!k}>{fixed(p, 2)}</T></g>; })}
      <T x={x0} y={328} a="start">right answer here: k = 0</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ over the steps */
export function StepsFigure({ names = ['as scanned'], id = 'steps' }) {
  const looks = steps['as scanned'].looks, style = { 'as scanned': { c: ink.neutral, shape: 'circle' }, both: { c: ink.text, shape: 'square', dash: '6 3' } };
  const panels = [['exam score, new prints', 'exam', 0.25], ['kind score, 20 labels of each kind', 'kind', 0.125]];
  return <Figure id={id}><Canvas max={330} height={262} label={names.map(n => `${n}: ${looks.map((t, i) => `after ${t} steps exam ${fixed(mean(steps[n].exam[i]), 2)}, kind ${fixed(mean(steps[n].kind[i]), 2)}`).join('; ')}.`).join(' ')}>
    {E => panels.map(([title, key, guess], p) => { const y0 = 24 + p * 114, X = i => 34 + i * (E - 48) / (looks.length - 1), Y = v => y0 + 76 - v * 76; return <g key={key}>
      <T x={2} y={y0 - 11} a="start" c={ink.text} b>{title}</T>
      {[0, 0.5, 1].map(v => <g key={v}><T x={24} y={Y(v) + 3.6} a="end">{num(v, 1)}</T><L plain c={ink.axis} dash="1 4" p={[[28, Y(v)], [E - 6, Y(v)]]} /></g>)}
      <L plain c={ink.muted} dash="2 3" sw={1.6} p={[[28, Y(guess)], [E - 6, Y(guess)]]} />
      {names.map(n => <g key={n}><L plain close c="none" fill={style[n].c} o={0.28} p={[...steps[n][key].map((v, i) => [X(i), Y(Math.max(...v))]), ...steps[n][key].map((v, i) => [X(i), Y(Math.min(...v))]).reverse()]} />
        <L plain sw={1.8} c={style[n].c} dash={style[n].dash} p={steps[n][key].map((v, i) => [X(i), Y(mean(v))])} />
        {steps[n][key].map((v, i) => <Mark key={i} x={X(i)} y={Y(mean(v))} shape={style[n].shape} c={style[n].c} size={2} />)}</g>)}
      {p === 1 && <g>{looks.map((t, i) => (t === 25 || t === 700 ? null : <T key={t} x={i === looks.length - 1 ? E - 2 : X(i)} a={i === looks.length - 1 ? 'end' : 'middle'} y={y0 + 92}>{t}</T>))}<T x={E / 2} y={y0 + 109}>training steps</T></g>}</g>; })}
  </Canvas><Key items={[...names.map(n => ({ name: n === 'both' ? 'date covered and light levelled' : n, shape: style[n].shape, c: style[n].c })), { name: 'guessing', line: true, dash: '2 3', c: ink.muted }]} />
    <p className="sslp-caption-note">Marks are means of ten trainings. The shaded band runs from the lowest to the highest of the ten; where it cannot be seen, they nearly agree. The looks are drawn at equal distances: 0, 25, 50, 100, 200, 400, 700 and 1,000 steps.</p></Figure>;
}

/* ------------------------------------------------ taken apart */
export function Up({ x, y, k = 0, c, size = 13 }) {
  const a = Math.PI / 2 + k * Math.PI / 2, dx = Math.cos(a) * size / 2, dy = -Math.sin(a) * size / 2;
  return <L p={[[x - dx, y - dy], [x + dx, y + dy]]} c={c} sw={2.4} head={6} />;
}
export function ApartFigure() {
  const parts = [[17, 'the thing', ink.thing], [18, 'the light', ink.light], [19, 'the date', ink.date]];
  return <Figure id="apart"><Canvas max={300} height={120} label="One print taken into three parts that each have an up: the house on its paper, light that is brighter at the top, and the orange date in the lower right corner.">
    {E => { const w = E / 4, s = Math.min(50, w - 9); return <g><Print x={w / 2 - s / 2} y={6} size={s} i={HERO} /><T x={w / 2} y={s + 23} c={ink.text}>print</T>
      {parts.map(([i, name, c], j) => { const x = (j + 1.5) * w; return <g key={name}><T x={(j + 1) * w} y={s / 2 + 10} c={ink.text}>{j ? '+' : '='}</T><Print x={x - s / 2} y={6} size={s} i={i} /><T x={x} y={s + 23} c={c}>{name.slice(4)}</T><Up x={x} y={s + 41} c={c} size={18} /></g>; })}
      <T x={w / 2} y={s + 45} c={ink.muted}>up:</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ repairs */
export function RepairsFigure() {
  const rows = [[12, 'as scanned'], [13, 'date covered'], [14, 'light levelled'], [15, 'both']];
  return <Figure id="repairs"><Canvas max={330} height={4 * 58} label="The same print after each repair, upright and after a quarter turn. As scanned: light from above and a date. Date covered: all four corners are grey, both ways round. Light levelled: top and bottom equally bright. Both: grey corners and even light.">
    {E => rows.map(([i, name], r) => <g key={name}><Print x={3} y={r * 58 + 3} size={50} i={i} /><Print x={59} y={r * 58 + 3} size={50} i={i} k={1} /><T x={117} y={r * 58 + 32} a="start" c={ink.text}>{name}</T></g>)}
  </Canvas><p className="sslp-caption-note">Left: upright. Right: after one quarter turn. A repair must look the same after every turn, so all four corners get the same cover.</p></Figure>;
}

function DotRow({ values, X, y, c = ink.neutral }) {
  return <g>{values.map((v, k) => <C key={k} x={X(v)} y={y + ((k % 3) - 1) * 2.6} r={1.6} c={c} fill={c} sw={0.5} />)}<L plain sw={2.8} c={ink.text} p={[[X(mean(values)), y - 7], [X(mean(values)), y + 7]]} /></g>;
}
export function BoxesFigure() {
  const rows = ['as scanned', 'date covered', 'light levelled', 'both', 'plain'];
  const say = { plain: 'plain prints (reference)' };
  return <Figure id="boxes"><Canvas max={340} height={rows.length * 52 + 34} label={rows.map(n => `${n}: exam ${fixed(mean(boxes[n].exam), 2)}, kind score ${fixed(mean(boxes[n]['kind 20']), 2)}, untrained ${fixed(mean(boxes[n]['untrained 20']), 2)}, edge directions ${fixed(mean(boxes[n]['edges 20']), 2)}`).join('. ') + '.'}>
    {E => { const X = v => 8 + v * (E - 18); return <g>
      {rows.map((n, i) => { const y = 14 + i * 52; return <g key={n}><T x={3} y={y} a="start" c={ink.text} b>{say[n] ?? n}</T>
        <L plain c={ink.axis} p={[[X(0), y + 22], [X(1), y + 22]]} />{[0, 0.25, 0.5, 0.75, 1].map(v => <L key={v} plain c={ink.axis} p={[[X(v), y + 19], [X(v), y + 25]]} />)}
        <Mark x={X(mean(boxes[n]['untrained 20']))} y={y + 22} c={ink.muted} size={4} hollow />
        <Mark x={X(mean(boxes[n]['edges 20']))} y={y + 22} shape="diamond" c={ink.hand} size={3.8} />
        <DotRow values={boxes[n]['kind 20']} X={X} y={y + 22} />
        <Mark x={X(mean(boxes[n].exam))} y={y + 22} shape="square" c={ink.date} size={3.6} hollow /></g>; })}
      {[0, 0.5, 1].map(v => <T key={v} x={X(v) + (v === 0 ? 2 : v === 1 ? -4 : 0)} y={rows.length * 52 + 14}>{num(v, 1)}</T>)}<T x={E / 2} y={rows.length * 52 + 29}>share right</T></g>; }}
  </Canvas><Key items={[{ name: 'exam score, mean of ten', shape: 'square', hollow: true, c: ink.date }, { name: 'kind score of one trained network', shape: 'circle', c: ink.neutral }, { name: 'mean of the ten: a stroke', line: true, c: ink.text }, { name: 'kind score, the same networks untrained', shape: 'circle', hollow: true, c: ink.muted }, { name: 'kind score, edge directions written by hand', shape: 'diamond', c: ink.hand }]} /></Figure>;
}

/* ------------------------------------------------ neighbours and puzzles */
export function NeighbourFigure() {
  return <Figure id="neighbours"><Canvas max={330} height={264} label="Above: a middle patch with eight neighbours around it, numbered 1 to 8, with gaps between them and small random shifts. The question is at which of the eight places a second patch was. Below: a print cut into nine tiles, shuffled; the question is the order.">
    {E => { const s = 27, step = 41, cx = E / 2, cy = 79, jitter = [[1, -2], [-2, 1], [2, 2], [-1, -2], [2, 0], [-2, 2], [0, -2], [2, 1]]; let n = 0; const order = [4, 0, 7, 2, 8, 5, 1, 6, 3], w = 24; return <g>
      <T x={2} y={11} a="start" c={ink.text} b>which place?</T>
      {[-1, 0, 1].flatMap(r => [-1, 0, 1].map(c => { if (!r && !c) return <g key="m"><R x={cx - s / 2} y={cy - s / 2} w={s} h={s} c={ink.text} fill={ink.text} o={0.25} sw={2.4} r={0} /></g>;
        const [dx, dy] = jitter[n]; n += 1; const x = cx + c * step + dx, y = cy + r * step + dy; return <g key={n}><R x={x - s / 2} y={y - s / 2} w={s} h={s} c={ink.neutral} dash="4 3" r={0} /><T x={x} y={y + 3.6} c={ink.text}>{n}</T></g>; }))}
      <T x={2} y={160} a="start" c={ink.text} b>which order?</T>
      {[0, 1].flatMap(side => Array.from({ length: 9 }, (_, i) => { const t = side ? i : order[i], col = i % 3, row = Math.floor(i / 3), x0 = side ? E / 2 + 22 : E / 2 - 22 - 3 * w - 6;
        return <Print key={`${side}${i}`} x={x0 + col * (w + 3)} y={172 + row * (w + 3)} size={w} i={HERO} part={[(t % 3) * 11, Math.floor(t / 3) * 11, 10, 10]} />; }))}
      <L p={[[E / 2 - 12, 211], [E / 2 + 12, 211]]} /></g>; }}
  </Canvas></Figure>;
}

export function LensFigure() {
  return <Figure id="lens"><Canvas max={300} height={250} label="A grid of points photographed through a lens. The magenta copy lies a little farther from the centre than the green copy, more so towards the edge. Patch A lies left of the centre with a magenta fringe on its left. Patch B lies below and to the right with a fringe on the right and below.">
    {E => { const cx = E / 2, cy = 110, u = Math.min(14, (E - 26) / 17), grow = 1.13, at = [[-6, 0, 'A'], [3, 3, 'B']]; return <g>
      <R x={cx - 7.7 * u} y={cy - 7.2 * u} w={15.4 * u} h={14.4 * u} c={ink.line} r={2} />
      {[-6, -3, 0, 3, 6].flatMap(a => [-6, -3, 0, 3, 6].map(b => <g key={`${a}${b}`}><Mark x={cx + a * u * grow} y={cy + b * u * grow} c="#e07be0" size={3} hollow /><Mark x={cx + a * u} y={cy + b * u} c="#7fd6a0" size={1.8} /></g>))}
      {at.map(([a, b, name]) => <g key={name}><R x={cx + a * u * 1.065 - 11} y={cy + b * u * 1.065 - 11} w={22} h={22} c={ink.text} sw={2} r={0} /><T x={cx + a * u * 1.065 + (name === 'A' ? 0 : 18)} y={cy + b * u * 1.065 + (name === 'A' ? -16 : 4)} c={ink.text} b>{name}</T></g>)}
      <T x={cx} y={cy + 7.2 * u + 18}>the photo, centre in the middle</T></g>; }}
  </Canvas><Key items={[{ name: 'green copy', shape: 'circle', c: '#7fd6a0' }, { name: 'red and blue copy (magenta), drawn 13% larger; in the sum below it is 1/64 larger', shape: 'circle', hollow: true, c: '#e07be0' }]} /></Figure>;
}

/* ------------------------------------------------ colour from grey */
export function GreyFigure() {
  return <Figure id="grey"><Canvas max={330} height={E => (E - 4) / 6 * 2 + 34} label="Above, six things in grey, which is all the network sees. Below, the same six pictures with their paint: amber, blue, rose or cyan.">
    {E => { const w = (E - 4) / 6; return <g>{Array.from({ length: 6 }, (_, i) => <g key={i}><Print x={2 + i * w + 1.5} y={16} size={w - 3} i={26 + i} /><Print x={2 + i * w + 1.5} y={16 + w + 14} size={w - 3} i={20 + i} /></g>)}
      <T x={3} y={11} a="start">what the network sees</T><T x={3} y={w + 26} a="start">what it is asked for: the paint</T></g>; }}
  </Canvas></Figure>;
}
export function CustomFigure() {
  const rows = [['0', '0 of 10', 0.25], ['0.5', '5 of 10', 0.625], ['0.9', '9 of 10', 0.925]];
  return <Figure id="custom"><Canvas max={340} height={rows.length * 52 + 34} label={rows.map(([k, n]) => `Custom kept: ${n}. Exam ${fixed(mean(colour[k].exam), 2)}, kind score ${fixed(mean(colour[k].trained['kind 20']), 2)}, untrained ${fixed(mean(colour[k].untrained['kind 20']), 2)}, edge directions ${fixed(mean(colour[k].edges['kind 20']), 2)}`).join('. ') + '.'}>
    {E => { const X = v => 8 + v * (E - 18); return <g>
      {rows.map(([k, n, best], i) => { const y = 14 + i * 52, b = colour[k]; return <g key={k}><T x={3} y={y} a="start" c={ink.text} b>{`custom kept: ${n}`}</T>
        <L plain c={ink.axis} p={[[X(0), y + 22], [X(1), y + 22]]} /><L plain c={ink.date} sw={2} dash="2 2" p={[[X(best), y + 12], [X(best), y + 32]]} />
        <Mark x={X(mean(b.untrained['kind 20']))} y={y + 22} c={ink.muted} size={4} hollow /><Mark x={X(mean(b.edges['kind 20']))} y={y + 22} shape="diamond" c={ink.hand} size={3.8} /><DotRow values={b.trained['kind 20']} X={X} y={y + 22} />
        <Mark x={X(mean(b.exam))} y={y + 22} shape="square" c={ink.date} size={3.6} hollow /></g>; })}
      {[0, 0.5, 1].map(v => <T key={v} x={X(v) + (v === 0 ? 2 : v === 1 ? -4 : 0)} y={rows.length * 52 + 14}>{num(v, 1)}</T>)}<T x={E / 2} y={rows.length * 52 + 29}>share right</T></g>; }}
  </Canvas><Key items={[{ name: 'exam score: which paint? mean of ten', shape: 'square', hollow: true, c: ink.date }, { name: 'best possible exam score', line: true, dash: '2 2', c: ink.date }, { name: 'kind score of one trained network', shape: 'circle', c: ink.neutral }, { name: 'mean of the ten: a stroke', line: true, c: ink.text }, { name: 'kind score, untrained', shape: 'circle', hollow: true, c: ink.muted }, { name: 'kind score, edge directions written by hand', shape: 'diamond', c: ink.hand }]} /></Figure>;
}

/* ------------------------------------------------ marks against use */
export function MarksFigure() {
  const list = [['as scanned', 'A'], ['date covered', 'B'], ['light levelled', 'C'], ['one box', 'D'], ['both', 'E'], ['plain', 'F'], ['plain, covered', 'G']];
  const points = [...list.map(([n, s]) => ({ n, s, x: boxes[n].exam, y: boxes[n]['kind 20'] })), { n: 'date exam', s: 'H', x: RESULTS['last digit'].exam, y: RESULTS['last digit']['kind 20'] }];
  const names = { 'one box': 'light levelled, one grey box on the date', both: 'both repairs (squares)', plain: 'plain prints', 'plain, covered': 'plain prints, corners covered (rings)', 'date exam': 'another exam: read the last digit of the date (diamonds)' };
  return <Figure id="marks"><Canvas max={320} height={226} label={points.map(p => `${p.s}, ${names[p.n] ?? p.n}: exam ${fixed(mean(p.x), 2)}, kind ${fixed(mean(p.y), 2)}`).join('. ') + '.'}>
    {E => { const X = v => 36 + (v - 0.7) / 0.32 * (E - 44), Y = v => 186 - v * 164, full = points.filter(p => mean(p.x) > 0.97).sort((p, q) => mean(q.y) - mean(p.y)); return <g>
      {[0, 0.5, 1].map(v => <g key={v}><T x={30} y={Y(v) + 3.6} a="end">{num(v, 1)}</T><L plain c={ink.axis} dash="1 4" p={[[34, Y(v)], [E - 4, Y(v)]]} /></g>)}
      {[0.7, 0.8, 0.9, 1].map(v => <g key={v}><T x={X(v)} y={202}>{num(v, 1)}</T><L plain c={ink.axis} p={[[X(v), 186], [X(v), 190]]} /></g>)}
      {points.map(p => p.x.map((x, i) => <Mark key={p.s + i} x={X(x)} y={Y(p.y[i])} shape={{ H: 'diamond', E: 'square' }[p.s] ?? 'circle'} c={{ H: ink.date, E: ink.text, G: ink.neutral }[p.s] ?? ink.muted} hollow={p.s === 'G'} size={{ G: 2.6, E: 2 }[p.s] ?? 1.7} />))}
      {full.map((p, i) => { const x = X(1) - 44, y = Y(mean(full[0].y)) - 14 + i * 13; return <g key={p.s}><L plain c={ink.axis} p={[[x + 6, y], [X(mean(p.x)) - 5, Y(mean(p.y))]]} /><T x={x} y={y + 3.6} c={ink.text} b>{p.s}</T></g>; })}
      {[['E', 24], ['F', 25], ['G', -21]].map(([s, dy]) => { const p = points.find(q => q.s === s); return <T key={s} x={X(mean(p.x))} y={Y(mean(p.y)) + dy + 3.6} c={ink.text} b>{s}</T>; })}
      <T x={2} y={11} a="start" c={ink.text}>kind score, 20 labels of each kind</T><T x={E / 2 + 16} y={219} c={ink.text}>exam score</T></g>; }}
  </Canvas><ul className="sslp-letters">{points.map(p => <li key={p.s}><strong>{p.s}</strong> {names[p.n] ?? p.n}</li>)}</ul></Figure>;
}

export function FieldsFigure() {
  return <Figure id="fields"><Canvas max={300} height={E => (E - 4) / 3 + 2} label="Three drawn photographs of fields from above, with rows running in different directions, a few trees with dark shadows above them, and a white mark in the upper right corner.">
    {E => { const w = (E - 4) / 3; return [0, 1, 2].map(i => <Print key={i} x={2 + i * w + 2} y={2} size={w - 4} i={48 + i} />); }}
  </Canvas></Figure>;
}

import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './NtmShared.jsx';
import { NEW_SLIP, RACK, addSlip, hardLoss, read, rubOut, softLoss } from '../../../data/ntm-model.js';
import results from '../../../data/ntm-results.js';

/* Drawings of the lesson Neural Turing Machines & Differentiable Memory. Every one fits the narrowest column (236 units). */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const TICKS = ['taxi', 'breakfast', 'wake-up'];

/** The six boxes of a slip as small squares; a tick fills its box. */
function Slip({ x, y, ticks, c = ink.neutral, size = 5 }) {
  return <g>{ticks.map((v, i) => <R key={i} x={x + (i % 3) * (size + 1.6)} y={y + (i > 2 ? size + 1.6 : 0)} w={size} h={size} c={c} sw={1} r={0.6} fill={v ? c : 'none'} />)}</g>;
}
const CALLS = [[1, 0, 0, 0, 1, 0], [0, 1, 1, 0, 0, 0], [1, 1, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0], [0, 1, 0, 0, 1, 1]];

export function RackFigure() {
  return <Figure id="rack"><Canvas label="Left, the porter’s head: one small box in which the slips of the night lie on top of each other. Right, a rack with eight numbered holes. The first five hold one slip each, in the order of the calls. The others are empty." height={122} max={330}>
    {E => { const x = E - 140, w = 34; return <g>
      <T x={36} y={12} c={ink.text}>in the head</T><R x={6} y={34} w={60} h={46} c={ink.warn} sw={2} fill={ink.fill} />
      {CALLS.map((t, i) => <Slip key={i} x={14 + i * 7} y={42 + (i * 11) % 20} ticks={t} c={i % 2 ? ink.muted : ink.neutral} />)}
      <T x={36} y={98}>fixed size</T>
      <T x={x + 68} y={12} c={ink.text}>in the rack</T>
      {range(0, 7, 7).map(i => { const hx = x + (i % 4) * w, hy = 20 + (i > 3 ? 42 : 0); return <g key={i}><R x={hx} y={hy} w={w} h={42} c={ink.line} fill={ink.fill} r={0} /><T x={hx + 4} y={hy + 11} a="start">{i}</T>{CALLS[i] && <Slip x={hx + 9} y={hy + 20} ticks={CALLS[i]} c={ink.write} />}</g>; })}
      <T x={x + 68} y={118}>one hole for each slip</T></g>; }}
  </Canvas></Figure>;
}

export function ChoiceFigure() {
  return <Figure id="choice"><Canvas label="The loss while the score of hole 1 moves from minus 1 to 3, with the scores 0, 1.2 and 0 for the other holes. The hard choice stays at 2 and falls to 0 in one jump at 1.2. The soft choice falls along a smooth curve." height={186} max={340}>
    {E => { const g = { x0: 28, x1: E - 10, y0: 24, y1: 150 }, b = plot({ ...g, xs: [-1, 3], ys: [0, 2.2] }), score = z => [0, z, 1.2, 0]; return <g>
      <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />
      {[-1, 0, 1, 2, 3].map(v => <T key={v} x={b.x(v)} y={g.y1 + 16}>{num(v)}</T>)}{[0, 1, 2].map(v => <T key={v} x={g.x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
      <T x={2} y={10} a="start">loss</T><T x={(g.x0 + g.x1) / 2} y={g.y1 + 31}>score of hole 1</T>
      <L plain c={ink.warn} sw={2.4} dash="7 4" p={[[b.x(-1), b.y(hardLoss(score(-1)))], [b.x(1.2), b.y(2)], [b.x(1.2), b.y(0)], [b.x(3), b.y(0)]]} />
      <L plain c={ink.read} sw={2.6} p={range(-1, 3, 80).map(z => [b.x(z), b.y(softLoss(score(z)))])} />
      <L plain c={ink.line} dash="2 3" p={[[b.x(1), g.y0], [b.x(1), g.y1]]} />
      <Mark x={b.x(1)} y={b.y(2)} c={ink.warn} shape="square" size={3.6} /><Mark x={b.x(1)} y={b.y(softLoss(score(1)))} c={ink.read} size={4} /></g>; }}
  </Canvas><Key items={[{ name: 'one hole is picked', line: true, dash: '7 4', c: ink.warn }, { name: 'every hole by its share', line: true, c: ink.read }, { name: 'the scores of the example (hole 1 at 1.0)', line: true, dash: '2 3', c: ink.line }]} /></Figure>;
}

/** Four holes as columns, ticks as rows, with the numbers in the cells. `shares` draws the row above. */
export function RackGrid({ E, y, rack, shares, colour = ink.write, title, side, sideName }) {
  const x0 = 62, w = (E - x0 - (side ? 44 : 4)) / 4, h = 17, top = y + 34;
  return <g><T x={2} y={y + 10} a="start" b c={ink.text}>{title}</T>
    {rack.map((_, i) => <T key={i} x={x0 + w * (i + 0.5)} y={y + 29}>{`${i}${shares ? '' : ''}`}</T>)}<T x={2} y={y + 29} a="start">hole</T>
    {side && <T x={E - 20} y={y + 29} c={ink.read}>{sideName}</T>}
    {TICKS.map((name, j) => <g key={name}><T x={2} y={top + h * j + 12} a="start">{name}</T>
      {rack.map((row, i) => <g key={i}><R x={x0 + w * i + 1} y={top + h * j + 1} w={w - 2} h={h - 2} c="#3a3631" sw={1} r={0} fill={colour} o={0.42 * Math.min(1, Math.abs(row[j]))} /><T x={x0 + w * (i + 0.5)} y={top + h * j + 12} c={row[j] > 0.5 ? ink.text : ink.neutral}>{num(row[j], 2)}</T></g>)}
      {side && <T x={E - 20} y={top + h * j + 12} c={ink.read} b={side[j] > 0.5}>{num(side[j], 2)}</T>}</g>)}</g>;
}

export function WriteFigure() {
  const shares = [0, 0.1, 0.9, 0], left = rubOut(RACK, shares, [1, 1, 1]), after = addSlip(left, shares, NEW_SLIP);
  return <Figure id="write"><Canvas label="One write in three steps. Before: hole 2 holds an old slip with taxi and breakfast. After rubbing out: 0.1 of taxi and breakfast is left in hole 2, 0.9 of breakfast and wake-up in hole 1. After adding the new slip: wake-up is 0.9 in hole 2 and 1 in hole 1. A read with the same shares gives 0.09, 0.18 and 0.91." height={296} max={340}>
    {E => <g>
      <RackGrid E={E} y={0} rack={RACK} title="before" side={RACK[2]} sideName="hole 2" />
      <RackGrid E={E} y={100} rack={left} title="rubbed out" />
      <RackGrid E={E} y={200} rack={after} title="new slip added" side={read(after, shares)} sideName="read" /></g>}
  </Canvas><Key items={[{ name: 'how much of a tick a hole holds (number and shade)', shape: 'square', c: ink.write }, { name: 'what comes out when reading', shape: 'square', c: ink.read }]} /></Figure>;
}

export function MachineFigure() {
  return <Figure id="machine"><Canvas label="One turn of the machine. The line of this turn and what was read last turn go into the network. The network gives writing dials and reading dials. The writing dials set the writing shares, and a slip goes into the rack. The reading dials set the reading shares, and a mixture of the holes comes out. What was read goes to the answer and, dashed, to the next turn." height={256} max={340}>
    {E => { const m = E / 2, l = 56, r = E - 60; return <g>
      <T x={l - 6} y={11} c={ink.text}>this turn’s line</T><T x={r + 6} y={11} c={ink.read}>last read</T>
      <L p={[[l, 16], [m - 16, 33]]} head={4.5} /><L c={ink.read} dash="4 3" p={[[r, 16], [m + 16, 33]]} head={4.5} />
      <R x={m - 40} y={35} w={80} h={24} c={ink.text} fill={ink.fill} sw={1.8} r={3} /><T x={m} y={51} b c={ink.text}>network</T>
      <L c={ink.write} sw={2} p={[[m - 22, 60], [l, 82]]} head={4.5} /><L c={ink.read} sw={2} p={[[m + 22, 60], [r, 82]]} head={4.5} />
      <T x={l} y={94} c={ink.write}>writing dials</T><T x={r} y={94} c={ink.read}>reading dials</T>
      <L c={ink.write} sw={2} p={[[l, 99], [l, 122]]} head={4.5} /><L c={ink.read} sw={2} p={[[r, 122], [r, 99]]} head={0.01} plain />
      <R x={14} y={124} w={E - 28} h={52} c={ink.line} fill={ink.fill} r={0} />
      {range(0, 7, 7).map(i => { const w = (E - 28) / 8, x = 14 + w * i; return <g key={i}>{i > 0 && <L plain c={ink.line} p={[[x, 124], [x, 176]]} />}<R x={x + 3} y={127} w={w - 6} h={20} c="none" r={0} fill={ink.write} o={[0, 0.12, 0.85, 0.1, 0, 0, 0, 0][i]} /><R x={x + 3} y={153} w={w - 6} h={20} c="none" r={0} fill={ink.read} o={[0, 0, 0, 0, 0.1, 0.85, 0.1, 0][i]} /></g>; })}
      <T x={m} y={190}>rack: 24 holes, 12 numbers in each</T>
      <L c={ink.read} sw={2} p={[[m, 196], [m, 213]]} head={4.5} /><T x={m} y={226} c={ink.read} b>what was read</T>
      <T x={m} y={246}>to the answer, and to the next turn</T></g>; }}
  </Canvas><Key items={[{ name: 'writing share of a hole (upper strip)', shape: 'square', c: ink.write }, { name: 'reading share of a hole (lower strip)', shape: 'square', c: ink.read }]} /></Figure>;
}

/** Shares over turns. rows: strings with one digit (0 to 9) for each hole. */
export function Heat({ x0, x1, y0, rows, n, colour, cell = 4.6, title }) {
  const w = (x1 - x0) / rows.length, holes = rows[0].length;
  return <g><T x={2} y={y0 - 6} a="start" c={colour} b>{title}</T>
    <R x={x0} y={y0} w={x1 - x0} h={cell * holes} c="#3a3631" sw={1} r={0} />
    {rows.map((s, t) => [...s].map((d, i) => (d === '0' ? null : <R key={`${t}-${i}`} x={x0 + w * t} y={y0 + cell * i} w={w} h={cell} c="none" sw={0} r={0} fill={colour} o={0.08 + 0.92 * Number(d) / 9} />)))}
    <L plain c={ink.text} dash="2 2" sw={1.2} p={[[x0 + w * (n + 0.5), y0 - 3], [x0 + w * (n + 0.5), y0 + cell * holes]]} />
    {[0, holes - 1].map(i => <T key={i} x={x0 - 4} y={y0 + cell * i + 6 + (i ? 1 : 1)} a="end">{i}</T>)}</g>;
}
/** One recorded night: writing above, reading below, answers at the foot. */
export function Trace({ E, trace }) {
  const x0 = 24, x1 = E - 6, w = (x1 - x0) / trace.write.length, n = trace.n;
  return <g><Heat {...{ x0, x1, n }} y0={24} rows={trace.write} colour={ink.write} title="writing: holes 0 to 23" />
    <Heat {...{ x0, x1, n }} y0={160} rows={trace.read} colour={ink.read} title="reading" />
    {trace.right.map((ok, j) => { const x = x0 + w * (n + 1.5 + j); return ok ? <C key={j} x={x} y={279} r={Math.min(1.8, w * 0.35)} c={ink.neutral} fill={ink.neutral} sw={0} /> : <Mark key={j} x={x} y={279} shape="cross" size={Math.min(3, Math.max(1.8, w * 0.4))} c={ink.warn} />; })}
    <T x={x0 + w * n / 2} y={283}>slips come</T><T x={x0 + w * (n + 1.5 + n / 2)} y={299}>answers</T></g>;
}
export const traceKeys = [{ name: 'writing share', shape: 'square', c: ink.write }, { name: 'reading share', shape: 'square', c: ink.read }, { name: 'the bell', line: true, dash: '2 2', c: ink.text }, { name: 'slip given back right', shape: 'circle', c: ink.neutral }, { name: 'at least one tick wrong', shape: 'cross', c: ink.warn }];

export function TraceFigure() {
  const trace = results.traces.find(t => t.id === 'solved' && t.n === 10);
  return <Figure id="trace"><Canvas label="A trained machine on ten slips, in a rack with 24 holes. Across: 21 turns, with the bell in the middle. Before the bell the writing share moves one hole at each turn, and the reading share waits in one place. After the bell the reading share visits the same holes in the same order. All ten answers are right." height={304} max={340}>
    {E => <Trace E={E} trace={trace} />}
  </Canvas><Key items={traceKeys} /></Figure>;
}

export function OrderFigure() {
  return <Figure id="order"><Canvas label="Four holes. The first slip went into hole 2, the second into hole 0, the third into hole 3. Arrows lead from 2 to 0 and from 0 to 3. Hole 1 is empty." height={112} max={320}>
    {E => { const w = (E - 24) / 4, x = i => 12 + w * (i + 0.5); return <g>
      {[0, 1, 2, 3].map(i => <g key={i}><R x={x(i) - w / 2} y={46} w={w} h={36} c={ink.line} fill={ink.fill} r={0} /><T x={x(i)} y={98}>{`hole ${i}`}</T><T x={x(i)} y={68} c={i === 1 ? ink.muted : ink.write}>{['2nd', 'empty', '1st', '3rd'][i]}</T></g>)}
      <L c={ink.read} sw={2} p={[[x(2), 44], [x(2), 26], [x(0) + 6, 26], [x(0) + 6, 44]]} head={5} /><L c={ink.read} sw={2} p={[[x(0) - 6, 44], [x(0) - 6, 12], [x(3), 12], [x(3), 44]]} head={5} /></g>; }}
  </Canvas><Key items={[{ name: 'when the slip came', shape: 'square', c: ink.write }, { name: 'link: “written next”', line: true, c: ink.read }]} /></Figure>;
}

export function LossFigure() {
  const names = { solved: 'solved', lost: 'forgot it (steps 1,400 to 1,450)', half: 'forgot it earlier' }, style = { solved: { c: ink.read }, lost: { c: ink.warn }, half: { c: ink.neutral, dash: '3 3' } };
  return <Figure id="losses"><Canvas label="The loss of three runs during 2,500 steps, on a scale where each line is ten times smaller. All three fall far below a tenth. The solved run stays low, with small bumps. The other two jump up to about 0.6 in the middle of practice and end near 0.5 and 0.2." height={196} max={360}>
    {E => { const b = plot({ x0: 42, x1: E - 8, y0: 24, y1: 156, xs: [0, 2500], ys: [-5, 0] }); return <g>
      {[0, -1, -2, -3, -4].map(v => <g key={v}><L plain c="#2b2824" p={[[42, b.y(v)], [E - 8, b.y(v)]]} /><T x={38} y={b.y(v) + 3.5} a="end">{(10 ** v).toFixed(-v)}</T></g>)}
      {[0, 1000, 2000].map(v => <T key={v} x={b.x(v)} y={169}>{v ? num(v / 1000) + ',000' : 0}</T>)}<T x={2} y={10} a="start">loss</T><T x={(E + 34) / 2} y={186}>practice steps</T>
      {['half', 'solved', 'lost'].map(k => <L key={k} plain sw={2.2} {...style[k]} p={results.losses[k].map((v, i) => [b.x(50 * i + 25), b.y(Math.max(-5, Math.log10(v)))])} />)}</g>; }}
  </Canvas><Key items={['solved', 'lost', 'half'].map(k => ({ name: names[k], line: true, ...style[k] }))} /></Figure>;
}

/** Every run as a dot, in three strips: 10, 20 and 40 slips. rows: [name, runs], a run is its three counts of nights (of 200). */
const ROW = 47, DOT = 4.4;
/** Places for the dots of one strip: solved runs stand above the line, the others hang below it, and no two dots touch. */
export function places(values, mark, w) {
  const taken = [];
  return values.map(v => { const up = v >= mark, x = 3 + v / 200 * (w - 6), way = v > 100 ? -1 : 1;
    for (let col = 0; ; col += 1) for (let level = 0; level < (up ? 4 : 3); level += 1) { const at = { up, x: x + way * col * DOT, y: (up ? -1 : 1) * (3.2 + level * DOT) };
      if (taken.every(t => Math.hypot(t.x - at.x, t.y - at.y) >= DOT - 1e-9)) { taken.push(at); return at; } } });
}
function Runs({ E, rows }) {
  const gap = 12, w = (E - 8 - 2 * gap) / 3, ends = [0, 1, 2].map(i => 4 + i * (w + gap)), foot = 30 + rows.length * ROW;
  return <g>{['10 slips', '20 slips', '40 slips'].map((t, i) => <T key={t} x={ends[i] + w / 2} y={11} c={ink.text}>{t}</T>)}
    {rows.map(([name, runs], k) => { const y = 30 + k * ROW; return <g key={name}><T x={4} y={y} a="start">{name}</T>
      {[0, 1, 2].map(i => <g key={i}><L plain c={ink.axis} p={[[ends[i], y + 22], [ends[i] + w, y + 22]]} />
        {places(runs.map(r => r[i]), i ? 190 : 198, w).map((d, j) => <C key={j} x={ends[i] + d.x} y={y + 22 + d.y} r={1.6} c={d.up ? ink.read : ink.warn} fill={d.up ? ink.read : 'none'} sw={0.9} />)}</g>)}</g>; })}
    {[0, 1, 2].map(i => <g key={i}><T x={ends[i]} y={foot + 4} a="start">0</T><T x={ends[i] + w} y={foot + 4} a="end">200</T></g>)}
    <T x={E / 2} y={foot + 20}>nights entirely right, of 200</T></g>;
}
const runKeys = [{ name: 'above the line: a run that solves or carries over', shape: 'circle', c: ink.read }, { name: 'below the line: a run that does not', shape: 'circle', hollow: true, c: ink.warn }];
const count = (rows, i) => `${rows.filter(r => r[i] >= (i ? 190 : 198)).length} of ${rows.length}`;
export function RunsFigure({ task, id }) {
  const rows = results.runs[task];
  return <Figure id={id}><Canvas label={`Every run as a dot. ${rows.map(([name, runs]) => `${name}: ${count(runs, 0)} at 10 slips, ${count(runs, 1)} at 20, ${count(runs, 2)} at 40`).join('. ')}.`} height={56 + rows.length * ROW} max={360}>
    {E => <Runs E={E} rows={rows} />}
  </Canvas><Key items={runKeys} /></Figure>;
}
export { fixed };

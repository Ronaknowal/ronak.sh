import { Canvas, Figure, H, Key, L, Mark, Photo, R, T, fixed, ink } from './SdstShared.jsx';
import { run } from '../../../data/self-distill-model.js';
import { DRAWERS_TELL, HOUSES } from '../../../data/self-distill-results.js';

/* Drawings of the lesson on self-distillation. Every one fits the narrowest column (236 units). */

/** A short row of numbers in the house book: dark for a low number, light for a high one. */
function Row({ x, y, values, w = 11, h = 14, c = ink.neutral }) {
  return <g>{values.map((v, i) => <R key={i} x={x + i * w} y={y} w={w} h={h} c={c} fill={ink.text} o={v} r={0} sw={1} />)}</g>;
}

/* ------------------------------------------------ the town and two books */
const USEFUL = [[0.8, 0.1, 0.6, 0.05], [0.1, 0.75, 0.55, 0.3], [0.7, 0.65, 0.05, 0.8]];
export function TownFigure() {
  return <Figure id="town"><Canvas max={300} height={136} label="Three houses, each photographed three times with different light and place. Beside them two house books. In the empty book the three houses have the same row of numbers. In the useful book each house has its own row.">
    {E => { const b = E - 48, a = b - 58; return <g>
      <T x={54} y={11}>photographs</T><T x={a + 22} y={11}>empty</T><T x={b + 22} y={11}>useful</T>
      {HOUSES.slice(0, 3).map((shots, r) => <g key={r}>{shots.slice(0, 3).map((src, i) => <Photo key={i} x={2 + i * 37} y={18 + r * 39} size={35} src={src} />)}
        <Row x={a} y={28 + r * 39} values={[0.4, 0.4, 0.4, 0.4]} /><Row x={b} y={28 + r * 39} values={USEFUL[r]} /></g>)}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ the check with its three parts */
export function CheckFigure() {
  return <Figure id="check"><Canvas max={320} height={222} label="Two photographs of one house. Left: today's Ines, the student, writes a row z and from it forecasts the answer, q. Right: the older Ines writes the answer. q and the answer are compared. The correction goes back to the left side only. A slow copy leads from today's Ines to the older Ines.">
    {E => { const l = E * 0.25, r = E * 0.75, half = Math.min(52, E * 0.21); const Box = ({ x, y, c, children }) => <g><R x={x - half} y={y} w={2 * half} h={20} c={c} fill={ink.fill} o={1} sw={2} /><T x={x} y={y + 13.6} c={ink.text}>{children}</T></g>; return <g>
      <Photo x={l - 17} y={2} size={34} src={HOUSES[0][0]} /><Photo x={r - 17} y={2} size={34} src={HOUSES[0][1]} />
      <L p={[[l, 38], [l, 48]]} /><L p={[[r, 38], [r, 48]]} />
      <Box x={l} y={50} c={ink.amber}>today</Box><Box x={r} y={50} c={ink.blue}>older</Box>
      <L dash="4 3" p={[[l + half + 2, 60], [r - half - 2, 60]]} /><T x={E / 2} y={84}>slow copy</T>
      <L p={[[l, 72], [l, 86]]} c={ink.amber} /><Row x={l - 22} y={89} values={[0.8, 0.1, 0.6, 0.05]} c={ink.amber} /><T x={l - 28} y={100} a="end">z</T>
      <L p={[[l, 105], [l, 117]]} c={ink.amber} /><Box x={l} y={119} c={ink.amber}>forecast</Box>
      <L p={[[l, 141], [l, 153]]} c={ink.amber} /><Row x={l - 22} y={156} values={[0.7, 0.2, 0.5, 0.1]} c={ink.amber} /><T x={l - 28} y={167} a="end">q</T>
      <L p={[[r, 72], [r, 153]]} c={ink.blue} /><Row x={r - 22} y={156} values={[0.75, 0.15, 0.6, 0.1]} c={ink.blue} /><T x={r} y={184}>answer</T>
      <L plain p={[[l + 26, 163], [r - 26, 163]]} c={ink.text} /><T x={E / 2} y={157} c={ink.text}>agree?</T>
      <L p={[[l + 8, 194], [l - half - 6, 194], [l - half - 6, 60], [l - half - 1, 60]]} sw={2.4} c={ink.text} /><T x={2} y={213} a="start" c={ink.text}>corrected</T><T x={E - 2} y={213} a="end" c={ink.text}>not corrected</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ the plane of w and p */
const STARTS = [[0.3, 0.1], [0.1, 0.05], [0.6, 0], [0.9, 1], [0.5, 1.2], [0.1, -0.3]];
/** Keeps a point for every 0.8 units of the way, and the last one. */
const smooth = points => { const out = [points[0]]; for (const q of points) if (Math.hypot(q[0] - out.at(-1)[0], q[1] - out.at(-1)[1]) >= 0.8) out.push(q); out.push(points.at(-1)); return out; };
export function PlaneFigure() {
  return <Figure id="plane"><Canvas max={300} height={214} label="Paths of strength w and trust p for agreement 0.8. Four starts end on the line p = 0.8 with a strength above 0. Two starts, w 0.5 with p 1.2 and w 0.1 with p -0.3, run into strength 0.">
    {E => { const x = w => 30 + w / 1.05 * (E - 40), y = p => 150 - (p + 0.0) * 104; return <g>
      <L plain c={ink.axis} p={[[x(0), 14], [x(0), 192]]} /><L plain c={ink.axis} p={[[x(0), 192], [x(1.05), 192]]} />
      {[0, 0.5, 1].map(v => <g key={v}><T x={x(0) - 4} y={y(v) + 3.6} a="end">{v}</T><T x={x(v)} y={205} a={v ? 'middle' : 'start'}>{v}</T></g>)}
      <T x={4} y={11} a="start">trust p</T><T x={x(0.75)} y={205}>strength w</T>
      <L plain dash="2 3" c={ink.neutral} p={[[x(0), y(0.8)], [x(1.05), y(0.8)]]} /><T x={x(0) + 6} y={y(0.8) - 6} a="start">p = ρ</T>
      {STARTS.map(([w, p], i) => { const path = smooth(run({ w, p, rho: 0.8, time: 400, keep: 20000 }).map(q => [x(q[1]), y(q[2])])), lost = i > 3; return <g key={i}>
        <L plain sw={2.4} dash={lost ? '6 3' : undefined} c={ink.amber} p={path} /><Mark x={x(w)} y={y(p)} c={ink.text} size={3} hollow /><Mark x={path.at(-1)[0]} y={path.at(-1)[1]} c={ink.amber} size={3.6} shape={lost ? 'cross' : 'circle'} /></g>; })}
    </g>; }}
  </Canvas><Key items={[{ name: 'start', shape: 'circle', hollow: true, c: ink.text }, { name: 'ends with some strength', shape: 'circle', c: ink.amber }, { name: 'ends at 0: the question is gone', shape: 'cross', c: ink.amber }]} /></Figure>;
}

/* ------------------------------------------------ three ways to use the drawers */
const wave = (r, c) => { const v = Math.sin(r * 12.9 + c * 4.1) * 437.5; return v - Math.floor(v); };
export function DrawersFigure() {
  const kinds = [['one for all', (r, c) => (c === 4 ? 0.95 : 0), '0', '0'], ['all a little', () => 0.13, 'high', 'high'], ['useful', (r, c) => (c === [2, 6, 0, 2, 4, 7, 6, 1][r] ? 0.95 : 0.02 * wave(r, c)), 'low', 'high']];
  return <Figure id="drawers"><Canvas max={320} height={137} label="Three tables of shares, eight photographs in the rows and eight drawers in the columns. One for all: every row has its whole share in the same column. All a little: every cell is equally pale. Useful: every row has its share in one column, and the columns differ.">
    {E => { const w = E / 3, s = Math.min(9, (w - 6) / 8); return kinds.map(([name, f, a, b], k) => { const x0 = (k + 0.5) * w - 4 * s; return <g key={name}>
      <T x={(k + 0.5) * w} y={11} c={ink.text}>{name}</T>
      {Array.from({ length: 64 }, (_, i) => <R key={i} x={x0 + (i % 8) * s} y={20 + Math.floor(i / 8) * s} w={s} h={s} c={ink.axis} fill={ink.text} o={f(Math.floor(i / 8), i % 8)} r={0} sw={0.7} />)}
      <T x={(k + 0.5) * w} y={112}><H of="own" />{` ${a}`}</T><T x={(k + 0.5) * w} y={130}><H of="all" />{` ${b}`}</T></g>; }); }}
  </Canvas><p className="sdst-caption-note">Rows are photographs, columns are drawers; the lighter a cell, the larger the share.</p></Figure>;
}

/* ------------------------------------------------ what the drawers tell */
const HEADS = [['brick', ''], ['gable', ''], ['shut-', 'ters'], ['bal-', 'cony'], ['door', 'side'], ['awn-', 'ing']];
export function TellsFigure() {
  return <Figure id="tells"><Canvas max={330} height={239} label={`What the drawer tells about each property, in percent of all there is to know, for the ten towns 11 to 20. ${DRAWERS_TELL.map((row, i) => `Town ${i + 11}: brick ${row[0]}, gable ${row[1]}, shutters ${row[2]}, balcony ${row[3]}, door side ${row[4]}, awning ${row[5]}`).join('. ')}.`}>
    {E => { const x0 = 26, w = (E - x0 - 2) / 6; return <g>
      <T x={2} y={11} a="start">town</T>
      {HEADS.map(([a, b], k) => <g key={k}>{b && <T x={x0 + (k + 0.5) * w} y={11}>{a}</T>}<T x={x0 + (k + 0.5) * w} y={29}>{b || a}</T></g>)}
      {DRAWERS_TELL.map((row, i) => <g key={i}><T x={x0 - 6} y={50 + i * 20} a="end">{i + 11}</T>
        {row.map((v, k) => <g key={k}><R x={x0 + k * w} y={36 + i * 20} w={w} h={20} c={ink.line} fill={ink.text} o={0.42 * v / 100} r={0} sw={0.8} /><T x={x0 + (k + 0.5) * w} y={49.7 + i * 20} c={ink.text}>{v}</T></g>)}</g>)}
    </g>; }}
  </Canvas><p className="sdst-caption-note">0: knowing the drawer does not help to guess the property. 100: it settles it.</p></Figure>;
}

/* ------------------------------------------------ a turn keeps the table */
export function TurnFigure() {
  const sets = [['before', [0, 60, 90]], ['all turned', [40, 100, 130]], ['one moved', [0, 60, 60]]], rad = a => a * Math.PI / 180;
  return <Figure id="turn"><Canvas max={330} height={146} label="Three patches as arrows at 0, 60 and 90 degrees, with their cosines: 1 and 2 0.5, 1 and 3 0, 2 and 3 0.87. After a common turn by 40 degrees the cosines are the same. With only the third moved to 60 degrees they are 0.5, 0.5 and 1.">
    {E => { const w = E / 3, len = Math.min(31, w * 0.33); return sets.map(([name, angles], k) => { const cx = (k + 0.5) * w - (k === 1 ? 0 : 8), cy = 66; return <g key={name}>
      <T x={(k + 0.5) * w} y={11} c={ink.text}>{name}</T>
      {angles.map((a, i) => { const n = k === 2 && i === 2 ? len * 0.62 : len, tip = [cx + n * Math.cos(rad(a)), cy - n * Math.sin(rad(a))], off = k === 2 && i === 2 ? [-9, -1] : [10 * Math.cos(rad(a)), -10 * Math.sin(rad(a))]; return <g key={i}><L p={[[cx, cy], tip]} c={ink.text} sw={1.8} head={4.5} /><T x={tip[0] + off[0]} y={tip[1] + off[1] + 3.6}>{i + 1}</T></g>; })}
      {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => <T key={i} x={(k + 0.5) * w} y={92 + i * 16}>{`${a + 1}·${b + 1}: ${fixed(Math.cos(rad(angles[a] - angles[b])), 2)}`}</T>)}
    </g>; }); }}
  </Canvas><p className="sdst-caption-note">1·2 is the cosine between patch 1 and patch 2.</p></Figure>;
}

import { C, Canvas, Figure, Key, L, Mark, R, T, ink } from './MannShared.jsx';
import results from '../../../data/mann-results.js';

/* Drawings of the lesson Memory-Augmented Neural Networks. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });

export function LateFigure() {
  const mark = ['A', 'B', 'A', 'C', 'B'], basket = [3, 1, 3, 5, 1];
  return <Figure id="late"><Canvas label="Five turns. On the table lie pieces with marks A, B, A, C, B. The basket called in a turn belongs to the piece before: nothing in turn 1, then 3, 1, 3, 5. An arrow leads from every call back to its piece. The basket for the last piece has not been called yet." height={146} max={340}>
    {E => { const w = (E - 62) / 5, x = i => 62 + w * (i + 0.5); return <g>
      <T x={2} y={12} a="start">turn</T><T x={2} y={48} a="start">on table</T><T x={2} y={119} a="start">called</T>
      {mark.map((m, i) => <g key={i}><T x={x(i)} y={12}>{i + 1}</T><R x={x(i) - 13} y={31} w={26} h={26} c={ink.read} fill={ink.fill} sw={1.8} r={3} /><T x={x(i)} y={48} c={ink.read} b>{m}</T>
        <T x={x(i)} y={119} c={i ? ink.write : ink.muted} b={i > 0}>{i ? basket[i - 1] : '–'}</T>
        {i > 0 && <L c={ink.write} sw={1.8} p={[[x(i) - 4, 106], [x(i - 1) + 5, 61]]} head={6} />}</g>)}
      <T x={x(4)} y={138} a="end" c={ink.muted}>B’s own call: next turn</T></g>; }}
  </Canvas><Key items={[{ name: 'the piece that needs a basket now', shape: 'square', hollow: true, c: ink.read }, { name: 'the basket called, and the piece it belongs to', line: true, c: ink.write }]} /></Figure>;
}

/** The worked day A B C A D on three lines: whole reads and writes, usage fades by 0.9. */
export function usageTurns(known, day = 'ABCAD', lines = 3, fade = 0.9) {
  let use = Array(lines).fill(0); const slate = Array(lines).fill(''), out = [];
  [...day].forEach((mark, t) => {
    let k = -1, wiped = -1, lost = '';
    if (t) {
      const last = day[t - 1], least = use.indexOf(Math.min(...use)); k = known !== 'new' && slate.includes(last) ? slate.indexOf(last) : least;
      if (k === least || known === 'published') { wiped = least; lost = slate[least] === last && k === least ? '' : slate[least]; slate[least] = ''; }
      slate[k] = last;
    }
    const r = slate.indexOf(mark); use = use.map((u, i) => fade * u + (i === k) + (i === r));
    out.push({ turn: t + 1, mark, written: k, read: r, wiped, lost, slate: [...slate], use: [...use] });
  });
  return out;
}
export function UsageFigure() {
  const rows = [...usageTurns('new').slice(1), usageTurns('published')[4], usageTurns('old')[4]];
  return <Figure id="usage"><Canvas label="A slate with three lines and the usage after each turn. Turn 2: A on line 1, usage 1, 0, 0. Turn 3: B on line 2, usage 0.9, 1, 0. Turn 4: C on line 3, and line 1 is read because A lies on the table, usage 1.81, 0.9, 1. Turn 5 with a new line for every piece: A replaces B on line 2, so the slate holds A, A, C. Turn 5 by the published rule: A goes back on line 1, but line 2 is wiped all the same, so the slate holds A, nothing, C. Turn 5 with our repair: A goes back on line 1, nothing is wiped, and A, B, C are all there." height={252} max={330}>
    {E => { const x0 = 78, w = (E - x0 - 4) / 3; return <g>
      <T x={2} y={12} a="start">turn, table</T>{[0, 1, 2].map(i => <T key={i} x={x0 + w * (i + 0.5)} y={12}>{`line ${i + 1}`}</T>)}
      {rows.map((q, j) => { const y = 22 + 38 * j; return <g key={j}>
        <T x={2} y={y + 13} a="start" c={ink.read} b>{`${q.turn}   ${q.mark}`}</T><T x={2} y={y + 27} a="start" c={ink.muted}>{['', '', '', 'new line', 'published', 'our repair'][j]}</T>
        {q.slate.map((s, i) => <g key={i}><R x={x0 + w * i + 2} y={y} w={w - 4} h={32} c={i === q.written ? ink.write : '#4a4640'} sw={i === q.written ? 2.4 : 1.2} fill={ink.fill} />
          <T x={x0 + w * (i + 0.5)} y={y + 13} c={s ? ink.text : ink.muted} b>{s || '–'}</T><T x={x0 + w * (i + 0.5)} y={y + 27} c={ink.neutral}>{q.use[i].toFixed(2)}</T></g>)}
        {q.lost && <T x={x0 + w * (q.wiped + 0.5) + 14} y={y + 13} c={ink.warn}>{q.lost}</T>}
        {q.lost && <L plain sw={1.8} c={ink.warn} p={[[x0 + w * (q.wiped + 0.5) + 9, y + 13], [x0 + w * (q.wiped + 0.5) + 19, y + 4]]} />}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'the line written in this turn', shape: 'square', hollow: true, c: ink.write }, { name: 'a mark that is wiped', line: true, c: ink.warn }]} /></Figure>;
}

const SIGHTS = [0, 1, 2, 3, 4], names = ['1st', '2nd', '3rd', '4th', '5th'];
function Sights({ E, x0, x1, y0 = 26, y1 = 132, curves, title, scale = true, dots = true }) {
  const b = plot({ x0: x0 + 8, x1: x1 - 6, y0, y1, xs: [0, 4], ys: [0, 1] });
  return <g>{title && <T x={(x0 + x1) / 2} y={y0 - 12} b c={ink.text}>{title}</T>}
    {scale && [0, 0.5, 1].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><L plain c={ink.neutral} dash="2 3" p={[[x0, b.y(0.2)], [x1, b.y(0.2)]]} />
    {curves.map(({ key, c, dash, shape }) => <g key={key}><L plain c={c} dash={dash} sw={2.4} p={SIGHTS.map(k => [b.x(k), b.y(results.rows[key].mean[k])])} />
      {dots && SIGHTS.map(k => results.rows[key].worlds.map((w, i) => <Mark key={`${k}-${i}`} x={b.x(k)} y={b.y(w[k])} c={c} shape={shape} size={2.6} hollow />))}</g>)}
    <L plain c={ink.text} sw={2.6} p={[[b.x(0) - 7, b.y(results.ceiling)], [b.x(0) + 9, b.y(results.ceiling)]]} />
    {SIGHTS.map(k => <T key={k} x={b.x(k)} y={y1 + 14}>{x1 - x0 < 130 ? k + 1 : names[k]}</T>)}</g>;
}
const words = (key, list = SIGHTS) => list.map(k => results.rows[key].mean[k].toFixed(2)).join(', ');

export function FixedFigure() {
  const c = [{ c: ink.write, shape: 'circle' }, { c: ink.warn, dash: '7 4', shape: 'square' }];
  return <Figure id="fixed"><Canvas label={`Share right by sight, first to fifth. Practice customers: baskets dealt anew ${words('slatePast')}; fixed baskets ${words('fixedPast')}. New customers: dealt anew ${words('slate')}; fixed baskets ${words('fixedNew')}. Best possible at first sight for a reader of the slate: ${results.ceiling.toFixed(3)}.`} height={176} max={350}>
    {E => { const w = (E - 46) / 2; return <g>
      <Sights x0={26} x1={26 + w} title="practice" curves={[{ key: 'slatePast', ...c[0] }, { key: 'fixedPast', ...c[1] }]} />
      <Sights x0={40 + w} x1={E - 6} title="new" scale={false} curves={[{ key: 'slate', ...c[0] }, { key: 'fixedNew', ...c[1] }]} />
      <T x={(E + 26) / 2} y={168}>sight</T></g>; }}
  </Canvas><Key items={[{ name: 'trained with baskets dealt anew', line: true, c: ink.write }, { name: 'trained with fixed baskets', line: true, dash: '7 4', c: ink.warn }, { name: 'best possible first guess with a slate', line: true, c: ink.text }, { name: 'guessing, 0.2', line: true, dash: '2 3', c: ink.neutral }]} />
  <p className="mann-caption-note">Share of right baskets by sight. “Practice” are customers whose marks were used in training, “new” are customers never seen. Small marks are the {results.worlds} worlds.</p></Figure>;
}

export const mainCurves = [
  { key: 'evidence', name: 'list by hand, evidence added up', c: ink.read, shape: 'circle' },
  { key: 'list', name: 'attention over a ready list', c: ink.neutral, dash: '8 3 2 3', shape: 'triangle' },
  { key: 'slate', name: 'our memory network', c: ink.write, shape: 'square' },
  { key: 'lstm', name: 'LSTM without a slate', c: ink.warn, dash: '6 4', shape: 'diamond' }];
export function SightFigure() {
  return <Figure id="sight"><Canvas label={`Share right by sight, first to fifth. ${mainCurves.map(q => `${q.name}: ${words(q.key)}`).join('. ')}.`} height={206} max={350}>
    {E => <g><T x={2} y={10} a="start">share right</T><Sights x0={26} x1={E - 10} y1={168} curves={mainCurves} /><T x={(E + 26) / 2} y={199}>sight</T></g>}
  </Canvas><Key items={[...mainCurves.map(({ name, c, dash }) => ({ name, c, dash, line: true })), { name: 'best possible first guess', line: true, c: ink.text }, { name: 'guessing', line: true, dash: '2 3', c: ink.neutral }]} />
  <p className="mann-caption-note">New customers in all rows. Small marks are the {results.worlds} worlds, the lines their means.</p></Figure>;
}

export function LookFigure() {
  const { read, write, basket } = results.look, n = basket.length;
  const owner = Array(n).fill(-1), own = read.map((_, t) => { if (t) owner[write[t]] = basket[t - 1]; return owner.map(b => b === basket[t]); });
  return <Figure id="look"><Canvas label="One day of the trained network. Columns are the 25 pieces, rows the 25 lines of the slate. In every turn a square shows how much of the reading falls on a line. Lines that belong to the customer on the table are framed. Most of the writing takes the next empty line, so the written lines run down the diagonal." height={E => 24 + (E - 34) + 22} max={330}>
    {E => { const s = (E - 34) / n; return <g><T x={2} y={12} a="start">line</T><R x={30} y={20} w={s * n} h={s * n} c={ink.axis} sw={1} r={0} />
      {[1, 5, 10, 15, 20, 25].map(v => <g key={v}><T x={26} y={20 + s * (v - 0.5) + 3.5} a="end">{v}</T><T x={30 + s * (v - 0.5)} y={20 + s * n + 14}>{v}</T></g>)}
      {read.map((row, t) => row.map((v, i) => (v > 0.03 || own[t][i]) && <R key={`${t}-${i}`} x={30 + s * t + 0.6} y={20 + s * i + 0.6} w={s - 1.2} h={s - 1.2} r={0} c={own[t][i] ? ink.read : 'none'} sw={1.6} fill={ink.write} o={Math.min(1, v * 1.3)} />))}
      {write.map((k, t) => t > 0 && <C key={t} x={30 + s * (t + 0.5)} y={20 + s * (k + 0.5)} r={1.1} c={ink.text} fill={ink.text} sw={0.5} />)}</g>; }}
  </Canvas><Key items={[{ name: 'reading: the fuller, the more', shape: 'square', c: ink.write }, { name: 'a line of the customer on the table', shape: 'square', hollow: true, c: ink.read }, { name: 'the line written in this turn', shape: 'circle', c: ink.text }]} />
  <p className="mann-caption-note">Pieces from left to right. This is the first test day of the first world, not a chosen one.</p></Figure>;
}

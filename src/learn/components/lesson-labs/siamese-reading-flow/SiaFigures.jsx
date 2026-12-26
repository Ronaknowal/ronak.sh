import { Canvas, Figure, Key, L, Mark, Photo, R, T, fixed, ink, num } from './SiaShared.jsx';
import data from '../../../data/siamese-results.js';

/* Drawings of the lesson Siamese Networks. Photos and numbers come from the lesson's programs (make_results.py). */

export const scale = (a, b, lo, hi) => v => a + (b - a) * (v - lo) / (hi - lo);
export const keys = {
  same: { name: 'two photos of one newt', shape: 'circle', c: ink.same },
  other: { name: 'photos of two newts (strangers)', shape: 'square', c: ink.other },
  cut: { name: 'cut-off', line: true, dash: '5 4', c: ink.cut },
};

/** The spots themselves, drawn from the generator's numbers. */
function Pattern({ spots, x, y, w }) {
  const k = w / 40, at = (px, py) => [x + (px + 20) * k, y + (py + 12) * k];
  const oval = (cx, cy, rx, ry, turn) => Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, u = rx * Math.cos(a), v = ry * Math.sin(a); return at(cx + u * Math.cos(turn) - v * Math.sin(turn), cy + u * Math.sin(turn) + v * Math.cos(turn)); });
  return <g><L plain close c={ink.line} fill="#cfc9bd" p={oval(0, 0, 18.5, 7.6, 0)} />{spots.map((s, i) => <L key={i} plain close c="#26221d" sw={0.6} fill="#26221d" p={oval(...s)} />)}</g>;
}

export function NewtsFigure() {
  return <Figure id="newts"><Canvas label="Four newts in rows. Left the pattern of spots, then three photos of the same newt, each turned, bent and lit in its own way." height={E => 18 + 4 * ((E - 15) / 4 * 0.6 + 17)} max={330}>
    {E => { const w = (E - 15) / 4, h = 0.6 * w; return <g>
      <T x={w / 2} y={10}>spots</T><T x={2 * w + 10 + w / 2 - 2} y={10}>three photos</T>
      {data.sheet.map((n, i) => { const y = 18 + i * (h + 17); return <g key={i}><Pattern spots={n.spots} x={0} y={y} w={w} />{n.photos.map((src, j) => <Photo key={j} src={src} x={(j + 1) * (w + 5)} y={y} w={w} />)}<T x={2} y={y + h + 10} a="start" c={ink.muted}>{`newt ${'ABCD'[i]}`}</T></g>; })}</g>; }}
  </Canvas></Figure>;
}

export function NamesFigure() {
  const [a, , c] = data.sheet;
  return <Figure id="names"><Canvas label="Above, a classifier has one output for each newt on its list and none for tonight's newt. Below, a comparison needs only two photos." height={223} max={300}>
    {E => { const m = E / 2; return <g>
      <T x={2} y={10} a="start" b>a list of names</T>
      <Photo src={c.photos[0]} x={2} y={42} w={56} /><L p={[[62, 59], [86, 59]]} />
      <R x={88} y={34} w={46} h={50} /><T x={111} y={62}>network</T>
      {['newt 1', 'newt 2', '…', 'newt 1600'].map((t, i) => <g key={t}><L p={[[136, 59], [160, 26 + i * 20]]} sw={1} head={4} /><T x={164} y={30 + i * 20} a="start">{t}</T></g>)}
      <T x={164} y={112} a="start" c={ink.warn}>tonight: ?</T>
      <L plain c="#3a3631" p={[[0, 122], [E, 122]]} />
      <T x={2} y={138} a="start" b>a comparison</T>
      <Photo src={c.photos[0]} x={2} y={148} w={56} /><Photo src={a.photos[1]} x={2} y={187} w={56} />
      <L p={[[62, 165], [86, 178]]} /><L p={[[62, 204], [86, 191]]} />
      <R x={88} y={160} w={46} h={50} /><T x={111} y={188}>compare</T><L p={[[136, 185], [158, 185]]} />
      <T x={164} y={182} a="start">same newt?</T><T x={164} y={195} a="start">yes or no</T></g>; }}
  </Canvas></Figure>;
}

function Bars({ v, x, y, w, h, c }) {
  const b = w / v.length;
  return <g><L plain c={ink.axis} sw={1} p={[[x, y + h / 2], [x + w, y + h / 2]]} />{v.map((q, i) => <R key={i} x={x + i * b} y={y + h / 2 - Math.max(0, q) * h} w={b * 0.72} h={Math.abs(q) * h} c={c} fill={c} sw={0.2} r={0} />)}</g>;
}
export function TwinFigure() {
  const { photos, vectors, distance } = data.twin;
  return <Figure id="twin"><Canvas label={`Two photos of one newt go through the same network. Each becomes a list of 32 numbers. The distance between the lists is ${fixed(distance, 2)}.`} height={153} max={300}>
    {E => { const g = (E - 236) / 3; return <g>
      <T x={29} y={10}>photo a</T><Photo src={photos[0]} x={1} y={16} w={56} /><T x={29} y={148}>photo b</T><Photo src={photos[1]} x={1} y={102} w={56} />
      <R x={72 + g} y={14} w={48} h={122} c={ink.text} /><T x={96 + g} y={66}>one</T><T x={96 + g} y={79}>network</T><T x={96 + g} y={92} c={ink.muted}>f(·)</T>
      {[33, 119].map(y => <g key={y}><L p={[[59, y], [70 + g, y]]} /><L p={[[121 + g, y], [132 + 2 * g, y]]} /></g>)}
      <Bars v={vectors[0]} x={135 + 2 * g} y={12} w={64} h={42} c={ink.same} /><Bars v={vectors[1]} x={135 + 2 * g} y={98} w={64} h={42} c={ink.same} />
      <L plain p={[[202 + 2 * g, 33], [207 + 2 * g, 33], [207 + 2 * g, 119], [202 + 2 * g, 119]]} />
      <T x={167 + 2 * g} y={73}>32 numbers</T><T x={167 + 2 * g} y={86}>each</T>
      <T x={211 + 2 * g} y={74} a="start" b c={ink.same}>d</T><T x={211 + 2 * g} y={88} a="start" b c={ink.same}>{fixed(distance, 2)}</T></g>; }}
  </Canvas></Figure>;
}

export function TraceFigure() {
  const one = { a: [1, 3], b: [2, 3], c: [0, 4] }, right = { a: [4, 1], b: [5, 1], c: [4, -2] };
  return <Figure id="trace"><Canvas label="Left: with one network a and b are 1 apart, a and c 1.41. Right: with a second network on the right side, photo c lands 7.21 from itself." height={150} max={320}>
    {E => { const w = E / 2, u = 13, P = (ox, [x, y]) => [ox + x * u, 66 - (y - 2) * u]; const A = 26, B = w + 24; return <g>
      <T x={w / 2} y={10} b>one network</T><T x={w + w / 2} y={10} b>two networks</T><L plain c="#3a3631" p={[[w, 16], [w, 148]]} />
      <L plain c={ink.same} sw={2.4} p={[P(A, one.a), P(A, one.b)]} /><L plain c={ink.other} sw={2.4} dash="4 3" p={[P(A, one.a), P(A, one.c)]} />
      {Object.entries(one).map(([n, q]) => { const [x, y] = P(A, q); return <g key={n}><Mark x={x} y={y} size={4} shape={n === 'c' ? 'square' : 'circle'} c={n === 'c' ? ink.other : ink.same} /><T x={x} y={n === 'c' ? y - 9 : y + 15} b>{n}</T></g>; })}
      <T x={w / 2} y={104}>a to b: 1</T><T x={w / 2} y={118}>a to c: 1.41</T><T x={w / 2} y={132}>c to c: 0</T>
      <L plain c={ink.warn} sw={2.4} p={[P(B, one.c), P(B, right.c)]} /><L plain c={ink.other} dash="4 3" sw={2} p={[P(B, one.c), P(B, right.a)]} />
      <Mark x={P(B, one.c)[0]} y={P(B, one.c)[1]} size={4} shape="square" c={ink.other} /><T x={P(B, one.c)[0] + 2} y={P(B, one.c)[1] - 8} b a="start">c, left</T>
      {Object.entries(right).map(([n, q]) => { const [x, y] = P(B, q); return <g key={n}><Mark x={x} y={y} size={4} hollow shape={n === 'c' ? 'square' : 'circle'} c={n === 'c' ? ink.other : ink.same} /><T x={x + (n === 'a' ? -1 : n === 'b' ? 3 : 8)} y={n === 'c' ? y + 4 : y - 8} b a={n === 'c' ? 'start' : 'middle'}>{n}</T></g>; })}
      <T x={w + w / 2} y={142} c={ink.warn}>c to c: 7.21</T></g>; }}
  </Canvas><Key items={[{ name: 'output of the network on the left', shape: 'circle', c: ink.neutral }, { name: 'output of a second network on the right', shape: 'circle', hollow: true, c: ink.neutral }]} /></Figure>;
}

/** Shares of all pairs of one kind in each step of distance. */
function Hist({ E, y0, h, same, other, cut, title, shade = false }) {
  const bins = same.length, x = scale(10, E - 10, 0, bins * 0.05), top = Math.max(...same, ...other), y = v => y0 - h * v / top;
  const outline = v => v.flatMap((q, i) => [[x(i * 0.05), y(q)], [x((i + 1) * 0.05), y(q)]]);
  const area = (v, from, to) => { const p = [[x(from * 0.05), y0]]; for (let i = from; i < to; i += 1) p.push([x(i * 0.05), y(v[i])], [x((i + 1) * 0.05), y(v[i])]); return [...p, [x(to * 0.05), y0]]; };
  const k = cut ? Math.round(cut / 0.05) : 0;
  return <g><T x={2} y={y0 - h - 8} a="start">{title}</T>
    {shade && <><L plain close c="none" fill={ink.other} o={0.55} p={area(other, 0, k)} /><L plain close c="none" fill={ink.same} o={0.55} p={area(same, k, bins)} /></>}
    <L plain c={ink.same} sw={2} p={[[x(0), y0], ...outline(same), [x(bins * 0.05), y0]]} /><L plain c={ink.other} sw={2} dash="4 2" p={[[x(0), y0], ...outline(other), [x(bins * 0.05), y0]]} />
    <L plain c={ink.axis} p={[[10, y0], [E - 10, y0]]} />{[0, 0.5, 1, 1.5, 2].map(v => <T key={v} x={x(v)} y={y0 + 12}>{num(v)}</T>)}
    {cut && <L plain c={ink.cut} dash="5 4" sw={2} p={[[x(cut), y0 + 2], [x(cut), y0 - h - 4]]} />}</g>;
}
const lines = [{ name: 'same pairs', line: true, c: ink.same }, { name: 'different pairs', line: true, dash: '4 2', c: ink.other }];
export function BeforeAfterFigure() {
  return <Figure id="before-after"><Canvas label="Distances of same and different pairs of new newts. Before training the two piles lie on top of each other near zero. After training same pairs lie near, strangers far." height={218} max={340}>
    {E => <g><Hist E={E} y0={86} h={64} title="before training" {...data.before} /><Hist E={E} y0={190} h={64} title="after training" {...data.after} /><T x={E / 2} y={215}>distance</T></g>}
  </Canvas><Key items={lines} /></Figure>;
}
export function CutFigure() {
  return <Figure id="cut"><Canvas label={`The two piles after training with the cut-off at ${fixed(data.cut, 2)}. Same pairs beyond it are refused, strangers before it are let in.`} height={136} max={340}>
    {E => <g><Hist E={E} y0={108} h={86} title="" cut={data.cut} shade {...data.after} /><T x={E / 2} y={133}>distance</T></g>}
  </Canvas><Key items={[...lines, { ...keys.cut, name: `cut-off ${fixed(data.cut, 2)}` }, { name: 'filled, left of the cut-off: strangers let in', shape: 'square', c: ink.other }, { name: 'filled, right of it: true pairs refused', shape: 'square', c: ink.same }]} /></Figure>;
}

/** One row of six dots for each way of training; equal error rate in percent. */
export function Runs({ id, label, rows, top, ticks, unit = 'equal error rate on new newts, %' }) {
  return <Figure id={id}><Canvas label={label} height={rows.length * 30 + 30} max={340}>
    {E => { const x = scale(8, E - 14, 0, top), y1 = rows.length * 30; return <g>
      {ticks.map(v => <g key={v}>{rows.map((r, i) => <L key={i} plain c="#2e2b27" sw={1} p={[[x(v), i * 30 + 15], [x(v), i * 30 + 27]]} />)}<T x={x(v)} y={y1 + 12}>{v}</T></g>)}<T x={E / 2} y={y1 + 25}>{unit}</T>
      {rows.map((r, i) => <g key={r.name + i}><T x={2} y={i * 30 + 11} a="start" c={r.c === ink.neutral ? ink.neutral : r.c}>{r.name}</T><L plain c="#4a4640" sw={1} p={[[x(0), i * 30 + 21], [x(top), i * 30 + 21]]} />{r.values.map((v, j) => <Mark key={j} x={x(v)} y={i * 30 + 21} size={3.2} hollow={r.hollow} shape={r.shape ?? 'circle'} c={r.c} />)}</g>)}</g>; }}
  </Canvas></Figure>;
}
const eer = name => data.runs[name];
export function ThreeScoresFigure() {
  const rows = [100, 400, 1600].flatMap(n => { const k = n === 1600 ? 'nearest' : `${n} newts`; return [
    { name: `${n} newts: photos it trained on`, values: eer(`${k}, own photos`), c: ink.neutral, hollow: true },
    { name: 'same newts, new photos', values: eer(`${k}, own newts`), c: ink.same },
    { name: 'new newts', values: eer(k), c: ink.other, shape: 'square' }]; });
  return <Runs id="three-scores" label="Equal error rates for networks trained on 100, 400 and 1,600 newts, on photos they trained on, on new photos of those newts, and on new newts." rows={rows} top={25} ticks={[0, 5, 10, 15, 20]} unit="equal error rate, %" />;
}
export function StrangersFigure() {
  return <Runs id="strangers" label="Equal error rates for four ways to choose strangers; six runs each." top={16} ticks={[0, 5, 10, 15]} rows={[
    { name: '32 separate stranger pairs', values: eer('separate'), c: ink.neutral }, { name: 'all strangers in the batch', values: eer('all'), c: ink.neutral },
    { name: 'all that still push', values: eer('pushing'), c: ink.neutral }, { name: 'the nearest one of each photo', values: eer('nearest'), c: ink.other, shape: 'square' }]} />;
}
export function PhotosFigure() {
  return <Runs id="photos" label="Equal error rates for three albums of 3,200 photos; six runs each." top={16} ticks={[0, 5, 10, 15]} rows={[
    { name: '400 newts × 8: 11,200 same pairs', values: eer('400 x 8'), c: ink.same }, { name: '400 newts × 8: 1,600 used', values: eer('400 x 8, couples'), c: ink.neutral },
    { name: '1,600 newts × 2: 1,600 same pairs', values: eer('1600 x 2'), c: ink.neutral }]} />;
}

export function TrapFigure() {
  const rows = [['newt A', 0.2, 0.6], ['newt B', 0.7, 1.1]];
  return <Figure id="trap"><Canvas label="Newt A: own photo at 0.2, nearest stranger at 0.6. Newt B: own photo at 0.7, stranger at 1.1. No single cut-off separates own photos from strangers." height={118} max={300}>
    {E => { const x = scale(12, E - 12, 0, 1.2); return <g>
      {rows.map(([n, s, o], i) => { const y = 36 + i * 42; return <g key={n}><T x={2} y={y - 22} a="start">{n}</T><L plain c={ink.axis} p={[[x(0), y], [x(1.2), y]]} /><Mark x={x(s)} y={y} c={ink.same} /><Mark x={x(o)} y={y} shape="square" c={ink.other} /><T x={x(s) + (s > 0.65 ? 5 : 0)} y={y - 9}>{s}</T><T x={x(o) - (o < 0.65 ? 5 : 0)} y={y - 9}>{o}</T></g>; })}
      <L plain c={ink.cut} dash="5 4" sw={2} p={[[x(0.65), 18], [x(0.65), 88]]} />{[0, 0.4, 0.8, 1.2].map(v => <T key={v} x={x(v)} y={101}>{num(v)}</T>)}<T x={E / 2} y={115}>distance</T></g>; }}
  </Canvas><Key items={[{ ...keys.same, name: 'own photo' }, { ...keys.other, name: 'nearest stranger' }, { ...keys.cut, name: 'a cut-off at 0.65 refuses B and lets A’s stranger in' }]} /></Figure>;
}

export function EstimateFigure() {
  const rows = data.estimate, top = 800;
  return <Figure id="estimate"><Canvas label="The estimate of the pond against the cut-off. A strict cut-off counts far too many newts, a loose one far too few. The truth, 250, is crossed at one place." height={155} max={320}>
    {E => { const x = scale(30, E - 10, 0.4, 0.8), y = scale(118, 14, 0, top); return <g>
      {[0, 250, 500, 750].map(v => <g key={v}><L plain c="#2e2b27" sw={1} p={[[30, y(v)], [E - 10, y(v)]]} /><T x={26} y={y(v) + 3.5} a="end">{v}</T></g>)}
      <L plain c={ink.same} sw={2.4} p={[[30, y(250)], [E - 10, y(250)]]} /><T x={34} y={y(250) + 13} a="start" c={ink.same}>truly 250</T>
      <L plain c={ink.other} sw={2.4} p={rows.filter(r => r[1] <= top).map(r => [x(r[0]), y(r[1])])} />
      <L plain c={ink.cut} dash="5 4" sw={2} p={[[x(data.cut), 14], [x(data.cut), 118]]} /><T x={Math.min(x(data.cut) - 4, E - 8)} y={40} a="end">equal errors</T>
      {[0.4, 0.5, 0.6, 0.7, 0.8].map(v => <T key={v} x={Math.min(x(v), E - 10)} y={137}>{num(v)}</T>)}<T x={E / 2} y={151}>cut-off</T><T x={0} y={10.5} a="start">estimated newts</T></g>; }}
  </Canvas></Figure>;
}

export function BendsFigure() {
  const rows = [['0', 'no S-bend', ''], ['1.6', 'S-bend up to 1.6', ', bend 1.6'], ['3.2', 'S-bend up to 3.2', ', bend 3.2']], top = 20;
  return <Figure id="bends"><Canvas label="Equal error rates of the hand rule and of networks, trained with and without the same S-bend, for three sizes of the bend." height={E => 0.6 * (E - 10) / 3 + 166} max={340}>
    {E => { const x = scale(8, E - 14, 0, top), w = (E - 10) / 3, y1 = 0.6 * w + 138; return <g>
      {data.bends.photos.map((src, i) => <g key={i}><Photo src={src} x={i * (w + 5)} y={2} w={w} /></g>)}
      {[0, 5, 10, 15, 20].map(v => <g key={v}>{rows.map((r, i) => <L key={i} plain c="#2e2b27" sw={1} p={[[x(v), 0.6 * w + 26 + i * 42], [x(v), 0.6 * w + 46 + i * 42]]} />)}<T x={x(v)} y={y1 + 12}>{v}</T></g>)}<T x={E / 2} y={y1 + 25}>equal error rate, same questions, %</T>
      {rows.map(([k, name, s], i) => { const y = 0.6 * w + 28 + i * 42; return <g key={k}><T x={2} y={y - 8} a="start">{name}</T><L plain c="#4a4640" sw={1} p={[[x(0), y + 4], [x(top), y + 4]]} />
        {data.asked[`nearest${s}`].map((v, j) => <Mark key={j} x={x(v)} y={y + 4} size={3.2} c={ink.other} shape="square" />)}{s && data.asked[`nearest, never shown${s.slice(1)}`].map((v, j) => <Mark key={`n${j}`} x={x(v)} y={y + 14} size={3} c={ink.same} hollow />)}<Mark x={x(data.bends.rule[i])} y={y + 4} size={5} c={ink.text} shape="diamond" hollow /></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'hand rule', shape: 'diamond', hollow: true, c: ink.text }, { name: 'network trained on photos like these, six runs', shape: 'square', c: ink.other }, { name: 'network never shown the S-bend, six runs', shape: 'circle', hollow: true, c: ink.same }]} /></Figure>;
}

export function CardsFigure() {
  const names = [['rule', 'hand rule', ink.text, '7 3'], ['nearest', 'network, nearest strangers', ink.other], ['spots', 'dark spots compared', ink.neutral, '3 3'], ['guess', 'guessing', ink.muted, '1 3']], ns = data.cards.n;
  return <Figure id="cards"><Canvas label="Chance that the right card is the nearest, for 2 to 200 cards: hand rule, network, blurred dark spots, guessing." height={178} max={320}>
    {E => { const x = v => scale(30, E - 12, Math.log(2), Math.log(200))(Math.log(v)), y = scale(146, 22, 0, 100); return <g>
      {[0, 50, 100].map(v => <g key={v}><L plain c="#2e2b27" sw={1} p={[[30, y(v)], [E - 12, y(v)]]} /><T x={26} y={y(v) + 3.5} a="end">{v}</T></g>)}
      {names.map(([k, , c, dash]) => <L key={k} plain c={c} dash={dash} sw={2.4} p={data.cards[k].map((v, i) => [x(ns[i]), y(v)])} />)}
      {[2, 5, 20, 50, 200].map(v => <T key={v} x={x(v)} y={159}>{v}</T>)}<T x={E / 2} y={174}>cards to choose from</T><T x={0} y={9.5} a="start">right card is the nearest, %</T></g>; }}
  </Canvas><Key items={names.map(([, name, c, dash]) => ({ name: name + (name.startsWith('network') ? ', mean of six' : ''), line: true, c, dash }))} /></Figure>;
}

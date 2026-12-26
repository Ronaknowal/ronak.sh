import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './TvShared.jsx';
import results from '../../../data/task-vectors-results.js';
import { TOWN_A, arrowFare, machines, run, stepPath, tokens } from '../../../data/task-vectors-model.js';

/* Drawings of the lesson Task Vectors & Gradient Descent in Transformers. */

/** Linear scales for a plot area given in units. */
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({
  x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0),
  y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0),
});
export const short = v => fixed(v, 2).replace(/\.?0+$/, '').replace(/^−0$/, '0');

export function WaysFigure() {
  return <Figure id="tvg-ways">
    <Canvas label="Eight receipts on the left, tomorrow’s ride and its unknown fare on the right. One path leads from the receipts through a price note with three prices to the fare. The other path leads straight from the receipts to the fare, with no note." height={132} max={330}>
      {E => { const m = E / 2; return <g>
        <T x={32} y={12} c={ink.step} b>8 receipts</T>
        {[0, 1, 2].map(i => <R key={i} x={6 + 5 * i} y={20 + 7 * i} w={44} h={52} c={ink.step} fill={ink.fill} />)}
        {[0, 1, 2, 3].map(i => <L key={i} plain c={ink.step} sw={1.2} p={[[22, 44 + 8 * i], [54, 44 + 8 * i]]} />)}
        <R x={m - 38} y={40} w={76} h={30} c={ink.note} /><T x={m} y={53} c={ink.note} b>price note</T><T x={m} y={65} c={ink.note}>3 prices</T>
        <R x={E - 70} y={4} w={66} h={18} /><T x={E - 37} y={17} c={ink.text}>your ride</T>
        <R x={E - 70} y={92} w={66} h={20} c={ink.fare} /><T x={E - 37} y={106} c={ink.fare} b>fare?</T>
        <L c={ink.line} p={[[E - 37, 24], [E - 37, 90]]} />
        <L c={ink.note} sw={2} p={[[62, 56], [m - 40, 56]]} /><L c={ink.note} sw={2} p={[[m + 22, 72], [E - 72, 96]]} />
        <L c={ink.step} sw={2} p={[[30, 88], [30, 108], [E - 72, 108]]} />
        <T x={m - 6} y={124} c={ink.step}>straight from the receipts</T></g>; }}
    </Canvas>
  </Figure>;
}

export function StepFigure() {
  const path = stepPath(TOWN_A.receipts, 1, 2);
  return <Figure id="tvg-step">
    <Canvas label="The plane of two prices. The guess starts at 0, 0. One gradient step of size 1 moves it to 1, minus 0.5. A second step moves it to 1.5, minus 0.75. The town’s real prices are 2 and minus 1, further along the same line." height={150} max={320}>
      {E => { const b = plot({ x0: 34, x1: E - 10, y0: 18, y1: 118, xs: [-0.4, 2.4], ys: [-1.3, 0.5] }); return <g>
        <T x={2} y={10} a="start">price of standing time</T><T x={E - 4} y={142} a="end">price of distance</T>
        <L plain c={ink.axis} p={[[b.x(-0.4), b.y(0)], [b.x(2.4), b.y(0)]]} /><L plain c={ink.axis} p={[[b.x(0), b.y(-1.3)], [b.x(0), b.y(0.5)]]} />
        {[1, 2].map(v => <T key={v} x={b.x(v)} y={b.y(0) - 5}>{v}</T>)}<T x={b.x(0) - 5} y={b.y(-1) + 3.5} a="end">−1</T><T x={b.x(0) - 5} y={b.y(0) - 5} a="end">0</T>
        <L c={ink.step} sw={2.2} p={[[b.x(0), b.y(0)], [b.x(path[1][0]) - 3, b.y(path[1][1]) - 1.5]]} /><L c={ink.step} sw={1.6} dash="4 3" p={[[b.x(path[1][0]), b.y(path[1][1])], [b.x(path[2][0]) - 3, b.y(path[2][1]) - 1.5]]} />
        <Mark x={b.x(0)} y={b.y(0)} c={ink.neutral} hollow /><Mark x={b.x(path[1][0])} y={b.y(path[1][1])} c={ink.step} /><Mark x={b.x(path[2][0])} y={b.y(path[2][1])} c={ink.step} hollow size={4} />
        <Mark x={b.x(2)} y={b.y(-1)} shape="diamond" c={ink.note} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'start: prices (0, 0)', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'after one step: (1, −0.5)', shape: 'circle', c: ink.step }, { name: 'after two: (1.5, −0.75)', shape: 'circle', c: ink.step, hollow: true }, { name: 'the town’s prices: (2, −1)', shape: 'diamond', c: ink.note }]} />
  </Figure>;
}

/** One row of token cells. cells: [[text, colour], ...] */
function Row({ y, name, cells, x0, w, c = ink.neutral }) {
  return <g><T x={2} y={y} a="start" c={c}>{name}</T>{cells.map(([text, colour], i) => <T key={i} x={x0 + w * (i + 0.5)} y={y} c={colour || ink.neutral} b={!!colour}>{text}</T>)}</g>;
}

export function LayerFigure() {
  return <Figure id="tvg-layer">
    <Canvas label="Three tokens: receipt 1 with ride 1, 0 and fare 2; receipt 2 with ride 0, 1 and fare minus 1; the asked ride 1, 1 with fare slot 0. After the layer the fare slots hold 1, minus 0.5 and minus 0.5. The fare is read from the asked ride’s slot with the sign turned: 0.5." height={136} max={330}>
      {E => { const x0 = 78, w = (E - x0 - 2) / 3; return <g>
        {[0, 1, 2].map(i => <R key={i} x={x0 + w * i + 2} y={2} w={w - 4} h={104} c={i < 2 ? ink.step : ink.line} />)}
        <Row y={14} name="" cells={[['receipt', ink.step], ['receipt', ink.step], ['asked', ink.text]]} x0={x0} w={w} />
        <Row y={26} name="" cells={[['1', ink.step], ['2', ink.step], ['ride', ink.text]]} x0={x0} w={w} />
        <Row y={46} name="ride" cells={[['1, 0'], ['0, 1'], ['1, 1']]} x0={x0} w={w} />
        <Row y={66} name="fare slot" cells={[['2'], ['−1'], ['0']]} x0={x0} w={w} />
        {[0, 1, 2].map(i => <L key={i} c={ink.step} p={[[x0 + w * (i + 0.5), 71], [x0 + w * (i + 0.5), 84]]} head={4.5} />)}
        <Row y={98} name="after" cells={[['1', ink.step], ['−0.5', ink.step], ['−0.5', ink.step]]} x0={x0} w={w} />
        <T x={E - 4} y={126} a="end" c={ink.fare} b>fare = −(−0.5) = 0.5</T></g>; }}
    </Canvas>
  </Figure>;
}

const B1 = machines['in place'](1, 2), B2 = machines['note at the arrow'](1, 2);
const trace = blocks => run(tokens(TOWN_A.receipts, TOWN_A.ride), blocks);

export function MachinesFigure() {
  const panels = [['in-place build', trace(B1)], ['note build', trace(B2)]];
  return <Figure id="tvg-machines">
    <Canvas label={`Two machines on the same prompt, block by block. In-place build: after block 1 the fare slots hold 1, minus 0.5 and minus 0.5 and the arrow is empty; after block 2 the arrow holds the fare ${short(arrowFare(panels[0][1]))}. Note build: after block 1 the fare slots are unchanged and the arrow holds the note 1, minus 0.5; after block 2 the arrow holds the fare ${short(arrowFare(panels[1][1]))}.`} height={194} max={330}>
      {E => { const x0 = 58, w = (E - x0 - 2) / 4; return <g>{panels.map(([title, states], p) => { const top = 97 * p; return <g key={title}>
        <T x={2} y={top + 11} a="start" c={ink.text} b>{title}</T>
        <Row y={top + 26} name="" cells={[['r 1'], ['r 2'], ['ride'], ['arrow']]} x0={x0} w={w} c={ink.muted} />
        {states.map((Z, s) => { const y = top + 43 + 17 * s, before = states[Math.max(0, s - 1)];
          return <Row key={s} y={y} name={s ? `block ${s}` : 'start'} x0={x0} w={w} cells={Z.map((z, i) => {
            const note = z[6] || z[7], slot = z[2], changed = s > 0 && (slot !== before[i][2] || note !== (before[i][6] || before[i][7]));
            if (i === 3 && note && !slot) return [`${short(z[6])},${short(z[7])}`, ink.note];
            if (i === 3 && !slot) return ['·'];
            return [short(slot), i === 3 ? ink.fare : changed ? ink.step : null]; })} />; })}
        {p === 0 && <L plain c={ink.axis} p={[[2, top + 87], [E - 2, top + 87]]} />}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'fare slot changed by the step', line: true, c: ink.step }, { name: 'price note', line: true, c: ink.note }, { name: 'fare at the arrow', line: true, c: ink.fare }]} />
  </Figure>;
}

export function SwapFigure() {
  return <Figure id="tvg-swap">
    <Canvas label="Two prompts. Town A: its receipts, ride a and the arrow. Town B: its receipts, ride b and the arrow. The state of A’s arrow after some block is put in the place of B’s arrow. Three things can come out: A’s prices on B’s ride, then the tariff moved; B’s prices on B’s ride, then nothing moved; A’s prices on A’s ride, then the fare moved." height={162} max={330}>
      {E => { const w = (E - 60) / 3, x = i => 56 + w * i; return <g>
        {[['town A', 16, ink.note, 'a'], ['town B', 62, ink.neutral, 'b']].map(([name, y, c, ride]) => <g key={name}>
          <T x={2} y={y + 14} a="start" c={c} b>{name}</T>
          <R x={x(0)} y={y} w={w - 6} h={22} c={ink.step} /><T x={x(0) + w / 2 - 3} y={y + 15} c={ink.step}>receipts</T>
          <R x={x(1)} y={y} w={w - 6} h={22} /><T x={x(1) + w / 2 - 3} y={y + 15}>{`ride ${ride}`}</T>
          <R x={x(2)} y={y} w={w - 6} h={22} c={c === ink.note ? ink.note : ink.line} sw={c === ink.note ? 2.4 : 1.4} /><T x={x(2) + w / 2 - 3} y={y + 15} c={c}>arrow</T></g>)}
        <L c={ink.note} sw={2.4} p={[[x(2) + w / 2 - 3, 40], [x(2) + w / 2 - 3, 60]]} />
        <T x={x(2) - 6} y={54} a="end" c={ink.note}>swap after block b</T>
        <T x={2} y={106} a="start" c={ink.text}>What does B’s arrow say now?</T>
        <T x={2} y={122} a="start" c={ink.note}>tariff: A’s prices, B’s ride</T>
        <T x={2} y={138} a="start">nothing: B’s prices, B’s ride</T>
        <T x={2} y={154} a="start" c={ink.fare}>fare: A’s prices, A’s ride</T></g>; }}
    </Canvas>
  </Figure>;
}

const N = String(results.N), KS = results.K;
const median = v => { const a = [...v].sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
export const METHODS = [['nearest receipt', 'nearest receipt', ink.muted, '2 5'], ['one step', 'one step', ink.step, null], ['four steps, each its own size', 'four steps, own sizes', ink.step, '5 3'], ['ridge, known noise (the limit)', 'ridge (the limit)', ink.limit, null]];
const logY = (v, y0, y1, lo, hi) => y1 - (Math.log(Math.max(v, lo)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * (y1 - y0);

export function RivalsFigure() {
  const free = KS.map(K => results.share[K][N].slice(0, 5)), first = KS.map(K => results.share[K][N].slice(5, 10));
  return <Figure id="tvg-rivals">
    <Canvas label={`Share of the fare difference still missing against the number of receipts, on a logarithmic scale. At 8 receipts: nearest receipt ${fixed(results.rivals[8]['nearest receipt'], 3)}, one step ${fixed(results.rivals[8]['one step'], 3)}, four steps each with its own size ${fixed(results.rivals[8]['four steps, each its own size'], 3)}, ridge ${fixed(results.rivals[8]['ridge, known noise (the limit)'], 3)}; the five free networks between ${fixed(Math.min(...free[5]), 3)} and ${fixed(Math.max(...free[5]), 3)}, the five read-first networks between ${fixed(Math.min(...first[5]), 3)} and ${fixed(Math.max(...first[5]), 3)}.`} height={186} max={340}>
      {E => { const x0 = 34, x1 = E - 8, y0 = 16, y1 = 150, x = i => x0 + 8 + (x1 - x0 - 16) * i / (KS.length - 1), y = v => logY(v, y0, y1, 0.02, 2.2); return <g>
        <T x={2} y={10} a="start">share missing</T><T x={E - 4} y={180} a="end">receipts K</T>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[1, 0.3, 0.1, 0.03].map(v => <g key={v}><T x={x0 - 4} y={y(v) + 3.5} a="end">{v}</T><L plain c={ink.axis} sw={0.6} dash="2 4" p={[[x0, y(v)], [x1, y(v)]]} /></g>)}
        {KS.map((K, i) => <T key={K} x={x(i)} y={y1 + 13}>{K}</T>)}
        {METHODS.map(([key, , c, dash]) => <L key={key} plain c={c} sw={2} dash={dash} p={KS.map((K, i) => [x(i), y(results.rivals[K][key])])} />)}
        {KS.map((K, i) => <g key={K}>{first[i].map((v, s) => <Mark key={s} x={x(i) + 3} y={y(v)} shape="square" c={ink.note} size={2.6} hollow />)}{free[i].map((v, s) => <Mark key={s} x={x(i) - 3} y={y(v)} c={ink.text} size={2.4} />)}</g>)}</g>; }}
    </Canvas>
    <Key items={[...METHODS.map(([, name, c, dash]) => ({ name, line: true, c, dash })), { name: 'free network, each of 5', shape: 'circle', c: ink.text }, { name: 'read-first network, each of 5', shape: 'square', c: ink.note, hollow: true }]} />
  </Figure>;
}

const MEASURES = ['dist', 'stand', 'bags'];
function Grid({ x, y, w, title, matrix }) {
  const top = Math.max(...matrix.flat().map(Math.abs));
  return <g><T x={x + 1.5 * w} y={y - 18} c={ink.text} b>{title}</T>
    {MEASURES.map((m, j) => <T key={m} x={x + w * (j + 0.5)} y={y - 4} c={ink.muted}>{m}</T>)}
    {matrix.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}><R x={x + w * j + 1} y={y + 18 * i + 1} w={w - 2} h={16} c={ink.axis} sw={0.8} r={1} fill={v < 0 ? ink.fare : ink.step} o={0.55 * Math.abs(v) / top} /><T x={x + w * (j + 0.5)} y={y + 18 * i + 13} c={ink.text}>{fixed(v, 2)}</T></g>))}</g>;
}
export function MatrixFigure() {
  const row = towns => results.oneLayer[towns].rows[0].learned_matrix;
  return <Figure id="tvg-matrix">
    <Canvas label={`The matrix in front of the step that one trained layer learned, network seed 41. Plain towns: ${fixed(row('plain')[0][0], 2)}, ${fixed(row('plain')[1][1], 2)} and ${fixed(row('plain')[2][2], 2)} on the diagonal, the rest near 0. Traffic towns: ${fixed(row('traffic')[0][0], 2)} and ${fixed(row('traffic')[1][1], 2)} for distance and standing time, ${fixed(row('traffic')[0][1], 2)} between them, ${fixed(row('traffic')[2][2], 2)} for bags.`} height={90} max={330}>
      {E => { const w = Math.min(46, (E - 20) / 6); return <g><Grid x={2} y={32} w={w} title="plain towns" matrix={row('plain')} /><Grid x={E - 3 * w - 2} y={32} w={w} title="traffic towns" matrix={row('traffic')} /></g>; }}
    </Canvas>
  </Figure>;
}

export function TrainingFigure() {
  const P = results.points, shares = P.map(p => results.share[8][p].slice(0, 5)), cos = key => P.map(p => median(results.departure[p].free.map(r => r[key])));
  const lines = [['one step', 'one step', ink.step, null], ['ridge made smaller', 'ridge made smaller', ink.limit, '5 3'], ['least squares', 'least squares', ink.muted, '2 5']];
  return <Figure id="tvg-training">
    <Canvas label={`The five free networks along their own training, at 8 receipts. Top: share missing falls from about ${fixed(median(shares[0]), 2)} at the start to ${fixed(median(shares[P.length - 1]), 3)} after ${results.N} steps; one step leaves ${fixed(results.rivals[8]['one step'], 3)}, ridge ${fixed(results.rivals[8]['ridge, known noise (the limit)'], 3)}. Bottom: cosine of the networks’ departure from ridge with three directions. With ridge made smaller it falls from ${fixed(cos('ridge made smaller')[0], 2)} to ${fixed(cos('ridge made smaller')[P.length - 1], 2)}; with one step it goes from ${fixed(cos('one step')[1], 2)} at step ${P[1]} to ${fixed(cos('one step')[P.length - 1], 2)}; with least squares it stays negative.`} height={252} max={340}>
      {E => { const x0 = 34, x1 = E - 8, x = i => x0 + 6 + (x1 - x0 - 12) * i / (P.length - 1), y = v => logY(v, 16, 96, 0.04, 1.2), yc = v => 216 - (v + 1) / 2 * 84; return <g>
        <T x={2} y={10} a="start">share missing, 8 receipts</T>
        <L plain c={ink.axis} p={[[x0, 16], [x0, 96], [x1, 96]]} />{[1, 0.3, 0.1].map(v => <T key={v} x={x0 - 4} y={y(v) + 3.5} a="end">{v}</T>)}
        <L plain c={ink.step} sw={1.6} p={[[x0, y(results.rivals[8]['one step'])], [x1, y(results.rivals[8]['one step'])]]} /><L plain c={ink.limit} sw={1.6} p={[[x0, y(results.rivals[8]['ridge, known noise (the limit)'])], [x1, y(results.rivals[8]['ridge, known noise (the limit)'])]]} />
        {[0, 1, 2, 3, 4].map(s => <L key={s} plain c={ink.text} sw={1.2} p={P.map((p, i) => [x(i), y(shares[i][s])])} />)}
        <T x={2} y={124} a="start">cosine with the departure of</T>
        <L plain c={ink.axis} p={[[x0, 132], [x0, 216], [x1, 216]]} /><L plain c={ink.axis} sw={0.6} dash="2 4" p={[[x0, yc(0)], [x1, yc(0)]]} />{[1, 0, -1].map(v => <T key={v} x={x0 - 4} y={yc(v) + 3.5} a="end">{v === -1 ? '−1' : v}</T>)}
        {lines.map(([key, , c, dash]) => <L key={key} plain c={c} sw={2} dash={dash} p={P.map((p, i) => [x(i), yc(cos(key)[i])])} />)}
        {P.map((p, i) => <T key={p} x={x(i)} y={229}>{p >= 1000 ? `${p / 1000}k` : p}</T>)}<T x={E - 4} y={246} a="end">training step</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'the five free networks', line: true, c: ink.text }, { name: 'one step', line: true, c: ink.step }, { name: 'ridge', line: true, c: ink.limit }, { name: 'ridge made smaller', line: true, c: ink.limit, dash: '5 3' }, { name: 'least squares', line: true, c: ink.muted, dash: '2 5' }]} />
  </Figure>;
}

export function VectorsFigure() {
  return <Figure id="tvg-vectors">
    <Canvas label="Three things called task vector, drawn on one model. Hendel: the state of the last token after a middle layer, taken from a prompt with examples. Todd: the summed outputs of a few attention heads, averaged over many prompts. Ilharco: the weights after fine-tuning minus the weights before." height={150} max={330}>
      {E => { const w = (E - 16) / 3, x = i => 4 + (w + 4) * i; return <g>{[['Hendel', ink.note], ['Todd', ink.note], ['Ilharco', ink.step]].map(([name, c], i) => <g key={name}>
        <T x={x(i) + w / 2} y={11} c={c} b>{name}</T>
        {[0, 1, 2, 3].map(l => <R key={l} x={x(i) + 4} y={20 + 20 * l} w={w - 8} h={15} c={i === 2 ? ink.step : ink.axis} fill={i === 2 ? ink.step : 'none'} o={i === 2 ? 0.25 : undefined} />)}
        {i === 0 && <Mark x={x(i) + w - 14} y={47.5} c={ink.note} size={4.5} />}
        {i === 1 && [[14, 27.5], [w / 2, 47.5], [w - 22, 47.5], [22, 67.5]].map(([a, b], k) => <g key={k}><Mark x={x(i) + a} y={b} c={ink.note} size={3} /></g>)}
        {i === 1 && <L c={ink.note} sw={1.6} p={[[x(i) + w / 2, 104], [x(i) + w / 2, 114]]} head={4.5} />}
        <T x={x(i) + w / 2} y={i === 1 ? 126 : 114} c={c}>{['one token’s', 'sum of head', 'weight'][i]}</T>
        <T x={x(i) + w / 2} y={i === 1 ? 138 : 126} c={c}>{['state', 'outputs', 'difference'][i]}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

export { median };

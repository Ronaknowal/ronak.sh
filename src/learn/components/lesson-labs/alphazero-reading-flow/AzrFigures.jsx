import { C, Canvas, Figure, Key, L, Mark, Move, R, T, fixed, ink } from './AzrShared.jsx';
import { HEIGHTS, after, discAt, getBoard, getFutures, startSearch, terms } from '../../../data/alphazero-model.js';
import { armNames, armOrder, finals, loops, untrained } from '../../../data/alphazero-results.js';

/* Drawings of the AlphaZero lesson. Positions, searches and counts are computed; the runs are read from the saved results. */

const by = player => (player === 'A' ? ink.alma : ink.bruno);

/** A disc with its owner's letter. */
export function Disc({ x, y, who, r = 7.4, dash }) {
  return <g><C x={x} y={y} r={r} c={by(who)} fill={dash ? 'none' : ink.ground} sw={2} /><T x={x} y={y + 3.6} c={by(who)} b>{who}</T></g>;
}
/** The closed part above a slot of two places: wood, hatched. */
function Closed({ x, y, w, h }) {
  const lines = [];
  for (let d = 5; d < w + h; d += 5) lines.push([[x + Math.max(0, d - h), y + Math.min(h, d)], [x + Math.min(w, d), y + Math.max(0, d - w)]]);
  return <g><R x={x} y={y} w={w} h={h} r={0} c={ink.line} fill={ink.wall} sw={1.8} />{lines.map((p, i) => <L key={i} plain c={ink.line} sw={1} p={p} />)}</g>;
}
/** The slot board; (x, y) is the top left corner, u the size of a place. Slots 1 and 3 hold two discs, 2 and 4 four. */
export function Slots({ s, x, y, u = 19, numbers = true, ghost }) {
  const base = y + 4 * u;
  return <g>
    {HEIGHTS.map((h, i) => <g key={i}>
      <L plain c={ink.line} sw={1.8} p={[[x + i * u, base - h * u], [x + i * u, base], [x + (i + 1) * u, base], [x + (i + 1) * u, base - h * u]]} />
      {h < 4 && <Closed x={x + i * u} y={y} w={u} h={(4 - h) * u} />}
      {[0, 1, 2, 3].map(j => { const who = j < h ? discAt(s, i, j) : ''; return who ? <Disc key={j} x={x + (i + 0.5) * u} y={base - (j + 0.5) * u} who={who} r={u * 0.41} /> : null; })}
      {numbers && <T x={x + (i + 0.5) * u} y={base + 13} c={ink.muted}>{i + 1}</T>}
    </g>)}
    {ghost && <C x={x + (ghost[0] + 0.5) * u} y={base - (ghost[1] + 0.5) * u} r={u * 0.41} c={ghost[2] || ink.text} fill="none" sw={2} />}
  </g>;
}

/* ------------------------------------------------ opening and section 1 */

export function BoardFigure() {
  const s = after(2, 4, 2, 2);
  return <Figure id="board">
    <Canvas label="The slot board from the front. Slots 1 and 3 hold two discs, and the part above them is closed. Slots 2 and 4 hold four. Alma has two discs in slot 2, on the floor and above it. Bruno has one on top of them and one on the floor of slot 4. It is Alma's turn." height={112} max={280}>
      {E => { const x = E / 2 - 72; return <g><Slots s={s} x={x} y={6} u={22} />
        <Disc x={x + 104} y={18} who="A" /><T x={x + 116} y={21.6} a="start">Alma</T><Disc x={x + 104} y={40} who="B" /><T x={x + 116} y={43.6} a="start">Bruno</T>
      </g>; }}
    </Canvas>
    <p className="azr-caption-note">Four slots side by side, with room for 2, 4, 2 and 4 discs. The hatched part above slots 1 and 3 is closed. The numbers name the slots. Two moves each have been made, and it is Alma’s turn.</p>
  </Figure>;
}

const Bar = ({ x, y, w, h = 9, share, c, hollow }) => <g><R x={x} y={y} w={w} h={h} r={0} c={ink.wall} sw={1} /><R x={x} y={y} w={w * share} h={h} r={0} c={c} fill={hollow ? 'none' : c} sw={1.4} /></g>;
const word = q => (q > 0 ? 'wins' : q < 0 ? 'loses' : 'draws');

/** Chances (and visits) of each open slot, with the true result. */
function MoveBars({ s, visits, x, y, w }) {
  const b = getBoard(), open = [0, 1, 2, 3].filter(a => b.legal[s][a]), total = visits ? visits.reduce((p, n) => p + n, 0) : 1, step = visits ? 32 : 22;
  return <g>{open.map((a, k) => { const top = y + k * step; return <g key={a}>
    <T x={x} y={top + 9} a="start" c={ink.text}>{a + 1}</T>
    <Bar x={x + 14} y={top} w={w - 104} share={b.prior[s][a]} c={ink.prior} hollow /><T x={x + w - 84} y={top + 9} a="start" c={ink.prior}>{fixed(b.prior[s][a], 2)}</T>
    {visits && <><Bar x={x + 14} y={top + 14} w={w - 104} share={visits[a] / total} c={ink.visits} /><T x={x + w - 84} y={top + 23} a="start" c={ink.visits}>{fixed(visits[a] / total, 2)}</T></>}
    <T x={x + w - 2} y={top + (visits ? 15 : 9)} a="end" c={b.q[s][a] === b.v[s] ? ink.text : ink.muted} b={b.q[s][a] === b.v[s]}>{word(b.q[s][a])}</T>
  </g>; })}</g>;
}

export function ThirdMoveFigure() {
  const s = after(2, 4, 2, 2), b = getBoard();
  return <Figure id="third">
    <Canvas label={`Alma's third move. Her chances for slots 1 to 4 are ${b.prior[s].map(p => fixed(p, 2)).join(', ')}. The truth: slot 1 wins, the others lose.`} height={196} max={280}>
      {E => <g><Slots s={s} x={E / 2 - 38} y={2} u={19} /><MoveBars s={s} x={4} y={106} w={E - 8} /></g>}
    </Canvas>
    <Key items={[{ name: 'how much Alma’s hunch likes each slot (its chance)', shape: 'square', c: ink.prior, hollow: true }]} />
    <p className="azr-caption-note">At the right: what each slot really leads to, with best play from both.</p>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

const spots = E => { const m = E / 2; return { root: [m - 20, 12], two: [m - 46, 46], four: [m + 2, 46], a: [m - 20, 80], b: [m + 22, 80], fresh: [m + 22, 114] }; };
function MiniTree({ E, stage }) {
  const p = spots(E), on = ink.text, off = ink.axis, r = 8;
  const edge = (a, b, lit, dash) => { const [x1, y1] = p[a], [x2, y2] = p[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; return <L plain={stage !== 0 || !lit} c={lit ? on : off} sw={lit ? 2.2 : 1.2} dash={dash} p={[[x1 + ux * r, y1 + uy * r], [x2 - ux * (r + 1), y2 - uy * (r + 1)]]} />; };
  const node = (k, who) => <Disc x={p[k][0]} y={p[k][1]} who={who} r={r} />;
  return <g>
    {edge('root', 'two', false)}{edge('root', 'four', true)}{edge('four', 'a', false)}{edge('four', 'b', true)}{stage >= 1 && edge('b', 'fresh', true, '4 3')}
    {node('root', 'A')}{node('two', 'B')}{node('four', 'B')}{node('a', 'A')}{node('b', 'A')}{stage >= 1 && node('fresh', 'B')}
    {stage === 0 && <><T x={p.four[0] + 1} y={27} a="start" c={on}>4</T><T x={p.b[0] + 1} y={62} a="start" c={on}>4</T></>}
    {stage === 1 && <T x={p.fresh[0] - 12} y={p.fresh[1] - 13} a="end" c={on}>slot 2</T>}
    {stage === 2 && <T x={p.fresh[0] - 13} y={p.fresh[1] + 4} a="end" c={ink.bruno}>B: −0.2</T>}
    {stage === 3 && <>
      <T x={p.fresh[0] - 13} y={p.fresh[1] + 4} a="end" c={ink.bruno}>−0.2</T><T x={p.b[0] + 11} y={p.b[1] + 4} a="start" c={ink.alma}>+0.2</T>
      <T x={p.four[0] + 14} y={p.four[1] + 1} a="start" c={ink.bruno}>−0.2</T><T x={p.root[0] + 14} y={p.root[1] + 4} a="start" c={ink.alma}>+0.2</T></>}
  </g>;
}
export function StagesFigure() {
  const titles = ['1. Go down', '2. Open', '3. Judge', '4. Carry back'];
  return <Figure id="stages">
    <Canvas label="One simulation in four small trees. 1: from Alma's position down slot 4 and again slot 4, along places already in the tree. 2: slot 2 leads to a new place. 3: the hunch judges it, −0.2 for Bruno, who is to move there. 4: the number is carried up and changes sign at each step: +0.2 for Alma, −0.2 for Bruno, +0.2 for Alma at the top." height={296} max={300}>
      {E => { const w = E / 2; return <g>{titles.map((t, k) => { const x = (k % 2) * w, y = Math.floor(k / 2) * 152; return <g key={t}>
        <T x={x + 2} y={y + 11} a="start" c={ink.text} b>{t}</T>
        <Move x={x} y={y + 18}><MiniTree E={w} stage={k} /></Move></g>; })}</g>; }}
    </Canvas>
    <p className="azr-caption-note">Each circle is a position, and its letter says who is to move there. Lines are moves. The heavy line is the path of this simulation: slot 4, slot 4, slot 2. It starts from the position that section 3 calls P.</p>
  </Figure>;
}
/* ------------------------------------------------ section 3 */

export function ScoreFigure() {
  const b = getBoard(), P = after(1, 3, 3, 2), shown = [1, 3, 5, 8], rows = [];
  const search = startSearch(b, P, s => b.prior[s], s => b.value[s]);
  for (let i = 1; i <= 8; i++) { if (shown.includes(i)) rows.push([i, terms(search.top)]); search.simulate(); }
  const picks = search.log.map(l => l.path[0]);
  const lo = -0.3, hi = 0.9;
  return <Figure id="scores">
    <Canvas label={rows.map(([i, t]) => `Before simulation ${i}: ${t.map((x, a) => (x ? `slot ${a + 1} mean ${fixed(x.mean, 2)} and bonus ${fixed(x.bonus, 2)}` : null)).filter(Boolean).join(', ')}; slot ${picks[i - 1]} is taken`).join('. ')} height={286} max={320}>
      {E => { const x0 = 22, x1 = E - 44, xs = v => x0 + (v - lo) / (hi - lo) * (x1 - x0); return <g>
        {rows.map((_, k) => <L key={k} plain c={ink.axis} sw={1} p={[[xs(0), 16 + k * 64], [xs(0), 61 + k * 64]]} />)}
        {rows.map(([i, t], k) => { const top = 11 + k * 64; return <g key={i}><T x={2} y={top} a="start" c={ink.text} b>{`before simulation ${i}`}</T>
          {[0, 1, 3].map((a, j) => { const y = top + 13 + j * 15, { mean, bonus } = t[a], won = picks[i - 1] === a + 1; return <g key={a}><T x={4} y={y + 3.6} a="start" c={won ? ink.text : ink.muted} b={won}>{a + 1}</T>
            <R x={xs(mean)} y={y - 3.5} w={xs(mean + bonus) - xs(mean)} h={7} r={0} c={ink.prior} fill={won ? ink.prior : 'none'} sw={1.4} /><Mark x={xs(mean)} y={y} size={3} shape="diamond" c={ink.visits} />
            <T x={E - 2} y={y + 3.6} a="end" c={won ? ink.text : ink.muted} b={won}>{fixed(mean + bonus, 2)}</T></g>; })}</g>; })}
        {[-0.3, 0, 0.3, 0.6, 0.9].map(v => <T key={v} x={xs(v)} y={275} c={ink.muted}>{fixed(v, 1)}</T>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'mean of the results so far (0 if untried)', shape: 'diamond', c: ink.visits }, { name: 'bonus; its right end is the score', shape: 'square', c: ink.prior, hollow: true }, { name: 'filled: the slot that is taken', shape: 'square', c: ink.prior }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function VisitsFigure() {
  const b = getBoard(), P = after(1, 3, 3, 2), search = startSearch(b, P, s => b.prior[s], s => b.value[s]);
  for (let i = 0; i < 10; i++) search.simulate();
  const N = search.top.N;
  return <Figure id="visits">
    <Canvas label={`Position P: chances 0.125, 0.5 and 0.375 for slots 1, 2 and 4; shares of the visits after ten simulations ${[0, 1, 3].map(a => N[a] / 10).join(', ')}. Slot 4 is the one that wins.`} height={198} max={280}>
      {E => <g><Slots s={P} x={E / 2 - 38} y={0} u={19} /><MoveBars s={P} visits={N} x={4} y={100} w={E - 8} /></g>}
    </Canvas>
    <Key items={[{ name: 'chance before the search', shape: 'square', c: ink.prior, hollow: true }, { name: 'share of the ten visits', shape: 'square', c: ink.visits }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function RoundsFigure() {
  const rows = loops.hunch[16].slice(0, 5), top = Math.max(...rows[0].wrong);
  return <Figure id="rounds">
    <Canvas label={rows.map((r, i) => `Round ${i}: ${r.wrong.reduce((a, b) => a + b, 0)} wrong positions, by number of discs ${r.wrong.slice(0, 11).join(', ')}`).join('. ')} height={156} max={330}>
      {E => { const x0 = 30, w = (E - x0 - 34) / 11; return <g>
        <T x={2} y={11} a="start" c={ink.muted}>round</T><T x={E - 2} y={11} a="end" c={ink.muted}>wrong</T>
        {rows.map((r, i) => { const y = 32 + i * 21; return <g key={i}><T x={4} y={y + 3.6} a="start" c={ink.text}>{i}</T>
          {r.wrong.slice(0, 11).map((n, d) => (n ? <C key={d} x={x0 + (d + 0.5) * w} y={y} r={1.6 + 7 * Math.sqrt(n / top)} c={ink.warn} fill={ink.warn} sw={1} /> : <L key={d} plain c={ink.wall} sw={1.4} p={[[x0 + (d + 0.5) * w - 2, y], [x0 + (d + 0.5) * w + 2, y]]} />))}
          <T x={E - 2} y={y + 3.6} a="end">{r.wrong.reduce((a, b) => a + b, 0)}</T></g>; })}
        {[0, 2, 4, 6, 8, 10].map(d => <T key={d} x={x0 + (d + 0.5) * w} y={139} c={ink.muted}>{d}</T>)}<T x={E - 34} y={153} a="end" c={ink.muted}>discs on the board</T>
      </g>; }}
    </Canvas>
    <p className="azr-caption-note">Each dot stands for the positions with that many discs in which the most visited slot is a wrong one (in round 0: the hunch’s favourite). A larger area means more of them. A dash means none.</p>
  </Figure>;
}

const Box = ({ x, y, w, h = 24, c = ink.line, lines, dash }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.ground} dash={dash} />{lines.map((t, i) => <T key={t} x={x + w / 2} y={y + h / 2 + 3.6 + (i - (lines.length - 1) / 2) * 14} c={ink.text}>{t}</T>)}</g>;
export function LoopFigure() {
  return <Figure id="loop">
    <Canvas label="The training loop. The network gives chances and a value to the search. The search picks the moves of games against itself. Every position is stored with its visit shares and the game's result. The network is trained on them, and the loop starts again. The rules and the true ends of games enter at the search." height={222} max={290}>
      {E => { const w = 92, l = 2, r = E - w - 2, m = E / 2; return <g>
        <Box x={m - 60} y={2} w={120} h={24} c={ink.visits} dash="5 4" lines={['rules, true ends']} />
        <L c={ink.visits} p={[[m + 60, 14], [r + w / 2 + 10, 14], [r + w / 2 + 10, 55]]} />
        <Box x={l} y={56} w={w} h={40} c={ink.prior} lines={['network', '(hunch)']} /><Box x={r} y={56} w={w} h={40} lines={['search']} />
        <Box x={r} y={160} w={w} h={40} lines={['game against', 'itself']} /><Box x={l} y={160} w={w} h={40} lines={['stored', 'positions']} />
        <L p={[[l + w, 76], [r - 1, 76]]} /><T x={m} y={70} c={ink.prior}>chances</T><T x={m} y={90} c={ink.prior}>value</T>
        <L p={[[r + w / 2, 96], [r + w / 2, 159]]} /><T x={r + w / 2 - 5} y={131} a="end">visits → move</T>
        <L p={[[r, 180], [l + w + 1, 180]]} /><T x={m} y={214} c={ink.visits}>visit shares, result</T>
        <L p={[[l + w / 2 - 20, 160], [l + w / 2 - 20, 97]]} /><T x={l + w / 2 - 15} y={131} a="start">train</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'dashed: what comes from outside the loop', line: true, dash: '5 4', c: ink.visits }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export function FutureFigure() {
  const { id } = getFutures(), b = getBoard(), groups = new Map();
  id.forEach((f, s) => { if (b.discs[s] === 7) groups.set(f, [...(groups.get(f) || []), s]); });
  const [number, three] = [...groups.entries()].find(([f, g]) => g.length === 3 && id.filter(x => x === f).length === 3 && b.q[g[0]].filter(q => q !== null).length >= 2 && !b.ends[g[0]].every((e, a) => e || !b.legal[g[0]][a]));
  const { table } = getFutures(), exits = [0, 1, 2, 3].filter(a => table.legal[number][a]).map(a => [a, table.ends[number][a] ? (table.result[number][a] ? 'wins, end' : 'draw, end') : `number ${table.child[number][a]}`]);
  return <Figure id="future">
    <Canvas label={`Three boards with seven discs that look different. All three get future number ${number}. From it, ${exits.map(([a, t]) => `slot ${a + 1}: ${t}`).join('; ')}.`} height={150 + exits.length * 15} max={300}>
      {E => { const u = 16, w = 4 * u, gap = (E - 3 * w) / 4, m = E / 2; return <g>
        {three.map((s, k) => { const x = gap + k * (w + gap); return <g key={s}><Slots s={s} x={x} y={2} u={u} numbers={false} /><L p={[[x + w / 2, 70], [m + (k - 1) * 26, 98]]} /></g>; })}
        <Box x={m - 62} y={100} w={124} h={26} c={ink.prior} lines={[`number ${number}`]} />
        {exits.map(([a, t], i) => <T key={a} x={m - 60} y={145 + i * 15} a="start">{`slot ${a + 1}: ${t}`}</T>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

export function MuZeroFigure() {
  const steps = [0, 1, 2];
  return <Figure id="muzero">
    <Canvas label="MuZero's three functions. Encode turns the pictures or boards seen so far into inner state 0. Advance takes an inner state and a move and gives a reward and the next inner state. Predict reads chances and a value from every inner state. Training unrolls five such steps; three states are drawn." height={262} max={300}>
      {E => { const x = 2, w = 70; return <g>
        <Box x={x} y={2} w={w + 30} h={24} lines={['what was seen']} /><L c={ink.alma} p={[[x + 34, 26], [x + 34, 50]]} /><T x={x + 42} y={42} a="start" c={ink.alma}>encode</T>
        {steps.map(k => { const y = 52 + k * 76; return <g key={k}><Box x={x} y={y} w={w} h={26} c={ink.visits} lines={[`inner ${k}`]} />
          <L c={ink.prior} p={[[x + w, y + 13], [x + w + 66, y + 13]]} /><T x={x + w + 33} y={y + 8} c={ink.prior}>predict</T>
          <T x={x + w + 72} y={y + 9} a="start">chances,</T><T x={x + w + 72} y={y + 22} a="start">value</T>
          {k < 2 && <><L c={ink.bruno} p={[[x + 34, y + 26], [x + 34, y + 75]]} /><T x={x + 42} y={y + 46} a="start" c={ink.bruno}>{`advance, move ${k + 1}`}</T><T x={x + 42} y={y + 61} a="start">→ reward</T></>}</g>; })}
        <T x={x + 34} y={248} c={ink.muted}>…</T><T x={x + 48} y={250} a="start" c={ink.muted}>five steps in training</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 8 */

/** Rings beside or above each other, so that every run can be seen. */
function stackRings(values, xs) {
  const rings = [];
  for (const v of [...values].sort((a, b) => a - b)) {
    let level = 0;
    while (rings.some(r => r.level === level && Math.abs(r.x - xs(v)) < 6.6)) level++;
    rings.push({ x: xs(v), level });
  }
  return rings;
}
export function RunsFigure({ score = 'share' }) {
  const lost = score === 'lost2', lo = lost ? 0 : 0.2, hi = 1, ticks = lost ? [0, 0.25, 0.5, 0.75, 1] : [0.2, 0.4, 0.6, 0.8, 1];
  const rows = [...armOrder.map(a => [armNames[a], finals[a].map(r => r[score])]), ['untrained networks', untrained.map(r => r[score])]];
  const layout = E => {
    const x0 = 8, x1 = E - 10, xs = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
    let y = lost ? 10 : 24;
    const laid = rows.map(([name, values]) => { const rings = stackRings(values, xs), top = y; y += 16 + 6.4 * (1 + Math.max(...rings.map(r => r.level))) + 8; return { name, rings, top, floor: y - 6 }; });
    return { x0, x1, xs, laid, bottom: y };
  };
  return <Figure id={`runs-${score}`}>
    <Canvas label={rows.map(([n, v]) => `${n}: ${[...v].sort((a, b) => a - b).map(x => fixed(x, 2)).join(', ')}`).join('. ')} height={E => layout(E).bottom + 32} max={330}>
      {E => { const { x0, x1, xs, laid, bottom } = layout(E); return <g>
        {!lost && <><L plain c={ink.text} sw={1.4} dash="5 4" p={[[xs(0.9), 14], [xs(0.9), bottom]]} /><T x={xs(0.9) + 4} y={10} a="end" c={ink.text}>0.90, set beforehand</T></>}
        {laid.map(({ name, rings, top, floor }, k) => { const c = k === laid.length - 1 ? ink.muted : ink.alma; return <g key={name}><T x={2} y={top + 6} a="start" c={k === laid.length - 1 ? ink.muted : ink.text}>{name}</T><L plain c={ink.wall} sw={1} p={[[x0, floor], [x1, floor]]} />
          {rings.map((ring, i) => <Mark key={i} x={ring.x} y={floor - 4 - 6.4 * ring.level} size={2.6} hollow c={c} />)}</g>; })}
        {ticks.map(v => <T key={v} x={xs(v)} y={bottom + 12} a={v === lo ? 'start' : v === 1 ? 'end' : 'middle'} c={ink.muted}>{fixed(v, lost ? 2 : 1)}</T>)}
        <T x={x1} y={bottom + 27} a="end" c={ink.muted}>{lost ? 'result lost after two discs' : 'share of right choices'}</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'one ring: one run, ten for each learner', shape: 'circle', c: ink.alma, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 10 */

export function GivenFigure() {
  const names = [['AlphaGo', '2016'], ['AlphaGo Zero', '2017'], ['AlphaZero', '2017–18'], ['MuZero', '2019–20']];
  const given = [['human games', [1, 0, 0, 0]], ['random playouts', [1, 0, 0, 0]], ['turned boards', [1, 1, 0, 0]], ['rules in the tree', [1, 1, 1, 0]]];
  return <Figure id="given">
    <Canvas label="What each system was given. AlphaGo: human games, playouts, turned and mirrored boards, the rules inside the tree. AlphaGo Zero: turned boards and rules. AlphaZero: the rules. MuZero: none of the four; it still plays in the real game." height={92 + given.length * 26} max={320}>
      {E => { const x0 = 122, w = (E - x0) / 4; return <g>
        {names.map(([n, y], k) => <g key={n}><T x={2} y={11 + k * 14} a="start" c={ink.text}>{`${k + 1} ${n}`}</T><T x={E - 2} y={11 + k * 14} a="end" c={ink.muted}>{y}</T></g>)}
        {names.map((_, k) => <T key={k} x={x0 + (k + 0.5) * w} y={78} c={ink.text} b>{k + 1}</T>)}
        {given.map(([name, on], i) => { const y = 96 + i * 26; return <g key={name}><T x={2} y={y + 3.6} a="start">{name}</T>
          {on.map((v, k) => (v ? <Mark key={k} x={x0 + (k + 0.5) * w} y={y} size={6} c={ink.alma} /> : <Mark key={k} x={x0 + (k + 0.5) * w} y={y} size={4} shape="cross" c={ink.axis} />))}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'given or used', shape: 'circle', c: ink.alma }, { name: 'dropped', shape: 'cross', c: ink.axis }]} />
  </Figure>;
}

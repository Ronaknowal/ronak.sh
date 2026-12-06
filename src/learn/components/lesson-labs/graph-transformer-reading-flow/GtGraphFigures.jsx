import { Arrow, C, Canvas, Cells, Curve, Figure, Key, L, Node, Op, R, T, between, hues, ink } from './GtShared.jsx';

/* Static drawings about graphs and attention: the opening and sections 2 to 4. */

const ring = (n, x, y, r, turn = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(turn + 2 * Math.PI * i / n), y + r * Math.sin(turn + 2 * Math.PI * i / n)]);

/* Node 0 reads; its neighbours are 1 and 5. The distances of nodes 1 to 5 are 1, 2, 3, 4 and 1. */
const fan = [[0, 46], [-88, 24], [-56, -26], [0, -46], [56, -26], [88, 24]];
const fanEdges = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5]], steps = [0, 1, 2, 3, 4, 1];
/** One graph with the messages that reach node 0. */
function Fan({ x, y, size = 1, all, names = true }) {
  const at = fan.map(([a, b]) => [x + a * size, y + b * size]), r = names ? 9 : 6;
  return <g>
    {fanEdges.map(([a, b]) => <L key={`${a}${b}`} plain c={ink.axis} p={between(at[a], at[b], r, r)} />)}
    {[1, 2, 3, 4, 5].filter(j => all || steps[j] === 1).map(j => <L key={j} c={hues[j]} sw={[0, 6, 4, 2.5, 1.3][steps[j]] * (names ? 1 : 0.7)} head={[0, 11, 9, 7, 6][steps[j]] * (names ? 1 : 0.8)} p={between(at[j], at[0], r, r + 2)} />)}
    {at.map(([a, b], j) => (names ? <Node key={j} x={a} y={b} c={hues[j]} sw={j ? 1.6 : 3}>{j}</Node> : <C key={j} x={a} y={b} r={r} c={hues[j]} sw={j ? 1.6 : 3} />))}
  </g>;
}
export function ReachFigure() {
  return <Figure id="gt-reach">
    <Canvas label="The same six-node graph twice. On top, node 0 receives arrows from its two neighbours. Below, it receives arrows from all five other nodes, thinner when they are further away" max={500} height={E => (E >= 480 ? 136 : 272)}>
      {E => { const wide = E >= 480, places = wide ? [[E / 4, 76], [E * 3 / 4, 76]] : [[E / 2, 76], [E / 2, 212]]; return <g>
        {places.map(([x, y], i) => <g key={i}><T x={x} y={y - 62} c={ink.text}>{i ? 'graph-wide attention' : 'local messages'}</T><Fan x={x} y={y + 4} all={i === 1} /></g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

/** Three learned maps applied to the features of one node (numbers of the seeded program). */
export function ProjectionFigure() {
  const rows = [['query', 'what it looks for', ['−0.34', '0.56']], ['key', 'what it offers', ['−0.08', '−0.72']], ['value', 'what it sends', ['−0.56', '−0.49']]];
  return <Figure id="gt-projection">
    <Canvas label="Three features of one node go through three learned maps and become a query, a key and a value of two numbers each" height={158}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x} y={66} a="start" c={ink.input}>features</T>
        <Cells x={x + 2} y={72} w={36} h={18} rows={[['1'], ['0.2'], ['−0.3']]} c={ink.input} />
        {rows.map(([name, role, out], i) => { const y = 32 + i * 52; return <g key={name}>
          <L p={[[x + 40, 99], [x + 72, y]]} />
          {[0, 1].map(r => [0, 1, 2].map(c => <R key={`${r}${c}`} x={x + 76 + c * 11} y={y - 11 + r * 11} w={11} h={11} r={0} c={ink.param} fill={ink.param} o={0.22} />))}
          <L p={[[x + 112, y], [x + 136, y]]} />
          <Cells x={x + 140} y={y - 9} w={40} rows={[out]} />
          <T x={x + 236} y={y - 15} a="end"><tspan style={{ fill: ink.computed, fontWeight: 700 }}>{name}</tspan>: {role}</T>
        </g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}

function Shades({ x, y, rows, size, c }) {
  return <g>{rows.map((row, i) => row.map((v, j) => <R key={`${i}${j}`} x={x + j * size} y={y + i * size} w={size} h={size} r={0} sw={0.8} c={c} fill={c} o={v} />))}</g>;
}
const match = [[0.5, 0.2, 0.7, 0.3], [0.3, 0.6, 0.2, 0.5], [0.8, 0.1, 0.4, 0.2], [0.2, 0.5, 0.3, 0.6]], near = [[0.85, 0.55, 0.3, 0.1], [0.55, 0.85, 0.55, 0.3], [0.3, 0.55, 0.85, 0.55], [0.1, 0.3, 0.55, 0.85]];
/** Every sum ⊕ has two incoming lines: the new result and the path around the step. */
export function BlockFigure() {
  return <Figure id="gt-block">
    <Canvas label="A graph transformer block from top to bottom: node features plus measurements of the graph, attention with a distance bias, then a feed-forward network. A skip path runs around both steps" height={338}>
      {E => { const x = (E - 236) / 2, m = x + 124; return <g>
        <T x={x + 50} y={12} c={ink.input}>node features</T><T x={x + 190} y={12} c={ink.input}>degree, walks</T>
        <Shades x={x + 24} y={18} size={10} c={ink.input} rows={[[0.5, 0.1, 0.3, 0.6, 0.2], [0.2, 0.6, 0.1, 0.3, 0.5], [0.4, 0.2, 0.6, 0.1, 0.3], [0.1, 0.4, 0.2, 0.5, 0.6]]} />
        <Shades x={x + 175} y={18} size={10} c={ink.input} rows={[[0.2, 0.5, 0.1], [0.6, 0.3, 0.4], [0.6, 0.3, 0.4], [0.2, 0.5, 0.1]]} />
        <Op x={m} y={38}>+</Op><L p={[[x + 77, 38], [m - 9, 38]]} /><L p={[[x + 172, 38], [m + 9, 38]]} />
        <L p={[[m, 47], [m, 82]]} /><C x={m} y={60} r={1.8} c={ink.text} fill={ink.text} />
        <R x={x + 30} y={84} w={188} h={78} c={ink.text} r={5} />
        <T x={x + 74} y={98} c={ink.computed}>match</T><T x={x + 166} y={98} c={ink.param}>distance bias</T>
        <Shades x={x + 54} y={104} size={10} c={ink.computed} rows={match} /><T x={m} y={128} c={ink.text}>+</T><Shades x={x + 146} y={104} size={10} c={ink.param} rows={near} />
        <T x={m} y={157} c={ink.text}>attention</T>
        <L p={[[m, 163], [m, 180]]} /><Op x={m} y={190}>+</Op><L c={ink.text} p={[[m, 60], [x + 10, 60], [x + 10, 190], [m - 9, 190]]} /><T x={x + 16} y={184} a="start" c={ink.muted}>skip path</T>
        <L p={[[m, 199], [m, 230]]} /><C x={m} y={212} r={1.8} c={ink.text} fill={ink.text} />
        <L plain close c={ink.param} fill={ink.param} o={0.16} p={[[m - 22, 232], [m + 22, 232], [m + 50, 249], [m + 22, 266], [m - 22, 266], [m - 50, 249]]} /><T x={m} y={252.6} c={ink.text}>feed-forward</T>
        <L p={[[m, 267], [m, 282]]} /><Op x={m} y={292}>+</Op><L c={ink.text} p={[[m, 212], [x + 10, 212], [x + 10, 292], [m - 9, 292]]} /><T x={x + 16} y={286} a="start" c={ink.muted}>skip path</T>
        <L p={[[m, 301], [m, 318]]} /><T x={m} y={332} c={ink.computed}>new node features</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Both routes read the same rows; their answers meet in one sum. */
export function GpsFigure() {
  return <Figure id="gt-gps">
    <Canvas label="Node features enter a local message step and a graph-wide attention step at the same time. Both results are added and enter a feed-forward network" height={206}>
      {E => { const x = (E - 236) / 2, m = x + 118; return <g>
        <T x={m} y={12} c={ink.input}>node features</T>
        <L p={[[m - 8, 17], [x + 58, 36]]} /><L p={[[m + 8, 17], [x + 178, 36]]} />
        <T x={x + 56} y={49} c={ink.text}>edges only</T><T x={x + 180} y={49} c={ink.text}>all nodes</T>
        <Fan x={x + 56} y={90} size={0.52} names={false} /><Fan x={x + 180} y={90} size={0.52} names={false} all />
        <L p={[[x + 60, 127], [m - 8, 145]]} /><L p={[[x + 176, 127], [m + 8, 145]]} /><Op x={m} y={150}>+</Op>
        <L p={[[m, 159], [m, 174]]} /><R x={m - 46} y={176} w={92} h={22} c={ink.param} fill={ink.param} o={0.16} r={4} /><T x={m} y={190.6} c={ink.text}>feed-forward</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function TwoGraphsFigure() {
  return <Figure id="gt-two-graphs">
    <Canvas label="A ring of six nodes and two separate triangles. After three steps a walk cannot be back at its start in the ring; in a triangle it is back with probability one quarter" max={420} height={142}>
      {E => { const a = ring(6, E / 4, 58, 40), b = [...ring(3, E * 0.64, 58, 23), ...ring(3, E * 0.87, 58, 23)]; return <g>
        {a.map((p, i) => <L key={i} plain p={between(p, a[(i + 1) % 6], 6, 6)} />)}
        {[0, 1].flatMap(t => [0, 1, 2].map(i => <L key={`${t}${i}`} plain p={between(b[t * 3 + i], b[t * 3 + (i + 1) % 3], 6, 6)} />))}
        {[...a, ...b].map(([x, y], i) => <C key={i} x={x} y={y} r={6} c={i === 0 || i === 6 ? ink.text : ink.computed} sw={i === 0 || i === 6 ? 3 : 1.6} />)}
        <T x={E / 4} y={120} c={ink.text}>one ring</T><T x={E * 0.755} y={120} c={ink.text}>two triangles</T>
        <T x={E / 4} y={136} c={ink.computed}>back: 0</T><T x={E * 0.755} y={136} c={ink.computed}>back: 1/4</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

export function OutAndBackFigure() {
  return <Figure id="gt-out-back">
    <Canvas label="A path of three nodes. From the middle node, a two-step walk goes out to the left and back, or out to the right and back. Each has probability one half times one" height={78}>
      {E => { const p = [[E / 2 - 92, 44], [E / 2, 44], [E / 2 + 92, 44]]; return <g>
        {[0, 2].map(i => { const s = i ? 1 : -1; return <g key={i}>
          <Curve from={[p[1][0] + s * 9, 38]} to={[p[i][0] - s * 12, 36]} pull={[p[1][0] + s * 46, 20]} c={ink.computed} sw={2} /><Arrow c={ink.computed} sw={2} p={[[p[i][0] - s * 20, 31], [p[i][0] - s * 9, 38]]} />
          <Curve from={[p[i][0] - s * 9, 50]} to={[p[1][0] + s * 12, 52]} pull={[p[1][0] + s * 46, 68]} c={ink.computed} sw={2} /><Arrow c={ink.computed} sw={2} p={[[p[1][0] + s * 20, 57], [p[1][0] + s * 9, 50]]} />
          <T x={p[1][0] + s * 46} y={20} c={ink.text}>1/2</T><T x={p[1][0] + s * 46} y={75} c={ink.text}>1</T></g>; })}
        {p.map(([x, y], i) => <Node key={i} x={x} y={y} c={hues[i]} sw={i === 1 ? 3 : 1.6}>{i}</Node>)}
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

/** The eight rewritten copies of "pass every reading on by one corner", and their mean. */
export function AverageFigure() {
  const next = (i, j) => (i + 3) % 4 === j, back = (i, j) => (i + 1) % 4 === j;
  return <Figure id="gt-average">
    <Canvas label="Eight four by four tables: four send each reading one corner forwards and four send it one corner backwards. Their mean has one half for both neighbours" height={196}>
      {E => { const x = (E - 236) / 2; return <g>
        {[next, back].map((on, row) => <g key={row}><T x={x} y={12 + row * 58} a="start" c={ink.text}>{row ? '4 mirrored moves' : '4 turns'}</T>
          {[0, 1, 2, 3].map(k => [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => <R key={`${k}${i}${j}`} x={x + 6 + k * 60 + j * 9} y={18 + row * 58 + i * 9} w={9} h={9} r={0} sw={0.8} c={ink.axis} fill={on(i, j) ? ink.param : ink.fill} />)))}</g>)}
        <L p={[[x + 118, 116], [x + 118, 130]]} /><T x={x + 62} y={166} a="end" c={ink.text}>mean</T>
        <Cells x={x + 70} y={134} w={24} h={15} c={ink.param} rows={[0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => (next(i, j) || back(i, j) ? '½' : '0')))} />
      </g>; }}
    </Canvas>
  </Figure>;
}

/** Which entries of the padded tables hold a real pair. */
export function PaddingFigure() {
  return <Figure id="gt-padding">
    <Canvas label="Three graphs of 3, 2 and 1 nodes. Each gets a three by three table of pairs; 14 entries are real pairs and 13 are padding" height={86}>
      {E => { const x = (E - 236) / 2; return <g>{[3, 2, 1].map((n, g) => <g key={n}><T x={x + 33 + g * 84} y={12} c={hues[g]}>{n} {n > 1 ? 'nodes' : 'node'}</T>
        {[0, 1, 2].map(i => [0, 1, 2].map(j => { const real = i < n && j < n; return <R key={`${i}${j}`} x={x + 3 + g * 84 + j * 20} y={20 + i * 20} w={20} h={20} r={0} c={real ? hues[g] : ink.axis} fill={real ? hues[g] : 'none'} o={0.45} dash={real ? undefined : '2 3'} />; }))}</g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'a real pair', shape: 'square', c: hues[0] }, { name: 'padding', shape: 'square', c: ink.axis, hollow: true }]} />
  </Figure>;
}

import { C, Canvas, Figure, L, Pixels, T, Tc, Waiting, ink, num, useSaved } from './DiShared.jsx';

/* Static drawings of the DDIM lesson. Numbers of the hand step are those printed by
 * hand_step.py; the digit drawings read ddim-digits.json, written by ddim_digits.py.
 * Colours: data x_0 cyan, the noise already in x_t (eps) pink, fresh noise z orange,
 * computed states violet; eta = 0 runs amber, eta = 1 runs violet. */

const toUnit = values => values.map(v => (v + 1) / 2);

/* ------------------------------------------------------------ section 1: three ways to build the noisy variables */

function Nodes({ y, x, names, colours }) {
  return <g>{names.map((name, i) => <g key={name}>
    <C x={x(i)} y={y} r={10} c={colours[i]} fill="none" />
    <T x={x(i)} y={y + 3.6} c={ink.text}>{name}</T>
  </g>)}</g>;
}

/** An arrow from node i to node j on one row, or bent through `lift` units above the row. */
function Link({ x, y, i, j, c, lift = 0, dash }) {
  const a = x(i), b = x(j), dir = Math.sign(b - a);
  if (!lift) return <L c={c} sw={1.6} dash={dash} p={[[a + dir * 11, y], [b - dir * 12, y]]} />;
  const top = y - lift;
  return <L c={c} sw={1.4} dash={dash} p={[[a + dir * 4, y - 10], [a + dir * 10, top], [b - dir * 10, top], [b - dir * 3, y - 11.5]]} />;
}

const graphLabels = {
  family: "Two ways to build the noisy variables x₁, x₂, x₃ from a data point x₀, drawn as nodes in a row with arrows meaning 'is drawn using'. Upper row, DDPM: x₀ to x₁ to x₂ to x₃, each from the one before. Lower row, the DDIM family: x₃ is drawn from x₀ directly, then x₂ from x₃ and x₀, then x₁ from x₂ and x₀; arrows from x₀ arch over the row to every node, and the chain arrows point from x₃ down to x₁.",
  skip: "Skipping a step, drawn with the same nodes: only x₃ and x₁ are on the chain, joined by an arrow under the row from x₃ to x₁; x₀ still reaches every node through the arches above, and x₂, drawn from x₀ alone with a dashed arch, feeds nothing.",
};

export function GraphFigure({ part = 'family' }) {
  const names = ['x₀', 'x₁', 'x₂', 'x₃'];
  const colours = [ink.input, ink.computed, ink.computed, ink.computed];
  return <Figure id={`di-graphs-${part}`}>
    <Canvas label={graphLabels[part]} height={part === 'skip' ? 74 + 14 : 2 * 74 + 4} max={300}>
      {E => { const x = i => 22 + i * (E - 44) / 3;
        const all = [
          { title: 'DDPM: each from the one before', links: [[0, 1], [1, 2], [2, 3]].map(([i, j]) => ({ i, j, c: ink.computed })) },
          { title: 'family: x₃ first, then down', links: [{ i: 0, j: 3, c: ink.input, lift: 30 }, { i: 0, j: 2, c: ink.input, lift: 22 }, { i: 0, j: 1, c: ink.input, lift: 14 }, { i: 3, j: 2, c: ink.param }, { i: 2, j: 1, c: ink.param }] },
          { title: 'skip x₂: chain x₃ → x₁', links: [{ i: 0, j: 3, c: ink.input, lift: 30 }, { i: 0, j: 2, c: ink.input, lift: 22, dash: '4 3' }, { i: 0, j: 1, c: ink.input, lift: 14 }, { i: 3, j: 1, c: ink.param, lift: -16 }] },
        ];
        const rows = part === 'skip' ? all.slice(2) : all.slice(0, 2);
        return <g>{rows.map((row, k) => { const y = k * 74 + 58;
          return <g key={row.title}>
            <T x={2} y={y - 42} a="start" c={ink.text} b>{row.title}</T>
            {row.links.map(l => (l.lift < 0
              ? <L key={`${l.i}${l.j}`} c={l.c} sw={1.6} p={[[x(l.i) - 4, y + 10], [x(l.i) - 10, y + 18], [x(l.j) + 10, y + 18], [x(l.j) + 3, y + 11.5]]} />
              : <Link key={`${l.i}${l.j}`} x={x} y={y} {...l} />))}
            <Nodes y={y} x={x} names={names} colours={colours} />
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: one step by hand, three amounts of fresh noise */

const hand = { x0: 0.8, signal: 0.7589, rows: [
  { eta: '0', centre: 0.5762, sd: 0, budget: '0.9 + 0.1 + 0' },
  { eta: '0.5', centre: 0.5933, sd: Math.sqrt(0.0179), budget: '0.9 + 0.0821 + 0.0179' },
  { eta: '1', centre: 0.6613, sd: Math.sqrt(0.0714), budget: '0.9 + 0.0286 + 0.0714' },
] };

export function HandStepFigure() {
  const lo = -0.05, hi = 1.0;
  return <Figure id="di-hand-step">
    <Canvas label="One step from x₂ = 0.373 to x₁, with x₀ = 0.8 known, drawn three times on a number line from 0 to 1. In every row a cyan arrow goes from 0 to 0.759, the signal part √0.9 × 0.8. A pink arrow then goes back by the old-noise part: 0.183 when η = 0, 0.166 when η = 0.5 and 0.098 when η = 1, ending at the centre of x₁: 0.576, 0.593 and 0.661. An orange bar of plus and minus one standard deviation shows the fresh noise: none for η = 0, 0.134 for η = 0.5, 0.267 for η = 1. On the right of each row, the three squared weights, signal plus old noise plus fresh noise, add to 1: 0.9 for the signal, the rest split between old and fresh noise."
      height={3 * 78 + 30} max={340}>
      {E => { const left = 8, w = E - 16, px = v => left + (v - lo) / (hi - lo) * w;
        return <g>
          {hand.rows.map((r, k) => { const y = 14 + k * 78, base = y + 48;
            return <g key={r.eta}>
              <T x={left} y={y} a="start" c={ink.text} b>{`η = ${r.eta}`}</T>
              {k === 0 && <Tc x={px(0.36)} y={y} lo={46} hi={E - 90} c={ink.input}>signal √0.9 × x₀</Tc>}
              <Tc x={E - 2} y={y} a="end" hi={E - 2} lo={70} c={ink.muted}>{r.budget}</Tc>
              <L c={ink.input} sw={2} head={4.5} p={[[px(0), y + 12], [px(hand.signal), y + 12]]} />
              <L c={ink.noise} sw={2} head={4.5} p={[[px(hand.signal), y + 24], [px(r.centre), y + 24]]} />
              {k === 0 && <T x={px(r.centre) - 5} y={y + 28} a="end" c={ink.noise}>old noise</T>}
              {r.sd > 0 && <L plain c={ink.backward} sw={3} p={[[px(r.centre - r.sd), y + 38], [px(r.centre + r.sd), y + 38]]} />}
              {k === 2 && <T x={px(r.centre - r.sd) - 5} y={y + 42} a="end" c={ink.backward}>fresh ±σ</T>}
              <L plain c={ink.axis} sw={1} p={[[left, base], [left + w, base]]} />
              <C x={px(r.centre)} y={base} r={2.8} c={ink.computed} fill={ink.computed} />
              <Tc x={px(r.centre)} y={base + 15} hi={E - 2} c={ink.computed}>{num(r.centre, 3)}</Tc>
            </g>; })}
          {[0, 0.5, 1].map(v => <T key={v} x={px(v)} y={3 * 78 + 26} c={ink.muted} a={v === 1 ? 'end' : v === 0 ? 'start' : 'middle'}>{num(v)}</T>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the digits */

export function useDigits() {
  return useSaved('ddim-digits.json');
}

/** A grid of 8 x 8 images: rows of images with a short name in front of each row. */
function ImageRows({ rows, label, height, colourOf }) {
  return <Canvas label={label} height={E => height(E)} max={330}>
    {E => { const n = rows[0].images.length, nameW = 56, cell = Math.min(4.6, (E - nameW - 2) / n / 9.2), size = 8 * cell;
      const gap = n > 1 ? (E - nameW - n * size) / (n - 1) : 0;
      return <g>{rows.map((row, k) => { const y = k * (size + 8) + 2;
        return <g key={row.name}>
          <T x={2} y={y + size / 2 + 3.6} a="start" c={colourOf(row)}>{row.name}</T>
          {row.images.map((values, j) => <Pixels key={j} x={nameW + j * (size + gap)} y={y} cell={cell} values={toUnit(values)} c={colourOf(row)} />)}
        </g>; })}</g>; }}
  </Canvas>;
}
const rowsHeight = (count, n) => E => { const cell = Math.min(4.6, (E - 58) / n / 9.2); return count * (8 * cell + 8) + 2; };

export function ConsistencyFigure() {
  const { data, error } = useDigits();
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const c = data.consistency;
  const rows = [['S = 10', c['10'], ink.param], ['S = 20', c['20'], ink.param], ['S = 50', c['50'], ink.param], ['S = 1000', c['1000'], ink.param],
    ['DDPM', c.ddpm, ink.computed], ['again', c['ddpm-again'], ink.computed]].map(([name, images, colour]) => ({ name, images, colour }));
  return <Figure id="di-consistency">
    <ImageRows rows={rows} colourOf={r => r.colour} height={rowsHeight(rows.length, 6)}
      label="Six columns, one per starting noise at step 1000, and six rows. The first four rows, framed in amber, are the deterministic sampler with 10, 20, 50 and 1,000 steps: down each column the digit stays the same and only gains detail. The last two rows, framed in violet, are the DDPM sampler run twice from the same six starts with different fresh noise: the two rows show different digits." />
  </Figure>;
}

export function WalkFigure() {
  const { data, error } = useDigits();
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const pick = [0, 2, 3, 4, 5, 6, 8];
  const rows = [['slerp', data.walk.slerp, ink.param], ['linear', data.walk.linear, ink.computed]]
    .map(([name, images, colour]) => ({ name, images: pick.map(i => images[i]), colour }));
  return <Figure id="di-walk">
    <ImageRows rows={rows} colourOf={r => r.colour} height={rowsHeight(2, 7)}
      label="Two rows of seven digits made by the deterministic sampler with 50 steps from starting noises between two fixed starts: seven of the nine points of each walk, the second and the eighth left out. Upper row, slerp: the start moves along the sphere where standard normal noise lives, and the images change from a 4 through 0s to a 3. Lower row, linear mixing: the same two ends, but halfway the noise is shorter than any real draw and the middle images are greyer and less sharp." />
  </Figure>;
}

import { useMemo } from 'react';
import { C, Canvas, Dot, Figure, L, Mark, Pixels, R, T, ink, num, sub } from '../vae-reading-flow/VaeShared.jsx';
import { NodeBox, around, rings, box, cellEdges, placeLabels, quarterHue, quarterName, Seg } from './VqShared.jsx';
import { Waiting, useModels, usePriors } from './VqModel.jsx';
import { decodeIndices, encode, nearestRow, quartersOf } from '../../../data/vq-vae-models.js';

/* Static drawings of the VQ-VAE lesson. Those that show the trained model read the programmes'
 * saved results; the hand-worked ones are drawn from the numbers in the text. */

const fmt = (v, d = 2) => num(v, d);
const pair = ([a, b], d = 2) => `(${fmt(a, Math.max(Math.abs(a), Math.abs(b)) >= 10 ? 1 : d)}, ${fmt(b, Math.max(Math.abs(a), Math.abs(b)) >= 10 ? 1 : d)})`;

/** Index of the training image used for the anatomy drawing: the first training 2. */
export const ANATOMY_DIGIT = 2;

/* ------------------------------------------------------------ section 1: anatomy on one digit */

export function AnatomyFigure() {
  const models = useModels(), priors = usePriors();
  if (!models.data || !priors.data) return <Waiting error={models.error || priors.error} what="saved VQ-VAE" />;
  const m = models.data.main, i0 = models.data.labels.train.indexOf(ANATOMY_DIGIT);
  const x = priors.data.train[i0], z = encode(m, x), idx = z.map(p => nearestRow(p, m.codebook).index), r = decodeIndices(m, idx), tiles = quartersOf(x);
  return <Figure id="vq-anatomy">
    <Canvas label={`One training image of a ${ANATOMY_DIGIT} through the VQ-VAE. The 8 by 8 image is cut into four 4 by 4 quarters. The shared encoder turns each quarter into a point zₑ in the plane: ${z.map((p, j) => `${quarterName[j]} ${pair(p)}`).join(', ')}. Each point is replaced by the index of its nearest codebook row: ${idx.join(', ')}. The decoder reads the four chosen rows and outputs the 64-pixel reconstruction. The code is four indices out of 16, 16 bits.`} height={272}>
      {E => { const o = (E - 236) / 2, rowY = j => 118 + j * 32;
        return <g>
          <T x={o + 2} y={12} a="start" c={ink.input}>input x</T>
          <Pixels x={o + 4} y={20} values={x} cell={7} c={ink.input} />
          <L plain c={ink.input} sw={1.2} dash="3 3" p={[[o + 32, 20], [o + 32, 76]]} /><L plain c={ink.input} sw={1.2} dash="3 3" p={[[o + 4, 48], [o + 60, 48]]} />
          <T x={o + 234} y={12} a="end" c={ink.computed}>reconstruction</T>
          <Pixels x={o + 176} y={20} values={r} cell={7} c={ink.computed} />
          <T x={o + 2} y={96} a="start" c={ink.neutral}>quarter → encoder → zₑ → index</T>
          {tiles.map((tile, j) => { const y = rowY(j);
            return <g key={j}>
              <Pixels x={o + 4} y={y - 12} values={tile} cell={6} c={quarterHue[j]} />
              <L c={ink.param} sw={1.5} p={[[o + 31, y], [o + 44, y]]} />
              <T x={o + 47} y={y + 3.6} a="start" c={ink.computed}>{pair(z[j])}</T>
              <L c={ink.line} sw={1.5} p={[[o + 135, y], [o + 146, y]]} />
              <R x={o + 148} y={y - 10} w={22} h={20} c={ink.computed} r={2} />
              <T x={o + 159} y={y + 3.6} c={ink.text} b>{String(idx[j])}</T>
              <L c={ink.line} sw={1.3} p={[[o + 171, y], [o + 181, 165 + (j - 1.5) * 4]]} />
            </g>; })}
          <R x={o + 182} y={152} w={52} h={26} c={ink.param} r={2} />
          <T x={o + 208} y={169} c={ink.text}>decoder</T>
          <L c={ink.param} sw={1.5} p={[[o + 208, 151], [o + 208, 80]]} />
          <T x={o + 2} y={244} a="start" c={ink.neutral}>{`code [${idx.join(', ')}]`}</T>
          <T x={o + 2} y={262} a="start" c={ink.neutral}>4 indices × 4 bits = 16 bits</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: one lookup by hand */

export const HAND = { rows: [[-1, 0.5], [0.5, 1], [1, -0.5], [-0.5, -1]], ze: [0.4, -0.1] };

export function LookupFigure() {
  const { rows, ze } = HAND, reach = 1.6;
  const d2 = rows.map(e => (ze[0] - e[0]) ** 2 + (ze[1] - e[1]) ** 2), win = d2.indexOf(Math.min(...d2));
  return <Figure id="vq-lookup">
    <Canvas label={`A plane from −1.6 to 1.6 with four codebook rows: ${rows.map((e, k) => `e${k} ${pair(e, 1)}`).join(', ')}. Thin lines divide the plane into the four cells of points nearest to each row. The encoder output zₑ = (0.4, −0.1) lies in the cell of row ${win}; dashed lines join it to every row, and the line to row ${win}, squared length ${fmt(d2[win], 2)}, is drawn solid.`} height={E => Math.min(E, 280) - 14}>
      {E => { const S = Math.min(E, 280) - 44, x0 = (E - S) / 2 + 12, b = box(-reach, reach, -reach, reach, x0, x0 + S, 8, 8 + S);
        const P = ([a, c]) => [b.X(a), b.Y(c)];
        const edges = cellEdges(rows, reach).map(([p, q]) => [P(p), P(q)]);
        const spokes = rows.map(e => [P(ze), P(e)]);
        const marks = [...rows.map(e => { const [u, v] = P(e); return [u - 5, u + 5, v - 5, v + 5]; }), (() => { const [u, v] = P(ze); return [u - 4, u + 4, v - 4, v + 4]; })()];
        const items = [...rows.map((e, k) => ({ x: P(e)[0], y: P(e)[1], text: `e${sub(k)}`, own: marks[k], c: ink.param, slots: rings([8, 14]) })),
          { x: P(ze)[0], y: P(ze)[1], text: 'zₑ', own: marks[4], c: ink.computed, slots: rings() },
          { x: (P(ze)[0] + P(rows[win])[0]) / 2, y: (P(ze)[1] + P(rows[win])[1]) / 2, text: fmt(d2[win], 2), c: ink.computed, slots: [[6, -4, 'start'], [-6, -4, 'end'], [6, 12, 'start'], [-6, 12, 'end'], [10, -8, 'start'], [-10, 16, 'end']] }];
        const labels = placeLabels(items, { lines: [...edges, ...spokes], marks, frame: [b.left, b.right, b.top, b.bottom] });
        return <g>
          <R x={b.left} y={b.top} w={S} h={S} c={ink.axis} r={0} sw={1} />
          {[-1, 0, 1].map(v => <g key={v}><T x={b.X(v)} y={b.bottom + 13} c={ink.muted}>{num(v)}</T><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {edges.map(([p, q], i) => <Seg key={i} p={p} q={q} c={ink.line} sw={1.2} />)}
          {rows.map((e, k) => k !== win && <Seg key={k} p={P(ze)} q={P(e)} c={ink.computed} sw={1.2} dash="3 3" />)}
          <Seg p={P(ze)} q={P(rows[win])} c={ink.computed} sw={2} />
          {rows.map((e, k) => <Mark key={k} x={P(e)[0]} y={P(e)[1]} shape="square" size={4.2} c={ink.param} />)}
          <Dot x={P(ze)[0]} y={P(ze)[1]} r={3.8} c={ink.computed} o={1} />
          {labels.map((l, i) => <T key={i} x={l.x} y={l.y} a={l.anchor} c={l.c}>{l.text}</T>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: the straight-through graph */

export function GraphFigure() {
  const sub = t => <tspan baselineShift="sub">{t}</tspan>;
  return <Figure id="vq-graph">
    <Canvas label="The VQ-VAE computation for one quarter. Forward, in grey: the encoder output zₑ and the codebook meet in the nearest-row step, which outputs zq, the chosen row eₖ; the decoder turns zq into pixels and the reconstruction loss compares them with the input. The nearest-row step has slope zero almost everywhere, marked with a rose cross. Backward, in orange, three gradients: the gradient of the reconstruction loss comes back through the decoder to zq and is copied straight to zₑ, past the nearest-row step; the commitment term sends zₑ its own gradient towards its row, drawn as an arrow into zₑ from above; and the codebook term sends the chosen row a gradient towards zₑ." height={218}>
      {E => { const M = E / 2, y = v => v + 24;
        return <g>
          <T x={M - 62} y={10} c={ink.backward}>commitment</T>
          <L c={ink.backward} sw={1.6} p={[[M - 62, 14], [M - 62, y(7)]]} />
          <NodeBox x={M - 62} y={y(16)} w={30} c={ink.computed}>zₑ</NodeBox>
          <NodeBox x={M + 58} y={y(16)} w={66} c={ink.param}>codebook</NodeBox>
          <NodeBox x={M} y={y(56)} w={82} c={ink.line}>nearest row</NodeBox>
          <NodeBox x={M} y={y(96)} w={58} h={24} c={ink.computed}>z{sub('q')} = eₖ</NodeBox>
          <NodeBox x={M} y={y(136)} w={56} c={ink.param}>decoder</NodeBox>
          <NodeBox x={M} y={y(176)} w={84} h={24} c={ink.computed}>loss L{sub('rec')}</NodeBox>
          <L c={ink.line} p={[[M - 52, y(25)], [M - 24, y(47)]]} /><L c={ink.line} p={[[M + 40, y(25)], [M + 22, y(47)]]} />
          {[[65, 84], [108, 127], [145, 164]].map(([a, b2]) => <L key={a} c={ink.line} p={[[M - 7, y(a)], [M - 7, y(b2)]]} />)}
          <L plain c={ink.bad} sw={2.2} p={[[M - 1, y(71)], [M + 7, y(79)]]} /><L plain c={ink.bad} sw={2.2} p={[[M - 1, y(79)], [M + 7, y(71)]]} />
          <L c={ink.backward} sw={1.6} p={[[M + 7, y(164)], [M + 7, y(145)]]} /><L c={ink.backward} sw={1.6} p={[[M + 7, y(127)], [M + 7, y(108)]]} />
          <L c={ink.backward} sw={1.6} p={[[M - 29, y(99)], [M - 72, y(99)], [M - 72, y(26)]]} />
          <T x={M - 66} y={y(84)} a="start" c={ink.backward}>copied</T>
          <L c={ink.backward} sw={1.6} p={[[M + 29, y(99)], [M + 70, y(99)], [M + 70, y(26)]]} />
          <T x={M + 34} y={y(118)} a="start" c={ink.backward}>codebook</T>
          <T x={M + 34} y={y(132)} a="start" c={ink.backward}>term</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: the trained codebook */

export function CodePlaneFigure() {
  const { data, error } = useModels();
  const view = useMemo(() => {
    if (!data) return null;
    const m = data.main, pts = m.z_e_train;
    const all = [...pts.flat(), ...m.codebook];
    const reach = Math.ceil(Math.max(...all.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1])))) * 2 + 0.2) / 2;
    return { m, pts, reach };
  }, [data]);
  if (!view) return <Waiting error={error} what="saved VQ-VAE" />;
  const { m, pts, reach } = view;
  const usage = data.runs['K=16'].usage;
  return <Figure id="vq-code-plane">
    <Canvas label={`The plane of encoder outputs of the trained model with 16 rows. Each dot is one quarter of one of the 1,257 training images, coloured by its quarter: top-left cyan, top-right gold, bottom-left pink, bottom-right salmon. The 16 codebook rows are amber squares numbered 0 to 15; every row is used, by between ${Math.min(...usage)} and ${Math.max(...usage)} of the 5,028 quarters.`} height={E => Math.min(E, 320) + 20}>
      {E => { const S = Math.min(E, 320) - 30, x0 = (E - S) / 2 + 12, b = box(-reach, reach, -reach, reach, x0, x0 + S, 8, 8 + S);
        const P = ([a, c]) => [b.X(a), b.Y(c)];
        const marks = m.codebook.map(e => { const [u, v] = P(e); return [u - 5, u + 5, v - 5, v + 5]; });
        const labels = placeLabels(m.codebook.map((e, k) => ({ x: P(e)[0], y: P(e)[1], text: String(k), own: marks[k], slots: around(7) })), { marks, frame: [b.left, b.right, b.top, b.bottom] });
        const ticks = []; for (let v = -Math.floor(reach - 0.5); v <= reach - 0.5; v += 1) ticks.push(v);
        return <g>
          <R x={b.left} y={b.top} w={S} h={S} c={ink.axis} r={0} sw={1} />
          {ticks.map(v => <g key={v}><T x={b.X(v)} y={b.bottom + 13} c={ink.muted}>{num(v)}</T><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {pts.map((four, i) => (i % 2 ? null : four.map((p, j) => <Dot key={`${i}:${j}`} x={P(p)[0]} y={P(p)[1]} r={1.3} c={quarterHue[j]} o={0.55} />)))}
          {m.codebook.map((e, k) => <Mark key={k} x={P(e)[0]} y={P(e)[1]} shape="square" size={4.2} c={ink.param} />)}
          {labels.map((l, k) => <T key={k} x={l.x} y={l.y} a={l.anchor} c={ink.text} b halo={5}>{l.text}</T>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: bits against pixel error */

export function SweepFigure({ references }) {
  const { data, error } = useModels();
  if (!data) return <Waiting error={error} what="saved runs" />;
  const runs = ['K=4', 'K=16', 'K=64', 'K=256'].map(name => ({ name, ...data.runs[name] }));
  const lo = 0, hi = 0.08;
  return <Figure id="vq-sweep">
    <Canvas label={`Test pixel error against the size of the code in bits for four codebook sizes: ${runs.map(r => `K = ${r.K}, ${num(r.bits)} bits, error ${num(r.test_pixel_error, 4)}`).join('; ')}. Dashed lines: ${references.map(([name, v]) => `${name} ${num(v, 4)}`).join(', ')}.`} height={214}>
      {E => { const b = box(4, 36, lo, hi, 34, E - 10, 24, 176);
        const pts = runs.map(r => [b.X(r.bits), b.Y(r.test_pixel_error)]);
        const refLines = references.map(([, v]) => [[b.left, b.Y(v)], [b.right, b.Y(v)]]);
        const marks = pts.map(([u, v]) => [u - 4, u + 4, v - 4, v + 4]);
        const labels = placeLabels([...runs.map((r, i) => ({ x: pts[i][0], y: pts[i][1], text: `K = ${r.K}`, own: marks[i], c: ink.text, slots: [[0, 19, 'middle'], [0, -9, 'middle'], [2, -10, 'end'], [2, 19, 'end'], [-2, -10, 'start'], [-2, 19, 'start']] })),
          ...references.map(([name, v]) => ({ x: b.right, y: b.Y(v), text: name, c: ink.neutral, slots: [[0, -6, 'end'], [0, 15, 'end'], [-70, -6, 'end'], [-70, 15, 'end']] }))],
        { lines: [...refLines, ...pts.slice(1).map((p, i) => [pts[i], p])], marks, frame: [b.left, b.right, 0, b.bottom] });
        return <g>
          {[0, 0.02, 0.04, 0.06, 0.08].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[b.left - 3, b.Y(v)], [b.left, b.Y(v)]]} /><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {references.map(([name, v]) => <L key={name} plain c={ink.neutral} sw={1.2} dash="5 4" p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} />)}
          <L plain c={ink.line} sw={1.4} p={pts} />
          {pts.map(([u, v], i) => <Dot key={i} x={u} y={v} r={3.6} c={ink.param} o={1} />)}
          {labels.map((l, i) => <T key={i} x={l.x} y={l.y} a={l.anchor} c={l.c}>{l.text}</T>)}
          <L plain c={ink.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
          {[8, 16, 24, 32].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[b.X(v), b.bottom], [b.X(v), b.bottom + 3]]} /><T x={b.X(v)} y={b.bottom + 14} c={ink.muted}>{num(v)}</T></g>)}
          <T x={b.right} y={b.bottom + 30} a="end" c={ink.muted}>bits per image →</T>
          <T x={b.left} y={12} a="start" c={ink.muted}>test pixel error</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: which rows are used */

const USAGE_RUNS = [['far start', 'codebook term'], ['far start + restarts', 'with restarts'], ['far start + EMA', 'moving averages']];

export function UsageFigure() {
  const { data, error } = useModels();
  if (!data) return <Waiting error={error} what="saved runs" />;
  const panels = USAGE_RUNS.map(([key, name]) => { const r = data.runs[key]; return { name, used: r.rows_used, K: r.K, usage: [...r.usage].sort((a, b) => b - a), ppl: r.perplexity }; });
  const top = Math.max(...panels.flatMap(p => p.usage));
  return <Figure id="vq-usage">
    <Canvas label={`How many of the 5,028 training quarters each of the 64 rows wins, sorted from most to least, for three runs that start their rows from N(0, 2²): ${panels.map(p => `${p.name}: ${p.used} of ${p.K} rows used, perplexity ${num(p.ppl, 1)}`).join('; ')}.`} height={panels.length * 74 + 6}>
      {E => panels.map((p, i) => { const y0 = i * 74, b = box(0, p.K, 0, top, 4, E - 4, y0 + 22, y0 + 64), w = (b.right - b.left) / p.K;
        return <g key={p.name}>
          <T x={b.left} y={y0 + 12} a="start" c={ink.neutral}>{`${p.name}: ${p.used} of ${p.K} used`}</T>
          {p.usage.map((u, k) => (u > 0 ? <R key={k} x={b.left + k * w + 0.4} y={b.Y(u)} w={w - 0.8} h={b.bottom - b.Y(u)} c="none" fill={ink.param} r={0} sw={0} /> : <C key={k} x={b.left + (k + 0.5) * w} y={b.bottom - 2} r={Math.min(1.6, w / 3)} c={ink.bad} fill="none" sw={1} />))}
          <L plain c={ink.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
        </g>; })}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: what each prior costs */

const PRIORS = ['uniform', 'per quarter', 'chain', 'network'];

export function PriorCostFigure() {
  const { data, error } = usePriors();
  if (!data) return <Waiting error={error} what="saved priors" />;
  const bits = PRIORS.map(name => ({ name, test: data.results[name].test_cost / Math.LN2, train: data.results[name].train_cost / Math.LN2 }));
  return <Figure id="vq-prior-cost">
    <Canvas label={`Average cost of a test image's four-index code under each prior, in bits: ${bits.map(p => `${p.name} ${num(p.test, 2)} (training codes ${num(p.train, 2)})`).join('; ')}. The uniform prior costs exactly 16 bits.`} height={bits.length * 34 + 36}>
      {E => { const b = box(0, 16, 0, 1, 92, E - 34, 0, 1);
        return <g>
          {bits.map((p, i) => { const y = 14 + i * 34;
            return <g key={p.name}>
              <T x={88} y={y + 4} a="end" c={ink.neutral}>{p.name}</T>
              <R x={b.X(0)} y={y - 8} w={b.X(p.test) - b.X(0)} h={16} c="none" fill={ink.computed} o={0.85} r={0} sw={0} />
              <L plain c={ink.text} sw={2} p={[[b.X(p.train), y - 11], [b.X(p.train), y + 11]]} />
              <T x={b.X(p.test) + 4} y={y + 4} a="start" c={ink.text}>{num(p.test, 2)}</T>
            </g>; })}
          <L plain c={ink.axis} sw={1} p={[[b.X(0), bits.length * 34 + 2], [b.X(16), bits.length * 34 + 2]]} />
          {[0, 4, 8, 12, 16].map(v => <T key={v} x={b.X(v)} y={bits.length * 34 + 16} c={ink.muted}>{num(v)}</T>)}
          <T x={b.X(16)} y={bits.length * 34 + 30} a="end" c={ink.muted}>bits per image →</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: a fixed grid instead of a codebook */

export function GridFigure() {
  const { data, error } = useModels();
  if (!data) return <Waiting error={error} what="saved runs" />;
  const g = data.grid, half = (g.levels - 1) / 2, reach = half + 0.5, run = data.runs['grid 5 x 5'];
  const levels = Array.from({ length: g.levels }, (_, i) => i - half);
  return <Figure id="vq-grid">
    <Canvas label={`Finite scalar quantisation with five levels per number. Each encoder output is squashed into the square from −2 to 2 (dots, a quarter of the training quarters) and rounded to the nearest of 25 grid points (amber squares). ${run.rows_used} of the 25 points are used.`} height={E => Math.min(E, 260) + 6}>
      {E => { const S = Math.min(E, 260) - 30, x0 = (E - S) / 2 + 12, b = box(-reach, reach, -reach, reach, x0, x0 + S, 8, 8 + S);
        return <g>
          <R x={b.left} y={b.top} w={S} h={S} c={ink.axis} r={0} sw={1} />
          {levels.slice(1).map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[b.X(v - 0.5), b.top], [b.X(v - 0.5), b.bottom]]} /><L plain c="#2b2824" sw={1} p={[[b.left, b.Y(v - 0.5)], [b.right, b.Y(v - 0.5)]]} /></g>)}
          {levels.map(v => <g key={v}><T x={b.X(v)} y={b.bottom + 13} c={ink.muted}>{num(v)}</T><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {g.points.map((four, i) => four.map((p, j) => <Dot key={`${i}:${j}`} x={b.X(p[0])} y={b.Y(p[1])} r={1.3} c={quarterHue[j]} o={0.55} />))}
          {levels.flatMap(a => levels.map(c => <Mark key={`${a}:${c}`} x={b.X(a)} y={b.Y(c)} shape="square" size={3.4} c={ink.param} />))}
        </g>; }}
    </Canvas>
  </Figure>;
}

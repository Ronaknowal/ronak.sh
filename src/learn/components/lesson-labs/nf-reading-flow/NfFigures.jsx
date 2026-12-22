import { useMemo } from 'react';
import { Arrow, C, Canvas, Clip, Dot, Figure, Key, L, Op, Pixels, R, T, Table, Waiting, ink, num, useSaved } from './NfShared.jsx';
import { crescentDensity, flowDensity } from '../../../data/nf-models.js';

/* Static drawings of the normalizing flows lesson.
 * Colours: data x and what is observed cyan; noise z violet; the learned scale and shift amber;
 * reference distributions neutral. */

const fmt = (v, d = 3) => num(v, d);
export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom };
}
export const sample = (f, a, b, n = 240) => Array.from({ length: n }, (_, i) => { const v = a + (b - a) * i / (n - 1); return [v, f(v)]; });
export function Axis({ b, ticks, y = b.bottom, label, c = ink.muted }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
    {ticks.map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), y], [b.X(t), y + 3]]} /><T x={b.X(t)} y={y + 13} c={c}>{num(t)}</T></g>)}
    {label && <T x={b.right} y={y + 27} a="end" c={c}>{label}</T>}
  </g>;
}

/* ------------------------------------------------------------ section 2: area */

export function AreaFigure() {
  return <Figure id="nf-area">
    <Canvas label="The unit square in the noise plane z, area 1, is carried by the matrix with columns (1.5, 0.5) and (0.5, 1) to a parallelogram in the data plane x with corners (0, 0), (1.5, 0.5), (2, 1.5) and (0.5, 1), whose area is 1.25." max={330} height={E => (E >= 300 ? 142 : 236)}>
      {E => { const side = E >= 300, u = 48;
        const at = (ox, oy) => (a, b) => [ox + a * u, oy - b * u];
        const Z = at(side ? 26 : 40, side ? 112 : 78), X = at(side ? 180 : 100, side ? 112 : 206);
        const axes = (P, w, h, name) => <g><L c={ink.axis} sw={1.2} p={[P(-0.15, 0), P(w, 0)]} /><L c={ink.axis} sw={1.2} p={[P(0, -0.15), P(0, h)]} /><T x={P(0, 0)[0]} y={P(0, 0)[1] + 24} a="start" c={ink.neutral}>{name}</T></g>;
        return <g>
          {axes(Z, 1.4, 1.35, 'noise z')}{axes(X, 2.4, 1.9, 'data x')}
          <L plain close c={ink.computed} fill={ink.computed} o={0.25} sw={2} p={[Z(0, 0), Z(1, 0), Z(1, 1), Z(0, 1)]} />
          <L plain close c={ink.input} fill={ink.input} o={0.25} sw={2} p={[X(0, 0), X(1.5, 0.5), X(2, 1.5), X(0.5, 1)]} />
          <T x={Z(0.5, 0)[0]} y={Z(0, 0.5)[1] + 3} c={ink.text}>area 1</T><T x={X(1, 0)[0]} y={X(0, 0.75)[1] + 3} c={ink.text}>area 1.25</T>
          {side ? <g><L c={ink.neutral} sw={1.8} p={[[108, 62], [156, 62]]} /><T x={132} y={54} c={ink.neutral}>A</T></g>
            : <g><L c={ink.neutral} sw={1.8} p={[[112, 56], [142, 92]]} /><T x={140} y={70} c={ink.neutral}>A</T></g>}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: one coupling layer, both ways */

export function CouplingFigure() {
  const panel = (ox, w, oy, back) => {
    const l = ox + 24, r = ox + w - 24, top = oy + 42, low = oy + 112, net = ox + w * 0.42, op1 = ox + w * 0.42, op2 = ox + w * 0.66;
    const from = back ? ink.computed : ink.input, to = back ? ink.input : ink.computed, a = back ? 'z' : 'x', b = back ? 'x' : 'z';
    return <g key={back}>
      <T x={ox + w / 2} y={oy + 14} c={ink.text}>{back ? 'sampling: z → x' : 'density: x → z'}</T>
      <L c={ink.neutral} p={[[l + 12, top], [r - 12, top]]} />
      <L plain c={ink.param} p={[[net, top], [net, top + 13]]} /><L c={ink.param} p={[[net, top + 32], [net, low - 9]]} /><L c={ink.param} p={[[op2, top + 32], [op2, low - 9]]} />
      <R x={net - 20} y={top + 13} w={op2 - net + 40} h={19} c={ink.param} fill={ink.fill} />
      <T x={net} y={top + 26} c={ink.param}>{back ? 't' : 's'}</T><T x={op2} y={top + 26} c={ink.param}>{back ? 's' : 't'}</T>
      <L c={ink.neutral} p={[[l + 12, low], [op1 - 9, low]]} /><L c={ink.neutral} p={[[op1 + 9, low], [op2 - 9, low]]} /><L c={ink.neutral} p={[[op2 + 9, low], [r - 12, low]]} />
      <Op x={op1} y={low}>{back ? '−' : '×'}</Op><Op x={op2} y={low}>{back ? '÷' : '+'}</Op>
      {[[l, top, from, `${a}₁`], [l, low, from, `${a}₂`], [r, top, to, `${b}₁`], [r, low, to, `${b}₂`]].map(([x, y, c, name]) => <g key={name}><C x={x} y={y} r={11} c={c} /><T x={x} y={y + 3.6} c={ink.text}>{name}</T></g>)}
      <T x={op1} y={low + 22} c={ink.muted}>{back ? 't' : 'eˢ'}</T><T x={op2} y={low + 22} c={ink.muted}>{back ? 'eˢ' : 't'}</T>
    </g>;
  };
  return <Figure id="nf-coupling">
    <Canvas label="One coupling layer in both directions. Towards noise, x1 passes through unchanged and also feeds two learned functions s and t; x2 is multiplied by e to the s, then t is added, giving z2. Towards data, z1 equals x1, so the same s and t are computed from it; t is subtracted from z2 and the result is divided by e to the s, giving x2 back." max={420} height={E => (E >= 380 ? 142 : 288)}>
      {E => (E >= 380 ? <g>{panel(0, E / 2, 0, false)}{panel(E / 2, E / 2, 0, true)}</g> : <g>{panel(0, E, 0, false)}{panel(0, E, 146, true)}</g>)}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: which entries of the Jacobian can be non-zero */

const PATTERNS = [
  ['any map', () => 'full', 'cost about D³'],
  ['coupling layer', (i, j) => (i === j ? (i < 3 ? 'one' : 'diag') : i >= 3 && j < 3 ? 'full' : 'zero'), 'read the diagonal'],
  ['autoregressive', (i, j) => (i === j ? 'diag' : j < i ? 'full' : 'zero'), 'read the diagonal'],
];
export function JacobianFigure() {
  return <Figure id="nf-jacobian">
    <Canvas label="Three 6 by 6 Jacobian patterns, rows for outputs and columns for inputs. Any map: every entry can be non-zero. Coupling layer: ones on the first three diagonal places, scales on the last three, a full block below them and zeros elsewhere. Autoregressive layer: scales on the whole diagonal, everything below it filled, zeros above." max={400} height={E => (E >= 330 ? 142 : 268)}>
      {E => { const wide = E >= 330, cell = 14, side = 6 * cell;
        const places = wide ? [0, 1, 2].map(i => [E * (i + 0.5) / 3 - side / 2, 24]) : [[E * 0.25 - side / 2, 24], [E * 0.75 - side / 2, 24], [E * 0.5 - side / 2, 156]];
        return <g>{PATTERNS.map(([name, kind, note], q) => { const [x, y] = places[q]; return <g key={name}>
          <T x={x + side / 2} y={y - 9} c={ink.text}>{name}</T>
          {Array.from({ length: 36 }, (_, n) => { const i = Math.floor(n / 6), j = n % 6, k = kind(i, j);
            return <R key={n} x={x + j * cell} y={y + i * cell} w={cell} h={cell} r={0} sw={0.8} c="#3a3631" fill={{ full: ink.line, one: ink.neutral, diag: ink.param, zero: ink.ground }[k]} />; })}
          <T x={x + side / 2} y={y + side + 15} c={ink.muted}>{note}</T>
        </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'can be anything', shape: 'square', c: ink.line }, { name: 'exactly 1', shape: 'square', c: ink.neutral }, { name: 'the scale eˢ', shape: 'square', c: ink.param }, { name: 'always 0', shape: 'square', c: ink.line, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: learned density against the truth */

const HALF = 2.2, CELLS = 40;
const ramp = v => { const q = Math.min(1, Math.max(0, v)) ** 0.6, mix = (a, b) => Math.round(a + (b - a) * q); return `rgb(${mix(10, 125)},${mix(10, 213)},${mix(10, 233)})`; };
export function DensityFigure() {
  const { data, error } = useSaved('plane_flow.json');
  const maps = useMemo(() => {
    if (!data) return null;
    const at = i => (i + 0.5) * 2 * HALF / CELLS - HALF, spots = Array.from({ length: CELLS * CELLS }, (_, n) => [at(n % CELLS), -at(Math.floor(n / CELLS))]);
    return { truth: spots.map(p => crescentDensity(p, data.sd)), flow: spots.map(p => flowDensity(data.layers, p)) };
  }, [data]);
  if (!maps) return <Waiting error={error} what="trained flow" />;
  const top = Math.max(...maps.truth);
  return <Figure id="nf-density">
    <Canvas label={`Two density maps over the square from −2.2 to 2.2. The true density forms two interlocking crescents with a peak of ${fmt(top, 2)}. The flow's density has the same two crescents, joined by thin faint filaments.`} max={360} height={E => (E >= 300 ? E / 2 + 16 : 2 * 190 + 44)}>
      {E => { const wide = E >= 300, size = wide ? E / 2 - 6 : 190, c = size / CELLS;
        return <g>{[['true density', maps.truth], ['8-layer flow', maps.flow]].map(([name, values], q) => { const x = wide ? q * (size + 12) : (E - size) / 2, y = wide ? 18 : 18 + q * (size + 24); return <g key={name}>
          <T x={x + size / 2} y={y - 6} c={ink.text}>{name}</T>
          {values.map((v, n) => v > top * 0.002 && <R key={n} x={x + (n % CELLS) * c} y={y + Math.floor(n / CELLS) * c} w={c + 0.15} h={c + 0.15} r={0} sw={0} c="none" fill={ramp(v / top)} />)}
          <R x={x} y={y} w={size} h={size} r={0} c={ink.axis} />
        </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: two pieces */

export function PiecesFigure() {
  const { data, error } = useSaved('two_pieces.json');
  if (!data) return <Waiting error={error} what="samples of the two flows" />;
  const floor = -4.6, rows = [['data', data.data, ink.input], ['8 layers, one-piece base', data.one, ink.computed], ['4 layers, two-piece base', data.two, ink.computed]];
  return <Figure id="nf-pieces">
    <Canvas label="Density of the first coordinate, from −3 to 3, on a scale where each labelled step up is a hundred times more, for three sources. The data have two peaks at −1.5 and 1.5 and fall below one ten-thousandth at 0. The flow with a one-piece base has the same peaks but levels off between them at a few thousandths. The flow with a two-piece base falls away between the peaks as the data do." max={420} height={3 * 104 + 16}>
      {E => <g>{rows.map(([name, values, c], q) => { const y = 16 + q * 104, b = box(-3, 3, floor, 0.2, 40, E - 6, y, y + 68);
        const steps = values.flatMap((v, i) => { const h = b.Y(Math.max(floor, v > 0 ? Math.log10(v) : floor)); return [[b.X(data.edges[i]), h], [b.X(data.edges[i + 1]), h]]; });
        return <g key={name}>
          <T x={40} y={y - 5} a="start" c={ink.text}>{name}</T>
          <R x={b.X(-0.5)} y={y} w={b.X(0.5) - b.X(-0.5)} h={68} r={0} c="none" sw={0} fill={ink.neutral} o={0.14} />
          {[[0, '1'], [-2, '0.01'], [-4, '10⁻⁴']].map(([e, t]) => <g key={t}><L plain c="#2b2824" sw={1} p={[[b.left, b.Y(e)], [b.right, b.Y(e)]]} /><T x={36} y={b.Y(e) + 3.6} a="end" c={ink.muted}>{t}</T></g>)}
          <L plain close c="none" sw={0} fill={c} o={0.3} p={[[b.left, b.bottom], ...steps, [b.right, b.bottom]]} /><L plain c={c} sw={1.8} p={steps} />
          <Axis b={b} ticks={[-3, -2, -1, 0, 1, 2, 3]} />
        </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'the strip “between”: within 0.5 of zero', shape: 'square', c: '#4a4640' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: whole numbers become a density */

export function DequantiseFigure() {
  const P = [0.1, 0.4, 0.3, 0.2];
  return <Figure id="nf-dequantise">
    <Canvas label="A made-up pixel with four possible values 0, 1, 2, 3 and probabilities 0.1, 0.4, 0.3, 0.2. Above, four spikes at whole numbers. Below, after adding uniform noise and dividing by 4, a density on 0 to 1 with four flat steps of width 0.25 and heights 0.4, 1.6, 1.2 and 0.8; each step's area is the probability of its value." max={330} height={226}>
      {E => { const a = box(-0.5, 3.5, 0, 0.5, 20, E - 20, 22, 84), b = box(0, 1, 0, 2, 20 + (E - 40) / 16, E - 20 - (E - 40) / 16, 126, 198);
        return <g>
          <T x={20} y={12} a="start" c={ink.text}>probability of each value</T>
          {P.map((p, i) => <g key={i}><L plain c={ink.input} sw={4} p={[[a.X(i), a.bottom], [a.X(i), a.Y(p)]]} /><T x={a.X(i)} y={a.Y(p) - 4} c={ink.input}>{p}</T></g>)}
          <Axis b={a} ticks={[0, 1, 2, 3]} />
          <T x={20} y={116} a="start" c={ink.text}>density after adding noise</T>
          {P.map((p, i) => <g key={i}><R x={b.X(i / 4)} y={b.Y(4 * p)} w={b.X(0.25) - b.X(0)} h={b.bottom - b.Y(4 * p)} r={0} c={ink.computed} fill={ink.computed} o={0.25} /><T x={b.X(i / 4 + 0.125)} y={b.Y(4 * p) - 4} c={ink.computed}>{fmt(4 * p, 1)}</T></g>)}
          <Axis b={b} ticks={[0, 0.25, 0.5, 0.75, 1]} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: samples */

export function SamplesFigure() {
  const { data, error } = useSaved('digit_pictures.json');
  if (!data) return <Waiting error={error} what="sampled digits" />;
  const rows = [['held-out digits', data.real, ink.input], ...Object.entries(data.samples).map(([k, v]) => [k, v, ink.computed])];
  return <Figure id="nf-samples">
    <Canvas label={`Rows of 8 by 8 images, one row for each source: ${rows.map(r => r[0]).join('; ')}. They are the first draws of each model, not a selection.`} max={360} height={E => rows.length * ((E - 7 * 4) / 8 + 22)}>
      {E => { const side = (E - 7 * 4) / 8; return <g>{rows.map(([name, images, c], q) => { const y = 16 + q * (side + 22); return <g key={name}>
        <T x={0} y={y - 5} a="start" c={ink.text}>{name}</T>
        {images.slice(0, 8).map((v, i) => <Pixels key={i} x={i * (side + 4)} y={y} cell={side / 8} values={v.map(p => p / 16)} c={c} />)}
      </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: scores of images that are not digits */

export function StrangeFigure() {
  const { data, error } = useSaved('digit_pictures.json');
  if (!data) return <Waiting error={error} what="scores" />;
  const names = Object.keys(data.scores), all = names.flatMap(n => data.scores[n]), hi = Math.ceil(Math.max(...all) + 0.2);
  const lo = Math.floor(Math.min(...all));
  const sorted = [...data.scores['held-out digits']].sort((a, b) => a - b), median = sorted[Math.floor(sorted.length / 2)];
  const row = 44;
  return <Figure id="nf-strange">
    <Canvas label={`Cost in bits per pixel under the flow for ${names.length} kinds of image, one dot per image; lower means more probable. The median held-out digit costs ${fmt(median, 2)}. ${names.map(n => `${n}: mean ${fmt(data.scores[n].reduce((a, b) => a + b, 0) / data.scores[n].length, 2)}`).join('; ')}.`} max={420} height={names.length * row + 34}>
      {E => { const b = box(lo, hi, 0, 1, 38, E - 8, 4, names.length * row + 4), step = hi - lo > 12 ? 4 : hi - lo > 6 ? 2 : 1;
        return <g>
          {names.map((name, q) => { const y = 4 + q * row; return <g key={name}>
            <Pixels x={2} y={y + 6} cell={3.6} values={data.pictures[name].map(p => p / 16)} />
            <T x={40} y={y + 13} a="start" c={ink.text}>{name}</T>
            <L plain c={ink.input} sw={1.2} dash="3 3" p={[[b.X(median), y + 18], [b.X(median), y + 36]]} />
            {data.scores[name].map((v, i) => <Dot key={i} x={b.X(v)} y={y + 26 + (i * 7919 % 9) - 4} r={data.scores[name].length === 1 ? 3 : 1.5} c={q ? ink.param : ink.input} o={data.scores[name].length === 1 ? 1 : 0.55} />)}
          </g>; })}
          <Axis b={b} ticks={Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step)} label="bits per pixel →" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'held-out digits', shape: 'circle', c: ink.input }, { name: 'other images', shape: 'circle', c: ink.param }, { name: `median held-out digit, ${fmt(median, 2)}`, line: true, c: ink.input, dash: '4 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10: squeeze and split */

export function SqueezeFigure() {
  const hues = [ink.input, ink.param, ink.computed, ink.backward];
  return <Figure id="nf-squeeze">
    <Canvas label="A 4 by 4 image numbered 0 to 15 becomes four 2 by 2 channels: 0 2 8 10; 1 3 9 11; 4 6 12 14; 5 7 13 15. The four pixels of every 2 by 2 block end up at the same place in the four channels." max={330} height={E => (E >= 300 ? 104 : 196)}>
      {E => { const wide = E >= 300, u = 22, x0 = wide ? 6 : (E - 4 * u) / 2, gx = wide ? 160 : (E - 4 * u - 34) / 2, gy = wide ? 6 : 102;
        const cell = (x, y, v, c) => <g key={`${x}:${y}`}><R x={x} y={y} w={u} h={u} r={0} c={c} fill={c} o={0.18} /><T x={x + u / 2} y={y + u / 2 + 3.6} c={ink.text}>{v}</T></g>;
        return <g>
          {Array.from({ length: 16 }, (_, v) => { const i = Math.floor(v / 4), j = v % 4; return cell(x0 + j * u, 6 + i * u, v, hues[(i % 2) * 2 + (j % 2)]); })}
          {wide ? <Arrow c={ink.neutral} p={[[104, 50], [150, 50]]} /> : null}
          {hues.map((c, q) => <g key={c}>{[0, 1, 2, 3].map(n => { const i = Math.floor(n / 2), j = n % 2; return cell(gx + (wide ? (q % 2) : (q % 2)) * (2 * u + (wide ? 8 : 34)) + j * u, gy + Math.floor(q / 2) * (2 * u + 4) + i * u - (wide ? 2 : 0), 8 * i + 2 * j + (q > 1 ? 4 : 0) + (q % 2), c); })}</g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

export function MultiScaleFigure() {
  const levels = [['16 × 16 × 12', 1536, 1536], ['8 × 8 × 24', 768, 768], ['4 × 4 × 48', 768, 0]];
  return <Figure id="nf-multiscale">
    <Canvas label="A 32 by 32 image with 3 channels, 3,072 numbers. Level 1 squeezes it to 16 by 16 by 12 and applies flow steps; 1,536 numbers leave as noise and 1,536 go on. Level 2 works at 8 by 8 by 24; 768 leave and 768 go on. Level 3 works at 4 by 4 by 48 and its 768 numbers all leave. In total 3,072 numbers of noise." max={300} height={218}>
      {E => { const w = 112, x = 4, out = E - 56; return <g>
        <R x={x} y={4} w={w} h={22} c={ink.input} fill={ink.fill} /><T x={x + w / 2} y={19} c={ink.text}>32 × 32 × 3</T>
        {levels.map(([size, leave], q) => { const y = 54 + q * 56; return <g key={size}>
          <L c={ink.neutral} p={[[x + w / 2, y - 28], [x + w / 2, y]]} />{q > 0 && <T x={x + w / 2 + 7} y={y - 11} a="start" c={ink.muted}>{levels[q - 1][2].toLocaleString('en-US')}</T>}
          <R x={x} y={y} w={w} h={28} c={ink.param} fill={ink.fill} /><T x={x + w / 2} y={y + 18} c={ink.text}>{size}</T>
          <L c={ink.computed} p={[[x + w, y + 14], [out - 4, y + 14]]} />
          <R x={out} y={y + 3} w={52} h={22} c={ink.computed} fill={ink.fill} /><T x={out + 26} y={y + 18} c={ink.text}>{leave.toLocaleString('en-US')}</T>
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'squeeze, then steps of flow', shape: 'square', c: ink.param, hollow: true }, { name: 'numbers that leave as noise', shape: 'square', c: ink.computed, hollow: true }]} />
  </Figure>;
}

export { Table };

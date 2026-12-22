import { useMemo } from 'react';
import { C, Canvas, Dot, Figure, Key, L, Pixels, R, T, Table, Waiting, digitHue, ink, num } from './HvaeShared.jsx';
import { digitModes, useAudit, useCvae, useHvae } from './HvaeModel.jsx';
import { bottomDecode, cvaeDecode, cvaeEncodeMean, cvaePrior, gaussianKl, nearest, normalPdf, pixelsOf, seeded, topDownPrior } from '../../../data/hvae-models.js';

/* Static drawings of the conditional and hierarchical VAE lesson.
 * Colours: observed values (the image x, the label y) cyan; codes violet; distributions whose
 * parameters a network outputs for one image (q) amber; priors neutral (dashed when fixed).
 * In graphs, generative arrows are solid neutral lines and inference arrows dashed amber.
 * Digit classes keep the VAE lesson's hues (digitHue) in every code plane. */

const fmt = (v, d = 3) => num(v, d);

/** Maps a data range to a plot box in drawing units. */
export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom };
}
/** A curve sampled at n points of [a, b]. */
export const sample = (f, a, b, n = 240) => Array.from({ length: n }, (_, i) => { const v = a + (b - a) * i / (n - 1); return [v, f(v)]; });
export function Axis({ b, ticks, y = b.bottom, label, c = ink.muted }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
    {ticks.map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), y], [b.X(t), y + 3]]} /><T x={b.X(t)} y={y + 13} c={c}>{num(t)}</T></g>)}
    {label && <T x={b.right} y={y + 27} a="end" c={c}>{label}</T>}
  </g>;
}
/** Points of a quadratic curve from a to b, bent sideways by `bend` units (positive: to the left of travel). */
const bent = (a, b, bend, n = 24) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const cx = mx + bend * (b[1] - a[1]) / d, cy = my - bend * (b[0] - a[0]) / d;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * cx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * cy + t * t * b[1]]; });
};
/** Moves the ends of a path off two node outlines of radius ra and rb. */
const trim = (pts, ra, rb) => {
  const cut = (list, r) => { const [x0, y0] = list[0]; let i = 1; while (i < list.length - 1 && Math.hypot(list[i][0] - x0, list[i][1] - y0) < r) i += 1; return list.slice(i - 1).map((p, k) => (k === 0 ? (() => { const [x1, y1] = list[i]; const d = Math.hypot(x1 - x0, y1 - y0) || 1; return [x0 + (x1 - x0) / d * r, y0 + (y1 - y0) / d * r]; })() : p)); };
  return cut(cut(pts, ra).reverse(), rb).reverse();
};
const Gen = ({ p }) => <L c={ink.neutral} sw={1.6} p={p} />;
const Inf = ({ p }) => <L c={ink.param} sw={1.6} dash="5 3" p={p} />;
function Code({ x, y, children }) { return <g><C x={x} y={y} r={11} c={ink.computed} /><T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>; }
function Seen({ x, y, children, square }) {
  return <g>{square ? <R x={x - 10} y={y - 10} w={20} h={20} c={ink.input} fill={ink.fill} r={1} sw={1.6} /> : <C x={x} y={y} r={11} c={ink.input} />}<T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>;
}
function Diamond({ x, y, children }) {
  return <g><L plain close c={ink.neutral} fill={ink.fill} sw={1.4} p={[[x, y - 12], [x + 12, y], [x, y + 12], [x - 12, y]]} /><T x={x} y={y + 3.6} c={ink.text}>{children}</T></g>;
}
const graphKey = [{ name: 'generative model p: how data are made', line: true, c: ink.neutral }, { name: 'inference network q: reads the data', line: true, c: ink.param, dash: '5 3' }];

/* ------------------------------------------------------------ section 2: where the label goes */

export function GraphsFigure() {
  return <Figure id="hvae-graphs">
    <Canvas label="Two graphical models. Left, the VAE: a code z generates the image x, and the encoder reads x to propose z. Right, the conditional VAE: the label y is a second observed input. It sets the prior over z, it is read by the decoder together with z, and it is read by the encoder together with x." height={E => (E >= 300 ? 128 : 250)}>
      {E => { const side = E >= 300, w = side ? E / 2 : E, panels = side ? [[0, 0], [w, 0]] : [[0, 0], [0, 124]];
        const vae = ([ox, oy]) => { const cx = ox + w / 2, z = [cx, oy + 40], x = [cx, oy + 104]; return <g key="vae">
          <T x={cx} y={oy + 12} c={ink.text}>VAE</T>
          <Gen p={trim([z, x], 11, 11)} />
          <Inf p={trim(bent(x, z, 22), 11, 11)} />
          <Code x={z[0]} y={z[1]}>z</Code><Seen x={x[0]} y={x[1]}>x</Seen>
        </g>; };
        const cvae = ([ox, oy]) => { const cx = ox + w / 2, y = [cx - 44, oy + 40], z = [cx + 20, oy + 40], x = [cx + 20, oy + 104]; return <g key="cvae">
          <T x={cx} y={oy + 12} c={ink.text}>conditional VAE</T>
          <Gen p={trim([y, z], 11, 11)} /><Gen p={trim([y, x], 13, 11)} /><Gen p={trim([z, x], 11, 11)} />
          <Inf p={trim(bent(x, z, -22), 11, 11)} /><Inf p={trim(bent(y, z, -14), 11, 11)} />
          <Code x={z[0]} y={z[1]}>z</Code><Seen x={x[0]} y={x[1]}>x</Seen><Seen x={y[0]} y={y[1]} square>y</Seen>
        </g>; };
        return <g>{vae(panels[0])}{cvae(panels[1])}</g>; }}
    </Canvas>
    <Key items={[...graphKey, { name: 'observed: image x (circle), label y (square)', shape: 'circle', c: ink.input, hollow: true }, { name: 'code z', shape: 'circle', c: ink.computed, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2: the KL to a learned prior */

export function KlTwoFigure() {
  const q = [1.2, 0.3], fixedPrior = [0, 1], learned = [1, 0.5];
  return <Figure id="hvae-kl-two">
    <Canvas label={`Three normal densities over one code number. The amber q = N(1.2, 0.3²) is what the encoder proposes for one image. Its KL to the fixed prior N(0, 1), dashed, is ${fmt(gaussianKl(...q, ...fixedPrior))} nats; its KL to a learned prior N(1, 0.5²), violet, is ${fmt(gaussianKl(...q, ...learned))} nats.`} height={150}>
      {E => { const b = box(-3, 3, 0, 1.4, 8, E - 8, 10, 120);
        const curve = ([m, s], c, dash) => <L plain c={c} sw={2} dash={dash} p={sample(z => normalPdf(z, m, s), -3, 3, 300).map(([z, d]) => [b.X(z), b.Y(Math.min(1.4, d))])} />;
        return <g><Axis b={b} ticks={[-2, -1, 0, 1, 2, 3]} label="code number z →" />
          {curve(fixedPrior, ink.neutral, '5 4')}{curve(learned, ink.computed)}{curve(q, ink.param)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'q(z | x, y) = N(1.2, 0.3²)', line: true, c: ink.param }, { name: `fixed prior N(0, 1): KL ${fmt(gaussianKl(...q, ...fixedPrior))}`, line: true, c: ink.neutral, dash: '5 4' }, { name: `learned prior N(1, 0.5²): KL ${fmt(gaussianKl(...q, ...learned))}`, line: true, c: ink.computed }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: two directions of inference */

export function InferenceGraphsFigure() {
  return <Figure id="hvae-inference-graphs">
    <Canvas label="Two inference networks for the same two-layer generative model, z1 to z2 to x. Upper panel, bottom-up: the encoder reads x, proposes the bottom code z2, and from z2 the top code z1; the generative model runs the other way with separate networks. Lower panel, top-down: one deterministic pass d reads x; the top code z1 is proposed from d; the bottom code z2 is proposed by merging an estimate from d with the prior p(z2 | z1), the same network the generative model uses." height={286}>
      {E => { const o = (E - 236) / 2, cg = o + 196;
        const gen = y0 => <g><T x={cg} y={y0 + 10} c={ink.neutral}>generative p</T>
          <Gen p={trim([[cg, y0 + 32], [cg, y0 + 76]], 11, 11)} /><Gen p={trim([[cg, y0 + 76], [cg, y0 + 120]], 11, 11)} />
          <Code x={cg} y={y0 + 32}>z₁</Code><Code x={cg} y={y0 + 76}>z₂</Code><Seen x={cg} y={y0 + 120}>x</Seen></g>;
        const up = 0, td = 146, ci = o + 76;
        return <g>
          <T x={ci} y={up + 10} c={ink.param}>bottom-up q</T>
          <Inf p={trim([[ci, up + 120], [ci, up + 76]], 11, 11)} /><Inf p={trim([[ci, up + 76], [ci, up + 32]], 11, 11)} />
          <Seen x={ci} y={up + 120}>x</Seen><Code x={ci} y={up + 76}>z₂</Code><Code x={ci} y={up + 32}>z₁</Code>
          {gen(up)}
          <L plain c={ink.axis} sw={1} p={[[o, 138], [o + 236, 138]]} />
          <T x={ci} y={td + 10} c={ink.param}>top-down q</T>
          <Inf p={trim([[o + 26, td + 120], [o + 26, td + 76]], 11, 12)} />
          <Inf p={trim([[o + 26, td + 76], [ci, td + 32]], 12, 11)} />
          <Inf p={trim([[o + 26, td + 76], [ci, td + 76]], 12, 11)} />
          <Gen p={trim([[ci, td + 32], [ci, td + 76]], 11, 11)} />
          <Seen x={o + 26} y={td + 120}>x</Seen><Diamond x={o + 26} y={td + 76}>d</Diamond><Code x={ci} y={td + 32}>z₁</Code><Code x={ci} y={td + 76}>z₂</Code>
          <T x={ci + 15} y={td + 94} a="start" c={ink.neutral}>merge</T>
          <L plain c={ink.muted} sw={1.2} dash="1.5 3" p={[[ci + 6, td + 54], [cg - 6, td + 54]]} />
          <T x={(ci + cg) / 2} y={td + 49} c={ink.muted}>one network</T>
          {gen(td)}
        </g>; }}
    </Canvas>
    <Key items={[...graphKey, { name: 'd: deterministic features of x', shape: 'diamond', c: ink.neutral, hollow: true }, { name: 'dotted: the same network p(z₂ | z₁) in both', line: true, c: ink.muted, dash: '1.5 3' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ code planes */

/** A square piece of a code plane: frame, optional prior circles at radius 1 and 2, ticks and axis names.
 *  Returns the coordinate maps through `children(X, Y)`. */
export function Plane({ x, y, size, reach, ticks = [-3, 0, 3], circles = true, names = ['code 1 →', 'code 2 ↑'], title, children }) {
  const sc = size / (2 * reach), X = v => x + (v + reach) * sc, Y = v => y + (reach - v) * sc;
  return <g>
    {title && <T x={x + size / 2} y={y - 18} c={ink.text}>{title}</T>}
    <T x={x} y={y - 5} a="start" c={ink.muted}>{names[1]}</T>
    <R x={x} y={y} w={size} h={size} c={ink.axis} r={0} sw={1} />
    {circles && [1, 2].map(r => <L key={r} plain c={ink.neutral} sw={1.1} dash="4 4" p={sample(t => t, 0, 2 * Math.PI, 90).map(([t]) => [X(r * Math.cos(t)), Y(r * Math.sin(t))])} />)}
    {children(X, Y)}
    {ticks.map(v => <g key={v}><T x={X(v)} y={y + size + 13} c={ink.muted}>{num(v)}</T><T x={x - 4} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
    <T x={x + size} y={y + size + 27} a="end" c={ink.muted}>{names[0]}</T>
  </g>;
}
/** Moves a numeral's centre off the dashed circles of radius 1 and 2, along its radius. */
export function offCircle(a, b) {
  const r = Math.hypot(a, b) || 1e-9;
  for (const ring of [1, 2]) if (Math.abs(r - ring) < 0.22) { const t = (r < ring ? ring - 0.24 : ring + 0.24) / r; return [a * t, b * t]; }
  return [a, b];
}
export const digitKey = Array.from({ length: 10 }, (_, d) => ({ name: `digit ${d}`, shape: 'circle', c: digitHue[d] }));

/* ------------------------------------------------------------ section 3: three models, three seeds */

const kindNames = { vae: 'VAE', cvae: 'CVAE, N(0, I) prior', 'cvae-prior': 'CVAE, learned p(z | y)' };
const seedShapes = ['circle', 'square', 'triangle'];
const Mark = ({ x, y, shape, c }) => {
  if (shape === 'circle') return <C x={x} y={y} r={4} c={c} fill={c} sw={1.4} />;
  if (shape === 'square') return <R x={x - 3.6} y={y - 3.6} w={7.2} h={7.2} c={c} fill={c} r={0} sw={1.4} />;
  return <L plain close c={c} fill={c} sw={1.4} p={[[x, y - 4.6], [x + 4.4, y + 3.4], [x - 4.4, y + 3.4]]} />;
};

export function SeedsFigure() {
  const { data, error } = useCvae();
  if (!data) return <Waiting error={error} what="saved models" />;
  const kinds = ['vae', 'cvae', 'cvae-prior'], all = kinds.flatMap(k => data.results[k].map(r => r.test_bound_x));
  const lo = Math.floor(Math.min(...all) / 5) * 5 - 1, hi = Math.ceil(Math.max(...all) / 5) * 5 + 1;
  const ticks = []; for (let v = Math.ceil(lo / 5) * 5; v <= hi; v += 5) ticks.push(v);
  return <Figure id="hvae-seeds">
    <Canvas label={`Bound on log p(x) per test image for each model and seed. ${kinds.map(k => `${kindNames[k]}: ${data.results[k].map(r => `seed ${r.seed} ${fmt(r.test_bound_x, 2)}`).join(', ')}`).join('. ')}.`} height={170}>
      {E => { const b = box(lo, hi, 0, 1, 10, E - 10, 0, 136);
        return <g>
          {kinds.map((k, i) => { const y = 30 + i * 40; return <g key={k}>
            {ticks.map(v => <L key={v} plain c="#2b2824" sw={1} p={[[b.X(v), y - 7], [b.X(v), y + 7]]} />)}
            <T x={b.left} y={y - 12} a="start" c={ink.neutral}>{kindNames[k]}</T>
            <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
            {data.results[k].map((r, s) => <Mark key={s} x={b.X(r.test_bound_x)} y={y} shape={seedShapes[s]} c={k === 'vae' ? ink.neutral : ink.param} />)}
          </g>; })}
          <Axis b={b} ticks={ticks} label="bound on log p(x), nats →" />
        </g>; }}
    </Canvas>
    <Key items={seedShapes.map((shape, s) => ({ name: `seed ${s}`, shape, c: ink.neutral }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4: what the code holds */

const REACH = 3.6;

export function CodePlanesFigure() {
  const { data, error } = useCvae();
  if (!data) return <Waiting error={error} what="saved models" />;
  const labels = data.train_labels;
  const outside = codes => codes.filter(([a, b]) => Math.abs(a) > REACH || Math.abs(b) > REACH).length;
  return <Figure id="hvae-code-planes">
    <Canvas label={`Two code planes of the training digits, from −3.6 to 3.6 on both axes, each dot a training image's code mean in its digit's hue. In the VAE most digits form one cloud each, and the ones split into separate groups; each numeral is written on its digit's densest group. In the conditional VAE, given the label, the ten digits share one cloud and overlap almost completely. Codes outside the square are not drawn: ${outside(data.models.vae.train_mu)} for the VAE and ${outside(data.models.cvae.train_mu)} for the conditional VAE, of 1,257.`} max={560} height={E => (E >= 430 ? (E / 2 - 34) + 70 : 2 * (Math.min(E, 320) - 34) + 140)}>
      {E => { const side = E >= 430, size = side ? E / 2 - 34 : Math.min(E, 320) - 34;
        const spots = side ? [[22, 36], [E / 2 + 22, 36]] : [[(E - size) / 2 + 8, 36], [(E - size) / 2 + 8, size + 106]];
        return <g>{[['vae', 'VAE: q(z | x)'], ['cvae', 'conditional VAE: q(z | x, y)']].map(([kind, title], i) => { const m = data.models[kind];
          return <Plane key={kind} x={spots[i][0]} y={spots[i][1]} size={size} reach={REACH} title={title}>{(X, Y) => <g>
            {m.train_mu.map(([a, b], k) => Math.abs(a) <= REACH && Math.abs(b) <= REACH && <Dot key={k} x={X(a)} y={Y(b)} r={1.4} c={digitHue[labels[k]]} o={0.8} />)}
            {kind === 'vae' && digitModes(m.train_mu, labels).map(([a0, b0], d) => { const [a, b] = offCircle(a0, b0); return <T key={d} x={X(a)} y={Y(b) + 3.6} c={digitHue[d]} b halo={5}>{String(d)}</T>; })}
          </g>}</Plane>; })}</g>; }}
    </Canvas>
    <Key items={[...digitKey, { name: `not drawn, outside the square: ${outside(data.models.vae.train_mu)} VAE and ${outside(data.models.cvae.train_mu)} conditional-VAE codes of 1,257`, shape: 'circle', c: ink.muted, hollow: true }]} />
  </Figure>;
}

/** Four test images, encoded with their own label, then decoded with every label. */
export const STYLE_ROWS = [0, 1, 2, 3];

export function StyleGridFigure() {
  const { data, error } = useCvae();
  const audit = useAudit();
  const rows = useMemo(() => {
    if (!data || !audit.data) return null;
    const m = data.models.cvae, labels = data.test_labels;
    const picks = []; for (let i = 0; i < labels.length && picks.length < 4; i += 1) if (!picks.some(j => labels[j] === labels[i]) && [2, 4, 5, 7].includes(labels[i])) picks.push(i);
    return picks.map(i => { const z = cvaeEncodeMean(m, 'cvae', audit.data.test[i], labels[i]);
      return { x: audit.data.test[i], label: labels[i], z, out: Array.from({ length: 10 }, (_, d) => cvaeDecode(m, 'cvae', z, d)) }; });
  }, [data, audit.data]);
  if (!rows) return <Waiting error={error || audit.error} what="saved models" />;
  return <Figure id="hvae-style-grid">
    <Canvas label={`Four test images, a ${rows.map(r => r.label).join(', a ')}. Each is encoded with its own label into a code, and that one code is decoded ten times, once with each label 0 to 9. Within a row the slant and thickness stay; the digit changes.`} max={560} height={E => { const cols = E >= 470 ? 10 : 5, lines = 10 / cols, cell = Math.min(4.5, (E - 50 - (cols + 1) * 4) / (cols * 8)); return 4 * (lines * (8 * cell + 16) + 10) + 4; }}>
      {E => { const cols = E >= 470 ? 10 : 5, lines = 10 / cols, cell = Math.min(4.5, (E - 50 - (cols + 1) * 4) / (cols * 8)), side = 8 * cell, block = lines * (side + 16) + 10;
        return <g>{rows.map((r, i) => { const y0 = i * block + 2; return <g key={i}>
          <Pixels x={2} y={y0 + 14} values={r.x} cell={cell} c={ink.input} />
          <T x={2 + side / 2} y={y0 + 10} c={ink.input}>{`a ${r.label}`}</T>
          {r.out.map((img, d) => { const line = Math.floor(d / cols), col = d % cols, x = 50 + col * (side + 4), y = y0 + line * (side + 16) + 14;
            return <g key={d}><T x={x + side / 2} y={y - 4} c={d === r.label ? ink.text : ink.muted}>{String(d)}</T><Pixels x={x} y={y} values={img} cell={cell} c={d === r.label ? ink.computed : ink.line} /></g>; })}
        </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'test image (left), and its code decoded with each label', shape: 'square', c: ink.input, hollow: true }, { name: 'decoded with its own label', shape: 'square', c: ink.computed, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: asking for each digit */

export function ConditionalSamplesFigure() {
  const { data, error } = useCvae();
  const audit = useAudit();
  const grid = useMemo(() => {
    if (!data || !audit.data) return null;
    const m = data.models['cvae-prior'], threshold = audit.data.audit['cvae-prior'].threshold, rng = seeded(5);
    return Array.from({ length: 10 }, (_, y) => Array.from({ length: 8 }, () => {
      const p = cvaePrior(m, 'cvae-prior', y), z = [p.mean[0] + p.sd[0] * rng.normal(), p.mean[1] + p.sd[1] * rng.normal()];
      const image = cvaeDecode(m, 'cvae-prior', z, y);
      return { image, off: nearest(image, audit.data.train).distance > threshold };
    }));
  }, [data, audit.data]);
  if (!grid) return <Waiting error={error || audit.error} what="saved models" />;
  const offCount = grid.flat().filter(t => t.off).length;
  return <Figure id="hvae-conditional-samples">
    <Canvas label={`Samples asked for by label from the conditional VAE with a learned prior: for each digit 0 to 9, eight codes drawn from p(z | y) and decoded with that label. ${offCount} of the 80 decoded images are off the data by the yardstick (rose frame).`} max={520} height={E => { const per = E >= 330 ? 8 : 4, cell = Math.min(4.5, (E - 24 - per * 4) / (per * 8)); return 10 * (8 / per) * (8 * cell + 5) + 4; }}>
      {E => { const per = E >= 330 ? 8 : 4, cell = Math.min(4.5, (E - 24 - per * 4) / (per * 8)), side = 8 * cell, lines = 8 / per;
        return <g>{grid.map((row, y) => <g key={y}>
          <T x={8} y={y * lines * (side + 5) + side / 2 + 5} c={digitHue[y]} b halo={4}>{String(y)}</T>
          {row.map((t, k) => { const line = Math.floor(k / per), col = k % per, x = 22 + col * (side + 4), top = (y * lines + line) * (side + 5) + 2;
            return <g key={k}><Pixels x={x} y={top} values={t.image} cell={cell} c={t.off ? ink.bad : ink.line} />{t.off && <R x={x - 1.2} y={top - 1.2} w={side + 2.4} h={side + 2.4} c={ink.bad} sw={2} r={0} />}</g>; })}
        </g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'decoded image off the data', shape: 'square', c: ink.bad, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6: a learned prior from a second code */

export const TOP_POINT = [0.9, -0.6];

export function HierarchyFigure() {
  const { data, error } = useHvae();
  const parts = useMemo(() => {
    if (!data) return null;
    const m = data.models['top-down'], rng = seeded(9);
    const cloud = Array.from({ length: 700 }, () => { const z1 = [rng.normal(), rng.normal()], p = topDownPrior(m, z1); return [p.mean[0] + p.sd[0] * rng.normal(), p.mean[1] + p.sd[1] * rng.normal()]; });
    const p = topDownPrior(m, TOP_POINT);
    const draws = Array.from({ length: 3 }, () => [p.mean[0] + p.sd[0] * rng.normal(), p.mean[1] + p.sd[1] * rng.normal()]);
    const ext = [...cloud, ...draws, ...[-2, 2].flatMap(k => [[p.mean[0] + k * p.sd[0], p.mean[1] + k * p.sd[1]]])];
    const reach = Math.max(3, Math.ceil(Math.max(...ext.map(([a, b]) => Math.max(Math.abs(a), Math.abs(b)))) * 1.03));
    return { m, cloud, p, draws, reach, images: [bottomDecode(m, p.mean), ...draws.map(z => bottomDecode(m, z))] };
  }, [data]);
  if (!parts) return <Waiting error={error} what="saved models" />;
  const { cloud, p, draws, reach, images } = parts;
  return <Figure id="hvae-hierarchy">
    <Canvas label={`The two-layer model at work. Top code plane: the prior N(0, I) over z1, and one top code z1 = (${TOP_POINT.map(v => fmt(v, 2)).join(', ')}). Bottom code plane: grey dots are 700 bottom codes drawn top to bottom, a sample of the marginal prior p(z2); the amber ellipses mark one and two standard deviations of p(z2 | z1) for the chosen top code, mean (${fmt(p.mean[0], 2)}, ${fmt(p.mean[1], 2)}), spreads (${fmt(p.sd[0], 2)}, ${fmt(p.sd[1], 2)}). Below, the decoder's image for that mean and for three bottom codes drawn from p(z2 | z1).`} max={560} height={E => (E >= 430 ? E / 2 - 34 + 134 : 2 * (Math.min(E, 320) - 34) + 206)}>
      {E => { const side = E >= 430, size = side ? E / 2 - 34 : Math.min(E, 320) - 34;
        const top = side ? [22, 36] : [(E - size) / 2 + 8, 36], bottom = side ? [E / 2 + 22, 36] : [(E - size) / 2 + 8, size + 106];
        const row = bottom[1] + size + 56, cell = 4.5;
        return <g>
          <Plane x={top[0]} y={top[1]} size={size} reach={3} ticks={[-2, 0, 2]} names={['z₁, number 1 →', 'z₁, number 2 ↑']} title="top code z₁ ~ N(0, I)">{(X, Y) => <g>
            <Dot x={X(TOP_POINT[0])} y={Y(TOP_POINT[1])} r={4.4} c={ink.probe} o={1} /><Dot x={X(TOP_POINT[0])} y={Y(TOP_POINT[1])} r={2.4} c={ink.ground} o={1} />
          </g>}</Plane>
          <Plane x={bottom[0]} y={bottom[1]} size={size} reach={reach} ticks={[-Math.floor(reach * 0.8), 0, Math.floor(reach * 0.8)]} circles={false} names={['z₂, number 1 →', 'z₂, number 2 ↑']} title="bottom code z₂ ~ p(z₂ | z₁)">{(X, Y) => <g>
            {cloud.map(([a, b], k) => Math.abs(a) <= reach && Math.abs(b) <= reach && <Dot key={k} x={X(a)} y={Y(b)} r={1.3} c={ink.muted} o={0.55} />)}
            {[1, 2].map(k => <L key={k} plain c={ink.param} sw={1.8} p={sample(t => t, 0, 2 * Math.PI, 90).map(([t]) => [X(clampR(p.mean[0] + k * p.sd[0] * Math.cos(t), reach)), Y(clampR(p.mean[1] + k * p.sd[1] * Math.sin(t), reach))])} />)}
            {draws.map((z, k) => <Dot key={k} x={X(clampR(z[0], reach))} y={Y(clampR(z[1], reach))} r={2.6} c={ink.param} o={1} />)}
          </g>}</Plane>
          {images.map((img, k) => { const x = 2 + k * ((E - 4 - 36) / 3); return <g key={k}><T x={x} y={row - 5} a="start" c={k ? ink.param : ink.computed}>{k ? `draw ${k}` : 'mean'}</T><Pixels x={x} y={row} values={img} cell={cell} c={k ? ink.param : ink.computed} /></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'chosen top code z₁', shape: 'circle', c: ink.probe }, { name: 'sample of the marginal prior p(z₂)', shape: 'circle', c: ink.muted }, { name: 'p(z₂ | z₁): one and two standard deviations, and three draws', line: true, c: ink.param }]} />
  </Figure>;
}
const clampR = (v, reach) => Math.max(-reach, Math.min(reach, v));

/* ------------------------------------------------------------ section 8: where the KL goes, layer by layer */

export const HKIND_ORDER = ['bottom-up', 'bottom-up + warm-up', 'top-down', 'top-down + warm-up'];
const layerHue = { top: '#c7a5ee', bottom: '#7f63c4' };

export function LayerKlFigure() {
  const { data, error } = useHvae();
  if (!data) return <Waiting error={error} what="saved models" />;
  const hi = Math.ceil(Math.max(...HKIND_ORDER.flatMap(k => data.results[k].map(r => r.kl_top + r.kl_bottom)))) + 1;
  const ticks = []; for (let v = 0; v <= hi; v += 2) ticks.push(v);
  return <Figure id="hvae-layer-kl">
    <Canvas label={`Average KL per test image in each layer, for four kinds of two-layer model and three seeds each. ${HKIND_ORDER.map(k => `${k}: ${data.results[k].map(r => `seed ${r.seed} top ${fmt(r.kl_top, 2)}, bottom ${fmt(r.kl_bottom, 2)}`).join('; ')}`).join('. ')}.`} height={4 * 54 + 34}>
      {E => { const b = box(0, hi, 0, 1, 10, E - 10, 0, 4 * 54 + 4);
        return <g>
          {HKIND_ORDER.map((k, i) => { const y0 = i * 54 + 4; return <g key={k}>
            {ticks.map(v => <L key={v} plain c="#2b2824" sw={1} p={[[b.X(v), y0 + 14], [b.X(v), y0 + 50]]} />)}
            <T x={b.left} y={y0 + 11} a="start" c={ink.neutral}>{k}</T>
            {data.results[k].map((r, s) => { const y = y0 + 16 + s * 11; return <g key={s}>
              <R x={b.X(0)} y={y} w={b.X(r.kl_top) - b.X(0)} h={8} c="none" fill={layerHue.top} r={0} sw={0} />
              <R x={b.X(r.kl_top)} y={y} w={b.X(r.kl_top + r.kl_bottom) - b.X(r.kl_top)} h={8} c="none" fill={layerHue.bottom} r={0} sw={0} />
            </g>; })}
          </g>; })}
          <Axis b={b} ticks={ticks} label="KL per test image, nats →" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'top code z₁', shape: 'square', c: layerHue.top }, { name: 'bottom code z₂', shape: 'square', c: layerHue.bottom }, { name: 'three bars per kind: seeds 0, 1, 2 from the top', shape: 'square', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/** Means over the three seeds, with the range from the lowest to the highest seed. */
export function HvaeResultsTable() {
  const { data, error } = useHvae();
  if (!data) return <Waiting error={error} what="saved models" />;
  const stat = (rows, key, d = 2) => { const v = rows.map(r => r[key]); const mean = v.reduce((a, b) => a + b, 0) / v.length; return `${fmt(mean, d)} (${fmt(Math.min(...v), d)} to ${fmt(Math.max(...v), d)})`; };
  return <Table caption="Two-layer models on the test images: mean over three seeds, with the lowest and highest seed in brackets (nats per image)"
    headings={['model', 'ELBO', 'L₁₀₀₀', 'KL top', 'KL bottom', 'runs with both top numbers active']}
    rows={HKIND_ORDER.map(k => { const rows = data.results[k]; return [k, stat(rows, 'elbo'), stat(rows, 'l1000'), stat(rows, 'kl_top'), stat(rows, 'kl_bottom'), `${rows.filter(r => r.active_top === 2).length} of 3`]; })} />;
}

import { useMemo } from 'react';
import { C, Canvas, Figure, L, R, T, Waiting, ink, num, usePicture, useSaved, useUnits } from './Gen3dShared.jsx';
import { unpack } from '../../../data/gen-3d-models.js';

/* Static drawings of the 3D generation lesson.
 * Colours: photos and data cyan; the critic amber; the scene and its pictures violet; noise neutral. */

export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom };
}
export function Axis({ b, ticks, y = b.bottom, label, c = ink.muted, name = t => num(t) }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
    {ticks.map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), y], [b.X(t), y + 3]]} /><T x={b.X(t)} y={y + 14} c={c}>{name(t)}</T></g>)}
    {label && <T x={b.right} y={y + 27} a="end" c={c}>{label}</T>}
  </g>;
}
/** A square grey picture: values from 0 (black) to 255 (white), row by row from the top. */
export function Picture({ x, y, size, values, c = ink.axis, sw = 1 }) {
  const href = usePicture(values), k = useUnits();
  return <g><image href={href} x={k(x)} y={k(y)} width={k(size)} height={k(size)} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
    <R x={x} y={y} w={size} h={size} r={0} c={c} sw={sw} /></g>;
}

/* ------------------------------------------------------------ section 1: a scene growing out of noise */

const STAGES = ['0', '20', '60', '150', '600'], SIDES = [[0, 'front'], [1, '45°'], [2, '90°'], [4, 'back']];
export function GrowthFigure() {
  const { data, error } = useSaved('heads.json');
  const pictures = useMemo(() => (data ? Object.fromEntries(STAGES.map(s => [s, unpack(data.path[s])])) : null), [data]);
  if (!pictures) return <Waiting error={error} what="pictures of the scene" />;
  return <Figure id="g3d-growth">
    <Canvas label="One 3D scene photographed from the front, from 45 degrees, from 90 degrees and from behind, after 0, 20, 60, 150 and 600 updates. It begins as a grey ball and ends as a head with eyes, nose and mouth in front, a profile from the side and plain hair behind." max={340} height={E => 18 + 4 * ((E - 42) / 5)}>
      {E => { const cell = (E - 42) / 5;
        return <g>
          {STAGES.map((s, i) => <T key={s} x={42 + (i + 0.5) * cell} y={11} c={ink.computed}>{s}</T>)}
          {SIDES.map(([v, name], j) => <g key={name}><T x={0} y={18 + (j + 0.5) * cell + 3} a="start" c={ink.neutral}>{name}</T>
            {STAGES.map((s, i) => <Picture key={s} x={42 + i * cell} y={18 + j * cell} size={cell - 3} values={pictures[s][v]} />)}</g>)}
        </g>; }}
    </Canvas>
    <p className="g3d-caption-note">Columns: number of updates. Rows: where the camera stands. Every column is one and the same scene.</p>
  </Figure>;
}

export function LoopFigure() {
  return <Figure id="g3d-loop">
    <Canvas label="The loop. The 3D scene is rendered from a random camera into a picture. Noise is added. A 2D critic guesses the noise. The guess minus the noise is the update, which travels back through the renderer to the scene." max={300} height={186}>
      {E => { const w = 96, r = E - w - 1, l = 1, mid = l + w / 2, right = r + w / 2;
        const Box = ({ x, y, lines, c }) => <g><R x={x} y={y} w={w} h={36} c={c} fill={ink.fill} />{lines.map((line, i) => <T key={line} x={x + w / 2} y={y + (lines.length === 1 ? 22 : 15 + i * 13)} c={i ? ink.muted : c}>{line}</T>)}</g>;
        return <g>
          <L c={ink.line} p={[[l + w, 32], [r - 2, 32]]} /><T x={(l + w + r) / 2} y={11} c={ink.neutral}>render</T>
          <L c={ink.line} p={[[right, 50], [right, 74]]} />
          <L c={ink.line} p={[[right, 112], [right, 142]]} />
          <L c={ink.line} p={[[r, 162], [l + w + 2, 162]]} />
          <L c={ink.backward} sw={2} p={[[mid, 142], [mid, 52]]} />
          <Box x={l} y={14} lines={['3D scene', 'θ']} c={ink.computed} />
          <Box x={r} y={14} lines={['picture', 'x']} c={ink.computed} />
          <Box x={r} y={76} lines={['+ noise ε', 'z']} c={ink.neutral} />
          <Box x={r} y={144} lines={['2D critic', 'guesses ε']} c={ink.param} />
          <Box x={l} y={144} lines={['guess − ε', 'the update']} c={ink.backward} />
          <R x={mid - 42} y={86} w={84} h={30} c="none" sw={0} fill={ink.ground} o={1} />
          <T x={mid} y={98} c={ink.backward}>back through</T><T x={mid} y={111} c={ink.backward}>the renderer</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: four ways to store a shape */

const inside = (x, y) => (x / 0.62) ** 2 + (y / 0.8) ** 2 < 1 || (x - 0.66) ** 2 + (y + 0.05) ** 2 < 0.2 ** 2;
const OUTLINE = (() => { const out = [];
  for (let i = 0; i < 26; i += 1) { const t = 2 * Math.PI * i / 26; let r = 1.2; while (r > 0.02 && !inside(r * Math.cos(t), r * Math.sin(t))) r -= 0.01; out.push([r * Math.cos(t), r * Math.sin(t)]); }
  return out; })();
const FIELD = Array.from({ length: 40 * 40 }, (_, i) => { const x = -1 + (i % 40 + 0.5) / 20, y = 1 - (Math.floor(i / 40) + 0.5) / 20;
  const d = Math.max(1 - (x / 0.62) ** 2 - (y / 0.8) ** 2, 1.2 * (1 - ((x - 0.66) / 0.2) ** 2 - ((y + 0.05) / 0.2) ** 2)); return 10 + 215 / (1 + Math.exp(-7 * d)); });
const FORMS = ['mesh', 'voxels', 'field', 'Gaussians'];
export function FormsFigure() {
  return <Figure id="g3d-forms">
    <Canvas label="The same slice through a head with a nose, stored in four ways: as a mesh, corner points joined by edges; as voxels, filled cells of a grid; as a field, a soft density with a value everywhere; and as Gaussians, overlapping soft ellipses." max={460} height={E => (E >= 400 ? E / 4 + 16 : E + 34)}>
      {E => { const across = E >= 400 ? 4 : 2, size = E / across;
        return <g>{FORMS.map((name, q) => { const x0 = (q % across) * size, y0 = 16 + Math.floor(q / across) * (size + 17), s = size / 2 - 4, X = v => x0 + size / 2 + v * s, Y = v => y0 + size / 2 - v * s;
          return <g key={name}><T x={x0 + size / 2} y={y0 - 5} c={ink.text}>{name}</T>
            {q === 0 && <><L plain close c={ink.computed} sw={1.6} p={OUTLINE.map(([x, y]) => [X(x), Y(y)])} />{OUTLINE.map(([x, y], i) => <C key={i} x={X(x)} y={Y(y)} r={1.8} c={ink.computed} fill={ink.computed} sw={0} />)}</>}
            {q === 1 && Array.from({ length: 144 }, (_, i) => { const x = -1 + (i % 12 + 0.5) / 6, y = 1 - (Math.floor(i / 12) + 0.5) / 6; return <R key={i} x={X(x) - s / 12} y={Y(y) - s / 12} w={s / 6} h={s / 6} r={0} sw={0.8} c="#3a3631" fill={inside(x, y) ? ink.computed : 'none'} o={0.75} />; })}
            {q === 2 && <Picture x={X(-1)} y={Y(1)} size={2 * s} values={FIELD} />}
            {q === 3 && OUTLINE.filter((_, i) => i % 2 === 0).map(([x, y], i, all) => { const [u, v] = all[(i + 1) % all.length], t = Math.atan2(v - y, u - x), long = 0.2, thin = 0.075;
              return <L key={i} plain close c={ink.computed} sw={1.2} fill={ink.computed} o={0.3} p={Array.from({ length: 20 }, (_, j) => { const a = 2 * Math.PI * j / 20, p1 = long * Math.cos(a), p2 = thin * Math.sin(a); return [X(0.95 * x + p1 * Math.cos(t) - p2 * Math.sin(t)), Y(0.95 * y + p1 * Math.sin(t) + p2 * Math.cos(t))]; })} />; })}
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: one ray */

const RAY = [[0, 0, 1], [0.5, 0.9, 1], [0, 0, 0.5], [1, 0.2, 0.5]];
export function RayFigure() {
  return <Figure id="g3d-ray">
    <Canvas label="One ray leaves the camera and meets four samples. Shares stopped: 0, 0.5, 0, 1. Shares that arrive: 1, 1, 0.5, 0.5. Weights: 0, 0.5, 0, 0.5. Grey levels: 0, 0.9, 0, 0.2. The pixel is 0.55." max={340} height={130}>
      {E => { const at = i => 74 + (i + 0.5) * (E - 76) / 4;
        return <g>
          <T x={0} y={24} a="start" c={ink.text}>camera</T>
          <L c={ink.line} p={[[46, 20], [E - 1, 20]]} />
          {RAY.map(([a, g], i) => <C key={i} x={at(i)} y={20} r={9} c={a ? ink.computed : ink.axis} fill={a ? `rgb(${g * 255},${g * 255},${g * 255})` : ink.ground} />)}
          {[['arrives', 2, ink.neutral], ['stopped', 0, ink.neutral], ['weight', 3, ink.computed], ['grey', 1, ink.neutral]].map(([name, k, c], row) => <g key={name}>
            <T x={0} y={54 + row * 18} a="start" c={c}>{name}</T>
            {RAY.map((r, i) => <T key={i} x={at(i)} y={54 + row * 18} c={c}>{num(k === 3 ? r[0] * r[2] : r[k], 1)}</T>)}</g>)}
          <T x={0} y={127} a="start" c={ink.text}>{'pixel = .5 × .9 + .5 × .2 = .55'}</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: digits */

const ROWS = [['real', 'held-out digits', ink.input], ['sampling/1', 'sampling, scale 1', ink.input], ['SDS/1', 'SDS, scale 1', ink.computed], ['SDS/3', 'SDS, scale 3', ink.computed], ['SDS/7.5', 'SDS, scale 7.5', ink.computed]];
const VSD_ROWS = [['SDS/1', 'SDS, scale 1', ink.computed], ['VSD/1', 'VSD, scale 1', ink.computed], ['SDS/7.5', 'SDS, scale 7.5', ink.computed], ['VSD/7.5', 'VSD, scale 7.5', ink.computed]];
export function DigitsFigure({ particles = false }) {
  const { data, error } = useSaved('digits.json');
  if (!data) return <Waiting error={error} what="digits" />;
  const rows = particles ? VSD_ROWS : ROWS;
  return <Figure id={particles ? 'g3d-digits-vsd' : 'g3d-digits'}>
    <Canvas label={`Rows of small pictures, four of the digit 2 and four of the digit 8 in each: ${rows.map(r => r[1]).join('; ')}. The four SDS pictures of a digit look alike.`} max={420} height={E => rows.length * ((E - 6) / 8 + 20)}>
      {E => { const cell = (E - 6) / 8, tall = cell + 20;
        return <g>{rows.map(([key, name, c], j) => <g key={key}><T x={0} y={11 + j * tall} a="start" c={c}>{name}</T>
          {[8, 9, 10, 11, 32, 33, 34, 35].map((i, q) => <Picture key={i} x={q * cell + (q > 3 ? 6 : 0)} y={15 + j * tall} size={cell - 3} values={data[key][i]} />)}</g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: a painted board */

export function BoardFigure() {
  const { data, error } = useSaved('board.json');
  if (!data) return <Waiting error={error} what="two scenes" />;
  return <Figure id="g3d-board">
    <Canvas label="A head and a flat board painted with its front view, seen from 0, 22.5, 45, 67.5 and 90 degrees. From the front they look the same. The board gets narrower as the camera moves round, and from the side it is a thin line." max={400} height={E => 2 * (E / 5 + 18) + 16}>
      {E => { const cell = E / 5;
        return <g>{['head', 'board'].map((key, j) => <g key={key}><T x={0} y={11 + j * (cell + 18)} a="start" c={ink.computed}>{key === 'head' ? 'a head' : 'a painted board'}</T>
          {data[key].map((p, i) => <Picture key={i} x={i * cell} y={15 + j * (cell + 18)} size={cell - 3} values={p} />)}</g>)}
          {['0°', '22.5°', '45°', '67.5°', '90°'].map((t, i) => <T key={t} x={(i + 0.5) * cell - 1} y={2 * (cell + 18) + 10} c={ink.muted}>{t}</T>)}</g>; }}
    </Canvas>
  </Figure>;
}

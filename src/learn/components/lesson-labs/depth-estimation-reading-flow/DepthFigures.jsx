import { Canvas, Clip, Figure, Key, L, Mark, R, T, files, ink, num } from './DepthShared.jsx';
import { corners, toPicture } from '../../../data/depth-estimation-models.js';

/* Drawings of the depth estimation lesson.
 * Camera and picture cyan, a second quantity or camera amber, true depth white, a guess violet, errors coral. */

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

/* ------------------------------------------------------------ section 1 */

export function TwoStreetsFigure() {
  return <Figure id="de-two-streets">
    <Canvas label="Top: a picture of a road with one car, its base 120 rows below the horizon. Below it, two streets seen from the side at one scale. In street A the camera is 1.5 metres up and a car 1.4 metres high is 10 metres away. In street B everything is doubled: camera at 3 metres, car 2.8 metres high, 20 metres away. The rays to the top and the base of the car have the same slopes in both, so both streets give the picture above." max={330} height={262}>
      {E => { const m = (E - 16) / 25, w = 112, px = w / 640, left = (E - w) / 2, X = u => left + u * px, Y = v => 14 + v * px * 0.8, side = (y, k) => {
        const cam = [9, y - 1.5 * k * m], near = 9 + 10 * k * m;
        return <g>
          <L plain close c="none" sw={0} fill={ink.one} o={0.18} p={[cam, [near, y], [near, y - 1.4 * k * m]]} />
          <L plain c={ink.axis} p={[[2, y], [E - 2, y]]} />
          <R x={near} y={y - 1.4 * k * m} w={Math.min(4 * k * m, E - 3 - near)} h={1.4 * k * m} r={0} c={ink.neutral} fill="#2b2a27" />
          <L plain c={ink.one} sw={1.6} p={[cam, [9, y]]} /><Mark x={cam[0]} y={cam[1]} c={ink.one} size={3.4} />
        </g>; };
        return <g>
          <T x={left} y={9} a="start" c={ink.one}>one picture</T>
          <R x={left} y={14} w={w} h={480 * px * 0.8} r={0} c={ink.one} fill={ink.fill} />
          <L plain c={ink.axis} dash="4 3" p={[[left, Y(240)], [left + w, Y(240)]]} />
          <R x={X(248)} y={Y(248)} w={144 * px} h={112 * px * 0.8} r={0} c={ink.neutral} fill="#4a4740" />
          <T x={2} y={104} a="start" c={ink.text}>street A</T>{side(136, 1)}<T x={2} y={151} a="start">camera 1.5 m, car at 10 m</T>
          <T x={2} y={180} a="start" c={ink.text}>street B</T>{side(226, 2)}<T x={2} y={241} a="start">camera 3 m, car at 20 m,</T><T x={2} y={254} a="start">twice as large</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function CuesFigure() {
  return <Figure id="de-cues">
    <Canvas label="A picture of a road with a car 10 metres away and an equal car 30 metres away. The near car stands on row 120 below the horizon and is 112 pixels high. The far car stands on row 40 below the horizon and is 37 pixels high." max={360} height={E => (E - 2) * 0.45 + 4}>
      {E => { const s = (E - 2) / 640, X = u => 1 + u * s, top = 150, Y = v => 2 + (v - top) * s, h = 288 * s, car = (Z, x) => {
        const u = 320 + 800 * x / Z, wide = 1440 / Z, high = 1120 / Z, base = 240 + 1200 / Z;
        return { u, wide, high, base };
      }, near = car(10, -1.9), far = car(30, 5.6);
        return <g>
          <R x={1} y={2} w={E - 2} h={h} r={0} c={ink.one} fill={ink.fill} />
          <L plain c={ink.muted} dash="5 4" p={[[1, Y(240)], [E - 1, Y(240)]]} /><T x={8} y={Y(240) - 6} a="start">horizon</T>
          {[near, far].map((c, i) => <R key={i} x={X(c.u - c.wide / 2)} y={Y(c.base - c.high)} w={c.wide * s} h={c.high * s} r={0} c={ink.neutral} fill="#3a3732" />)}
          {[near, far].map((c, i) => { const x = X(c.u + c.wide / 2) + 8; return <g key={i}><L plain c={ink.two} sw={2.4} p={[[x, Y(240)], [x, Y(c.base)]]} /><L plain c={ink.two} sw={1} p={[[X(c.u - c.wide / 2) - 6, Y(c.base)], [x + 5, Y(c.base)]]} /></g>; })}
          {[near, far].map((c, i) => { const x = X(c.u - c.wide / 2) - 7; return <L key={i} plain c={ink.guess} sw={2.4} p={[[x, Y(c.base - c.high)], [x, Y(c.base)]]} />; })}
          <T x={X(near.u + near.wide / 2) + 14} y={Y(310)} a="start" c={ink.two}>120</T><T x={X(near.u - near.wide / 2) - 13} y={Y(310)} a="end" c={ink.guess}>112</T>
          <T x={X(far.u + far.wide / 2) + 14} y={Y(240) + 13} a="start" c={ink.two}>40</T><T x={X(far.u - far.wide / 2) - 13} y={Y(240) + 13} a="end" c={ink.guess}>37</T>
          <T x={X(near.u)} y={Y(near.base) + 15}>car at 10 m</T><T x={X(far.u)} y={Y(far.base) + 15}>car at 30 m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'rows from the horizon down to the road contact', line: true, c: ink.two }, { name: 'height of the car in rows', line: true, c: ink.guess }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function RulersFigure() {
  const marks = [2, 4, 8, 16];
  return <Figure id="de-rulers">
    <Canvas label="Top: a camera facing a flat wall 4 metres away, seen from above. Three points on the wall at 0, 1.5 and 3 metres sideways all have depth 4, but are 4, 4.27 and 5 metres away along their rays. Below: the depths 2, 4, 8 and 16 metres on three rulers. On the depth ruler the near ones crowd together, on the inverse ruler the far ones, and on the logarithmic ruler they are evenly spaced." max={330} height={316}>
      {E => { const m = 27, cx = 74, cy = 142, wall = cy - 4 * m, ruler = (y, at, name, end) => <g>
        <T x={2} y={y - 16} a="start" c={ink.text}>{name}</T>
        <L plain c={ink.line} p={[[8, y], [E - 8, y]]} />
        {marks.map(Z => <g key={Z}><Mark x={8 + at(Z) * (E - 26)} y={y} c={ink.point} size={2.6} /><T x={8 + at(Z) * (E - 26)} y={y + 16}>{Z}</T></g>)}{end}
      </g>;
        return <g>
          <L plain c={ink.neutral} sw={4} p={[[cx - 34, wall], [cx + 4.2 * m, wall]]} />
          {[[0, '4'], [1.5, '4.27'], [3, '5']].map(([x, t], i) => <g key={x}><L plain c={ink.one} sw={1.5} p={[[cx, cy], [cx + x * m, wall]]} /><Mark x={cx + x * m} y={wall} c={ink.point} size={3} /><T x={cx + x * m + (i ? 4 : 0)} y={wall - 10} c={ink.one}>{t}</T></g>)}
          <L c={ink.two} sw={1.6} p={[[cx - 26, cy], [cx - 26, wall + 4]]} /><T x={cx - 32} y={wall + 58} a="end" c={ink.two}>Z = 4</T>
          <Mark x={cx} y={cy} c={ink.one} size={4} /><T x={cx + 10} y={cy + 4} a="start" c={ink.one}>camera, from above</T>
          {ruler(190, Z => Z / 16, 'depth Z')}
          {ruler(240, Z => 2 / Z, 'inverse depth 1/Z')}
          {ruler(290, Z => Math.log2(Z / 2) / 3, 'log Z')}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'distance along the ray, metres', line: true, c: ink.one }, { name: 'depth, metres', line: true, c: ink.two }, { name: 'a depth on each ruler, metres', shape: 'circle', c: ink.point }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

/** A 12 x 8 cell sketch of a road scene: depth per cell, null for the sky. */
const CELLS = Array.from({ length: 8 }, (_, r) => Array.from({ length: 12 }, (_, c) => {
  if (r >= 2 && r <= 5 && c >= 2 && c <= 4) return 6;
  if (r >= 2 && r <= 4 && c >= 8 && c <= 10) return 12;
  return r < 3 ? null : 5 + 3 * (7 - r) ** 1.4;
}));
const tone = Z => { const t = Math.max(0, Math.min(1, Math.log(Z / 5) / Math.log(6))); return `rgb(${[245 - 190 * t, 214 - 140 * t, 90 + 40 * t].map(Math.round).join(',')})`; };
const missing = (r, c) => CELLS[r][c] === null || (r === 3 && c >= 2 && c <= 4) || c === 5 && r >= 2 && r <= 5 || (r === 4 && (c === 0 || c === 7)) || (r === 6 && c === 9);
function Cells({ x, y, w, holes }) {
  const s = w / 12;
  return <g>{CELLS.flatMap((row, r) => row.map((Z, c) => {
    const gap = holes && missing(r, c);
    return <g key={`${r}-${c}`}><R x={x + c * s} y={y + r * s} w={s} h={s} r={0} c={ink.ground} sw={0.6} fill={gap ? ink.fill : Z === null ? '#1c2440' : tone(Z)} />
      {gap && <L plain c={ink.axis} sw={1} p={[[x + c * s + 1, y + r * s + s - 1], [x + c * s + s - 1, y + r * s + 1]]} />}</g>;
  }))}<R x={x} y={y} w={w} h={8 * s} r={0} c={ink.line} sw={1} /></g>;
}
export function LearnFigure() {
  const sizes = [56, 40, 28, 19, 12, 19, 28, 40, 56];
  return <Figure id="de-learn">
    <Canvas label="Top: a network drawn as slabs. The picture shrinks through four halvings to a small, deep block and grows back to full size; arcs carry the fine detail across from the shrinking half to the growing half. Bottom left: its output, one depth per pixel, with the sky filled in too. Bottom right: the labels, with crossed-out cells where nothing was measured: sky, a window, a strip beside the nearer object, and single cells." max={330} height={E => 196 + (E - 16) / 3}>
      {E => { const step = (E - 30) / 8, mid = 72, w = (E - 16) / 2;
        return <g>
          {[0, 1, 2, 3].map(i => { const a = 15 + step * i, b = 15 + step * (8 - i), top = mid - sizes[i] / 2, up = 8 + 9 * i; return <L key={i} c={ink.two} sw={1.2} head={4} p={[[a, top - 2], [a, up], [b, up], [b, top - 2]]} />; })}
          {sizes.map((h, i) => <R key={i} x={15 + step * i - (i < 5 ? 4 + 2 * i : 4 + 2 * (8 - i)) / 2} y={mid - h / 2} w={i < 5 ? 4 + 2 * i : 4 + 2 * (8 - i)} h={h} r={0} c={i === 0 ? ink.one : i === 8 ? ink.guess : ink.neutral} fill={ink.fill} />)}
          <T x={4} y={118} a="start" c={ink.one}>picture</T><T x={E / 2} y={118}>small, deep</T><T x={E - 4} y={118} a="end" c={ink.guess}>depth</T>
          <L c={ink.guess} sw={1.4} head={4} p={[[E - 15, 123], [E - 15, 134], [w / 2, 134], [w / 2, 146]]} />
          <T x={0} y={160} a="start" c={ink.guess}>guess</T><T x={w + 16} y={160} a="start" c={ink.text}>labels</T>
          <Cells x={0} y={166} w={w} /><Cells x={w + 16} y={166} w={w} holes />
          <T x={0} y={166 + w * 2 / 3 + 16} a="start" c={ink.muted}>compare where a label exists</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'near', shape: 'square', c: tone(5) }, { name: 'far', shape: 'square', c: tone(30) }, { name: 'detail carried across', line: true, c: ink.two }, { name: 'crossed out: no label', shape: 'square', hollow: true, c: ink.axis }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const TRUTH = [2, 2, 4, 8], GUESS = [2.2, 1.8, 4.8, 6];
export function FourPixelsFigure() {
  return <Figure id="de-four-pixels">
    <Canvas label="Top: true and guessed depth of four pixels on a logarithmic scale. True 2, 2, 4, 8; guessed 2.2, 1.8, 4.8, 6 metres. Bottom: the log errors after every guess has been halved. They are −0.60, −0.80, −0.51 and −0.98. Their mean, −0.72, is the part one common factor can remove. The short distances from that line are what remains." max={330} height={262}>
      {E => { const b = box(Math.log(1.5), Math.log(9), 0, 1, 24, E - 12, 20, 92), g = box(-1.1, 0.1, 0, 1, 24, E - 12, 146, 220), errors = GUESS.map((p, i) => Math.log(p / 2 / TRUTH[i])), m = errors.reduce((a, v) => a + v, 0) / 4;
        return <g>
          <T x={0} y={10} a="start" c={ink.text}>depth, metres</T>
          {TRUTH.map((Z, i) => { const y = 28 + 18 * i, a = b.X(Math.log(Z)), p = b.X(Math.log(GUESS[i])); return <g key={i}><T x={8} y={y + 3.5}>{i + 1}</T><L plain c={ink.guess} sw={2} p={[[a, y], [p, y]]} /><Mark x={a} y={y} c={ink.point} size={3.2} /><Mark x={p} y={y} shape="square" c={ink.guess} size={2.8} /></g>; })}
          <Axis b={b} y={96} ticks={[Math.log(2), Math.log(4), Math.log(8)]} name={t => num(Math.exp(t), 0)} />
          <T x={0} y={134} a="start" c={ink.text}>log error, every guess halved</T>
          <L plain c={ink.two} sw={1.6} dash="4 3" p={[[g.X(m), 142], [g.X(m), 222]]} />
          {errors.map((e, i) => { const y = 152 + 18 * i; return <g key={i}><T x={8} y={y + 3.5}>{i + 1}</T><L plain c={ink.axis} sw={1} p={[[g.X(0), y], [g.X(Math.max(e, m)), y]]} /><L plain c={ink.guess} sw={4} p={[[g.X(m), y], [g.X(e), y]]} /><Mark x={g.X(e)} y={y} shape="square" c={ink.guess} size={2.8} /></g>; })}
          <Axis b={g} y={222} ticks={[-1, -0.5, 0]} label="log guess − log truth" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true depth', shape: 'circle', c: ink.point }, { name: 'guess', shape: 'square', c: ink.guess }, { name: 'mean log error: one common factor', line: true, dash: '4 3', c: ink.two }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function RelativeFigure() {
  const Z = [2, 4, 8], o = Z.map(z => 10 / z + 1);
  return <Figure id="de-relative">
    <Canvas label="The output o of a relative model for depths 2, 4 and 8 metres: 6, 3.5 and 2.25. Drawn against 1/Z the points lie on a straight line. Drawn against Z they lie on a curve, and the best straight line misses them." max={560} height={E => (E > 420 ? 168 : 330)}>
      {E => { const wide = E > 420, w = wide ? E / 2 - 14 : E, y2 = wide ? 0 : 164, x2 = wide ? w + 28 : 0;
        const a = box(0, 0.55, 0, 8, 22, w - 10, 26, 124), b = box(0, 9, 0, 8, x2 + 22, x2 + w - 10, 26 + y2, 124 + y2);
        const pixels = [2, 2, 4, 8], os = pixels.map(z => 10 / z + 1), mo = os.reduce((s, v) => s + v, 0) / 4, mz = 4, k = os.reduce((s, v, i) => s + (v - mo) * (pixels[i] - mz), 0) / os.reduce((s, v) => s + (v - mo) ** 2, 0), fit = v => mz + k * (v - mo);
        return <g>
          <T x={0} y={12} a="start" c={ink.text}>output o against 1/Z</T>
          <L plain c={ink.two} sw={1.6} p={[[a.X(0), a.Y(1)], [a.X(0.55), a.Y(6.5)]]} />{Z.map((z, i) => <Mark key={z} x={a.X(1 / z)} y={a.Y(o[i])} c={ink.point} size={3.4} />)}
          <Axis b={a} ticks={[0, 0.25, 0.5]} label="1/Z, per metre" />{[2, 4, 6].map(v => <T key={v} x={a.left - 6} y={a.Y(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
          <T x={x2} y={12 + y2} a="start" c={ink.text}>the same o against Z</T>
          <L plain c={ink.line} sw={1.4} p={Array.from({ length: 38 }, (_, i) => 1.6 + 0.2 * i).map(z => [b.X(z), b.Y(10 / z + 1)])} />
          <L plain c={ink.bad} sw={1.6} dash="5 3" p={[[b.X(fit(7)), b.Y(7)], [b.X(fit(1)), b.Y(1)]]} />{Z.map((z, i) => <Mark key={z} x={b.X(z)} y={b.Y(o[i])} c={ink.point} size={3.4} />)}
          <Axis b={b} ticks={[2, 4, 8]} label="Z, metres" />{[2, 4, 6].map(v => <T key={v} x={b.left - 6} y={b.Y(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'pixels', shape: 'circle', c: ink.point }, { name: 'a line that fits', line: true, c: ink.two }, { name: 'best line, wrong space', line: true, dash: '5 3', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: saved predictions */

export function RoadResultsFigure() {
  return <figure className="de-figure" data-figure="de-road-results"><div className="de-pictures">
    {[['road-f90.png', 'f = 90, as in training', 'Drawn street with boxes; true depth; the guess, which looks alike.'], ['road-f180.png', 'f = 180, the same street', 'The same street seen with twice the focal length; true depth; the guess, which is nearer nearly everywhere.']].map(([file, name, alt]) =>
      <figure key={file}><img src={files + file} width="384" height="768" alt={alt} loading="lazy" /><figcaption>{name}: picture, true depth, guess</figcaption></figure>)}
  </div>
    <div className="de-scale"><span>3 m</span><img src={`${files}scale.png`} alt="Colour scale from yellow, near, to dark blue, far" /><span>80 m</span></div>
  </figure>;
}

/* ------------------------------------------------------------ section 8 */

export function EdgeFigure() {
  return <Figure id="de-edge">
    <Canvas label="Seen from above: a camera, a box front at 2 metres on the left and a wall at 4 metres on the right. Pixels whose depth was averaged across the edge become points in the empty space between the two." max={330} height={196}>
      {E => { const m = 38, cx = E / 2, cy = 176, xs = Array.from({ length: 17 }, (_, i) => -0.4 + 0.05 * i), Z = xs.map(x => (x < -0.02 ? 2 : 4)), soft = Z.map((_, i) => { const near = Z.slice(Math.max(0, i - 2), i + 3); return near.reduce((a, b) => a + b, 0) / near.length; });
        const at = (x, z) => [cx + x * z * m, cy - z * m];
        return <g>
          <L plain c={ink.neutral} sw={3} p={[at(-0.43, 2), at(-0.02, 2)]} /><L plain c={ink.neutral} sw={3} p={[at(-0.4, 4), at(0.43, 4)]} />
          <L plain c={ink.axis} dash="4 3" p={[[cx, cy], at(-0.02, 4)]} />
          {xs.map((x, i) => { const [a, b] = at(x, soft[i]), off = Math.abs(soft[i] - Z[i]) > 0.01; return <Mark key={i} x={a} y={b} shape={off ? 'cross' : 'square'} c={off ? ink.bad : ink.guess} size={off ? 2.8 : 2.2} />; })}
          <Mark x={cx} y={cy} c={ink.one} size={4} /><T x={cx + 10} y={cy + 4} a="start" c={ink.one}>camera</T>
          <T x={cx + 0.43 * 4 * m} y={cy - 4 * m - 8} a="end">wall, 4 m</T><T x={cx - 0.43 * 2 * m - 8} y={cy - 2 * m + 3.5} a="end">box, 2 m</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'lifted point on a surface', shape: 'square', c: ink.guess }, { name: 'lifted point in empty air', shape: 'cross', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function WarpFigure() {
  return <Figure id="de-warp">
    <Canvas label="Seen from above. A pixel of camera 1 defines a ray. A guess places its point on that ray, nearer than the true point. Camera 2 stands to the right. The guessed point and the true point fall on two different places of picture 2. If the guess is right, both cameras show the same surface patch." max={330} height={214}>
      {E => { const one = [44, 190], two = [E - 70, 190], truth = [E * 0.62, 34], t = 0.55, guess = [one[0] + t * (truth[0] - one[0]), one[1] + t * (truth[1] - one[1])], plane = 150;
        const cross = (cam, p) => cam[0] + (p[0] - cam[0]) * (cam[1] - plane) / (cam[1] - p[1]);
        return <g>
          <L plain c={ink.one} sw={1.5} p={[one, truth]} /><L plain c={ink.guess} sw={1.5} dash="5 3" p={[guess, two]} /><L plain c={ink.muted} sw={1.3} p={[truth, two]} />
          <L plain c={ink.one} sw={2.4} p={[[one[0] - 30, plane], [one[0] + 42, plane]]} /><L plain c={ink.two} sw={2.4} p={[[two[0] - 62, plane], [two[0] + 30, plane]]} />
          <Mark x={cross(one, truth)} y={plane} c={ink.one} size={3.2} /><Mark x={cross(two, guess)} y={plane} shape="square" c={ink.guess} size={3} /><Mark x={cross(two, truth)} y={plane} c={ink.point} size={3} />
          <Mark x={guess[0]} y={guess[1]} shape="square" c={ink.guess} size={3.6} /><Mark x={truth[0]} y={truth[1]} c={ink.point} size={3.8} />
          <Mark x={one[0]} y={one[1]} c={ink.one} size={4} /><Mark x={two[0]} y={two[1]} c={ink.two} size={4} />
          <T x={one[0]} y={209} c={ink.one}>camera 1</T><T x={two[0]} y={209} c={ink.two}>camera 2</T>
          <T x={truth[0]} y={22} c={ink.text}>true point</T><T x={guess[0] - 9} y={guess[1] - 4} a="end" c={ink.guess}>guess</T>
          <T x={2} y={plane - 8} a="start" c={ink.one}>pixel p</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'pixel p and its ray', shape: 'circle', c: ink.one }, { name: 'where the guess says to look', shape: 'square', c: ink.guess }, { name: 'where the point really is', shape: 'circle', c: ink.point }]} />
  </Figure>;
}

export function MovingFigure() {
  return <Figure id="de-moving">
    <Canvas label="Seen from above. Camera 1 at 0 metres and camera 2 at 1 metre look at the edge of a car that was at 4 metres and has moved to 4.5 metres. The two rays to that edge meet at 8 metres, where a parked car would have to stand." max={330} height={132}>
      {E => { const m = (E - 24) / 8.6, y = 104, k = 38, at = (z, x) => [10 + z * m, y - x * k];
        return <g>
          <L plain c={ink.axis} p={[[10, y], [E - 4, y]]} />
          <L plain c={ink.one} sw={1.6} p={[at(0, 0), at(8, 2)]} /><L plain c={ink.two} sw={1.6} p={[at(1, 0), at(8, 2)]} />
          <L plain c={ink.point} sw={3} p={[at(4, 0), at(4, 1)]} /><L plain c={ink.point} sw={3} dash="3 3" p={[at(4.5, 0), at(4.5, 1)]} />
          <Mark x={at(8, 2)[0]} y={at(8, 2)[1]} shape="cross" c={ink.bad} size={4} /><Mark x={at(0, 0)[0]} y={y} c={ink.one} size={4} /><Mark x={at(1, 0)[0]} y={y} c={ink.two} size={4} />
          {[0, 1, 4, 8].map(z => <T key={z} x={at(z, 0)[0]} y={y + 17} c={ink.muted}>{z}</T>)}<T x={at(6, 0)[0]} y={y + 17} c={ink.muted}>metres</T>
          <T x={at(8, 2)[0] - 14} y={at(8, 2)[1] + 1} a="end" c={ink.bad}>rays meet</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'camera 1', shape: 'circle', c: ink.one }, { name: 'camera 2, 1 m further', shape: 'circle', c: ink.two }, { name: 'the car, then half a metre further', line: true, c: ink.point }]} />
  </Figure>;
}

export function RealPairFigure() {
  const parts = [['motorcycle-photo.jpg', 'Left photograph', 'A motorcycle in a workshop, with shelves, a bench and a bare wall.'], ['motorcycle-measured.png', 'Measured shift: yellow large (near), blue small (far), black not measured', 'Smooth map of the motorcycle, the floor and the wall, with black gaps along edges.'], ['motorcycle-found.png', 'Shift with the lowest picture error, pixel by pixel', 'The same scene, recognisable but full of specks, and blue along the left border.'], ['motorcycle-lowest-error.png', 'Where that is wrong by more than 2 pixels', 'Amber specks over the wall, floor and bench; violet strips along the left side of the motorcycle and at the left border.']];
  return <figure className="de-figure" data-figure="de-real-pair"><div className="de-pictures">
    {parts.map(([file, name, alt]) => <figure key={file}><img src={files + file} width="370" height="250" alt={alt} loading="lazy" /><figcaption>{name}</figcaption></figure>)}
  </div>
    <Key items={[{ name: 'wrong, both cameras see the place', shape: 'square', c: ink.two }, { name: 'wrong, hidden from the right camera', shape: 'square', c: ink.guess }]} /></figure>;
}

/* ------------------------------------------------------------ section 10 */

const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
export function BoxFigure() {
  const spots = corners(2, 12, -90).map(toPicture), xs = spots.map(p => p[0]), ys = spots.map(p => p[1]), [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], centre = toPicture([2, 0.8, 12]);
  return <Figure id="de-box">
    <Canvas label="Top: a car as a 3D box, projected into the picture, with the upright rectangle around it. The rectangle's middle and the projected middle of the 3D box are different places. Bottom, from above: two cars that both drive straight away from the camera, one far to the left and one far to the right. The camera sees the right side of the left car and the left side of the right car." max={330} height={E => (E - 8) * 0.62 + 150}>
      {E => { const s = (E - 8) / 210, X = x => 4 + (x - 365) * s, Y = y => 12 + (y - 238) * s, y0 = (E - 8) * 0.62 + 22, cx = E / 2, m = 6.6, cam = y0 + 106;
        return <g>
          <Clip x={0} y={0} w={E} h={y0 - 8}>
            {EDGES.map(([a, b], i) => <L key={i} plain c={ink.neutral} sw={1.5} p={[[X(spots[a][0]), Y(spots[a][1])], [X(spots[b][0]), Y(spots[b][1])]]} />)}
            <R x={X(x1)} y={Y(y1)} w={(x2 - x1) * s} h={(y2 - y1) * s} r={0} c={ink.one} sw={1.8} dash="6 4" />
            <Mark x={X((x1 + x2) / 2)} y={Y((y1 + y2) / 2)} shape="cross" c={ink.one} size={3.6} /><Mark x={X(centre[0])} y={Y(centre[1])} c={ink.two} size={3.4} />
          </Clip>
          {[-1, 1].map(side => { const px = cx + side * 11 * m, py = cam - 9 * m; return <g key={side}>
            <L plain c={ink.one} sw={1.4} p={[[cx, cam], [px, py + 13]]} />
            <R x={px - 6} y={py - 13} w={12} h={26} r={0} c={ink.neutral} fill="#2b2a27" />
            <L plain c={ink.two} sw={3.4} p={[[px - side * 6, py - 13], [px - side * 6, py + 13]]} />
            <L c={ink.neutral} sw={1.4} p={[[px, py - 16], [px, py - 32]]} /></g>; })}
          <Mark x={cx} y={cam} c={ink.one} size={4} /><T x={cx + 10} y={cam + 4} a="start" c={ink.one}>camera, from above</T>
          <T x={cx} y={cam - 72}>both drive</T><T x={cx} y={cam - 59}>straight away</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: '2D box and its middle', shape: 'cross', c: ink.one }, { name: 'middle of the 3D box; side the camera sees', shape: 'circle', c: ink.two }]} />
  </Figure>;
}

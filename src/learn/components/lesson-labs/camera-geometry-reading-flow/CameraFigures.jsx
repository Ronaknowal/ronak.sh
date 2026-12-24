import { Canvas, Clip, Dot, Figure, Key, L, Mark, R, T, Waiting, files, ink, num, useSaved, useUnits } from './CameraShared.jsx';
import { HEIGHT, WIDTH, bend, direction, epipolarLine, inSecond, insidePicture, rectifying, second, turned } from '../../../data/camera-geometry-models.js';

/* Drawings of the camera geometry lesson.
 * Camera 1 cyan, camera 2 amber, the world violet, a scene point white, errors coral. */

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
/** A 640 x 480 picture frame `w` units wide; the children get functions from pixels to units. */
export function Frame({ x, y, w, c, children }) {
  const s = w / WIDTH, h = HEIGHT * s;
  return <g><R x={x} y={y} w={w} h={h} r={0} c={c} sw={1.4} fill={ink.fill} />
    <Clip x={x} y={y} w={w} h={h}>{children(u => x + (u + 0.5) * s, v => y + (v + 0.5) * s, s)}</Clip></g>;
}
export function Photo({ x, y, w, h, file }) {
  const k = useUnits();
  return <image href={files + file} x={k(x)} y={k(y)} width={k(w)} height={k(h)} preserveAspectRatio="none" />;
}
/** A distance bar with a small stop at each end. */
const Span = ({ p, q, c = ink.muted }) => { const flat = Math.abs(p[1] - q[1]) < 1e-9, e = 3; return <g><L plain c={c} sw={1.2} p={[p, q]} />{[p, q].map(([x, y], i) => <L key={i} plain c={c} sw={1.2} p={flat ? [[x, y - e], [x, y + e]] : [[x - e, y], [x + e, y]]} />)}</g>; };

/* ------------------------------------------------------------ section 1 */

export function SamePixelFigure() {
  return <Figure id="cg-same-pixel">
    <Canvas label="Seen from the side: a camera, its picture, a parcel 2 metres away and another parcel twice as large, 4 metres away. The same two rays touch the top and the bottom of both, so both fill the same stretch of the picture." max={330} height={138}>
      {E => { const m = (E - 34) / 4.15, y = 62, rise = 12 / 2, at = z => 12 + z * m;
        return <g>
          <L plain close c="none" sw={0} fill={ink.one} o={0.1} p={[[at(0), y], [at(4), y - 4 * rise * 1.9], [at(4), y + 4 * rise * 1.9]]} />
          <L plain c={ink.one} sw={1.4} p={[[at(0), y], [at(4), y - 4 * rise * 1.9]]} /><L plain c={ink.one} sw={1.4} p={[[at(0), y], [at(4), y + 4 * rise * 1.9]]} />
          <R x={at(2)} y={y - 2 * rise * 1.9} w={9} h={4 * rise * 1.9} r={0} c={ink.world} fill="#2a2335" /><R x={at(4)} y={y - 4 * rise * 1.9} w={12} h={8 * rise * 1.9} r={0} c={ink.world} fill="#2a2335" />
          <L plain c={ink.one} sw={3} p={[[at(0.62), y - 16], [at(0.62), y + 16]]} /><Mark x={at(0)} y={y} c={ink.one} size={4} />
          <T x={2} y={94} a="start" c={ink.one}>camera</T><T x={at(0.62)} y={36} c={ink.one}>picture</T>
          <T x={at(2) + 5} y={104} c={ink.world}>2 m away</T><T x={E - 1} y={130} a="end" c={ink.world}>4 m, twice as large</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function PinholeFigure() {
  return <Figure id="cg-pinhole">
    <Canvas label="The pinhole camera from the side. Light from a point at height X and distance Z passes through the hole and lands upside down on the sensor, a distance f behind it. An imaginary image plane the same distance in front of the hole carries the same picture the right way up. The small triangle with sides f and f X over Z has the shape of the large triangle with sides Z and X." max={300} height={166}>
      {E => { const hole = E * 0.4, far = E - 18, f = 50, Z = far - hole, X = 50, y = 74, q = f * X / Z;
        return <g>
          <L plain close c="none" sw={0} fill={ink.world} o={0.16} p={[[hole, y], [far, y], [far, y - X]]} /><L plain close c="none" sw={0} fill={ink.one} o={0.35} p={[[hole, y], [hole + f, y], [hole + f, y - q]]} />
          <L plain c={ink.axis} sw={1} dash="4 3" p={[[hole - f - 12, y], [E - 2, y]]} />
          <L plain c={ink.text} sw={1.4} p={[[far, y - X], [hole - f, y + q]]} />
          <L c={ink.world} sw={2.4} p={[[far, y], [far, y - X]]} /><L plain c={ink.one} sw={1.4} dash="5 3" p={[[hole + f, y - q - 8], [hole + f, y + 30]]} /><L plain c={ink.one} sw={3} p={[[hole + f, y], [hole + f, y - q]]} />
          <L plain c={ink.line} sw={2} p={[[hole - f, y - 28], [hole - f, y + 30]]} /><L plain c={ink.one} sw={4} p={[[hole - f, y], [hole - f, y + q]]} />
          <L plain c={ink.text} sw={2.4} p={[[hole, y - 34], [hole, y - 3]]} /><L plain c={ink.text} sw={2.4} p={[[hole, y + 3], [hole, y + 24]]} />
          <T x={hole} y={y - 40} c={ink.text}>hole</T><T x={far + 6} y={y - 20} a="start" c={ink.world}>X</T>
          <Span p={[hole + 2, y + 17]} q={[hole + f - 2, y + 17]} /><T x={hole + f / 2} y={y + 31}>f</T>
          <T x={hole - f} y={y + 48} c={ink.neutral}>sensor</T><T x={hole + f + 8} y={y + 48} c={ink.one}>image plane</T>
          <Span p={[hole, y + 63]} q={[far, y + 63]} c={ink.world} /><T x={(hole + far) / 2} y={y + 78} c={ink.world}>Z</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'large triangle: Z and X', shape: 'square', c: ink.world }, { name: 'small triangle, same shape: f and f X / Z', shape: 'square', c: ink.one }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function PixelGridFigure() {
  return <Figure id="cg-pixel-grid">
    <Canvas label="Top: the 640 by 480 picture. The principal point is at (319.5, 239.5). The parcel corner is 200 pixels to its right and 100 pixels above it, at (519.5, 139.5). Bottom: the top left pixels enlarged. Whole numbers sit at pixel centres, so the first centre is (0, 0) and the outer corner is (−0.5, −0.5)." max={300} height={E => (E - 26) * 0.75 + 116}>
      {E => { const w = E - 26, h = w * 0.75, y = h + 38;
        return <g>
          <Frame x={13} y={14} w={w} c={ink.one}>{(X, Y) => <g>
            <L plain c={ink.axis} sw={1} dash="4 3" p={[[X(319.5), Y(0)], [X(319.5), Y(480)]]} /><L plain c={ink.axis} sw={1} dash="4 3" p={[[X(0), Y(239.5)], [X(640), Y(239.5)]]} />
            <L c={ink.one} sw={2} p={[[X(319.5), Y(239.5)], [X(514), Y(239.5)]]} /><L c={ink.one} sw={2} p={[[X(519.5), Y(239.5)], [X(519.5), Y(152)]]} />
            <Mark x={X(319.5)} y={Y(239.5)} shape="cross" c={ink.one} size={4} /><Mark x={X(519.5)} y={Y(139.5)} c={ink.point} size={4} />
            <T x={X(425)} y={Y(239.5) + 13} c={ink.one}>200</T><T x={X(530)} y={Y(195) + 3} a="start" c={ink.one}>100</T>
            <T x={X(620)} y={Y(139.5) - 9} a="end" c={ink.text}>(519.5, 139.5)</T><T x={X(300)} y={Y(239.5) + 30} a="end" c={ink.one}>(319.5, 239.5)</T>
          </g>}</Frame>
          <T x={13} y={10} a="start" c={ink.neutral}>u →</T><T x={5} y={24} c={ink.neutral}>v</T><T x={5} y={38} c={ink.neutral}>↓</T>
          {[0, 1].map(r => [0, 1, 2].map(c => <g key={`${r}${c}`}><R x={13 + 52 * c} y={y + 26 * r} w={52} h={26} r={0} c={ink.axis} sw={1.2} /><T x={39 + 52 * c} y={y + 26 * r + 21} c={ink.neutral}>{`(${c}, ${r})`}</T><Mark x={39 + 52 * c} y={y + 26 * r + 7} c={ink.one} size={1.8} /></g>))}
          <Mark x={13} y={y} c={ink.two} size={3} /><T x={13} y={y - 7} a="start" c={ink.two}>(−0.5, −0.5)</T>
          <T x={13} y={y + 68} a="start" c={ink.neutral}>first pixels, enlarged</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'principal point (cx, cy)', shape: 'cross', c: ink.one }, { name: 'parcel corner', shape: 'circle', c: ink.point }]} />
  </Figure>;
}

export function DepthFigure() {
  return <Figure id="cg-depth">
    <Canvas label="From above: two points on one ray. The nearer has depth Z, measured straight ahead along the camera's axis. Its distance along the ray is longer." max={300} height={128}>
      {E => { const x0 = 14, y0 = 96, z = (E - 40) * 0.6, X = 44, far = 1.5;
        return <g>
          <L c={ink.axis} sw={1.2} p={[[x0, y0], [E - 4, y0]]} /><T x={E - 4} y={y0 + 27} a="end" c={ink.muted}>axis, Z forward</T>
          <L plain c={ink.one} sw={2} p={[[x0, y0], [x0 + far * z, y0 - far * X]]} />
          <L plain c={ink.axis} sw={1.2} dash="4 3" p={[[x0 + z, y0], [x0 + z, y0 - X]]} />
          <Span p={[x0, y0 + 8]} q={[x0 + z, y0 + 8]} c={ink.text} /><T x={x0 + z / 2} y={y0 + 23} c={ink.text}>depth Z</T>
          <T x={x0 + z * 0.8} y={y0 - X * 0.8 - 25} a="end" c={ink.one}>length</T><T x={x0 + z * 0.8} y={y0 - X * 0.8 - 12} a="end" c={ink.one}>along ray</T>
          <Mark x={x0 + z} y={y0 - X} c={ink.point} size={4} /><Mark x={x0 + far * z} y={y0 - far * X} c={ink.point} hollow size={4} /><Mark x={x0} y={y0} c={ink.one} size={4} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'camera', shape: 'circle', c: ink.one }, { name: 'a point', shape: 'circle', c: ink.point }, { name: 'another point with the same pixel', shape: 'circle', c: ink.point, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function FramesFigure() {
  return <Figure id="cg-frames">
    <Canvas label="The room from the side. The room's axes start at its corner: Y goes into the room, Z goes up. The camera stands at Y 0.5, Z 1.2; its own Z axis points into the room and its Y axis points down. The parcel corner is at Y 2.5, Z 1.45 in the room, and 2 metres ahead and 0.25 metres up for the camera." max={330} height={E => 58 + (E - 34) / 2.95 * 1.6}>
      {E => { const m = (E - 34) / 2.95, y0 = 24 + 1.6 * m, X = v => 18 + v * m, Y = v => y0 - v * m;
        return <g>
          <L c={ink.world} sw={2} p={[[X(0), Y(0)], [X(2.9), Y(0)]]} /><L c={ink.world} sw={2} p={[[X(0), Y(0)], [X(0), Y(1.65)]]} />
          <T x={X(2.9)} y={Y(0) + 14} a="end" c={ink.world}>room Y</T><T x={X(0) + 5} y={Y(1.65) + 6} a="start" c={ink.world}>room Z</T>
          <L c={ink.world} sw={1.8} dash="5 3" p={[[X(0), Y(0)], [X(0.47), Y(1.13)]]} /><T x={X(0.2) + 6} y={Y(0.22)} a="start" c={ink.world}>camera position</T>
          <L c={ink.one} sw={2.2} p={[[X(0.5), Y(1.2)], [X(1.15), Y(1.2)]]} /><L c={ink.one} sw={2.2} p={[[X(0.5), Y(1.2)], [X(0.5), Y(0.62)]]} />
          <T x={X(1.15) + 4} y={Y(1.2) + 11} a="start" c={ink.one}>camera Z</T><T x={X(0.5) + 6} y={Y(0.72)} a="start" c={ink.one}>camera Y</T>
          <L plain c={ink.axis} sw={1.2} dash="3 3" p={[[X(1.2), Y(1.225)], [X(2.5), Y(1.45)]]} />
          <R x={X(2.5)} y={Y(1.45)} w={X(2.75) - X(2.5)} h={Y(1.0) - Y(1.45)} r={0} c={ink.world} fill="#2a2335" />
          <Mark x={X(2.5)} y={Y(1.45)} c={ink.point} size={4} /><Mark x={X(0.5)} y={Y(1.2)} c={ink.one} size={4.4} />
          <T x={X(2.5)} y={Y(1.45) - 9} c={ink.text}>corner</T>
          <T x={X(0)} y={Y(0) + 28} a="start" c={ink.neutral}>Both X axes point out of the page.</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const LENSES = [[-0.25, 'barrel', 'k₁ = −0.25'], [0, 'no bending', 'k₁ = 0'], [0.25, 'pincushion', 'k₁ = 0.25']];
export function LensFigure() {
  const step = Array.from({ length: 33 }, (_, i) => -1 + i / 16);
  return <Figure id="cg-lens">
    <Canvas label="The same straight grid through three lenses. With k1 negative the lines bow outwards like a barrel. With k1 zero they stay straight. With k1 positive they bow inwards like a pincushion. The middle of the picture hardly changes." max={420} height={E => (E - 16) / 3 * 0.86 + 32}>
      {E => { const w = (E - 16) / 3, h = w * 0.86;
        return <g>{LENSES.map(([k, name, value], i) => { const cx = i * (w + 8) + w / 2, s = w / 2 / 1.02, at = (a, b) => { const [x, y] = bend([a * 0.8, b * 0.6], [k, 0]); return [cx + x * s, h / 2 + y * s]; };
          return <g key={name}>{[-1, -0.5, 0, 0.5, 1].map(line => <g key={line}><L plain c={ink.one} sw={1.5} p={step.map(q => at(q, line))} /><L plain c={ink.one} sw={1.5} p={step.map(q => at(line, q))} /></g>)}
            <T x={cx} y={h + 12} c={ink.neutral}>{name}</T><T x={cx} y={h + 26} c={ink.one}>{value}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function BoardFigure() {
  const { data, error } = useSaved('board-view.json');
  if (!data) return <Waiting error={error} what="board picture" />;
  const board = (E, x, y, w) => { const s = w / 10;
    return <g>{Array.from({ length: 70 }, (_, i) => [i % 10, Math.floor(i / 10)]).filter(([a, b]) => (a + b) % 2 === 0).map(([a, b]) => <R key={`${a}-${b}`} x={x + a * s} y={y + b * s} w={s} h={s} r={0} sw={0} c="none" fill="#4b4456" />)}
      <R x={x} y={y} w={10 * s} h={7 * s} r={0} c={ink.world} />
      {Array.from({ length: 54 }, (_, i) => <Dot key={i} x={x + (1 + i % 9) * s} y={y + (1 + Math.floor(i / 9)) * s} r={2} c={ink.world} o={1} />)}</g>; };
  const picture = (x, y, w) => { const s = w / WIDTH;
    return <g><Photo x={x} y={y} w={w} h={w * 0.75} file="board-view.png" /><R x={x} y={y} w={w} h={w * 0.75} r={0} c={ink.one} />{data.corners.map(([u, v], i) => <Dot key={i} x={x + (u + 0.5) * s} y={y + (v + 0.5) * s} r={2} c={ink.one} o={1} />)}</g>; };
  const wide = E => E > 330;
  return <Figure id="cg-board">
    <Canvas label="Left or first: the flat board, 9 by 6 inner corners, 25 millimetres apart. Right or second: one picture of it, tilted, with the same 54 corners found in the picture. The matrix H carries each board corner to its pixel." max={440} height={E => (wide(E) ? (E * 0.55) * 0.75 + 18 : 14 + 126 + 32 + E * 0.75 + 2)}>
      {E => (wide(E)
        ? <g><T x={0} y={10} a="start" c={ink.world}>board, metres</T>{board(E, 1, 30, E * 0.34)}<T x={E * 0.395} y={72} c={ink.text}>H</T><L c={ink.text} p={[[E * 0.36, 80], [E * 0.43, 80]]} /><T x={E * 0.445} y={10} a="start" c={ink.one}>picture, pixels</T>{picture(E * 0.445, 16, E * 0.55)}</g>
        : <g><T x={0} y={10} a="start" c={ink.world}>board, metres</T>{board(E, 1, 14, 180)}<L c={ink.text} p={[[196, 126], [196, 160]]} /><T x={206} y={146} a="start" c={ink.text}>H</T><T x={0} y={164} a="start" c={ink.one}>picture, pixels</T>{picture(1, 171, E - 2)}</g>)}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function CalibrationsFigure() {
  const { data, error } = useSaved('two-calibrations.json');
  if (!data) return <Waiting error={error} what="two calibrations" />;
  const sets = [['nearly flat', 'nearly flat boards'], ['tilted', 'tilted boards']], big = 60, wide = E => E > 330;
  return <Figure id="cg-two-calibrations">
    <Canvas label={`Leftover errors of two calibrations, drawn ${big} times too long. Both pictures show short arrows in every direction. Nearly flat boards: error ${data['nearly flat'].fit} pixels, focal length ${data['nearly flat'].f}. Tilted boards: error ${data.tilted.fit} pixels, focal length ${data.tilted.f}. The true focal length is 800.`} max={480} height={E => (wide(E) ? (E - 12) / 2 * 0.75 + 46 : 2 * (E * 0.75 + 46))}>
      {E => { const w = wide(E) ? (E - 12) / 2 : E;
        return <g>{sets.map(([id, name], i) => { const x = wide(E) ? i * (w + 12) : 0, y = wide(E) ? 0 : i * (w * 0.75 + 46), set = data[id];
          return <g key={id}><T x={x + 1} y={y + 10} a="start" c={ink.text}>{name}</T>
            <Frame x={x} y={y + 15} w={w} c={ink.one}>{(X, Y, s) => set.corners.map(([u, v], j) => <L key={j} plain c={ink.bad} sw={1} p={[[X(u), Y(v)], [X(u) + set.errors[j][0] * big * s, Y(v) + set.errors[j][1] * big * s]]} />)}</Frame>
            <T x={x + 1} y={y + 15 + w * 0.75 + 13} a="start" c={ink.neutral}>{`RMS ${set.fit.toFixed(3)} px`}</T><T x={x + w - 1} y={y + 15 + w * 0.75 + 13} a="end" c={ink.one}>{`f = ${set.f.toFixed(1)}`}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: `error at one corner, drawn ${big} times too long`, line: true, c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

const meet = ([a, b], [c, d]) => { // where line a-b meets line c-d
  const x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = d[0] - c[0], y2 = d[1] - c[1], s = ((c[0] - a[0]) * y2 - (c[1] - a[1]) * x2) / (x1 * y2 - y1 * x2);
  return [a[0] + s * x1, a[1] + s * y1];
};
export function EpipolarFigure() {
  return <Figure id="cg-epipolar">
    <Canvas label="Two camera centres joined by the baseline, and a point in space: three corners of a triangle that lies in one plane. Camera 1 sees the point along one ray. Three possible points on that ray are seen by camera 2 at three places, all on one line, where the plane cuts picture 2. The line runs on to the epipole, where the baseline meets the plane of picture 2." max={300} height={190}>
      {E => { const m = E / 236, at = ([x, y]) => [x * m, y], one = at([18, 158]), two = at([218, 158]), end = at([142, 12]), on = s => [one[0] + s * (end[0] - one[0]), one[1] + s * (end[1] - one[1])];
        const points = [0.45, 0.65, 0.9].map(on), line = [at([152.9, 43]), at([186, 158])], images = points.map(p => meet([two, p], line)), mine = meet([one, end], [at([40, 90]), at([62, 158])]);
        const quad1 = [[34, 82], [70, 74], [80, 124], [44, 132]].map(at), quad2 = [[131, 34], [178, 44], [202, 152], [155, 142]].map(at);
        return <g>
          <L plain close c="none" sw={0} fill={ink.world} o={0.13} p={[one, two, points[2]]} />
          <L plain close c={ink.one} sw={1.5} fill={ink.one} o={0.1} p={quad1} /><L plain close c={ink.two} sw={1.5} fill={ink.two} o={0.1} p={quad2} />
          <L plain c={ink.one} sw={1.8} p={[one, on(1.03)]} />
          {points.map((p, i) => <L key={i} plain c={ink.two} sw={1.1} dash="4 3" p={[two, p]} />)}
          <L plain c={ink.neutral} sw={1.4} p={[one, two]} />
          <L plain c={ink.two} sw={2.6} p={[line[0], line[1]]} />
          {points.map((p, i) => <Mark key={i} x={p[0]} y={p[1]} c={ink.point} size={3.6} />)}
          {images.map((p, i) => <Mark key={i} x={p[0]} y={p[1]} c={ink.two} size={2.8} />)}
          <Mark x={mine[0]} y={mine[1]} c={ink.one} size={3} /><Mark x={line[1][0]} y={line[1][1]} shape="diamond" c={ink.two} size={3} />
          <Mark x={one[0]} y={one[1]} c={ink.one} size={4.4} /><Mark x={two[0]} y={two[1]} c={ink.two} size={4.4} />
          <T x={2} y={176} a="start" c={ink.one}>camera 1</T><T x={E - 2} y={176} a="end" c={ink.two}>camera 2</T><T x={E * 0.44} y={176} c={ink.neutral}>baseline</T>
          <T x={2} y={68} a="start" c={ink.one}>picture 1</T><T x={E - 2} y={34} a="end" c={ink.two}>picture 2</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'possible points on one ray', shape: 'circle', c: ink.point }, { name: 'their images, all on the epipolar line', shape: 'circle', c: ink.two }, { name: 'epipole', shape: 'diamond', c: ink.two }, { name: 'epipolar plane', shape: 'square', c: ink.world }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

const MATCHES = [[[110, 80], 2.6], [[250, 400], 1.8], [[330, 170], 5], [[440, 290], 2.2]], SHAPES = ['circle', 'square', 'triangle', 'diamond'];
export function RowsFigure() {
  const pair = second(-6), { R1, R2 } = rectifying(pair), wide = E => E > 330;
  const before = MATCHES.map(([uv, Z]) => { const ray = direction(uv); return { one: uv, two: inSecond(pair, ray, Z), line: insidePicture(epipolarLine(pair, uv)) }; });
  const after = before.map(({ one, two }) => { const a = turned(one, R1), b = turned(two, R2); return { one: a, two: b, line: [[-0.5, b[1]], [639.5, b[1]]] }; });
  const panel = (rows, x, y, w, name) => { const s = (w - 6) / 2;
    return <g key={name}><T x={x} y={y + 10} a="start" c={ink.text}>{name}</T>
      <Frame x={x} y={y + 15} w={s} c={ink.one}>{(X, Y) => rows.map(({ one }, i) => <Mark key={i} x={X(one[0])} y={Y(one[1])} shape={SHAPES[i]} c={ink.one} size={3} />)}</Frame>
      <Frame x={x + s + 6} y={y + 15} w={s} c={ink.two}>{(X, Y) => rows.map(({ two, line }, i) => <g key={i}>{line && <L plain c={ink.two} sw={1.2} p={line.map(([a, b]) => [X(a), Y(b)])} />}<Mark x={X(two[0])} y={Y(two[1])} shape={SHAPES[i]} c={ink.two} size={3} /></g>)}</Frame></g>; };
  const h = w => 15 + (w - 6) / 2 * 0.75;
  return <Figure id="cg-rows">
    <Canvas label="Four matches before and after rectification. Before, their epipolar lines in picture 2 slope and the matches sit on different rows. After, every line is a row, and each match is on the same row in both pictures, further to the left in picture 2." max={480} height={E => (wide(E) ? h((E - 14) / 2) + 2 : 2 * h(E) + 16)}>
      {E => { const w = wide(E) ? (E - 14) / 2 : E; return <g>{panel(before, 0, 0, w, 'as photographed')}{panel(after, wide(E) ? w + 14 : 0, wide(E) ? 0 : h(E) + 14, w, 'after rectification')}</g>; }}
    </Canvas>
    <Key items={[{ name: 'picture 1', shape: 'square', hollow: true, c: ink.one }, { name: 'picture 2, with epipolar lines', shape: 'square', hollow: true, c: ink.two }]} />
  </Figure>;
}

export function DisparityFigure() {
  return <Figure id="cg-disparity">
    <Canvas label="From above: two cameras side by side, a baseline b apart, look at one point at depth Z. The two rays cross the image plane closer together than the cameras are, by the disparity d. The triangle from the point to the image plane has the shape of the triangle from the point to the cameras: its base is b minus d and its height Z minus f. A strip under the drawing splits b into d and b minus d." max={300} height={208}>
      {E => { const y = 128, one = [E * 0.3, y], two = [E * 0.7, y], p = [E * 0.57, 14], f = 38, cut = c => c[0] + f / (y - p[1]) * (p[0] - c[0]);
        return <g>
          <L plain close c="none" sw={0} fill={ink.world} o={0.16} p={[p, one, two]} />
          <L plain c={ink.axis} sw={1.2} dash="4 3" p={[[one[0], y], [one[0], y - f - 12]]} /><L plain c={ink.axis} sw={1.2} dash="4 3" p={[[two[0], y], [two[0], y - f - 12]]} />
          <L plain close c="none" sw={0} fill={ink.world} o={0.22} p={[p, [cut(one), y - f], [cut(two), y - f]]} /><L plain c={ink.neutral} sw={1.2} p={[[E * 0.2, y - f], [E * 0.8, y - f]]} />
          <L plain c={ink.one} sw={1.8} p={[one, p]} /><L plain c={ink.two} sw={1.8} p={[two, p]} />
          <L plain c={ink.one} sw={4} p={[[one[0], y - f], [cut(one), y - f]]} /><L plain c={ink.two} sw={4} p={[[cut(two), y - f], [two[0], y - f]]} /><L plain c={ink.world} sw={4} p={[[cut(one), y - f], [cut(two), y - f]]} />
          {(() => { const a = cut(one) - one[0], d = a + two[0] - cut(two), s = y + 46; return <g><L plain c={ink.one} sw={4} p={[[one[0], s], [one[0] + a, s]]} /><L plain c={ink.two} sw={4} p={[[one[0] + a, s], [one[0] + d, s]]} /><L plain c={ink.world} sw={4} p={[[one[0] + d, s], [two[0], s]]} /><T x={one[0] + d / 2} y={s + 17} c={ink.text}>d</T><T x={(one[0] + d + two[0]) / 2} y={s + 17} c={ink.world}>b − d</T></g>; })()}
          <Span p={[one[0], y + 12]} q={[two[0], y + 12]} c={ink.text} /><T x={E / 2} y={y + 27} c={ink.text}>b</T>
          <Span p={[E * 0.87, p[1]]} q={[E * 0.87, y]} c={ink.world} /><T x={E * 0.87 + 7} y={66} a="start" c={ink.world}>Z</T>
          <Span p={[E * 0.13, p[1]]} q={[E * 0.13, y - f]} c={ink.world} /><T x={E * 0.13 + 7} y={(p[1] + y - f) / 2 + 3} a="start" c={ink.world}>Z − f</T>
          <Span p={[E * 0.13, y - f]} q={[E * 0.13, y]} /><T x={E * 0.13 - 6} y={y - f / 2 + 3} a="end">f</T>
          <Mark x={p[0]} y={p[1]} c={ink.point} size={4} /><Mark x={one[0]} y={y} c={ink.one} size={4} /><Mark x={two[0]} y={y} c={ink.two} size={4} />
          <T x={one[0] - 8} y={y + 14} a="end" c={ink.one}>1</T><T x={two[0] + 8} y={y + 14} a="start" c={ink.two}>2</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'shift of the point in picture 1', line: true, c: ink.one }, { name: 'shift in picture 2, the other way; together they make d', line: true, c: ink.two }, { name: 'base of the small triangle', line: true, c: ink.world }]} />
  </Figure>;
}

export function StepsFigure() {
  const curve = Array.from({ length: 90 }, (_, i) => 4 + i * 0.52);
  return <Figure id="cg-steps">
    <Canvas label="Depth against disparity, Z = 96 divided by d. The curve is steep at small disparities. One pixel either way at 24 pixels covers 3.84 to 4.17 metres. One pixel either way at 6 pixels covers 13.7 to 19.2 metres." max={340} height={196}>
      {E => { const b = box(0, 50, 0, 25, 30, E - 6, 8, 158);
        return <g>
          {[[24, ink.one], [6, ink.bad]].map(([d, c]) => <g key={d}><L plain close c="none" sw={0} fill={c} o={0.3} p={[[b.X(d - 1), b.bottom], [b.X(d - 1), b.Y(96 / (d - 1))], [b.X(d), b.Y(96 / d)], [b.X(d + 1), b.Y(96 / (d + 1))], [b.X(d + 1), b.bottom]]} />
            <L plain close c="none" sw={0} fill={c} o={0.3} p={[[b.left, b.Y(96 / (d - 1))], [b.X(d - 1), b.Y(96 / (d - 1))], [b.X(d), b.Y(96 / d)], [b.X(d + 1), b.Y(96 / (d + 1))], [b.left, b.Y(96 / (d + 1))]]} /></g>)}
          <L plain c={ink.text} sw={2} p={curve.map(d => [b.X(d), b.Y(96 / d)])} />
          <L plain c={ink.axis} sw={1} p={[[b.left, b.top], [b.left, b.bottom]]} />
          {[0, 5, 10, 15, 20].map(z => <T key={z} x={b.left - 5} y={b.Y(z) + 3.5} a="end" c={ink.muted}>{z}</T>)}
          <T x={b.X(8.5)} y={b.Y(17.5)} a="start" c={ink.bad}>13.7 to 19.2 m</T><T x={b.X(25)} y={b.Y(7.2)} a="start" c={ink.one}>3.84 to 4.17 m</T>
          <T x={b.right} y={18} a="end" c={ink.neutral}>depth Z, metres</T>
          <Axis b={b} ticks={[0, 6, 12, 24, 48]} label="disparity d, pixels" />
        </g>; }}
    </Canvas>
  </Figure>;
}

export function ReadBackFigure() {
  const steps = [['pixel to fill', '(400, 200), straightened picture', ink.two], ['ray of that pixel', 'undo K', ink.neutral], ['same ray, old camera axes', 'undo the turn', ink.neutral], ['bent ray', 'apply the lens', ink.neutral], ['pixel to read', '(271.52, 196.05), photograph', ink.one]];
  return <Figure id="cg-read-back">
    <Canvas label="How one pixel of the straightened picture is filled. Pixel (400, 200) becomes a ray, the ray is turned back to the old camera axes, bent by the lens, and turned into pixel (271.52, 196.05) of the photograph, whose colour is copied." max={260} height={steps.length * 44 - 8}>
      {E => <g>{steps.map(([name, how, c], i) => <g key={name}><R x={1} y={i * 44 + 1} w={E - 2} h={31} c={c} fill={ink.fill} /><T x={E / 2} y={i * 44 + 14} c={c === ink.neutral ? ink.text : c}>{name}</T><T x={E / 2} y={i * 44 + 27} c={ink.muted}>{how}</T>{i > 0 && <L c={ink.line} p={[[E / 2, i * 44 - 12], [E / 2, i * 44]]} head={4.5} />}</g>)}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function ParabolaFigure() {
  const costs = [[11, 9], [12, 4], [13, 6]], a = 3.5, low = 12 + 1.5 / 7, base = 4 - a * (low - 12) ** 2;
  return <Figure id="cg-parabola">
    <Canvas label="Three costs, 9, 4 and 6, at shifts 11, 12 and 13, with a parabola through them. Its lowest point is at shift 12.21." max={280} height={136}>
      {E => { const b = box(10.6, 13.4, 0, 11, 12, E - 12, 6, 104);
        return <g>
          <L plain c={ink.two} sw={2} p={Array.from({ length: 41 }, (_, i) => 10.98 + i * 0.052).map(d => [b.X(d), b.Y(base + a * (d - low) ** 2)])} />
          <L plain c={ink.point} sw={1.4} dash="4 3" p={[[b.X(low), b.Y(base)], [b.X(low), b.bottom]]} />
          {costs.map(([d, c]) => <Mark key={d} x={b.X(d)} y={b.Y(c)} c={ink.one} size={3.8} />)}
          <T x={b.X(11) + 9} y={b.Y(9) + 3} a="start" c={ink.one}>9</T><T x={b.X(12) - 4} y={b.Y(4) + 17} c={ink.one}>4</T><T x={b.X(13) - 9} y={b.Y(6) - 3} a="end" c={ink.one}>6</T>
          <T x={b.X(low) + 5} y={b.Y(1.1)} a="start" c={ink.text}>12.21</T>
          <Axis b={b} ticks={[11, 12, 13]} label="shift d" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'cost at a whole shift', shape: 'circle', c: ink.one }, { name: 'parabola through the three', line: true, c: ink.two }]} />
  </Figure>;
}


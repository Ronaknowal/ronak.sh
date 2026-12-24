import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Clip, Dot, Figure, Frame, Key, L, Mark, R, T, Waiting, files, ink, num, usePicture, useSaved, useUnits } from './VisualSlamShared.jsx';
import { align } from '../../../data/visual-slam-models.js';

/* Drawings of the visual SLAM lesson. */

function Photo({ x, y, w, h, src }) {
  const k = useUnits();
  return <image href={src} x={k(x)} y={k(y)} width={k(w)} height={k(h)} preserveAspectRatio="none" />;
}
function Patch({ x, y, w, values, width }) {
  const k = useUnits(), href = usePicture(values, width);
  return <image href={href} x={k(x)} y={k(y)} width={k(w)} height={k(w)} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />;
}
/** A camera from above: a small triangle that opens the way it looks. `ahead` is a unit vector on the page. */
export function Eye({ x, y, ahead, c, size = 9, hollow = false }) {
  const [a, b] = ahead, side = [-b, a], p = (u, v) => [x + size * (u * a + v * side[0]), y + size * (u * b + v * side[1])];
  return <L plain close c={c} fill={hollow ? ink.ground : c} o={hollow ? 1 : 0.55} sw={1.6} p={[p(0, 0), p(1, 0.55), p(1, -0.55)]} />;
}

/* ------------------------------------------------------------ section 1 */

/** Scale and page functions for one lap seen from above. */
const plan = (lap, E) => { const m = (E - 4) / lap.room[0]; return { m, h: lap.room[1] * m, X: v => 2 + v * m, Y: v => 2 + (lap.room[1] - v) * m }; };
const Room = ({ lap, p }) => <g><R x={2} y={2} w={lap.room[0] * p.m} h={p.h} r={0} c={ink.world} sw={2} />
  {lap.boxes.map(([x, y, w, d], i) => <R key={i} x={p.X(x)} y={p.Y(y + d)} w={w * p.m} h={d * p.m} r={0} c={ink.world} fill="#2a2335" sw={1.2} />)}</g>;

export function RoomFigure() {
  const { data, error } = useSaved('laps.json');
  if (!data) return <Waiting error={error} what="room" />;
  const lap = data[0], P = lap.truth, centre = lap.room.map(v => v / 2);
  const out = k => { const a = P[Math.max(k - 1, 0)], v = [P[k][0] - centre[0], P[k][1] - centre[1]], n = Math.hypot(...v); return a && [v[0] / n, -v[1] / n]; };
  return <Figure id="vs-room">
    <Canvas label={`The made room from above, ${num(lap.room[0], 1)} by ${num(lap.room[1], 1)} metres, with cupboards along the walls. The camera walks once round the middle, looking outwards, and passes its starting point again.`} max={330} height={E => (E - 4) * lap.room[1] / lap.room[0] + 6}>
      {E => { const p = plan(lap, E), at = k => [p.X(P[k][0]), p.Y(P[k][1])], [sx, sy] = at(0), inward = [centre[0] - P[0][0], P[0][1] - centre[1]], n = Math.hypot(...inward);
        return <g><Room lap={lap} p={p} />
          <L plain c={ink.one} sw={2} p={P.map((_, k) => at(k))} />
          {[9, 18, 27, 36, 45, 54, 63].map(k => <Eye key={k} x={at(k)[0]} y={at(k)[1]} ahead={out(k)} c={ink.one} />)}
          <Eye x={sx} y={sy} ahead={out(0)} c={ink.two} size={13} />
          <T x={sx + 30 * inward[0] / n} y={sy + 22 * inward[1] / n + 4} c={ink.two}>start</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'the walk, with some of its 80 pictures', line: true, c: ink.one }, { name: 'walls and cupboards', shape: 'square', c: ink.world }]} />
  </Figure>;
}

/** Two pictures of the room, one under the other when narrow, joined by matches. */
export function StartFigure() {
  const { data, error } = useSaved('room-pair.json');
  if (!data) return <Waiting error={error} what="matches" />;
  return <Figure id="vs-start"><Matches rows={data.map(r => ({ r, c: ink.point }))} first={`${files}room-0.jpg`} second={`${files}room-2.jpg`} names={['picture 0', 'picture 2']} size={[640, 480]}
    label={`Pictures 0 and 2 of the walk: walls pasted with brick, gravel, grass and coffee cup pictures. ${data.length} of the agreeing matches are joined by lines; near points moved further than far ones.`} /></Figure>;
}
function Matches({ rows, first, second, names, size, label }) {
  const wide = E => E > 400;
  return <Canvas label={label} max={620} height={E => (wide(E) ? (E - 10) / 2 * size[1] / size[0] + 18 : 2 * E * size[1] / size[0] + 34)}>
    {E => { const w = wide(E) ? (E - 10) / 2 : E, s = w / size[0], h = size[1] * s, x2 = wide(E) ? w + 10 : 0, y2 = wide(E) ? 15 : h + 31;
      return <g><T x={0} y={10} a="start" c={ink.one}>{names[0]}</T>
        <Photo x={0} y={15} w={w} h={h} src={first} /><Photo x={x2} y={y2} w={w} h={h} src={second} />
        <R x={0} y={15} w={w} h={h} r={0} c={ink.one} /><R x={x2} y={y2} w={w} h={h} r={0} c={ink.two} />
        {rows.map(({ r, c, dash }, i) => <L key={i} plain c={c} sw={1.1} dash={dash} p={[[(r[0] + 0.5) * s, 15 + (r[1] + 0.5) * s], [x2 + (r[2] + 0.5) * s, y2 + (r[3] + 0.5) * s]]} />)}
        {rows.map(({ r, c }, i) => <g key={i}><Dot x={(r[0] + 0.5) * s} y={15 + (r[1] + 0.5) * s} c={c} o={1} /><Dot x={x2 + (r[2] + 0.5) * s} y={y2 + (r[3] + 0.5) * s} c={c} o={1} /></g>)}
        <R x={x2} y={y2 - 15.5} w={names[1].length * 7.6} h={14.5} r={0} c={ink.ground} sw={0} fill={ink.ground} /><T x={x2} y={y2 - 5} a="start" c={ink.two}>{names[1]}</T>
      </g>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ section 2 */

const SHAPES = [['plain', 'any shift looks the same', () => 90], ['edge', 'a shift along it is hidden', (x) => (x < 0 ? 60 : 190)], ['corner', 'every shift shows', (x, y) => (x < 0 && y > 0 ? 190 : 60)]];
export function CornerFigure() {
  return <Figure id="vs-corner">
    <Canvas label="A small window on three places of a picture, and the same window moved a little. On plain grey nothing changes. On an edge, moving along the edge changes nothing. On a corner every move changes the window." max={400} height={E => (E - 16) / 3 + 18}>
      {E => { const w = (E - 16) / 3, k = 16;
        return <g>{SHAPES.map(([name, , grey], i) => { const x = i * (w + 8), values = Array.from({ length: k * k }, (_, j) => grey(j % k - k / 2 + 0.5, Math.floor(j / k) - k / 2 + 0.5));
          return <g key={name}><Patch x={x} y={1} w={w} values={values} width={k} /><R x={x + 0.3 * w} y={1 + 0.22 * w} w={0.4 * w} h={0.4 * w} r={0} c={ink.one} sw={2} /><R x={x + 0.3 * w} y={1 + 0.4 * w} w={0.4 * w} h={0.4 * w} r={0} c={ink.two} sw={2} dash="5 3" /><T x={x + w / 2} y={w + 14}>{name}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'window', line: true, c: ink.one }, { name: 'the same window, moved down', line: true, dash: '5 3', c: ink.two }]} />
  </Figure>;
}

export function DescriptorFigure() {
  const { data, error } = useSaved('descriptor.json');
  if (!data) return <Waiting error={error} what="descriptors" />;
  const wide = E => E > 330, top = Math.max(...data.pictures.flatMap(p => p.numbers));
  const row = (E, p, y, c, name) => { const w = wide(E) ? Math.min(110, (E - 20) / 3) : (E - 12) / 2, a = p.angle * Math.PI / 180, r = w / 3, m = [w / 2, y + 14 + w / 2];
    const corner = (u, v) => [m[0] + r * (u * Math.cos(a) - v * Math.sin(a)), m[1] + r * (u * Math.sin(a) + v * Math.cos(a))];
    const x3 = wide(E) ? 2 * (w + 10) : (E - w) / 2, y3 = wide(E) ? y + 14 : y + w + 34, cell = w / 4;
    return <g key={name}><T x={0} y={y + 10} a="start" c={c}>{name}</T>
      <Patch x={0} y={y + 14} w={w} values={p.raw} width={36} /><L plain close c={c} sw={2} p={[corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)]} /><L c={c} sw={2.4} p={[m, corner(1, 0)]} />
      <Patch x={w + 10} y={y + 14} w={w} values={p.standard} width={24} /><R x={w + 10} y={y + 14} w={w} h={w} r={0} c={c} sw={2} />
      <R x={x3} y={y3} w={w} h={w} r={0} c={c} sw={1.2} />
      {[1, 2, 3].map(i => <g key={i}><L plain c={ink.axis} sw={1} p={[[x3 + i * cell, y3], [x3 + i * cell, y3 + w]]} /><L plain c={ink.axis} sw={1} p={[[x3, y3 + i * cell], [x3 + w, y3 + i * cell]]} /></g>)}
      {p.numbers.map((v, i) => { const q = Math.floor(i / 8), t = i % 8 * Math.PI / 4, cx = x3 + (q % 4 + 0.5) * cell, cy = y3 + (Math.floor(q / 4) + 0.5) * cell, n = v / top * cell * 0.5; return v > 0.06 * top && <L key={i} plain c={c} sw={1.6} p={[[cx, cy], [cx + n * Math.cos(t), cy - n * Math.sin(t)]]} />; })}
    </g>; };
  const high = E => (wide(E) ? Math.min(110, (E - 20) / 3) + 24 : (E - 12) + 52);
  return <Figure id="vs-descriptor">
    <Canvas label={`One spot of the workshop in two photographs. In each: the surroundings with a slanted square along the main direction of the grey level changes, the square turned upright, and its descriptor, 4 by 4 cells with 8 direction strengths each. The two descriptors look alike: distance ${data.nearest}; the next best candidate has ${data.second}.`} max={360} height={E => 2 * high(E)}>
      {E => <g>{row(E, data.pictures[0], 0, ink.one, 'photograph 1')}{row(E, data.pictures[1], high(E), ink.two, 'photograph 2')}</g>}
    </Canvas>
  </Figure>;
}

const VIEWS = { all: ['all', () => true], ratio: ['ratio < 0.8', r => r[4] < 0.8], agree: ['agreeing', r => r[6] === 1] };
export function PairView() {
  const { data, error } = useSaved('pair.json');
  const [view, setView] = useState('all');
  if (!data) return <Waiting error={error} what="matches" />;
  const rows = data.filter(VIEWS[view][1]).map(r => ({ r, c: r[5] ? ink.one : ink.bad, dash: r[5] ? undefined : '4 3' })), right = rows.filter(({ r }) => r[5]).length;
  return <FlowLab id="vs-pair" label="Which matches between two photographs are right?">
    <Matches rows={rows} first="/learn-code/camera-geometry/motorcycle-left.jpg" second={`${files}motorcycle-turned.jpg`} names={['photograph 1', 'photograph 2']} size={[741, 500]} label={`Two photographs of a motorcycle in a workshop, joined by ${rows.length} matches, of which ${right} are right.`} />
    <Key items={[{ name: 'right', line: true, c: ink.one }, { name: 'wrong', line: true, dash: '4 3', c: ink.bad }]} />
    <FlowControls><FlowChoice label="Show" options={Object.entries(VIEWS).map(([k, v]) => [k, v[0]])} value={view} onChange={setView} /></FlowControls>
    <FlowReadout>Of this sample of {data.length} matches, <strong>{rows.length}</strong> are shown: <strong>{right}</strong> right and <strong>{rows.length - right}</strong> wrong.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const LINE = [[1, 1.6], [2, 2], [3, 2.6], [4, 2.9], [5, 3.6], [6, 4], [7, 0.4]];
export function LineFigure() {
  const n = LINE.length, mx = LINE.reduce((s, p) => s + p[0], 0) / n, my = LINE.reduce((s, p) => s + p[1], 0) / n;
  const slope = LINE.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / LINE.reduce((s, p) => s + (p[0] - mx) ** 2, 0), all = x => my + slope * (x - mx), two = x => 1.6 + (x - 1) * (4 - 1.6) / 5;
  return <Figure id="vs-line">
    <Canvas label="Seven points. Six lie near a rising line; the last lies far below it. The least squares line through all seven is pulled almost flat. The line through two good points passes close to six of the seven." max={330} height={132}>
      {E => { const X = v => 10 + (v - 0.5) / 7 * (E - 20), Y = v => 122 - v / 4.8 * 108;
        return <g><L plain close c="none" sw={0} fill={ink.one} o={0.18} p={[[X(0.6), Y(two(0.6) + 0.35)], [X(7.4), Y(two(7.4) + 0.35)], [X(7.4), Y(two(7.4) - 0.35)], [X(0.6), Y(two(0.6) - 0.35)]]} />
          <L plain c={ink.one} sw={2} p={[[X(0.6), Y(two(0.6))], [X(7.4), Y(two(7.4))]]} /><L plain c={ink.bad} sw={2} dash="6 4" p={[[X(0.6), Y(all(0.6))], [X(7.4), Y(all(7.4))]]} />
          {LINE.map(([x, y], i) => <Mark key={i} x={X(x)} y={Y(y)} c={i === 6 ? ink.bad : ink.point} shape={i === 6 ? 'cross' : 'circle'} hollow={i !== 0 && i !== 5 && i !== 6} size={4} />)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the two drawn points', shape: 'circle', c: ink.point }, { name: 'their line; six points inside the band', line: true, c: ink.one }, { name: 'least squares through all seven', line: true, dash: '6 4', c: ink.bad }, { name: 'wrong point', shape: 'cross', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function MissFigure() {
  const wide = E => E > 360;
  const beam = (x, y, w, b, half, c1, c2) => { const z = w * 0.52, reach = 1.32, one = [x + 8, y + b / 2], two = [x + 8, y - b / 2], fan = (from, c) => { const a = Math.atan2(y - from[1], z), at = t => [from[0] + Math.cos(t) * z * reach, from[1] + Math.sin(t) * z * reach]; return <L plain close c={c} sw={1.2} fill={c} o={0.3} p={[from, at(a - half), at(a + half)]} />; };
    return <g>{fan(one, c1)}{fan(two, c2)}<Mark x={x + 8 + z} y={y} c={ink.point} size={2.6} /><Mark x={one[0]} y={one[1]} c={c1} size={4} /><Mark x={two[0]} y={two[1]} c={c2} size={4} /></g>; };
  return <Figure id="vs-miss">
    <Canvas label="Two cameras close together and two cameras far apart look at the same point. Each pixel is a thin beam, not a line. Close together, the beams overlap in a long sliver, so the depth is vague. Far apart, they cross in a small diamond." max={460} height={E => (wide(E) ? 132 : 262)}>
      {E => { const w = wide(E) ? (E - 16) / 2 : E;
        return <g><Clip x={0} y={16} w={w} h={112}>{beam(0, 70, w, 16, 0.035, ink.one, ink.two)}</Clip><T x={0} y={10} a="start">small step</T>
          <g>{wide(E) ? <g><Clip x={w + 16} y={16} w={w} h={112}>{beam(w + 16, 70, w, 92, 0.035, ink.one, ink.two)}</Clip><T x={w + 16} y={10} a="start">large step</T></g> : <g><Clip x={0} y={150} w={w} h={112}>{beam(0, 204, w, 92, 0.035, ink.one, ink.two)}</Clip><T x={0} y={144} a="start">large step</T></g>}</g></g>; }}
    </Canvas>
    <Key items={[{ name: 'camera 1 and the beam of one pixel', shape: 'circle', c: ink.one }, { name: 'camera 2', shape: 'circle', c: ink.two }, { name: 'the point', shape: 'circle', c: ink.point }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function FlatFigure() {
  const wide = E => E > 400;
  const wall = (x, w) => { const m = w / 5.4, X = v => x + w * 0.42 + v * m, Y = v => 128 - v * 28, P = [-1.6, -0.8, 0, 0.8, 1.6].map(v => [v, 3.1 + 0.35 * v]);
    return <g>{P.map((p, i) => <g key={i}><L plain c={ink.one} sw={0.9} p={[[X(0), Y(0)], [X(p[0]), Y(p[1])]]} /><L plain c={ink.two} sw={0.9} p={[[X(1.1), Y(0.2)], [X(p[0]), Y(p[1])]]} /></g>)}
      <L plain c={ink.world} sw={4} p={[[X(-2), Y(2.4)], [X(2.2), Y(3.87)]]} />{P.map((p, i) => <Mark key={i} x={X(p[0])} y={Y(p[1])} c={ink.point} size={2.6} />)}
      <Mark x={X(0)} y={Y(0)} c={ink.one} size={4} /><Mark x={X(1.1)} y={Y(0.2)} c={ink.two} size={4} /></g>; };
  const spin = (x, w) => { const m = w / 5.4, X = v => x + w * 0.42 + v * m, Y = v => 128 - v * 28, P = [[-1.2, 2.1], [-0.35, 3.7], [0.45, 2.6], [1.3, 3.5]];
    return <g>{P.map((p, i) => <g key={i}><L plain c={ink.one} sw={1} p={[[X(0), Y(0)], [X(p[0]), Y(p[1])]]} /><Mark x={X(p[0])} y={Y(p[1])} c={ink.point} size={2.6} /><Mark x={X(p[0] * 0.6)} y={Y(p[1] * 0.6)} c={ink.world} hollow size={2.6} /></g>)}
      <Eye x={X(0)} y={Y(0)} ahead={[-0.3, -0.954]} c={ink.one} size={17} /><Eye x={X(0)} y={Y(0)} ahead={[0.3, -0.954]} c={ink.two} size={17} hollow /></g>; };
  return <Figure id="vs-flat">
    <Canvas label="Two cases from above. First: two cameras look at points that all lie on one wall. Second: one camera turns on the spot; every point could be anywhere on its ray, nearer or further, and both pictures would stay the same." max={520} height={E => (wide(E) ? 136 : 288)}>
      {E => { const w = wide(E) ? (E - 16) / 2 : E;
        return <g><T x={0} y={10} a="start">a flat wall</T>{wall(0, w)}{wide(E) ? <g><T x={w + 16} y={10} a="start">turning on the spot</T>{spin(w + 16, w)}</g> : <g><T x={0} y={162} a="start">turning on the spot</T><Shift y={152}>{spin(0, w)}</Shift></g>}</g>; }}
    </Canvas>
    <Key items={[{ name: 'first camera', shape: 'circle', c: ink.one }, { name: 'second camera', shape: 'circle', c: ink.two }, { name: 'point', shape: 'circle', c: ink.point }, { name: 'another place with the same pixels', shape: 'circle', hollow: true, c: ink.world }]} />
  </Figure>;
}
function Shift({ y, children }) { const k = useUnits(); return <g transform={`translate(0 ${k(y)})`}>{children}</g>; }

/* ------------------------------------------------------------ section 7 */

const MAP = [[-0.75, -0.5, 3.2], [0.1, -0.75, 4], [0.95, -0.35, 3.1], [-0.55, 0.45, 2.8], [0.4, 0.5, 3.4], [1.15, 0.6, 4.2]];
const seenFrom = ([X, Y, Z], C, left) => { const a = left * Math.PI / 180, x = X - C[0], z = Z - C[1]; return [800 * (Math.cos(a) * x + Math.sin(a) * z) / (Math.cos(a) * z - Math.sin(a) * x) + 319.5, 800 * Y / (Math.cos(a) * z - Math.sin(a) * x) + 239.5]; };
export function PlaceFigure() {
  const wide = E => E > 400;
  return <Figure id="vs-place">
    <Canvas label="Six known points of the map from above, and a new picture that shows them. With a guessed position the points should appear at the rings; they were found at the crosses. The arrows between them are the residuals that the pose must shrink." max={560} height={E => (wide(E) ? (E - 14) * 0.56 * 0.75 + 18 : 124 + E * 0.75 + 22)}>
      {E => { const w = wide(E) ? (E - 14) * 0.44 : E, H = wide(E) ? (E - 14) * 0.56 * 0.75 : 100, m = Math.min(w / 3.2, (H - 8) / 4.5), X = v => w / 2 + v * m, Y = v => 12 + H - v * m, x2 = wide(E) ? w + 14 : 0, y2 = wide(E) ? 0 : 122, pw = wide(E) ? E - w - 14 : E;
        return <g><T x={0} y={10} a="start" c={ink.world}>map, from above</T>
          <Eye x={X(0.22)} y={Y(0.05)} ahead={[-Math.sin(0.0524), -Math.cos(0.0524)]} c={ink.two} size={14} />{MAP.map((p, i) => <Mark key={i} x={X(p[0])} y={Y(p[2])} c={ink.point} size={3} />)}
          <T x={x2} y={y2 + 10} a="start" c={ink.two}>new picture</T>
          <Frame x={x2} y={y2 + 15} w={pw} c={ink.two}>{(U, V) => MAP.map((p, i) => { const g = seenFrom(p, [0.22, 0.05], 3), f = seenFrom(p, [0.38, 0.25], 1); return <g key={i}><L c={ink.bad} sw={2} head={5} p={[[U(f[0]), V(f[1])], [U(g[0]), V(g[1])]]} /><Mark x={U(f[0])} y={V(f[1])} shape="cross" c={ink.two} size={3.2} /><Mark x={U(g[0])} y={V(g[1])} hollow c={ink.point} size={3.6} /></g>; })}</Frame></g>; }}
    </Canvas>
    <Key items={[{ name: 'where a point was found', shape: 'cross', c: ink.two }, { name: 'where the guessed pose puts it', shape: 'circle', hollow: true, c: ink.point }, { name: 'residual e', line: true, c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function SlopesFigure() {
  const filled = (r, c) => { const cam = Math.floor(r / 5), pt = r % 5; return c < 5 ? (cam === 1 && c === 0) || (cam === 2 && (c === 1 || c === 2)) || (cam === 3 && c > 2) : Math.floor((c - 5) / 2) === pt; };
  return <Figure id="vs-slopes">
    <Canvas label="The table of slopes for 4 cameras and 5 points: 20 rows, one per pixel, and 15 columns, one per unknown. Each row is filled only under its own camera and its own point. Camera 1 is fixed and has no columns." max={300} height={E => 32 + 20 * Math.min(9, (E - 66) / 15 * 0.7) + 6}>
      {E => { const x0 = 62, w = (E - x0 - 2) / 15, h = Math.min(9, w * 0.7), y0 = 30;
        return <g><T x={x0 + 2.5 * w} y={11} c={ink.two}>cameras</T><T x={x0 + 10 * w} y={11} c={ink.world}>points</T>
          {[1, 2, 3, 4, 5].map(k => <T key={k} x={x0 + (4 + 2 * k) * w} y={24} c={ink.world}>{k}</T>)}<T x={x0 + 0.5 * w} y={24} c={ink.two}>2</T><T x={x0 + 2 * w} y={24} c={ink.two}>3</T><T x={x0 + 4 * w} y={24} c={ink.two}>4</T>
          {Array.from({ length: 300 }, (_, i) => [Math.floor(i / 15), i % 15]).map(([r, c]) => <R key={`${r}-${c}`} x={x0 + c * w} y={y0 + r * h} w={w} h={h} r={0} c={ink.ground} sw={0.8} fill={filled(r, c) ? (c < 5 ? ink.two : ink.world) : '#1d1b18'} />)}
          {[0, 1, 2, 3].map(k => <g key={k}><T x={x0 - 6} y={y0 + (5 * k + 2.5) * h + 3.5} a="end">{`camera ${k + 1}`}</T>{k > 0 && <L plain c={ink.line} sw={1} p={[[x0, y0 + 5 * k * h], [E - 2, y0 + 5 * k * h]]} />}</g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

const TRUE5 = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], FOUND5 = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [0.9, 1]];
export function AlignFigure() {
  const wide = E => E > 330, ways = [['as reported', FOUND5], ['rigid', align(FOUND5, TRUE5, false).path], ['with scale', align(FOUND5, TRUE5, true).path]];
  const rms = P => Math.sqrt(P.reduce((s, p, i) => s + (p[0] - TRUE5[i][0]) ** 2 + (p[1] - TRUE5[i][1]) ** 2, 0) / 5);
  return <Figure id="vs-align">
    <Canvas label="Five true positions and five found ones, compared three times: as reported, after a rigid alignment, and after an alignment with scale. The lines between matching positions shrink from 0.97 to 0.58 to 0.06 metres RMS." max={480} height={E => (wide(E) ? (E - 24) / 3 + 40 : 3 * (Math.min(E, 190) * 0.75 + 44))}>
      {E => <g>{ways.map(([name, P], i) => { const w = wide(E) ? (E - 24) / 3 : Math.min(E, 190), x = wide(E) ? i * (w + 12) : 0, y = wide(E) ? 0 : i * (w * 0.75 + 44), s = w / (wide(E) ? 2.8 : 3.4), X = v => x + 0.45 * s + v * s, Y = v => y + 22 + 2.25 * s - v * s;
        return <g key={name}><T x={x} y={y + 10} a="start">{`${name}: ${num(rms(P), 2)} m`}</T>
          {P.map((p, j) => <L key={j} plain c={ink.bad} sw={1.6} p={[[X(p[0]), Y(p[1])], [X(TRUE5[j][0]), Y(TRUE5[j][1])]]} />)}
          <L plain c={ink.world} sw={1.6} dash="5 3" p={TRUE5.map(p => [X(p[0]), Y(p[1])])} /><L plain c={ink.one} sw={2} p={P.map(p => [X(p[0]), Y(p[1])])} />
          {TRUE5.map((p, j) => <Mark key={j} x={X(p[0])} y={Y(p[1])} c={ink.world} hollow size={3.6} />)}{P.map((p, j) => <Mark key={j} x={X(p[0])} y={Y(p[1])} c={ink.one} size={2.6} />)}</g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'true positions', shape: 'circle', hollow: true, c: ink.world }, { name: 'found positions', shape: 'circle', c: ink.one }, { name: 'difference', line: true, c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

const WAYS = [['plain', 'never'], ['window', 'last 6']];
export function LapView() {
  const { data, error } = useSaved('laps.json');
  const [which, setWhich] = useState('2'), [way, setWay] = useState('plain');
  if (!data) return <Waiting error={error} what="walks" />;
  const lap = data.find(l => String(l.lap) === which), run = lap[way], mm = v => `${num(1000 * v, 1)} mm`;
  const text = run.lost ? `Lost at picture ${run.lost}.` : `Absolute error before joining ${mm(run.before)}, after ${mm(run.after)}.`;
  return <FlowLab id="vs-laps" label="What does joining the old place change in each of the five walks?">
    <Canvas label={`Walk ${which} from above. ${text}`} max={330} height={E => (E - 4) * lap.room[1] / lap.room[0] + 6}>
      {E => { const p = plan(lap, E), page = P => P.map(([x, y]) => [p.X(x), p.Y(y)]), found = page(run.path), end = found[found.length - 1];
        return <g><Room lap={lap} p={p} /><L plain c={ink.neutral} sw={6} p={page(lap.truth)} />
          <Clip x={0} y={0} w={E} h={p.h + 4}><L plain c={ink.bad} sw={2} dash="6 4" p={found} />{run.joined && <L plain c={ink.one} sw={2} p={page(run.joined)} />}
            <Mark x={end[0]} y={end[1]} shape="cross" c={ink.bad} size={4} /><Mark x={found[0][0]} y={found[0][1]} shape="square" c={ink.bad} size={3.4} /></Clip></g>; }}
    </Canvas>
    <Key items={[{ name: 'true path', line: true, c: ink.neutral }, { name: 'tracked: square start, cross end', line: true, dash: '6 4', c: ink.bad }, { name: 'after joining', line: true, c: ink.one }]} />
    <FlowControls><FlowChoice label="Walk" options={data.map(l => [String(l.lap), String(l.lap)])} value={which} onChange={setWhich} /><FlowChoice label="Adjusting" options={WAYS} value={way} onChange={setWay} /></FlowControls>
    <FlowReadout>{run.lost ? <>Walk {which}: <strong>lost at picture {run.lost}</strong>. Nothing can be joined.</> : <>Walk {which}, aligned with scale: absolute error <strong>{mm(run.before)}</strong> before joining, <strong>{mm(run.after)}</strong> after.</>}</FlowReadout>
  </FlowLab>;
}

import { Canvas, Clip, Figure, Key, L, Mark, Photo, R, C, T, Waiting, files, ink, num, useSaved } from './FlowShared.jsx';

/* Drawings of the optical flow lesson.
 * Frame 1 cyan, frame 2 amber, the exact motion violet, an estimate white, errors coral. */

export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom };
}
export function Axis({ b, ticks, label, y = b.bottom, c = ink.muted }) {
  return <g><L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
    {ticks.map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), y], [b.X(t), y + 3]]} /><T x={b.X(t)} y={y + 14} c={c}>{num(t)}</T></g>)}
    {label && <T x={b.right} y={y + 27} a="end" c={c}>{label}</T>}</g>;
}

const Pictures = ({ id, items }) => <figure className="of-figure" data-figure={id}><div className="of-pictures">
  {items.map(([file, alt, caption]) => <figure key={file}><img src={files + file} width="640" height="480" alt={alt} /><figcaption>{caption}</figcaption></figure>)}
</div></figure>;

/* ------------------------------------------------------------ section 1 */

export function FramesFigure() {
  const { data, error } = useSaved('cup-outline.json');
  // The outline is given in the coffee photograph; moving_scene.py lays it down 45 fine pixels further left and lower.
  const rim = data ? data.cup.map(([x, y]) => [(x - 45) / 4 - 0.5, (y + 45) / 4 - 0.5]) : [];
  const on = (u, v) => rim.reduce((inside, [x1, y1], i) => { const [x0, y0] = rim[(i || rim.length) - 1]; return (y1 > v) !== (y0 > v) && u < x1 + (v - y1) * (x0 - x1) / (y0 - y1) ? !inside : inside; }, false);
  const places = [];
  for (let v = 12; v < 120; v += 16) for (let u = 12; u < 160; u += 16) places.push([u, v]);
  return <><Pictures id="of-frames" items={[
    ['frame1.png', 'Frame 1: a coffee cup lying on small stones, seen from above, left of the middle.', 'Frame 1, I1'],
    ['frame2.png', 'Frame 2: the same picture, but the cup is slightly further right and lower.', 'Frame 2, I2'],
  ]} />
  {!data ? <Waiting error={error} what="outline" /> : <Figure id="of-field"><Canvas label="Frame 1 with the exact flow drawn as arrows. On the cup every arrow points right and a little down, 6 pixels right and 2 down. On the stones every arrow points 1 pixel left. The arrows are drawn twice as long as the motion." max={420} height={E => E * 0.75}>
    {E => { const s = E / 160; return <Clip x={0} y={0} w={E} h={E * 0.75}><Photo x={0} y={0} w={E} h={E * 0.75} file="frame1.png" /><R x={0} y={0} w={E} h={E * 0.75} r={0} c="none" fill="#0a0a0a" o={0.55} />
      {places.map(([u, v]) => { const d = on(u, v) ? [6, 2] : [-1, 0], from = [(u + 0.5) * s, (v + 0.5) * s]; return <g key={`${u}-${v}`}><L c={ink.truth} sw={2} head={d[0] > 0 ? 5 : 3} p={[from, [from[0] + 2 * d[0] * s, from[1] + 2 * d[1] * s]]} /></g>; })}</Clip>; }}
  </Canvas><figcaption>The exact flow on frame 1, for every sixteenth pixel. Arrows are drawn at twice their length.</figcaption></Figure>}</>;
}

export function WorldFigure() {
  return <Figure id="of-world"><Canvas label="Three cases. A plain ball turns, and its picture does not change. The ball rests while the lamp moves, and the shading slides across the picture. A striped pole turns so that its front moves to the left. Its stripes run up to the right, and they seem to climb." max={340} height={126}>
    {E => { const w = E / 3, x = i => w * (i + 0.5), y = 50, stripes = [-1, 0, 1, 2, 3];
      return <g>
        <C x={x(0)} y={y} r={20} c={ink.line} fill="#4b4842" /><L c={ink.truth} sw={2} p={Array.from({ length: 13 }, (_, i) => { const t = (215 + i * 9) * Math.PI / 180; return [x(0) + 28 * Math.cos(t), y + 28 * Math.sin(t)]; })} />
        <C x={x(1)} y={y} r={20} c={ink.line} fill="#4b4842" /><C x={x(1) - 8} y={y - 7} r={5} c="none" fill="#cfc9bd" /><C x={x(1) + 9} y={y - 7} r={4} c="#cfc9bd" fill="none" />
        <Mark x={x(1) - 16} y={y - 34} c={ink.two} size={3.5} /><L c={ink.truth} sw={2} p={[[x(1) - 9, y - 34], [x(1) + 17, y - 34]]} />
        <R x={x(2) - 13} y={y - 24} w={26} h={50} c={ink.line} fill="#4b4842" /><Clip x={x(2) - 13} y={y - 24} w={26} h={50}>{stripes.map(i => <L key={i} plain c="#cfc9bd" sw={6} p={[[x(2) - 14, y - 6 + 17 * i], [x(2) + 14, y - 30 + 17 * i]]} />)}</Clip>
        <L c={ink.truth} sw={2} p={[[x(2) + 15, y - 31], [x(2) - 15, y - 31]]} /><L c={ink.two} sw={2} p={[[x(2) + 21, y + 18], [x(2) + 21, y - 14]]} />
        {['ball turns', 'lamp moves', 'pole turns'].map((t, i) => <T key={t} x={x(i)} y={92} c={ink.truth}>{t}</T>)}
        {['no change', 'shade slides', 'stripes rise'].map((t, i) => <T key={t} x={x(i)} y={108} c={ink.two}>{t}</T>)}
      </g>; }}
  </Canvas><Key items={[{ name: 'what moves in the world', line: true, c: ink.truth }, { name: 'what moves in the picture', line: true, c: ink.two }]} /></Figure>;
}

export function GridFigure() {
  return <Figure id="of-grid"><Canvas label="Two rows of pixels, frame 1 above and frame 2 below. The arrow stored at pixel 2 of frame 1 points to place 3.5 in frame 2. To warp frame 2 back, the value for pixel 2 is read at that same place, between pixels 3 and 4." max={330} height={136}>
    {E => { const s = (E - 8) / 7, X = u => 4 + (u + 0.5) * s, row = (y, c) => [0, 1, 2, 3, 4, 5, 6].map(u => <g key={u}><R x={X(u) - s / 2} y={y} w={s} h={24} r={0} c={c} sw={1.2} /><T x={X(u)} y={y + 16} c={c}>{u}</T></g>);
      return <g><T x={4} y={10} a="start" c={ink.one}>frame 1: arrows live here</T>{row(16, ink.one)}
        <T x={4} y={128} a="start" c={ink.two}>frame 2: they point here</T>{row(90, ink.two)}
        <R x={X(2) - s / 2} y={16} w={s} h={24} r={0} c={ink.point} sw={2.6} /><L c={ink.truth} sw={2.4} p={[[X(2), 41], [X(3.5), 88]]} />
        <L c={ink.point} sw={1.6} dash="4 3" p={[[X(3.5) - 9, 88], [X(2) - 9, 42]]} />
        <T x={X(3.5) + 2} y={62} a="start" c={ink.truth}>dx = 1.5</T><T x={X(2) - 12} y={76} a="end" c={ink.point}>read back</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function SlopeFigure() {
  return <Figure id="of-slope"><Canvas label="Brightness along one row. In frame 1 it rises by 4 grey levels per pixel. In frame 2 the same line has moved half a pixel to the right. At the marked pixel the brightness has therefore fallen by 2." max={330} height={172}>
    {E => { const b = box(0, 4, 96, 116, 30, E - 8, 12, 132), line = d => [[0, 98 - 4 * d], [4, 114 - 4 * d]].map(([u, g]) => [b.X(u), b.Y(g)]);
      return <g><Axis b={b} ticks={[0, 1, 2, 3, 4]} label="place u, in pixels" />{[100, 104, 108, 112].map(g => <T key={g} x={24} y={b.Y(g) + 3} a="end" c={ink.muted}>{g}</T>)}
        <L plain c={ink.one} sw={2.4} p={line(0)} /><L plain c={ink.two} sw={2.4} p={line(0.5)} />
        <L plain c={ink.axis} dash="4 3" sw={1.2} p={[[b.X(2), b.bottom], [b.X(2), b.Y(104)]]} />
        <L c={ink.bad} sw={2} p={[[b.X(2), b.Y(106)], [b.X(2), b.Y(104)]]} head={4} /><L c={ink.truth} sw={2.4} head={4} p={[[b.X(2), b.Y(106)], [b.X(2.5), b.Y(106)]]} />
        <T x={b.X(2) + 5} y={b.Y(103)} a="start" c={ink.bad}>falls by 2</T><T x={b.X(2) - 4} y={b.Y(107.5)} a="end" c={ink.truth}>moved by 0.5</T></g>; }}
  </Canvas><Key items={[{ name: 'frame 1: 4 grey levels per pixel', line: true, c: ink.one }, { name: 'frame 2: the same line, moved', line: true, c: ink.two }]} /></Figure>;
}

export function ConstraintFigure() {
  const n = [Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)], moves = [[0, 1.732], [1, 0], [1.5, -0.866]];
  return <Figure id="of-constraint"><Canvas label="The plane of possible motions, dx to the right and dy downwards. All motions that explain the change at one place lie on one straight line. Three of them are marked: (0, 1.73), (1, 0) and (1.5, −0.87). The shortest arrow from zero to the line is (0.75, 0.43), at a right angle to it." max={280} height={224}>
    {E => { const m = Math.min(46, (E - 40) / 4.6), cx = 24 + 1.1 * m, cy = 92, X = a => cx + a * m, Y = a => cy + a * m, on = t => [0.75 - t * n[1], 0.433 + t * n[0]];
      const place = [[X(0) + 9, Y(1.732) + 11, 'start', '(0, 1.73)'], [X(1) + 9, Y(0) - 6, 'start', '(1, 0)'], [X(1.5) + 9, Y(-0.866) + 3, 'start', '(1.5, −0.87)']];
      return <g><L c={ink.axis} sw={1.2} p={[[X(-1.1), Y(0)], [E - 14, Y(0)]]} /><L c={ink.axis} sw={1.2} p={[[X(0), Y(-1.7)], [X(0), Y(2.4)]]} />
        <T x={E - 2} y={Y(0) + 15} a="end" c={ink.muted}>dx</T><T x={X(0) - 7} y={Y(2.4)} a="end" c={ink.muted}>dy ↓</T>
        <L plain c={ink.two} sw={2.2} p={[on(-1.75), on(1.95)].map(([a, b]) => [X(a), Y(b)])} />
        <L c={ink.point} sw={2.4} p={[[X(0), Y(0)], [X(0.75), Y(0.433)]]} />
        {moves.map(([a, b]) => <Mark key={a} x={X(a)} y={Y(b)} c={ink.truth} size={4} />)}
        {place.map(([x, y, a, t]) => <T key={t} x={x} y={y} a={a} c={ink.truth}>{t}</T>)}
        <T x={X(0.75) + 6} y={Y(0.433) + 13} a="start" c={ink.point}>(0.75, 0.43)</T></g>; }}
  </Canvas><Key items={[{ name: 'every motion that fits', line: true, c: ink.two }, { name: 'three of them', shape: 'circle', c: ink.truth }, { name: 'the shortest one', line: true, c: ink.point }]} /></Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function VotesFigure() {
  const names = ['plain', 'edge', 'corner'];
  const lines = [[], [[62, 0], [60, 3], [64, -3], [61, -1.5]], [[62, 0], [-20, 0], [15, 0], [100, 0], [-55, 0]]];
  return <Figure id="of-votes"><Canvas label="Three planes of possible motions. In a plain window there is no usable line. In a window on an edge all lines are nearly parallel, so one direction stays open. In a window on a corner the lines cross at one place." max={340} height={118}>
    {E => { const w = E / 3, r = Math.min(34, w / 2 - 5); return <g>{names.map((name, i) => { const x = w * (i + 0.5), y = 42;
      return <g key={name}><R x={x - r} y={y - r} w={2 * r} h={2 * r} r={0} c={ink.axis} sw={1.2} /><Clip x={x - r} y={y - r} w={2 * r} h={2 * r}>
        {lines[i].map(([deg, off], j) => { const t = deg * Math.PI / 180, d = [Math.cos(t), Math.sin(t)], p = [x + 6 + off, y + 3]; return <L key={j} plain c={ink.two} sw={1.8} p={[[p[0] - 80 * d[0], p[1] - 80 * d[1]], [p[0] + 80 * d[0], p[1] + 80 * d[1]]]} />; })}</Clip>
        {i === 2 && <Mark x={x + 6} y={y + 3} c={ink.point} size={3.6} />}
        <T x={x} y={92} c={ink.text}>{name}</T><T x={x} y={108} c={ink.muted}>{['no evidence', 'half of it', 'one answer'][i]}</T></g>; })}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function PyramidFigure() {
  const rows = [['quarter size', 0, 1.5], ['half size', 3, 0], ['full size', 6, 0]];
  return <Figure id="of-pyramid"><Canvas label="A motion of 6 pixels seen at three sizes. At quarter size it is 1.5 pixels, short enough to find from zero. Doubled, this starts the half-size search at 3, and doubled again the full-size search at 6." max={330} height={174}>
    {E => { const full = E - 12, left = 6; return <g>{rows.map(([name, start], i) => { const w = full / 2 ** (2 - i), y = 24 + 54 * i, cell = w / 24, x0 = left + 6 * cell;
      return <g key={name}><R x={left} y={y} w={w} h={12} r={0} c={ink.line} fill={ink.fill} /><Mark x={x0} y={y + 6} c={ink.one} size={3} /><Mark x={x0 + 6 * cell} y={y + 6} c={ink.two} size={3} />
        <T x={left} y={y - 7} a="start" c={ink.text}>{name}</T>
        <T x={i === 0 ? left + w + 8 : left} y={i === 0 ? y + 10 : y + 25} a="start" c={ink.point}>{i === 0 ? 'from 0, find 1.5' : `start at ${start}, correct`}</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'place in frame 1', shape: 'circle', c: ink.one }, { name: 'place in frame 2', shape: 'circle', c: ink.two }]} /></Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function GhostFigure() {
  return <Pictures id="of-ghost" items={[
    ['read-back.png', 'Frame 2 read back with the exact flow. The cup is back in its place, but a second copy of its right edge stands beside it.', 'Frame 2 read back with the exact flow'],
    ['hidden.png', 'Frame 1, darkened. White stripes mark the 549 stone pixels that the cup covers in frame 2: a crescent along the right and lower side of the cup.', 'Striped: stones that the cup covers in frame 2'],
  ]} />;
}

export function RoundTripFigure() {
  return <Figure id="of-round-trip"><Canvas label="Two pixels go from frame 1 to frame 2 and back. A visible stone pixel at 130 goes to 129 and returns to 130. A stone pixel at 92 goes to 91, but there the cup now lies; the cup's backward flow carries it to 85, 7 pixels from home." max={330} height={122}>
    {E => { const y1 = 34, y2 = 98, a = E * 0.3, b = E * 0.8, gap = 44; return <g>
      <L plain c={ink.one} sw={2} p={[[4, y1], [E - 4, y1]]} /><L plain c={ink.two} sw={2} p={[[4, y2], [E - 4, y2]]} />
      <T x={4} y={10} a="start" c={ink.one}>frame 1</T><T x={4} y={y2 - 9} a="start" c={ink.two}>frame 2</T>
      <R x={a - 32} y={y2 - 4} w={58} h={8} c={ink.truth} fill="#2a2335" /><T x={a + 6} y={y2 + 18} c={ink.truth}>cup is here</T>
      <L c={ink.one} sw={2} p={[[a + 14, y1 + 4], [a + 7, y2 - 7]]} /><L c={ink.bad} sw={2} p={[[a + 1, y2 - 7], [a + 14 - gap, y1 + 5]]} />
      <Mark x={a + 14} y={y1} c={ink.one} size={3.6} /><T x={a + 14} y={y1 - 9} c={ink.text}>92</T><Mark x={a + 14 - gap} y={y1} shape="cross" c={ink.bad} size={3.4} /><T x={a + 14 - gap} y={y1 - 9} c={ink.bad}>85</T>
      <L c={ink.one} sw={2} p={[[b + 3, y1 + 4], [b - 4, y2 - 5]]} /><L c={ink.point} sw={2} p={[[b - 11, y2 - 5], [b - 4, y1 + 5]]} /><Mark x={b} y={y1} c={ink.one} size={3.6} /><T x={b} y={y1 - 9} c={ink.text}>130</T>
      <T x={b - 4} y={y2 + 18} c={ink.neutral}>stones</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function RaftFigure() {
  return <Figure id="of-raft"><Canvas label="RAFT from top to bottom. Both frames become grids of features. Every cell of the first is compared with every cell of the second, once. Then a loop: read the comparisons around the current estimate, update the state with a GRU, correct the flow, and repeat." max={330} height={272}>
    {E => { const m = E / 2 - 8, w = E - 40, Box = ({ x, y, bw, c, a, b }) => <g><R x={x - bw / 2} y={y} w={bw} h={b ? 34 : 20} c={c} fill={ink.fill} /><T x={x} y={y + 14} c={c}>{a}</T>{b && <T x={x} y={y + 28} c={ink.neutral}>{b}</T>}</g>;
      const l = m - w / 4, r = m + w / 4;
      return <g><Box x={l} y={2} bw={w / 2 - 8} c={ink.one} a="frame 1" b="features F1" /><Box x={r} y={2} bw={w / 2 - 8} c={ink.two} a="frame 2" b="features F2" />
        <L c={ink.line} p={[[l, 38], [l, 54]]} /><L c={ink.line} p={[[r, 38], [r, 54]]} />
        <Box x={m} y={56} bw={w} c={ink.text} a="compare all pairs, once" b="C[v, u, v′, u′], 4 sizes" /><L c={ink.line} p={[[m, 92], [m, 116]]} />
        <R x={6} y={104} w={E - 12} h={146} c={ink.axis} dash="5 4" />
        <Box x={m} y={118} bw={w} c={ink.point} a="look around estimate" /><L c={ink.line} p={[[m, 139], [m, 157]]} />
        <Box x={m} y={159} bw={w} c={ink.point} a="GRU: update a memory" /><L c={ink.line} p={[[m, 180], [m, 198]]} />
        <Box x={m} y={200} bw={w} c={ink.point} a="D ← D + correction" />
        <L c={ink.two} sw={2} p={[[m + w / 2 + 1, 210], [E - 13, 210], [E - 13, 128], [m + w / 2 + 3, 128]]} />
        <T x={m} y={241} c={ink.two}>repeat, same weights</T><T x={m} y={266} c={ink.muted}>start: D = 0 everywhere</T></g>; }}
  </Canvas></Figure>;
}

export function UpdatesFigure() {
  const { data, error } = useSaved('small-raft-results.json');
  if (!data) return <Waiting error={error} what="results" />;
  const runs = data.seeds.map(s => [data.zero.mean, ...s.mean]), top = Math.ceil(data.zero.mean);
  return <Figure id="of-updates"><Canvas label={`Mean end-point error of three small networks after 0 to 16 updates, on 300 pairs made from photographs they never saw. It falls from ${num(data.zero.mean, 2)} pixels to about ${num(data.seeds.reduce((a, s) => a + s.mean[11], 0) / 3, 2)} after 12 updates and stays nearly level. Dashed: tuned DIS at ${num(data.dis.mean, 2)}.`} max={380} height={188}>
    {E => { const b = box(0, 16, 0, top, 20, E - 8, 14, 144); return <g><Axis b={b} ticks={[0, 3, 6, 9, 12, 16]} label="number of updates" />{Array.from({ length: Math.floor(top / 2) + 1 }, (_, i) => 2 * i).map(g => <T key={g} x={14} y={b.Y(g) + 3} a="end" c={ink.muted}>{g}</T>)}
      <L plain c={ink.axis} dash="2 4" sw={1.4} p={[[b.X(6), b.top], [b.X(6), b.bottom]]} /><T x={b.X(6) + 5} y={b.top + 8} a="start" c={ink.muted}>training used 6</T>
      <L plain c={ink.two} dash="6 4" sw={2} p={[[b.left, b.Y(data.dis.mean)], [b.right, b.Y(data.dis.mean)]]} />
      {runs.map((run, i) => <L key={i} plain c={ink.point} sw={1.8} p={run.map((e, k) => [b.X(k), b.Y(e)])} />)}</g>; }}
  </Canvas><Key items={[{ name: 'three small networks: mean error in pixels', line: true, c: ink.point }, { name: 'DIS, tuned, on the same pairs', line: true, dash: '6 4', c: ink.two }]} /></Figure>;
}

/* ------------------------------------------------------------ sections 9 and 10 */

export function SliceFigure() {
  const { data, error } = useSaved('tracks.json');
  if (!data) return <Waiting error={error} what="tracks" />;
  return <><Pictures id="of-clip" items={[
    ['clip-20.png', 'Frame 20: the right part of the cup is behind a vertical brick post.', 'Frame 20: part of the cup is behind the post'],
    ['clip-47.png', 'Frame 47: the cup has come out on the right of the post.', 'Frame 47: the last frame'],
  ].map(([f, a, c]) => [f, a, c])} />
  <Figure id="of-slice"><Canvas label="One row of the clip stacked over time, frame 0 at the top and frame 47 at the bottom. The cup is a slanted band, the post a vertical one. The exact path of one point is a straight slanted line that runs behind the post. The chained track follows it until the post and then stays there. The matched track is lost behind the post and found again afterwards." max={420} height={E => 48 * 3.4 + 30}>
    {E => { const s = E / 200, h = 3.4, X = u => (u + 0.5) * s, Y = t => 4 + (t + 0.5) * h, path = rows => rows.map(([u], t) => [X(u), Y(t)]);
      return <g><Photo x={0} y={4} w={E} h={48 * h} file="slice.png" /><R x={0} y={4} w={E} h={48 * h} r={0} c="none" fill="#0a0a0a" o={0.35} />
        <L plain c={ink.truth} sw={2.6} p={path(data.truth)} /><L plain c={ink.bad} sw={2.6} dash="7 4" p={path(data.chain)} />
        {data.match.map(([u], t) => <Mark key={t} x={X(u)} y={Y(t)} c={ink.point} size={1.4} />)}
        <T x={0} y={48 * h + 20} a="start" c={ink.neutral}>frame 0 on top, 47 below</T></g>; }}
  </Canvas><Key items={[{ name: 'exact path', line: true, c: ink.truth }, { name: 'chained', line: true, dash: '7 4', c: ink.bad }, { name: 'matched to frame 0', shape: 'circle', c: ink.point }]} /></Figure></>;
}

export function KernelFigure() {
  const names = [['moves right', 1], ['moves left', -1]];
  return <Figure id="of-kernels"><Canvas label="Two small pieces of a clip, place to the right and time downwards. A pattern that moves right is a bright cell stepping one place right per frame, one that moves left steps left. A kernel with a plus at one place and a minus one place to the right in the next frame gives zero on the first and not on the second." max={320} height={142}>
    {E => { const w = E / 2, cell = Math.min(20, w / 6); return <g>{names.map(([name, dir], i) => { const x0 = w * (i + 0.5) - 2.5 * cell, y0 = 20;
      return <g key={name}><T x={w * (i + 0.5)} y={12} c={ink.muted}>place → time ↓</T>{[0, 1, 2, 3].map(t => [0, 1, 2, 3, 4].map(u => { const hit = u === (dir > 0 ? t : 4 - t); return <R key={`${t}${u}`} x={x0 + u * cell} y={y0 + t * cell} w={cell} h={cell} r={0} c={ink.axis} sw={1} fill={hit ? '#cfc9bd' : ink.fill} />; }))}
        {(() => { const u = dir > 0 ? 1 : 3; return <g><R x={x0 + u * cell} y={y0 + cell} w={cell} h={cell} r={0} c={ink.two} sw={2.8} /><R x={x0 + (u + 1) * cell} y={y0 + 2 * cell} w={cell} h={cell} r={0} c={ink.bad} sw={2.8} /></g>; })()}
        <T x={w * (i + 0.5)} y={y0 + 4 * cell + 15} c={ink.text}>{name}</T><T x={w * (i + 0.5)} y={y0 + 4 * cell + 30} c={ink.muted}>{dir > 0 ? 'answer 0' : 'answer 1'}</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'kernel weight +1', shape: 'square', hollow: true, c: ink.two }, { name: 'kernel weight −1, one frame later and one place right', shape: 'square', hollow: true, c: ink.bad }]} /></Figure>;
}

import { C, Canvas, Figure, Key, L, Mark, R, T, ink } from './PoseShared.jsx';
import { K, LIMBS, body, halfBox, place } from '../../../data/pose-action-models.js';

/* Drawings of the pose and action lesson.
 * The person's left is cyan and solid, their right violet and dashed, a prediction amber, the truth white. */

const REST = [[0.12, 0.05], [0.12, 0.05]], STAND = [[0.12, 0.08], [0.12, 0.08]];
const side = j => (j === 0 ? 0 : j % 2 ? 1 : 2);

/** A stick figure from 13 joints in drawing units; `s` is the torso length. */
export function Person({ p, s, named = true, plain, eyes = false, covered = false, dots = true, sw = 2.4, head = true }) {
  const colour = j => plain ?? (named ? [ink.neutral, ink.left, ink.right][side(j)] : ink.neutral);
  return <g>
    {LIMBS.map(([a, b]) => { const same = side(a) === side(b); return <L key={`${a}-${b}`} plain p={[p[a], p[b]]} sw={sw} c={same ? colour(a) : plain ?? ink.line} dash={same && named && !plain && side(a) === 2 ? '5 3' : undefined} />; })}
    {head && <C x={p[0][0]} y={p[0][1]} r={0.24 * s} c={plain ?? ink.neutral} fill={plain ?? ink.neutral} />}
    {eyes && !covered && [-0.1, 0.1].map(d => <C key={d} x={p[0][0] + d * s} y={p[0][1] - 0.02 * s} r={Math.max(1.2, 0.045 * s)} c={ink.ground} fill={ink.ground} sw={0.5} />)}
    {covered && <R x={p[0][0] - 0.36 * s} y={p[0][1] - 0.36 * s} w={0.72 * s} h={0.72 * s} r={0} c="#8b857a" fill="#5b564e" />}
    {dots && p.map(([x, y], j) => (j ? <C key={j} x={x} y={y} r={Math.max(1.6, 0.065 * s)} c={colour(j)} fill={colour(j)} sw={0.5} /> : null))}
  </g>;
}
const LEGEND = [{ name: 'the person’s left', line: true, c: ink.left }, { name: 'the person’s right', line: true, dash: '5 3', c: ink.right }];

/* ------------------------------------------------------------ section 1 */

export function NamesFigure() {
  const front = body([[2.4, 2.7], [0.5, 0.3]], STAND), back = body([[0.5, 0.3], [2.4, 2.7]], STAND, { facing: -1 });
  return <Figure id="pa-names"><Canvas label="The same outline twice. Facing us, the raised arm on the picture's right belongs to the person's left side. Seen from behind, without eyes, the same raised arm is the person's right arm." max={330} height={172}>
    {E => { const s = 34; return <g>{[[front, 0.25, 'facing us', 'left wrist', ink.left, true], [back, 0.75, 'from behind', 'right wrist', ink.right, false]].map(([q, x, title, name, c, eyes]) => {
      const p = place(q, E * x - 6, 96, s);
      return <g key={title}><Person p={p} s={s} eyes={eyes} /><T x={E * x - 6} y={12} c={c}>{name}</T><L plain c={ink.muted} sw={1} dash="2 2" p={[[E * x + 4, 15], [p[eyes ? 5 : 6][0], p[eyes ? 5 : 6][1] - 4]]} /><T x={E * x - 6} y={168} c={ink.neutral}>{title}</T></g>; })}</g>; }}
  </Canvas><Key items={LEGEND} /></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function AverageFigure() {
  const pose = body([[2.5, 2.9], [2.65, 2.55]], STAND);
  return <Figure id="pa-average"><Canvas label="A figure with a covered head, twice. On the left, both wrists are possible answers for the left wrist, and the average of the two points lies in empty space above the head. On the right, the average of the two maps has a bump of half height at each wrist and nothing in between." max={360} height={176}>
    {E => { const s = 34; return <g>{[0.25, 0.75].map((x, k) => {
      const p = place(pose, E * x, 100, s), [a, b] = [p[5], p[6]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      return <g key={x}><Person p={p} s={s} named={false} covered />
        {k === 0 ? <g>{[a, b].map((q, i) => <C key={i} x={q[0]} y={q[1]} r={5.5} c={ink.truth} fill="none" sw={2} />)}<L plain c={ink.guess} sw={1.4} dash="3 3" p={[a, b]} /><Mark x={mid[0]} y={mid[1]} shape="cross" c={ink.guess} size={5} /></g>
          : [a, b].map((q, i) => <g key={i}>{[12, 9, 6, 3].map((r, n) => <Halo key={n} x={q[0]} y={q[1]} r={r} />)}</g>)}
        <T x={E * x} y={12} c={ink.guess}>{k ? 'average map' : 'average point'}</T><T x={E * x} y={172} c={ink.neutral}>{k ? 'two half bumps' : 'between, nowhere'}</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'the two possible left wrists', shape: 'circle', hollow: true, c: ink.truth }, { name: 'average of the points', shape: 'cross', c: ink.guess }]} /></Figure>;
}
const Halo = ({ x, y, r }) => <R x={x - r} y={y - r} w={2 * r} h={2 * r} r={r} c="none" fill={ink.guess} o={0.2} sw={0} />;

/* ------------------------------------------------------------ section 3 */

const ONE = [0.01, 0.04, 0.16, 0.47, 0.85, 1, 0.75, 0.36, 0.11, 0.02, 0, 0], TWO = [0.1, 0.38, 0.51, 0.25, 0.05, 0, 0.01, 0.09, 0.35, 0.47, 0.23, 0.04];
export function ReadingsFigure() {
  const rows = [['one bump, joint at 21.4', ONE, [22, 21, 21.4, 21.4], [21.4]], ['two bumps, at 9.2 and 37.2', TWO, [10, 9, 9.2, 22.7], [9.2, 37.2]]];
  const marks = [['square', ink.neutral], ['triangle', ink.left], ['diamond', ink.right], ['cross', ink.guess]];
  return <Figure id="pa-readings"><Canvas label="Two one-row maps of 12 cells, each cell 4 pixels wide. With one bump the four readings give 22, 21, 21.4 and 21.4. With two bumps they give 10, 9, 9.2 and, for the weighted average, 22.7, in the gap between the bumps." max={380} height={270}>
    {E => { const X = v => 6 + (E - 12) * v / 48; return <g>{rows.map(([title, h, read, truth], k) => { const y = 74 + 134 * k; return <g key={title}>
      <T x={6} y={y - 62} a="start" c={ink.text}>{title}</T>
      {h.map((v, i) => <R key={i} x={X(4 * i) + 0.6} y={y - 52 * v} w={X(4) - X(0) - 1.2} h={52 * v} r={0} c="none" sw={0} fill="#6b665d" />)}
      <L plain c={ink.axis} p={[[X(0), y], [X(48), y]]} />{truth.map(t => <L key={t} plain c={ink.truth} sw={1.4} dash="3 2" p={[[X(t), y], [X(t), y - 56]]} />)}
      {[0, 16, 32, 48].map(t => <T key={t} x={X(t)} y={y + 12} a={t === 0 ? 'start' : t === 48 ? 'end' : 'middle'} c={ink.muted}>{t}</T>)}
      {read.map((v, i) => <Mark key={i} x={X(v)} y={y + 19 + 8.5 * i} shape={marks[i][0]} c={marks[i][1]} size={3.2} />)}
    </g>; })}</g>; }}
  </Canvas><Key items={[['highest cell', 0], ['quarter step', 1], ['fitted peak', 2], ['weighted average', 3]].map(([name, i]) => ({ name, shape: marks[i][0], c: marks[i][1] })).concat([{ name: 'true place', line: true, dash: '3 2', c: ink.truth }])} /></Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function ToleranceFigure() {
  const pose = body([[1.5, 1.5], [0.7, 0.4]], STAND), half = Math.sqrt(2 * Math.log(2));
  return <Figure id="pa-tolerance"><Canvas label="A large and a small person. Around the hip and the wrist, circles show how far off an answer may be to score one half. The hip's circle is wider than the wrist's, and the small person's circles are half as wide as the large person's." max={330} height={166}>
    {E => <g>{[[0.32, 40, 78, 'large'], [0.8, 20, 100, 'half the size']].map(([x, s, y, name]) => { const p = place(pose, E * x, y, s), root = Math.sqrt(halfBox(pose)) * s;
      return <g key={name}><Person p={p} s={s} named={false} />{[5, 7].map(j => <C key={j} x={p[j][0]} y={p[j][1]} r={half * K[j] * root} c={ink.guess} fill="none" sw={1.8} />)}<T x={E * x} y={162} c={ink.neutral}>{name}</T></g>; })}</g>}
  </Canvas><Key items={[{ name: 'an answer on this circle scores 0.5 (left wrist, left hip)', shape: 'circle', hollow: true, c: ink.guess }]} /></Figure>;
}

/* ------------------------------------------------------------ section 5: result */

export function PlaceFigure({ runs }) {
  const bins = 24, low = -0.3, width = 1.6 / bins;
  return <Figure id="pa-place"><Canvas label={`Where the answer for a covered head lies between the network's own two answers, 0 and 1. ${runs.map(r => `${r.name}: ${r.text}`).join('. ')}.`} max={420} height={runs.length * 92 + 24}>
    {E => { const X = v => 8 + (E - 16) * (v - low) / 1.6; return <g>{runs.map(({ name, counts, c }, k) => { const y = 84 + 92 * k, top = Math.max(...counts); return <g key={name}>
      <T x={(X(0) + X(1)) / 2} y={y - 68} c={c}>{name}</T>
      {counts.map((n, i) => <R key={i} x={X(low + i * width) + 0.4} y={y - 58 * n / top} w={X(width) - X(0) - 0.8} h={58 * n / top} r={0} c="none" sw={0} fill={c} />)}
      <L plain c={ink.axis} p={[[8, y], [E - 8, y]]} /></g>; })}
      {[[0, '0: facing'], [1, '1: behind']].map(([v, t]) => <g key={v}><L plain c={ink.truth} dash="3 3" sw={1.2} p={[[X(v), 24], [X(v), runs.length * 92 - 5]]} /><T x={X(v)} y={runs.length * 92 + 8}>{t}</T></g>)}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 6 */

const GROUP = [body([[1.4, 1.2], [0.4, 0.2]], STAND), body([[0.3, 0.2], [2.5, 2.8]], STAND), body([[0.8, -0.8], [0.8, -0.8]], STAND)];
export function RoutesFigure() {
  const tint = [ink.left, ink.right, ink.guess];
  return <Figure id="pa-routes"><Canvas label="Two routes to three skeletons. People first: a box around each person, then the joints inside each box. Joints first: all joints of the picture at once, then lines that sort them into people." max={360} height={226}>
    {E => { const w = (E - 24) / 2, s = Math.min(18, w / 5.9), at = (x0, y) => GROUP.map((q, i) => place(q, x0 + w * (i + 0.5) / 3 + [2, 1, 2][i], y, s));
      const x2 = w + 24, box = p => [Math.min(...p.map(q => q[0])) - 4, Math.min(p[0][1] - 7, ...p.map(q => q[1] - 4)), Math.max(...p.map(q => q[0])) + 4, Math.max(...p.map(q => q[1])) + 4];
      const row = (y, name, first) => { const l = at(0, y), r = at(x2, y); return <g><T x={0} y={y - 52} a="start" c={ink.text}>{name}</T>
        {l.map((p, i) => first ? <g key={i}><Person p={p} s={s} named={false} dots={false} sw={1.5} /><R x={box(p)[0]} y={box(p)[1]} w={box(p)[2] - box(p)[0]} h={box(p)[3] - box(p)[1]} r={0} c={tint[i]} sw={1.8} /></g> : <g key={i}>{p.map(([x, z], j) => <C key={j} x={x} y={z} r={1.9} c={ink.truth} fill={ink.truth} sw={0.4} />)}</g>)}
        <L c={ink.neutral} p={[[w + 5, y], [w + 19, y]]} />
        {r.map((p, i) => <Person key={i} p={p} s={s} plain={tint[i]} sw={1.8} />)}</g>; };
      return <g>{row(64, 'people first', true)}{row(180, 'joints first', false)}</g>; }}
  </Canvas><figcaption>Above: find each person, then the joints of one crop at a time. Below: find every joint, then sort them into people. In the last step each colour is one person.</figcaption></Figure>;
}

export function ElbowFigure() {
  const s1 = [[0.34, 60], [0.62, 60]], e1 = [[0.60, 108], [0.36, 108]];
  return <Figure id="pa-elbows"><Canvas label="Two shoulders and two elbows of people whose arms cross. Nearest distance joins each shoulder to the elbow straight below it. The arrows along the drawn limbs run crosswise and join each shoulder to the far elbow, which is right." max={340} height={146}>
    {E => <g>{[0, 1].map(k => { const x0 = k * E / 2, w = E / 2, S = s1.map(([x, y]) => [x0 + x * w, y - 14]), P = e1.map(([x, y]) => [x0 + x * w, y]);
      return <g key={k}><T x={x0 + w / 2} y={12} c={ink.text}>{k ? 'by direction' : 'by distance'}</T>
        {[0, 1].map(i => <L key={i} plain c="#4b4842" sw={11} p={[S[i], P[i]]} />)}
        {k ? [0, 1].map(i => [0.15, 0.42, 0.69].map(t => { const a = [S[i][0] + t * (P[i][0] - S[i][0]), S[i][1] + t * (P[i][1] - S[i][1])], d = 0.2; return <L key={`${i}${t}`} c={ink.guess} sw={2} p={[a, [a[0] + d * (P[i][0] - S[i][0]), a[1] + d * (P[i][1] - S[i][1])]]} />; }))
          : [0, 1].map(i => <L key={i} plain c={ink.bad} sw={2.2} dash="4 3" p={[S[i], P[1 - i]]} />)}
        {S.map((q, i) => <C key={i} x={q[0]} y={q[1]} r={4} c={ink.truth} fill={ink.truth} />)}{P.map((q, i) => <Mark key={i} x={q[0]} y={q[1]} shape="square" c={ink.truth} size={3.6} />)}
        <T x={x0 + w / 2} y={136} c={k ? ink.guess : ink.bad}>{k ? 'right pairs' : 'wrong pairs'}</T></g>; })}</g>}
  </Canvas><Key items={[{ name: 'shoulders', shape: 'circle', c: ink.truth }, { name: 'elbows', shape: 'square', c: ink.truth }, { name: 'drawn upper arms', line: true, c: '#6b665d' }]} /></Figure>;
}

/* ------------------------------------------------------------ section 7 */

const legs = a => [[0.12 + 1.25 * a, 0.12 - 0.12 * a], [0.12 + 1.25 * a, 0.12 - 0.12 * a]];
const frame = (action, k) => { // k = 0..4, five moments of a clip
  const swing = 0.5 * Math.sin(k * Math.PI / 2 + 0.6), turn = 0.9 + k * 2 * Math.PI / 5, down = [0, 0.15, 0.5, 0.85, 1][k];
  switch (action) {
    case 0: return [body([[1.55, 1.55], [1.55, 1.55]], STAND), 0];
    case 1: return [body([[0.9, -1], [0.9, -1]], STAND), 0];
    case 2: return [body([[1.85, 2.94 + swing], REST[1]], STAND), 0];
    case 3: return [body([[1.85, 3.25], REST[1]], STAND), 0];
    case 4: return [body(REST, legs(down)), 0.7 * down];
    case 5: return [body(REST, legs(1 - down)), 0.7 * (1 - down)];
    case 6: return [body([[turn, turn], REST[1]], STAND), 0];
    default: { const back = 0.9 + (4 - k) * 2 * Math.PI / 5; return [body([[back, back], REST[1]], STAND), 0]; }
  }
};
const NAMES = ['arms out', 'hands on hips', 'wave', 'hold a hand up', 'squat down', 'stand up', 'circle, up on the outside', 'circle, down on the outside'];
export function EvidenceFigure() {
  return <Figure id="pa-evidence"><Canvas label="Eight actions as five moments each, in four pairs. Arms out and hands on hips differ in every frame. Waving and holding a hand up differ only across frames. Squatting down and standing up are the same frames in opposite order. The two arm circles pass through the same positions in opposite order." max={360} height={8 * 67 + 4 * 14}>
    {E => { const w = E / 5; return <g>{NAMES.map((name, a) => { const y = 67 * a + 14 * Math.floor(a / 2) + 14; return <g key={name}>
      {a % 2 === 0 && a > 0 && <L plain c="#3a3631" sw={1} p={[[0, y - 13], [E, y - 13]]} />}
      <T x={0} y={y} a="start" c={ink.text}>{name}</T>
      {[0, 1, 2, 3, 4].map(k => { const [q, sink] = frame(a, k), s = 14, p = place(q, w * (k + 0.5), y + 35 + s * sink, s); return <Person key={k} p={p} s={s} dots={false} sw={1.7} />; })}</g>; })}</g>; }}
  </Canvas><Key items={LEGEND} /></Figure>;
}

export function FiltersFigure() {
  const p0 = body([[1.3, 1.9], [0.4, 0.2]], STAND);
  return <Figure id="pa-filters"><Canvas label="Left: a table with 15 frames across and joints down. A filter along time reads five neighbouring frames of all joints. Right: on the body, the left elbow gathers from its neighbours, the left shoulder and the left wrist, in one frame." max={360} height={150}>
    {E => { const w = E * 0.52, c = w / 15, h = 6.2, s = 34, p = place(p0, E * 0.76, 82, s); return <g>
      <T x={w / 2} y={12} c={ink.text}>along time</T>
      {Array.from({ length: 13 }, (_, j) => Array.from({ length: 15 }, (_, k) => <R key={`${j}-${k}`} x={k * c} y={22 + j * h} w={c - 1} h={h - 1} r={0} c="none" sw={0} fill={k >= 5 && k <= 9 ? '#8a6d31' : '#3a3631'} />))}
      <R x={5 * c - 1} y={21} w={5 * c + 1} h={13 * h + 1} r={0} c={ink.guess} sw={2} />
      <T x={w / 2} y={118} c={ink.muted}>15 frames →</T><T x={w / 2} y={132} c={ink.muted}>13 joints ↓</T>
      <T x={E * 0.77} y={12} c={ink.text}>along the body</T>
      <Person p={p} s={s} plain="#6b665d" /><L c={ink.guess} sw={2.6} p={[p[1], p[3]]} /><L c={ink.guess} sw={2.6} p={[p[5], p[3]]} /><C x={p[3][0]} y={p[3][1]} r={4.5} c={ink.guess} fill={ink.guess} /></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function InputsFigure() {
  const q = body([[1.2, 2.5], [0.3, 0.2]], STAND);
  return <Figure id="pa-inputs"><Canvas label="One moment of a person lifting a cup beside a table, three ways. The pixels show person, cup and table. The motion shows arrows only on the moving arm and the cup. The skeleton shows the pose but neither cup nor table." max={380} height={128}>
    {E => { const w = E / 3, s = 25; return <g>{['pixels', 'motion', 'skeleton'].map((name, k) => { const x = w * (k + 0.4), p = place(q, x, 68, s), hand = p[5];
      const cup = <R x={hand[0] - 4} y={hand[1] - 9} w={8} h={8} r={1} c={ink.guess} fill={ink.guess} />;
      return <g key={name}>{k === 0 && <g><L plain c="#8b857a" sw={3} p={[[x + 14, 76], [x + w * 0.52, 76]]} /><L plain c="#8b857a" sw={3} p={[[x + 27, 76], [x + 27, 105]]} /><Person p={p} s={s} named={false} dots={false} sw={5} />{cup}</g>}
        {k === 1 && <g>{[3, 5].map(j => <L key={j} c={ink.guess} sw={2} p={[[p[j][0], p[j][1] + 3], [p[j][0] - (j === 5 ? 4 : 1), p[j][1] - (j === 5 ? 15 : 6)]]} />)}<L c={ink.guess} sw={2} p={[[hand[0] + 6, hand[1] + 1], [hand[0] + 2, hand[1] - 14]]} /></g>}
        {k === 2 && <Person p={p} s={s} />}
        <T x={w * (k + 0.5)} y={124} c={ink.text}>{name}</T></g>; })}</g>; }}
  </Canvas></Figure>;
}
export { LEGEND, NAMES };

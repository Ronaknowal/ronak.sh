import { C, Canvas, Cells, Figure, Head, Key, L, Mark, R, T, arc, at, ink, num } from './SaShared.jsx';
import { SOUND, correlate, headFilters, noise, pathDelay, rad } from '../../../data/spatial-audio-model.js';

/* Static drawings of the spatial audio lesson, in reading order. Curves are computed here by the lesson's model. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const once = make => { let kept; return () => (kept ??= make()); };
export function Axis({ x, y, w, from, to, ticks, name, digits = 1 }) {
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />
    {ticks.map(v => { const px = x + (v - from) / (to - from) * w; return <g key={v}><L plain c={ink.axis} sw={1} p={[[px, y], [px, y + 3.5]]} /><T x={px} y={y + 14} c={ink.muted}>{num(v, digits)}</T></g>; })}
    {name && <T x={x + w / 2} y={y + 27} c={ink.muted}>{name}</T>}</g>;
}

/* ------------------------------------------------------------ section 1 */

export function DirectionFigure() {
  return <Figure id="spau-direction">
    <Canvas label="A head seen from above, facing up the page. Straight ahead is 0 degrees, the left ear points to 90, behind is 180, the right ear points to minus 90. A source stands 30 degrees to the left. The line from it to the left ear is shorter than the line to the right ear." height={196} max={260}>
      {E => { const x = E / 2, y = 112, s = at(x, y, 78, 30), l = at(x, y, 18, 90), r = at(x, y, 18, -90);
        return <g>
          <L plain c={ink.axis} dash="3 3" sw={1.1} p={[[x, y - 24], [x, 26]]} />
          <L plain c={ink.muted} sw={1.3} p={arc(x, y, 62, 0, 30)} />
          <L plain c={ink.left} sw={2} p={[s, l]} /><L plain c={ink.right} sw={2} p={[s, r]} />
          <Head x={x} y={y} r={18} /><Mark x={s[0]} y={s[1]} c={ink.source} size={5} />
          <T x={s[0] - 8} y={s[1] - 6} a="end" c={ink.source}>source, 30°</T>
          <T x={x + 4} y={20} c={ink.muted}>0°, ahead</T>
          <T x={x - 26} y={y + 4} a="end" c={ink.left}>left ear, 90°</T><T x={x + 26} y={y + 4} a="start" c={ink.right}>right ear, −90°</T>
          <T x={x} y={y + 38} c={ink.muted}>180°, behind</T>
          <T x={x} y={y + 62} c={ink.neutral}>seen from above</T></g>; }}
    </Canvas>
  </Figure>;
}

const pulse = t => (t < 0 || t > 1.2 ? 0 : Math.sin(2 * Math.PI * t / 0.6) * Math.sin(Math.PI * t / 1.2) ** 2);
export function ArrivalFigure() {
  const late = 1000 * pathDelay(30);
  return <Figure id="spau-arrival">
    <Canvas label="The same short pulse at the two ears on one time axis in milliseconds. At the right ear it starts about a quarter of a millisecond later and is smaller." height={142} max={320}>
      {E => { const x0 = 2, w = E - 4, px = t => x0 + (t + 0.3) / 2.1 * w, row = (y, delay, g, c) => <L plain c={c} sw={2} p={list(241, i => { const t = -0.3 + 2.1 * i / 240; return [px(t), y - 26 * g * pulse(t - delay)]; })} />;
        return <g>
          <T x={E} y={12} a="end" c={ink.left}>left ear</T>{row(34, 0, 1, ink.left)}
          <T x={E} y={64} a="end" c={ink.right}>right ear</T>{row(86, late, 0.6, ink.right)}
          <L plain c={ink.muted} dash="2 3" sw={1.1} p={[[px(0), 34], [px(0), 106]]} /><L plain c={ink.muted} dash="2 3" sw={1.1} p={[[px(late), 86], [px(late), 106]]} />
          <Axis x={x0} y={108} w={w} from={-0.3} to={1.8} ticks={[0, 0.5, 1, 1.5]} name="milliseconds" /></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function PathFigure() {
  return <Figure id="spau-path">
    <Canvas label="The round head from above with sound from 30 degrees left, drawn as parallel rays. When the wave front touches the left ear, the ray towards the right ear still has two pieces to go: a straight piece of r times sine 30 degrees, up to where it touches the head, and a piece of r times 30 degrees in radians along the curve to the right ear." height={206} max={280}>
      {E => { const x = E / 2 - 4, y = 120, r = 54, a = 30, u = at(0, 0, 1, a), l = at(x, y, r, 90), touch = at(x, y, r, a - 90), start = [touch[0] + u[0] * r * 0.5, touch[1] + u[1] * r * 0.5], along = (p, k) => [p[0] + u[0] * k, p[1] + u[1] * k], ear = at(x, y, r, -90);
        return <g>
          <C x={x} y={y} r={r} c={ink.line} fill={ink.fill} />
          <L plain close c={ink.line} fill={ink.fill} p={[at(x, y, r, 8), at(x, y, r * 1.16, 0), at(x, y, r, -8)]} />
          <L plain c={ink.muted} dash="4 3" sw={1.3} p={[l, start]} />
          <L c={ink.left} sw={2} p={[along(l, 56), along(l, 4)]} />
          <L plain c={ink.neutral} sw={1.4} p={[along(start, 40), start]} />
          <L plain c={ink.right} sw={3} p={[start, touch]} /><L plain c={ink.good} sw={3} p={arc(x, y, r, a - 90, -90)} />
          <L plain c={ink.axis} sw={1.1} dash="2 3" p={[[x, y], touch]} /><L plain c={ink.axis} sw={1.1} dash="2 3" p={[[x, y], ear]} />
          <C x={l[0]} y={l[1]} r={4} c={ink.left} fill={ink.left} sw={0} /><C x={ear[0]} y={ear[1]} r={4} c={ink.right} fill={ink.right} sw={0} />
          <T x={x + 34} y={y - 4} c={ink.neutral}>30°</T>
          <T x={start[0] + 10} y={start[1] + 8} a="start" c={ink.right}>r · sin 30°</T>
          <T x={ear[0] + 5} y={y - 14} a="start" c={ink.good}>r · 0.524</T>
          <T x={l[0] - 8} y={y + 5} a="end" c={ink.left}>left</T><T x={ear[0] + 8} y={y + 12} a="start" c={ink.right}>right</T>
          <T x={0} y={12} a="start" c={ink.neutral}>from a far source</T>
          <T x={x} y={y + 74} c={ink.muted}>dashed: wave front at the left ear</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function PhaseFigure() {
  const late = 1000 * pathDelay(60);
  return <Figure id="spau-phase">
    <Canvas label="Two tones that reach the right ear 0.488 milliseconds after the left. At 500 hertz the nearest matching peak of the right ear is the later one, 0.488 milliseconds away. At 1500 hertz a peak of the right ear lies only 0.179 milliseconds before the left ear's peak, nearer than the true one." height={222} max={330}>
      {E => { const w = E, px = t => (t + 0.75) / 2.4 * w;
        return <g>{[[500, 44], [1500, 142]].map(([f, y]) => { const T1 = 1000 / f, early = late - T1, wave = d => list(301, i => { const t = -0.75 + 2.4 * i / 300; return [px(t), y - 18 * Math.cos(2 * Math.PI * f * (t - d) / 1000)]; });
          return <g key={f}><T x={0} y={y - 28} a="start" c={ink.text}>{`${f === 500 ? '500' : '1,500'} Hz`}</T>
            <L plain c={ink.left} sw={2} p={wave(0)} /><L plain c={ink.right} sw={2} p={wave(late)} />
            <L plain c={ink.muted} dash="2 3" sw={1.1} p={[[px(0), y - 18], [px(0), y + 36]]} />
            <L plain c={ink.muted} dash="2 3" sw={1.1} p={[[px(late), y - 18], [px(late), y + 36]]} />
            <L c={ink.good} sw={2} head={4} p={[[px(0), y + 27], [px(late), y + 27]]} />
            {f === 1500 && <><L plain c={ink.muted} dash="2 3" sw={1.1} p={[[px(early), y - 18], [px(early), y + 36]]} /><L c={ink.bad} sw={2} head={4} p={[[px(0), y + 27], [px(early), y + 27]]} /></>}
            <T x={px(late) + 5} y={y + 31} a="start" c={ink.good}>true, 488 µs</T>
            {f === 1500 && <T x={px(early) - 4} y={y + 31} a="end" c={ink.bad}>179 µs</T>}</g>; })}
          <Axis x={0} y={190} w={w} from={-0.75} to={1.65} ticks={[-0.5, 0, 0.5, 1, 1.5]} name="milliseconds" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'left ear', line: true, c: ink.left }, { name: 'right ear', line: true, c: ink.right }]} />
  </Figure>;
}

export function ShadowFigure() {
  return <Figure id="spau-shadow">
    <Canvas label="Waves meeting the head from the left at two pitches, drawn to scale. At 250 hertz one wave is 1.37 metres long, about eight heads, and closes behind the head. At 4000 hertz it is 8.6 centimetres long, half a head, and leaves a quieter region on the far side." height={128} max={330}>
      {E => { const w = (E - 16) / 2;
        return <g>{[['250 Hz, 1.4 m', 1.372], ['4,000 Hz, 8.6 cm', 0.0858]].map(([name, wave], i) => { const x = i * (w + 16), cx = x + 0.56 * w, cy = 62, r = 15, gap = wave / 0.175 * 2 * r;
          return <g key={name}><T x={x + w / 2} y={10} c={ink.text}>{name}</T>
            {list(Math.ceil(w / gap) + 1, k => x + 6 + k * gap).filter(p => p < x + w).map(p => { const behind = i === 1 && p > cx - r;
              return behind ? <g key={p}><L plain c={ink.left} sw={1.8} p={[[p, 24], [p, cy - r - 3]]} /><L plain c={ink.left} sw={1.8} p={[[p, cy + r + 3], [p, 100]]} /></g> : <L key={p} plain c={ink.left} sw={1.8} p={[[p, 24], [p, 100]]} />; })}
            <C x={cx} y={cy} r={r} c={ink.line} fill={ink.fill} />
            <C x={cx - r} y={cy} r={3} c={ink.left} fill={ink.left} sw={0} /><C x={cx + r} y={cy} r={3} c={ink.right} fill={ink.right} sw={0} />
            <T x={x + w / 2} y={118} c={ink.muted}>{i ? 'far side quieter' : 'almost equal'}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function ConeFigure() {
  return <Figure id="spau-cone">
    <Canvas label="First panel, from above: a source 30 degrees left in front and one 150 degrees left behind lie mirrored about the line through both ears, at the same distance from each ear. Second panel, seen from behind: all directions with that same pair of cues form a cone around the line through the ears, and pass in front, above, behind and below." height={178} max={330}>
      {E => { const w = E / 2, x = w / 2 + 6, y = 82, f = at(x, y, 58, 30), b = at(x, y, 58, 150), l = at(x, y, 13, 90), r = at(x, y, 13, -90), cx = E - 36, tip = cx - 58;
        return <g>
          <T x={w / 2} y={10} c={ink.text}>from above</T><T x={w + w / 2} y={10} c={ink.text}>the whole cone</T>
          <L plain c={ink.axis} dash="3 3" sw={1.1} p={[[8, y], [w - 8, y]]} />
          {[f, b].map((s, i) => <g key={i}><L plain c={ink.left} sw={1.6} p={[s, l]} /><L plain c={ink.right} sw={1.6} p={[s, r]} /></g>)}
          <Head x={x} y={y} r={13} /><Mark x={f[0]} y={f[1]} c={ink.source} size={4.6} /><Mark x={b[0]} y={b[1]} c={ink.bad} size={4.6} shape="diamond" />
          <T x={f[0] - 2} y={f[1] - 9} c={ink.source}>30°</T><T x={b[0] - 2} y={b[1] + 18} c={ink.bad}>150°</T>
          <L plain c={ink.axis} dash="3 3" sw={1.1} p={[[w + 6, y], [E - 2, y]]} />
          <L plain close c={ink.neutral} sw={1.5} p={list(61, i => [tip + 13 * Math.cos(i / 60 * 2 * Math.PI), y + 46 * Math.sin(i / 60 * 2 * Math.PI)])} />
          <L plain c={ink.neutral} sw={1.5} p={[[tip, y - 46], [cx, y], [tip, y + 46]]} />
          <C x={cx} y={y} r={13} c={ink.line} fill={ink.fill} /><C x={cx - 13} y={y} r={3.2} c={ink.left} fill={ink.left} sw={0} /><C x={cx + 13} y={y} r={3.2} c={ink.right} fill={ink.right} sw={0} />
          <Mark x={tip - 13} y={y} c={ink.source} size={4.6} /><Mark x={tip + 13} y={y} c={ink.bad} size={4.6} shape="diamond" />
          <Mark x={tip} y={y - 46} c={ink.good} size={4.4} shape="triangle" /><Mark x={tip} y={y + 46} c={ink.good} size={4.4} shape="square" />
          <T x={tip} y={y - 56} c={ink.good}>above</T><T x={tip} y={y + 64} c={ink.good}>below</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'in front', shape: 'circle', c: ink.source }, { name: 'behind', shape: 'diamond', c: ink.bad }]} />
  </Figure>;
}

export function TurnHeadFigure() {
  return <Figure id="spau-turnhead">
    <Canvas label="The head turns 30 degrees to the left. A source that was 30 degrees left in front is now straight ahead, so both cues vanish. A source that was at 150 degrees behind is now at 120 degrees, so both cues grow." height={166} max={330}>
      {E => { const w = E / 2; return <g>{[['source in front', 30, 'now 0°', 'cues vanish', ink.source, 'circle'], ['source behind', 150, 'now 120°', 'cues grow', ink.bad, 'diamond']].map(([name, a, now, cues, c, shape], i) => { const x = i * w + w / 2, y = 78, s = at(x, y, 48, a);
        return <g key={name}><T x={x} y={10} c={ink.text}>{name}</T><L plain c={ink.axis} dash="3 3" sw={1.1} p={[at(x, y, 22, 30), at(x, y, a === 30 ? 42 : 48, 30)]} />
          <Head x={x} y={y} r={15} turn={30} /><Mark x={s[0]} y={s[1]} c={c} shape={shape} size={5} /><T x={x} y={146} c={c}>{now}</T><T x={x} y={161} c={c}>{cues}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function FilterTraceFigure() {
  const show = row => row.map(v => num(v));
  return <Figure id="spau-filter-trace">
    <Canvas label="The list 2, 0, 1, minus 1 goes through two short filters. The left filter 1, 0.5 gives 2, 1, 1, minus 0.5, minus 0.5. The right filter 0, 0, 0.5, 0.25 gives 0, 0, 1, 0.5, 0.5, minus 0.25, minus 0.25: the same shape, two samples later and half as large." height={164} max={300}>
      {E => { const x0 = 13, w = (E - x0 - 1) / 7, rows = [[false, [[2, 0, 1, -1]], 4, ink.source, 'the sound'], [false, [[1, 0.5]], 42, ink.left, 'left filter'], [true, [[2, 1, 1, -0.5, -0.5]], 66, ink.left, 'left ear'], [false, [[0, 0, 0.5, 0.25]], 112, ink.right, 'right filter'], [true, [[0, 0, 1, 0.5, 0.5, -0.25, -0.25]], 136, ink.right, null]];
        return <g>{rows.map(([out, value, y, c, words]) => <g key={y}>
          {out && <T x={5} y={y + 13} c={c}>→</T>}
          <Cells x={x0} y={y} w={w} rows={value.map(show)} c={c} />
          {words && <T x={x0 + value[0].length * w + 8} y={y + 13} a="start" c={ink.neutral}>{words}</T>}</g>)}</g>; }}
    </Canvas>
    <p className="spau-caption-note">After each arrow: what that ear receives, in order of time.</p>
  </Figure>;
}

const pair45 = once(() => headFilters(45, 48000));
export function HeadFilterFigure() {
  const [left, right] = pair45(), most = Math.max(...left);
  return <Figure id="spau-head-filter">
    <Canvas label="The two filters of the round head for a source 45 degrees to the left, 48,000 numbers per second, over 2 milliseconds. The left one is a tall narrow spike. The right one starts about 0.4 milliseconds later and is low and wide." height={134} max={330}>
      {E => { const x0 = 2, w = E - 4, row = (g, y, c) => <L plain c={c} sw={2} p={list(97, i => [x0 + i / 96 * w, y - 52 * g[36 + i] / most])} />;
        return <g><L plain c={ink.axis} sw={1} p={[[0, 62], [E, 62]]} /><L plain c={ink.axis} sw={1} p={[[0, 98], [E, 98]]} />
          {row(left, 62, ink.left)}{row(right, 98, ink.right)}<T x={E} y={42} a="end" c={ink.left}>left ear</T><T x={E} y={84} a="end" c={ink.right}>right ear</T>
          <Axis x={x0} y={104} w={w} from={0} to={2} ticks={[0.5, 1, 1.5]} name="milliseconds" /></g>; }}
    </Canvas>
  </Figure>;
}

export function PlaybackFigure() {
  return <Figure id="spau-playback">
    <Canvas label="Headphones: the left signal reaches only the left ear and the right signal only the right ear. Two loudspeakers: each signal reaches both ears, along four paths, and the two crossed paths are unwanted." height={142} max={330}>
      {E => { const w = E / 2; return <g>{['headphones', 'two loudspeakers'].map((name, i) => { const x = i * w + w / 2, y = 96, l = at(x, y, 15, 90), r = at(x, y, 15, -90), box = (a, b, c) => <R x={a - 6} y={b - 6} w={12} h={12} c={c} fill={ink.fill} sw={2} />;
        return <g key={name}><T x={x} y={10} c={ink.text}>{name}</T><Head x={x} y={y} r={15} />
          {i === 0 ? <>{box(l[0] - 30, y, ink.left)}{box(r[0] + 30, y, ink.right)}<L c={ink.left} sw={2} p={[[l[0] - 23, y], [l[0] - 5, y]]} /><L c={ink.right} sw={2} p={[[r[0] + 23, y], [r[0] + 5, y]]} /></>
            : <><L c={ink.left} sw={2} p={[[x - 40, 42], [l[0] - 2, y - 5]]} /><L c={ink.right} sw={2} p={[[x + 40, 42], [r[0] + 2, y - 5]]} />
              <L c={ink.bad} dash="3 3" sw={1.6} p={[[x - 38, 40], [r[0] - 3, y - 6]]} /><L c={ink.bad} dash="3 3" sw={1.6} p={[[x + 38, 40], [l[0] + 3, y - 6]]} />{box(x - 42, 34, ink.left)}{box(x + 42, 34, ink.right)}</>}
          <T x={x} y={132} c={ink.muted}>{i ? 'four paths' : 'two paths'}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'signal meant for the left ear', line: true, c: ink.left }, { name: 'meant for the right ear', line: true, c: ink.right }, { name: 'reaches the wrong ear', line: true, dash: '3 3', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function MirrorFigure() {
  return <Figure id="spau-mirror">
    <Canvas label="Side view of a room. Source and listener are 1.5 metres above the floor and 4 metres apart. The reflected path goes down to the floor halfway and up again. Drawn from the mirror image of the source, 1.5 metres below the floor, it is one straight line of 5 metres." height={184} max={320}>
      {E => { const k = Math.min((E - 88) / 4, 44), x0 = E / 2 - 2 * k, floor = 88, s = [x0, floor - 1.5 * k], l = [x0 + 4 * k, floor - 1.5 * k], m = [x0, floor + 1.5 * k], b = [x0 + 2 * k, floor];
        return <g>
          <R x={0} y={floor} w={E} h={5} r={0} sw={0} c="none" fill={ink.faint} /><L plain c={ink.line} sw={2} p={[[0, floor], [E, floor]]} />
          <L c={ink.good} sw={2} p={[[s[0] + 6, s[1]], [l[0] - 6, l[1]]]} /><T x={x0 + 2 * k} y={s[1] - 6} c={ink.good}>direct, 4 m</T>
          <L plain c={ink.bad} sw={2} p={[s, b]} /><L c={ink.bad} sw={2} p={[b, [l[0] - 5, l[1] + 4]]} />
          <L plain c={ink.bad} dash="3 3" sw={1.6} p={[m, b]} /><L plain c={ink.muted} dash="2 3" sw={1.2} p={[s, m]} />
          <Mark x={s[0]} y={s[1]} c={ink.source} /><Mark x={m[0]} y={m[1]} c={ink.source} hollow /><Mark x={l[0]} y={l[1]} c={ink.good} shape="square" />
          <T x={s[0] - 2} y={s[1] - 10} c={ink.source}>source</T><T x={l[0]} y={l[1] - 10} c={ink.good}>listener</T>
          <T x={m[0] + 9} y={m[1] + 13} a="start" c={ink.neutral}>mirror image</T>
          <T x={s[0] - 6} y={floor + 20} a="end" c={ink.muted}>3 m</T><T x={x0 + 2.35 * k} y={floor + 24} a="start" c={ink.bad}>reflected, 5 m</T></g>; }}
    </Canvas>
  </Figure>;
}

/** Arrivals in a 6 by 4 by 3 metre room whose surfaces return 0.8 of the pressure, by mirror images. */
const arrivals = once(() => {
  const size = [6, 4, 3], s = [1.5, 1.2, 1.5], l = [4.5, 2.6, 1.4], out = [];
  const axis = i => list(9, k => k - 4).flatMap(k => [0, 1].map(q => [(1 - 2 * q) * s[i] + 2 * k * size[i] - l[i], Math.abs(k - q) + Math.abs(k)]));
  for (const [x, a] of axis(0)) for (const [y, b] of axis(1)) for (const [z, c] of axis(2)) { const d = Math.hypot(x, y, z); if (d < 0.062 * SOUND) out.push({ t: 1000 * d / SOUND, g: 0.8 ** (a + b + c) / d, bounces: a + b + c }); }
  const direct = out.find(o => !o.bounces);
  return out.map(o => ({ ...o, t: o.t - direct.t, db: 20 * Math.log10(o.g / direct.g) })).filter(o => o.t <= 50);
});
export function TailFigure() {
  const all = arrivals();
  return <Figure id="spau-tail">
    <Canvas label={`Every arrival in the first 50 milliseconds after the direct sound in a computed room of 6 by 4 by 3 metres. The direct sound is tallest. A few single reflections follow within about 15 milliseconds, then the arrivals crowd together and shrink; ${all.length} are drawn.`} height={138} max={330}>
      {E => { const x0 = 28, w = E - x0 - 6, px = t => x0 + t / 50 * w, py = v => 100 + (Math.max(-40, v) + 40) * -2;
        return <g>{[0, -20, -40].map(v => <g key={v}><L plain c={v === -40 ? ink.axis : ink.faint} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><T x={x0 - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {all.map((o, i) => <L key={i} plain c={o.bounces === 0 ? ink.good : o.bounces === 1 ? ink.bad : ink.line} sw={o.bounces < 2 ? 2.4 : 1} p={[[px(o.t), py(-40)], [px(o.t), py(o.db)]]} />)}
          <Axis x={x0} y={100} w={w} from={0} to={50} ticks={[0, 10, 20, 30, 40]} name="ms after the direct sound" digits={0} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'direct', line: true, c: ink.good }, { name: 'one bounce', line: true, c: ink.bad }, { name: 'two or more bounces', line: true, c: ink.line }]} />
    <p className="spau-caption-note">Height: level in dB, compared with the direct sound.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function ChannelsFigure() {
  const shapes = [['W', 'everywhere alike', null], ['Y', 'left minus right', 90], ['X', 'front minus back', 0], ['Z', 'up minus down', 0]];
  return <Figure id="spau-channels">
    <Canvas label="How strongly each of the four channels picks up a sound from each direction. W is a circle: the same everywhere. Y has a plus lobe to the left and a minus lobe to the right. X has plus in front and minus behind. Z, seen from the side, has plus above and minus below." height={262} max={330}>
      {E => { const w = E / 2; return <g>{shapes.map(([name, words, axis], i) => { const x = (i % 2) * w + w / 2, y = 62 + 130 * Math.floor(i / 2), r = 36, curve = (from, to) => list(61, k => { const a = from + (to - from) * k / 60; return at(x, y, axis === null ? r : r * Math.abs(Math.cos(rad(a - axis))), a); });
        return <g key={name}><T x={x} y={y - 48} c={ink.text}>{name}</T>
          {axis === null ? <L plain close c={ink.good} fill={ink.good} o={0.18} sw={2} p={curve(0, 360)} /> : <><L plain close c={ink.good} fill={ink.good} o={0.18} sw={2} p={curve(axis - 90, axis + 90)} /><L plain close c={ink.bad} fill={ink.bad} o={0.18} sw={2} p={curve(axis + 90, axis + 270)} />
            <T x={at(x, y, 20, axis)[0]} y={at(x, y, 20, axis)[1] + 3.6} c={ink.text}>+</T><T x={at(x, y, 20, axis + 180)[0]} y={at(x, y, 20, axis + 180)[1] + 3.6} c={ink.text}>−</T></>}
          <T x={x} y={y + 52} c={ink.muted}>{words}</T></g>; })}</g>; }}
    </Canvas>
    <p className="spau-caption-note">W, Y and X are seen from above, with the front up the page. Z is seen from the side, with the ceiling up the page.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function SlideFigure() {
  const x1 = [0, 1, 3, -1, 0, 0, 0], x2 = [0, 0, 0, 1, 3, -1, 0];
  return <Figure id="spau-slide">
    <Canvas label="Microphone 1 heard 0, 1, 3, minus 1, 0, 0, 0 and microphone 2 heard 0, 0, 0, 1, 3, minus 1, 0. Compared without a shift, the products add to minus 1. With microphone 2 read two samples later, the values line up and the products 1, 9 and 1 add to 11." height={196} max={290}>
      {E => { const w = 25, x0 = 52, row = (name, v, y, c) => <g key={y}><T x={x0 - 5} y={y + 12.5} a="end" c={c}>{name}</T><Cells x={x0} y={y} w={w} h={17} rows={[v.map(a => (a === null ? '' : num(a)))]} c={c} /></g>;
        return <g>{[0, 2].map((lag, i) => { const y = 16 + i * 98, moved = x1.map((_, n) => x2[n + lag] ?? null), product = x1.map((v, n) => (moved[n] === null ? null : v * moved[n]));
          return <g key={lag}><T x={0} y={y - 5} a="start" c={ink.text}>{lag ? 'lag 2: microphone 2 read 2 later' : 'lag 0: as they are'}</T>
            {row('mic 1', x1, y, ink.left)}{row('mic 2', moved, y + 19, ink.right)}{row('product', product, y + 41, ink.line)}
            <T x={x0} y={y + 71} a="start" c={lag ? ink.good : ink.neutral}>{`sum ${num(correlate(x1, x2, lag))}`}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

export function LineFigure() {
  return <Figure id="spau-line">
    <Canvas label="Two microphones seen from above, 0.1 metres apart, microphone 1 on the left. Sound arrives from 25 degrees to the left as a straight wave front. When it touches microphone 1, it still has the distance d times sine theta to go to microphone 2." height={168} max={290}>
      {E => { const a = 25.4, x = E / 2, y = 122, d = 100, m1 = [x - d / 2, y], m2 = [x + d / 2, y], u = at(0, 0, 1, a), go = d * Math.sin(rad(a)), foot = [m2[0] + u[0] * go, m2[1] + u[1] * go], along = (p, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
        return <g>
          <L plain c={ink.axis} dash="3 3" sw={1.1} p={[m1, [m1[0], 34]]} /><T x={m1[0]} y={28} c={ink.muted}>ahead</T>
          <L c={ink.neutral} sw={1.6} p={[along(m1, 78), along(m1, 7)]} /><L plain c={ink.neutral} sw={1.6} p={[along(foot, 46), foot]} />
          <L plain c={ink.muted} dash="4 3" sw={1.3} p={[along(m1, 0), [foot[0] + (foot[0] - m1[0]) * 0.18, foot[1] + (foot[1] - m1[1]) * 0.18]]} />
          <L plain c={ink.good} sw={3} p={[foot, m2]} /><L plain c={ink.line} sw={1.4} p={[m1, m2]} />
          <L plain c={ink.muted} sw={1.2} p={arc(m1[0], m1[1], 52, 0, a)} />
          <C x={m1[0]} y={m1[1]} r={5} c={ink.left} fill={ink.left} sw={0} /><C x={m2[0]} y={m2[1]} r={5} c={ink.right} fill={ink.right} sw={0} />
          <T x={m1[0]} y={y + 20} c={ink.left}>mic 1</T><T x={m2[0]} y={y + 20} c={ink.right}>mic 2</T><T x={x} y={y + 36} c={ink.muted}>spacing d = 0.1 m</T>
          <T x={m2[0] + 4} y={y - 18} a="start" c={ink.good}>d · sin θ</T></g>; }}
    </Canvas>
  </Figure>;
}

/** A low-heavy sound with one echo at two microphones 0.2 m apart, true lag 4, both ends faded: both correlations, scaled to a peak of 1. */
const peaks = once(() => {
  const n = 512, size = 1024, raw = noise(16000, (n + 80) / 16000, 21), low = []; let a = 0, b = 0;
  for (const v of raw) { a += 0.18 * (v - a); b += 0.18 * (a - b); low.push(b); }
  const hear = (late, echo) => list(n, i => (low[i + 60 - late] + 0.8 * low[i + 60 - echo]) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 1) / (n + 1)))), x1 = hear(0, 30), x2 = hear(4, 27);
  const table = list(size, k => 2 * Math.PI * k / size), transform = x => list(size / 2 + 1, k => { let re = 0, im = 0; x.forEach((v, i) => { const t = table[k * i % size]; re += v * Math.cos(t); im -= v * Math.sin(t); }); return [re, im]; });
  const A = transform(x1), B = transform(x2), cross = A.map(([p, q], k) => [p * B[k][0] + q * B[k][1], p * B[k][1] - q * B[k][0]]);
  const lags = list(181, i => -9 + i / 10), back = c => { const r = lags.map(l => c.reduce((s, [p, q], k) => s + p * Math.cos(2 * Math.PI * k * l / size) - q * Math.sin(2 * Math.PI * k * l / size), 0)); const top = Math.max(...r); return r.map(v => v / top); };
  return { lags, plain: back(cross), phat: back(cross.map(([p, q]) => { const m = Math.hypot(p, q) || 1; return [p / m, q / m]; })) };
});
export const peakLags = () => { const { lags, plain, phat } = peaks(), best = r => lags[r.indexOf(Math.max(...r))]; return [best(plain), best(phat)]; };
export function PeaksFigure() {
  const { lags, plain, phat } = peaks(), [a, b] = peakLags();
  return <Figure id="spau-peaks">
    <Canvas label={`Correlation at every lag for a sound that is strong at low pitches, with one echo. The true lag is 4 samples. The plain correlation is one broad hill with its top at ${num(a, 1)}. The PHAT version has a sharp spike at ${num(b, 1)}.`} height={138} max={330}>
      {E => { const x0 = 4, w = E - 8, px = l => x0 + (l + 9) / 18 * w, py = v => 62 - 44 * v;
        return <g><L plain c={ink.axis} sw={1} p={[[x0, py(0)], [x0 + w, py(0)]]} /><L plain c={ink.muted} dash="3 3" sw={1.2} p={[[px(4), 14], [px(4), 100]]} /><T x={px(4)} y={10} c={ink.neutral}>true lag</T>
          <L plain c={ink.right} sw={2.2} p={lags.map((l, i) => [px(l), py(plain[i])])} /><L plain c={ink.good} sw={1.8} p={lags.map((l, i) => [px(l), py(phat[i])])} />
          <Axis x={x0} y={102} w={w} from={-9} to={9} ticks={[-8, -4, 0, 4, 8]} name="lag in samples" digits={0} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'plain correlation', line: true, c: ink.right }, { name: 'PHAT', line: true, c: ink.good }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function InStepFigure() {
  const step = 0.21;
  return <Figure id="spau-instep">
    <Canvas label="The same tone at four microphones after each signal has been moved by the delay that belongs to the wanted direction. For sound from that direction the four curves are in step and their mean is as strong as one of them. For sound from another direction they are out of step and their mean is weak." height={196} max={330}>
      {E => { const w = (E - 16) / 2, wave = (x, y, h, f, c, sw) => <L plain c={c} sw={sw} p={list(121, i => [x + i / 120 * w, y - h * f(2 * i / 120)])} />;
        return <g>{[['wanted direction', 0, ink.good], ['another direction', step, ink.bad]].map(([name, s, c], j) => { const x = j * (w + 16), one = m => t => Math.sin(2 * Math.PI * (t - m * s));
          return <g key={name}><T x={x + w / 2} y={10} c={ink.text}>{name}</T>
            {list(4, m => <g key={m}>{wave(x, 30 + 28 * m, 10, one(m), ink.neutral, 1.6)}</g>)}
            <L plain c={ink.axis} sw={1} p={[[x, 136], [x + w, 136]]} />{wave(x, 160, 14, t => list(4, m => one(m)(t)).reduce((p, q) => p + q) / 4, c, 2.6)}
            <T x={x + w / 2} y={192} c={c}>{j ? 'mean: weak' : 'mean: strong'}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

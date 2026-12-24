import { Canvas, Cells, Figure, Key, L, Mark, R, T, ink, num } from './MmShared.jsx';
import { BAD, GOOD, HAND, chance, evidence, slide } from '../../../data/multimodal-alignment-model.js';
import results from '../../../data/multimodal-alignment-results.json';

/* Static drawings of the multimodal alignment lesson, in reading order. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const signed = (v, d = 1) => (v > 0 ? '+' : '') + num(v, d);

/** A tap from the side. The handle stands up when open; the water is drawn when it runs. */
function Tap({ x, y, open, runs }) {
  return <g>
    <L plain c={ink.line} sw={3} p={[[x - 16, y], [x + 10, y], [x + 10, y + 7]]} />
    <L plain c={ink.picture} sw={3} p={open ? [[x - 3, y], [x - 3, y - 13]] : [[x - 3, y - 2], [x + 11, y - 6]]} />
    {runs && <L plain c={ink.sound} sw={2.4} dash="4 3" p={[[x + 10, y + 9], [x + 10, y + 30]]} />}
  </g>;
}

/* ------------------------------------------------------------ section 1 */

export function ClipFigure() {
  return <Figure id="mma-clip">
    <Canvas label="One clip. A camera and a microphone in the same kitchen, over the same two seconds from 08:14:06 to 08:14:08. The camera sees the handle, the microphone hears the water. With them belong a question, is the water running, and the answer, yes." height={196} max={290}>
      {E => { const x0 = 62, w = E - x0 - 4;
        return <g>
          <T x={0} y={38} a="start" c={ink.picture}>camera</T><T x={0} y={51} a="start" c={ink.muted}>handle</T>
          {list(4, i => <g key={i}><R x={x0 + i * w / 4 + 2} y={16} w={w / 4 - 4} h={42} c={ink.picture} fill={ink.fill} /><Tap x={x0 + (i + 0.5) * w / 4} y={36} open runs={false} /></g>)}
          <T x={0} y={82} a="start" c={ink.sound}>sound</T><T x={0} y={95} a="start" c={ink.muted}>water</T>
          <L plain c={ink.sound} sw={1.3} p={list(161, i => [x0 + i * w / 160, 84 + 13 * Math.sin(i * 2.1) * Math.cos(i * 0.83 + 1)])} />
          <L plain c={ink.axis} sw={1.2} p={[[x0, 106], [x0 + w, 106]]} />
          <T x={x0} y={119} a="start" c={ink.muted}>08:14:06</T><T x={x0 + w} y={119} a="end" c={ink.muted}>08:14:08</T>
          <T x={0} y={144} a="start" c={ink.muted}>question</T><T x={x0} y={144} a="start" c={ink.text}>Is the water running?</T>
          <T x={0} y={162} a="start" c={ink.muted}>answer</T><T x={x0} y={162} a="start" c={ink.text}>yes</T>
          <T x={0} y={186} a="start" c={ink.neutral}>same kitchen, same two seconds</T></g>; }}
    </Canvas>
  </Figure>;
}

export function StatesFigure() {
  const cells = [[1, 1, 'fine', ink.neutral], [1, 0, 'fault: no water', ink.bad], [0, 1, 'fault: leak', ink.bad], [0, 0, 'fine', ink.neutral]];
  return <Figure id="mma-states">
    <Canvas label="Four states of the tap. Handle open and water running is fine. Handle open and no water is a fault. Handle closed and water running is a fault, a leak. Handle closed and no water is fine." height={204} max={270}>
      {E => { const x0 = 40, w = (E - x0) / 2;
        return <g>
          <T x={x0 + w / 2} y={12} c={ink.sound}>water runs</T><T x={x0 + 1.5 * w} y={12} c={ink.sound}>no water</T>
          <T x={0} y={58} a="start" c={ink.picture}>open</T><T x={0} y={148} a="start" c={ink.picture}>closed</T>
          {cells.map(([open, runs, name, c], i) => { const x = x0 + (runs ? 0 : w), y = open ? 20 : 112;
            return <g key={i}><R x={x + 3} y={y} w={w - 6} h={84} c={c} fill={ink.fill} /><Tap x={x + w / 2} y={y + 24} open={open} runs={runs} /><T x={x + w / 2} y={y + 74} c={c}>{name}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function PairsFigure() {
  const clips = [['near', ink.neutral, '4 3'], ['right', ink.good, null], ['near', ink.neutral, '4 3'], ['wrong', ink.bad, '1.5 3']];
  return <Figure id="mma-pairs">
    <Canvas label="One note, the tap is turned on, is attached to four clips. The second clip shows it: a right pair. The clips just before and just after come from the same recording: near pairs. The fourth comes from another kitchen: a wrong pair." height={194} max={300}>
      {E => { const w = E / 4, mid = E / 2;
        return <g>
          <R x={mid - 88} y={4} w={176} h={24} c={ink.truth} fill={ink.fill} /><T x={mid} y={20} c={ink.text}>“The tap is turned on.”</T>
          {clips.map(([name, c, dash], i) => { const x = (i + 0.5) * w;
            return <g key={i}><L plain c={c} sw={2} dash={dash ?? undefined} p={[[mid + (i - 1.5) * 34, 28], [x, 74]]} />
              <R x={x - w / 2 + 4} y={74} w={w - 8} h={46} c={c} fill={ink.fill} />
              <Tap x={x} y={94} open={i === 1 || i === 2} runs={i === 1 || i === 2} />
              <T x={x} y={136} c={c}>{name}</T>
              <T x={x} y={151} c={ink.muted}>{['4 s before', 'as it turns', '4 s after', ''][i].split(' ').slice(0, 2).join(' ')}</T><T x={x} y={163} c={ink.muted}>{['before', 'turns', 'after', ''][i]}</T></g>; })}
          <L plain c={ink.axis} sw={1.2} p={[[6, 172], [3 * w - 6, 172]]} /><T x={1.5 * w} y={184} c={ink.muted}>one recording</T><T x={3.5 * w} y={151} c={ink.muted}>another</T><T x={3.5 * w} y={163} c={ink.muted}>kitchen</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function SlideFigure() {
  const { camera, sound } = HAND;
  return <Figure id="mma-slide">
    <Canvas label="Camera events 0 1 0 0 1 1 0 0 0 0 above sound events 0 0 0 1 0 0 1 1 0 0. As they are, the products add to 0. With the sound read 2 steps later, three products are 1 and the sum is 3." height={190} max={290}>
      {E => { const x0 = 56, w = Math.min(23, (E - x0 - 1) / 10);
        const line = (name, v, y, c) => <g><T x={x0 - 5} y={y + 12.5} a="end" c={c}>{name}</T><Cells x={x0} y={y} w={w} h={17} rows={[v.map(a => (a === null ? '' : num(a)))]} c={c} /></g>;
        return <g>{[0, 2].map((lag, i) => { const y = 16 + i * 98, moved = camera.map((_, n) => sound[n + lag] ?? null);
          return <g key={lag}><T x={0} y={y - 5} a="start" c={ink.text}>{lag ? 'lag 2: sound read 2 steps later' : 'lag 0: as they are'}</T>
            {line('camera', camera, y, ink.picture)}{line('sound', moved, y + 19, ink.sound)}{line('product', camera.map((v, n) => (moved[n] === null ? null : v * moved[n])), y + 41, ink.line)}
            <T x={x0} y={y + 71} a="start" c={lag ? ink.good : ink.neutral}>{`sum ${slide(camera, sound, lag)}`}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

export function DriftFigure() {
  return <Figure id="mma-drift">
    <Canvas label="Lag of the sound in seconds over one hour. A shift alone stays at 0.4 seconds. Shift and drift together grow in a straight line from 0.4 to 4 seconds. Ten measured lags of the first simulated hour lie on that line." height={186} max={300}>
      {E => { const x0 = 26, w = E - x0 - 12, px = m => x0 + m / 60 * w, py = s => 142 - s * 29;
        return <g>
          {[0, 1, 2, 3, 4].map(s => <g key={s}><L plain c={s ? ink.faint : ink.axis} sw={1} p={[[x0, py(s)], [x0 + w, py(s)]]} /><T x={x0 - 6} y={py(s) + 3.6} a="end" c={ink.muted}>{s}</T></g>)}
          <T x={0} y={12} a="start" c={ink.neutral}>sound late by, seconds</T>
          <L plain c={ink.picture} sw={2} dash="5 3" p={[[px(0), py(0.4)], [px(60), py(0.4)]]} />
          <L plain c={ink.sound} sw={2} p={[[px(0), py(0.4)], [px(60), py(4)]]} />
          {results.lags.map((s, i) => <Mark key={i} x={px(6 * i + 0.5)} y={py(s)} c={ink.truth} size={3.4} hollow />)}
          {[0, 15, 30, 45, 60].map(m => <T key={m} x={px(m)} y={157} c={ink.muted}>{m}</T>)}
          <T x={x0 + w / 2} y={174} c={ink.muted}>minutes since the start</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'shift only', c: ink.picture, line: true, dash: '5 3' }, { name: 'shift and drift', c: ink.sound, line: true }, { name: 'lag found by sliding one minute', shape: 'circle', c: ink.truth, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function SplitFigure() {
  const rows = [['by clip', i => (i * 5 + 2) % 7 < 2, () => ink.fill], ['by recording', (i, r) => r === 2, () => ink.fill]];
  const block = (x, y, w, h, test, key) => <R key={key} x={x} y={y} w={w} h={h} c={test ? ink.good : ink.line} fill={test ? '#12333a' : ink.fill} sw={test ? 2 : 1.2} r={1} />;
  return <Figure id="mma-split">
    <Canvas label="Three recordings, each cut into six clips. Split by clip: test clips lie between training clips of the same recording. Split by recording: the third recording is all test. Third case: the picture of a clip is in training and the sound of the same clip is in the test." height={206} max={290}>
      {E => { const gap = 9, rec = (E - 2 * gap) / 3, w = rec / 6;
        return <g>
          {rows.map(([name, test], k) => { const y = 16 + k * 52; return <g key={name}><T x={0} y={y - 5} a="start" c={ink.text}>{name}</T>
            {list(18, i => { const r = Math.floor(i / 6); return block(r * (rec + gap) + (i % 6) * w + 1, y, w - 2, 22, test(i, r), i); })}</g>; })}
          <T x={0} y={117} a="start" c={ink.text}>one clip on both sides</T>
          <T x={0} y={137} a="start" c={ink.picture}>picture</T><T x={0} y={163} a="start" c={ink.sound}>sound</T>
          {list(6, i => { const x = 56 + i * (E - 58) / 6, ww = (E - 58) / 6 - 3; return <g key={i}>{block(x, 124, ww, 19, false, 'p')}{block(x, 150, ww, 19, i === 2 || i === 4, 's')}{(i === 2 || i === 4) && <L plain c={ink.bad} sw={2.4} p={[[x + ww / 2, 143], [x + ww / 2, 150]]} />}</g>; })}
          <R x={1} y={186} w={12} h={12} c={ink.line} fill={ink.fill} r={1} /><T x={19} y={196} a="start" c={ink.neutral}>training</T>
          <R x={88} y={186} w={12} h={12} c={ink.good} fill="#12333a" sw={2} r={1} /><T x={106} y={196} a="start" c={ink.good}>test</T>
          <L plain c={ink.bad} sw={2.4} p={[[146, 186], [146, 198]]} /><T x={153} y={196} a="start" c={ink.bad}>leak</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const bars = [['both', 'both'], ['no sound', 'picture'], ['no picture', 'sound']];
export function LeaveOutFigure() {
  return <Figure id="mma-leaveout">
    <Canvas label={results.leaveOut.map(q => `${q.name} Both ${q.both}, without sound ${q.picture}, without picture ${q.sound}, commonest answer ${q.commonest} percent.`).join(' ')} height={246} max={300}>
      {E => { const x0 = 68, w = E - x0 - 28, px = v => x0 + v / 100 * w;
        return <g>{results.leaveOut.map((q, i) => { const y = 14 + i * 78;
          return <g key={q.name}><T x={0} y={y} a="start" c={ink.text}>{q.name}</T>
            {bars.map(([name, key], j) => { const c = [ink.good, ink.picture, ink.sound][j], top = y + 7 + j * 17;
              return <g key={key}><T x={x0 - 5} y={top + 10} a="end" c={c}>{name}</T><R x={x0} y={top + 1} w={px(q[key]) - x0} h={11} c={c} fill={c} o={0.35} r={1} /><T x={px(q[key]) + 4} y={top + 10} a="start" c={ink.neutral}>{num(q[key], 1)}</T></g>; })}
            <L plain c={ink.truth} sw={1.6} dash="3 2.5" p={[[px(q.commonest), y + 5], [px(q.commonest), y + 60]]} /></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'share of right answers, in percent', shape: 'square', c: ink.good }, { name: 'always the commonest answer', c: ink.truth, line: true, dash: '3 2.5' }]} />
  </Figure>;
}

export function ShuffleFigure() {
  const plane = (E, points, y0, title) => { const side = Math.min(E - 34, 200), x0 = (E - side) / 2 + 10, px = v => x0 + (v + 1.25) / 3.5 * side, py = a => y0 + side - (a + 1.25) / 3.5 * side;
    /* The fitted border w_v v + w_a a + b = 0, cut at the edge of the square. */
    const [wv, wa, b] = results.border, border = () => [-1.25, 2.25].map(a => [Math.max(-1.25, Math.min(2.25, -(wa * a + b) / wv)), 0]).map(([v]) => [px(v), py(-(wv * v + b) / wa)]);
    return <g><T x={x0} y={y0 - 6} a="start" c={ink.text}>{title}</T><R x={x0} y={y0} w={side} h={side} c={ink.axis} sw={1} r={0} />
      <L plain c={ink.good} sw={1.6} dash="5 3" p={border()} />
      {points.map(([v, a, water, handle], i) => <Mark key={i} x={px(v)} y={py(a)} size={3} shape={handle ? 'square' : 'circle'} hollow={!water} c={handle === water ? ink.neutral : ink.bad} />)}
      {[0, 1].map(v => <g key={v}><T x={px(v)} y={y0 + side + 13} c={ink.muted}>{v}</T><T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      <T x={x0 + side} y={y0 + side + 13} a="end" c={ink.picture}>picture →</T><T x={x0 + side} y={y0 - 6} a="end" c={ink.sound}>sound ↑</T></g>; };
  return <Figure id="mma-shuffle">
    <Canvas label="Picture reading across, sound reading up. In real pairs the clips form two clouds, at 0,0 and at 1,1, and the line of the model passes between them. After the sound is shuffled there are four clouds: two new ones at 0,1 and 1,0, close to the line." max={300} height={E => 2 * (Math.min(E - 34, 200) + 40)}>
      {E => { const s = Math.min(E - 34, 200); return <g>{plane(E, results.real, 18, 'real pairs')}{plane(E, results.made, 18 + s + 40, 'sound shuffled')}</g>; }}
    </Canvas>
    <Key items={[{ name: 'handle open, water heard', shape: 'square', c: ink.neutral }, { name: 'handle closed, no water', shape: 'circle', c: ink.neutral, hollow: true }, { name: 'handle open, no water', shape: 'square', c: ink.bad, hollow: true }, { name: 'handle closed, water heard', shape: 'circle', c: ink.bad }, { name: 'the model’s border between no and yes', c: ink.good, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function EvidenceBars({ E, y, picture, sound, pictureNoise, soundNoise, reach = 8.5 }) {
  const p = evidence(picture, pictureNoise), s = evidence(sound, soundNoise), sum = p + s;
  const x0 = 56, mid = x0 + (E - x0) / 2, half = (E - x0) / 2 - 2, px = v => mid + v / reach * half;
  return <g>
    <L plain c={ink.axis} sw={1.2} p={[[mid, y - 3], [mid, y + 62]]} />
    {[['picture', p, ink.picture], ['sound', s, ink.sound], ['sum', sum, ink.good]].map(([name, v, c], i) => { const top = y + i * 21;
      return <g key={name}><T x={x0 - 6} y={top + 11} a="end" c={c}>{name}</T>
        <R x={Math.min(mid, px(v))} y={top + 1} w={Math.abs(px(v) - mid)} h={13} c={c} fill={c} o={0.4} r={1} />
        <T x={v >= 0 ? mid - 5 : mid + 5} y={top + 11} a={v >= 0 ? 'end' : 'start'} c={ink.neutral}>{Math.abs(v) < 0.005 ? '0' : signed(v, 2)}</T></g>; })}
  </g>;
}

export function EvidenceFigure() {
  return <Figure id="mma-evidence">
    <Canvas label="Evidence for running water from picture 0.8 and sound 0.1. In the light: picture plus 2.45, sound minus 3.27, sum minus 0.82, chance 31 percent. In the dark: picture plus 0.3, sound minus 3.27, sum minus 2.97, chance 5 percent." height={214} max={290}>
      {E => <g>{[['light', GOOD], ['dark', BAD]].map(([name, noise], i) => { const y = 34 + i * 104, total = evidence(0.8, noise) + evidence(0.1, GOOD);
        return <g key={name}><T x={0} y={y - 20} a="start" c={ink.text}>{`${name}: chance of water ${num(100 * chance(total), 0)}%`}</T>
          <T x={56} y={y - 7} a="start" c={ink.muted}>against</T><T x={E} y={y - 7} a="end" c={ink.muted}>for water</T>
          <EvidenceBars E={E} y={y} picture={0.8} sound={0.1} pictureNoise={noise} soundNoise={GOOD} reach={4.4} /></g>; })}</g>}
    </Canvas>
  </Figure>;
}


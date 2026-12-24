import { C, Canvas, Clip, Figure, Hatch, Img, Key, L, Mark, R, T, ink, num } from './AcShared.jsx';
import { closeGaps, dropShort, eventCounts, picture, pool, runs, segmentCounts, shade, smooth, unpack } from '../../../data/audio-classification-model.js';
import { bandCentres, clipTable, fallingTable, meanBands, risingTable } from '../../../data/audio-classification-data.js';

/* Static drawings of the audio classification lesson, in reading order. Spectrograms are tables computed from the
 * page's own sounds; runs, scores and slopes are computed here by the lesson's model. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const soft = c => `${c}55`;
const once = make => { let kept; return () => (kept ??= make()); };
export const clipPicture = once(() => picture(unpack(clipTable, 64)));
const chime = { rising: once(() => picture(unpack(risingTable, 64))), falling: once(() => picture(unpack(fallingTable, 64))) };

export const truth = [['motor', 1, 6], ['knock', 2.3, 3.1], ['alarm', 7.2, 8.4]];
export const output = [['motor', 1.1, 4.2], ['motor', 4.5, 6.1], ['knock', 2.4, 3.45], ['timer', 7.3, 8.4], ['knock', 8.8, 9.1]];

export function Axis({ x, y, w, from, to, ticks, name, digits = 1 }) {
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />
    {ticks.map(v => { const px = x + (v - from) / (to - from) * w; return <g key={v}><L plain c={ink.axis} sw={1} p={[[px, y], [px, y + 3.5]]} /><T x={v === to ? px + 1.5 : px < 4 ? px - 1.5 : px} y={y + 14} a={v === to ? 'end' : px < 4 ? 'start' : 'middle'} c={ink.muted}>{num(v, digits)}</T></g>; })}
    {name && <T x={x + w / 2} y={y + 27} c={ink.muted}>{name}</T>}</g>;
}
/** Frequency marks beside a picture with 64 mel bands, low band at the bottom. */
export function Hertz({ x, y, h, marks = [[200, '0.2'], [1000, '1'], [3000, '3'], [7000, '7']] }) {
  const row = f => { const b = bandCentres.findIndex(v => v >= f); return b - 1 + (f - bandCentres[b - 1]) / (bandCentres[b] - bandCentres[b - 1]) + 0.5; };
  return <g>{marks.map(([f, name]) => { const at = y + h - row(f) / 64 * h; return <g key={f}><L plain c={ink.axis} sw={1} p={[[x - 3, at], [x, at]]} /><T x={x - 5} y={at + 3.6} a="end" c={ink.muted}>{name}</T></g>; })}</g>;
}
export function PowerKey() {
  return <p className="acls-scale"><span>−60 dB</span><span className="acls-ramp" style={{ background: `linear-gradient(to right, ${list(9, i => `rgb(${shade(i / 8).join(',')})`).join(', ')})` }} /><span>0 dB, the strongest cell</span></p>;
}
/** One event as a bar. */
export function Bar({ x, y, w, h = 12, kind, solid = false }) {
  return <R x={x} y={y} w={w} h={h} r={1} sw={1.4} c={ink[kind]} fill={solid ? ink[kind] : soft(ink[kind])} />;
}

/* ------------------------------------------------------------ opening */

export function OpeningFigure() {
  return <Figure id="acls-opening">
    <Canvas label="Spectrogram of a 10-second clip, from 50 hertz to 8 kilohertz. Below it on the same time axis three bars: motor from 1.0 to 6.0 seconds, knock from 2.3 to 3.1 seconds, inside the motor, and alarm from 7.2 to 8.4 seconds. Under the bars, the same clip described by one name, by a set of three names, and by three names with times." height={272}>
      {E => { const x0 = 25, w = E - x0 - 6, px = t => x0 + t / 10 * w;
        return <g>
          <T x={0} y={10} a="start" c={ink.muted}>kHz</T>
          <Img x={x0} y={16} w={w} h={92} href={clipPicture()} sharp={false} /><Hertz x={x0} y={16} h={92} />
          <Axis x={x0} y={112} w={w} from={0} to={10} ticks={[0, 2, 4, 6, 8, 10]} digits={0} /><T x={px(7)} y={126} c={ink.muted}>s</T>
          <T x={x0} y={150} a="start" c={ink.text}>one name</T><T x={x0 + w} y={150} a="end" c={ink.neutral}>motor? alarm?</T>
          <T x={x0} y={171} a="start" c={ink.text}>a set of names</T>
          {[['motor', 'motor'], ['knock', 'knock'], ['alarm', 'alarm']].map(([k], i) => <T key={k} x={x0 + 92 + i * 38} y={171} a="start" c={ink[k]}>{k}</T>)}
          <T x={x0} y={192} a="start" c={ink.text}>names with times</T>
          {truth.map(([k, a, b], i) => <g key={k}><Bar x={px(a)} y={200 + i * 20} w={(b - a) / 10 * w} h={14} kind={k} />
            {k === 'motor' ? <T x={px((a + b) / 2)} y={211} c={ink.text}>motor</T> : k === 'knock' ? <T x={px(b) + 5} y={231} a="start" c={ink.text}>knock</T> : <T x={px(a) - 5} y={251} a="end" c={ink.text}>alarm</T>}</g>)}
          <Axis x={x0} y={260} w={w} from={0} to={10} ticks={[]} />
        </g>; }}
    </Canvas>
    <PowerKey />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function AverageFigure() {
  return <Figure id="acls-average">
    <Canvas label="Two spectrograms of 2.4 seconds: a rising chime, four slanted strokes going up, and a falling chime, the same strokes going down. Beside them the average of every row over time, drawn as two curves that lie on top of each other." height={150} max={340}>
      {E => { const x0 = 25, gap = 9, w = (E - x0 - 2 * gap - 2) / 3, h = 100, y0 = 18, xm = x0 + 2 * (w + gap);
        return <g><Hertz x={x0} y={y0} h={h} />
          {['rising', 'falling'].map((k, i) => <g key={k}><T x={x0 + i * (w + gap) + w / 2} y={11} c={ink[k]}>{k}</T><Img x={x0 + i * (w + gap)} y={y0} w={w} h={h} href={chime[k]()} sharp={false} /><T x={x0 + i * (w + gap) + w / 2} y={y0 + h + 13} c={ink.muted}>2.4 s</T></g>)}
          <T x={xm + w / 2} y={11} c={ink.text}>averages</T><R x={xm} y={y0} w={w} h={h} r={0} sw={1} c={ink.axis} />
          {['rising', 'falling'].map((k, i) => <L key={k} plain c={ink[k]} sw={i ? 1.8 : 3.4} dash={i ? '3 3' : undefined} p={meanBands[i].map((v, b) => [xm + 3 + v * (w - 6), y0 + h - (b + 0.5) / 64 * h])} />)}
          <T x={xm + w / 2} y={y0 + h + 13} c={ink.muted}>louder</T><L c={ink.muted} sw={1.2} p={[[xm + 4, y0 + h + 21], [xm + w - 4, y0 + h + 21]]} />
          <T x={0} y={11} a="start" c={ink.muted}>kHz</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'average of the rising chime', line: true, c: ink.rising }, { name: 'average of the falling chime', line: true, dash: '4 3', c: ink.falling }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

function Cup({ x, y, flip = false, c = ink.neutral, fill = ink.fill }) {
  const s = flip ? -1 : 1;
  return <g><L plain c={c} sw={1.6} p={[[x + s * 9, y - 13], [x + s * 15, y - 13], [x + s * 15, y - 6], [x + s * 8, y - 5]]} /><L plain close c={c} fill={fill} sw={1.6} p={[[x - 10, y - 17], [x + 10, y - 17], [x + 7, y], [x - 7, y]]} /></g>;
}
const Beeps = ({ x, y, c }) => <g>{[0, 1, 2, 3].map(i => <L key={i} plain c={c} sw={3} p={[[x + i * 9, y], [x + i * 9 + 5, y]]} />)}</g>;

export function PictureFigure() {
  const rows = [['1  moved up', 'the same name', 'another name'], ['2  mirrored', 'the same name', 'another name'], ['3  one over the other', 'one hides the other', 'both remain: they add'], ['4  parts of one thing', 'side by side', 'far-apart rows']];
  return <Figure id="acls-picture">
    <Canvas label="Four comparisons of a photograph with a spectrogram. One: a cup moved up is still a cup; beeps moved up turn from timer into alarm. Two: a mirrored cup is still a cup; a mirrored rising chime is a falling chime. Three: a cup in front of a plate hides part of it; two overlapping sounds both leave their marks. Four: the parts of a cup lie side by side; the harmonics of one chime lie in rows far apart." height={390} max={300}>
      {E => { const half = E / 2;
        return <g><T x={half / 2} y={10} c={ink.muted}>photograph</T><T x={1.5 * half} y={10} c={ink.muted}>spectrogram</T>
          {rows.map(([title, photo, sound], i) => { const y = 20 + i * 93, a = half * 0.3, b = half * 0.72, s = half + half * 0.12, u = half + half * 0.6;
            return <g key={title}><T x={0} y={y + 10} a="start" c={ink.text} b>{title}</T>
              <R x={0} y={y + 16} w={half - 5} h={50} r={0} sw={1} c={ink.axis} /><R x={half + 5} y={y + 16} w={half - 5} h={50} r={0} sw={1} c={ink.axis} />
              {i === 0 && <g><Cup x={a} y={y + 62} /><Cup x={b} y={y + 39} /><Beeps x={s} y={y + 54} c={ink.timer} /><Beeps x={u} y={y + 28} c={ink.alarm} /></g>}
              {i === 1 && <g><Cup x={a - 4} y={y + 51} /><Cup x={b + 4} y={y + 51} flip />
                {[0, 1].map(k => <g key={k}><L plain c={ink.rising} sw={3} p={[[s + k * 20, y + 54], [s + k * 20 + 15, y + 30]]} /><L plain c={ink.falling} sw={3} p={[[u + k * 20, y + 30], [u + k * 20 + 15, y + 54]]} /></g>)}</g>}
              {i === 2 && <g><C x={half / 2 + 8} y={y + 40} r={19} c={ink.neutral} fill={ink.faint} /><Cup x={half / 2 - 8} y={y + 56} fill={ink.fill} />
                {[24, 32, 40, 48, 56].map(v => <L key={v} plain c={ink.motor} sw={2.2} p={[[half + half * 0.12, y + v], [half + half * 0.9, y + v]]} />)}{[0.35, 0.55, 0.75].map(v => <L key={v} plain c={ink.knock} sw={3} p={[[half + half * v, y + 20], [half + half * v, y + 62]]} />)}</g>}
              {i === 3 && <g><Cup x={half / 2} y={y + 50} />
                {[56, 43, 32].map((v, k) => <L key={v} plain c={ink.rising} sw={3 - k * 0.6} p={[[half + half * 0.35, y + v + 4], [half + half * 0.65, y + v - 8]]} />)}</g>}
              <T x={half / 2 - 2} y={y + 78} c={ink.neutral}>{photo}</T><T x={1.5 * half + 2} y={y + 78} c={ink.neutral}>{half > 135 || i !== 2 ? sound : 'both remain'}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function NetworkFigure() {
  const layers = [['the table: 64 bands, 500 frames', 64, null], ['8 patterns, 32 rows, 100 steps', 32, 8], ['16 patterns, 16 rows, 100 steps', 16, 16], ['16 patterns, 8 rows, 100 steps', 8, 16]];
  return <Figure id="acls-network">
    <Canvas label="The shapes inside the network, all drawn over the same 10 seconds. The table has 64 bands and 500 frames. Three layers shrink the rows to 32, 16 and 8 while the time axis keeps 100 output steps. At the end there are 6 rows, one per kind, and 100 steps." height={292} max={320}>
      {E => { const x0 = 2, w = E - 14; let y = 16;
        return <g>{layers.map(([name, rows, patterns], i) => { const top = y, h = rows * 0.62, stack = patterns ? 3 : 0; y += h + 32;
          return <g key={name}><T x={0} y={top - 4} a="start" c={ink.text}>{name}</T>
            {list(stack, k => <R key={k} x={x0 + (stack - k) * 3} y={top + (stack - k) * 2.4} w={w} h={h} r={0} sw={1} c={ink.line} fill={ink.fill} />)}
            {i ? <R x={x0} y={top} w={w} h={h} r={0} sw={1.4} c={ink.neutral} fill={ink.fill} /> : <Img x={x0} y={top} w={w} h={h} href={clipPicture()} sharp={false} />}
            <L c={ink.muted} p={[[E / 2, top + h + (stack ? 8 : 2)], [E / 2, top + h + 17]]} /></g>; })}
          <T x={0} y={y - 4} a="start" c={ink.text}>6 kinds, 100 steps</T>
          {['knock', 'alarm', 'timer', 'rising', 'falling', 'motor'].map((k, r) => <g key={k}><R x={x0} y={y + (5 - r) * 7} w={w} h={7} r={0} sw={0.8} c={ink.axis} />
            {truth.filter(e => e[0] === k).map(([, a, b]) => <R key={a} x={x0 + a / 10 * w} y={y + (5 - r) * 7 + 1} w={(b - a) / 10 * w} h={5} r={0} sw={0} c="none" fill={ink[k]} />)}</g>)}
          <T x={x0} y={y + 56} a="start" c={ink.muted}>0 s</T><T x={x0 + w} y={y + 56} a="end" c={ink.muted}>10 s</T></g>; }}
    </Canvas>
    <Key items={[['motor', ink.motor], ['knock', ink.knock], ['alarm', ink.alarm]].map(([name, c]) => ({ name, shape: 'square', c }))} />
  </Figure>;
}

export function ClockFigure() {
  return <Figure id="acls-clock">
    <Canvas label="A ruler from 1.95 to 2.15 seconds with the centres of frames 98 to 107. Output step 20 is made for frames 100 to 104, with centres at 2.00, 2.02, 2.04, 2.06 and 2.08 seconds. Its stretch runs from 1.99 to 2.09 seconds and its centre is at 2.04." height={96} max={340}>
      {E => { const px = t => 6 + (t - 1.95) / 0.2 * (E - 12);
        return <g><T x={px(2.04)} y={10} c={ink.text}>step 20, centre 2.04</T>
          {[19, 20, 21].map(j => { const a = Math.max(1.95, 0.1 * j - 0.01), b = Math.min(2.15, 0.1 * j + 0.09); return <R key={j} x={px(a)} y={17} w={px(b) - px(a)} h={16} r={0} sw={1.4} c={j === 20 ? ink.good : ink.axis} fill={j === 20 ? soft(ink.good) : 'none'} />; })}
          <Mark x={px(2.04)} y={25} size={3.4} shape="diamond" c={ink.text} />
          {list(10, i => 98 + i).map(m => <C key={m} x={px(m * 0.02)} y={48} r={3} c={m >= 100 && m < 105 ? ink.good : ink.line} fill={m >= 100 && m < 105 ? ink.good : ink.fill} />)}
          <T x={px(2.04)} y={66} c={ink.neutral}>frames 100 to 104</T>
          <Axis x={6} y={74} w={E - 12} from={1.95} to={2.15} ticks={[1.99, 2.04, 2.09]} digits={2} /><T x={E} y={88} a="end" c={ink.muted}>s</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export const sixSteps = [0.1, 0.2, 0.9, 0.8, 0.1, 0.1], sixShares = [0.05, 0.05, 0.4, 0.4, 0.05, 0.05];
export const signed = (v, digits = 2) => (Math.abs(v) < 0.5 * 10 ** -digits ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(digits)}`);
/** One row of pushes: an arrow per step, its length the size of the slope. */
export function Pushes({ y, x, w, values }) {
  return <g>{values.map((v, j) => { const at = x + (j + 0.5) * w, size = Math.min(20, 5 + 16 * Math.abs(v));
    return <g key={j}>{Math.abs(v) < 0.005 ? <C x={at} y={y} r={1.8} c={ink.muted} fill={ink.muted} /> : <L c={v > 0 ? ink.good : ink.bad} sw={2} head={5} p={v > 0 ? [[at, y + size / 2], [at, y - size / 2]] : [[at, y - size / 2], [at, y + size / 2]]} />}
      <T x={at} y={y + 23} c={ink.neutral}>{signed(v)}</T></g>; })}</g>;
}
export function PoolFigure() {
  const w = 39;
  return <Figure id="acls-pool">
    <Canvas label={`Six output steps with scores 0.1, 0.2, 0.9, 0.8, 0.1 and 0.1. ${['max', 'average', 'linear softmax'].map(rule => { const { score, slope } = pool(sixSteps, rule); return `${rule}: clip score ${score.toFixed(2)}, pushes ${slope.map(v => signed(v)).join(', ')}`; }).join('. ')}.`} height={266} max={236}>
      {() => <g><T x={0} y={10} a="start" c={ink.text}>step scores of one kind</T>
        {sixSteps.map((v, j) => <g key={j}><R x={j * w + 6} y={66 - v * 36} w={w - 12} h={v * 36} r={0} sw={1} c={ink.knock} fill={soft(ink.knock)} /><T x={(j + 0.5) * w} y={62 - v * 36} c={ink.text}>{v}</T></g>)}
        <L plain c={ink.axis} sw={1} p={[[0, 66], [6 * w, 66]]} />
        {['max', 'average', 'linear softmax'].map((rule, i) => { const { score, slope } = pool(sixSteps, rule), y = 88 + i * 62;
          return <g key={rule}><T x={0} y={y} a="start" c={ink.text} b>{rule}</T><T x={234} y={y} a="end" c={ink.text}>{`clip ${score.toFixed(2)}`}</T><Pushes x={0} y={y + 16} w={w} values={slope} /></g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'a “yes” pushes this step up', line: true, c: ink.good }, { name: 'a “yes” pushes it down', line: true, c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export const twenty = [.1, .2, .7, .8, .4, .7, .6, .2, .1, .1, .6, .1, .1, .3, .6, .9, .8, .7, .6, .2];
export function RunsFigure() {
  const on = twenty.map(v => v >= 0.5), rows = [['score of 0.5 or more', runs(on)], ['then majority of 3 steps', runs(smooth(on, 3))], ['then majority of 5 steps', runs(smooth(on, 5))], ['or: 0.7 or more', runs(twenty.map(v => v >= 0.7))], ['close gaps of 1, drop under 3', dropShort(closeGaps(runs(on), 1), 3)], ['drop under 3, close gaps of 1', closeGaps(dropShort(runs(on), 3), 1)]];
  return <Figure id="acls-runs">
    <Canvas label={`Twenty output steps with scores ${twenty.join(', ')}. ${rows.map(([name, found]) => `${name}: ${found.map(([a, b]) => `steps ${a} to ${b - 1}`).join(', ')}`).join('. ')}.`} height={278} max={320}>
      {E => { const w = E / 20;
        return <g>{twenty.map((v, j) => <R key={j} x={j * w + 1} y={52 - v * 46} w={w - 2} h={v * 46} r={0} sw={0} c="none" fill={v >= 0.5 ? ink.motor : ink.line} />)}
          <L plain c={ink.text} dash="3 3" sw={1.2} p={[[0, 29], [E, 29]]} />
          {[0, 5, 10, 15].map(j => <T key={j} x={(j + 0.5) * w} y={64} c={ink.muted}>{j}</T>)}<T x={E} y={64} a="end" c={ink.muted}>19</T>
          {rows.map(([name, found], i) => { const y = 84 + i * 33; return <g key={name}><T x={0} y={y} a="start" c={ink.text}>{name}</T>
            {list(20, j => <R key={j} x={j * w} y={y + 5} w={w} h={11} r={0} sw={0.8} c={ink.axis} />)}
            {found.map(([a, b]) => <R key={a} x={a * w} y={y + 5} w={(b - a) * w} h={11} r={0} sw={1} c={ink.motor} fill={ink.motor} />)}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'threshold 0.5', line: true, dash: '3 3', c: ink.text }, { name: 'steps in an event', shape: 'square', c: ink.motor }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const lanes = ['motor', 'knock', 'alarm', 'timer'];
/** Truth above, output below, for each kind, over 10 seconds; then the ten scoring segments. */
export function Lanes({ x, w, y, found, reference = truth }) {
  const px = t => x + t / 10 * w;
  return <g>{lanes.map((k, i) => <g key={k}><T x={x - 5} y={y + i * 30 + 17} a="end" c={ink[k]}>{k}</T>
    <R x={x} y={y + i * 30} w={w} h={26} r={0} sw={0.8} c={ink.axis} />
    {reference.filter(e => e[0] === k).map(([, a, b]) => <Bar key={a} x={px(a)} y={y + i * 30 + 2} w={px(b) - px(a)} h={10} kind={k} solid />)}
    {found.filter(e => e[0] === k).map(([, a, b], j) => <Bar key={j} x={px(a)} y={y + i * 30 + 14} w={px(b) - px(a)} h={10} kind={k} />)}</g>)}</g>;
}
export function Squares({ x, w, y, found, reference = truth }) {
  const { cells } = segmentCounts(reference, found), s = w / 10;
  return <g>{lanes.map((k, i) => <g key={k}><T x={x - 5} y={y + i * 17 + 12} a="end" c={ink[k]}>{k}</T>
    {list(10, j => { const id = `${k}:${j}`, t = cells.truth.has(id), f = cells.found.has(id), at = x + j * s, top = y + i * 17;
      return <g key={j}><R x={at} y={top} w={s} h={17} r={0} sw={0.8} c={ink.axis} />{t && f && <R x={at + 3} y={top + 3} w={s - 6} h={11} r={0} sw={0} c="none" fill={ink.text} />}
        {f && !t && <Mark x={at + s / 2} y={top + 8.5} size={3.8} shape="cross" c={ink.bad} />}{t && !f && <Hatch x={at + 3} y={top + 3} w={s - 6} h={11} c={ink.neutral} gap={4} />}</g>; })}</g>)}</g>;
}
export const VerdictKey = () => <Key items={[{ name: 'correct', shape: 'square', c: ink.text }, { name: 'false: found, not there', shape: 'cross', c: ink.bad }, { name: 'missed: there, not found', shape: 'hatched', c: ink.neutral }]} />;

export function ScoringFigure() {
  const s = segmentCounts(truth, output), e = eventCounts(truth, output);
  return <Figure id="acls-scoring">
    <Canvas label={`Above, the true events, filled, and the output, outlined, for motor, knock, alarm and timer over 10 seconds. The motor was found in two pieces, 1.1 to 4.2 and 4.5 to 6.1. Below, ten squares per kind, one per second: ${s.correct} correct, ${s.false} false, ${s.missed} missed. As events: ${e.correct} correct, ${e.false} false, ${e.missed} missed.`} height={242}>
      {E => { const x = 40, w = E - x - 2;
        return <g><Lanes x={x} w={w} y={2} found={output} /><Axis x={x} y={122} w={w} from={0} to={10} ticks={[0, 2, 4, 6, 8, 10]} digits={0} /><T x={x + 0.9 * w} y={136} c={ink.muted}>s</T>
          <Squares x={x} w={w} y={148} found={output} /><T x={x} y={231} a="start" c={ink.text}>{`${s.correct} correct, ${s.false} false, ${s.missed} missed`}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'true event', shape: 'square', c: ink.motor }, { name: 'output', shape: 'square', hollow: true, c: ink.motor }]} /><VerdictKey />
  </Figure>;
}
export function ToleranceFigure() {
  const zones = [['motor', 1, 6, 2.5, [[1.1, 4.2, true]]], ['knock', 2.3, 3.1, 0.4, [[2.4, 3.45, true]]]];
  return <Figure id="acls-tolerance">
    <Canvas label="Tolerance zones of two true events. Motor, 1.0 to 6.0 seconds: the start may lie from 0.8 to 1.2, the end from 3.5 to 8.5. The first output piece, 1.1 to 4.2, fits. Knock, 2.3 to 3.1 seconds: start from 2.1 to 2.5, end from 2.7 to 3.5. The output 2.4 to 3.45 fits." height={132} max={340}>
      {E => { const px = t => 2 + t / 9 * (E - 4);
        return <g>{zones.map(([k, a, b, late, found], i) => { const y = 14 + i * 52;
          return <g key={k}><T x={px(0)} y={y - 3} a="start" c={ink[k]}>{k}</T>
            <R x={px(a - 0.2)} y={y} w={px(0.4) - px(0)} h={30} r={0} sw={1} dash="3 2" c={ink.text} fill={ink.faint} /><R x={px(b - late)} y={y} w={px(2 * late) - px(0)} h={30} r={0} sw={1} dash="3 2" c={ink.text} fill={ink.faint} />
            <Bar x={px(a)} y={y + 3} w={px(b) - px(a)} h={10} kind={k} solid />{found.map(([c, d]) => <Bar key={c} x={px(c)} y={y + 17} w={px(d) - px(c)} h={10} kind={k} />)}</g>; })}
          <Axis x={px(0)} y={102} w={px(9) - px(0)} from={0} to={9} ticks={[0, 3, 6, 9]} digits={0} /><T x={px(7.5)} y={116} c={ink.muted}>s</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'where a start or an end may lie', line: true, dash: '3 2', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function DayFigure() {
  let s = 12345; const random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const marks = list(86, () => random() * 24);
  return <Figure id="acls-day">
    <Canvas label="One day as a strip of 24 hours. Eighty-six thin marks, false alarms at random times, and one real alarm at about 15 hours, marked with a diamond." height={62} max={360}>
      {E => { const px = h => 4 + h / 24 * (E - 8);
        return <g><R x={px(0)} y={14} w={px(24) - px(0)} h={22} r={0} sw={1} c={ink.axis} />{marks.map((h, i) => <L key={i} plain c={ink.bad} sw={1.3} p={[[px(h), 15], [px(h), 35]]} />)}
          <L plain c={ink.good} sw={3.4} p={[[px(15.2), 12], [px(15.2), 38]]} /><Mark x={px(15.2)} y={7} size={3.6} shape="diamond" c={ink.good} />
          <Axis x={px(0)} y={42} w={px(24) - px(0)} from={0} to={24} ticks={[0, 6, 12, 18]} digits={0} /><T x={px(24)} y={56} a="end" c={ink.muted}>24 h</T></g>; }}
    </Canvas>
    <Key items={[{ name: '86 false alarms', line: true, c: ink.bad }, { name: '1 real alarm', shape: 'diamond', c: ink.good }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function SplitFigure() {
  const homes = 8, clips = 6, tested = [[1], [2, 4], [0, 3], [5], [2], [1, 4], [0], [3, 5]], byClip = (h, c) => tested[h].includes(c), byHome = h => h === 2 || h === 6;
  const Grid = ({ y, test, title, note }) => <g><T x={0} y={y} a="start" c={ink.text} b>{title}</T>
    {list(homes, h => list(clips, c => { const isTest = test(h, c); return <g key={`${h}:${c}`}><R x={h * 29} y={y + 6 + c * 12} w={25} h={10} r={1} sw={1.2} c={isTest ? ink.good : ink.line} fill={isTest ? ink.good : ink.faint} /></g>; }))}
    <T x={0} y={y + 91} a="start" c={ink.neutral}>{note}</T></g>;
  return <Figure id="acls-split">
    <Canvas label="Eight homes as columns, six clips in each. Split by clip: twelve test clips are scattered, and every home has clips on both sides. Split by home: two whole columns are the test, and no home is on both sides." height={222} max={236}>
      {() => <g><Grid y={10} title="split by clip" test={byClip} note="homes are on both sides" /><Grid y={124} title="split by home" test={byHome} note="each home is on one side" /></g>}
    </Canvas>
    <Key items={[{ name: 'training clip', shape: 'square', hollow: true, c: ink.line }, { name: 'test clip', shape: 'square', c: ink.good }]} />
    <p className="acls-caption-note">One column is one home, one small box is one clip.</p>
  </Figure>;
}

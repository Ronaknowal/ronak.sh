import { Axis, C, Canvas, Cells, Figure, Img, Key, L, Mark, R, T, ink, num } from './AfShared.jsx';
import { applyBands, melFilters, picture, scaled, table } from '../../../data/audio-sampling-model.js';
import { FS, clip, list, midway, powers, sizes, tinyRound, tinyTable, tinyTarget } from '../../../data/audio-synthesis-model.js';
import { arms, bands } from '../../../data/audio-synthesis-results.js';

/* Static drawings of the audio synthesis lesson, in reading order. Curves are computed here or read from the programmes' results. */

const once = make => { let kept; return () => (kept ??= make()); };
/** A long wave as an outline: lowest and highest value in each of `steps` slices. */
export function Outline({ x, y, w, h, data, c = ink.want, top = 0.5, steps = 200 }) {
  const size = data.length / steps, rows = list(steps, i => { let lo = 0, hi = 0; for (let n = Math.floor(i * size); n < (i + 1) * size; n++) { lo = Math.min(lo, data[n]); hi = Math.max(hi, data[n]); } return [lo, hi]; });
  const px = i => x + (i + 0.5) / steps * w, py = v => y + h / 2 - v / top * h / 2;
  return <L plain close c={c} fill={c} o={0.55} sw={1} p={[...rows.map((r, i) => [px(i), py(r[1])]), ...rows.map((r, i) => [px(steps - 1 - i), py(rows[steps - 1 - i][0])])]} />;
}
const Curve = ({ x, y, w, f, from, to, n = 300, c, sw = 2, dash }) => <L plain c={c} sw={sw} dash={dash} p={list(n + 1, i => [x + i / n * w, y - f(from + (to - from) * i / n)])} />;

/* ------------------------------------------------------------ section 1 */

const melPicture = once(() => { const A = melFilters(); return picture(scaled(table().map(col => applyBands(A, col)), 60)); });
export function OpeningFigure() {
  return <Figure id="afun-opening">
    <Canvas label="Three stages from top to bottom. A wave of 19,200 samples. A mel table of 121 columns and 80 rows, 9,680 numbers. Then an empty line with a question mark: 19,200 samples wanted." height={226} max={330}>
      {E => <g>
        <T x={0} y={10} a="start" c={ink.want}>a wave: 19,200 samples</T><Outline x={0} y={14} w={E} h={42} data={clip} />
        <L c={ink.muted} p={[[E / 2, 60], [E / 2, 76]]} />
        <T x={0} y={90} a="start" c={ink.code}>its mel table: 121 × 80 = 9,680</T><Img x={0} y={96} w={E} h={60} href={melPicture()} />
        <L c={ink.made} p={[[E / 2, 160], [E / 2, 176]]} /><T x={E / 2 + 10} y={172} a="start" c={ink.made}>this lesson</T>
        <T x={0} y={190} a="start" c={ink.made}>19,200 samples wanted</T>
        <L plain c={ink.line} dash="4 4" sw={1.4} p={[[0, 208], [E / 2 - 14, 208]]} /><L plain c={ink.line} dash="4 4" sw={1.4} p={[[E / 2 + 14, 208], [E, 208]]} /><T x={E / 2} y={212} c={ink.made} b>?</T></g>}
    </Canvas>
  </Figure>;
}

const pulsesOut = once(() => { const y = []; for (let n = 0; n < 720; n++) y.push((n % 160 === 0 ? 1 : 0) + 1.273 * (y[n - 1] ?? 0) - 0.81 * (y[n - 2] ?? 0)); return y.slice(160); });
export function RecipeFigure() {
  const answer = f => { const a = 2 * Math.PI * f / FS, re = 1 - 1.273 * Math.cos(a) + 0.81 * Math.cos(2 * a), im = 1.273 * Math.sin(a) - 0.81 * Math.sin(2 * a); return 1 / Math.hypot(re, im); };
  return <Figure id="afun-recipe">
    <Canvas label="Source and filter. Top: single pulses 160 samples apart. Middle: how strongly the filter answers each frequency, with one peak near 2,000 hertz. Bottom: every pulse has become a short ringing wave." height={262} max={330}>
      {E => { const px = n => n / 480 * (E - 4) + 2;
        return <g><T x={0} y={10} a="start" c={ink.code}>source: a pulse every 10 ms</T>
          <L plain c={ink.axis} sw={1} p={[[0, 50], [E, 50]]} />{[0, 160, 320, 480].map(n => <L key={n} plain c={ink.code} sw={2.4} p={[[px(n), 50], [px(n), 20]]} />)}
          <T x={0} y={76} a="start" c={ink.neutral}>filter: strength per frequency</T>
          <Curve x={4} y={140} w={E - 12} from={0} to={8000} f={f => answer(f) * 8} c={ink.neutral} /><Axis x={4} y={140} w={E - 12} from={0} to={8} ticks={[0, 2, 4, 6, 8]} name="kHz" digits={0} />
          <T x={0} y={190} a="start" c={ink.made}>output: the filter rings</T>
          <L plain c={ink.axis} sw={1} p={[[0, 222], [E, 222]]} /><L plain c={ink.made} sw={1.6} p={list(481, n => [px(n), 222 - 11 * (pulsesOut()[n] ?? 0)])} />
          <T x={E / 2} y={258} c={ink.muted}>30 ms</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export const bursts = flipped => Float64Array.from({ length: 2560 }, (_, n) => {
  const part = (from, f, sign) => { const j = n - from; return j >= 0 && j < 640 ? sign * Math.sin(2 * Math.PI * f * j / FS) * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / 640)) : 0; };
  return part(320, 100, 1) + part(1600, 150, flipped ? -1 : 1);
});
const burstPicture = once(() => picture(scaled(powers(bursts(false)).map(col => col.subarray(0, 16)), 40)));
export function TwoWavesFigure() {
  return <Figure id="afun-two-waves">
    <Canvas label="Two waves of two short bursts each. The second burst of wave B is upside down. Below, one table of magnitudes that belongs to both." height={222} max={330}>
      {E => <g>{[['wave A', false, ink.want, 44], ['wave B: second burst upside down', true, ink.made, 114]].map(([name, flip, c, y]) => <g key={name}><T x={0} y={y - 32} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />
          <L plain c={c} sw={1.8} p={list(641, i => [i / 640 * E, y - 24 * (bursts(flip)[4 * i] ?? 0)])} /></g>)}
        <T x={0} y={158} a="start" c={ink.code}>magnitudes of A, and of B</T><Img x={0} y={164} w={E} h={40} href={burstPicture()} />
        <T x={E / 2} y={218} c={ink.muted}>160 ms, 0 to 600 Hz</T></g>}
    </Canvas>
  </Figure>;
}

/** Two neighbouring frames of a tone between their centres, and what they add up to. */
export function FramePair({ y, E, f, reset = true, h = 17 }) {
  const w = t => (Math.abs(t) < 0.0125 ? 0.5 + 0.5 * Math.cos(2 * Math.PI * t / 0.025) : 0), turn = 2 * Math.PI * f, a = t => Math.cos(turn * t), b = t => Math.cos(turn * (reset ? t - 0.01 : t));
  return <g><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />
    <Curve x={0} y={y} w={E} from={0} to={0.01} f={t => h * w(t) * a(t)} c={ink.code} sw={1.8} /><Curve x={0} y={y} w={E} from={0} to={0.01} f={t => h * w(t - 0.01) * b(t)} c={ink.second} sw={1.8} />
    <L plain c={ink.axis} sw={1} p={[[0, y + 2.6 * h], [E, y + 2.6 * h]]} />
    <Curve x={0} y={y + 2.6 * h} w={E} from={0} to={0.01} f={t => { const p = w(t) ** 2, q = w(t - 0.01) ** 2; return h * (p * a(t) + q * b(t)) / (p + q); }} c={ink.made} sw={2} /></g>;
}
export function JoinFigure() {
  return <Figure id="afun-join">
    <Canvas label="Two neighbouring frames of a tone, both started at the top of the wave at their own centres, 10 milliseconds apart. At 1,000 hertz the two copies agree everywhere and join to a full tone. At 1,050 hertz they are opposite halfway and the joined tone vanishes there." height={246} max={340}>
      {E => <g>{[1000, 1050].map((f, i) => <g key={f}><T x={0} y={10 + i * 108} a="start" c={ink.text}>{`${f === 1000 ? '1,000 Hz: 10 turns' : '1,050 Hz: 10.5 turns'} per hop`}</T><FramePair y={36 + i * 108} E={E} f={f} /></g>)}
        <Axis x={0.01} y={214} w={E - 0.02} from={0} to={10} ticks={[2.5, 5, 7.5]} name="ms from the first frame’s centre" /></g>}
    </Canvas>
    <Key items={[{ name: 'first frame', line: true, c: ink.code }, { name: 'second frame', line: true, c: ink.second }, { name: 'joined', line: true, c: ink.made }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function LoopFigure() {
  const x = [0, 1, 0, 0], t = tinyTable(x), now = sizes(t), next = tinyRound(x), angle = ([a, b]) => `${num(Math.atan2(b, a) * 180 / Math.PI, 0)}°`.replace('−180', '180');
  const grid = (y, title, rows, c) => <g><T x={0} y={y - 6} a="start" c={c}>{title}</T>{rows.map((_, m) => <T key={m} x={0} y={y + 12.6 + m * 18} a="start" c={ink.muted}>{`frame ${m}`}</T>)}<Cells x={52} y={y} w={44} rows={rows} c={c} text={c} /></g>;
  return <Figure id="afun-loop">
    <Canvas label="One round of Griffin-Lim on four samples. The guess 0, 1, 0, 0 has a table of two frames with sizes of one half and certain angles. The sizes are replaced by the targets 3, 1, 1, 1 and 2, 0, 2, 0. The angles are kept. Adding the frames back gives 0, 2.5, 0.5, 1.5, the next guess." height={318} max={260}>
      {E => <g>
        <T x={0} y={14} a="start" c={ink.made}>guess</T><Cells x={52} y={2} w={44} rows={[x.map(v => num(v))]} c={ink.made} text={ink.made} />
        <L c={ink.muted} p={[[140, 22], [140, 34]]} />
        {grid(54, 'its sizes: thrown away', now.map(r => r.map(v => num(v))), ink.muted)}
        {grid(114, 'the target sizes: put in', tinyTarget.map(r => r.map(v => num(v))), ink.code)}
        {grid(174, 'its angles: kept', t.map(r => r.map(angle)), ink.made)}
        <L c={ink.muted} p={[[140, 212], [140, 228]]} /><T x={0} y={242} a="start" c={ink.neutral}>window again, add, divide</T>
        <L c={ink.muted} p={[[140, 246], [140, 260]]} />
        <T x={0} y={276} a="start" c={ink.made}>next</T><Cells x={52} y={264} w={44} rows={[next.map(v => num(v))]} c={ink.made} text={ink.made} />
        <T x={0} y={304} a="start" c={ink.muted}>and round again</T></g>}
    </Canvas>
  </Figure>;
}

export function ArmsFigure() {
  const rows = [['true sizes, searched angles', 'true', 'searched', ink.code], ['mel sizes, searched angles', 'mel', 'searched', ink.second], ['mel sizes, true angles', 'mel', 'true angles', ink.made]];
  return <Figure id="afun-arms">
    <Canvas label="Results on two generated clips. With searched angles the correlation with the original wave lies near zero for both kinds of sizes. With mel sizes and the true angles it is about 0.99." height={318} max={340}>
      {E => { const x0 = 16, w = E - 32, gap = v => x0 + (v + 30) / 30 * w, cor = v => x0 + (v + 1) / 2 * w;
        return <g>{[['gap, dB (lower fits better)', gap, 1, [-30, -20, -10, 0], 0], ['correlation with the original wave', cor, 2, [-1, -0.5, 0, 0.5, 1], 160]].map(([title, px, column, ticks, y]) => <g key={title}><T x={0} y={y + 10} a="start" c={ink.text}>{title}</T>
          {rows.map(([name, source, kind, c], i) => { const base = y + 40 + i * 32, mine = arms.filter(r => r[1] === source && r[2] === kind);
            return <g key={name}><T x={0} y={base - 11} a="start" c={c}>{name}</T><L plain c={ink.faint} sw={1} p={[[x0, base], [x0 + w, base]]} />
              {mine.map((r, j) => <Mark key={j} x={px(r[2 + column])} y={base + (r[0] === 'see-two' ? -2.5 : 3.5)} size={3} c={c} hollow={r[0] !== 'see-two'} />)}</g>; })}
          <Axis x={x0} y={y + 112} w={w} from={ticks[0]} to={ticks.at(-1)} ticks={ticks} /></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'see-two, one mark per random start', shape: 'circle', c: ink.neutral }, { name: 'second clip', shape: 'circle', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function TreeFigure() {
  return <Figure id="afun-tree">
    <Canvas label="Sixteen past samples at the bottom, four layers above them. In each layer a node reads two nodes of the row below, 1, 2, 4 and 8 places apart. The one node at the top depends on all sixteen samples." height={210} max={330}>
      {E => { const px = i => 6 + i * (E - 74) / 15, py = l => 170 - l * 38, reads = [1, 2, 4, 8];
        return <g>{reads.flatMap((d, l) => list(16, i => i).filter(i => i % (2 * d) === 2 * d - 1).flatMap(i => [[i, l], [i - d, l]].map(([j]) => <L key={`${l}:${i}:${j}`} plain c={ink.made} sw={1.5} p={[[px(j), py(l)], [px(i), py(l + 1)]]} />)))}
          {list(5, l => list(16, i => { const on = l === 0 || i % 2 ** l === 2 ** l - 1; return <C key={`${l}:${i}`} x={px(i)} y={py(l)} r={on ? 3.4 : 2} c={on ? (l ? ink.made : ink.want) : ink.axis} fill={on ? (l ? ink.made : ink.want) : ink.ground} sw={1.2} />; }))}
          {reads.map((d, l) => <T key={d} x={E} y={py(l + 1) + 22} a="end" c={ink.neutral}>{`${d} apart`}</T>)}
          <T x={px(15) + 8} y={py(4) - 6} a="end" c={ink.made}>scores for the next sample</T>
          <T x={0} y={194} a="start" c={ink.want}>16 past samples</T><T x={px(15) + 8} y={194} a="end" c={ink.muted}>newest</T></g>; }}
    </Canvas>
  </Figure>;
}

export function LevelsFigure() {
  const mu = list(256, i => { const v = 2 * i / 255 - 1; return Math.sign(v) * (256 ** Math.abs(v) - 1) / 255; }).filter(v => v >= 0 && v <= 0.04), even = list(6, i => i / 128).filter(v => v <= 0.04);
  return <Figure id="afun-levels">
    <Canvas label="The levels that 8 bits can store between 0 and 0.04. Even steps give six. Mu-law gives fifty-six, closest together near zero." height={122} max={330}>
      {E => { const w = E - 26, px = v => 4 + v / 0.04 * w;
        return <g>{[[`even steps: ${even.length} levels here`, even, ink.muted, 14], [`mu-law: ${mu.length} levels here`, mu, ink.code, 56]].map(([name, values, c, y]) => <g key={name}><T x={0} y={y - 4} a="start" c={c}>{name}</T>{values.map(v => <L key={v} plain c={c} sw={values === mu ? 1 : 2} p={[[px(v), y + 2], [px(v), y + 22]]} />)}</g>)}
          <Axis x={4} y={86} w={w} from={0} to={0.04} ticks={[0, 0.01, 0.02, 0.03, 0.04]} digits={2} name="sample value" /></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function FlatFigure() {
  const rows = [['the recording', [0, 1, 0, -1], ink.want, 0.25, ''], ['one sample early', [1, 0, -1, 0], ink.made, 0, 'squared error 1.0, size loss 0'], ['flat', [0, 0, 0, 0], ink.bad, null, 'squared error 0.5, size loss 2']];
  return <Figure id="afun-flat">
    <Canvas label="A tone of four samples per turn, the same tone one sample early, and silence. Squared error is 1 for the shifted tone and only 0.5 for silence. The size loss is 0 for the shifted tone and 2 for silence." height={236} max={320}>
      {E => <g>{rows.map(([name, v, c, turn, note], i) => { const y = 42 + 80 * i, px = n => 6 + n / 8 * (E - 12);
        return <g key={name}><T x={0} y={y - 27} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />
          {turn !== null && <Curve x={6} y={y} w={E - 12} from={0} to={8} f={n => 18 * Math.cos(2 * Math.PI * (n / 4 - turn))} c={c} sw={1.5} />}
          {list(9, n => <C key={n} x={px(n)} y={y - 18 * v[n % 4]} r={3} c={c} fill={c} sw={0} />)}
          {note && <T x={0} y={y + 32} a="start" c={ink.neutral}>{note}</T>}</g>; })}</g>}
    </Canvas>
  </Figure>;
}

const Box = ({ x, y, w, name, on }) => <g><R x={x} y={y} w={w} h={24} c={on ? ink.made : ink.line} fill={ink.fill} sw={on ? 2.6 : 1.4} dash={on ? undefined : '4 3'} /><T x={x + w / 2} y={y + 15.6} c={on ? ink.made : ink.muted}>{name}</T></g>;
export function TurnsFigure() {
  return <Figure id="afun-turns">
    <Canvas label="Training takes turns. In the judge's turn, a recording and a generated wave go to the judge, and only the judge is changed. In the generator's turn, a mel table goes to the generator, its wave goes to the judge, and only the generator is changed." height={222} max={300}>
      {E => <g><T x={0} y={10} a="start" c={ink.text}>1. the judge’s turn</T>
        <T x={0} y={40} a="start" c={ink.want}>recording</T><T x={0} y={72} a="start" c={ink.made}>generated</T>
        <L c={ink.want} p={[[62, 37], [96, 48]]} /><L c={ink.made} p={[[62, 69], [96, 56]]} /><Box x={100} y={40} w={52} name="judge" on />
        <L c={ink.muted} p={[[154, 52], [170, 52]]} /><T x={174} y={46} a="start" c={ink.want}>towards 1</T><T x={174} y={66} a="start" c={ink.made}>towards 0</T>
        <T x={0} y={108} a="start" c={ink.text}>2. the generator’s turn</T>
        <T x={0} y={140} a="start" c={ink.code}>mel</T><L c={ink.code} p={[[22, 136], [34, 136]]} /><Box x={38} y={124} w={66} name="generator" on />
        <L c={ink.made} p={[[106, 136], [124, 136]]} /><Box x={128} y={124} w={44} name="judge" /><L c={ink.muted} p={[[174, 136], [186, 136]]} /><T x={188} y={140} a="start" c={ink.made}>to 1</T>
        <L c={ink.made} p={[[115, 136], [115, 164], [128, 164]]} /><T x={132} y={168} a="start" c={ink.code}>mel close to</T><T x={132} y={182} a="start" c={ink.code}>the true mel</T>
        <T x={0} y={212} a="start" c={ink.muted}>solid: changed. dashed: held</T></g>}
    </Canvas>
  </Figure>;
}

export function FoldFigure() {
  const hues = [ink.code, ink.made, ink.second];
  return <Figure id="afun-fold">
    <Canvas label="Twelve samples in a row, numbered 0 to 11. The same samples written in rows of three: samples 0, 3, 6 and 9 now stand in one column." height={134} max={300}>
      {E => { const w = Math.min(24, (E - 4) / 12); return <g>{list(12, n => <Cells key={n} x={2 + n * w} y={2} w={w} rows={[[String(n)]]} c={hues[n % 3]} text={hues[n % 3]} sw={1.6} />)}
        <L c={ink.muted} p={[[36, 24], [36, 42]]} /><T x={48} y={37} a="start" c={ink.neutral}>rows of 3</T>
        {list(12, n => <Cells key={n} x={2 + (n % 3) * w} y={46 + 20 * Math.floor(n / 3)} w={w} h={20} rows={[[String(n)]]} c={hues[n % 3]} text={hues[n % 3]} sw={1.6} />)}
        <T x={3 * w + 14} y={76} a="start" c={ink.neutral}>a column holds</T><T x={3 * w + 14} y={90} a="start" c={ink.neutral}>every third sample</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function CodecFigure() {
  const chosen = [3, 0, 5, 2, 6, 1, 4, 3];
  return <Figure id="afun-codec">
    <Canvas label="A codec from top to bottom. 1,920 samples, 80 milliseconds, enter the encoder. It returns one list of numbers. Eight codebooks in turn give one row number each: eight row numbers of 11 bits, 88 bits. The decoder turns the chosen rows back into 1,920 samples." height={318} max={300}>
      {E => { const x = E / 2, slice = clip.slice(7000, 7640), wave = (y, c) => <L plain c={c} sw={1.5} p={list(161, i => [x - 90 + i / 160 * 180, y - 26 * slice[i * 4 < 640 ? i * 4 : 639]])} />, funnel = (y, a, b, name) => <g><L plain close c={ink.made} fill={ink.fill} sw={2} p={[[x - a, y], [x + a, y], [x + b, y + 26], [x - b, y + 26]]} /><T x={x} y={y + 17} c={ink.made}>{name}</T></g>;
        return <g><T x={x} y={10} c={ink.want}>1,920 samples, 80 ms</T>{wave(30, ink.want)}{funnel(48, 90, 34, 'encoder')}
          <L c={ink.muted} p={[[x, 76], [x, 90]]} /><T x={x} y={102} c={ink.neutral}>one list of numbers</T><L c={ink.muted} p={[[x, 107], [x, 121]]} />
          {chosen.map((row, q) => <g key={q}>{list(7, i => <R key={i} x={x - 110 + q * 28} y={126 + i * 7} w={22} h={6} r={0} sw={0.8} c={i === row ? ink.code : ink.axis} fill={i === row ? ink.code : ink.fill} />)}<T x={x - 99 + q * 28} y={188} c={ink.muted}>{q + 1}</T></g>)}
          <T x={x} y={204} c={ink.code}>8 row numbers × 11 bits = 88 bits</T><L c={ink.muted} p={[[x, 209], [x, 223]]} />
          {funnel(228, 34, 90, 'decoder')}{wave(276, ink.made)}<T x={x} y={310} c={ink.made}>1,920 samples</T></g>; }}
    </Canvas>
  </Figure>;
}

export function StagesFigure() {
  const crosses = [[[0.5, 0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, -0.5]], [[0.9, 0.5], [0.5, 0.9], [0.1, 0.5], [0.5, 0.1]], [[0.6, 0.9], [0.5, 1], [0.4, 0.9], [0.5, 0.8]]];
  const hues = [ink.code, ink.second, ink.made];
  return <Figure id="afun-stages">
    <Canvas label="The code as a point in the plane at 0.62, 0.90. The first codebook reaches 0.5, 0.5. The second adds 0, 0.4. The third adds 0.1, 0 and ends 0.02 beside the point." height={226} max={260}>
      {E => { const k = 124, px = v => E / 2 - 32 + v * k, py = v => 134 - v * k;
        return <g><L plain c={ink.axis} sw={1} p={[[px(-0.65), py(0)], [px(1.1), py(0)]]} /><L plain c={ink.axis} sw={1} p={[[px(0), py(-0.65)], [px(0), py(1.05)]]} />
          {crosses.flatMap((rows, q) => rows.map((p, i) => <Mark key={`${q}:${i}`} x={px(p[0])} y={py(p[1])} size={2.6} shape="cross" c={hues[q]} />))}
          <L c={ink.code} sw={2} p={[[px(0), py(0)], [px(0.485), py(0.485)]]} /><L c={ink.second} sw={2} p={[[px(0.5), py(0.52)], [px(0.5), py(0.87)]]} /><L c={ink.made} sw={2} head={4} p={[[px(0.5), py(0.9)], [px(0.585), py(0.9)]]} />
          <C x={px(0.62)} y={py(0.9)} r={3} c={ink.want} fill={ink.want} sw={0} />
          <T x={px(0.66)} y={py(0.93)} a="start" c={ink.want}>code</T><T x={px(0.3)} y={py(0.17)} a="start" c={ink.code}>stage 1</T><T x={px(0.55)} y={py(0.66)} a="start" c={ink.second}>stage 2</T><T x={px(0.36)} y={py(0.98)} a="end" c={ink.made}>stage 3</T>
          <T x={px(1.02)} y={py(0) + 13} c={ink.muted}>1</T><T x={px(0) - 6} y={py(1) + 3} a="end" c={ink.muted}>1</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'rows of codebook 1', shape: 'cross', c: ink.code }, { name: 'of codebook 2, placed where stage 1 ended', shape: 'cross', c: ink.second }, { name: 'of codebook 3, where stage 2 ended', shape: 'cross', c: ink.made }]} />
  </Figure>;
}

export function BandsFigure() {
  const names = [['below 1 kHz', 1, ink.code], ['1 to 4 kHz', 2, ink.second], ['above 4 kHz', 3, ink.bad]];
  return <Figure id="afun-bands">
    <Canvas label="Signal over error in decibels against the number of codebooks, from 1 to 8, in three frequency bands. The band below 1 kilohertz is always far ahead." height={196} max={330}>
      {E => { const x0 = 24, w = E - x0 - 8, px = q => x0 + (q - 1) / 7 * w, py = v => 154 - v * 9;
        return <g><T x={0} y={10} a="start" c={ink.text}>signal over error, dB</T>{[0, 5, 10, 15].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
          {names.map(([name, i, c]) => <g key={name}><L plain c={c} sw={2} p={bands.map(r => [px(r[0]), py(r[i])])} />{bands.map(r => <Mark key={r[0]} x={px(r[0])} y={py(r[i])} c={c} size={2.8} />)}</g>)}
          <Axis x={x0} y={154} w={w} from={1} to={8} ticks={list(8, i => i + 1)} name="codebooks" digits={0} /></g>; }}
    </Canvas>
    <Key items={names.map(([name, , c]) => ({ name, shape: 'circle', c }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function DelayFigure() {
  const parts = [['collect one code frame, 20 ms', 0, 20, ink.want], ['look ahead, 10 ms', 20, 30, ink.code], ['compute, 5 ms', 30, 35, ink.second]];
  return <Figure id="afun-delay">
    <Canvas label="A time line from 0 to 40 milliseconds. One code frame is collected for 20 milliseconds, then 10 milliseconds of look-ahead, then 5 of computing. The sound that came in at time 0 goes out at 35 milliseconds." height={160} max={330}>
      {E => { const px = t => 6 + t / 40 * (E - 12);
        return <g>{parts.map(([name, a, b, c], i) => <g key={name}><T x={Math.min(px(a), E - name.length * 6.2)} y={12 + 34 * i} a="start" c={c}>{name}</T><R x={px(a)} y={16 + 34 * i} w={px(b) - px(a)} h={12} r={0} c={c} fill={c} o={0.4} /></g>)}
          <L c={ink.made} sw={2} p={[[px(35), 98], [px(35), 116]]} /><T x={px(35) - 6} y={110} a="end" c={ink.made}>first sample out</T>
          <Axis x={px(0)} y={120} w={px(40) - px(0)} from={0} to={40} ticks={[0, 10, 20, 30, 40]} name="ms" digits={0} /></g>; }}
    </Canvas>
  </Figure>;
}
export { midway };

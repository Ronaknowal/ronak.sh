import { C, Canvas, Figure, Key, L, Mark, R, T, chordInk, ink, num } from './MirShared.jsx';
import { bestPath, chordName, curves, fold, list, members, names } from '../../../data/mir-model.js';
import { song } from '../../../data/mir-song.js';
import { results } from '../../../data/mir-results.js';

/* Static drawings of the music information retrieval lesson, in reading order. */

const bars = chords => chords.map(([a, b, c]) => [a, b, c]);
const runs = frames => frames.reduce((rows, c, i) => { const last = rows.at(-1); if (last && last[2] === c) last[1] = (i + 0.5) / 10; else rows.push([Math.max(0, i - 0.5) / 10, (i + 0.5) / 10, c]); return rows; }, []);

/** Chord names along the time axis: one coloured stretch per chord, its name inside if it fits. */
export function ChordStrip({ x, y, w, h = 17, rows, from = 0, to }) {
  const px = t => x + (t - from) / (to - from) * w;
  return <g>{rows.filter(([, , c]) => c >= 0).map(([a, b, c], i) => { const l = px(a), r = px(b), name = chordName(c);
    return <g key={i}><R x={l} y={y} w={r - l} h={h} r={0} sw={0} c="none" fill={chordInk(c)} o={0.55} />{name.length * 6.3 + 2 < r - l && <T x={(l + r) / 2} y={y + h / 2 + 3.6} c={ink.text} b>{name}</T>}</g>; })}
    <R x={x} y={y} w={w} h={h} r={0} sw={1} c={ink.axis} /></g>;
}
export function Axis({ x, y, w, from, to, ticks, name, digits = 1 }) {
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />
    {ticks.map(v => { const px = x + (v - from) / (to - from) * w; return <g key={v}><L plain c={ink.axis} sw={1} p={[[px, y], [px, y + 3.5]]} /><T x={px} y={y + 14} c={ink.muted}>{num(v, digits)}</T></g>; })}
    {name && <T x={x + w / 2} y={y + 27} c={ink.muted}>{name}</T>}</g>;
}
/** A curve given frame by frame as upright bars. */
export function Hits({ x, y, w, h, values, most, c = ink.signal, marked = [], numbers = true }) {
  const step = w / values.length;
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />{values.map((v, i) => <g key={i}>
    {v > 0 && <R x={x + (i + 0.22) * step} y={y - v / most * h} w={0.56 * step} h={v / most * h} r={0} sw={0} c="none" fill={c} />}
    {(numbers === true || (numbers === 'some' && i % 4 === 0)) && <T x={x + (i + 0.5) * step} y={y + 12} c={marked.includes(i) ? ink.good : ink.muted} b={marked.includes(i)}>{i}</T>}</g>)}</g>;
}
/** Arcs from beat to beat. A step equal to `period` is a full line, any other one dashed. */
export function Arcs({ x, y, w, count, beats, period, c, up = 1, sw = 2 }) {
  const step = w / count, at = i => x + (i + 0.5) * step;
  return <g>{beats.slice(1).map((b, i) => { const a = beats[i], r = Math.min(24, 5 + 3 * (b - a)), pts = list(17, j => { const u = j / 16; return [at(a) + u * (at(b) - at(a)), y - up * r * Math.sin(Math.PI * u)]; });
    return <L key={i} plain c={c} sw={sw} dash={b - a === period ? undefined : '4 3'} p={pts} />; })}
    {beats.map(b => <C key={b} x={at(b)} y={y} r={2.6} c={c} fill={c} sw={0} />)}</g>;
}

/* ------------------------------------------------------------ 1 */

export function OpeningFigure() {
  return <Figure id="mir-opening">
    <Canvas label="Twenty seconds of a song on one time axis. First its waveform. Then 32 beats as evenly spaced ticks, 0.625 seconds apart. Then eight stretches of 2.5 seconds with chord names: C, A minor, D minor, G, C, F, A minor, G. Last an empty tag: genre, question mark, for the whole song." height={186} max={360}>
      {E => { const px = t => t / song.seconds * E, mid = 37;
        return <g><T x={0} y={12} a="start" c={ink.text}>the sound</T>
          <L plain close c={ink.signal} fill={ink.signal} sw={0.6} p={[...song.wave.map(([, v], i) => [(i + 0.5) / song.wave.length * E, mid - v * 0.42]), ...song.wave.map(([v], i) => [(i + 0.5) / song.wave.length * E, mid - v * 0.42]).reverse()]} />
          <T x={0} y={72} a="start" c={ink.text}>mark the beats</T>
          {song.beats.map(t => <L key={t} plain c={ink.good} sw={2} p={[[px(t), 78], [px(t), 91]]} />)}
          <T x={0} y={110} a="start" c={ink.text}>name the chords</T><ChordStrip x={0} y={115} w={E} rows={bars(song.chords)} to={song.seconds} />
          <Axis x={0} y={137} w={E} from={0} to={song.seconds} ticks={[5, 10, 15]} name="" digits={0} /><T x={E} y={151} a="end" c={ink.muted}>seconds</T>
          <T x={0} y={175} a="start" c={ink.text}>give it a genre</T><R x={104} y={161} w={E - 104} h={19} r={9} dash="4 3" c={ink.muted} /><T x={104 + (E - 104) / 2} y={174} c={ink.muted}>?</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ 2 */

export const small = [[10, 10, 40, 34, 28, 22], [12, 30, 30, 30, 30, 12], [8, 8, 8, 26, 20, 14]];
export function RisesFigure() {
  const sums = small[0].map((_, m) => (m ? small.reduce((s, row) => s + Math.max(0, row[m] - row[m - 1]), 0) : 0));
  return <Figure id="mir-rises">
    <Canvas label="A small spectrogram of three bands and six frames, brighter where the level is higher, with the level in each cell. An arrow with a number between two cells marks each rise: 18 in band 2 at frame 1, 30 in band 3 at frame 2, 18 in band 1 at frame 3. Below, the onset curve: 0, 18, 30, 18, 0, 0." height={196} max={320}>
      {E => { const x0 = 44, w = (E - x0) / 6, y0 = 14, h = 27;
        return <g>{[0, 1, 2].map(r => { const b = [0, 1, 2][r], row = small[b]; return <g key={r}><T x={x0 - 5} y={y0 + r * h + 17} a="end" c={ink.muted}>{`band ${3 - r}`}</T>
          {row.map((v, m) => { const rise = m ? v - row[m - 1] : 0; return <g key={m}><R x={x0 + m * w} y={y0 + r * h} w={w} h={h} r={0} sw={1} c={ink.ground} fill={`rgb(${20 + 4.6 * v},${17 + 3.6 * v},${17 + 1.9 * v})`} />
            <T x={x0 + (m + 0.5) * w} y={y0 + r * h + 17} c={ink.text}>{v}</T>
            {rise > 0 && <R x={x0 + m * w + 1} y={y0 + r * h + 1} w={w - 2} h={h - 2} r={0} sw={2.6} c={ink.good} />}</g>; })}</g>; })}
          <T x={x0 - 5} y={128} a="end" c={ink.text}>new</T>
          {sums.map((v, m) => <g key={m}><R x={x0 + (m + 0.2) * w} y={160 - v * 1.3} w={0.6 * w} h={v * 1.3} r={0} sw={0} c="none" fill={ink.good} /><T x={x0 + (m + 0.5) * w} y={160 - v * 1.3 - 4} c={ink.text}>{v}</T><T x={x0 + (m + 0.5) * w} y={173} c={ink.muted}>{m}</T></g>)}
          <L plain c={ink.axis} sw={1} p={[[x0, 160], [E, 160]]} /><T x={x0 + 3 * w} y={188} c={ink.muted}>frame m</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'louder than one frame before', shape: 'square', hollow: true, c: ink.good }]} />
  </Figure>;
}
export function SongCurveFigure() {
  const last = 600, values = song.curve.slice(0, last + 1);
  return <Figure id="mir-song-curve">
    <Canvas label="The onset curve of the first six seconds of the song. A tall peak stands at every beat, every 0.625 seconds, and smaller peaks halfway between them." height={108} max={360}>
      {E => { const px = m => m / last * E;
        return <g>{song.beats.filter(t => t <= 6).map(t => <L key={t} plain c={ink.good} sw={1.2} dash="3 3" p={[[px(100 * t), 2], [px(100 * t), 74]]} />)}
          <L plain c={ink.signal} sw={1.4} p={values.map((v, m) => [px(m), 74 - v * 0.84])} />
          <Axis x={0} y={76} w={E} from={0} to={6} ticks={[1, 2, 3, 4, 5]} name="seconds" digits={0} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'onset curve o[m]', line: true, c: ink.signal }, { name: 'true beat', line: true, dash: '3 3', c: ink.good }]} />
  </Figure>;
}

/* ------------------------------------------------------------ 3 */

const pattern = [4, 0, 1, 0, 2, 0, 1, 0];
export function SlideFigure() {
  const o = list(24, i => pattern[i % 8]), show = [[3, '0'], [4, '2.25'], [8, '2.75']];
  return <Figure id="mir-slide">
    <Canvas label="A pattern of hits, strong 4, weak 1, medium 2, weak 1, two frames apart, above a copy of itself moved by 3, 4 and 8 frames. Moved by 3, hits meet only empty places: match 0. Moved by 4, strong meets medium: match 2.25. Moved by 8, strong meets strong: match 2.75." height={262} max={340}>
      {E => { const n = 20, step = E / n;
        return <g>{show.map(([lag, match], r) => { const y = 14 + r * 88;
          return <g key={lag}><T x={0} y={y - 3} a="start" c={ink.text}>{`lag ${lag} frames`}</T><T x={E} y={y - 3} a="end" c={ink.good}>{`match ${match}`}</T>
            {list(n, i => { const a = o[i], b = i >= lag ? o[i - lag] : null; return <g key={i}>
              {a > 0 && <R x={(i + 0.2) * step} y={y + 30 - 7 * a} w={0.6 * step} h={7 * a} r={0} sw={0} c="none" fill={ink.signal} />}
              {b > 0 && <R x={(i + 0.2) * step} y={y + 34} w={0.6 * step} h={7 * b} r={0} sw={0} c="none" fill={ink.window} />}
              {a > 0 && b > 0 && <R x={(i + 0.02) * step} y={y + 29 - 7 * a} w={0.96 * step} h={7 * a + 7 * b + 6} r={2} sw={1.8} c={ink.good} />}</g>; })}
            <L plain c={ink.axis} sw={1} p={[[0, y + 32], [E, y + 32]]} /></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the curve', shape: 'square', c: ink.signal }, { name: 'the same curve, later by the lag', shape: 'square', c: ink.window }, { name: 'hit meets hit', shape: 'square', hollow: true, c: ink.good }]} />
  </Figure>;
}
export function MatchFigure() {
  const [a, b] = song.lags, most = 1.05, at = lag => song.match[lag - a];
  return <Figure id="mir-match">
    <Canvas label={`How well the song's onset curve matches itself, for lags from ${a} to ${b} frames. Peaks at 31, 62 and 125 frames, that is 192, 96 and 48 beats per minute. The peak at 125 is the highest.`} height={138} max={340}>
      {E => { const px = l => (l - a) / (b - a) * E, py = v => 88 - v * 66;
        return <g><L plain c={ink.axis} sw={1} p={[[0, py(0)], [E, py(0)]]} /><L plain c={ink.signal} sw={1.6} p={song.match.map((v, i) => [px(a + i), py(Math.min(most, v))])} />
          {[[31, 192], [62, 96], [125, 48]].map(([l, bpm]) => <g key={l}><Mark x={px(l)} y={py(at(l))} size={3.4} c={l === 62 ? ink.good : ink.window} shape={l === 62 ? 'circle' : 'diamond'} /><T x={px(l) + (l === 31 ? 4 : 0)} y={py(at(l)) - 10} c={ink.text}>{bpm}</T></g>)}
          <Axis x={0} y={104} w={E} from={a} to={b} ticks={[31, 62, 94, 125]} name="lag in frames of 10 ms" digits={0} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the true tempo, 96 per minute', shape: 'circle', c: ink.good }, { name: 'half and double', shape: 'diamond', c: ink.window }]} />
  </Figure>;
}

/* ------------------------------------------------------------ 4 */

const traced = curves.traced[1];
export function PathsFigure() {
  return <Figure id="mir-paths">
    <Canvas label="Thirteen frames with hits of 5, 4, 3 and 5 at frames 0, 4, 6 and 12. One path goes 0, 4, 6, 12 and touches every hit, with uneven steps of 4, 2 and 6. The other goes 0, 4, 8, 12 in equal steps and marks a beat at frame 8, where nothing sounds." height={158} max={320}>
      {E => <g><T x={0} y={10} a="start" c={ink.window}>every hit: 0, 4, 6, 12</T><Arcs x={0} y={44} w={E} count={13} beats={[0, 4, 6, 12]} period={4} c={ink.window} />
        <Hits x={0} y={92} w={E} h={34} values={traced} most={5} />
        <Arcs x={0} y={114} w={E} count={13} beats={[0, 4, 8, 12]} period={4} c={ink.good} up={-1} /><T x={0} y={153} a="start" c={ink.good}>equal steps: 0, 4, 8, 12</T></g>}
    </Canvas>
    <Key items={[{ name: 'step of exactly 4 frames', line: true, c: ink.neutral }, { name: 'any other step', line: true, dash: '4 3', c: ink.neutral }]} />
  </Figure>;
}
export function WalkFigure() {
  const { from, beats } = bestPath(traced, 4, 6);
  return <Figure id="mir-walk">
    <Canvas label="Every frame points back to the beat that is best before it: frames 3, 4 and 5 to 0, frames 6 to 10 to 4, frames 11 and 12 to 8. Walking back from frame 12 gives 12, 8, 4, 0." height={76} max={320}>
      {E => { const step = E / 13, at = i => (i + 0.5) * step, line = 52;
        return <g>{from.map((f, m) => { if (f < 0) return null; const on = beats.includes(m), r = 6 + 3.6 * (m - f), pts = list(17, j => { const u = j / 16; return [at(m) + u * (at(f) - at(m)), line - 5 - r * Math.sin(Math.PI * u)]; }); return <L key={m} plain={!on} c={on ? ink.good : ink.axis} sw={on ? 2.4 : 1} p={pts} />; })}
          {from.map((_, m) => <T key={m} x={at(m)} y={line + 12} c={beats.includes(m) ? ink.good : ink.muted} b={beats.includes(m)}>{m}</T>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ 5 */

export function ToleranceFigure() {
  return <Figure id="mir-tolerance">
    <Canvas label="Four true beats, 0.5 seconds apart, each with a zone of 70 milliseconds on both sides. Marks that come 60 milliseconds late all fall inside: four pairs. Marks that come 80 milliseconds late all fall just outside: no pair." height={140} max={340}>
      {E => { const px = t => 14 + (t - 0.4) / 1.8 * (E - 28);
        return <g>{[[60, true], [80, false]].map(([late, inside], r) => { const y = 16 + r * 58;
          return <g key={late}><T x={0} y={y - 4} a="start" c={inside ? ink.good : ink.bad}>{`${late} ms late: ${inside ? '4 of 4 count' : 'none counts'}`}</T>
            {list(4, i => { const t = 0.5 + 0.5 * i; return <g key={i}><R x={px(t - 0.07)} y={y + 3} w={px(0.14) - px(0)} h={26} r={0} sw={0} c="none" fill={ink.window} o={0.3} /><L plain c={ink.text} sw={2} p={[[px(t), y + 1], [px(t), y + 31]]} />
              <Mark x={px(t + late / 1000)} y={y + 16} size={3} shape={inside ? 'circle' : 'cross'} c={inside ? ink.good : ink.bad} /></g>; })}</g>; })}
          <Axis x={14} y={110} w={E - 28} from={0.4} to={2.2} ticks={[0.5, 1, 1.5, 2]} name="seconds" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'true beat', line: true, c: ink.text }, { name: 'within 70 ms', shape: 'square', c: '#6b614a' }, { name: 'counted mark', shape: 'circle', c: ink.good }, { name: 'missed mark', shape: 'cross', c: ink.bad }]} />
  </Figure>;
}
/** How many pieces have which difference: path score minus grid score. */
export function GapFigure() {
  const sets = [['steady', 'steady'], ['moving', 'moving'], ['uneven', 'uneven']].map(([k, n]) => { const { d, gap } = results.beats[k], count = [d.filter(v => v > 1e-9).length, d.filter(v => Math.abs(v) <= 1e-9).length, d.filter(v => v < -1e-9).length]; return { k, n, d, gap, count }; });
  /* Bars 0.05 wide; within a bar, pieces are stacked by who is ahead. */
  const side = v => (v > 1e-9 ? 2 : v < -1e-9 ? 0 : 1);
  return <Figure id="mir-gap">
    <Canvas label={sets.map(({ n, gap, count, d }) => `${n}, ${d.length} pieces: path ahead in ${count[0]}, level in ${count[1]}, grid ahead in ${count[2]}; average difference ${num(gap[0], 3)}, interval ${num(gap[1], 3)} to ${num(gap[2], 3)}.`).join(' ')} height={248} max={340}>
      {E => { const px = v => 6 + (v + 0.2) / 0.9 * (E - 12);
        return <g>{sets.map(({ k, n, d, gap: [m, lo, hi], count }, r) => { const y = 20 + r * 66, bins = {}; d.forEach(v => { (bins[Math.round(v / 0.05)] ??= [0, 0, 0])[side(v)] += 1; }); const most = Math.max(...Object.values(bins).map(c => c[0] + c[1] + c[2]));
          return <g key={k}><T x={0} y={y - 6} a="start" c={ink.text}>{n}</T><T x={E} y={y - 6} a="end" c={ink.muted}>{`${count[0]} : ${count[1]} : ${count[2]}`}</T>
            {Object.entries(bins).flatMap(([b, c]) => c.map((n0, i) => { const under = c.slice(0, i).reduce((a, q) => a + q, 0); return n0 > 0 && <R key={b + '-' + i} x={px(b * 0.05) - 0.021 * (E - 12)} y={y + 40 - 34 * (under + n0) / most} w={0.042 * (E - 12)} h={34 * n0 / most} r={0} sw={0} c="none" fill={[ink.window, ink.muted, ink.good][i]} />; }))}
            <L plain c={ink.axis} sw={1} p={[[px(-0.2), y + 40], [px(0.7), y + 40]]} />
            <L plain c={ink.text} sw={2.4} p={[[px(lo), y + 46], [px(hi), y + 46]]} /><Mark x={px(m)} y={y + 46} size={2.6} shape="diamond" c={ink.text} /></g>; })}
          <Axis x={px(-0.2)} y={212} w={px(0.7) - px(-0.2)} from={-0.2} to={0.7} ticks={[0, 0.2, 0.4, 0.6]} name="F of the path minus F of the grid" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'path ahead', shape: 'square', c: ink.good }, { name: 'level', shape: 'square', c: ink.muted }, { name: 'grid ahead', shape: 'square', c: ink.window }, { name: 'average, with a 95% interval', shape: 'diamond', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ 6 */

const white = [0, 2, 4, 5, 7, 9, 11], black = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };
/** One octave of piano keys from C. `lit(c)` gives a colour or nothing. */
export function Keyboard({ x, y, w, h = 62, lit = () => null, numbers = null, labels = true, top = false }) {
  const n = top ? 8 : 7, k = w / n;
  return <g>{list(n, i => { const c = i === 7 ? 12 : white[i], on = lit(c % 12); return <g key={i}><R x={x + i * k} y={y} w={k} h={h} r={1} sw={1} c="#4a463f" fill={on ?? '#d9d4c8'} />
    {labels && <KeyText x={x + (i + 0.5) * k} y={y + h - (numbers ? 17 : 6)}>{names[c % 12]}</KeyText>}{numbers !== null && <KeyText x={x + (i + 0.5) * k} y={y + h - 5}>{numbers + c}</KeyText>}</g>; })}
    {Object.entries(black).map(([c, i]) => { const on = lit(+c); return <R key={c} x={x + (i + 1) * k - 0.3 * k} y={y} w={0.6 * k} h={0.52 * h} r={1} sw={1} c="#4a463f" fill={on ?? '#1b1916'} />; })}</g>;
}
const KeyText = ({ x, y, children }) => <g className="mir-key-text"><T x={x} y={y} c="#17150f">{children}</T></g>;
export function KeyboardFigure() {
  return <Figure id="mir-keyboard">
    <Canvas label="Piano keys from pitch 48 to pitch 60. The seven white keys are C 48, D 50, E 52, F 53, G 55, A 57, B 59, then C again, 60. The five black keys lie between: C sharp 49, D sharp 51, F sharp 54, G sharp 56, A sharp 58." height={126} max={300}>
      {E => { const k = E / 8; return <g><Keyboard x={0} y={34} w={E} h={84} numbers={48} top />
        {Object.entries(black).map(([c, i]) => <g key={c}><T x={(i + 1) * k} y={12} c={ink.text}>{names[c]}</T><T x={(i + 1) * k} y={26} c={ink.muted}>{48 + +c}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}
const spot = (c, r, cx, cy) => [cx + r * Math.sin(c / 6 * Math.PI), cy - r * Math.cos(c / 6 * Math.PI)];
/** Twelve places in a circle, C on top. */
export function Ring({ cx, cy, r, value, colour, label = true }) {
  return <g><C x={cx} y={cy} r={r} c={ink.axis} fill="none" sw={1} />{names.map((n, c) => { const [x, y] = spot(c, r, cx, cy), [tx, ty] = spot(c, r + (c === 8 || c === 10 ? 19 : 15), cx, cy), v = value(c);
    return <g key={n}>{v > 0.004 ? <C x={x} y={y} r={1.5 + 6.5 * Math.sqrt(v)} c={ink.ground} fill={colour(c)} sw={1} /> : <C x={x} y={y} r={1.4} c={ink.axis} fill={ink.axis} sw={0} />}{label && <T x={tx} y={ty + 3.6} c={v > 0.05 ? ink.text : ink.muted}>{n}</T>}</g>; })}</g>;
}
const overtones = list(8, i => ({ h: i + 1, pitch: 48 + 12 * Math.log2(i + 1) }));
export function FoldFigure() {
  const ends = [0, 0, 7, 0, 4, 7, 10, 0], folded = fold([48]);
  return <Figure id="mir-fold">
    <Canvas label="One note, C 48, contains weaker pitches at 2, 3, up to 8 times its frequency. In piano keys they lie near 60, 67, 72, 76, 79, 82 and 84. Folded into one octave most of their strength lands on C, C, G, C, E, G, A sharp and C." height={216} max={330}>
      {E => { const px = p => 12 + (p - 47) / 38 * (E - 24), k = c => 12 + (c + 0.5) / 12 * (E - 24);
        return <g><T x={0} y={10} a="start" c={ink.text}>pitches inside one note, C 48</T>
          {overtones.map(({ h, pitch }, i) => <g key={h}><L plain c={ink.axis} sw={1} p={[[px(pitch), 95], [k(ends[i]), 164 - (ends[i] === 0 ? 24 : 0)]]} /></g>)}
          <L plain c={ink.axis} sw={1} p={[[0, 66], [E, 66]]} />
          {overtones.map(({ h, pitch }) => <g key={h}><L plain c={ink.window} sw={3.4} p={[[px(pitch), 66], [px(pitch), 66 - 36 / h]]} /></g>)}
          {[48, 60, 67, 72, 76, 79, 82, 84].map((p, i) => <T key={p} x={px(p)} y={i === 5 || i === 7 ? 90 : 79} c={ink.muted}>{p}</T>)}
          {names.map((n, c) => { const v = folded[c]; return <g key={n}><R x={k(c) - 6} y={184 - 24 * v} w={12} h={24 * v} r={0} sw={0} c="none" fill={ink.window} /><T x={k(c)} y={198} c={v > 0.05 ? ink.text : ink.muted}>{n.length > 1 ? '♯' : n}</T></g>; })}
          <L plain c={ink.axis} sw={1} p={[[0, 184], [E, 184]]} /><T x={E / 2} y={212} c={ink.text}>folded into one octave</T></g>; }}
    </Canvas>
  </Figure>;
}
export function NeighboursFigure() {
  const c0 = members(0);
  return <Figure id="mir-neighbours">
    <Canvas label="Four small keyboards. C major lights C, E and G. A minor lights A, C and E: C and E are shared. E minor lights E, G and B: E and G are shared. C minor lights C, D sharp and G: C and G are shared." height={150} max={330}>
      {E => { const w = (E - 22) / 2; return <g>{[[0, 'C'], [21, 'Am'], [16, 'Em'], [12, 'Cm']].map(([chord, name], i) => { const x = (i % 2) * (w + 22), y = Math.floor(i / 2) * 76, m = members(chord), shared = m.filter(c => c0.includes(c));
        return <g key={name}><T x={x} y={y + 11} a="start" c={ink.text} b>{name}</T><T x={x + w} y={y + 11} a="end" c={ink.muted}>{i ? `${shared.length} shared` : 'C, E, G'}</T>
          <Keyboard x={x} y={y + 17} w={w} h={44} labels={false} lit={c => (m.includes(c) ? (c0.includes(c) ? '#e4b752' : '#ef7fa8') : null)} /></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'note of C major', shape: 'square', c: '#e4b752' }, { name: 'note that C major does not have', shape: 'square', c: '#ef7fa8' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ 7 */

export function StripsFigure() {
  const share = key => { const inside = song.true.map((c, i) => [c, song[key][i]]).filter(([c]) => c >= 0); return Math.round(100 * inside.filter(([a, b]) => a === b).length / inside.length); };
  const rows = [['true chords', bars(song.chords)], [`frame by frame: ${share('raw')}% right`, runs(song.raw)], [`with a price for changes: ${share('steadied')}% right`, runs(song.steadied)]];
  return <Figure id="mir-strips">
    <Canvas label={`Chord names of the song over 20 seconds. The true strip has 8 stretches. Named frame by frame the strip breaks into ${runs(song.raw).length} short pieces. With a price for changing the name it has ${runs(song.steadied).length}.`} height={146} max={360}>
      {E => <g>{rows.map(([name, r], i) => <g key={i}><T x={0} y={10 + i * 39} a="start" c={ink.text}>{name}</T><ChordStrip x={0} y={15 + i * 39} w={E} rows={r} to={song.seconds} h={18} /></g>)}
        <Axis x={0} y={115} w={E} from={0} to={song.seconds} ticks={[5, 10, 15]} name="seconds" digits={0} /></g>}
    </Canvas>
  </Figure>;
}
export function ChordResults() {
  const rows = [['4 beats', 60], ['2 beats', 30], ['1 beat', 30]];
  return <Figure id="mir-chord-results">
    <Canvas label={rows.map(([k]) => { const r = results.chords[k]; return `Chords of ${k}: ${num(r.raw, 2)} frame by frame, ${num(r.steadied, 2)} steadied.`; }).join(' ')} height={138} max={330}>
      {E => { const x0 = 52, px = v => x0 + v * (E - x0 - 8);
        return <g>{rows.map(([k], i) => { const r = results.chords[k], y = 16 + i * 30;
          return <g key={k}><T x={x0 - 6} y={y + 3.6} a="end" c={ink.text}>{k}</T><L plain c={ink.faint} sw={1} p={[[x0, y], [px(1), y]]} />
            <L p={[[px(r.raw), y], [px(r.steadied) - Math.sign(r.steadied - r.raw) * 5, y]]} c={r.steadied > r.raw ? ink.good : ink.bad} sw={2.4} />
            <Mark x={px(r.raw)} y={y} size={3.2} hollow c={ink.neutral} /><Mark x={px(r.steadied)} y={y} size={3.4} c={r.steadied > r.raw ? ink.good : ink.bad} />
            <Mark x={px(r.inside)} y={y} size={3} shape="cross" c={ink.muted} /></g>; })}
          <Axis x={x0} y={100} w={px(1) - x0} from={0} to={1} ticks={[0, 0.25, 0.5, 0.75, 1]} name="share of time right" digits={2} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'frame by frame', shape: 'circle', hollow: true, c: ink.neutral }, { name: 'steadied: gain', shape: 'circle', c: ink.good }, { name: 'steadied: loss', shape: 'circle', c: ink.bad }, { name: 'one name for the whole piece, chosen with the answer', shape: 'cross', c: ink.muted }]} />
  </Figure>;
}

/* ------------------------------------------------------------ 8 */

export const six = [['A1', 'Ana', 'A', 2.0, 7.0], ['A2', 'Ana', 'A', 2.4, 6.6], ['A3', 'Ben', 'A', 7.2, 7.0], ['B1', 'Cleo', 'B', 6.6, 3.6], ['B2', 'Cleo', 'B', 7.0, 3.2], ['B3', 'Dev', 'B', 4.4, 5.2]];
const shapeOf = { Ana: 'circle', Ben: 'square', Cleo: 'triangle', Dev: 'diamond' };
export function SixFigure() {
  const near = apart => six.map(s => { const o = six.filter(t => t !== s && !(apart && t[1] === s[1])); return o.reduce((b, t) => ((t[3] - s[3]) ** 2 + (t[4] - s[4]) ** 2 < (b[3] - s[3]) ** 2 + (b[4] - s[4]) ** 2 ? t : b)); });
  return <Figure id="mir-six">
    <Canvas label="Six songs as points on a map of sound. In the first map each song points to its nearest song: both songs by Ana point at each other, both by Cleo point at each other, and Ben and Dev point at a song of the other genre. Four of six genres are right. In the second map songs by the same artist may not be used, and two of six are right." height={E => (E > 290 ? 170 : 318)} max={360}>
      {E => { const wide = E > 290, w = wide ? (E - 24) / 2 : E, h = 128;
        return <g>{[[false, 'any other song: 4 of 6'], [true, 'other artists only: 2 of 6']].map(([apart, name], k) => { const ox = wide ? k * (w + 24) : 0, oy = wide ? 0 : k * 158, px = v => ox + 8 + (v - 1.4) / 6.6 * (w - 24), py = v => oy + 20 + (7.9 - v) / 5.4 * h, to = near(apart);
          return <g key={name}><T x={ox} y={oy + 10} a="start" c={ink.text}>{name}</T><R x={ox} y={oy + 16} w={w} h={h + 6} r={0} sw={1} c={ink.axis} />
            {six.map((s, i) => { const t = to[i], dx = px(t[3]) - px(s[3]), dy = py(t[4]) - py(s[4]), d = Math.hypot(dx, dy), gap = Math.min(7, 0.3 * d), side = d < 30 ? 3 : 1.6, ok = t[2] === s[2];
              return <L key={s[0]} c={ok ? ink.good : ink.bad} sw={1.5} dash={ok ? undefined : '3 2'} head={4.6} p={[[px(s[3]) + dx / d * gap - dy / d * side, py(s[4]) + dy / d * gap + dx / d * side], [px(t[3]) - dx / d * gap - dy / d * side, py(t[4]) - dy / d * gap + dx / d * side]]} />; })}
            {six.map(s => <g key={s[0]}><Mark x={px(s[3])} y={py(s[4])} size={3.8} shape={shapeOf[s[1]]} c={ink[s[2]]} /></g>)}
            {[['A1', -1, -9], ['A3', 0, -9], ['B2', 0, 17], ['B3', -11, 12]].map(([id, ax, ay]) => { const s = six.find(q => q[0] === id); return <T key={id} x={px(s[3]) + ax} y={py(s[4]) + ay} c={ink.muted}>{s[1]}</T>; })}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'genre A', shape: 'circle', c: ink.A }, { name: 'genre B', shape: 'triangle', c: ink.B }, { name: 'nearest song, right genre', line: true, c: ink.good }, { name: 'nearest song, wrong genre', line: true, dash: '3 2', c: ink.bad }]} />
  </Figure>;
}
export function SplitFigure() {
  const shapes = ['circle', 'square', 'triangle', 'diamond'], order = [2, 0, 3, 1, 1, 3, 0, 2, 3, 2, 1, 0];
  return <Figure id="mir-split">
    <Canvas label="Twelve songs of one genre by four artists, shown as four shapes. Split by song, the test part holds a circle, a square and a triangle whose artists are also in training. Split by artist, all three diamonds are in the test part and no diamond is in training." height={114} max={330}>
      {E => { const cut = 0.74 * E; return <g>{[['songs drawn one by one', order], ['whole artists kept together', [0, 1, 2, 0, 1, 2, 0, 1, 2, 3, 3, 3]]].map(([name, row], r) => <g key={name}><T x={0} y={12 + r * 50} a="start" c={ink.text}>{name}</T>
        <R x={0} y={18 + r * 50} w={cut - 4} h={24} r={2} sw={1} c={ink.axis} /><R x={cut + 4} y={18 + r * 50} w={E - cut - 4} h={24} r={2} sw={1.6} c={ink.window} />
        {row.map((a, i) => <Mark key={i} x={i < 9 ? (i + 0.5) / 9 * (cut - 4) : cut + 4 + (i - 8.5) / 3 * (E - cut - 4)} y={30 + r * 50} size={3.8} shape={shapes[a]} c={i > 8 && row.slice(0, 9).includes(a) ? ink.bad : ink.A} />)}</g>)}
        <T x={0} y={110} a="start" c={ink.muted}>training</T><T x={E} y={110} a="end" c={ink.window}>test</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one shape per artist', shape: 'diamond', c: ink.A }, { name: 'test song whose artist was in training', shape: 'square', c: ink.bad }]} />
  </Figure>;
}
export function WorldsFigure() {
  const sets = [['own sound', 'artists have a sound of their own'], ['no own sound', 'artists have none'], ['genres mean nothing', 'own sound, genre means nothing']];
  return <Figure id="mir-worlds">
    <Canvas label={sets.map(([k, n]) => `${n}: ${num(results.genres[k].songs, 2)} with songs split, ${num(results.genres[k].artists, 2)} with artists split.`).join(' ')} height={246} max={330}>
      {E => { const px = v => 8 + v * (E - 16), chance = 1 / 3;
        return <g>{sets.map(([k, n], r) => { const g = results.genres[k], y = 24 + r * 64; return <g key={k}><T x={0} y={y - 9} a="start" c={ink.text}>{n}</T>
          {[['songs', ink.window, 'square', 6], ['artists', ink.good, 'circle', 27]].map(([w, c, shape, dy]) => <g key={w}>{g[`each_${w}`].map((v, i) => <C key={i} x={px(v)} y={y + dy + ((i * 7) % 5 - 2) * 1.5} r={1.7} c="none" fill={c} sw={0} />)}<L plain c={c} sw={3} p={[[px(g[w]), y + dy - 9], [px(g[w]), y + dy + 9]]} /></g>)}
          <L plain c={ink.axis} sw={1} p={[[8, y + 40], [E - 8, y + 40]]} /></g>; })}
          {sets.map(([k], r) => <L key={k} plain c={ink.text} sw={1.2} dash="3 3" p={[[px(chance), 19 + r * 64], [px(chance), r < 2 ? 68 + r * 64 : 206]]} />)}
          <Axis x={8} y={212} w={E - 16} from={0} to={1} ticks={[0, 0.33, 0.67, 1]} name="share of songs with the right genre" digits={2} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'songs split, one dot per world, line at the average', shape: 'circle', c: ink.window }, { name: 'whole artists split', shape: 'circle', c: ink.good }, { name: 'chance, one in three', line: true, dash: '3 3', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ 9 */

export function TodayFigure() {
  const net = (x, y, w, h) => <g>{[3, 4, 3].flatMap((n, i, a) => (i ? list(n, j => list(a[i - 1], q => <L key={`${i}${j}${q}`} plain c={ink.axis} sw={0.8} p={[[x + (i - 1) * w / 2, y + (q + 0.5) * h / a[i - 1]], [x + i * w / 2, y + (j + 0.5) * h / n]]} />)) : []))}{[3, 4, 3].flatMap((n, i) => list(n, j => <C key={`${i}${j}`} x={x + i * w / 2} y={y + (j + 0.5) * h / n} r={2.4} c={ink.good} fill={ink.good} sw={0} />))}</g>;
  const levels = list(12, i => list(5, b => Math.max(0, Math.cos((i + b) * 1.9) * 0.6 + (i % 3 === 0 ? 0.7 : 0.1))));
  return <Figure id="mir-today">
    <Canvas label="Two routes from a spectrogram to beats. In this lesson: a rule adds up what is new, giving a curve, and a best path picks the beats. In trained systems: a network that learned from annotated songs gives the curve, and either a best path or a simple rule that keeps the peaks picks the beats." height={196} max={330}>
      {E => { const w = (E - 40) / 3, col = i => i * (w + 20), curve = (x, y, clean) => <L plain c={ink.signal} sw={1.5} p={list(61, i => { const u = i / 60, v = list(4, j => Math.exp(-(((u - (j + 0.5) / 4) / 0.035) ** 2))).reduce((a, b) => a + b, 0) + (clean ? 0 : 0.3 * Math.abs(Math.sin(37 * u) * Math.cos(11 * u))); return [x + u * w, y - 24 * Math.min(1.1, v)]; })} />;
        return <g><T x={0} y={10} a="start" c={ink.text}>this lesson</T><T x={0} y={108} a="start" c={ink.text}>trained systems</T>
          {[0, 98].map(oy => <g key={oy}>{levels.map((row, i) => row.map((v, b) => <R key={`${i}${b}`} x={col(0) + i * w / 12} y={oy + 24 + b * 8} w={w / 12 + 0.2} h={8.2} r={0} sw={0} c="none" fill={`rgb(${25 + 190 * Math.min(1, v)},${22 + 150 * Math.min(1, v)},${20 + 80 * Math.min(1, v)})`} />))}
            <L p={[[col(0) + w + 3, oy + 44], [col(1) - 3, oy + 44]]} c={ink.neutral} /><L p={[[col(1) + w + 3, oy + 44], [col(2) - 3, oy + 44]]} c={ink.neutral} />
            <L plain c={ink.axis} sw={1} p={[[col(2), oy + 60], [col(2) + w, oy + 60]]} />{curve(col(2), oy + 60, oy > 0)}{list(4, j => <L key={j} plain c={ink.good} sw={2.2} p={[[col(2) + (j + 0.5) / 4 * w, oy + 63], [col(2) + (j + 0.5) / 4 * w, oy + 71]]} />)}</g>)}
          {[[2, 1], [0, 0], [4, 2]].map(([a, b], i) => <L key={i} p={[[col(1) + 12 + b * 15, 56 - a], [col(1) + 12 + b * 15, 32 - a]]} c={ink.good} sw={2.4} />)}
          {net(col(1) + 6, 98 + 22, w - 12, 44)}
          {[0, 98].map((oy, r) => <g key={oy}><T x={col(0) + w / 2} y={oy + 86} c={ink.muted}>sound</T><T x={col(1) + w / 2} y={oy + 86} c={ink.muted}>{r ? 'network' : 'rises'}</T><T x={col(2) + w / 2} y={oy + 86} c={ink.muted}>beats</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

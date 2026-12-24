import { C, Canvas, Cells, Figure, Hatch, Img, Key, L, Mark, R, T, ink, num } from './AsShared.jsx';
import { FS, applyBands, clip, db, dft, everySecond, folded, frame, hann, lowpass, melEdges, melFilters, parts, picture, power, scaled, shade, table } from '../../../data/audio-sampling-model.js';

/* Static drawings of the audio sampling lesson, in reading order. Every curve and picture is
 * computed here from the clip's samples by the lesson's model. */

export const soundNames = { quiet: 'quiet', s: 's', ee: 'ee', t: 't', oo: 'oo' };
const soft = c => `${c}55`;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** The label strip over [from, to] seconds. A name that does not fit is left to the key. */
export function Strip({ x, y, w, h = 15, from = 0, to = 1.2, rows = parts }) {
  const px = t => x + (t - from) / (to - from) * w;
  return <g>{rows.map(([a, b, name], i) => {
    const l = px(Math.max(from, a / 100)), r = px(Math.min(to, b / 100));
    if (r <= l) return null;
    return <g key={i}><R x={l} y={y} w={r - l} h={h} r={0} sw={1} c={ink[name]} fill={soft(ink[name])} />
      {name.length * 6.2 + 1 < r - l && <T x={(l + r) / 2} y={y + h / 2 + 3.6} c={ink.text}>{name}</T>}</g>;
  })}</g>;
}
/** Largest and smallest sample in every step of the width. */
export function Wave({ x, y, w, h, from = 0, to = clip.length, c = ink.signal, top = 0.5, data = clip }) {
  const steps = Math.round(w), points = list(steps, i => {
    let lo = 1, hi = -1;
    for (let n = Math.floor(from + i * (to - from) / steps); n <= from + (i + 1) * (to - from) / steps; n++) { const v = data[n] ?? 0; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return [x + (i + 0.5) * w / steps, lo, hi];
  }), at = v => y + h / 2 - v / top * h / 2;
  return <L plain close c={c} fill={c} sw={0.8} p={[...points.map(([a, , hi]) => [a, at(hi)]), ...points.map(([a, lo]) => [a, at(lo)]).reverse()]} />;
}
/** Ticks with numbers along a horizontal axis. */
export function Axis({ x, y, w, from, to, ticks, name, digits = 1 }) {
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />
    {ticks.map(v => { const px = x + (v - from) / (to - from) * w; return <g key={v}><L plain c={ink.axis} sw={1} p={[[px, y], [px, y + 3.5]]} /><T x={px} y={y + 14} c={ink.muted}>{num(v, digits)}</T></g>; })}
    {name && <T x={x + w / 2} y={y + 27} c={ink.muted}>{name}</T>}</g>;
}
/** Frequency numbers down the left side of a picture that covers 0 to `most` kHz. */
export function Kilohertz({ x, y, h, most, ticks }) {
  return <g>{ticks.map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x - 3, y + h - v / most * h], [x, y + h - v / most * h]]} /><T x={x - 5} y={y + h - v / most * h + (v === most ? 7 : v === 0 ? 1 : 3.6)} a="end" c={ink.muted}>{v}</T></g>)}</g>;
}
export function PowerKey({ range = 70, top = 'the strongest cell' }) {
  return <p className="asmp-scale"><span>−{range} dB</span><span className="asmp-ramp" style={{ background: `linear-gradient(to right, ${list(9, i => `rgb(${shade(i / 8).join(',')})`).join(', ')})` }} /><span>0 dB, {top}</span></p>;
}

const once = make => { let kept; return () => (kept ??= make()); };
const mel = once(() => { const A = melFilters(); return table().map(column => applyBands(A, column)); });
const melPicture = once(() => picture(scaled(mel(), 60)));
const powerPicture = once(() => picture(scaled(table(), 70)));

/* ------------------------------------------------------------ opening */

export function OpeningFigure() {
  return <Figure id="asmp-opening">
    <Canvas label="Above: the label file as a strip over 1.2 seconds: quiet to 0.20, s to 0.37, ee to 0.62, quiet to 0.70, t to 0.75, oo to 1.02, quiet to 1.20, with the sound's waveform under it. Below: the table a model receives, a picture of 80 rows and 121 columns numbered 0 to 120, with no times on it." height={196}>
      {E => <g>
        <T x={0} y={10} a="start" c={ink.text}>the label file, in seconds</T>
        <Strip x={0} y={16} w={E} />
        <Wave x={0} y={33} w={E} h={34} />
        {[20, 37, 62, 102].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash="2 3" p={[[v / 120 * E, 31], [v / 120 * E, 70]]} /><T x={v / 120 * E} y={81} c={ink.muted}>{(v / 100).toFixed(2)}</T></g>)}
        <T x={0} y={107} a="start" c={ink.text}>what a model receives</T>
        <Img x={0} y={113} w={E} h={62} href={melPicture()} />
        <T x={0} y={189} a="start" c={ink.muted}>column 0</T><T x={E} y={189} a="end" c={ink.muted}>column 120</T>
      </g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

const between = position => { let sum = 0; const whole = Math.floor(position); for (let n = whole - 40; n <= whole + 41; n++) { const d = position - n; sum += (clip[n] ?? 0) * (Math.abs(d) < 1e-9 ? 1 : Math.sin(Math.PI * d) / (Math.PI * d)) * (0.5 + 0.5 * Math.cos(Math.PI * d / 42)); } return sum; };

export function SamplesFigure() {
  const first = 7600, count = 41;
  return <Figure id="asmp-samples">
    <Canvas label={`Forty-one neighbouring samples of the clip, numbers 7600 to 7640, as dots on stems, with the smooth pressure curve that passes through them. The same stretch is numbered in samples and in seconds: sample 7600 is at 0.4750 seconds, sample 7640 at 0.4775 seconds.`} height={150} max={330}>
      {E => { const x0 = 12, w = E - 24, px = n => x0 + (n - first) / (count - 1) * w, mid = 52, py = v => mid - v * 130;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[0, mid], [E, mid]]} />
          <L plain c={ink.muted} sw={1.4} p={list(321, i => { const n = first + i / 8; return [px(n), py(between(n))]; })} />
          {list(count, i => <g key={i}><L plain c={ink.ee} sw={1} p={[[px(first + i), mid], [px(first + i), py(clip[first + i])]]} /><C x={px(first + i)} y={py(clip[first + i])} r={1.7} c={ink.ee} fill={ink.ee} sw={0} /></g>)}
          <Axis x={x0} y={106} w={w} from={first} to={first + 40} ticks={[7600, 7620, 7640]} digits={0} />
          <T x={(px(7600) + px(7620)) / 2} y={120} c={ink.ee}>n</T>
          {[7600, 7620, 7640].map(n => <T key={n} x={n === 7600 ? 0 : n === 7640 ? E : px(n)} y={136} a={n === 7600 ? 'start' : n === 7640 ? 'end' : 'middle'} c={ink.muted}>{`${(n / FS).toFixed(5).replace(/0$/, '')} s`}</T>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'pressure', line: true, c: ink.muted }, { name: 'stored sample x[n]', shape: 'circle', c: ink.ee }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function BitsFigure() {
  const wave = u => 0.8 * Math.sin(2 * Math.PI * u), store = (v, Q) => Math.max(-(2 ** (Q - 1)), Math.min(2 ** (Q - 1) - 1, Math.round(v * 2 ** (Q - 1)))) / 2 ** (Q - 1);
  return <Figure id="asmp-bits">
    <Canvas label="One cycle of a tone stored with 3 bits, 8 possible codes, and with 5 bits, 32 possible codes. The stored staircase follows the tone much more closely with 5 bits. Below each, the difference between staircase and tone on the same scale: up to an eighth of full scale with 3 bits, a thirty-second with 5." height={158} max={340}>
      {E => { const w = (E - 16) / 2;
        return <g>{[3, 5].map((Q, i) => { const x = i * (w + 16), mid = 62, S = 40, at = list(161, j => [x + j / 160 * w, wave(j / 160)]);
          return <g key={Q}>
            <T x={x + w / 2} y={10} c={ink.text}>{`${Q} bits, ${2 ** Q} codes`}</T>
            <L plain c={ink.muted} sw={1.6} p={at.map(([a, v]) => [a, mid - S * v])} />
            <L plain c={ink.ee} sw={1.8} p={list(40, j => { const v = mid - S * store(wave((j + 0.5) / 40), Q); return [[x + j / 40 * w, v], [x + (j + 1) / 40 * w, v]]; }).flat()} />
            <L plain c={ink.axis} sw={1} p={[[x, 130], [x + w, 130]]} />
            <L plain c={ink.bad} sw={1.4} p={list(40, j => { const u = (j + 0.5) / 40, v = 130 - S * (store(wave(u), Q) - wave(u)); return [[x + j / 40 * w, v], [x + (j + 1) / 40 * w, v]]; }).flat()} />
          </g>; })}
          <T x={0} y={153} a="start" c={ink.bad}>stored minus true</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'tone', line: true, c: ink.muted }, { name: 'stored value', line: true, c: ink.ee }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function FoldFigure() {
  return <Figure id="asmp-fold">
    <Canvas label="One millisecond of a 5 kilohertz tone and of a 3 kilohertz tone. Sampled 8,000 times per second, at 0, 0.125, up to 1 millisecond, both tones have the same nine values, so the nine dots lie on both curves." height={132} max={340}>
      {E => { const x0 = 8, w = E - 16, y = v => 50 - 40 * v, line = f => list(241, i => [x0 + i / 240 * w, y(Math.cos(2 * Math.PI * f * i / 240))]);
        return <g><L plain c={ink.axis} sw={1} p={[[0, 50], [E, 50]]} />
          <L plain c={ink.muted} sw={1.6} p={line(5)} /><L plain c={ink.bad} sw={2.2} p={line(3)} />
          {list(9, n => <C key={n} x={x0 + n / 8 * w} y={y(Math.cos(2 * Math.PI * 5 * n / 8))} r={3} c="#0a0a0a" fill={ink.text} sw={1.2} />)}
          <Axis x={x0} y={100} w={w} from={0} to={1} ticks={[0, 0.25, 0.5, 0.75, 1]} name="milliseconds" digits={2} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the sound: 5 kHz', line: true, c: ink.muted }, { name: '3 kHz', line: true, c: ink.bad }, { name: 'samples, 8,000 per second', shape: 'circle', c: ink.text }]} />
  </Figure>;
}

export function MapFigure() {
  return <Figure id="asmp-map">
    <Canvas label="Frequency found after sampling 8,000 times per second, against the true frequency from 0 to 16 kilohertz. Up to 4 kilohertz it is the true one. From 4 to 8 it runs back down to 0, from 8 to 12 up again, from 12 to 16 down. A tone at 5 kilohertz is found at 3." height={134} max={340}>
      {E => { const x0 = 16, w = E - 26, y = v => 92 - v * 18, px = f => x0 + f / 16 * w;
        return <g>
          <T x={0} y={10} a="start" c={ink.muted}>found at, kHz</T>
          {[0, 2, 4].map(v => <g key={v}><L plain c={ink.faint} sw={1} p={[[x0, y(v)], [x0 + w, y(v)]]} /><T x={x0 - 5} y={y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.good} sw={2.4} p={[[px(0), y(0)], [px(4), y(4)]]} />
          <L plain c={ink.bad} sw={2.4} p={[4, 8, 12, 16].map(f => [px(f), y(folded(f, 8))])} />
          <L plain c={ink.text} sw={1.2} dash="3 3" p={[[px(5), y(0)], [px(5), y(3)], [x0, y(3)]]} /><Mark x={px(5)} y={y(3)} c={ink.text} size={3} />
          <Axis x={x0} y={92} w={w} from={0} to={16} ticks={[0, 4, 8, 12, 16]} name="true frequency, kHz" digits={0} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'kept', line: true, c: ink.good }, { name: 'folded', line: true, c: ink.bad }, { name: '5 kHz arrives as 3 kHz', shape: 'circle', c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const routes = once(() => {
  const mean = (x, size, hop, from, to) => { const w = hann(size), energy = w.reduce((a, v) => a + v * v, 0), sum = new Float64Array(size / 2 + 1); for (let m = from; m < to; m++) power(frame(x, m, { size, hop })).forEach((v, k) => { sum[k] += v / energy / (to - from); }); return Array.from(sum); };
  return [['before, 16,000 per second', mean(clip, 400, 160, 22, 35), 8, ink.s], ['every second sample, 8,000', mean(everySecond(clip), 200, 80, 22, 35), 4, ink.bad], ['filtered first, 8,000', mean(everySecond(lowpass(clip)), 200, 80, 22, 35), 4, ink.good]];
});
export function RoutesFigure() {
  return <Figure id="asmp-routes">
    <Canvas label="Power of the s at every frequency, three times. Before, it fills the range from 4.5 to 7.6 kilohertz. With every second sample kept, the same power appears folded between 0.4 and 3.5 kilohertz. Filtered first, only the quiet background is left below 4 kilohertz." height={226} max={340}>
      {E => { const x0 = 4, w = E - 12;
        return <g>{routes().map(([name, values, most, c], i) => { const base = 60 + i * 66, y = v => base - Math.max(0, db(v) + 60) * 42 / 48, px = k => x0 + k / (values.length - 1) * most / 8 * w;
          return <g key={name}><T x={x0} y={base - 46} a="start" c={c}>{name}</T>
            <L plain close c={c} fill={c} o={0.35} sw={1.2} p={[[px(0), base], ...values.map((v, k) => [px(k), y(v)]), [px(values.length - 1), base]]} />
            <L plain c={ink.axis} sw={1} p={[[x0, base], [x0 + most / 8 * w, base]]} />{most === 4 && <L plain c={ink.text} sw={1.2} dash="3 3" p={[[x0 + w / 2, base - 40], [x0 + w / 2, base]]} />}</g>; })}
          <Axis x={x0} y={192} w={w} from={0} to={8} ticks={[0, 2, 4, 6, 8]} name="kHz" digits={0} /></g>; }}
    </Canvas>
    <p className="asmp-caption-note">The height is power in decibels, on one scale for all three. The dashed line marks 4 kHz, the limit of the lower rate.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function TraceFigure() {
  const rows = [['samples', ['0', '1', '0', '−1'], ink.ee], ['window', ['0', '0.5', '1', '0.5'], ink.window], ['product', ['0', '0.5', '0', '−0.5'], ink.good]];
  return <Figure id="asmp-trace">
    <Canvas label="Four samples 0, 1, 0, minus 1, multiplied one by one with the window 0, 0.5, 1, 0.5, give 0, 0.5, 0, minus 0.5. Its three powers for 0, 4 and 8 kilohertz are 0, 1 and 0, written as one column with the lowest frequency at the bottom." height={104} max={300}>
      {E => { const w = 29, x = 56;
        return <g>{rows.map(([name, values, c], i) => <g key={name}><T x={0} y={24 + i * 28} a="start" c={c}>{name}</T><Cells x={x} y={11 + i * 28} w={w} h={20} rows={[values]} c={c} /></g>)}
          <T x={x - 6} y={52} c={ink.text}>×</T><T x={x - 6} y={80} c={ink.text}>=</T>
          <L c={ink.line} p={[[x + 4 * w + 4, 77], [x + 4 * w + 20, 77]]} />
          <Cells x={x + 4 * w + 24} y={11} w={20} h={25} rows={[['0'], ['1'], ['0']]} c={ink.text} />
          <T x={x + 4 * w + 34} y={99} c={ink.muted}>power</T></g>; }}
    </Canvas>
  </Figure>;
}

const column48 = once(() => frame(clip, 48));
export function FrameFigure() {
  return <Figure id="asmp-frame">
    <Canvas label="How one column is made. One: 60 milliseconds of the clip with three bell-shaped windows, frames 47, 48 and 49, each 400 samples wide and 160 samples after the one before. Two: the 400 samples of frame 48 times its window, fading to zero at both ends. Three: the 201 powers of that product from 0 to 8 kilohertz, a row of narrow peaks. Four: those powers turned into colours, one column, number 48, of a table with 201 rows and 121 columns." height={372} max={340}>
      {E => { const a = 7200, b = 8160, px = n => (n - a) / (b - a) * E, w = hann(400), values = power(column48()), most = Math.max(...values), x0 = 20, tw = E - 20;
        const bell = m => list(81, i => [px(m * 160 - 200 + 5 * i), 64 - 40 * (w[5 * i] ?? 0)]);
        return <g>
          <T x={0} y={10} a="start" c={ink.text}>1  the clip and its windows</T>
          <Wave x={0} y={24} w={E} h={80} from={a} to={b} c={ink.muted} top={0.5} />
          {[47, 49].map(m => <L key={m} plain c={ink.line} sw={1.4} dash="4 3" p={bell(m)} />)}<L plain c={ink.window} sw={2.4} p={bell(48)} />
          <L c={ink.window} p={[[px(7680), 111], [px(7840), 111]]} head={4} /><T x={px(7850)} y={114.6} a="start" c={ink.window}>H = 160</T>
          <L plain c={ink.window} p={[[px(7480), 122], [px(7880), 122]]} /><T x={px(7890)} y={125.6} a="start" c={ink.window}>W = 400</T>
          <T x={0} y={146} a="start" c={ink.text}>2  frame 48 times its window</T>
          <Wave x={px(7480)} y={150} w={px(7880) - px(7480)} h={56} from={0} to={400} data={column48()} c={ink.good} top={0.4} />
          <T x={0} y={222} a="start" c={ink.text}>3  its power at 201 frequencies</T>
          <L plain close c={ink.ee} fill={ink.ee} o={0.35} sw={1.2} p={[[x0, 268], ...Array.from(values, (v, k) => [x0 + k / 200 * tw * 0.96, 268 - Math.max(0, db(v / most) + 80) * 0.5]), [x0 + 0.96 * tw, 268]]} />
          <T x={x0} y={280} c={ink.muted}>0</T><T x={x0 + 0.96 * tw} y={280} a="end" c={ink.muted}>8 kHz</T>
          <T x={0} y={298} a="start" c={ink.text}>4  column 48 of the table</T>
          <Img x={x0} y={303} w={tw * 0.96} h={56} href={powerPicture()} />
          <R x={x0 + 48 / 121 * tw * 0.96 - 1} y={301} w={tw * 0.96 / 121 + 2} h={60} r={0} c={ink.text} sw={1.4} />
          <T x={x0 - 4} y={359} a="end" c={ink.muted}>k</T><T x={x0 + 0.96 * tw} y={368} a="end" c={ink.muted}>m</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function SpectrogramFigure() {
  return <Figure id="asmp-spectrogram">
    <Canvas label="Spectrogram of the clip, 0 to 1.2 seconds and 0 to 8 kilohertz, under its label strip. A: during the s, a speckled block from 4.5 to 7.6 kilohertz. B: during ee, evenly spaced thin horizontal lines. C: brighter bands of those lines near 0.3 and between 2.3 and 3 kilohertz. D: the t, a short vertical smear from 2.5 to 7 kilohertz after a silent gap. E: in oo, a bright band that slides down from 1.8 to about 0.9 kilohertz." height={206} max={340}>
      {E => { const x0 = 14, w = E - x0 - 10, px = t => x0 + t / 1.2 * w, h = 140, y0 = 20, py = f => y0 + h - f / 8 * h, spot = (t, f, name) => <g key={name}><C x={px(t)} y={py(f)} r={6.6} c={ink.text} fill="#0a0a0a" sw={1.2} /><T x={px(t)} y={py(f) + 3.5} c={ink.text} b>{name}</T></g>;
        return <g>
          <Strip x={x0} y={0} w={w} />
          <Img x={x0} y={y0} w={w} h={h} href={powerPicture()} />
          <Kilohertz x={x0} y={y0} h={h} most={8} ticks={[0, 2, 4, 6, 8]} />
          {spot(0.135, 6, 'A')}{spot(0.5, 4.6, 'B')}{spot(0.29, 2.4, 'C')}{spot(0.84, 5.2, 'D')}{spot(0.93, 2.7, 'E')}
          <L c={ink.text} sw={1.2} p={[[px(0.162), py(6)], [px(0.206), py(6)]]} head={4} /><L c={ink.text} sw={1.2} p={[[px(0.317), py(2.4)], [px(0.377), py(2.4)]]} head={4} /><L c={ink.text} sw={1.2} p={[[px(0.813), py(5.2)], [px(0.742), py(5.2)]]} head={4} />
          <L c={ink.text} sw={1.2} p={[[px(0.5), py(4.2)], [px(0.5), py(3.2)]]} head={4} /><L c={ink.text} sw={1.2} p={[[px(0.93), py(2.3)], [px(0.87), py(1.3)]]} head={4} />
          <Axis x={x0} y={y0 + h} w={w} from={0} to={1.2} ticks={[0, 0.4, 0.8, 1.2]} name="seconds" />
        </g>; }}
    </Canvas>
    <PowerKey />
    <Key items={[{ name: 's', shape: 'square', c: ink.s }, { name: 'ee', shape: 'square', c: ink.ee }, { name: 't', shape: 'square', c: ink.t }, { name: 'oo', shape: 'square', c: ink.oo }, { name: 'quiet', shape: 'square', c: ink.quiet }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const windows = once(() => [5, 25, 64].map(ms => { const W = ms * 16, columns = list(131, i => power(frame(clip, 320 + i, { size: 1024, W, hop: 32 })).slice(0, 257)); return [ms, picture(scaled(columns, 55))]; }));
export function WindowFigure() {
  return <Figure id="asmp-window">
    <Canvas label="The end of the gap, the t and the start of oo, 0.64 to 0.90 seconds and 0 to 4 kilohertz, with three window lengths. With 5 milliseconds the burst has a sharp edge and the vowel shows vertical stripes, one per voice pulse, but no separate harmonics. With 25 milliseconds the harmonics appear as lines and the burst is a little wider. With 64 milliseconds the harmonics are fine sharp lines, and the burst is smeared over the gap and into the vowel." height={E => (E < 330 ? 3 * 106 + 24 : 160)} max={620}>
      {E => { const wide = E >= 330, x0 = 14, w = wide ? (E - x0 - 16) / 3 : E - x0 - 2, h = wide ? 116 : 84;
        return <g>{windows().map(([ms, href], i) => { const x = wide ? x0 + i * (w + 8) : x0, y = wide ? 16 : 14 + i * 106, px = t => x + (t - 0.64) / 0.26 * w;
          return <g key={ms}><T x={x + w / 2} y={y - 4} c={ink.text}>{`window ${ms} ms`}</T><Img x={x} y={y} w={w} h={h} href={href} />
            {(!wide || i === 0) && <Kilohertz x={x} y={y} h={h} most={4} ticks={[0, 2, 4]} />}
            <L plain c={ink.t} sw={1.6} p={[[px(0.70), y + h + 1], [px(0.70), y + h + 6]]} />
            {(wide || i === 2) && <Axis x={x} y={y + h} w={w} from={0.64} to={0.90} ticks={[0.7, 0.8]} name={wide && i !== 1 ? undefined : 'seconds'} />}</g>; })}</g>; }}
    </Canvas>
    <PowerKey range={55} top="the strongest cell of each picture" />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function TrianglesFigure() {
  const rows = [['HTK formula, every peak 1', 'htk', 'peak'], ['Slaney formula, every peak 1', 'slaney', 'peak'], ['HTK formula, every area equal', 'htk', 'area']];
  return <Figure id="asmp-triangles">
    <Canvas label="Ten triangular filters on a frequency axis from 0 to 8 kilohertz, three times. With the HTK formula they widen steadily from left to right. With the Slaney formula the peaks sit elsewhere. With equal areas the narrow filters on the left are tall and the wide ones on the right are low." height={206} max={340}>
      {E => { const x0 = 6, w = E - 14, px = f => x0 + f / 8000 * w;
        return <g>{rows.map(([name, formula, height], i) => { const e = melEdges(10, formula), base = 56 + i * 58, tallest = 2 / (e[2] - e[0]);
          return <g key={name}><T x={x0} y={base - 42} a="start" c={ink.text}>{name}</T>
            {list(10, b => { const top = height === 'area' ? 2 / (e[b + 2] - e[b]) / tallest : 1; return <L key={b} plain c={b % 2 ? ink.good : ink.window} sw={1.6} p={[[px(e[b]), base], [px(e[b + 1]), base - 36 * top], [px(e[b + 2]), base]]} />; })}
            <L plain c={ink.axis} sw={1} p={[[x0, base], [x0 + w, base]]} /></g>; })}
          <Axis x={x0} y={172} w={w} from={0} to={8} ticks={[0, 2, 4, 6, 8]} name="kHz" digits={0} /></g>; }}
    </Canvas>
  </Figure>;
}

const weightPicture = once(() => { const A = melFilters(); return picture(list(201, k => A.map(row => row[k]))); });
export function ProductFigure() {
  return <Figure id="asmp-product">
    <Canvas label="The table of filter weights, 80 rows by 201 columns, whose bright cells run along a bent diagonal, times the power table, 201 rows by 121 columns, gives the mel table, 80 rows by 121 columns." height={E => (E - 40) / 443 * 201 + 48} max={420}>
      {E => { const s = (E - 40) / 443, h = 201 * s, items = [[0, 201, 80, weightPicture(), 'weights'], [201 * s + 20, 121, 201, powerPicture(), 'power'], [322 * s + 40, 121, 80, melPicture(), 'mel']];
        return <g>{items.map(([x, cols, rows, href, name]) => <g key={name}><T x={x + cols * s / 2} y={10} c={ink.text}>{name}</T><Img x={x} y={18 + (h - rows * s) / 2} w={cols * s} h={rows * s} href={href} /><T x={x + cols * s / 2} y={h + 32} c={ink.muted}>{`${rows}×${cols}`}</T></g>)}
          <T x={201 * s + 10} y={22 + h / 2} c={ink.text}>·</T><T x={322 * s + 30} y={22 + h / 2} c={ink.text}>=</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function CentresFigure() {
  return <Figure id="asmp-centres">
    <Canvas label="Ten samples, windows of 4, hop 2. Centred: two zeros are added on each side and six windows fit; window m has its centre on sample 2m, so window 0 is centred on sample 0. Uncentred: nothing is added and four windows fit; window m has its centre on sample 2m plus 2, so window 0 is centred on sample 2." height={218} max={320}>
      {E => { const w = E / 14, at = n => (n + 2) * w;
        const block = (y, name, pad, count, shift) => <g><T x={0} y={y} a="start" c={ink.text}>{name}</T>
          {pad && [-2, 10].map(n => <Hatch key={n} x={at(n)} y={y + 6} w={2 * w} h={17} />)}
          <Cells x={at(0)} y={y + 6} w={w} h={17} c={ink.signal} sw={1} rows={[list(10, String)]} />
          {list(count, m => { const from = 2 * m - (pad ? 2 : 0), row = y + 32 + m * 11; return <g key={m}><L plain c={ink.window} sw={2} p={[[at(from) + 1.5, row], [at(from + 4) - 1.5, row]]} /><C x={at(2 * m + shift) + w / 2} y={row} r={2.6} c="#0a0a0a" fill={ink.good} sw={1} />
            <T x={m < count - 3 ? at(from + 4) + 4 : at(from) - 4} y={row + 3.6} a={m < count - 3 ? 'start' : 'end'} c={ink.muted}>{`m = ${m}`}</T></g>; })}</g>;
        return <g>{block(10, 'centred: zeros added at both ends', true, 6, 0)}{block(130, 'uncentred: nothing added', false, 4, 2)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'window of 4 samples', line: true, c: ink.window }, { name: 'its centre', shape: 'circle', c: ink.good }, { name: 'added zeros: hatched', shape: 'square', hollow: true, c: ink.line }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function RulerFigure() {
  const from = 2840, to = 3560;
  return <Figure id="asmp-ruler">
    <Canvas label="The time around 0.20 seconds, sample 3200, where quiet ends and s begins. Centred frames 18 and 19 have their centres before it and are quiet; frame 20 has its centre exactly on it and is s. Uncentred frames 17 and 18 have their centres before it; frame 19, at sample 3240, is already s." height={146} max={330}>
      {E => { const px = n => (n - from) / (to - from) * E, row = (y, name, frames, offset) => <g><T x={0} y={y - 11} a="start" c={ink.text}>{name}</T><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />
          {frames.map(m => { const n = m * 160 + offset; return <g key={m}><C x={px(n)} y={y} r={3.4} c="#0a0a0a" fill={n < 3200 ? ink.quiet : ink.s} sw={1} /><T x={px(n)} y={y + 14} c={ink.neutral}>{m}</T></g>; })}</g>;
        return <g><Strip x={0} y={0} w={E} from={from / FS} to={to / FS} />
          {[[15, 49], [65, 118]].map(([a, b]) => <L key={a} plain c={ink.text} sw={1.2} dash="3 3" p={[[px(3200), a], [px(3200), b]]} />)}
          {row(47, 'centred', [18, 19, 20, 21, 22], 0)}{row(96, 'uncentred', [17, 18, 19, 20], 200)}
          <T x={px(3200)} y={129} c={ink.text}>0.20 s</T><T x={px(3200)} y={142} c={ink.muted}>sample 3200</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'frame centre in quiet', shape: 'circle', c: ink.quiet }, { name: 'frame centre in s', shape: 'circle', c: ink.s }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 11 */

const lots = [[[0, 12, 'quiet'], [12, 30, 's'], [30, 52, 'ee'], [52, 64, 'oo'], [64, 78, 'oo'], [78, 95, 'quiet']], [[0, 14, 'quiet'], [14, 34, 'oo'], [34, 42, 'quiet'], [42, 47, 't'], [47, 66, 'ee'], [66, 80, 'quiet']], [[0, 10, 'quiet'], [10, 31, 'ee'], [31, 47, 's'], [47, 60, 'oo'], [60, 72, 'quiet']]];
export function BatchFigure() {
  return <Figure id="asmp-batch">
    <Canvas label="Three clips of 95, 80 and 72 frames in one table of 95 columns. The two shorter ones are filled up with hatched padding. Below, the mask: 1 for the real frames, 0 for the padding." height={142} max={330}>
      {E => { const px = m => m / 95 * E;
        return <g><T x={0} y={10} a="start" c={ink.text}>features, padded to 95 frames</T>
          {lots.map((rows, i) => { const T0 = rows.at(-1)[1], y = 16 + i * 18; return <g key={i}><Strip x={0} y={y} w={px(T0)} h={14} from={0} to={T0 / 100} rows={rows} />{T0 < 95 && <Hatch x={px(T0)} y={y} w={px(95 - T0)} h={14} />}</g>; })}
          <T x={0} y={86} a="start" c={ink.text}>mask</T>
          {lots.map((rows, i) => { const T0 = rows.at(-1)[1], y = 91 + i * 17; return <g key={i}><R x={0} y={y} w={px(T0)} h={13} r={0} sw={1} c={ink.neutral} fill="#3b3831" /><T x={px(T0 / 2)} y={y + 10} c={ink.text}>{`1 × ${T0}`}</T>{T0 < 95 && <><R x={px(T0)} y={y} w={px(95 - T0)} h={13} r={0} sw={1} c={ink.line} /><T x={px((95 + T0) / 2)} y={y + 10} c={ink.muted}>{95 - T0 > 18 ? `0 × ${95 - T0}` : '0'}</T></>}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 12 */

const rebuilt = once(() => {
  const from = 7360, to = 8000, w = hann(400), sum = new Float64Array(to - from), weight = new Float64Array(to - from);
  for (let m = Math.ceil((from - 199) / 160); m <= Math.floor((to + 200) / 160); m++) {
    const [re, im] = dft(frame(clip, m)), size = re.map((v, k) => Math.hypot(v, im[k]));
    for (let j = 0; j < 400; j++) { const n = m * 160 - 200 + j - from; if (n < 0 || n >= sum.length) continue; let v = size[0] + size[200] * Math.cos(Math.PI * j); for (let k = 1; k < 200; k++) v += 2 * size[k] * Math.cos(2 * Math.PI * k * j / 400); sum[n] += v / 400 * w[j]; weight[n] += w[j] ** 2; }
  }
  return sum.map((v, i) => v / weight[i]);
});
export function PhaseFigure() {
  const max = Math.max(...rebuilt().map(Math.abs));
  return <Figure id="asmp-phase">
    <Canvas label="Forty milliseconds of ee, twice. Rebuilt with the phases, the wave is the clip itself, a regular train of pulses. Rebuilt from the magnitudes alone with every phase set to zero, the wave has another shape, and it repeats every 10 milliseconds, the hop, instead of about every 8.3 milliseconds, the pitch." height={152} max={340}>
      {E => <g><T x={0} y={10} a="start" c={ink.good}>magnitudes and phases</T><Wave x={0} y={14} w={E} h={48} from={7360} to={8000} c={ink.good} top={0.45} />
        <T x={0} y={82} a="start" c={ink.bad}>magnitudes, phases set to zero</T><Wave x={0} y={86} w={E} h={52} from={0} to={640} data={rebuilt()} c={ink.bad} top={max} />
        <T x={0} y={149} a="start" c={ink.muted}>0.46 s</T><T x={E} y={149} a="end" c={ink.muted}>0.50 s</T></g>}
    </Canvas>
  </Figure>;
}

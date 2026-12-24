import { useMemo } from 'react';
import { Axis, C, Canvas, Cells, Figure, Img, Key, L, Mark, R, T, ink, num } from './SpShared.jsx';
import { clip, list, noisy, peak, picture, powers, ratioMask, scaled, subtract, table } from '../../../data/source-separation-model.js';
import { windows } from '../../../data/source-separation-results.js';

/* Drawings of the source separation lesson. Lengths are in the units of Canvas. */

/** A wave in the band (y, h), samples `from` to `from + count`. */
export function Wave({ data, y, h, E, c, top, from = 0, count = data.length, x = 0, w = E - x }) {
  const steps = Math.min(count - 1, 400), mid = y + h / 2;
  return <g><L plain c={ink.axis} sw={1} p={[[x, mid], [x + w, mid]]} />
    <L plain c={c} sw={1.6} p={list(steps + 1, i => [x + i / steps * w, mid - h / 2 * data[from + Math.round(i / steps * (count - 1))] / top])} /></g>;
}

export function OpeningFigure() {
  const { x, other } = noisy('white'), half = useMemo(() => clip.map(v => v / 2), []), rest = useMemo(() => clip.map((v, n) => v / 2 + other[n]), [other]);
  const from = 7000, count = 400, top = 1.05 * peak(x.slice(from, from + count));
  const rows = [['voice', clip, ink.one, ''], ['noise', other, ink.two, '+'], ['mixture', x, ink.mix, '='], ['half of the voice', half, ink.one, ''], ['noise and the other half', rest, ink.two, '+'], ['the same mixture', x, ink.mix, '=']];
  return <Figure id="opening"><Canvas label="Twenty-five milliseconds of a generated voice, of noise, and of their sum. Below, half of the voice and the noise with the other half of the voice. This pair has exactly the same sum." height={300} max={340}>
    {E => <g>{rows.map(([name, data, c, sign], i) => { const y = i * 48 + (i > 2 ? 12 : 0); return <g key={name}><T x={0} y={y + 10} a="start" c={c}>{`${sign ? `${sign} ` : ''}${name}`}</T><Wave data={data} y={y + 12} h={34} E={E} c={c} top={top} from={from} count={count} /></g>; })}
      <L plain c={ink.faint} sw={1.5} p={[[0, 148], [E, 148]]} /></g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

const cells = [
  { name: 'one sound alone', one: [3, 0], two: [0, 0], out: [3, 0] },
  { name: 'same direction', one: [3, 0], two: [1, 0], out: [3, 0] },
  { name: 'right angle', one: [4, 0], two: [0, 3], out: [16 / 7, 12 / 7] },
  { name: 'opposite', one: [3, 0], two: [-2, 0], out: [0.6, 0] },
];
export function CellsFigure() {
  return <Figure id="cells"><Canvas label="Four cells as arrows. With one sound alone, or with both arrows in the same direction, the ratio mask ends exactly on the wanted arrow. At a right angle it ends 2.42 away, because the mixture points elsewhere. With opposite arrows it ends at 0.6 instead of 3." height={206} max={300}>
    {E => <g>{cells.map(({ name, one, two, out }, i) => {
      const w = E / 2, x0 = (i % 2) * w + 12, y0 = Math.floor(i / 2) * 100 + 84, u = Math.min(19, (w - 34) / 4), flat = !two[1], at = ([a, b], lift = 0) => [x0 + a * u, y0 - b * u - lift], mix = [one[0] + two[0], one[1] + two[1]], reach = 4.6 / Math.hypot(...mix);
      return <g key={name}><T x={x0 - 10} y={y0 - 70} a="start" c={ink.text}>{name}</T>
        <L plain c={ink.axis} dash="3 3" sw={1} p={[at([0, 0]), at([mix[0] * reach, mix[1] * reach])]} />
        <L c={ink.one} sw={2.4} p={[at([0, 0], flat ? 14 : 0), at(one, flat ? 14 : 0)]} />
        {(two[0] !== 0 || two[1] !== 0) && <L c={ink.two} sw={2.4} p={[at(one, two[0] < 0 ? 26 : flat ? 14 : 0), at(mix, two[0] < 0 ? 26 : flat ? 14 : 0)]} />}
        <L c={ink.mix} sw={2.4} p={[at([0, 0]), at(mix)]} />
        {Math.hypot(out[0] - one[0], out[1] - one[1]) > 0.01 && <L plain c={ink.bad} sw={2} dash="4 3" p={[at(out), at(one, flat ? 14 : 0)]} />}
        <Mark x={at(out)[0]} y={at(out)[1]} c={ink.out} size={4.2} hollow /></g>; })}</g>}
  </Canvas>
  <Key items={[{ name: 'wanted sound', line: true, c: ink.one }, { name: 'other sound', line: true, c: ink.two }, { name: 'mixture', line: true, c: ink.mix }, { name: 'after the ratio mask', c: ink.out, hollow: true }, { name: 'distance to the wanted arrow', line: true, c: ink.bad, dash: '4 3' }]} />
  <p className="sepa-caption-note">Where all arrows lie on one line, they are drawn above each other so that you can see them. The dashed line shows where a real mask can move the mixture.</p></Figure>;
}

const time = 193;                                             // frames 2 to 194: 0 to 1.2 s
/** A table as a picture between 0 and 1.2 s, with the s framed. */
export function TablePicture({ x, y, w, h, href, name, c, mark = true }) {
  return <g><T x={x} y={y - 4} a="start" c={c}>{name}</T><Img x={x} y={y} w={w} h={h} href={href} /><R x={x} y={y} w={w} h={h} c={ink.axis} r={0} sw={1} />
    {mark && <R x={x + w * 0.2 / 1.2} y={y + 1} w={w * 0.17 / 1.2} h={h - 2} c={ink.mix} r={0} sw={1.2} dash="3 3" />}</g>;
}
export const cut = P => P.slice(2, 2 + time);
export function MaskFigure() {
  const pictures = useMemo(() => {
    const { P, S, other } = noisy('white'), Q = powers(table(other)), top = P.reduce((a, col) => Math.max(a, ...col), 0), show = t => picture(scaled(cut(t), 60, top));
    return { S: show(S), Q: show(Q), P: show(P), M: picture(ratioMask(cut(S), cut(Q))) };
  }, []);
  return <Figure id="mask"><Canvas label="Four tables over time and frequency. The voice has an s high up, then stripes of a vowel, a short t and another vowel. The noise fills everything evenly. The mixture shows the voice's strongest cells above the noise. The ratio mask is bright where the voice is stronger and dark elsewhere." height={204} max={340}>
    {E => { const w = (E - 12) / 2; return <g>
      <TablePicture x={0} y={16} w={w} h={74} href={pictures.S} name="voice" c={ink.one} /><TablePicture x={w + 12} y={16} w={w} h={74} href={pictures.Q} name="noise" c={ink.two} />
      <TablePicture x={0} y={110} w={w} h={74} href={pictures.P} name="mixture" c={ink.mix} /><TablePicture x={w + 12} y={110} w={w} h={74} href={pictures.M} name="ratio mask" c={ink.out} />
      <T x={0} y={199} a="start" c={ink.muted}>0 to 1.2 s across</T><T x={E} y={199} a="end" c={ink.muted}>0 to 8 kHz up</T></g>; }}
  </Canvas>
  <p className="sepa-caption-note">Brighter cells hold more power. In the mask, black is 0 and the brightest colour is 1. The dashed frame marks the s.</p></Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function TriangleFigure() {
  return <Figure id="triangle"><Canvas label="The target is an arrow of length 4. The output is an arrow that ends at 2 along the target and 0.5 to the side. SDR measures the long distance from the output to the end of the target, 2.06. SI-SDR first shortens the target to length 2 and measures only the distance to the side, 0.5." height={136} max={330}>
    {E => { const u = (E - 8) / 4, y = 72, p = [2 * u, y - 0.5 * u]; return <g>
      <L c={ink.one} sw={2.6} p={[[0, y], [4 * u, y]]} /><T x={4 * u} y={y + 17} a="end" c={ink.one}>target s, length 4</T>
      <L c={ink.out} sw={2.6} p={[[0, y], p]} /><T x={0.4 * u} y={y - 0.5 * u - 4} a="start" c={ink.out}>output</T>
      <L plain c={ink.bad} sw={2} dash="5 3" p={[p, [4 * u, y]]} /><T x={3.1 * u} y={y - 0.42 * u} a="start" c={ink.bad}>2.06</T>
      <L plain c={ink.two} sw={2.4} p={[p, [2 * u, y]]} /><T x={2 * u - 4} y={y - 0.14 * u} a="end" c={ink.two}>0.5</T>
      <C x={2 * u} y={y} r={3} c={ink.one} fill={ink.one} /><T x={0} y={y + 17} a="start" c={ink.one}>a·s, length 2</T>
      <T x={0} y={y + 38} a="start" c={ink.bad}>SDR: 4 against 2.06</T><T x={0} y={y + 56} a="start" c={ink.two}>SI-SDR: 2 against 0.5</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 4 */

const lines = [['low', 'voice with low-heavy noise', ink.two, 'triangle'], ['white', 'voice with white noise', ink.mix, 'circle'], ['seven', 'two voices, 7 semitones apart', ink.one, 'square'], ['same', 'two voices, same pitch', ink.bad, 'diamond']];
export function WindowFigure() {
  const N = windows.map(row => row.ms);
  return <Figure id="window"><Canvas label={`Mean SI-SDR of the ratio mask for six windows from 5 to 128 milliseconds, and the share of power that the two sounds share. ${lines.map(([key, name]) => `${name}: ${windows.map(row => row[key][0].toFixed(1)).join(', ')} decibels`).join('. ')}.`} height={262} max={330}>
    {E => { const x = i => 34 + i * (E - 48) / 5, up = v => 122 - (v - 6) / 12 * 100, share = v => 230 - v / 30 * 66; return <g>
      <T x={0} y={12} a="start" c={ink.text}>SI-SDR, dB (mixture: 0)</T>{[6, 10, 14, 18].map(v => <g key={v}><L plain c={ink.faint} sw={1} p={[[28, up(v)], [E, up(v)]]} /><T x={22} y={up(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      {lines.map(([key, , c, shape]) => <g key={key}><L plain c={c} sw={2} p={windows.map((row, i) => [x(i), up(row[key][0])])} />{windows.map((row, i) => <Mark key={i} x={x(i)} y={up(row[key][0])} c={c} shape={shape} size={3.6} />)}</g>)}
      <T x={0} y={150} a="start" c={ink.text}>shared power, %</T>{[0, 10, 20, 30].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} sw={1} p={[[28, share(v)], [E, share(v)]]} /><T x={22} y={share(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      {lines.map(([key, , c, shape]) => <g key={key}><L plain c={c} sw={2} p={windows.map((row, i) => [x(i), share(row[key][1])])} />{windows.map((row, i) => <Mark key={i} x={x(i)} y={share(row[key][1])} c={c} shape={shape} size={3.6} />)}</g>)}
      {N.map((v, i) => <T key={v} x={x(i)} y={246} c={ink.muted}>{v}</T>)}<T x={E / 2} y={260} c={ink.muted}>window, ms</T></g>; }}
  </Canvas><Key items={lines.map(([, name, c, shape]) => ({ name, c, shape }))} /></Figure>;
}

/* ------------------------------------------------------------ section 5 */

const five = [0.1, 0.4, 1.9, 0.6, 2.0];
export function SpecksFigure() {
  const patch = useMemo(() => { const { P, R } = subtract('white', 2, 0), take = t => t.slice(172, 192).map(col => col.slice(20, 60)), top = take(P).reduce((a, col) => Math.max(a, ...col), 0); return [take(P), take(R)].map(t => picture(scaled(t, 30, top))); }, []);
  return <Figure id="specks"><Canvas label="Above, the noise power of one row in five frames: 0.1, 0.4, 1.9, 0.6 and 2.0, with the mean 1.0 as a line. After subtracting the mean and setting negative values to 0, only 0.9 and 1.0 are left, in frames 3 and 5. Below, a patch of a real table with noise alone, and the same patch after subtracting twice the mean: single cells are left on black." height={226} max={320}>
    {E => { const half = (E - 24) / 2, w = half / 5, bar = (v, i, x0, c) => <g key={i}><R x={x0 + i * w + 2} y={98 - 33 * v} w={w - 4} h={Math.max(0.8, 33 * v)} c="none" sw={0} r={0} fill={c} /><T x={x0 + (i + 0.5) * w} y={111} c={ink.muted}>{num(v, 1)}</T></g>; return <g>
      <T x={0} y={12} a="start" c={ink.two}>noise</T><T x={half + 24} y={12} a="start" c={ink.bad}>minus 1.0</T>
      {five.map((v, i) => bar(v, i, 0, ink.two))}<L plain c={ink.mix} sw={1.8} dash="4 3" p={[[0, 65], [half, 65]]} /><T x={2} y={61} a="start" c={ink.mix}>mean</T>
      {five.map((v, i) => bar(Math.max(0, v - 1), i, half + 24, ink.bad))}
      <T x={0} y={132} a="start" c={ink.two}>noise table</T><T x={half + 24} y={132} a="start" c={ink.bad}>after α = 2</T>
      <Img x={0} y={140} w={half} h={70} href={patch[0]} /><Img x={half + 24} y={140} w={half} h={70} href={patch[1]} /><R x={0} y={140} w={half} h={70} c={ink.axis} r={0} sw={1} /><R x={half + 24} y={140} w={half} h={70} c={ink.axis} r={0} sw={1} />
      <T x={E / 2} y={223} c={ink.muted}>20 frames, 800 to 2,360 Hz</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 6 */

const Box = ({ x, y, w, h = 24, c, children }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} />{[].concat(children).map((line, i, all) => <T key={i} x={x + w / 2} y={y + h / 2 + 3.6 + (i - (all.length - 1) / 2) * 13} c={c}>{line}</T>)}</g>;
export function TrainingFigure() {
  return <Figure id="training"><Canvas label="A clean voice and a noise are chosen and added. The mixture goes through a network that returns a mask. Mask times mixture gives the output. The output is compared with the clean voice, which we still have. The error changes the network's weights." height={236} max={300}>
    {E => { const w = 100, r = E - w, mid = E / 2; return <g>
      <Box x={0} y={0} w={w} c={ink.one}>clean voice</Box><Box x={r} y={0} w={w} c={ink.two}>noise × gain</Box>
      <L c={ink.line} p={[[70, 25], [mid - 22, 47]]} /><L c={ink.line} p={[[r + 30, 25], [mid + 22, 47]]} />
      <Box x={mid - 50} y={48} w={w} c={ink.mix}>mixture</Box><L c={ink.line} p={[[mid, 73], [mid, 95]]} />
      <Box x={mid - 50} y={96} w={w} c={ink.mix}>network</Box><L c={ink.line} p={[[mid, 121], [mid, 143]]} />
      <Box x={mid - 50} y={144} w={w} h={36} c={ink.out}>{['mask', '× mixture']}</Box><L c={ink.line} p={[[mid, 181], [mid, 203]]} />
      <Box x={mid - 50} y={204} w={w} c={ink.bad}>error</Box>
      <L c={ink.one} p={[[12, 25], [12, 216], [mid - 51, 216]]} /><L c={ink.bad} dash="4 3" p={[[mid + 51, 216], [E - 12, 216], [E - 12, 108], [mid + 51, 108]]} />
      <T x={E - 8} y={90} a="end" c={ink.bad}>change</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function OrderFigure() {
  return <Figure id="order"><Canvas label="Output 1 is 1, 3 and output 2 is 3, 1. Voice A is 4, 0 and voice B is 0, 4. Straight pairs, output 1 with A and output 2 with B, cost 18 each, together 36. Crossed pairs cost 2 each, together 4." height={142} max={300}>
    {E => { const w = 30, x2 = E - 60; return <g>
      <T x={0} y={12} a="start" c={ink.out}>outputs</T><T x={E} y={12} a="end" c={ink.text}>true voices</T>
      <Cells x={0} y={22} w={w} rows={[['1', '3']]} c={ink.out} /><Cells x={0} y={92} w={w} rows={[['3', '1']]} c={ink.out} />
      <Cells x={x2} y={22} w={w} rows={[['4', '0']]} c={ink.one} /><Cells x={x2} y={92} w={w} rows={[['0', '4']]} c={ink.two} />
      <L plain c={ink.bad} dash="4 3" sw={1.8} p={[[62, 31], [x2 - 2, 31]]} /><L plain c={ink.bad} dash="4 3" sw={1.8} p={[[62, 101], [x2 - 2, 101]]} />
      <L plain c={ink.mix} sw={2.2} p={[[62, 35], [x2 - 2, 97]]} /><L plain c={ink.mix} sw={2.2} p={[[62, 97], [x2 - 2, 35]]} />
      <T x={E / 2} y={26} c={ink.bad}>18</T><T x={E / 2} y={114} c={ink.bad}>18</T><T x={78} y={60} a="start" c={ink.mix}>2</T><T x={78} y={82} a="start" c={ink.mix}>2</T>
      <T x={x2 + 30} y={54} c={ink.one}>A</T><T x={x2 + 30} y={124} c={ink.two}>B</T>
      <T x={0} y={138} a="start" c={ink.bad}>straight: 36</T><T x={E} y={138} a="end" c={ink.mix}>crossed: 4</T></g>; }}
  </Canvas></Figure>;
}
export function JumpFigure() {
  const row = (y, name, colours) => (E => { const w = (E - 68) / 4; return <g key={name}><T x={0} y={y + 13} a="start" c={ink.out}>{name}</T>{colours.map((c, i) => <g key={i}><R x={68 + i * w} y={y} w={w - 2} h={18} r={0} c={c === 'A' ? ink.one : ink.two} fill={ink.fill} sw={2} /><T x={68 + (i + 0.5) * w - 1} y={y + 13} c={c === 'A' ? ink.one : ink.two}>{c}</T></g>)}</g>; });
  return <Figure id="jump"><Canvas label="Above, the order is chosen for each moment: output 1 holds voice A, B, A, B and output 2 holds B, A, B, A. Every moment is perfect and each output jumps between the voices. Below, the order is chosen once for the clip: output 1 stays with voice A and output 2 with voice B." height={138} max={300}>
    {E => <g><T x={0} y={12} a="start" c={ink.text}>order chosen at every moment</T>{row(20, 'output 1', ['A', 'B', 'A', 'B'])(E)}{row(42, 'output 2', ['B', 'A', 'B', 'A'])(E)}
      <T x={0} y={84} a="start" c={ink.text}>one order for the whole clip</T>{row(92, 'output 1', ['A', 'A', 'A', 'A'])(E)}{row(114, 'output 2', ['B', 'B', 'B', 'B'])(E)}</g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function PairsFigure() {
  return <Figure id="pairs"><Canvas label="The mixture 3, 1, minus 1, minus 3 is read in pairs. Channel 1 holds half the sum of each pair: 2 and minus 2. Channel 2 holds half the difference: 1 and 1. Channel 2 is set to 0. Going back gives 2, 2, minus 2, minus 2, the wanted part." height={186} max={300}>
    {E => { const w = 30, x0 = E - 4 * w - 2, half = x => x0 + x * w; return <g>
      <T x={0} y={14} a="start" c={ink.mix}>mixture</T><Cells x={x0} y={1} w={w} rows={[['3', '1', '−1', '−3']]} c={ink.mix} />
      <L c={ink.line} p={[[half(1), 20], [half(1), 41]]} /><L c={ink.line} p={[[half(3), 20], [half(3), 41]]} />
      <T x={0} y={55} a="start">half sum</T><Cells x={x0} y={42} w={2 * w} rows={[['2', '−2']]} c={ink.out} /><T x={0} y={77} a="start">half diff.</T><Cells x={x0} y={64} w={2 * w} rows={[['1', '1']]} c={ink.bad} />
      <L c={ink.line} p={[[half(2), 83], [half(2), 101]]} /><T x={half(2) - 8} y={96} a="end" c={ink.muted}>decide</T>
      <T x={0} y={115} a="start">keep</T><Cells x={x0} y={102} w={2 * w} rows={[['2', '−2']]} c={ink.out} /><T x={0} y={137} a="start">set to 0</T><Cells x={x0} y={124} w={2 * w} rows={[['0', '0']]} c={ink.bad} />
      <L c={ink.line} p={[[half(1), 143], [half(1), 163]]} /><L c={ink.line} p={[[half(3), 143], [half(3), 163]]} />
      <T x={0} y={178} a="start" c={ink.out}>output</T><Cells x={x0} y={165} w={w} rows={[['2', '2', '−2', '−2']]} c={ink.out} /></g>; }}
  </Canvas></Figure>;
}
export function HybridFigure() {
  return <Figure id="hybrid"><Canvas label="Hybrid Demucs. The left branch reads samples and keeps every fourth position five times, which leaves one column for 1,024 samples. The right branch reads a table with a hop of 1,024 samples and shrinks its rows until one is left. Both now have one column per 1,024 samples and are added in a shared middle. Two mirrored branches lead back, one to samples and one to a table that is turned into samples. The two waves are added." height={286} max={300}>
    {E => { const w = 104, r = E - w, a = w / 2, b = E - w / 2, m = E / 2; return <g>
      <Box x={m - 52} y={0} w={w} c={ink.mix}>mixture</Box><L c={ink.line} p={[[m - 20, 25], [a, 43]]} /><L c={ink.line} p={[[m + 20, 25], [b, 43]]} />
      <Box x={0} y={44} w={w} c={ink.one}>samples</Box><Box x={r} y={44} w={w} c={ink.two}>table</Box><L c={ink.line} p={[[a, 69], [a, 91]]} /><L c={ink.line} p={[[b, 69], [b, 91]]} />
      <Box x={0} y={92} w={w} h={36} c={ink.one}>{['÷ 4, five', 'times']}</Box><Box x={r} y={92} w={w} h={36} c={ink.two}>{['many rows', 'to one']}</Box><L c={ink.line} p={[[a, 129], [m - 26, 147]]} /><L c={ink.line} p={[[b, 129], [m + 26, 147]]} />
      <Box x={m - 88} y={148} w={176} h={36} c={ink.mix}>{['shared middle: a column', 'per 1,024 samples']}</Box><L c={ink.line} p={[[m - 26, 185], [a, 203]]} /><L c={ink.line} p={[[m + 26, 185], [b, 203]]} />
      <Box x={0} y={204} w={w} c={ink.one}>to samples</Box><Box x={r} y={204} w={w} c={ink.two}>to a table</Box><L c={ink.line} p={[[a, 229], [m - 20, 255]]} /><L c={ink.line} p={[[b, 229], [m + 20, 255]]} />
      <Box x={m - 52} y={256} w={w} c={ink.out}>added</Box></g>; }}
  </Canvas><p className="sepa-caption-note">Left out: the skip links, which carry fine detail from each level on the way in to the same level on the way back.</p></Figure>;
}
const edges = [...list(10, i => 100 * i), ...list(12, i => 1000 + 250 * i), ...list(8, i => 4000 + 500 * i), ...list(8, i => 8000 + 1000 * i), 16000, 18000, 20000, 22050];
export function BandsFigure() {
  return <Figure id="bands"><Canvas label="Left, the frequency axis from 0 to 22,050 hertz cut into 41 bands to scale: ten bands of 100 hertz at the bottom are so thin that they almost touch, and the top band is over 2,000 hertz wide. Right, the same bands as equal rows of a grid with time across. One recurrent network runs to the right and to the left inside each row, a second one up and down inside each column." height={214} max={320}>
    {E => { const y = f => 186 - f / 22050 * 164, gx = 124, gw = E - gx, rows = 6, cols = 5, cw = gw / cols, ch = 164 / rows; return <g>
      <T x={0} y={12} a="start" c={ink.text}>41 bands</T><T x={gx} y={12} a="start" c={ink.text}>bands × frames</T>
      {edges.slice(0, -1).map((f, i) => <R key={f} x={42} y={y(edges[i + 1])} w={44} h={y(f) - y(edges[i + 1])} r={0} sw={0.7} c={ink.ground} fill={i % 2 ? ink.two : '#9c7f3c'} />)}
      {[[0, '0'], [4000, '4 k'], [8000, '8 k'], [16000, '16 k'], [22050, '22 k']].map(([f, name]) => <T key={f} x={36} y={y(f) + 3.6} a="end" c={ink.muted}>{name}</T>)}
      {list(rows * cols, i => <R key={i} x={gx + (i % cols) * cw} y={22 + Math.floor(i / cols) * ch} w={cw} h={ch} r={0} sw={1} c={ink.axis} />)}
      <L c={ink.one} sw={2.6} p={[[gx + 5, 22 + 4.5 * ch], [gx + gw - 4, 22 + 4.5 * ch]]} /><L c={ink.one} sw={2.6} p={[[gx + gw - 5, 22 + 4.5 * ch], [gx + 4, 22 + 4.5 * ch]]} />
      <L c={ink.out} sw={2.6} p={[[gx + 2.5 * cw, 182], [gx + 2.5 * cw, 25]]} /><L c={ink.out} sw={2.6} p={[[gx + 2.5 * cw, 26], [gx + 2.5 * cw, 183]]} />
      <T x={gx} y={201} a="start" c={ink.one}>along time</T><T x={E} y={213} a="end" c={ink.out}>along bands</T><T x={0} y={201} a="start" c={ink.muted}>Hz</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 9 */

const waits = [['20 ms window', [20, 0]], ['32 ms window', [32, 0]], ['causal Demucs', [37, 3]], ['Band-Split RNN*', [46.4, 0]]];
export function DelayFigure() {
  return <Figure id="delay"><Canvas label="Waiting time before any computing: 20 milliseconds for a 20 millisecond window, 32 for a 32 millisecond window, 37 plus 3 for causal Demucs, 46.4 for the window of Band-Split RNN, whose recurrent networks also read the future of the whole piece. A mark on each bar shows the challenge limit of 20 milliseconds." height={184} max={320}>
    {E => { const px = v => 4 + v / 50 * (E - 4); return <g>{waits.map(([name, [a, b]], i) => { const y = 34 * i; return <g key={name}><T x={0} y={y + 22} a="start">{`${name}, ${num(a + b, 1)} ms`}</T><R x={4} y={y + 27} w={px(a) - 4} h={9} r={0} sw={0} c="none" fill={ink.mix} />{b > 0 && <R x={px(a)} y={y + 27} w={px(a + b) - px(a)} h={9} r={0} sw={0} c="none" fill={ink.bad} />}</g>; })}
      {waits.map(([name], i) => <L key={name} plain c={ink.two} sw={2.4} p={[[px(20), 34 * i + 24.5], [px(20), 34 * i + 38.5]]} />)}<T x={E} y={9} a="end" c={ink.two}>limit: 20 ms</T><Axis x={4} y={148} w={E - 4} from={0} to={50} ticks={[0, 20, 40].map(v => v || 0.0001)} name="ms of waiting" digits={0} /></g>; }}
  </Canvas><Key items={[{ name: 'filling the window', line: true, c: ink.mix }, { name: 'look-ahead', line: true, c: ink.bad }, { name: 'limit', line: true, c: ink.two }]} /></Figure>;
}

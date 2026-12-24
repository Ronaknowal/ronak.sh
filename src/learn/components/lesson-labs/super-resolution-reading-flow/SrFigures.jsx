import { C, Canvas, Figure, Img, Key, L, Mark, R, T, ink, num } from './SrShared.jsx';
import { address, centred, digitOf, guess, look, normals, pictures, shrink, small, soften, spread, squared } from '../../../data/super-resolution-model.js';

/* Static drawings of the super-resolution lesson, in reading order. The digit pictures and their
 * chances are computed here; photographs come from the picture files that the programs write. */

const files = '/learn-code/super-resolution/';
const shade = code => `rgb(${code},${code},${code})`;
const dark = code => (code > 120 ? '#0a0a0a' : ink.text);
export const CASE = { digit: 8, sigma: 0.15, seed: 18 };

/** A digit picture (16 x 12) or its small version (4 x 3), drawn to the same outer size. */
export function Digit({ x, y, w, p, c = ink.line }) {
  const wide = p.length === 192 ? 12 : 3;
  return <Img x={x} y={y} w={w} h={w * 4 / 3} href={address(p, wide)} size={[wide, p.length / wide]} sharp c={c} />;
}

/* ------------------------------------------------------------ opening */

export function OpeningFigure() {
  const { seen, chance, digits } = look(centred(CASE.digit), CASE.sigma, CASE.seed);
  const best = [6, 8, 9].map(d => chance.reduce((top, w, k) => (digitOf[k] === d && w > chance[top] ? k : top), d * 9));
  const miss = k => Math.sqrt(squared(small[k], seen));
  return <Figure id="sres-opening">
    <Canvas label={`A picture of 4 by 3 grey squares, and three sharp digits, 6, 8 and 9, of 16 by 12 pixels. Under each digit is the same digit shrunk to 4 by 3 pixels. The three small versions differ from the given picture by ${best.map(k => num(miss(k), 2)).join(', ')} on a scale from 0 to 1.`} height={E => { const w = (E - 27) / 4; return w * 8 / 3 + 62; }} max={290}>
      {E => { const w = (E - 27) / 4, step = w + 9, h = w * 4 / 3;
        return <g>
          <T x={w / 2} y={10} c={ink.source}>given</T><Digit x={0} y={16} w={w} p={seen} c={ink.source} />
          {best.map((k, i) => <g key={k}>
            <T x={(i + 1) * step + w / 2} y={10} c={ink.output}>{`a ${digitOf[k]}`}</T>
            <Digit x={(i + 1) * step} y={16} w={w} p={pictures[k]} c={ink.output} />
            <L c={ink.line} p={[[(i + 1) * step + w / 2, h + 20], [(i + 1) * step + w / 2, h + 38]]} />
            <Digit x={(i + 1) * step} y={h + 42} w={w} p={small[k]} c={ink.line} />
            <T x={(i + 1) * step + w / 2} y={2 * h + 56} c={ink.muted}>{`off ${num(miss(k), 2)}`}</T>
          </g>)}
          <T x={0} y={h + 32} a="start" c={ink.muted}>shrunk:</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

const five = pictures[centred(5)], soft = soften(five), little = shrink(soft), g = normals(3);
const noisy = (p, s) => p.map(v => v + s * g.normal());
const grainy = noisy(little, 0.06), onlyNoise = noisy(five, 0.25), holes = five.map(v => (g.uniform() < 0.35 ? null : v));

export function RecipeFigure() {
  const chain = [['sharp', five], ['blurred', soft], ['shrunk', little], ['noisy', grainy]];
  return <Figure id="sres-recipe">
    <Canvas label="The digit 5 as 16 by 12 pixels, then blurred, then shrunk so that every 4 by 4 block becomes one of 4 by 3 pixels, then with a little noise added. All four are drawn at the same size." height={E => (E - 60) / 3 + 26} max={330}>
      {E => { const w = (E - 60) / 4, step = w + 20, h = w * 4 / 3;
        return <g>{chain.map(([name, p], i) => <g key={name}>
          <Digit x={i * step} y={2} w={w} p={p} c={i === 0 ? ink.exact : i === 3 ? ink.source : ink.line} />
          <T x={i * step + w / 2} y={h + 17} c={i === 0 ? ink.exact : i === 3 ? ink.source : ink.neutral}>{name}</T>
          {i < 3 && <L c={ink.neutral} p={[[i * step + w + 3, h / 2], [(i + 1) * step - 3, h / 2]]} />}
        </g>)}</g>; }}
    </Canvas>
  </Figure>;
}

export function RowFigure() {
  const rows = [['sharp', [40, 40, 40, 40, 200, 200, 200, 200], 1], ['blurred', [40, 40, 40, 80, 160, 200, 200, 200], 1], ['shrunk', [40, 60, 180, 200], 2], ['with noise', [43, 55, 182, 196], 2]];
  return <Figure id="sres-row">
    <Canvas label="One row of eight codes, 40 40 40 40 200 200 200 200. Blurred: 40 40 40 80 160 200 200 200. Shrunk by averaging pairs: 40 60 180 200. With the noise 3, minus 5, 2, minus 4 added: 43 55 182 196." height={156} max={300}>
      {E => rows.map(([name, values, span], r) => { const w = E / 8 * span;
        return <g key={name}><T x={0} y={r * 39 + 10} a="start" c={r === 3 ? ink.source : ink.muted}>{name}</T>
          {values.map((v, i) => <g key={i}><R x={i * w} y={r * 39 + 15} w={w} h={18} r={0} c={r === 3 ? ink.source : ink.axis} fill={shade(v)} />
            <T x={(i + 0.5) * w} y={r * 39 + 27.6} c={ink.text}>{v}</T></g>)}</g>; })}
    </Canvas>
  </Figure>;
}

export function FourFigure() {
  const four = [['denoise', onlyNoise], ['deblur', soft], ['enlarge', little], ['fill in', holes]];
  return <Figure id="sres-four">
    <Canvas label="Four damaged versions of the same 5: with noise on every pixel, blurred, shrunk to 4 by 3 pixels, and with about a third of its pixels missing, marked in coral." height={E => (E - 27) / 3 + 24} max={300}>
      {E => { const w = (E - 27) / 4, step = w + 9, h = w * 4 / 3;
        return <g>{four.map(([name, p], i) => <g key={name}><Digit x={i * step} y={2} w={w} p={p} c={ink.source} /><T x={i * step + w / 2} y={h + 17}>{name}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'missing pixel', shape: 'square', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function PairFigure() {
  const A = [[40, 160], [40, 160]], B = [[160, 40], [160, 40]], d = [['+120', '−120'], ['+120', '−120']];
  return <Figure id="sres-pair">
    <Canvas label="Picture A has the columns 40 and 160, picture B the columns 160 and 40. Both average to one pixel of 100. Their difference has the columns plus 120 and minus 120 and averages to 0." height={124} max={280}>
      {E => { const w = (E - 28) / 3, k = w / 2;
        return <g>{[['A', A], ['B', B], ['B − A', d]].map(([name, rows], i) => { const x = i * (w + 14), diff = i === 2;
          return <g key={name}><T x={x + w / 2} y={10} c={diff ? ink.computed : ink.output}>{name}</T>
            {rows.flatMap((row, r) => row.map((v, c) => <g key={`${r}${c}`}><R x={x + c * k} y={16 + r * 26} w={k} h={26} r={0} c={diff ? ink.computed : ink.output} fill={diff ? ink.fill : shade(v)} />
              <T x={x + (c + 0.5) * k} y={16 + r * 26 + 16.6} c={ink.text}>{v}</T></g>))}
            <L c={ink.neutral} p={[[x + w / 2, 72], [x + w / 2, 90]]} />
            <R x={x + w / 2 - 17} y={94} w={34} h={24} r={0} c={diff ? ink.computed : ink.source} fill={diff ? ink.fill : shade(100)} />
            <T x={x + w / 2} y={109.6} c={ink.text}>{diff ? 0 : 100}</T>
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const row3 = [60, 180, 100], readings = Array.from({ length: 6 }, (_, k) => (k + 0.5) / 2);
const linear = readings.map(x => { const u = Math.max(0, Math.min(2, x - 0.5)), a = Math.min(1, Math.floor(u)); return Math.round(row3[a] + (u - a) * (row3[a + 1] - row3[a])); });

export function RulerFigure() {
  return <Figure id="sres-ruler">
    <Canvas label={`Three small pixels with codes 60, 180, 100 above six enlarged pixels. The centre of each enlarged pixel is carried up to the small row; it lands at ${readings.join(', ')}. Linear interpolation there gives ${linear.join(', ')}.`} height={118} max={320}>
      {E => { const w = E / 3, o = E / 6;
        return <g>
          <T x={0} y={10} a="start" c={ink.source}>3 small pixels</T>
          {row3.map((v, i) => <g key={i}><R x={i * w} y={16} w={w} h={28} r={0} c={ink.source} fill={shade(v)} /><T x={(i + 0.5) * w} y={27} c={ink.text}>{v}</T></g>)}
          {readings.map((x, k) => <g key={k}><L plain c={ink.output} sw={1.4} p={[[x * w, 72], [x * w, 40]]} /><C x={x * w} y={37} r={2.4} c="#0a0a0a" fill={ink.output} sw={1} /></g>)}
          {row3.map((v, i) => <C key={i} x={(i + 0.5) * w} y={37} r={2.4} c="#0a0a0a" fill={ink.source} sw={1} />)}
          {linear.map((v, k) => <g key={k}><R x={k * o} y={72} w={o} h={24} r={0} c={ink.output} fill={shade(v)} /><T x={(k + 0.5) * o} y={87.6} c={ink.text}>{v}</T></g>)}
          <T x={0} y={112} a="start" c={ink.output}>6 enlarged pixels</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'centre of a small pixel', c: ink.source }, { name: 'where an enlarged pixel reads', c: ink.output }].map(i => ({ ...i, shape: 'circle' }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const FAULTS = [['true', '1'], ['+10', '0.979'], ['contrast', '0.866'], ['blur', '0.840'], ['noise', '0.633'], ['inverted', '0.990']];

export function FaultsFigure() {
  const wide = E => E >= 420;
  return <Figure id="sres-faults">
    <Canvas label="Six crops of a photograph of a coffee cup, with a map of local similarity under each. True picture; every code raised by 10; more contrast; blur; noise; one dark square in the cup where the codes are inverted. The map is almost white for plus 10, still almost white in this crop for contrast, grey spots for blur, dark over all flat parts for noise, and white with one black square for the inverted square. Mean similarity: 0.979, 0.866, 0.840, 0.633, 0.990." max={520}
      height={E => (wide(E) ? 2 * (E - 25) / 6 + 40 : 2 * (2 * (E - 12) / 3 + 40) + 8)}>
      {E => { const n = wide(E) ? 6 : 3, w = wide(E) ? (E - 25) / 6 : (E - 12) / 3, gap = wide(E) ? 5 : 6;
        return <g>{FAULTS.map(([name, score], i) => { const x = i % n * (w + gap), y = Math.floor(i / n) * (2 * w + 48);
          return <g key={name}><T x={x + w / 2} y={y + 10} c={i ? ink.bad : ink.exact}>{name}</T>
            <Img x={x} y={y + 16} w={w} h={w} href={`${files}faults.png`} size={[960, 320]} view={[i * 160, 0, 160, 160]} />
            <Img x={x} y={y + 18 + w} w={w} h={w} href={`${files}faults.png`} size={[960, 320]} view={[i * 160, 160, 160, 160]} />
            <T x={x + w / 2} y={y + 2 * w + 32} c={ink.text}>{score}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const tint = [ink.source, ink.output, ink.computed, ink.bad];

export function RearrangeFigure() {
  return <Figure id="sres-rearrange">
    <Canvas label="Four maps of 2 rows by 3 columns, numbered 0 to 5, 6 to 11, 12 to 17 and 18 to 23, each in its own colour. Below, one picture of 4 rows by 6 columns: its top left block of 2 by 2 holds 0 and 6 above 12 and 18, the first number of every map." height={184} max={280}>
      {E => { const k = Math.min(20, (E - 18) / 12), gap = (E - 12 * k) / 3, b = 27, x0 = (E - 6 * b) / 2;
        return <g>
          {[0, 1, 2, 3].map(m => <g key={m}>{Array.from({ length: 6 }, (_, i) => <g key={i}>
            <R x={m * (3 * k + gap) + i % 3 * k} y={2 + Math.floor(i / 3) * 18} w={k} h={18} r={0} sw={1.6} c={tint[m]} fill={ink.fill} />
            <T x={m * (3 * k + gap) + (i % 3 + 0.5) * k} y={14.6 + Math.floor(i / 3) * 18} c={tint[m]}>{6 * m + i}</T></g>)}
            <T x={m * (3 * k + gap) + 1.5 * k} y={51} c={tint[m]}>{`map ${m}`}</T></g>)}
          <L c={ink.neutral} p={[[E / 2, 58], [E / 2, 76]]} />
          {Array.from({ length: 24 }, (_, i) => { const r = Math.floor(i / 6), c = i % 6, m = r % 2 * 2 + c % 2, v = 6 * m + Math.floor(r / 2) * 3 + Math.floor(c / 2);
            return <g key={i}><R x={x0 + c * b} y={82 + r * 24} w={b} h={24} r={0} sw={1} c={ink.axis} fill={ink.fill} /><T x={x0 + (c + 0.5) * b} y={82 + r * 24 + 15.6} c={tint[m]}>{v}</T></g>; })}
          {[0, 1, 2, 3, 4, 5].map(i => <R key={i} x={x0 + i % 3 * 2 * b} y={82 + Math.floor(i / 3) * 48} w={2 * b} h={48} r={0} sw={2.4} c={ink.text} />)}
        </g>; }}
    </Canvas>
  </Figure>;
}

const pickThree = [['true', ink.exact], ['cubic', ink.source], ['learned', ink.output]];
export function EnlargedFigure() {
  return <Figure id="sres-enlarged">
    <Canvas label="Three crops of a spoon on a saucer: the true photograph with crisp highlights and a thin light edge; the cubic enlargement, 4 times, soft; the learned layer, 4 times, with slightly clearer highlights but still soft." height={E => (E - 12) / 3 + 20} max={440}>
      {E => { const w = (E - 12) / 3; return <g>{pickThree.map(([name, c], i) => <g key={name}><T x={i * (w + 6) + w / 2} y={10} c={c}>{name}</T>
        <Img x={i * (w + 6)} y={16} w={w} h={w} href={`${files}enlarged.png`} size={[480, 160]} view={[i * 160, 0, 160, 160]} c={c} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

export function TileFigure() {
  return <Figure id="sres-tiles">
    <Canvas label="A strip of 16 by 5 small pixels cut in the middle into two tiles. A window of 5 by 5 pixels, centred on the last column of the first tile, reaches two columns into the second. So the first tile must read two columns more than it keeps, and so must the second." height={E => 34 + 5 * E / 16 + 32} max={300}>
      {E => { const k = E / 16, y = 34;
        return <g>
          <T x={4 * k} y={10} c={ink.output}>tile 1 keeps</T><T x={12 * k} y={10} c={ink.computed}>tile 2 keeps</T>
          <L c={ink.output} p={[[0.2 * k, 20], [7.8 * k, 20]]} /><L c={ink.computed} p={[[15.8 * k, 20], [8.2 * k, 20]]} />
          {Array.from({ length: 80 }, (_, i) => <R key={i} x={i % 16 * k} y={y + Math.floor(i / 16) * k} w={k} h={k} r={0} sw={0.8} c={ink.axis} fill={i % 16 < 8 ? '#17323a' : '#2f2640'} />)}
          <R x={5 * k} y={y} w={5 * k} h={5 * k} r={0} sw={2.8} c={ink.source} /><R x={7 * k} y={y + 2 * k} w={k} h={k} r={0} sw={2} c={ink.source} fill={ink.source} />
          <L c={ink.output} p={[[0.2 * k, y + 5 * k + 11], [9.8 * k, y + 5 * k + 11]]} /><T x={0} y={y + 5 * k + 26} a="start" c={ink.output}>tile 1 reads 2 columns more</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'pixels that the filled one is computed from', line: true, c: ink.source }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const lines = [[0.5, ink.output, undefined], [0.7, ink.computed, '6 4']];
const expected = (p, t) => p * (t - 40) ** 2 + (1 - p) * (t - 160) ** 2;

export function GreyFigure() {
  return <Figure id="sres-grey">
    <Canvas label="The average squared error of an answer, against the code of its left column, from 40 (picture A) to 160 (picture B). With equal chances the curve is lowest at 100, grey, with 3,600, and is 7,200 at both ends. If A has chance 0.7 the curve is lowest at 76, with 3,024, and is 4,320 at A." height={186} max={340}>
      {E => { const x0 = 34, x1 = E - 22, X = t => x0 + (t - 40) / 120 * (x1 - x0), Y = v => 128 - v / 10080 * 112;
        const chip = (t, name) => <g key={t}><R x={X(t) - 15} y={150} w={15} h={14} r={0} sw={0} c="none" fill={shade(t)} /><R x={X(t)} y={150} w={15} h={14} r={0} sw={0} c="none" fill={shade(200 - t)} /><R x={X(t) - 15} y={150} w={30} h={14} r={0} c={ink.line} /><T x={X(t)} y={178} c={ink.text}>{name}</T></g>;
        return <g>
          <L plain c={ink.axis} p={[[x0, 14], [x0, 128], [x1, 128]]} />
          {[0, 5000, 10000].map(v => <T key={v} x={x0 - 4} y={Y(v) + (v ? 3.6 : 0)} a="end" c={ink.muted}>{v / 1000}</T>)}
          <T x={x0 + 8} y={10} a="start" c={ink.muted}>average squared error, thousands</T>
          {lines.map(([p, c, dash]) => <L key={p} plain c={c} sw={2.4} dash={dash} p={Array.from({ length: 61 }, (_, i) => [X(40 + 2 * i), Y(expected(p, 40 + 2 * i))])} />)}
          <Mark x={X(100)} y={Y(3600)} c={ink.output} size={4} /><Mark x={X(76)} y={Y(3024)} c={ink.computed} size={4} shape="square" />
          <T x={X(100)} y={Y(3600) + 18} c={ink.output}>3,600</T><T x={X(76) - 6} y={Y(3024) + 18} c={ink.computed}>3,024</T>
          {[40, 76, 100, 160].map(t => <T key={t} x={X(t)} y={143} c={ink.muted}>{t}</T>)}
          {chip(40, 'A')}{chip(100, 'grey')}{chip(160, 'B')}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'A and B equally likely', line: true, c: ink.output }, { name: 'A has chance 0.7', line: true, c: ink.computed, dash: '6 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const BLEND = [[0, 0.0599, 0.145], [0.25, 0.0637, 0.139], [0.5, 0.0750, 0.104], [0.75, 0.0939, 0.052], [1, 0.1202, 0]], LIKELY = 0.0870;

export function PriceFigure() {
  return <Figure id="sres-price">
    <Canvas label={`Squared error across, distance to the nearest real digit up. The average is at ${BLEND[0][1]} and ${BLEND[0][2]}; blending toward a fair draw moves down and right through ${BLEND.slice(1, 4).map(r => `${r[1]}, ${r[2]}`).join('; ')} to the draw itself at 0.1202 and 0. The most likely picture is at 0.0870 and 0.`} height={176} max={350}>
      {E => { const x0 = 34, x1 = E - 8, X = v => x0 + (v - 0.05) / 0.08 * (x1 - x0), Y = v => 136 - v / 0.16 * 112;
        return <g>
          <T x={0} y={10} a="start" c={ink.muted}>distance to the nearest digit</T>
          <L plain c={ink.axis} p={[[x0, 18], [x0, 136], [x1, 136]]} />
          {[0, 0.05, 0.1, 0.15].map(v => <T key={v} x={x0 - 4} y={Y(v) + 3.6} a="end" c={ink.muted}>{v ? num(v, 2) : '0'}</T>)}
          {[0.06, 0.08, 0.1, 0.12].map(v => <T key={v} x={X(v)} y={151} c={ink.muted}>{v}</T>)}
          <T x={(x0 + x1) / 2} y={168} c={ink.muted}>squared error</T>
          <L plain c={ink.output} sw={2} p={BLEND.map(([, e, d]) => [X(e), Y(d)])} />
          {BLEND.map(([b, e, d]) => <Mark key={b} x={X(e)} y={Y(d)} size={4} c={b === 0 ? ink.computed : ink.output} shape={b === 0 ? 'square' : 'circle'} />)}
          <Mark x={X(LIKELY)} y={Y(0)} size={4} c={ink.source} shape="diamond" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'the average', shape: 'square', c: ink.computed }, { name: 'blends, and a fair draw at the end', shape: 'circle', c: ink.output }, { name: 'the most likely picture', shape: 'diamond', c: ink.source }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

export function WrongBlurFigure() {
  const names = [['blurred', ink.source], ['undo 1.0', ink.output], ['undo 2.0', ink.output], ['undo 3.0', ink.bad]];
  return <Figure id="sres-wrong-blur">
    <Canvas label="Four crops of the coffee cup. Blurred with width 2. Undone with an assumed width of 1: still soft. With 2: crisp rim. With 3: dark and light ripples run beside the rim." height={E => (E >= 380 ? (E - 18) / 4 + 20 : E + 40)} max={480}>
      {E => { const n = E >= 380 ? 4 : 2, w = (E - 6 * (n - 1)) / n; return <g>{names.map(([name, c], i) => { const x = i % n * (w + 6), y = Math.floor(i / n) * (w + 24); return <g key={name}><T x={x + w / 2} y={y + 10} c={c}>{name}</T>
        <Img x={x} y={y + 16} w={w} h={w} href={`${files}wrong-blur.png`} size={[640, 160]} view={[i * 160, 0, 160, 160]} c={c} /></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

export function ClockFigure() {
  return <Figure id="sres-clock">
    <Canvas label="A photograph of a wall clock smeared sideways by a moving camera, so that no numeral or hand can be read; and the attempt to undo an even sideways movement of 24 pixels. The dial is still unreadable, and ripples cross the whole wall." height={E => (E >= 330 ? (E - 8) * 0.375 + 20 : E * 1.5 + 44)} max={480}>
      {E => { const wide = E >= 330, w = wide ? (E - 8) / 2 : E, h = 0.75 * w; return <g>{[['as taken', ink.source], ['24 pixels undone', ink.bad]].map(([name, c], i) => { const x = wide ? i * (w + 8) : 0, y = wide ? 0 : i * (h + 24); return <g key={name}><T x={x + w / 2} y={y + 10} c={c}>{name}</T>
        <Img x={x} y={y + 16} w={w} h={h} href={`${files}clock.png`} size={[800, 300]} view={[i * 400, 0, 400, 300]} c={c} /></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 11 */

const three = pictures[centred(3)], LEVELS = [0.95, 0.6, 0.25, 0.03], z = (() => { const { normal } = normals(5); return three.map(() => normal()); })();
const mixed = LEVELS.map(a => three.map((v, i) => Math.sqrt(a) * (2 * v - 1) + Math.sqrt(1 - a) * z[i])), guesses = mixed.map((x, i) => guess(x, LEVELS[i]));

export function LevelsFigure() {
  return <Figure id="sres-levels">
    <Canvas label="Top row: the digit 3 mixed with more and more noise, with 95, 60, 25 and 3 percent of the picture left. Bottom row: the best guess of the clean picture from each. It is a crisp 3 at the first levels and a grey blur of many digits at the last." height={E => 2 * (E - 27) / 3 + 50} max={290}>
      {E => { const w = (E - 27) / 4, h = w * 4 / 3; return <g>{LEVELS.map((a, i) => <g key={a}><T x={i * (w + 9) + w / 2} y={10} c={ink.muted}>{`${Math.round(100 * a)}%`}</T>
        <Digit x={i * (w + 9)} y={16} w={w} p={mixed[i].map(v => (v + 1.6) / 3.2)} c={ink.source} />
        <T x={i * (w + 9) + w / 2} y={h + 30} c={ink.computed}>guess</T><Digit x={i * (w + 9)} y={h + 36} w={w} p={guesses[i]} c={ink.computed} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

const fixedPart = spread(small[centred(3)]), rest = three.map((v, i) => v - fixedPart[i]);

export function SplitFigure() {
  return <Figure id="sres-split">
    <Canvas label="The digit 3 equals its block averages, a picture of 4 by 3 grey squares, plus a remainder drawn around middle grey, which is lighter and darker inside every block and averages to nothing in each." height={E => (E - 56) * 4 / 9 + 40} max={300}>
      {E => { const w = (E - 56) / 3, h = w * 4 / 3; return <g>{[['3', three, ink.exact], ['fixed', fixedPart, ink.source], ['open', rest.map(v => (v + 1) / 2), ink.computed]].map(([name, p, c], i) => <g key={name}>
        <Digit x={i * (w + 28)} y={2} w={w} p={p} c={c} /><T x={i * (w + 28) + w / 2} y={h + 16} c={c}>{name}</T><T x={i * (w + 28) + w / 2} y={h + 30} c={ink.muted}>{[192, 12, 180][i]}</T>
        {i < 2 && <T x={i * (w + 28) + w + 14} y={h / 2 + 5} c={ink.text} b>{i ? '+' : '='}</T>}</g>)}</g>; }}
    </Canvas>
  </Figure>;
}

export function DrawsFigure() {
  const rules = ['printed equation: 36% right', 'released code: 83% right', 'DDIM step: 96% right'];
  return <Figure id="sres-draws">
    <Canvas label="Eight results for each of three rules, all from the same small picture of a 3. Printed equation: zeros, an 8, broken sevens and two threes. Released code: mostly threes with grey patches. Ordinary DDIM step: threes, most of them exact." height={E => 3 * (Math.min(E, 320) * 18 / 112 + 24)} max={320}>
      {E => { const h = E * 18 / 112; return <g>{rules.map((name, i) => <g key={name}><T x={0} y={i * (h + 24) + 11} a="start" c={i ? ink.output : ink.bad}>{name}</T>
        <Img x={0} y={i * (h + 24) + 17} w={E} h={h} href={`${files}draws.png`} size={[112, 54]} view={[0, i * 18, 112, 18]} sharp c={null} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}


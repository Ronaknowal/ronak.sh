import { C, Canvas, Cells, Figure, Img, Key, L, Mark, Outline, R, Spot, T, ink, num } from './DiShared.jsx';
import { R as Turn, S, T as Shift, address, area, around, chain, corners, decode, invert, keypoints, move, outlines, patch, small, weights } from '../../../data/digital-images-model.js';

/* Static drawings of the digital images lesson, in reading order. Every number drawn is
 * computed here from the photograph's pixels or from the model file. */

const files = '/learn-code/digital-images/';
export const PHOTO = { href: `${files}coffee.png`, size: [600, 400] };
const CUP = outlines.cup, BOX = around(CUP);
const place = (x, y, k) => p => p.map(([a, b]) => [x + a * k, y + b * k]);

/* ------------------------------------------------------------ opening */

export function OpeningFigure() {
  const s = 224 / 600;
  return <Figure id="dimg-opening">
    <Canvas label="First picture: a photograph of a coffee cup, 600 by 400 pixels, with an outline and a box that fit the cup. Second picture: the same photograph squeezed into 224 by 224 pixels, with outline and box multiplied by 224/600 in both directions. The cup is taller than its outline and hangs out of the bottom of the box." height={E => (E - 14) / 2.5 + 32} max={400}>
      {E => { const h = (E - 14) / 2.5, x2 = 1.5 * h + 14, a = place(0, 16, h / 400), b = place(x2, 16, h / 224), scaled = move(S(s, s), CUP);
        return <g>
          <T x={0.75 * h} y={10} c={ink.text}>as labelled</T><T x={x2 + h / 2} y={10} c={ink.bad}>resized</T>
          <Img x={0} y={16} w={1.5 * h} h={h} {...PHOTO} />
          <Outline p={a(corners(BOX))} c={ink.box} /><Outline p={a(CUP)} />
          <Img x={x2} y={16} w={h} h={h} {...PHOTO} />
          <Outline p={b(corners(around(scaled)))} c={ink.box} /><Outline p={b(scaled)} />
          <T x={0.75 * h} y={h + 29} c={ink.muted}>600 × 400</T><T x={x2 + h / 2} y={h + 29} c={ink.muted}>224 × 224</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'outline of the cup', line: true, c: ink.outline }, { name: 'box around it', line: true, c: ink.box }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

const light = t => 0.42 + 0.2 * Math.sin(1.05 * t + 0.4) + 0.17 * Math.sin(2.3 * t) * Math.exp(-((t - 4) ** 2) / 9);
const cells = Array.from({ length: 8 }, (_, i) => { let sum = 0; for (let j = 0; j < 40; j++) sum += light(i + (j + 0.5) / 40); return sum / 40; });

export function SensorFigure() {
  return <Figure id="dimg-sensor">
    <Canvas label={`Light along one row of a sensor, drawn as a smooth curve over eight cells. Each cell keeps one number, the average light over its width. Rounded to a scale of 0 to 255 the eight numbers are ${cells.map(v => Math.round(255 * v)).join(', ')}.`} height={150} max={320}>
      {E => { const w = E / 8, base = 92, y = v => base - v * 100;
        return <g>
          <T x={0} y={10} a="start" c={ink.source}>light falling on one row of cells</T>
          {cells.map((v, i) => <R key={i} x={i * w} y={y(v)} w={w} h={base - y(v)} c={ink.line} fill="#2b3a40" r={0} sw={1} />)}
          <L plain c={ink.source} sw={2.2} p={Array.from({ length: 161 }, (_, i) => [i / 20 * w, y(light(i / 20))])} />
          <L plain c={ink.axis} p={[[0, base], [E, base]]} />
          <T x={0} y={110} a="start" c={ink.output}>one number per cell, rounded to a code</T>
          <Cells x={0} y={118} w={w} h={20} rows={[cells.map(v => String(Math.round(255 * v)))]} c={ink.output} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'light at every point', line: true, c: ink.source }, { name: 'bar: average over one cell', shape: 'square', c: '#4d6b76' }]} />
  </Figure>;
}

const filter = (r, c) => (r % 2 === 0 ? (c % 2 === 0 ? 1 : 0) : (c % 2 === 0 ? 2 : 1));
const tint = [ink.red, ink.green, ink.blue];

export function MosaicFigure() {
  const grid = (x, y, k, only) => <g>{[0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => {
    const f = filter(r, c), on = only === undefined || f === only;
    return <g key={`${r}:${c}`}><R x={x + c * k} y={y + r * k} w={k} h={k} r={0} sw={1} c={ink.axis} fill={on ? tint[f] : ink.fill} o={on ? 0.75 : 1} /></g>;
  }))}</g>;
  return <Figure id="dimg-mosaic">
    <Canvas label="A four by four part of a sensor. Each cell sits under one filter: green on half of the cells, like the same-coloured squares of a chessboard, red on a quarter and blue on a quarter. Taken apart, the red, green and blue pictures have holes that must be filled from neighbours." height={82} max={330}>
      {E => { const k = Math.min(14, (E - 30) / 16.2), gap = (E - 16 * k) / 3;
        return <g>
          {[undefined, 0, 1, 2].map((only, i) => <g key={i}>{grid(i * (4 * k + gap), 2, k, only)}
            <T x={i * (4 * k + gap) + 2 * k} y={2 + 4 * k + 15} c={ink.muted}>{['mosaic', 'red', 'green', 'blue'][i]}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

export function ZoomFigure() {
  const w = 27, h = 15;
  return <Figure id="dimg-zoom">
    <Canvas label={`The photograph; a patch of it, rows 100 to 103 and columns 170 to 175, on the rim of the cup, enlarged so that its 24 pixels show; and the three grids of codes behind the patch, one for red, one for green, one for blue. The entry in row 100, column 174, channel 1 is ${patch[0][4][1]}.`} height={322} max={236}>
      {E => { const x = (E - 6 * w) / 2 + 20, k = 118 / 600;
        return <g>
          <Img x={0} y={0} w={118} h={118 / 1.5} {...PHOTO} />
          <R x={173 * k - 5} y={102 * k - 5} w={10} h={10} c={ink.source} sw={2} />
          <L c={ink.source} p={[[120, 38], [140, 38]]} />
          <T x={193} y={10} c={ink.text}>24 pixels</T>
          {patch.flatMap((row, r) => row.map((p, c) => <R key={`${r}:${c}`} x={148 + c * 14.4} y={16 + r * 14.4} w={14.4} h={14.4} r={0} sw={0.6} c="#0a0a0a" fill={`rgb(${p.join(',')})`} />))}
          <T x={x + 3 * w} y={96} c={ink.muted}>c = 170 … 175</T>
          {[0, 1, 2].map(ch => { const y = 104 + ch * 72;
            return <g key={ch}>
              <T x={0} y={y + 27} a="start" c={tint[ch]} b>{['red', 'green', 'blue'][ch]}</T><T x={0} y={y + 41} a="start" c={ink.muted}>{`k = ${ch}`}</T>
              <Cells x={x} y={y} w={w} h={h} c={ink.axis} sw={1} rows={patch.map(row => row.map(p => String(p[ch])))} />
              {ch === 1 && <R x={x + 4 * w} y={y} w={w} h={h} c={ink.source} sw={2.6} r={0} />}
            </g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: `I[100, 174, 1] = ${patch[0][4][1]}`, shape: 'square', hollow: true, c: ink.source }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function CurveFigure() {
  return <Figure id="dimg-curve">
    <Canvas label="Light, as a share of full light, against the stored sRGB code from 0 to 255. The curve lies far below the straight line in the middle: code 128 holds 0.216 of full light, and half of full light is reached at code 187.5." height={196} max={330}>
      {E => { const x0 = 34, x1 = E - 13, y0 = 146, y1 = 22, px = v => x0 + v / 255 * (x1 - x0), py = v => y0 - v * (y0 - y1);
        return <g>
          <T x={0} y={10} a="start" c={ink.muted}>light, share of full</T>
          {[0, 0.5, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[x0, py(v)], [x1, py(v)]]} /><T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 1)}</T></g>)}
          {[0, 64, 128, 192, 255].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), y0], [px(v), y0 + 4]]} /><T x={px(v)} y={y0 + 17} c={ink.muted}>{v}</T></g>)}
          <T x={(x0 + x1) / 2} y={y0 + 33} c={ink.muted}>stored code</T>
          <L plain c={ink.exact} sw={1.4} dash="5 4" p={[[px(0), py(0)], [px(255), py(1)]]} />
          <L plain c={ink.source} sw={2.4} p={Array.from({ length: 86 }, (_, i) => [px(3 * i), py(decode(i * 3 / 255))])} />
          <Mark x={px(128)} y={py(decode(128 / 255))} c={ink.source} size={3.6} /><Mark x={px(187.5)} y={py(0.5)} c={ink.output} size={3.6} shape="square" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'sRGB: code 128 holds 0.216', c: ink.source, shape: 'circle' }, { name: 'half of full light: code 187.5', c: ink.output, shape: 'square' }, { name: 'if codes were light', line: true, dash: '5 4', c: ink.exact }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const planes = (() => {
  const make = f => { const data = []; for (let i = 0; i < small.data.length; i += 3) { const v = f(small.data[i], small.data[i + 1], small.data[i + 2]); data.push(v, v, v); } return address({ W: 60, H: 40, data }); };
  const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
  return [['photograph', address(small)], ['luma Y′', make(luma)], ['blue part', make((r, g, b) => 128 + (b - luma(r, g, b)) / 1.772)], ['red part', make((r, g, b) => 128 + (r - luma(r, g, b)) / 1.402)]];
})();

export function PlanesFigure() {
  return <Figure id="dimg-planes">
    <Canvas label="The photograph at 60 by 40 pixels taken apart into luma and two chroma planes. Luma looks like a black and white photograph with all outlines. The blue chroma plane and the red chroma plane are smoother: in the red one the saucer and the cup's outside are light and the porcelain rim is grey." height={E => 2 * ((E - 12) / 3 + 24)} max={330}>
      {E => { const w = (E - 12) / 2, h = w / 1.5;
        return <g>{planes.map(([name, href], i) => <g key={name}><T x={(i % 2) * (w + 12) + w / 2} y={Math.floor(i / 2) * (h + 24) + 11} c={ink.text}>{name}</T>
          <Img x={(i % 2) * (w + 12)} y={Math.floor(i / 2) * (h + 24) + 17} w={w} h={h} href={href} size={[60, 40]} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

function Ruler({ E, both }) {
  const x0 = 12, k = (E - 2 * x0) / 6, y = both ? 62 : 50, px = v => x0 + v * k;
  return <g>
    <T x={0} y={10} a="start" c={ink.source}>{both ? 'edge x' : 'x, measured from the edge'}</T>
    {[0, 1, 2, 3, 4, 5, 6].map(v => <g key={v}><L plain c={ink.source} sw={1.2} p={[[px(v), y - 10], [px(v), y]]} /><T x={px(v)} y={y - 16} c={ink.source}>{v}</T></g>)}
    {[0, 1, 2, 3, 4, 5].map(c => <g key={c}><R x={px(c)} y={y} w={k} h={34} r={0} c={ink.line} fill={c >= 1 && c < 4 ? '#2c2536' : ink.fill} /><C x={px(c + 0.5)} y={y + 17} r={2.4} fill={ink.text} c={ink.text} /></g>)}
    <R x={px(1)} y={y - 1} w={3 * k} h={36} r={0} c={ink.box} sw={2.6} />
    {both ? <g>
      {[0, 1, 2, 3, 4, 5].map(c => <g key={c}><L plain c={ink.output} sw={1.2} p={[[px(c + 0.5), y + 34], [px(c + 0.5), y + 43]]} /><T x={px(c + 0.5)} y={y + 56} c={ink.output}>{c}</T></g>)}
      <T x={0} y={y + 74} a="start" c={ink.output}>index u = x − 0.5, the array column</T>
    </g> : [0, 1, 2, 3, 4, 5].map(c => <T key={c} x={px(c + 0.5)} y={y + 50} c={ink.muted}>{num(c + 0.5, 1)}</T>)}
  </g>;
}

export function RulerFigure() {
  return <Figure id="dimg-ruler">
    <Canvas label="A row of six pixels under a ruler measured from the left edge of the picture. The pixel edges are at 0, 1, 2, 3, 4, 5 and 6; the pixel centres at 0.5, 1.5, 2.5, 3.5, 4.5 and 5.5. A box from 1 to 4 covers three whole pixels, numbers 1, 2 and 3." height={106} max={330}>
      {E => <Ruler E={E} />}
    </Canvas>
    <Key items={[{ name: 'pixel centre', c: ink.text, shape: 'circle' }, { name: 'box from x\u00a0=\u00a01 to x\u00a0=\u00a04', line: true, c: ink.box }]} />
  </Figure>;
}

export function TwoRulersFigure() {
  return <Figure id="dimg-two-rulers">
    <Canvas label="The same row of six pixels with two rulers. Edge coordinate x puts whole numbers 0 to 6 on the pixel edges. Index coordinate u puts whole numbers 0 to 5 on the pixel centres, so u is x minus 0.5." height={140} max={330}>
      {E => <Ruler E={E} both />}
    </Canvas>
  </Figure>;
}

const grids = [
  { name: 'cells share their edges', at: [0, 1, 2, 3].map(i => (i + 0.5) * 2) },
  { name: 'outer centres line up', at: [0, 1, 2, 3].map(i => 0.5 + i * 7 / 3) },
  { name: 'every second pixel', at: [0, 1, 2, 3].map(i => 2 * i + 0.5) },
];

export function GridsFigure() {
  return <Figure id="dimg-grids">
    <Canvas label={`Eight input pixels shrunk to four under three rules, with the position each output pixel reads. ${grids.map(g => `${g.name}: ${g.at.map(v => num(v, 2)).join(', ')}`).join('. ')}.`} height={3 * 62} max={330}>
      {E => { const x0 = 4, k = (E - 8) / 8;
        return <g>{grids.map((g, i) => { const y = i * 62;
          return <g key={g.name}>
            <T x={x0} y={y + 11} a="start" c={ink.text}>{g.name}</T>
            {Array.from({ length: 8 }, (_, c) => <R key={c} x={x0 + c * k} y={y + 18} w={k} h={18} r={0} c={ink.source} sw={1} />)}
            {g.at.map(v => <g key={v}><Mark x={x0 + v * k} y={y + 27} c={ink.output} size={3.2} /><T x={x0 + v * k + (v === 0.5 ? 2 : 0)} y={y + 50} c={ink.output}>{num(v, 2)}</T></g>)}
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'input pixels', shape: 'square', hollow: true, c: ink.source }, { name: 'where an output pixel reads, as edge x', shape: 'circle', c: ink.output }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function BilinearFigure() {
  const a = 0.25, b = 0.4, v = [[10, 50], [30, 90]], share = [[(1 - a) * (1 - b), a * (1 - b)], [(1 - a) * b, a * b]];
  return <Figure id="dimg-bilinear">
    <Canvas label="Four pixel centres at the corners of a square, with codes 10 and 50 above, 30 and 90 below. The point to read lies a quarter of the way across and four tenths of the way down. The square is cut into four parts at the point. Each corner's weight is the area of the part opposite to it: 0.45, 0.15, 0.3 and 0.1. The mixed value is 30." height={172} max={250}>
      {E => { const w = 128, h = 120, x = (E - w) / 2, y = 26, px = x + a * w, py = y + b * h, tone = ['#5b4a23', '#3a3a3a', '#24414a', '#40364d'];
        return <g>
          <R x={px} y={py} w={x + w - px} h={y + h - py} r={0} sw={0} c="none" fill={tone[0]} /><R x={x} y={py} w={px - x} h={y + h - py} r={0} sw={0} c="none" fill={tone[1]} />
          <R x={px} y={y} w={x + w - px} h={py - y} r={0} sw={0} c="none" fill={tone[2]} /><R x={x} y={y} w={px - x} h={py - y} r={0} sw={0} c="none" fill={tone[3]} />
          <R x={x} y={y} w={w} h={h} r={0} c={ink.line} /><L plain c={ink.output} p={[[px, y], [px, y + h]]} /><L plain c={ink.output} p={[[x, py], [x + w, py]]} />
          {v.map((row, r) => row.map((value, c) => <g key={`${r}${c}`}><Mark x={x + c * w} y={y + r * h} c={ink.source} size={4} />
            <T x={x + c * w + (c ? 10 : -10)} y={y + r * h + 3.6} a={c ? 'start' : 'end'} c={ink.source} b>{value}</T>
            <T x={x + c * w + (c ? 10 : -10)} y={y + r * h + (r ? -10 : 18)} a={c ? 'start' : 'end'} c={ink.muted}>{`× ${num(share[r][c], 2)}`}</T></g>))}
          <Mark x={px} y={py} c={ink.output} size={4.4} shape="square" />
          <T x={px + 9} y={py + 16} a="start" c={ink.output} b>30</T>
          <T x={x + a * w / 2} y={y - 9} c={ink.output}>a</T><T x={x - 9} y={y + b * h / 2 + 10} a="end" c={ink.output}>b</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'pixel centres of the input', c: ink.source, shape: 'circle' }, { name: 'point to read: a\u00a0=\u00a00.25 across, b\u00a0=\u00a00.4 down', c: ink.output, shape: 'square' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

const stripe = (P, x) => 0.5 + 0.5 * Math.cos(2 * Math.PI * x / P);

export function StripesFigure() {
  return <Figure id="dimg-stripes">
    <Canvas label="Two smooth stripe patterns, each read at every fourth pixel along 40 pixels. With a period of 12 pixels the samples follow the pattern: joined, they show a period of 12. With a period of 5 pixels the samples skip whole stripes: joined, they show a slow wave with a period of 20 pixels that is not in the picture." height={2 * 88} max={340}>
      {E => { const w = E / 40;
        return <g>{[12, 5].map((P, i) => { const y0 = i * 88 + 70, y = v => y0 - 48 * v, show = P === 12 ? 12 : 20;
          return <g key={P}>
            <T x={0} y={i * 88 + 11} a="start" c={ink.text}>{`period ${P}: read as period ${show}`}</T>
            <L plain c={ink.source} sw={1.5} p={Array.from({ length: 401 }, (_, j) => [j / 10 * w, y(stripe(P, j / 10))])} />
            <L plain c={P === 12 ? ink.output : ink.bad} sw={2} dash="5 4" p={Array.from({ length: 401 }, (_, j) => [j / 10 * w, y(0.5 + 0.5 * Math.cos(2 * Math.PI * (j / 10) / show))])} />
            {Array.from({ length: 11 }, (_, j) => j * 4).map(x => <Mark key={x} x={Math.min(Math.max(x * w, 3), E - 3)} y={y(stripe(P, x))} c={ink.output} size={3} />)}
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'pattern in the picture', line: true, c: ink.source }, { name: 'the pixels that are read, 4 apart', shape: 'circle', c: ink.output }, { name: 'the wave they show: right', line: true, dash: '5 4', c: ink.output }, { name: 'the wave they show: false', line: true, dash: '5 4', c: ink.bad }]} />
  </Figure>;
}

export function WidenFigure() {
  const plain = weights(12, 4, 'linear')[1], wide = weights(12, 4, 'widened')[1];
  return <Figure id="dimg-widen">
    <Canvas label="Weights of twelve input pixels in output pixel 1 when twelve pixels shrink to four. Plain linear: the whole weight on pixel 4, the other two of its three pixels are skipped. Widened by three: one ninth, two ninths, three ninths, two ninths and one ninth on pixels 2 to 6." height={2 * 84 + 2} max={330}>
      {E => { const k = E / 12;
        return <g>{[['plain linear', plain, ['', '', '', '', '1']], ['widened 3 times', wide, ['', '', '1/9', '2/9', '3/9', '2/9', '1/9']]].map(([name, row, names], i) => { const base = i * 84 + 68;
          return <g key={name}><T x={0} y={i * 84 + 11} a="start" c={ink.text}>{name}</T>
            {row.map((v, j) => <g key={j}><R x={j * k} y={base} w={k} h={13} r={0} c={j >= 3 && j < 6 ? ink.output : ink.axis} sw={j >= 3 && j < 6 ? 2 : 1} />
              {v > 1e-6 && <R x={j * k + 2} y={base - 38 * v / (i ? 1 / 3 : 1) - 0.6} w={k - 4} h={38 * v / (i ? 1 / 3 : 1)} r={0} c={ink.source} fill="#5b4a23" sw={1} />}</g>)}
            {names.map((text, j) => text && <T key={j} x={(j + 0.5) * k} y={base - 38 * (i ? row[j] * 3 : 1) - 5} c={ink.source}>{text}</T>)}
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the three input pixels that output pixel 1 covers', shape: 'square', hollow: true, c: ink.output }, { name: 'weight', shape: 'square', c: ink.source }]} />
  </Figure>;
}

export function BrickFigure() {
  const names = ['every 8th pixel', 'OpenCV linear', 'Pillow bilinear', 'block average'];
  return <Figure id="dimg-brick">
    <Canvas label="A photograph of a brick wall, 512 by 512 pixels, and four ways of shrinking it to 64 by 64, each enlarged so that its pixels show. Reading every eighth pixel, from the middle of each block, and OpenCV's plain linear resize, give broken, wandering joints that are not in the wall. Pillow's widened bilinear filter and the block average keep the regular rows of bricks." height={E => (E - 10) * 1.0 + 42 + (E * 0.62) + 24} max={300}>
      {E => { const w = (E - 10) / 2, big = E * 0.62;
        return <g>
          <T x={E / 2} y={10} c={ink.source}>the wall, 512 × 512</T>
          <Img x={(E - big) / 2} y={16} w={big} h={big} href={`${files}brick.png`} size={[512, 512]} c={ink.source} />
          {names.map((name, i) => { const x = (i % 2) * (w + 10), y = big + 24 + Math.floor(i / 2) * (w + 20);
            return <g key={name}><T x={x + w / 2} y={y + 11} c={i < 2 ? ink.bad : ink.output}>{name}</T>
              <Img x={x} y={y + 16} w={w} h={w} href={`${files}brick-by-8.png`} size={[256, 64]} view={[64 * i, 0, 64, 64]} sharp c={i < 2 ? ink.bad : ink.output} /></g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function TurnFigure() {
  const M = chain(Shift(300, 200), Turn(30), Shift(-300, -200)), a = [300, 200];
  return <Figure id="dimg-turn">
    <Canvas label="The photograph and the same photograph turned by plus 30 degrees about its middle. On the screen it has turned clockwise: the arrow along x now points down and to the right, toward where y pointed." height={E => 2 * E * 0.682 / 1.5 + 40} max={300}>
      {E => { const w = E * 0.62 * 1.1, h = w / 1.5, x = (E - w) / 2, k = w / 600;
        const axes = (at, m) => { const [o, p, q] = place(x, at, k)(move(m, [a, [470, 200], [300, 350]])); return <g><L c="#0a0a0a" sw={4.5} head={9} p={[o, p]} /><L c="#0a0a0a" sw={4.5} head={9} p={[o, q]} /><L c={ink.source} sw={2.2} head={7} p={[o, p]} /><L c={ink.text} sw={2.2} head={7} p={[o, q]} /></g>; };
        return <g>
          <T x={E / 2} y={10} c={ink.text}>before</T><Img x={x} y={15} w={w} h={h} {...PHOTO} />{axes(15, Shift(0, 0))}
          <T x={E / 2} y={h + 32} c={ink.text}>turned by +30°, clockwise</T><Img x={x} y={h + 37} w={w} h={h} {...PHOTO} M={M} />{axes(h + 37, M)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'x direction of the photograph', line: true, c: ink.source }, { name: 'its y direction', line: true, c: ink.text }]} />
  </Figure>;
}

const HANDLE = keypoints.handle;
const stages = [
  { name: 'photo', W: 600, H: 400, M: Shift(0, 0) },
  { name: 'cropped', W: 300, H: 400, M: Shift(-150, 0) },
  { name: 'halved', W: 150, H: 200, M: chain(S(0.5, 0.5), Shift(-150, 0)) },
];

export function ChainFigure() {
  return <Figure id="dimg-chain">
    <Canvas label={`The photograph, its crop from x = 150 to 450, and the crop at half size, drawn at one scale. The bottom of the cup's handle moves from ${stages.map(s => `(${move(s.M, [HANDLE])[0].map(v => num(v, 1)).join(', ')})`).join(' to ')}.`} height={E => (E - 24) / 1050 * 400 + 48} max={400}>
      {E => { const k = (E - 24) / 1050; let x = 0;
        return <g>{stages.map((s, i) => { const at = x; x += s.W * k + 12; const [p] = move(s.M, [HANDLE]), end = i === 2;
          return <g key={s.name}>
            <T x={end ? E : at + (i ? s.W * k / 2 : 0)} y={10} a={end ? 'end' : i ? 'middle' : 'start'} c={ink.text}>{s.name}</T>
            <Img x={at} y={16} w={s.W * k} h={s.H * k} {...PHOTO} view={[0, 0, s.W, s.H]} M={s.M} c={i ? ink.output : ink.source} />
            {i === 0 && <R x={at + 150 * k} y={16} w={300 * k} h={400 * k} c={ink.output} sw={2} dash="5 3" r={0} />}
            <Spot x={at + p[0] * k} y={16 + p[1] * k} r={2.6} />
            <T x={end ? E : at + (i ? s.W * k / 2 : 0)} y={16 + 400 * k + 14 + (i === 1 ? 14 : 0)} a={end ? 'end' : i ? 'middle' : 'start'} c={ink.text}>{`(${p.map(v => num(v, 1)).join(', ')})`}</T>
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the same point of the cup', shape: 'circle', c: ink.text }, { name: 'the crop, x from 150 to 450', line: true, dash: '5 3', c: ink.output }]} />
  </Figure>;
}

export function HolesFigure() {
  const n = 8, M = chain(Shift(6, 6), S(1.15, 1.15), Turn(20), Shift(-4, -4)), inverse = invert(M), N = 12, hit = Array.from({ length: N * N }, () => 0);
  const centres = Array.from({ length: n * n }, (_, i) => [i % n + 0.5, Math.floor(i / n) + 0.5]);
  move(M, centres).forEach(([x, y]) => { const c = Math.floor(x), r = Math.floor(y); if (c >= 0 && r >= 0 && c < N && r < N) hit[r * N + c] += 1; });
  const covered = Array.from({ length: N * N }, (_, i) => { const [[x, y]] = move(inverse, [[i % N + 0.5, Math.floor(i / N) + 0.5]]); return x >= 0 && y >= 0 && x < n && y < n; });
  const holes = covered.filter((v, i) => v && !hit[i]).length;
  return <Figure id="dimg-holes">
    <Canvas label={`A small picture of 8 by 8 pixels turned by 20 degrees and enlarged 1.15 times, on an output grid of 12 by 12. Sending every source pixel forward leaves ${holes} output pixels inside the picture empty. Reading backwards gives every output pixel inside the picture a value.`} height={E => (E - 14) / 2 + 34} max={330}>
      {E => { const w = (E - 14) / 2, k = w / N;
        return <g>{['sent forward', 'read backwards'].map((name, i) => { const x = i * (w + 14);
          return <g key={name}><T x={x + w / 2} y={10} c={i ? ink.output : ink.bad}>{name}</T>
            {covered.map((inside, j) => { const on = i ? inside : hit[j] > 0, hole = !i && inside && !hit[j];
              return <R key={j} x={x + (j % N) * k} y={18 + Math.floor(j / N) * k} w={k} h={k} r={0} sw={0.8} c="#2b2824" fill={on ? '#8a6d2c' : hole ? ink.bad : ink.fill} />; })}
            <L plain close c={ink.text} sw={1.6} p={place(x, 18, k)(move(M, [[0, 0], [n, 0], [n, n], [0, n]]))} />
          </g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'output pixel with a value', shape: 'square', c: '#8a6d2c' }, { name: `hole: ${holes} of them`, shape: 'square', c: ink.bad }, { name: 'edge of the turned picture', line: true, c: ink.text }]} />
  </Figure>;
}

export function AgainFigure() {
  return <Figure id="dimg-again">
    <Canvas label="The middle of the photograph beside the same part after 36 turns of 10 degrees, each one resampled. It has come back to its starting angle, but grain, highlights and edges are blurred." height={E => (E - 10) / 2 + 20} max={400}>
      {E => { const w = (E - 10) / 2;
        return <g>{['photograph', 'turned 36 times'].map((name, i) => <g key={name}><T x={i * (w + 10) + w / 2} y={10} c={i ? ink.bad : ink.text}>{name}</T>
          <Img x={i * (w + 10)} y={16} w={w} h={w} href={`${files}turned-36-times.png`} size={[600, 300]} view={[300 * i, 0, 300, 300]} /></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function BoxTurnFigure() {
  const M = chain(Shift(300, 200), Turn(30), Shift(-300, -200)), turned = move(M, corners(BOX)), loose = around(turned), tight = around(move(M, CUP)), ratio = area(loose) / area(tight);
  return <Figure id="dimg-box-turn">
    <Canvas label={`The photograph turned by 30 degrees clockwise. The cup's box turns with it and is no longer upright. The upright box around its four turned corners has ${num(ratio, 2)} times the area of the upright box around the turned outline.`} height={E => E * (0.035 + 2 / 3) + 11} max={380}>
      {E => { const k = E / 600, at = place(0, 0, k), lift = p => p.map(([x, y]) => [x, y + 0.035 * E + 8]);
        const all = p => lift(at(p));
        return <g>
          <Img x={0} y={0.035 * E + 8} w={E} h={E / 1.5} {...PHOTO} M={M} />
          <Outline p={all(move(M, CUP))} />
          <Outline p={all(turned)} c={ink.text} sw={1.4} dash="4 3" />
          <Outline p={all(corners(loose))} c={ink.bad} /><Outline p={all(corners(tight))} c={ink.box} />
          {all(turned).map((p, i) => <Spot key={i} x={p[0]} y={p[1]} r={2.4} />)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'outline, turned', line: true, c: ink.outline }, { name: 'the old box, turned', line: true, dash: '4 3', c: ink.text }, { name: 'box around its corners', line: true, c: ink.bad }, { name: 'box around the outline', line: true, c: ink.box }]} />
  </Figure>;
}

const NAMES = ['table', 'saucer', 'cup', 'spoon'], idFill = ['#2b2824', '#5a3a2c', '#24414a', '#40364d'];

export function IdsFigure() {
  const row = [0, 0, 3, 3], W = weights(4, 8, 'linear'), mixed = W.map(w => w.reduce((s, v, i) => s + v * row[i], 0)), ids = mixed.map(v => Math.round(v)), near = weights(4, 8, 'nearest').map(w => row[w.indexOf(1)]);
  return <Figure id="dimg-ids">
    <Canvas label={`A row of four class IDs, 0, 0, 3, 3: two table pixels and two spoon pixels. Enlarged to eight with linear mixing: ${mixed.map(v => num(v, 2)).join(', ')}, stored as ${ids.join(', ')}. IDs 1 and 2 mean saucer and cup, which are not there. Nearest gives ${near.join(', ')}.`} height={208} max={330}>
      {E => { const k = E / 8, line = (y, values, w, show = String) => values.map((v, i) => { const id = Math.round(v), wrong = Number.isInteger(v) && (v === 1 || v === 2); return <g key={i}><R x={i * w} y={y} w={w} h={22} r={0} c={wrong ? ink.bad : ink.line} sw={wrong ? 2.6 : 1} fill={idFill[id]} /><T x={(i + 0.5) * w} y={y + 14.6} c={ink.text}>{show(v)}</T></g>; });
        return <g>
          <T x={0} y={11} a="start" c={ink.source}>class IDs</T>{line(17, row, 2 * k)}
          <T x={0} y={61} a="start" c={ink.bad}>mixed linearly</T>{line(67, mixed, k, v => num(v, 2))}
          <T x={0} y={109} a="start" c={ink.bad}>stored as whole IDs</T>{line(115, ids, k)}
          <T x={0} y={163} a="start" c={ink.output}>nearest</T>{line(169, near, k)}
          <T x={3.5 * k} y={151} c={ink.bad} a="end">saucer</T><T x={4.2 * k} y={151} c={ink.bad} a="start">cup</T>
        </g>; }}
    </Canvas>
    <Key items={NAMES.map((name, i) => ({ name: `${i}: ${name}`, shape: 'square', c: ['#6b655c', '#a5654b', '#4f8a9c', '#8a72ab'][i] }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

const symptoms = (() => {
  const { W, H, data } = small, get = (r, c, k) => data[(r * W + c) * 3 + k], build = (w, h, f) => { const out = []; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) for (let k = 0; k < 3; k++) out.push(f(r, c, k)); return address({ W: w, H: h, data: out }); };
  return [
    { name: 'correct', href: address(small) },
    { name: 'red ↔ blue', href: build(W, H, (r, c, k) => get(r, c, 2 - k)) },
    { name: 'reshaped', href: build(W, H, (r, c, k) => data[k * W * H + r * W + c]) },
    { name: '+90, wrapped', href: build(W, H, (r, c, k) => (Math.round(get(r, c, k)) + 90) % 256) },
    { name: 'decoded again', href: build(W, H, (r, c, k) => 255 * decode(get(r, c, k) / 255)) },
    { name: 'stored sideways', href: build(H, W, (r, c, k) => get(H - 1 - c, r, k)), side: true },
  ];
})();

export function SymptomFigure() {
  return <Figure id="dimg-symptoms">
    <Canvas label="Six versions of the photograph at 60 by 40 pixels, five of them wrong. Red and blue exchanged: the red saucer turns blue. Channels moved by reshape instead of permute: a coloured mesh and no picture. 90 added to 8-bit codes: the bright rim and coffee wrap round to dark false colours. sRGB decoded once too often: everything too dark. Stored sideways: the picture lies on its side while the cup's outline is still upright." height={E => 3 * ((E - 12) / 3 + 26)} max={330}>
      {E => { const w = (E - 12) / 2, h = w / 1.5, k = h / 600;
        return <g>{symptoms.map((s, i) => { const x = (i % 2) * (w + 12), y = Math.floor(i / 2) * (h + 26);
          return <g key={s.name}><T x={x + w / 2} y={y + 11} c={i ? ink.bad : ink.output}>{s.name}</T>
            {s.side ? <g><Img x={x + (w - h / 1.5) / 2} y={y + 18} w={h / 1.5} h={h} href={s.href} size={[40, 60]} sharp /><Outline p={place(x + (w - h / 1.5) / 2, y + 18, k)(CUP)} /></g>
              : <Img x={x} y={y + 18} w={w} h={h} href={s.href} size={[60, 40]} sharp />}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ deeper: what a network sees */

export const FEATURES = [
  ['one pixel sideways', 0.992, 0.973, true], ['OpenCV linear resize', 0.985, 0.960], ['linear light', 0.974, 0.959], ['nearest resize', 0.961, 0.898],
  ['red ↔ blue, 6 pictures', 0.939, 0.842], ['height ↔ width', 0.923, 0.760], ['no mean, deviation', 0.905, 0.833], ['reshaped', 0.605, 0.349], ['not divided by 255', 0.601, 0.330], ['different pictures', 0.543, 0.889, true],
];

export function FeatureFigure() {
  return <Figure id="dimg-features">
    <Canvas label={`Similarity between the network's numbers for a wrongly prepared picture and for the correct one, mean over the pictures and the lowest picture. ${FEATURES.map(([name, mean, low]) => `${name}: ${mean}, ${name === 'different pictures' ? 'closest pair' : 'lowest'} ${low}`).join('. ')}.`} height={FEATURES.length * 31 + 24} max={360}>
      {E => { const x0 = 6, x1 = E - 46, px = v => x0 + (v - 0.3) / 0.7 * (x1 - x0), bottom = FEATURES.length * 31 + 2;
        return <g>
          {[0.4, 0.6, 0.8, 1].map(v => <g key={v}><T x={px(v)} y={bottom + 15} c={ink.muted}>{num(v, 1)}</T></g>)}
          {FEATURES.map(([name, mean, low, base], i) => { const y = i * 31 + 24, c = base ? ink.text : ink.source;
            return <g key={name}><T x={x0} y={y - 11} a="start" c={base ? ink.text : ink.neutral}>{name}</T>
              <L plain c="#2b2824" sw={1} p={[[x0, y], [x1, y]]} />
              <L plain c={c} sw={2} p={[[px(low), y], [px(mean), y]]} /><Mark x={px(low)} y={y} c={c} size={3} hollow shape={low > mean ? 'square' : 'circle'} />
              <Mark x={px(mean)} y={y} c={c} size={3.4} /><T x={E} y={y + 3.6} a="end" c={c}>{mean.toFixed(3)}</T></g>; })}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'mean over the pictures', shape: 'circle', c: ink.source }, { name: 'lowest picture', shape: 'circle', hollow: true, c: ink.source }, { name: 'white: for comparison, no mistake', shape: 'circle', c: ink.text }, { name: 'closest pair of different pictures', shape: 'square', hollow: true, c: ink.text }]} />
  </Figure>;
}

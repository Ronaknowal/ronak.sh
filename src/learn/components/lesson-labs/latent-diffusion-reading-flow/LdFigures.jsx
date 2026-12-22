import { Canvas, Figure, L, Pixels, R, T, Waiting, ink, num, useSaved } from './LdShared.jsx';
import { multiplyAdds } from '../../../data/latent-diffusion-models.js';

/* Static drawings of the latent diffusion lesson. Colour roles: pixel space and images cyan;
 * latent numbers on a diverging scale (negative blue, positive orange) inside violet frames;
 * noise pink; prompt words and their vectors blue; attention weights amber. */

const W = 6.2;                                   // width of one label character, in units
const neg = [120, 184, 240], pos = [235, 163, 111];

/** A latent value as a colour: blue below zero, orange above, dark at zero. */
export function latentColour(v, reach) {
  const k = Math.max(-1, Math.min(1, v / reach)), [r, g, b] = k < 0 ? neg : pos, a = Math.abs(k);
  const mix = (c, base) => Math.round(base + (c - base) * a);
  return `rgb(${mix(r, 20)},${mix(g, 19)},${mix(b, 17)})`;
}

/** c maps of side x side cells, drawn in a row; values are channel-major. */
export function LatentMaps({ x, y, values, c, side, cell, reach, gap = 3, frame = ink.computed }) {
  const maps = [];
  for (let ch = 0; ch < c; ch += 1) {
    const left = x + ch * (side * cell + gap);
    for (let i = 0; i < side * side; i += 1) {
      maps.push(<R key={`${ch}:${i}`} x={left + (i % side) * cell} y={y + Math.floor(i / side) * cell} w={cell} h={cell} r={0} sw={0.6}
        c="#2b2824" fill={latentColour(values[ch * side * side + i], reach)} />);
    }
    maps.push(<R key={`f${ch}`} x={left} y={y} w={side * cell} h={side * cell} r={0} c={frame} sw={1.2} />);
  }
  return <g>{maps}</g>;
}
export const mapsWidth = (c, side, cell, gap = 3) => c * side * cell + (c - 1) * gap;

/* ------------------------------------------------------------ section 1: what one network call costs */

const grids = [
  { name: 'pixels', c: 1, side: 8, colour: ink.input },
  { name: 'f = 2', c: 2, side: 4, colour: ink.computed },
  { name: 'f = 4', c: 4, side: 2, colour: ink.computed },
  { name: 'f = 8', c: 8, side: 1, colour: ink.computed },
];

export function CostFigure() {
  const cols = E => (E >= 340 ? 4 : 2);
  const panel = 82, tall = 124;
  return <Figure id="cost">
    <Canvas label="Four grids the noise predictor can work on, drawn at the same size: the 8 by 8 pixel grid with 1 number per position, and the latent grids of the f = 2, 4 and 8 autoencoders with 4 by 4, 2 by 2 and 1 by 1 positions and 2, 4 and 8 numbers per position. Under each: its shape, its number of positions and the multiply-adds of one call of the same network: 3.58 million, 0.91 million, 0.24 million and 0.06 million."
      height={E => Math.ceil(4 / cols(E)) * tall + 4} max={360}>
      {E => { const n = cols(E), gap = (E - n * panel) / (n + 1);
        return <g>{grids.map((g, k) => {
          const left = gap + (k % n) * (panel + gap), top = 4 + Math.floor(k / n) * tall, size = 44, cell = size / g.side;
          const stack = Math.min(g.c - 1, 7), shift = 2, gx = left + (panel - size - stack * shift) / 2;
          const layers = [];
          for (let s = stack; s >= 0; s -= 1) {
            const ox = gx + s * shift, oy = top + 14 + (stack - s) * shift;
            layers.push(<g key={s}><R x={ox} y={oy} w={size} h={size} r={0} c={g.colour} fill={ink.fill} sw={1.2} />
              {s === 0 && Array.from({ length: g.side - 1 }, (_, i) => <g key={i}>
                <L plain c={ink.line} sw={0.8} p={[[ox + (i + 1) * cell, oy], [ox + (i + 1) * cell, oy + size]]} />
                <L plain c={ink.line} sw={0.8} p={[[ox, oy + (i + 1) * cell], [ox + size, oy + (i + 1) * cell]]} /></g>)}</g>);
          }
          const mid = left + panel / 2, base = top + 14 + size + stack * shift;
          return <g key={g.name}>
            <T x={mid} y={top + 8} c={g.colour} b>{g.name}</T>
            {layers}
            <T x={mid} y={base + 14} c={ink.text}>{`${g.c} × ${g.side} × ${g.side}`}</T>
            <T x={mid} y={base + 27} c={ink.neutral}>{`${g.side * g.side} position${g.side > 1 ? 's' : ''}`}</T>
            <T x={mid} y={base + 40} c={ink.param}>{`${(multiplyAdds(g.c, g.side) / 1e6).toFixed(2)} M`}</T>
          </g>;
        })}</g>; }}
    </Canvas>
    <p className="ld-caption-note">Each grid is drawn at the same size; the stacked sheets are its numbers per position (channels). The amber line is the multiply-adds of one call of the same noise predictor, in millions.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: the two stages */

function Trapezoid({ x, y, wide, narrow, tall, down = true, c = ink.computed, label }) {
  const top = down ? wide : narrow, bottom = down ? narrow : wide, mid = x;
  return <g>
    <L plain close c={c} fill={ink.fill} sw={1.4} p={[[mid - top / 2, y], [mid + top / 2, y], [mid + bottom / 2, y + tall], [mid - bottom / 2, y + tall]]} />
    <T x={mid} y={y + tall / 2 + 3.6} c={ink.text} b>{label}</T>
  </g>;
}
function Noise({ x, y, side, cell, seed = 1 }) {
  const cells = [];
  let a = seed;
  for (let i = 0; i < side * side; i += 1) {
    a = (a * 16807) % 2147483647;
    const g = Math.round(60 + (a / 2147483647) * 150);
    cells.push(<R key={i} x={x + (i % side) * cell} y={y + Math.floor(i / side) * cell} w={cell} h={cell} r={0} sw={0} c="none" fill={`rgb(${g},${Math.round(g * 0.62)},${Math.round(g * 0.72)})`} />);
  }
  return <g>{cells}<R x={x} y={y} w={side * cell} h={side * cell} r={0} c={ink.noise} sw={1.2} /></g>;
}
function NoiseMaps({ x, y, seed }) {
  return <g>{[0, 1, 2, 3].map(k => <Noise key={k} x={x + k * 17} y={y} side={2} cell={7} seed={seed * 7 + k * 131} />)}</g>;
}
function UNet({ x, y, w = 46, h = 26 }) {
  const steps = [[0, 0], [w * 0.18, h * 0.45], [w * 0.36, h], [w * 0.64, h], [w * 0.82, h * 0.45], [w, 0]];
  return <L plain c={ink.param} sw={2.2} p={steps.map(([a, b]) => [x + a, y + b])} />;
}

export function PipelineFigure() {
  const { data, error } = useSaved('autoencoders.json');
  if (!data) return <Waiting error={error} what="saved autoencoder results" />;
  const m = data.models['4'], z = m.latents[0], scale = m.scale;
  const scaled = z.map(v => v * scale);
  const stacked = E => E < 330;
  const colW = 150, rowH = 36;
  const height = E => (stacked(E) ? 2 * (8 * rowH + 18) : 8 * rowH + 18);
  return <Figure id="pipeline">
    <Canvas label={`The latent diffusion model in two paths. Training path: a test image of a ${data.labels[0]} goes through the encoder E to a latent of 4 by 2 by 2 numbers, is multiplied by the scale factor ${num(scale, 3)}, gets noise for a random step t, and the noise predictor with cross-attention to the prompt's word vectors guesses that noise; the loss compares the guess with the noise. Sampling path: pure noise of the latent's shape, the noise predictor applied over many steps, division by the scale factor, then the decoder D gives an image.`}
      height={height} max={360}>
      {E => {
        const two = !stacked(E), cx = two ? [E / 4 + 2, 3 * E / 4 - 2] : [E / 2, E / 2], oy = two ? [0, 0] : [0, 8 * rowH + 18];
        const mw = mapsWidth(4, 2, 7);
        const col = (k, children) => <g key={k}>{children(cx[k], oy[k])}</g>;
        const arrow = (x, y1, y2, c = ink.line) => <L c={c} p={[[x, y1], [x, y2]]} />;
        return <g>
          {col(0, (x, o) => <g>
            <T x={x} y={o + 10} c={ink.text} b>training path</T>
            <Pixels x={x - 24} y={o + 18} values={data.originals[0]} cell={6} c={ink.input} />
            <T x={x + 30} y={o + 45} a="start" c={ink.input}>x</T>
            {arrow(x, o + 67, o + 75)}
            <Trapezoid x={x} y={o + 76} wide={56} narrow={30} tall={20} label="E" />
            {arrow(x, o + 97, o + 106)}
            <T x={x + 20} y={o + 105} a="start" c={ink.muted}>{`× ${num(scale, 3)}`}</T>
            <LatentMaps x={x - mw / 2} y={o + 108} values={scaled} c={4} side={2} cell={7} reach={2} />
            <T x={x + mw / 2 + 5} y={o + 119} a="start" c={ink.computed}>z₀</T>
            {arrow(x, o + 126, o + 150, ink.noise)}
            <T x={x + 6} y={o + 149} a="start" c={ink.noise}>+ noise</T>
            <NoiseMaps x={x - mw / 2} y={o + 152} seed={7} />
            <T x={x + mw / 2 + 5} y={o + 163} a="start" c={ink.noise}>zₜ</T>
            {arrow(x, o + 168, o + 178)}
            <UNet x={x - 23} y={o + 180} />
            <T x={x} y={o + 197} c={ink.param}>εθ</T>
            <T x={x} y={o + 224} c={ink.text}>loss: noise vs guess</T>
            {arrow(x, o + 208, o + 214)}
            <T x={x} y={o + 250} c={ink.linear}>“the digit seven”</T>
            <T x={x} y={o + 266} c={ink.linear}>{`τ: 3 word vectors`}</T>
            <L c={ink.linear} p={[[x - 64, o + 238], [x - 64, o + 192], [x - 28, o + 192]]} />
          </g>)}
          {col(1, (x, o) => <g>
            <T x={x} y={o + 10} c={ink.text} b>sampling path</T>
            <NoiseMaps x={x - mw / 2} y={o + 20} seed={3} />
            <T x={x} y={o + 46} c={ink.noise}>pure noise</T>
            {arrow(x, o + 50, o + 56)}
            <UNet x={x - 23} y={o + 57} w={46} h={20} />
            <T x={x} y={o + 70} c={ink.param}>εθ</T>
            <T x={x + 30} y={o + 70} a="start" c={ink.muted}>× S steps</T>
            <T x={x - 70} y={o + 59} a="start" c={ink.linear}>prompt</T>
            <L c={ink.linear} p={[[x - 70, o + 66], [x - 26, o + 66]]} />
            {arrow(x, o + 80, o + 92)}
            <LatentMaps x={x - mw / 2} y={o + 94} values={scaled} c={4} side={2} cell={7} reach={2} />
            <T x={x + mw / 2 + 5} y={o + 105} a="start" c={ink.computed}>z₀</T>
            <T x={x} y={o + 122} c={ink.muted}>{`÷ ${num(scale, 3)}`}</T>
            {arrow(x, o + 126, o + 136)}
            <Trapezoid x={x} y={o + 137} wide={56} narrow={30} tall={20} down={false} label="D" />
            {arrow(x, o + 158, o + 166)}
            <Pixels x={x - 24} y={o + 168} values={m.recon[0]} cell={6} c={ink.input} />
            <T x={x + 30} y={o + 195} a="start" c={ink.input}>x̃</T>
          </g>)}
        </g>;
      }}
    </Canvas>
    <p className="ld-caption-note">The latent is drawn as four 2 × 2 maps, one per channel: blue cells are below zero, orange above. The amber U is the noise predictor; in both paths its blue input is the prompt, as word vectors. The sampling path ends with the same latent decoded, so the two images differ only by what the autoencoder loses.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: cross-attention by numbers */

export function AttentionFigure() {
  const { data, error } = useSaved('conditional.json');
  if (!data) return <Waiting error={error} what="saved attention weights" />;
  const weights = data.runs['2:7'].attention['500'][0], words = ['the', 'digit', 'seven'];
  const cw = 46, ch = 20;
  return <Figure id="attention">
    <Canvas label={`Cross-attention weights of the first block at step 500 for the prompt "the digit seven", averaged over 40 samples. Rows are the 4 latent positions, columns the 3 words; each row sums to 1. ${weights.map((r, p) => `Position ${p + 1}: ${r.map((v, j) => `${words[j]} ${num(v, 2)}`).join(', ')}`).join('. ')}.`}
      height={58 + 4 * ch + 40} max={300}>
      {E => { const left = Math.max(70, (E - 3 * cw - 70) / 2 + 70), top = 40;
        return <g>
          {words.map((w, j) => <g key={w}>
            <R x={left + j * cw + 4} y={6} w={cw - 8} h={16} c={ink.linear} fill={ink.fill} />
            <T x={left + (j + 0.5) * cw} y={17.6} c={ink.linear}>{w}</T>
            <L c={ink.linear} sw={1} p={[[left + (j + 0.5) * cw, 23], [left + (j + 0.5) * cw, top - 2]]} />
          </g>)}
          <T x={left - 8} y={top - 6} a="end" c={ink.muted}>position</T>
          {weights.map((row, p) => <g key={p}>
            <R x={left - 34} y={top + p * ch + 3} w={14} h={14} r={0} c={ink.computed} fill={ink.fill} />
            <T x={left - 27} y={top + p * ch + 13.6} c={ink.computed}>{String(p + 1)}</T>
            <L c={ink.computed} sw={1} p={[[left - 19, top + (p + 0.5) * ch], [left - 2, top + (p + 0.5) * ch]]} />
            {row.map((v, j) => <g key={j}>
              <R x={left + j * cw} y={top + p * ch} w={cw} h={ch} r={0} c="#2b2824" sw={0.8} fill={ink.param} o={0.12 + 0.75 * v} />
              <T x={left + (j + 0.5) * cw} y={top + p * ch + 13.6} c={ink.text}>{v.toFixed(2)}</T>
            </g>)}
          </g>)}
          <T x={left + 1.5 * cw} y={top + 4 * ch + 16} c={ink.muted}>each row sums to 1</T>
        </g>; }}
    </Canvas>
    <p className="ld-caption-note">Rows are the queries, one per latent position (blue-violet squares); columns are the words, which give the keys and values. The amber shade and the printed number are the weight softmax(q·k/√d) that a position gives a word.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: Stable Diffusion's sizes */

export function SdFigure() {
  return <Figure id="sd">
    <Canvas label="Stable Diffusion version 1 drawn to scale: a 512 by 512 image with 3 colour channels, 786,432 numbers, and its latent of 64 by 64 positions with 4 channels, 16,384 numbers, one eighth of the side. Below: the prompt as 77 token vectors of 768 numbers from a frozen CLIP ViT-L/14 text encoder with 123 million parameters, feeding the 860 million parameter U-Net by cross-attention."
      height={250} max={320}>
      {E => { const x0 = 14, big = Math.min(120, E - 136), small = big / 8, top = 20 + (120 - big);
        const layer = (x, y, s, n, c, d) => Array.from({ length: n }, (_, i) => n - 1 - i).map(i => <R key={i} x={x + i * d} y={y - i * d} w={s} h={s} r={0} c={c} fill={ink.fill} sw={1.2} />);
        const lx = x0 + big + 36, uX = E - 52;
        const chips = Math.max(3, Math.min(11, Math.floor((uX - 2 - 34 - x0) / 13)));
        return <g>
          <T x={x0} y={top - 6} a="start" c={ink.input} b>image</T>
          {layer(x0, top + 6, big, 3, ink.input, 3)}
          <T x={x0 + big / 2} y={top + big + 22} c={ink.input}>512 × 512 × 3</T>
          <L c={ink.line} p={[[x0 + big + 10, top + 60], [lx - 6, top + 60]]} />
          <T x={(x0 + big + lx) / 2 + 2} y={top + 54} c={ink.neutral}>E</T>
          {layer(lx, top + 60, small, 4, ink.computed, 1.5)}
          <T x={lx} y={top + 92} a="start" c={ink.computed}>64 × 64 × 4</T>
          <T x={lx} y={top + 106} a="start" c={ink.muted}>side ÷ 8</T>
          {Array.from({ length: chips }, (_, i) => <R key={i} x={x0 + i * 13} y={top + 160} w={10} h={18} r={1} c={ink.linear} fill={ink.fill} sw={1} />)}
          <T x={x0 + chips * 13} y={top + 173} a="start" c={ink.linear}>…</T>
          <T x={x0} y={top + 194} a="start" c={ink.linear}>77 tokens × 768</T>
          <T x={x0} y={top + 208} a="start" c={ink.muted}>CLIP text encoder</T>
          <UNet x={uX} y={top + 160} w={44} h={24} />
          <T x={uX + 22} y={top + 200} c={ink.param}>U-Net</T>
          <L c={ink.linear} p={[[x0 + chips * 13 + 12, top + 169], [uX - 2, top + 169]]} />
        </g>; }}
    </Canvas>
    <p className="ld-caption-note">The two squares are drawn to scale: the latent’s side is one eighth of the image’s, so it has 64 times fewer positions, and with 4 channels instead of 3, 48 times fewer numbers. The blue chips stand for the 77 token vectors that every cross-attention layer of the U-Net reads.</p>
  </Figure>;
}

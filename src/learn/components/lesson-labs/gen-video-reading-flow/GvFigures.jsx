import { Canvas, Figure, Key, L, Pixels, R, T, Waiting, ink, num, useSaved } from './GvShared.jsx';
import { frames } from '../../../data/gen-video-models.js';

/* Static drawings of the video generation lesson. Colour roles are declared in GvShared.jsx. */

/** Frames of a clip in a row, frame 1 first. */
export function Strip({ x, y, clip, cell, gap = 2, c = ink.input }) {
  const size = 12 * cell;
  return <g>{clip.map((v, f) => <Pixels key={f} x={x + f * (size + gap)} y={y} values={v} cell={cell} c={c} />)}</g>;
}

/* ------------------------------------------------------------ the opening: a clip and three failures */

const damaged = [
  ['real clips', 'a real clip'],
  ['frozen on frame 1', 'frozen'],
  ['frames in random order', 'frames in random order'],
  ['a new drawing in every frame', 'a new drawing in every frame'],
];
export function ClipFigure() {
  const { data, error } = useSaved('clip-metrics.json');
  if (!data) return <Waiting error={error} what="example clips" />;
  return <Figure id="clips">
    <Canvas label="Four strips of eight frames. In a real clip a handwritten digit slides by one pixel per frame. Frozen: frame 1 repeated eight times. Random order: the real frames, shuffled. A new drawing: the digit moves correctly, but every frame shows another person's version of it." height={E => 4 * (8 * Math.min(2.75, (E - 24.8) / 96) + 20)} max={330}>
      {E => { const gap = 2.4, cell = (E - 8 - 7 * gap) / 96, tall = 8 * Math.min(cell, 2.75);
        const step = tall + 20;
        return <g>{damaged.map(([key, name], i) => <g key={key}>
          <T x={4} y={i * step + 11} a="start" c={i ? ink.neutral : ink.input}>{name}</T>
          <Strip x={4} y={i * step + 15} clip={frames(data.shown[key])} cell={Math.min(cell, 2.75)} gap={gap} c={i ? ink.line : ink.input} />
        </g>)}</g>; }}
    </Canvas>
    <p className="gv-caption-note">Eight frames of 8 × 12 pixels each, frame 1 at the start of the row.</p>
  </Figure>;
}

/* ------------------------------------------------------------ the path of a clip through the model */

function Slabs({ x, y, n, w, h, dx = 3, dy = 2.4, c, first }) {
  return <g>{Array.from({ length: n }, (_, i) => n - 1 - i).map(i => <R key={i} x={x + i * dx} y={y - i * dy} w={w} h={h} r={0} c={i === 0 && first ? first : c} fill={ink.fill} sw={1.2} />)}</g>;
}
export function PipelineFigure() {
  return <Figure id="pipeline">
    <Canvas label="A video model from top to bottom. A clip of 81 frames of 480 by 832 pixels with 3 colours goes through the encoder of a causal autoencoder and becomes 21 latent frames of 60 by 104 positions with 16 channels. Cut into 2 by 2 patches, that is a list of 32,760 tokens. Transformer blocks revise the list, told the noise level and the prompt. The tokens are put back as a latent of the same shape, and the decoder turns it into 81 frames." height={376} max={320}>
      {E => { const m = E / 2 - 52, tx = m + 50;
        const down = (a, b) => <L p={[[m, a], [m, b]]} />;
        const words = (y, rows, c) => rows.map((row, i) => <T key={row} x={tx} y={y + i * 13} a="start" c={c}>{row}</T>);
        const box = (y, name, c) => <g><R x={m - 38} y={y} w={76} h={18} r={3} c={c} fill={ink.fill} /><T x={m} y={y + 12.6} c={ink.text}>{name}</T></g>;
        return <g>
          <Slabs x={m - 38} y={30} n={9} w={52} h={30} c={ink.input} first={ink.text} />
          {words(30, ['81 frames', '480 × 832 × 3'], ink.input)}
          {down(64, 74)}{box(76, 'encoder', ink.param)}{down(94, 105)}
          <Slabs x={m - 26} y={118} n={5} w={34} h={20} c={ink.computed} first={ink.text} />
          {words(121, ['21 latent frames', '60 × 104 × 16'], ink.computed)}
          {down(141, 152)}
          <g>{Array.from({ length: 13 }, (_, i) => <R key={i} x={m - 39 + i * 6} y={155} w={4.4} h={24} r={0.5} c={ink.computed} fill={ink.fill} sw={1.1} />)}</g>
          {words(164, ['32,760 tokens', '(21 × 30 × 52)'], ink.computed)}
          {down(182, 192)}
          {[2, 1, 0].map(i => <R key={i} x={m - 38 + i * 3} y={194 + (2 - i) * 3} w={76} h={30} r={3} c={ink.param} fill={ink.fill} />)}
          <T x={m} y={211} c={ink.text}>transformer</T><T x={m} y={224} c={ink.neutral}>blocks</T>
          {['noise level t', 'and prompt'].map((row, i) => <T key={row} x={tx + 18} y={211 + i * 13} a="start" c={ink.linear}>{row}</T>)}
          <L c={ink.linear} p={[[tx + 14, 214], [m + 47, 214]]} />
          {down(232, 243)}
          <Slabs x={m - 26} y={256} n={5} w={34} h={20} c={ink.computed} first={ink.text} />
          {words(259, ['clean latent,', 'after many calls'], ink.computed)}
          {down(278, 288)}{box(290, 'decoder', ink.param)}{down(308, 318)}
          <Slabs x={m - 38} y={343} n={9} w={52} h={28} c={ink.input} first={ink.text} />
          {words(345, ['81 frames', '480 × 832 × 3'], ink.input)}
        </g>; }}
    </Canvas>
    <p className="gv-caption-note">Slabs are frames, and the front one is frame 1. The drawing shows fewer slabs and tokens than there are; the printed numbers are exact for this clip size with Wan 2.1’s factors.</p>
  </Figure>;
}

/* ------------------------------------------------------------ an image model grows a time block */

export function InflateFigure() {
  return <Figure id="inflate">
    <Canvas label="One step of an inflated model. The tokens of all frames first pass through a block of the image model, which treats every frame by itself. Then a new branch leaves the line: attention along time, multiplied by a gate alpha that starts at 0, and added back to the line. At the start the sum equals what the image model would give." height={206} max={320}>
      {E => { const x = Math.max(60, E / 2 - 62), bx = x + 112;
        return <g>
          <T x={x} y={12} c={ink.computed}>tokens of all frames</T>
          <L p={[[x, 16], [x, 30]]} />
          <R x={x - 48} y={32} w={96} h={32} r={3} c={ink.param} fill={ink.fill} />
          <T x={x} y={45} c={ink.text}>image block</T><T x={x} y={58} c={ink.neutral}>frame by frame</T>
          <L p={[[x, 64], [x, 159]]} />
          <L p={[[x, 78], [bx, 78], [bx, 90]]} c={ink.backward} />
          <R x={bx - 48} y={92} w={96} h={32} r={3} c={ink.backward} fill={ink.fill} />
          <T x={bx} y={105} c={ink.text}>attention</T><T x={bx} y={118} c={ink.neutral}>along time</T>
          <L p={[[bx, 124], [bx, 134]]} c={ink.backward} />
          <R x={bx - 48} y={136} w={96} h={18} r={3} c={ink.linear} fill={ink.fill} /><T x={bx} y={148.6} c={ink.text}>× gate α = 0</T>
          <L p={[[bx, 154], [bx, 167], [x + 8, 167]]} c={ink.backward} />
          <R x={x - 7} y={160} w={14} h={14} r={7} c={ink.text} fill={ink.fill} />
          <L plain c={ink.text} p={[[x - 4, 167], [x + 4, 167]]} /><L plain c={ink.text} p={[[x, 163], [x, 171]]} />
          <L p={[[x, 174], [x, 188]]} />
          <T x={x} y={201} c={ink.computed}>unchanged at first</T>
        </g>; }}
    </Canvas>
    <p className="gv-caption-note">Amber: weights taken from the image model. Orange: the added branch.</p>
  </Figure>;
}

/* ------------------------------------------------------------ image-to-video: what the network is handed */

export function ConditionFigure() {
  const rows = [['noisy latent, 16 channels', ink.noise, () => 'noise'], ['picture, then empty frames, encoded', ink.input, k => (k ? 'empty' : 'picture')], ['mask: 1 = keep', ink.linear, k => (k ? '0' : '1')]];
  return <Figure id="condition">
    <Canvas label="The three inputs of an image-to-video transformer, drawn for five latent frames. Row 1: the noisy latent, noise in all five frames. Row 2: an encoded clip that holds the picture in frame 1 and empty frames after it. Row 3: a mask with 1 in frame 1 and 0 in the others. At every position the three rows are stacked as channels." height={146} max={330}>
      {E => { const first = 52, w = Math.min(44, (E - 8 - first - 12) / 4 - 0), x = k => 4 + (k ? first + 3 + (k - 1) * (w + 3) : 0);
        return <g>{rows.map(([name, c, value], r) => <g key={name}>
          <T x={4} y={r * 49 + 11} a="start" c={c}>{name}</T>
          {[0, 1, 2, 3, 4].map(k => <g key={k}><R x={x(k)} y={r * 49 + 17} w={k ? w : first} h={24} r={0} c={c} fill={ink.fill} dash={r === 1 && k ? '3 3' : undefined} />
            <T x={x(k) + (k ? w : first) / 2} y={r * 49 + 32.6} c={ink.text}>{value(k)}</T></g>)}
        </g>)}</g>; }}
    </Canvas>
    <p className="gv-caption-note">One column per latent frame, frame 1 first. The transformer’s first linear map reads the three rows of a column together.</p>
  </Figure>;
}

/* ------------------------------------------------------------ three ways to give frames their noise */

const patterns = [
  ['one level for the clip', [0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35]],
  ['clean past, one level after it', [1, 1, 1, 1, 0.35, 0.35, 0.35, 0.35]],
  ['a level for every frame', [0.7, 0.2, 0.9, 0.4, 0.05, 0.6, 0.3, 0.8]],
];
const gauss = (() => { // fixed stream of normal numbers, so the drawing never changes
  let a = 7; const u = () => { a = (a * 1664525 + 1013904223) % 4294967296; return (a + 0.5) / 4294967296; };
  return Array.from({ length: 8 * 96 }, () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()));
})();
export function LevelsFigure() {
  const { data, error } = useSaved('clip-metrics.json');
  if (!data) return <Waiting error={error} what="example clip" />;
  const clip = frames(data.shown['real clips']);
  const noisy = (v, f, t) => v.map((g, i) => Math.max(0, Math.min(1, ((1 - t) * gauss[f * 96 + i] + t * (2 * g - 1) + 1) / 2)));
  return <Figure id="levels">
    <Canvas label={`Three training inputs made from the same clip. ${patterns.map(([name, t]) => `${name}: t is ${t.join(', ')}`).join('. ')}. t = 1 is a clean frame and t = 0 pure noise.`} height={152} max={330}>
      {E => { const gap = 2.4, cell = Math.min(2.75, (E - 8 - 7 * gap) / 96), size = 12 * cell, tall = 8 * cell;
        return <g>{patterns.map(([name, levels], r) => <g key={name}>
          <T x={4} y={r * 51 + 11} a="start">{name}</T>
          {levels.map((t, f) => <g key={f}>
            <Pixels x={4 + f * (size + gap)} y={r * 51 + 15} values={noisy(clip[f], f, t)} cell={cell} c={t === 1 ? ink.input : ink.noise} />
            <T x={4 + f * (size + gap) + size / 2} y={r * 51 + 15 + tall + 10} c={t === 1 ? ink.input : ink.noise}>{String(t).replace('0.', '.')}</T>
          </g>)}
        </g>)}</g>; }}
    </Canvas>
    <p className="gv-caption-note">The number under a frame is its t: 1 is clean, 0 would be pure noise.</p>
  </Figure>;
}

export { Key, num };

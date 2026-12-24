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

/* ------------------------------------------------------------ a space-time patch becomes a token */

export function PatchFigure() {
  return <Figure id="patch">
    <Canvas label="Three latent frames of 4 by 6 positions, side by side. Heavy lines cut every frame into 2 rows and 3 columns of patches, each 2 by 2 positions in one frame. Below them is the list of 18 tokens, six for each frame. The patch in frame 2, row 2, column 2 is filled, and an arrow leads to its token, number 11 in the list." height={E => { const c = Math.min(14, (E - 42) / 18); return 4 * c + 98; }} max={320}>
      {E => { const c = Math.min(14, (E - 42) / 18), w = 6 * c, gap = 10, x0 = (E - 3 * w - 2 * gap - 14) / 2 + 14, y0 = 28, low = y0 + 4 * c, list = low + 26;
        const at = f => x0 + f * (w + gap);
        return <g>
          {[0, 1, 2].map(f => <g key={f}>
            <T x={at(f) + w / 2} y={11} c={ink.computed}>{`frame ${f + 1}`}</T>
            {[0, 1, 2].map(q => <T key={q} x={at(f) + (2 * q + 1) * c} y={24} c={ink.muted}>{String(q + 1)}</T>)}
            {f === 1 && <R x={at(1) + 2 * c} y={y0 + 2 * c} w={2 * c} h={2 * c} r={0} sw={0} c="none" fill={ink.computed} />}
            {Array.from({ length: 24 }, (_, i) => <R key={i} x={at(f) + (i % 6) * c} y={y0 + Math.floor(i / 6) * c} w={c} h={c} r={0} sw={0.8} c="#6e675c" />)}
            {Array.from({ length: 6 }, (_, i) => <R key={i} x={at(f) + (i % 3) * 2 * c} y={y0 + Math.floor(i / 3) * 2 * c} w={2 * c} h={2 * c} r={0} sw={1.7} c={ink.computed} />)}
            {Array.from({ length: 6 }, (_, i) => <R key={i} x={at(f) + i * c + 0.8} y={list} w={c - 1.6} h={24} r={0.5} sw={1.1} c={ink.computed} fill={f === 1 && i === 4 ? ink.computed : ink.fill} />)}
          </g>)}
          {[0, 1].map(r => <T key={r} x={x0 - 5} y={y0 + (2 * r + 1) * c + 3.6} a="end" c={ink.muted}>{String(r + 1)}</T>)}
          <R x={at(1) + 2 * c} y={y0 + 2 * c} w={2 * c} h={2 * c} r={0} sw={3} c={ink.probe} />
          <R x={at(1) + 4 * c + 0.8} y={list} w={c - 1.6} h={24} r={0.5} sw={2.4} c={ink.probe} />
          <L c={ink.probe} p={[[at(1) + 3 * c, low + 2], [at(1) + 4.5 * c, list - 2]]} />
          <T x={at(1) + w / 2} y={list + 39} c={ink.text}>frame 2, row 2, column 2</T>
        </g>; }}
    </Canvas>
    <p className="gv-caption-note">A small latent, for the picture only: three frames of 4 × 6 positions. Thin lines separate positions, heavy lines separate patches. The grey numbers count rows and columns of patches. In the list, the patches of frame 1 come first, row by row, then those of frame 2, then those of frame 3.</p>
  </Figure>;
}

/* ------------------------------------------------------------ comparing two places in two frames */

export function DetourFigure() {
  const c = 15, w = 4 * c;
  const grid = (x, y) => Array.from({ length: 16 }, (_, i) => <R key={i} x={x + (i % 4) * c} y={y + Math.floor(i / 4) * c} w={c} h={c} r={0} sw={0.9} c="#6e675c" />);
  const cell = (x, y, col, name, colour) => <g><R x={x + col * c} y={y + 2 * c} w={c} h={c} r={0} sw={2.2} c={colour} fill={ink.fill} /><T x={x + (col + 0.5) * c} y={y + 2.5 * c + 3.6} c={colour} b>{name}</T></g>;
  return <Figure id="detour">
    <Canvas label="Two frames of 4 by 4 tokens, drawn twice. The head is at A in frame 1, row 3, column 1, and at B in frame 2, row 3, column 3. Taking turns: in block 1 the token W, at frame 1, row 3, column 3, reads A. In block 2, B reads W, which is at the same place in the other frame. Full attention: B reads A directly in block 1." height={214} max={300}>
      {E => { const gap = 44, xa = (E - 2 * w - gap - 48) / 2 + 48, xb = xa + w + gap;
        const panel = (y, name) => <g><T x={xa} y={y} a="start" c={ink.text}>{name}</T>{[xa, xb].map(x => <g key={x}>{grid(x, y + 20)}</g>)}
          <T x={xa + w / 2} y={y + 15} c={ink.input}>frame 1</T><T x={xb + w / 2} y={y + 15} c={ink.input}>frame 2</T></g>;
        const under = (y, from, colour, name) => <g><L c={colour} p={[[from, y + 20 + 3 * c + 2], [from, y + 20 + 4 * c + 6], [xb + 2.5 * c, y + 20 + 4 * c + 6], [xb + 2.5 * c, y + 20 + 3 * c + 2]]} />
          <T x={xa + w + gap / 2} y={y + 20 + 4 * c - 1} c={colour}>{name}</T></g>;
        return <g>
          {panel(11, 'taking turns')}
          {cell(xa, 31, 0, 'A', ink.input)}{cell(xa, 31, 2, 'W', ink.computed)}{cell(xb, 31, 2, 'B', ink.input)}
          <L c={ink.param} p={[[xa + c + 1, 31 + 2.5 * c], [xa + 2 * c - 1, 31 + 2.5 * c]]} head={5} />
          <T x={xa - 5} y={31 + 2.5 * c + 3.6} a="end" c={ink.param}>block 1</T>
          {under(11, xa + 2.5 * c, ink.backward, 'block 2')}
          {panel(119, 'full attention')}
          {cell(xa, 139, 0, 'A', ink.input)}{cell(xb, 139, 2, 'B', ink.input)}
          {under(119, xa + 0.5 * c, ink.param, 'block 1')}
        </g>; }}
    </Canvas>
    <p className="gv-caption-note">A and B are the head in the two frames. Arrows show where information goes: whoever stands at the tip reads from the start.</p>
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

/* ------------------------------------------------------------ sound and picture on one time axis */

export function SoundFigure() {
  return <Figure id="sound">
    <Canvas label="The first second of a clip at 24 frames per second, on one time axis. Above, the video tokens: four latent frames. The first covers one frame, each of the others eight frames, a third of a second. Each has 384 tokens. Below, the sound tokens: one for every twenty-fifth of a second. The third latent frame and the sound tokens of the same time are outlined. An arrow leads down, the sound reads the picture, and one leads up, the picture reads the sound." height={184} max={330}>
      {E => { const x0 = 8, u = (E - 24) / 25, px = s => x0 + s * 24 * u, top = 20, high = 40, low = 104, small = 22, a = px(9 / 24), b = px(17 / 24);
        return <g>
          <T x={x0} y={12} a="start" c={ink.computed}>video: 384 tokens per latent frame</T>
          {[0, 1, 2, 3].map(k => { const from = k ? 1 + 8 * (k - 1) : 0, to = k ? from + 8 : 1, l = px(from / 24), width = px(to / 24) - l;
            return <g key={k}><R x={l} y={top} w={width - (k < 3 ? 1.2 : 0)} h={high} r={0} c={ink.computed} fill={ink.computed} o={k === 2 ? 0.45 : 0.14} sw={k === 2 ? 2.4 : 1.2} />
              {k > 0 && <T x={l + width / 2} y={top + high / 2 + 3.6} c={ink.text}>{`latent ${k + 1}`}</T>}</g>; })}
          {Array.from({ length: 26 }, (_, i) => { const l = px(i / 25), on = i / 25 >= 9 / 24 - 0.02 && (i + 1) / 25 <= 17 / 24 + 0.02;
            return <R key={i} x={l} y={low} w={px((i + 1) / 25) - l - 1.4} h={small} r={0} c={ink.backward} fill={ink.backward} o={on ? 0.55 : 0.1} sw={on ? 1.8 : 1} />; })}
          <L c={ink.computed} p={[[a + (b - a) * 0.3, top + high + 4], [a + (b - a) * 0.3, low - 4]]} />
          <L c={ink.backward} p={[[a + (b - a) * 0.7, low - 4], [a + (b - a) * 0.7, top + high + 4]]} />
          <T x={a + (b - a) * 0.3 - 5} y={78} a="end" c={ink.computed}>sound reads</T><T x={a + (b - a) * 0.3 - 5} y={91} a="end" c={ink.computed}>picture</T>
          <T x={a + (b - a) * 0.7 + 5} y={78} a="start" c={ink.backward}>picture</T><T x={a + (b - a) * 0.7 + 5} y={91} a="start" c={ink.backward}>reads sound</T>
          <T x={x0} y={140} a="start" c={ink.backward}>sound: 25 tokens per second</T>
          <L plain c={ink.axis} sw={1} p={[[px(0), 152], [px(25 / 24), 152]]} />
          {[0, 0.5, 1].map(s => <g key={s}><L plain c={ink.axis} sw={1} p={[[px(s), 149], [px(s), 155]]} /><T x={px(s)} y={167} a={s ? 'middle' : 'start'} c={ink.muted}>{s === 1 ? '1 s' : String(s)}</T></g>)}
          <T x={px(0.5)} y={180} c={ink.muted}>time in the clip</T>
        </g>; }}
    </Canvas>
    <p className="gv-caption-note">Token counts for LTX-2’s factors, with a clip of 512 × 768 pixels at 24 frames per second. The narrow first block is latent frame 1, which holds a single frame. The arrows show where information goes; they are drawn at one time, but every token may read the whole other stream.</p>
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

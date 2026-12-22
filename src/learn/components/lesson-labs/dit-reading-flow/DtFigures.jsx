import { Canvas, Figure, L, Pixels, R, T, Waiting, ink, num, useSaved } from './DtShared.jsx';
import { cosine, positionCodes } from '../../../data/dit-models.js';

/* Static drawings of the DiT lesson. Colour roles are declared in DtShared.jsx. */

const neg = [120, 184, 240], pos = [235, 163, 111];
/** A signed value as a colour: blue below zero, orange above, dark at zero. */
export function valueColour(v, reach) {
  const k = Math.max(-1, Math.min(1, v / reach)), [r, g, b] = k < 0 ? neg : pos, a = Math.abs(k);
  const mix = (c, base) => Math.round(base + (c - base) * a);
  return `rgb(${mix(r, 20)},${mix(g, 19)},${mix(b, 17)})`;
}
/** Grey level of a value in [-1, 1], cut off outside, for noisy grids drawn as images. */
export const asGrey = v => Math.max(0, Math.min(1, (v + 1) / 2));

/** A square grid of signed values, drawn whole or as separated patches of side p. */
export function ValueGrid({ x, y, values, cell, reach = 2.5, p = 0, gap = 0, c = ink.noise, traced = -1 }) {
  const n = Math.round(Math.sqrt(values.length)), g = p ? n / p : 1, size = p || n;
  const at = v => v * cell + (p ? Math.floor(v / p) * gap : 0);
  return <g>
    {values.map((v, i) => <R key={i} x={x + at(i % n)} y={y + at(Math.floor(i / n))} w={cell} h={cell} r={0} sw={0} c="none" fill={valueColour(v, reach)} />)}
    {Array.from({ length: g * g }, (_, k) => <R key={`p${k}`} x={x + (k % g) * (size * cell + gap)} y={y + Math.floor(k / g) * (size * cell + gap)}
      w={size * cell} h={size * cell} r={0} c={k === traced ? ink.probe : c} sw={k === traced ? 2.4 : 1} />)}
  </g>;
}

/* ------------------------------------------------------------ the opening: the whole network */

export function PipelineFigure() {
  const { data, error } = useSaved('dit-vs-conv.json');
  if (!data) return <Waiting error={error} what="saved example" />;
  const { noisy, predicted, step, label } = data.example;
  return <Figure id="pipeline">
    <Canvas label={`A diffusion transformer from top to bottom, with the lesson's trained network. A noisy 8 by 8 digit, a ${label} at step ${step}, is cut into 16 patches of 2 by 2. Each patch becomes one token, a row of 64 numbers, and a position code is added. Four transformer blocks revise the 16 tokens; the step t and the class y enter every block. A last linear map turns each token back into 2 by 2 numbers, and the 16 patches are put back in place to give the predicted noise.`}
      height={404} max={330}>
      {E => { const m = E / 2 - 14, cell = 6, tw = 104, tx = m - tw / 2, ax = m;
        const down = (y1, y2) => <L c={ink.line} p={[[ax, y1], [ax, y2]]} />;
        return <g>
          <T x={m} y={10} c={ink.input}>{`noisy digit, step ${step}`}</T>
          <Pixels x={m - 24} y={16} values={noisy.map(asGrey)} cell={cell} c={ink.input} />
          {down(66, 78)}
          <T x={m + 8} y={76} a="start" c={ink.muted}>patchify</T>
          <g>{Array.from({ length: 16 }, (_, k) => { const idx = [0, 1, 8, 9].map(o => (Math.floor(k / 4) * 16) + (k % 4) * 2 + o);
            return <Pixels key={k} x={m - 30 + (k % 4) * 16} y={82 + Math.floor(k / 4) * 16} values={idx.map(i => asGrey(noisy[i]))} cell={cell} c={ink.input} />; })}</g>
          <T x={m + 40} y={112} a="start" c={ink.input}>16 patches</T>
          <T x={m + 40} y={125} a="start" c={ink.input}>of 4 numbers</T>
          {down(146, 160)}
          <T x={m + 8} y={157} a="start" c={ink.param}>linear + position</T>
          <g>{Array.from({ length: 16 }, (_, k) => <R key={k} x={tx + k * 6.5} y={164} w={5} h={30} r={0.5} c={ink.computed} fill={ink.fill} sw={1.1} />)}</g>
          <T x={m} y={206} c={ink.computed}>16 tokens of width 64</T>
          {down(210, 219)}
          {[2, 1, 0].map(i => <R key={i} x={tx + i * 3} y={221 + (2 - i) * 3} w={tw} h={34} r={3} c={ink.param} fill={ink.fill} sw={1.4} />)}
          <T x={m} y={239} c={ink.text} b>DiT block</T>
          <T x={m} y={251} c={ink.neutral}>attention, MLP</T>
          <T x={tx + tw + 12} y={229} a="start" c={ink.neutral}>× 4</T>
          <T x={tx + tw + 40} y={247.6} a="start" c={ink.linear}>t, y</T>
          <L c={ink.linear} p={[[tx + tw + 36, 244], [tx + tw + 3, 244]]} />
          {down(263, 274)}
          <T x={m + 8} y={273} a="start" c={ink.param}>norm, linear</T>
          <ValueGrid x={m - 30} y={280} values={predicted} cell={cell} p={2} gap={4} c={ink.noise} />
          <T x={m + 40} y={310} a="start" c={ink.noise}>16 patches</T>
          <T x={m + 40} y={323} a="start" c={ink.noise}>of 4 numbers</T>
          <L c={ink.line} p={[[m - 36, 312], [m - 48, 312], [m - 48, 378], [m - 28, 378]]} />
          <T x={m + 34} y={374} a="start" c={ink.muted}>unpatchify</T>
          <ValueGrid x={m - 24} y={354} values={predicted} cell={cell} c={ink.noise} />
          <T x={m + 34} y={388} a="start" c={ink.noise}>noise guess</T>
        </g>; }}
    </Canvas>
    <p className="dt-caption-note">Grey levels are the noisy image’s values. In the two pink grids, orange is positive predicted noise and blue is negative. The guess is the output of the lesson’s trained network for exactly this input.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: position codes */

export function PositionFigure() {
  const codes = positionCodes(4, 64), from = 5, sims = codes.map(c => cosine(codes[from], c));
  const lo = Math.min(...sims);
  return <Figure id="position">
    <Canvas label={`Cosine similarity between the position code of patch 6, in row 2 and column 2 of the 4 by 4 grid of patches, and the code of every patch: ${sims.map((s, k) => `patch ${k + 1} ${num(s, 2)}`).join(', ')}. Codes of nearby patches are more alike.`}
      height={150} max={300}>
      {E => { const cw = 38, ch = 28, x0 = E / 2 - 2 * cw + 22, y0 = 20;
        return <g>
          {[1, 2, 3, 4].map(k => <g key={k}><T x={x0 + (k - 0.5) * cw} y={14} c={ink.muted}>{String(k)}</T><T x={x0 - 8} y={y0 + (k - 0.5) * ch + 3.6} a="end" c={ink.muted}>{String(k)}</T></g>)}
          <T x={x0 - 24} y={14} a="end" c={ink.muted}>column</T>
          <T x={x0 - 24} y={y0 + 0.5 * ch + 3.6} a="end" c={ink.muted}>row</T>
          {sims.map((s, k) => <g key={k}>
            <R x={x0 + (k % 4) * cw} y={y0 + Math.floor(k / 4) * ch} w={cw} h={ch} r={0} c="#2b2824" sw={0.8} fill={ink.computed} o={0.08 + 0.6 * (s - lo) / (1 - lo)} />
            <T x={x0 + (k % 4 + 0.5) * cw} y={y0 + (Math.floor(k / 4) + 0.5) * ch + 3.6} c={ink.text}>{s.toFixed(2)}</T>
          </g>)}
          <R x={x0 + (from % 4) * cw} y={y0 + Math.floor(from / 4) * ch} w={cw} h={ch} r={0} c={ink.probe} sw={2.4} />
        </g>; }}
    </Canvas>
    <p className="dt-caption-note">Each cell is one patch of the 4 × 4 grid; its shade and number are the cosine similarity of its position code with that of the outlined patch.</p>
  </Figure>;
}

/** Ten samples, one per digit asked for, from networks with and without position codes. */
export function SamplesFigure() {
  const { data, error } = useSaved('conditioning.json');
  if (!data) return <Waiting error={error} what="saved samples" />;
  const rows = [['adaln_zero:2000', 'with position codes'], ['no_position:2000', 'without position codes']];
  return <Figure id="samples">
    <Canvas label="Ten samples each, asked for in the order of ten held-out images, one per digit 0 to 9, from the adaLN-Zero network with position codes and from the same network trained without them, both after 2,000 steps with the first training seed. Without the codes the 2 by 2 patches do not line up into strokes."
      height={E => 2 * (E >= 300 ? 52 : 86)} max={340}>
      {E => { const wide = E >= 300, per = wide ? 10 : 5, cell = wide ? 3.4 : 4, size = 8 * cell, gap = (E - per * size) / (per + 1), tall = wide ? 52 : 86;
        return <g>{rows.map(([key, name], r) => <g key={key}>
          <T x={gap} y={r * tall + 11} a="start" c={ink.computed}>{name}</T>
          {data.samples[key].map((v, d) => <Pixels key={d} x={gap + (d % per) * (size + gap)} y={r * tall + 16 + Math.floor(d / per) * (size + 2)} values={v} cell={cell} c={ink.computed} />)}
        </g>)}</g>; }}
    </Canvas>
    <p className="dt-caption-note">Both networks are asked for the digits 0 to 9, in order.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: four blocks */

function Box({ x, y, w = 50, h = 15, c = ink.param, children }) {
  return <g><R x={x - w / 2} y={y} w={w} h={h} r={3} c={c} fill={ink.fill} sw={1.3} /><T x={x} y={y + h / 2 + 3.6} c={ink.text}>{children}</T></g>;
}
function Plus({ x, y }) {
  return <g><R x={x - 5} y={y - 5} w={10} h={10} r={5} c={ink.text} fill={ink.fill} sw={1.2} />
    <L plain c={ink.text} sw={1.3} p={[[x - 3, y], [x + 3, y]]} /><L plain c={ink.text} sw={1.3} p={[[x, y - 3], [x, y + 3]]} /></g>;
}
function Tokens({ x, y, n = 6, c = ink.computed, extra = 0 }) {
  const w = (n + extra) * 7 - 2;
  return <g>{Array.from({ length: n + extra }, (_, i) => <R key={i} x={x - w / 2 + i * 7} y={y} w={5} h={12} r={0.5} c={i < n ? c : ink.linear} fill={ink.fill} sw={1.2} />)}</g>;
}
/** One residual branch: a norm and an operation off the main line at x, added back below. */
function Branch({ x, y, op, ada, gate, memory }) {
  const bx = x + 40, h = gate ? 62 : 50, line = ink.line;
  return <g>
    <L plain c={line} p={[[x, y], [x, y + h - 5]]} />
    <L c={line} p={[[x, y + 3], [bx, y + 3], [bx, y + 9]]} />
    <Box x={bx} y={y + 10} c={ada ? ink.linear : ink.param}>{ada ? 'norm*' : 'norm'}</Box>
    <Box x={bx} y={y + 29}>{op}</Box>
    <L plain c={line} p={[[bx, y + 25], [bx, y + 29]]} />
    {gate && <Box x={bx} y={y + 47} w={22} h={13} c={ink.linear}>α</Box>}
    <L c={line} p={[[bx + (gate ? -11 : 0), y + (gate ? h : 44)], [bx + (gate ? -11 : 0), y + h], [x + 6, y + h]].slice(gate ? 1 : 0)} />
    <Plus x={x} y={y + h} />
    {ada && <L c={ink.linear} p={[[x + 86, y + 17], [bx + 26, y + 17]]} />}
    {gate && <L c={ink.linear} p={[[x + 86, y + 54], [bx + 12, y + 54]]} />}
    {memory && <L c={ink.linear} p={[[x + 86, y + 36], [bx + 26, y + 36]]} />}
  </g>;
}

const designs = [
  { key: 'incontext', title: 'in-context' },
  { key: 'cross', title: 'cross-attention' },
  { key: 'adaln', title: 'adaLN' },
  { key: 'adaln_zero', title: 'adaLN-Zero' },
];

export function BlocksFigure() {
  const tall = 232;
  return <Figure id="blocks">
    <Canvas label="Four transformer blocks drawn from top to bottom. In-context: the step and the class are two extra blue tokens among the violet image tokens, and the block is an ordinary one: norm and attention, added back; norm and MLP, added back. Cross-attention: the step and the class are a separate list of two tokens, read by an added attention layer between the other two branches. adaLN: the sum c of the step and class vectors sets the scale and shift of both norms. adaLN-Zero: c also sets a gate alpha on each branch, just before it is added back."
      height={E => (E >= 440 ? tall : 2 * tall)} max={470}>
      {E => { const cols = E >= 440 ? 4 : 2, pw = E / cols;
        return <g>{designs.map((d, i) => { const ox = (i % cols) * pw, oy = Math.floor(i / cols) * tall, x = ox + pw / 2 - 40;
          const ada = d.key.startsWith('adaln'), gate = d.key === 'adaln_zero', step = gate ? 74 : 60;
          const cx = x + 86;
          return <g key={d.key}>
            <T x={ox + pw / 2} y={oy + 11} c={ink.text} b>{d.title}</T>
            <Tokens x={x + (d.key === 'incontext' ? 16 : 6)} y={oy + 20} n={d.key === 'incontext' ? 5 : 4} extra={d.key === 'incontext' ? 2 : 0} />
            {d.key === 'incontext' && <T x={x + 48} y={oy + 30} a="start" c={ink.linear}>t, y</T>}
            {d.key === 'cross' && <g><Tokens x={cx - 4} y={oy + 20} n={0} extra={2} /><T x={cx - 14} y={oy + 30} a="end" c={ink.linear}>t, y</T></g>}
            {ada && <T x={cx + 6} y={oy + 30} a="end" c={ink.linear}>c = t + y</T>}
            <Branch x={x} y={oy + 38} op="attn" ada={ada} gate={gate} />
            {d.key === 'cross' && <Branch x={x} y={oy + 38 + step} op="cross" memory />}
            <Branch x={x} y={oy + 38 + step * (d.key === 'cross' ? 2 : 1)} op="MLP" ada={ada} gate={gate} />
            <L c={ink.line} p={[[x, oy + 38 + step * (d.key === 'cross' ? 2 : 1) + (gate ? 67 : 55)], [x, oy + 38 + step * (d.key === 'cross' ? 2 : 1) + (gate ? 80 : 68)]]} />
            {ada && <L plain c={ink.linear} p={[[cx, oy + 34], [cx, oy + 38 + step + (gate ? 54 : 17)]]} />}
            {d.key === 'cross' && <L plain c={ink.linear} p={[[cx, oy + 34], [cx, oy + 38 + step + 36]]} />}
          </g>; })}</g>; }}
    </Canvas>
    <p className="dt-caption-note">Violet bars are image tokens, amber boxes are layers with their own weights, and blue is the condition: the step t, the class y, and what is computed from them. A norm marked * takes its scale γ and shift β from c; the box α multiplies the branch by a gate.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: MMDiT */

export function JointFigure() {
  return <Figure id="joint">
    <Canvas label="One MMDiT block from top to bottom. Blue text tokens and violet image tokens each go through their own norm and their own query, key and value maps. The two lists are joined into one for a single attention operation, in which every token can read every token of both kinds. The result is split again, and each kind has its own gate and addition, then its own norm, MLP, gate and addition. The step and a pooled text vector set the scales, shifts and gates of both streams."
      height={249} max={320}>
      {E => { const a = E * 0.24, b = E * 0.68, m = (a + b) / 2, s = ink.line;
        return <g>
          <T x={a} y={11} c={ink.linear}>text tokens</T><T x={b} y={11} c={ink.computed}>image tokens</T>
          <Tokens x={a} y={17} n={5} c={ink.linear} /><Tokens x={b} y={17} n={9} />
          <L c={s} p={[[a, 31], [a, 42]]} /><L c={s} p={[[b, 31], [b, 42]]} />
          <Box x={a} y={43} w={76} h={30} /><Box x={b} y={43} w={76} h={30} />
          <T x={a} y={55} c={ink.text}>norm*</T><T x={a} y={68} c={ink.text}>q, k, v</T>
          <T x={b} y={55} c={ink.text}>norm*</T><T x={b} y={68} c={ink.text}>q, k, v</T>
          <L c={s} p={[[a, 74], [a, 90]]} /><L c={s} p={[[b, 74], [b, 90]]} />
          <R x={a - 40} y={91} w={b - a + 80} h={34} r={3} c={ink.text} fill={ink.fill} sw={1.5} />
          <Tokens x={m - 14} y={95} n={5} c={ink.linear} /><Tokens x={m + 36} y={95} n={9} />
          <T x={m} y={120} c={ink.text}>one joint attention</T>
          <L c={s} p={[[a, 126], [a, 142]]} /><L c={s} p={[[b, 126], [b, 142]]} />
          <Box x={a} y={143} w={76} h={43} /><Box x={b} y={143} w={76} h={43} />
          <T x={a} y={155} c={ink.text}>α, add</T><T x={a} y={168} c={ink.text}>norm*, MLP</T><T x={a} y={181} c={ink.text}>α, add</T>
          <T x={b} y={155} c={ink.text}>α, add</T><T x={b} y={168} c={ink.text}>norm*, MLP</T><T x={b} y={181} c={ink.text}>α, add</T>
          <L c={s} p={[[a, 187], [a, 201]]} /><L c={s} p={[[b, 187], [b, 201]]} />
          <Tokens x={a} y={203} n={5} c={ink.linear} /><Tokens x={b} y={203} n={9} />
          <T x={m} y={235} c={ink.muted}>to the next block</T>
        </g>; }}
    </Canvas>
    <p className="dt-caption-note">The amber boxes hold separate weights for text and image. Only the white box is shared, and it has no weights of its own: it is the softmax and the weighted sums. As in adaLN-Zero, the step and a summary vector of the text set every norm* and gate α.</p>
  </Figure>;
}

import { Canvas, Figure, Key, L, Mark, Pixels, R, T, Waiting, ink, num, useSaved } from './ArShared.jsx';
import { ORDERS, pixels } from '../../../data/ar-image-models.js';

/* Static drawings of the autoregressive image models lesson.
 * Colours: given pixels and what is read cyan; learned weights amber; computed or drawn values violet;
 * places that cannot be read red. */

export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return { X: v => left + (v - x0) / (x1 - x0) * (right - left), Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top), left, right, top, bottom };
}

/* ------------------------------------------------------------ section 2: a world of four pictures */

const WORLD = [['left stroke', '0.4', [1, 0, 1, 0]], ['right stroke', '0.3', [0, 1, 0, 1]], ['top stroke', '0.1', [1, 1, 0, 0]], ['blank', '0.2', [0, 0, 0, 0]]];
export function WorldFigure() {
  return <Figure id="ar-world">
    <Canvas label="Four pictures of two by two pixels, named a, b in the top row and c, d in the bottom row. Left stroke: a and c are 1, probability 0.4. Right stroke: b and d are 1, probability 0.3. Top stroke: a and b are 1, probability 0.1. Blank: all 0, probability 0.2." max={420} height={E => (E >= 380 ? 100 : 190)}>
      {E => { const wide = E >= 380, per = wide ? 4 : 2, gap = E / per, cell = 24;
        return <g>{WORLD.map(([name, p, v], q) => { const x = (q % per + 0.5) * gap - cell, y = 18 + Math.floor(q / per) * 92;
          return <g key={name}><T x={x + cell} y={y - 7} c={ink.text}>{name}</T>
            {v.map((on, i) => <g key={i}><R x={x + (i % 2) * cell} y={y + Math.floor(i / 2) * cell} w={cell} h={cell} r={0} c={ink.line} fill={on ? '#e9e5db' : ink.fill} />
              <T x={x + (i % 2 + 0.5) * cell} y={y + (Math.floor(i / 2) + 0.5) * cell + 3.6} c={on ? '#141311' : ink.muted} halo={0.01}>{'abcd'[i]}</T></g>)}
            <T x={x + cell} y={y + 2 * cell + 15} c={ink.neutral}>{p}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: one kernel, two masks */

const KERNEL = [['0.5', '0.1', '−0.2'], ['0.4', '0.3', '0.6'], ['−0.1', '0.2', '0.8']];
export function KernelFigure() {
  const kinds = [['no mask', 9, '10.3'], ['mask B', 5, '3.7'], ['mask A', 4, '2.5']];
  return <Figure id="ar-kernel">
    <Canvas label="One three by three kernel under three masks. Without a mask all nine weights count and the output is 10.3. Mask B keeps the row above, the left neighbour and the centre: output 3.7. Mask A drops the centre as well: output 2.5." max={440} height={E => (E >= 400 ? 110 : 326)}>
      {E => { const wide = E >= 400, w = 38, h = 20;
        return <g>{kinds.map(([name, keep, out], q) => { const x = wide ? (q + 0.5) * E / 3 - 1.5 * w : E / 2 - 1.5 * w, y = 18 + (wide ? 0 : q * 108);
          return <g key={name}><T x={x + 1.5 * w} y={y - 6} c={ink.text}>{name}</T>
            {KERNEL.flatMap((r, i) => r.map((v, j) => { const on = i * 3 + j < keep; return <g key={`${i}${j}`}>
              <R x={x + j * w} y={y + i * h} w={w} h={h} r={0} c={on ? ink.param : '#4a4640'} fill={ink.fill} /><T x={x + (j + 0.5) * w} y={y + (i + 0.5) * h + 3.6} c={on ? ink.text : ink.muted}>{on ? v : '0'}</T></g>; }))}
            <R x={x + w} y={y + h} w={w} h={h} r={0} c={ink.text} sw={2.4} />
            <T x={x + 1.5 * w} y={y + 3 * h + 16} c={ink.computed}>{`output ${out}`}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: two stacks */

export function StacksFigure() {
  return <Figure id="ar-stacks">
    <Canvas label="One layer of a two-stack PixelCNN. The vertical stack convolves this row and the row above, all columns. Its result goes up to the next vertical layer, and, moved down by one row, into the horizontal stack. The horizontal stack convolves only pixels in the row so far. It adds the message from the vertical stack, passes a gate, and goes to the next horizontal layer. No arrow goes from horizontal to vertical." max={300} height={236}>
      {E => { const a = E * 0.25, b = E * 0.75, w = 100;
        const node = (x, y, text, c) => <g><R x={x - w / 2} y={y} w={w} h={22} c={c} fill={ink.fill} /><T x={x} y={y + 14.6} c={ink.text}>{text}</T></g>;
        return <g>
          <T x={a} y={11} c={ink.text}>vertical</T><T x={b} y={11} c={ink.text}>horizontal</T>
          <T x={a} y={26} c={ink.muted}>rows above</T><T x={b} y={26} c={ink.muted}>this row so far</T>
          <L c={ink.neutral} p={[[a, 34], [a, 52]]} /><L c={ink.neutral} p={[[b, 34], [b, 52]]} />
          {node(a, 52, '2 × 3 conv', ink.param)}{node(b, 52, '1 × 2 conv', ink.param)}
          <L plain c={ink.computed} p={[[a, 74], [a, 100]]} />
          <L c={ink.computed} p={[[a, 100], [a, 152]]} /><L c={ink.neutral} p={[[b, 74], [b, 110]]} />
          <L c={ink.computed} p={[[a, 118], [b - 9, 118]]} />
          <T x={(a + b) / 2} y={111} c={ink.computed}>down 1 row</T>
          <L c={ink.neutral} p={[[b, 126], [b, 152]]} />
          <R x={b - 8} y={110} w={16} h={16} r={8} c={ink.text} fill={ink.fill} /><T x={b} y={121.8} c={ink.text}>+</T>
          {node(a, 152, 'gate', ink.line)}{node(b, 152, 'gate', ink.line)}
          <L c={ink.neutral} p={[[a, 174], [a, 204]]} /><L c={ink.neutral} p={[[b, 174], [b, 204]]} />
          <T x={a} y={218} c={ink.muted}>next layer</T><T x={b} y={218} c={ink.muted}>next layer</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: cost of the test digits */

const NAMES = [['each pixel alone', null], ['transformer', 'raster'], ['one stack', 'stacked cnn'], ['two stacks', 'two-stack cnn']];
export function CostFigure() {
  const { data, error } = useSaved('compare.json');
  if (!data) return <Waiting error={error} what="costs of the test digits" />;
  const rows = NAMES.map(([name, key]) => [name, key ? data.models[key] : [data.alone]]);
  const lo = Math.floor(Math.min(...rows.flatMap(r => r[1])) * 10) / 10, hi = 2.5;
  const ticks = Array.from({ length: Math.round((hi - lo) / 0.2) + 1 }, (_, i) => Number((lo + i * 0.2).toFixed(1))).filter(t => t <= hi);
  return <Figure id="ar-cost">
    <Canvas label={`Bits per pixel of the 271 test digits. ${rows.map(([n, v]) => `${n}: ${v.map(x => num(x, 3)).join(', ')}`).join('. ')}.`} max={420} height={rows.length * 36 + 40}>
      {E => { const b = box(lo - 0.02, hi, 0, 1, 12, E - 12, 0, rows.length * 36 + 6);
        return <g>{ticks.map(t => <g key={t}>{rows.map((r, q) => <L key={q} plain c={ink.axis} sw={1} p={[[b.X(t), q * 36 + 22], [b.X(t), q * 36 + 28]]} />)}<T x={b.X(t)} y={b.bottom + 14} c={ink.muted}>{num(t, 1)}</T></g>)}
          <T x={b.right} y={b.bottom + 29} a="end" c={ink.muted}>bits per pixel, lower is better</T>
          {rows.map(([name, v], q) => <g key={name}><T x={b.left} y={q * 36 + 12} a="start" c={ink.text}>{name}</T><L plain c={ink.axis} sw={1} p={[[b.left, q * 36 + 25], [b.right, q * 36 + 25]]} />
            {v.map((x, i) => <Mark key={i} x={b.X(x)} y={q * 36 + 25} c={ink.computed} size={4} hollow={v.length > 1} />)}</g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'one training run (three seeds)', shape: 'circle', c: ink.computed, hollow: true }, { name: 'fitted once', shape: 'circle', c: ink.computed }]} />
    <p className="ar-caption-note">The two-stack design was changed after a first version had been scored on these test digits.</p>
  </Figure>;
}

const heat = v => { const q = Math.min(1, v / 4), mix = (a, b) => Math.round(a + (b - a) * q); return `rgb(${mix(14, 199)},${mix(13, 165)},${mix(12, 238)})`; };
export function BitsFigure() {
  const { data, error } = useSaved('compare.json');
  if (!data) return <Waiting error={error} what="bits of every pixel" />;
  return <Figure id="ar-bits">
    <Canvas label={`Two eight by eight maps of the average number of bits each pixel costs, on one colour scale from 0 to 4. Each pixel alone: ${num(data.bitsAlone.reduce((a, b) => a + b), 1)} bits for the picture. Two-stack network, in its changed design: ${num(data.bitsNetwork.reduce((a, b) => a + b), 1)} bits. Most of the middle columns are darker for the network.`} max={420} height={E => (E >= 380 ? E / 2 + 44 : 2 * 224 + 34)}>
      {E => { const wide = E >= 380, size = wide ? E / 2 - 8 : 192, cell = size / 8;
        return <g>{[['each pixel alone', data.bitsAlone], ['two stacks', data.bitsNetwork]].map(([name, v], q) => { const x = wide ? q * (size + 16) : (E - size) / 2, y = 18 + (wide ? 0 : q * 224);
          return <g key={name}><T x={x + size / 2} y={y - 6} c={ink.text}>{`${name}: ${num(v.reduce((a, b) => a + b), 0)} bits`}</T>
            {v.map((bits, i) => <R key={i} x={x + (i % 8) * cell} y={y + Math.floor(i / 8) * cell} w={cell} h={cell} r={0} sw={1} c="#2b2824" fill={heat(bits)} />)}</g>; })}
          {(() => { const y = wide ? size + 28 : 2 * 224 + 6; return <g>{Array.from({ length: 40 }, (_, i) => <R key={i} x={E / 2 - 60 + i * 3} y={y} w={3.2} h={9} r={0} sw={0} c="none" fill={heat((i + 0.5) / 10)} />)}
            <T x={E / 2 - 66} y={y + 8.6} a="end" c={ink.muted}>0 bits</T><T x={E / 2 + 66} y={y + 8.6} a="start" c={ink.muted}>4 bits</T></g>; })()}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ pictures in rows */

function Gallery({ id, label, groups, per = 10 }) {
  return <Figure id={id}>
    <Canvas label={label} max={430} height={E => { const n = E >= 400 ? per : per / 2, cell = (E - (n - 1) * 5) / n; return groups.reduce((y, [, list]) => y + 20 + Math.ceil(list.length / n) * (cell + 5), 0); }}>
      {E => { const n = E >= 400 ? per : per / 2, side = (E - (n - 1) * 5) / n; let y = 0;
        return <g>{groups.map(([name, list]) => { const top = y + 16; y += 20 + Math.ceil(list.length / n) * (side + 5);
          return <g key={name}><T x={0} y={top - 5} a="start" c={ink.text}>{name}</T>
            {list.map((text, i) => <Pixels key={i} x={(i % n) * (side + 5)} y={top + Math.floor(i / n) * (side + 5)} values={pixels(text).map(v => v / 16)} cell={side / 8} />)}</g>; })}</g>; }}
    </Canvas>
  </Figure>;
}
export function SamplesFigure() {
  const { data, error } = useSaved('samples.json');
  if (!data) return <Waiting error={error} what="samples" />;
  return <Gallery id="ar-samples" label="Ten pictures drawn from the two-stack network at temperature 1, ten drawn with the same random numbers at temperature 0.4, and the single picture it gives when every pixel takes its likeliest level."
    groups={[['temperature 1', data.samples.slice(0, 10)], ['temperature 0.4, same luck', data.cool.slice(0, 10)], ['always the likeliest level', data.greedy]]} />;
}
export function GuidedFigure() {
  const { data, error } = useSaved('samples.json');
  if (!data) return <Waiting error={error} what="guided samples" />;
  return <Gallery id="ar-guided" label="The class model asked for the digits 0 to 9 in order. First row: weight 1, the plain class model. Second row: weight 3, with the same random numbers."
    groups={[['asked for 0 to 9, weight 1', data.guided1], ['asked for 0 to 9, weight 3, same luck', data.guided3]]} />;
}

/* ------------------------------------------------------------ section 8: a picture as learned tokens */

export function TokensFigure() {
  const grid = (x, y, c, on) => <g>{Array.from({ length: 16 }, (_, i) => <R key={i} x={x + (i % 4) * 11} y={y + Math.floor(i / 4) * 11} w={11} h={11} r={0} sw={1.2} c={i < on ? c : '#4a4640'} fill={i < on ? c : ink.fill} o={i < on ? 0.45 : 1} />)}</g>;
  return <Figure id="ar-tokens">
    <Canvas label="Two stages. Stage one, training only: a picture of 256 by 256 pixels goes through an encoder to a 16 by 16 grid of code numbers. Stage two: a transformer writes the 256 code numbers one after another, and a decoder turns the finished grid into a picture in one pass." max={420} height={241}>
      {E => { const m = E / 2, w = 92, col = [m - 70, m + 70];
        const step = (x, y, text, c) => <g><R x={x - w / 2} y={y} w={w} h={22} c={c} fill={ink.fill} /><T x={x} y={y + 14.6} c={ink.text}>{text}</T></g>;
        return <g>
          <T x={col[0]} y={11} c={ink.text}>learn the code</T><T x={col[1]} y={11} c={ink.text}>write a picture</T>
          <R x={col[0] - 22} y={20} w={44} h={44} r={0} c={ink.input} fill="#33302b" /><T x={col[0]} y={78} c={ink.muted}>256 × 256 px</T>
          <L c={ink.neutral} p={[[col[0], 84], [col[0], 102]]} />{step(col[0], 102, 'encoder', ink.param)}<L c={ink.neutral} p={[[col[0], 124], [col[0], 146]]} />
          {grid(col[0] - 22, 146, ink.computed, 16)}<T x={col[0]} y={205} c={ink.muted}>16 × 16 codes</T>
          {step(col[1], 22, 'transformer', ink.param)}<L c={ink.neutral} p={[[col[1], 44], [col[1], 62]]} />
          {grid(col[1] - 22, 62, ink.computed, 6)}<T x={col[1]} y={121} c={ink.muted}>code by code</T>
          <L c={ink.neutral} p={[[col[1], 127], [col[1], 146]]} />{step(col[1], 146, 'decoder', ink.param)}<L c={ink.neutral} p={[[col[1], 168], [col[1], 184]]} />
          <R x={col[1] - 18} y={184} w={36} h={36} r={0} c={ink.computed} fill="#33302b" /><T x={col[1]} y={234} c={ink.muted}>one pass</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 9: three orders, and who may read whom */

export function OrdersFigure() {
  const cell = 24, side = 4 * cell;
  const parts = [['row by row', ORDERS.raster.map(r => r + 1), '16 passes'], ['spread out', ORDERS.spread.map(r => r + 1), '16 passes'], ['spread, in 4 groups', ORDERS.spread.map(r => Math.floor(r / 4) + 1), '4 passes']];
  return <Figure id="ar-orders">
    <Canvas label="Three four by four grids; each number says in which pass a pixel is written. Row by row: 1 to 16 along the rows. Spread out: 1 to 16, with neighbours in time far apart in space. In four groups: the first four spread pixels are all written in pass 1, the next four in pass 2, and so on." max={420} height={E => (E >= 380 ? 134 : 3 * 134)}>
      {E => { const wide = E >= 380;
        return <g>{parts.map(([name, v, note], q) => { const x = wide ? (q + 0.5) * E / 3 - side / 2 : E / 2 - side / 2, y = 18 + (wide ? 0 : q * 134), top = Math.max(...v);
          return <g key={name}><T x={x + side / 2} y={y - 6} c={ink.text}>{name}</T>
            {v.map((t, i) => <g key={i}><R x={x + (i % 4) * cell} y={y + Math.floor(i / 4) * cell} w={cell} h={cell} r={0} c="#4a4640" fill={ink.computed} o={0.08 + 0.5 * (1 - (t - 1) / (top - 1))} /><T x={x + (i % 4 + 0.5) * cell} y={y + (Math.floor(i / 4) + 0.5) * cell + 3.6} c={ink.text}>{t}</T></g>)}
            <T x={x + side / 2} y={y + side + 14} c={ink.muted}>{note}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

export function BlocksFigure() {
  const rank = [0, ...Array(4).fill(1), ...Array(16).fill(2)], n = 21;
  const panels = [['token by token', (i, j) => j < i, '21 passes'], ['scale by scale', (i, j) => rank[j] < rank[i], '3 passes']];
  return <Figure id="ar-blocks">
    <Canvas label="Who may read whom among 21 tokens of three maps with 1, 4 and 16 tokens. Token by token: every token reads all earlier tokens, a filled triangle. Scale by scale: a token reads every token of the coarser maps and none of its own map, a staircase of blocks." max={420} height={E => (E >= 380 ? E / 2 + 26 : 2 * 236)}>
      {E => { const wide = E >= 380, size = wide ? E / 2 - 12 : 194, cell = size / n;
        return <g>{panels.map(([name, reads, note], q) => { const x = wide ? 2 + q * (size + 20) : (E - size) / 2, y = 18 + (wide ? 0 : q * 236);
          return <g key={name}><T x={x + size / 2} y={y - 6} c={ink.text}>{name}</T>
            {Array.from({ length: n * n }, (_, k) => { const i = Math.floor(k / n), j = k % n; return <R key={k} x={x + j * cell} y={y + i * cell} w={cell} h={cell} r={0} sw={0.8} c="#2b2824" fill={reads(i, j) ? ink.input : ink.ground} o={reads(i, j) ? 0.75 : 1} />; })}
            {[1, 5].map(k => <g key={k}><L plain c={ink.neutral} sw={1.3} p={[[x + k * cell, y], [x + k * cell, y + size]]} /><L plain c={ink.neutral} sw={1.3} p={[[x, y + k * cell], [x + size, y + k * cell]]} /></g>)}
            <R x={x} y={y} w={size} h={size} r={0} c={ink.neutral} sw={1.3} /><T x={x + size / 2} y={y + size + 14} c={ink.muted}>{note}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'may be read (row: the token asked about, column: the token read)', shape: 'square', c: ink.input }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 10: sure against covered */

export function TradeFigure() {
  const { data, error } = useSaved('samples.json');
  if (!data) return <Waiting error={error} what="measurements" />;
  const sets = [['temperature', data.temperature, 'circle', ink.computed], ['top-k', data.topk, 'square', ink.param]];
  return <Figure id="ar-trade">
    <Canvas label={`Share of test digits covered against share of samples the classifier is sure of. ${sets.map(([n, v]) => `${n}: ${v.map(r => `${r[0]} gives sure ${num(r[1], 2)}, covered ${num(r[2], 2)}`).join('; ')}`).join('. ')}.`} max={360} height={E => E * 0.86}>
      {E => { const b = box(0.4, 1, 0.5, 1, 34, E - 12, 10, E * 0.86 - 36);
        return <g>{[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), b.bottom - 4], [b.X(t), b.bottom]]} /><T x={b.X(t)} y={b.bottom + 17.5} c={ink.muted}>{num(t, 1)}</T>
          {t >= 0.5 && <g><L plain c={ink.axis} sw={1} p={[[b.left, b.Y(t)], [b.left + 4, b.Y(t)]]} /><T x={b.left - 5} y={b.Y(t) + 3.6} a="end" c={ink.muted}>{num(t, 1)}</T></g>}</g>)}
          <L plain c={ink.axis} sw={1} p={[[b.left, b.top], [b.left, b.bottom], [b.right, b.bottom]]} /><T x={b.right} y={b.bottom + 32} a="end" c={ink.muted}>sure of a digit →</T><T x={b.left + 8} y={b.top + 11} a="start" c={ink.muted}>↑ covered</T>
          {sets.map(([name, rows, shape, c]) => <g key={name}><L plain c={c} sw={1.4} p={rows.map(r => [b.X(r[1]), b.Y(r[2])])} />{rows.map(r => <Mark key={r[0]} x={b.X(r[1])} y={b.Y(r[2])} shape={shape} c={c} size={3.6} />)}</g>)}
          {[[data.temperature[0], 'T 0.4', ink.computed, -9, 3.6, 'end'], [data.temperature.at(-1), 'T 1.2', ink.computed, 0, 16, 'middle'], [data.topk[0], 'k 2', ink.param, 9, 3.6, 'start'], [data.topk.at(-1), 'k 9', ink.param, 0, -9, 'middle']].map(([r, text, c, dx, dy, side]) => <T key={text} x={b.X(r[1]) + dx} y={b.Y(r[2]) + dy} a={side} c={c}>{text}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: `temperature ${data.temperature.map(r => r[0]).join(', ')}`, shape: 'circle', c: ink.computed }, { name: `top-k with k = ${data.topk.map(r => r[0]).join(', ')}`, shape: 'square', c: ink.param }]} />
  </Figure>;
}
export { Table } from './ArShared.jsx';

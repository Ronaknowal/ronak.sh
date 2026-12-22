import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Key, L, Pixels, R, T, Waiting, ink, num, useSaved } from './ArShared.jsx';
import { log2, pixels, sumMaps, view } from '../../../data/ar-image-models.js';

/** A softmax never reaches 0 or 1, so a stored value rounded to either is not printed as such. */
const chance = p => (p >= 0.9995 ? 'above 0.999' : p < 0.0005 ? 'below 0.001' : num(p, 3));
const price = bits => (bits < 0.005 ? 'less than 0.01' : num(bits, 2));
const grey = v => { const g = Math.round(8 + 236 * Math.max(0, Math.min(1, v))); return `rgb(${g},${g},${g})`; };

/* ------------------------------------------------------------ section 1: score a digit, pixel by pixel */

export function ScanLab() {
  const { data, error } = useSaved('compare.json');
  const [which, setWhich] = useState(0), [at, setAt] = useState(27);
  if (!data) return <Waiting error={error} what="predictions" />;
  const { pixels: image, p, label } = data.scan[which], now = p[at], level = image[at];
  const paid = image.slice(0, at + 1).reduce((sum, v, i) => sum - log2(p[i][v]), 0), total = image.reduce((sum, v, i) => sum - log2(p[i][v]), 0);
  const cost = -log2(now[level]), top = now.indexOf(Math.max(...now));
  return <FlowLab id="ar-scan-lab" label="What does the network expect at each pixel, given the pixels before it?">
    <Canvas label={`A handwritten ${label}, written up to pixel ${at + 1} of 64. The network's probabilities for the 17 grey levels of the next pixel; the highest is level ${top} with ${chance(now[top])}. The true level is ${level}, with probability ${chance(now[level])}.`} max={420} height={E => (E >= 380 ? 158 : 288)}>
      {E => { const wide = E >= 380, cell = 16, x0 = wide ? 6 : E / 2 - 64, bx = wide ? 164 : 24, by = wide ? 128 : 260, w = (E - bx - 6) / 17, h = 96;
        return <g>
          <T x={x0 + 64} y={11} c={ink.text}>known so far</T>
          {image.map((v, i) => <R key={i} x={x0 + (i % 8) * cell} y={18 + Math.floor(i / 8) * cell} w={cell} h={cell} r={0} sw={0.8} c="#33302b" fill={i < at ? grey(v / 16) : ink.ground} />)}
          <R x={x0} y={18} w={128} h={128} r={0} c={ink.input} />
          <R x={x0 + (at % 8) * cell} y={18 + Math.floor(at / 8) * cell} w={cell} h={cell} r={0} sw={2.6} c={ink.computed} fill={ink.ground} />
          <T x={bx} y={by - h - 8} a="start" c={ink.computed}>P(next pixel’s level)</T>
          {[0, 0.5, 1].map(t => <g key={t}><L plain c="#2b2824" sw={1} p={[[bx, by - t * h], [E - 6, by - t * h]]} /><T x={bx - 4} y={by - t * h + 3.6} a="end" c={ink.muted}>{num(t, 1)}</T></g>)}
          {now.map((v, i) => <R key={i} x={bx + i * w + 0.8} y={by - v * h} w={w - 1.6} h={v * h} r={0} sw={i === level ? 1.6 : 0} c={i === level ? ink.input : 'none'} fill={i === level ? ink.input : ink.computed} o={i === level ? 0.95 : 0.75} />)}
          {[0, 4, 8, 12, 16].map(t => <T key={t} x={bx + (t + 0.5) * w} y={by + 13} c={ink.muted}>{t}</T>)}
          <L c={ink.input} head={5} p={[[bx + (level + 0.5) * w, by + 26], [bx + (level + 0.5) * w, by + 16]]} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pixel" value={at} min={0} max={63} step={1} onChange={setAt} format={v => `${v + 1} of 64`} />
      <FlowChoice label="Digit" options={data.scan.map((s, i) => [i, String(s.label)])} value={which} onChange={setWhich} />
    </FlowControls>
    <FlowReadout>The true level is {level} (cyan arrow). The network gave it probability {chance(now[level])}, so it costs <strong>{price(cost)} bits</strong>. Paid so far: {num(paid, 1)} of {num(total, 1)} bits, which is {num(total / 64, 2)} per pixel for the whole digit.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: the blind spot */

const ROWS = 11, COLS = 13, ROW = 9;
const LOOK = { later: [ink.ground, 1, '#33302b'], self: [ink.computed, 0.95, ink.computed], seen: [ink.input, 0.7, '#33302b'], far: ['#4a4640', 1, '#33302b'], blind: [ink.bad, 0.8, '#33302b'] };
export function ReachLab() {
  const [kind, setKind] = useState('one'), [layers, setLayers] = useState(2);
  const column = 5, cells = Array.from({ length: ROWS * COLS }, (_, i) => view(kind, layers, ROW - Math.floor(i / COLS), i % COLS - column));
  const count = name => cells.filter(c => c === name).length, earlier = count('seen') + count('far') + count('blind');
  return <FlowLab id="ar-reach-lab" label="Which earlier pixels can one output read, and do more layers fix the gap?">
    <Canvas label={`A picture of ${ROWS} rows and ${COLS} columns. The output pixel is in row ${ROW + 1}, column ${column + 1}. With ${layers} layers it reads ${count('seen')} of ${earlier} earlier pixels. ${count('far')} are too far for this depth. ${count('blind')}, up and to the right, can never be read.`} max={300} height={E => (E > 260 ? 260 : 198) * ROWS / COLS + 2}>
      {E => { const s = (E > 260 ? 260 : 198) / COLS, x0 = (E - s * COLS) / 2; return <g>{cells.map((c, i) => { const [fill, o, line] = LOOK[c]; return <R key={i} x={x0 + (i % COLS) * s} y={1 + Math.floor(i / COLS) * s} w={s} h={s} r={0} sw={1} c={line} fill={fill} o={o} />; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the output pixel', shape: 'square', c: ink.computed }, { name: 'read', shape: 'square', c: ink.input }, { name: 'needs more layers', shape: 'square', c: '#6e675c' }, ...(kind === 'one' ? [{ name: 'never read', shape: 'square', c: ink.bad }] : [])]} />
    <FlowControls>
      <FlowSlider name="Layers" value={layers} min={1} max={10} step={1} onChange={setLayers} format={String} />
      <FlowChoice label="Network" options={[['one', 'one stack'], ['two', 'two stacks']]} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>With {layers} layer{layers > 1 ? 's' : ''} the output reads <strong>{count('seen')} of {earlier}</strong> earlier pixels. {kind === 'one' ? <>No depth reaches the {count('blind')} red ones.</> : count('far') ? <>The other {count('far')} only need more layers.</> : 'That is every earlier pixel.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: finish a digit */

export function FinishLab() {
  const { data, error } = useSaved('samples.json');
  const [digit, setDigit] = useState(3), [rows, setRows] = useState(4), [t, setT] = useState(1);
  if (!data) return <Waiting error={error} what="finished pictures" />;
  const list = data.finish.find(f => f[0] === digit && f[1] === rows && f[2] === t)[3], given = data.given[[3, 0, 7].indexOf(digit)];
  const differ = Array.from({ length: 64 }, (_, i) => new Set(list.map(s => s[i])).size > 1).filter(Boolean).length;
  return <FlowLab id="ar-finish-lab" label="How do the first rows and the temperature decide what the network writes?">
    <Canvas label={`Six pictures finished by the network from the first ${rows} rows of a handwritten ${digit}, at temperature ${t}. They differ from one another in ${differ} of the ${64 - 8 * rows} pixels it wrote.`} max={400} height={E => { const n = 4, side = (E - (n - 1) * 8) / n; return Math.ceil(7 / n) * (side + 22); }}>
      {E => { const n = 4, side = (E - (n - 1) * 8) / n, cell = side / 8;
        return <g>{[given, ...list].map((text, i) => { const x = (i % n) * (side + 8), y = 16 + Math.floor(i / n) * (side + 22);
          return <g key={i}><T x={x + side / 2} y={y - 5} c={i ? ink.muted : ink.text}>{i ? i : 'real'}</T><Pixels x={x} y={y} values={pixels(text).map(v => v / 16)} cell={cell} />
            {i > 0 && rows > 0 && <R x={x} y={y} w={side} h={rows * cell} r={0} c={ink.input} sw={1.8} />}</g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Rows given" value={rows} min={0} max={6} step={2} onChange={setRows} format={String} />
      <FlowChoice label="Temperature" options={[[0.4, '0.4'], [1, '1'], [1.6, '1.6']]} value={t} onChange={setT} />
      <FlowChoice label="Digit" options={[[3, '3'], [0, '0'], [7, '7']]} value={digit} onChange={setDigit} />
    </FlowControls>
    <FlowReadout>{rows ? <>The rows inside the cyan frame are given.</> : <>Nothing is given.</>} The network wrote {64 - 8 * rows} pixels in {64 - 8 * rows} passes, and its six pictures disagree in <strong>{differ}</strong> of them.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: a picture from coarse to fine */

export function ScaleLab() {
  const { data, error } = useSaved('samples.json');
  const [which, setWhich] = useState('r0'), [count, setCount] = useState(2);
  if (!data) return <Waiting error={error} what="maps" />;
  const maps = which[0] === 'r' ? data.pyramidReal[which[1]] : data.pyramid[which[1]], map = maps[count - 1], n = 2 ** (count - 1), sum = sumMaps(maps, count);
  const tokens = [1, 5, 21, 85][count - 1], reach = Math.max(1, ...map.map(Math.abs));
  const tint = v => { const q = Math.min(1, Math.abs(v) / 12), to = v < 0 ? [240, 138, 122] : [199, 165, 238]; return `rgb(${to.map(c => Math.round(16 + (c - 16) * q)).join(',')})`; };
  return <FlowLab id="ar-scale-lab" label="What does each coarser or finer map add to the picture?">
    <Canvas label={`Map ${count} of 4 has ${n} by ${n} whole numbers, the largest of size ${reach}. The running sum of the first ${count} map${count > 1 ? 's' : ''} is shown beside it.`} max={420} height={E => (E >= 380 ? E / 2 + 12 : 316)}>
      {E => { const wide = E >= 380, size = wide ? E / 2 - 10 : 176, cell = size / n, size2 = wide ? size : 96, x2 = wide ? size + 20 : (E - size2) / 2, x1 = wide ? 0 : (E - size) / 2, y2 = wide ? 18 : 216;
        return <g><T x={x1 + size / 2} y={12} c={ink.text}>{`map ${count}: ${n} × ${n}`}</T><T x={x2 + size2 / 2} y={y2 - 6} c={ink.text}>sum so far</T>
          {map.map((v, i) => <g key={i}><R x={x1 + (i % n) * cell} y={18 + Math.floor(i / n) * cell} w={cell} h={cell} r={0} sw={0.8} c="#33302b" fill={tint(v)} />
            {<T x={x1 + (i % n + 0.5) * cell} y={18 + (Math.floor(i / n) + 0.5) * cell + 3.6} c={ink.text}>{num(v, 0)}</T>}</g>)}
          <R x={x1} y={18} w={size} h={size} r={0} c={ink.line} /><Pixels x={x2} y={y2} values={sum.map(v => v / 16)} cell={size2 / 8} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Maps added" value={count} min={1} max={4} step={1} onChange={setCount} format={v => `${v} of 4`} />
      <FlowChoice label="Picture" options={[['r0', 'real 3'], ['r1', 'real 0'], ['s0', 'drawn']]} value={which} onChange={setWhich} />
    </FlowControls>
    <FlowReadout>{count} pass{count > 1 ? 'es' : ''}, <strong>{tokens} number{tokens > 1 ? 's' : ''}</strong>. {count < 4 ? <>Finer maps still have to correct this sum.</> : which[0] === 'r' ? <>The sum is now exactly the real picture.</> : <>This picture was written by the network in four passes.</>}</FlowReadout>
  </FlowLab>;
}

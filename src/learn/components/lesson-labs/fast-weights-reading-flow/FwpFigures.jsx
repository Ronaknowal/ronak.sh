import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './FwpShared.jsx';
import { INES, RAJ, WISH_INES, WISH_RAJ, empty, read, write } from '../../../data/fast-weights-model.js';
import results from '../../../data/fast-weights-results.js';

/* Drawings of the lesson Fast-Weight Programmers. Every one fits the narrowest column (236 units). */

export const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const SPEAKERS = ['left', 'middle', 'right'];

/** A knob: the pointer stands upright at 0 and turns by 40 degrees for each unit. */
export function Knob({ x, y, r = 12, value }) {
  const t = Math.max(-140, Math.min(140, 40 * value)) * Math.PI / 180;
  return <g><C x={x} y={y} r={r} c={ink.write} fill={ink.fill} sw={1.8} /><L plain c={ink.write} sw={2.4} p={[[x + 0.2 * r * Math.sin(t), y - 0.2 * r * Math.cos(t)], [x + 0.86 * r * Math.sin(t), y - 0.86 * r * Math.cos(t)]]} /></g>;
}

export function DeskFigure() {
  const desk = write(write(empty(), INES, WISH_INES), [0, 1], WISH_RAJ);
  return <Figure id="desk"><Canvas label="A mixing desk. Two microphones come in from the top, three loudspeakers go out at the right. At each of the six crossings sits a knob. An engineer above the desk hears the soundcheck and turns the knobs. The engineer’s skill is learned over years, the knob positions are set tonight and wiped tomorrow." height={236} max={320}>
    {E => { const x = [64, 122], y = [112, 150, 188], r = E - 62; return <g>
      <R x={28} y={2} w={130} h={24} c={ink.text} fill={ink.fill} sw={1.8} r={3} /><T x={93} y={18} b c={ink.text}>engineer (slow)</T>
      <L c={ink.write} sw={2} p={[[93, 28], [93, 52]]} head={5} /><T x={102} y={44} a="start" c={ink.write}>turns the knobs</T>
      {x.map((v, j) => <g key={j}><T x={v} y={68}>{`mic ${j + 1}`}</T><L c={ink.read} p={[[v, 74], [v, 96]]} head={4.5} /><L plain c={ink.read} p={[[v, 96], [v, 204]]} /></g>)}
      {y.map((v, i) => <g key={i}><L c={ink.line} p={[[46, v], [r - 6, v]]} head={5} /><T x={r} y={v + 3.5} a="start">{SPEAKERS[i]}</T></g>)}
      {y.map((v, i) => x.map((u, j) => <Knob key={`${i}${j}`} x={u} y={v} value={desk[i][j]} />))}
      <T x={r - 4} y={84} a="start">speaker</T><T x={93} y={222} c={ink.write}>six knobs (fast)</T></g>; }}
  </Canvas><Key items={[{ name: 'knob: how much of this microphone goes to this loudspeaker', shape: 'circle', hollow: true, c: ink.write }, { name: 'a voice coming in', line: true, c: ink.read }]} /></Figure>;
}

/** Numbers of a desk in cells. `voice` above, `wish` at the left when it is being written. */
export function DeskGrid({ x, y, w = 38, h = 19, desk, voice, wish, title, digits = 2, name = true }) {
  return <g><T x={x + w} y={y - (voice ? 21 : 6)} c={ink.text} b>{title}</T>
    {voice && voice.map((v, j) => <T key={j} x={x + w * (j + 0.5)} y={y - 6} c={ink.read}>{num(v, 2)}</T>)}
    {desk.map((row, i) => <g key={i}>{wish && <T x={x - 6} y={y + h * i + 13} a="end" c={ink.text}>{num(wish[i], 2)}</T>}
      {!wish && name && <T x={x - 6} y={y + h * i + 13} a="end">{SPEAKERS[i]}</T>}
      {row.map((v, j) => <g key={j}><R x={x + w * j + 1} y={y + h * i + 1} w={w - 2} h={h - 2} c="#3a3631" sw={1} r={0} fill={ink.write} o={0.14 * Math.min(3, Math.abs(v))} /><T x={x + w * (j + 0.5)} y={y + h * i + 13} c={Math.abs(v) < 0.005 ? ink.muted : ink.text}>{num(v, digits)}</T></g>)}</g>)}</g>;
}

export function WriteFigure() {
  const raj = [0, 1], one = write(empty(), INES, WISH_INES), two = write(empty(), raj, WISH_RAJ), sum = write(one, raj, WISH_RAJ);
  return <Figure id="write"><Canvas label="Two writes. Ines: voice 1, 0 above, wish 2, 0, 1 at the left; the products fill the first column with 2, 0, 1. Raj: voice 0, 1 above, wish 0, 3, 1 at the left; the products fill the second column with 0, 3, 1. Both together: 2, 0; 0, 3; 1, 1." height={214} max={300}>
    {E => { const a = 24, b = E - 80, m = E / 2 - 34; return <g>
      <DeskGrid x={a} y={32} desk={one} voice={INES} wish={WISH_INES} title="Ines" /><DeskGrid x={b} y={32} desk={two} voice={raj} wish={WISH_RAJ} title="Raj" />
      <T x={(a + 76 + b - 14) / 2} y={64} b c={ink.text}>+</T>
      <L c={ink.write} sw={2} p={[[a + 38, 94], [m + 24, 118]]} head={5} /><L c={ink.write} sw={2} p={[[b + 38, 94], [m + 52, 118]]} head={5} />
      <DeskGrid x={m} y={142} desk={sum} title="the desk" /></g>; }}
  </Canvas><Key items={[{ name: 'the voice, one number for each microphone', shape: 'square', c: ink.read }, { name: 'the wish, one number for each loudspeaker', shape: 'square', c: ink.text }, { name: 'knobs: wish times voice', shape: 'square', c: ink.write }]} /></Figure>;
}

export function OverlapFigure() {
  return <Figure id="overlap"><Canvas label="Two voices as arrows. Ines points along microphone 1. Raj points up and to the right, to 0.6 and 0.8. The shadow of Raj’s arrow on Ines’s arrow is 0.6 long." height={150} max={280}>
    {E => { const x0 = 44, y0 = 122, s = 96; return <g>
      <L plain c={ink.axis} p={[[x0, 14], [x0, y0], [Math.min(E - 8, x0 + 150), y0]]} /><T x={x0 + 4} y={12} a="start">mic 2</T><T x={x0 + 150} y={y0 + 15} a="end">mic 1</T>
      <L c={ink.warn} plain sw={5} p={[[x0, y0], [x0 + 0.6 * s, y0]]} /><L c={ink.read} sw={2.4} p={[[x0, y0], [x0 + s, y0]]} head={7} />
      <L c={ink.read} sw={2.4} p={[[x0, y0], [x0 + 0.6 * s, y0 - 0.8 * s]]} head={7} /><L plain c={ink.warn} dash="3 3" p={[[x0 + 0.6 * s, y0 - 0.8 * s + 6], [x0 + 0.6 * s, y0]]} />
      <T x={x0 + 0.6 * s + 6} y={y0 - 0.8 * s + 2} a="start" c={ink.text}>Raj (0.6, 0.8)</T><T x={x0 + s + 6} y={y0 - 6} a="start" c={ink.text}>Ines (1, 0)</T>
      <T x={x0 + 0.3 * s} y={y0 + 15} c={ink.warn}>0.6</T></g>; }}
  </Canvas><Key items={[{ name: 'a voice', line: true, c: ink.read }, { name: 'what Raj has in common with Ines', line: true, c: ink.warn }]} /></Figure>;
}

export function FitFigure() {
  const d = 64;
  return <Figure id="fit"><Canvas label="Above, the squared error against the number of singers at 64 microphones. Adding rises from the second singer on, with the best volume to 0.67 at 128 singers. The best possible knobs make no error up to 64 singers and 0.5 at 128. The notebook makes none. Below, the numbers kept: the desk always 4,096, the notebook 128 for each singer. The lines cross at 32 singers." height={296} max={350}>
    {E => { const g = { x0: 44, x1: E - 10, xs: [0, 128] }, a = plot({ ...g, y0: 24, y1: 124, ys: [0, 1] }), b = plot({ ...g, y0: 172, y1: 252, ys: [0, 16384] }); return <g>
      <T x={2} y={10} a="start">squared error</T><T x={2} y={160} a="start">numbers kept</T>
      {[0, 0.5, 1].map(v => <T key={v} x={40} y={a.y(v) + 3.5} a="end">{v}</T>)}{[0, 8192, 16384].map(v => <T key={v} x={40} y={b.y(v) + 3.5} a="end">{v ? (v === 8192 ? '8,192' : '16,384') : 0}</T>)}
      {[a, b].map((q, i) => <L key={i} plain c={ink.axis} p={[[44, q.y(q === a ? 1 : 16384)], [44, q.y(0)], [E - 10, q.y(0)]]} />)}
      {[0, 32, 64, 96, 128].map(v => <g key={v}><T x={a.x(v)} y={137}>{v}</T><T x={a.x(v)} y={266}>{v}</T></g>)}<T x={(44 + E) / 2} y={284}>singers</T>
      <L plain c={ink.neutral} sw={2} dash="2 3" p={[[a.x(0), a.y(1)], [a.x(128), a.y(1)]]} />
      <L plain c={ink.write} sw={2.6} p={range(1, 128, 127).map(n => [a.x(n), a.y((n - 1) / (n - 1 + d))])} />
      <L plain c={ink.warn} sw={2.4} dash="7 4" p={range(1, 128, 127).map(n => [a.x(n), a.y(Math.max(0, 1 - d / n))])} />
      <L plain c={ink.read} sw={2.4} p={[[a.x(0), a.y(0)], [a.x(128), a.y(0)]]} />
      <L plain c={ink.write} sw={2.6} p={[[b.x(0), b.y(4096)], [b.x(128), b.y(4096)]]} /><L plain c={ink.read} sw={2.4} p={[[b.x(0), b.y(0)], [b.x(128), b.y(16384)]]} />
      <Mark x={b.x(32)} y={b.y(4096)} c={ink.text} size={3.6} /></g>; }}
  </Canvas><Key items={[{ name: 'the desk, adding, best volume', line: true, c: ink.write }, { name: 'the best knobs there are', line: true, dash: '7 4', c: ink.warn }, { name: 'notebook', line: true, c: ink.read }, { name: 'silence', line: true, dash: '2 3', c: ink.neutral }]} /></Figure>;
}

export function OrderFigure() {
  return <Figure id="order"><Canvas label="Two ways to do one sum. As a list: the new voice is compared with each stored voice, which gives 1, 0.6, and these numbers weigh the wishes 2, 0, 1 and 0, 3, 1. As a desk: the pairs are first added into a matrix, then the new voice goes through it. Both give 2, 1.8, 1.6." height={224} max={330}>
    {E => { const desk = write(write(empty(), INES, WISH_INES), RAJ, WISH_RAJ), u = 4, m = E / 2; return <g>
      <T x={u} y={12} a="start" b c={ink.text}>as a list, at the show</T>
      {[['Ines', '1', '(2, 0, 1)'], ['Raj', '0.6', '(0, 3, 1)']].map(([n, w, v], i) => <g key={n}><T x={u} y={34 + 18 * i} a="start">{n}</T><T x={62} y={34 + 18 * i} c={ink.read}>{w}</T><T x={82} y={34 + 18 * i}>×</T><T x={94} y={34 + 18 * i} a="start">{v}</T></g>)}
      <L c={ink.line} p={[[158, 40], [176, 40]]} head={4.5} /><T x={180} y={34} a="start" c={ink.text}>(2, 1.8,</T><T x={186} y={49} a="start" c={ink.text}>1.6)</T>
      <L plain c={ink.axis} p={[[u, 68], [E - 4, 68]]} />
      <T x={u} y={86} a="start" b c={ink.text}>as a desk</T><T x={u} y={102} a="start">soundcheck: add up</T>
      <DeskGrid x={54} y={134} desk={desk} title="W" />
      <L c={ink.line} p={[[137, 162], [176, 162]]} head={4.5} /><T x={156} y={143}>· (1, 0)</T><T x={180} y={158} a="start" c={ink.text}>(2, 1.8,</T><T x={186} y={173} a="start" c={ink.text}>1.6)</T>
      <T x={m} y={214}>the show: one multiplication</T></g>; }}
  </Canvas></Figure>;
}

/** (BA)^T(BA) as an 8 x 8 picture. */
function Round({ x, y, cell, rows, title }) {
  return <g><T x={x + 4 * cell} y={y - 6} c={ink.text}>{title}</T>{rows.map((row, i) => row.map((v, j) => <R key={`${i}${j}`} x={x + cell * j} y={y + cell * i} w={cell} h={cell} c="#2b2824" sw={0.8} r={0} fill={ink.write} o={Math.min(1, Math.abs(v))} />))}</g>;
}
export function RoundFigure() {
  const { before, after } = results.roundness;
  return <Figure id="round"><Canvas label={`Two pictures of 8 by 8 squares. Before training: a broad bright band along the diagonal, so each singer’s sound is mixed with its neighbours. After training: only the diagonal is bright; every other square is below ${num(results.roundness.largest, 2)}.`} height={130} max={300}>
    {E => { const cell = Math.min(13, (E - 24) / 16), w = 8 * cell, gap = E - 8 - 2 * w; return <g><Round x={4} y={18} cell={cell} rows={before} title="before" /><Round x={4 + w + gap} y={18} cell={cell} rows={after} title="after" /></g>; }}
  </Canvas><Key items={[{ name: 'bright: this part of the sound is heard as that part (the diagonal is 1 on average)', shape: 'square', c: ink.write }]} /></Figure>;
}

export const wayStyle = { adding: { c: ink.write }, correcting: { c: ink.warn }, notebook: { c: ink.read } };
export const wayName = { adding: 'adding', correcting: 'correcting', notebook: 'notebook by likeness' };
export function TrainFigure() {
  const { every, curves, steps } = results.training;
  return <Figure id="training"><Canvas label={`Error on past evenings during ${steps} steps, ten writers for each way. ${Object.keys(curves).map(k => `${wayName[k]} ends near ${fixed(results.training.end[k], 2)}`).join(', ')}.`} height={196} max={350}>
    {E => { const b = plot({ x0: 34, x1: E - 8, y0: 24, y1: 156, xs: [0, steps], ys: [0, 1] }); return <g>
      {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c="#2b2824" p={[[34, b.y(v)], [E - 8, b.y(v)]]} /><T x={30} y={b.y(v) + 3.5} a="end">{v}</T></g>)}
      {[0, steps / 2, steps].map((v, i) => <T key={v} x={b.x(v)} y={170} a={i === 2 ? 'end' : 'middle'}>{v.toLocaleString('en-US')}</T>)}<T x={2} y={10} a="start">missing</T><T x={(E + 26) / 2} y={187}>training steps</T>
      {Object.entries(curves).map(([k, runs]) => runs.map((run, i) => <L key={k + i} plain sw={1} {...wayStyle[k]} p={run.map((v, t) => [b.x(t * every), b.y(Math.min(1, v))])} />))}</g>; }}
  </Canvas><Key items={Object.keys(curves).map(k => ({ name: wayName[k], line: true, ...wayStyle[k] }))} /></Figure>;
}

export function MovedFigure() {
  const { bleeds, trained, raw } = results.moved;
  return <Figure id="moved"><Canvas label={`Missing after 16 pairs for five positions of the microphones. ${bleeds.map((v, i) => `Bleed ${num(v, 1)}: trained writers ${fixed(trained[i].reduce((a, c) => a + c, 0) / trained[i].length, 2)}, raw voices ${fixed(raw[i], 2)}`).join('. ')}.`} height={196} max={340}>
    {E => { const b = plot({ x0: 34, x1: E - 14, y0: 24, y1: 156, xs: [0.66, -0.66], ys: [0, 2.2] }); return <g>
      <L plain c={ink.axis} p={[[34, 24], [34, 156], [E - 8, 156]]} />{[0, 1, 2].map(v => <T key={v} x={30} y={b.y(v) + 3.5} a="end">{v}</T>)}<L plain c={ink.neutral} dash="2 3" p={[[34, b.y(1)], [E - 8, b.y(1)]]} />
      {bleeds.map(v => <T key={v} x={b.x(v)} y={170}>{num(v, 1)}</T>)}<T x={2} y={10} a="start">missing</T><T x={(E + 26) / 2} y={187}>bleed of the microphones</T>
      <L plain c={ink.neutral} sw={2} p={bleeds.map((v, i) => [b.x(v), b.y(raw[i])])} />{bleeds.map((v, i) => <Mark key={v} x={b.x(v)} y={b.y(raw[i])} shape="square" c={ink.neutral} hollow size={3.6} />)}
      {bleeds.map((v, i) => trained[i].map((e, j) => <Mark key={`${i}${j}`} x={b.x(v)} y={b.y(e)} c={ink.warn} size={3} />))}
      <L plain c={ink.warn} sw={1.6} p={bleeds.map((v, i) => [b.x(v), b.y(trained[i].reduce((a, c) => a + c, 0) / trained[i].length)])} /></g>; }}
  </Canvas><Key items={[{ name: 'ten writers trained at bleed 0.6, correcting', shape: 'circle', c: ink.warn }, { name: 'raw voices, correcting, no training', shape: 'square', hollow: true, c: ink.neutral }, { name: 'silence', line: true, dash: '2 3', c: ink.neutral }]} /></Figure>;
}

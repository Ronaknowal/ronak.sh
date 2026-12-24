import { useId } from 'react';
import { C, Canvas, Cells, Figure, Key, L, Mark, R, T, ink, num } from './VcShared.jsx';
import data from '../../../data/voice-copies-data.json';

/* Static drawings of the voice copies lesson, in reading order. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** Diagonal hatching: the room, readable without its colour. */
export function Hatch({ id }) {
  return <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill={ink.ground} /><rect width="2" height="6" fill={ink.room} /></pattern>;
}
export function Axis({ x, y, w, from, to, ticks, name, digits = 2, fixed = false }) {
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />
    {ticks.map(v => { const px = x + (v - from) / (to - from) * w; return <g key={v}><L plain c={ink.axis} sw={1} p={[[px, y], [px, y + 3.5]]} /><T x={px} y={y + 14} c={ink.muted}>{fixed ? v.toFixed(digits) : num(v, digits)}</T></g>; })}
    {name && <T x={x + w / 2} y={y + 27} c={ink.muted}>{name}</T>}</g>;
}
const Box = ({ x, y, w, h = 20, c = ink.line, children, dash }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} dash={dash} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={c === ink.line ? ink.text : c}>{children}</T></g>;

/* ------------------------------------------------------------ section 1 */

export function LayersFigure() {
  const id = useId().replace(/:/g, '');
  return <Figure id="vcln-layers">
    <Canvas label="Five layers of one short sample, drawn under each other over the same time. Timbre: a curve with three peaks. Usual pitch: a gently moving line. Rhythm: bars of different lengths. Accent: one vowel moved away from its usual place. Room: a hatched band under everything." height={236} max={320}>
      {E => { const x0 = 78, w = E - x0; const row = i => 6 + i * 46;
        return <g><defs><Hatch id={`h${id}`} /></defs>
          {['timbre', 'usual pitch', 'rhythm', 'accent', 'the room'].map((n, i) => <T key={n} x={0} y={row(i) + 22} a="start" c={i < 4 ? ink.voice : ink.room} b>{n}</T>)}
          <L plain c={ink.voice} sw={2} p={list(41, i => { const f = i / 40; const h = 24 * Math.exp(-(((f - .14) / .06) ** 2)) + 17 * Math.exp(-(((f - .5) / .06) ** 2)) + 11 * Math.exp(-(((f - .72) / .06) ** 2)); return [x0 + f * w, row(0) + 32 - h]; })} />
          <L plain c={ink.voice} sw={2} p={list(31, i => [x0 + i / 30 * w, row(1) + 20 - 6 * Math.sin(i / 4) + i * .15])} />
          {[[0, .1], [.13, .3], [.35, .42], [.45, .67], [.72, .8], [.83, 1]].map(([a, b]) => <R key={a} x={x0 + a * w} y={row(2) + 10} w={(b - a) * w} h={16} c={ink.voice} fill={ink.voice} o={.35} />)}
          <Mark x={x0 + .3 * w} y={row(3) + 18} shape="circle" c={ink.average} hollow /><Mark x={x0 + .62 * w} y={row(3) + 18} shape="circle" c={ink.voice} /><L c={ink.neutral} p={[[x0 + .3 * w + 8, row(3) + 18], [x0 + .62 * w - 8, row(3) + 18]]} />
          <R x={x0} y={row(4) + 8} w={w} h={22} c={ink.room} fill={`url(#h${id})`} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'usual place of a vowel', shape: 'circle', c: ink.average, hollow: true }, { name: 'this speaker’s place for it', shape: 'circle', c: ink.voice }]} />
  </Figure>;
}

export function RecallFigure() {
  const sounds = [['m', 12], ['ae', 34], ['p', 16]];
  return <Figure id="vcln-recall">
    <Canvas label="From text to sound in five steps, top to bottom. The text map. Its sounds m, ae, p. Their lengths, the vowel longest. A picture of the sound, one column for each moment. The wave." height={216} max={300}>
      {E => { const x0 = 92, k = (E - x0 - 4) / 62; let at = x0; const spans = sounds.map(([s, w]) => { const a = at; at += w * k; return [s, a, w * k]; });
        return <g>{['text', 'sounds', 'lengths', 'picture', 'wave'].map((n, i) => <g key={n}><T x={0} y={20 + i * 44} a="start" b>{n}</T>{i < 4 && <L c={ink.axis} p={[[16, 27 + i * 44], [16, 46 + i * 44]]} />}</g>)}
          <T x={x0} y={20} a="start" c={ink.text}>map</T>
          {sounds.map(([s], i) => <Box key={s} x={x0 + i * 34} y={48} w={28}>{s}</Box>)}
          {spans.map(([s, a, w]) => <Box key={s} x={a} y={92} w={w - 2}>{s}</Box>)}
          {list(20, j => list(4, b => { const s = j < 4 ? 0 : j < 15 ? 1 : 2; const v = [[.9, .3, .1, .05], [.7, .9, .6, .3], [.1, .2, .3, .5]][s][b]; return <R key={`${j}:${b}`} x={x0 + j * (E - x0 - 4) / 20} y={134 + (3 - b) * 8} w={(E - x0 - 4) / 20} h={8} r={0} sw={0} c="none" fill={ink.neutral} o={v} />; }))}
          <L plain c={ink.neutral} sw={1.6} p={list(121, i => { const f = i / 120, s = f < .2 ? .35 : f < .74 ? 1 : .25; return [x0 + f * (E - x0 - 4), 196 - 13 * s * Math.sin(i * 1.05)]; })} /></g>; }}
    </Canvas>
  </Figure>;
}

export function DoorsFigure() {
  const models = [['a few numbers', 'the model reads them at every step'], ['codes in front', 'the model goes on from them'], ['changed weights', 'the model itself becomes another']];
  return <Figure id="vcln-doors">
    <Canvas label="The same speech model three times. First, a sample is squeezed into a few numbers that the model reads at every step. Second, the sample’s codes stand in front of the codes to be written. Third, the sample changes the weights inside the model." height={258} max={300}>
      {E => <g>{models.map(([name, note], i) => { const y = 8 + i * 86, mx = E - 96, stroke = i === 2 ? ink.voice : ink.line;
        return <g key={name}><T x={0} y={y + 8} a="start" c={ink.voice} b>{`${i + 1}. ${name}`}</T>
          <L plain c={ink.voice} sw={1.8} p={list(25, j => [2 + j * 1.6, y + 34 + 9 * Math.sin(j * 1.3) * Math.sin(j / 7.7)])} />
          {i === 0 && <><L c={ink.voice} p={[[46, y + 34], [64, y + 34]]} /><Cells x={68} y={y + 22} w={12} h={24} c={ink.voice} rows={[['', '', '']]} fill={ink.fill} /><L c={ink.voice} p={[[106, y + 34], [mx - 2, y + 34]]} /></>}
          {i === 1 && <><L c={ink.voice} p={[[46, y + 34], [58, y + 34]]} />{list(4, j => <R key={j} x={62 + j * 9} y={y + 27} w={8} h={14} r={0} c={ink.voice} fill={ink.voice} o={.6} />)}{list(3, j => <R key={j} x={98 + j * 9} y={y + 27} w={8} h={14} r={0} c={ink.copy} dash="2 2" />)}<L c={ink.neutral} p={[[127, y + 34], [mx - 2, y + 34]]} /></>}
          {i === 2 && <L c={ink.voice} dash="4 3" p={[[46, y + 34], [mx - 2, y + 34]]} />}
          <R x={mx} y={y + 18} w={92} h={32} c={stroke} fill={ink.fill} sw={i === 2 ? 2.6 : 1.4} /><T x={mx + 46} y={y + 37.6} c={i === 2 ? ink.voice : ink.text}>speech model</T>
          <T x={0} y={y + 66} a="start" c={ink.muted}>{note}</T></g>; })}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function GuessFigure() {
  const px = (E, f) => 24 + (f - 490) / 100 * (E - 48);
  return <Figure id="vcln-guess">
    <Canvas label="The guess on a line of hertz. The average voice stands at 500, the mean of the sounds heard at 580. After 2 sounds the guess is 540, after 8 it is 564, after 32 it is 575." height={150} max={320}>
      {E => <g><T x={px(E, 500)} y={12} c={ink.average} b>average</T><T x={px(E, 580)} y={12} a="middle" c={ink.voice} b>sample</T>
        <L plain dash="5 4" c={ink.average} sw={2} p={[[px(E, 500), 18], [px(E, 500), 112]]} /><L plain c={ink.voice} sw={2} p={[[px(E, 580), 18], [px(E, 580), 112]]} />
        {[[2, 540], [8, 564], [32, 575]].map(([n, f], i) => <g key={n}><L c={ink.copy} p={[[px(E, 500) + 2, 36 + i * 30], [px(E, f) - 6, 36 + i * 30]]} /><Mark x={px(E, f)} y={36 + i * 30} shape="diamond" c={ink.copy} size={4.4} /><T x={px(E, 503)} y={28 + i * 30} a="start" c={ink.copy}>{`${n} sounds: ${f}`}</T></g>)}
        <Axis x={px(E, 490)} y={114} w={px(E, 590) - px(E, 490)} from={490} to={590} ticks={[500, 520, 540, 560, 580]} name="first formant, Hz" digits={0} /></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function SequenceFigure() {
  const cell = (x, y, s, c, dash) => <g key={`${x}:${y}`}><R x={x} y={y} w={22} h={20} r={0} c={c} fill={ink.fill} dash={dash} /><T x={x + 11} y={y + 13.6} c={c}>{s}</T></g>;
  return <Figure id="vcln-sequence">
    <Canvas label="One row for the model to continue. First the sounds to be said: a, o. Then the code of the sample’s a, code 4. Then an empty place for the code of o. With the sample the likeliest code is 9; without it, 7." height={150} max={300}>
      {E => <g>
        <T x={0} y={12} a="start" c={ink.muted}>sounds</T><T x={70} y={12} a="start" c={ink.voice}>sample</T><T x={128} y={12} a="start" c={ink.copy}>to write</T>
        {cell(0, 20, 'a', ink.neutral)}{cell(24, 20, 'o', ink.neutral)}{cell(76, 20, '4', ink.voice)}{cell(134, 20, '?', ink.copy, '3 3')}
        <L c={ink.copy} p={[[145, 42], [145, 64]]} />
        <T x={0} y={82} a="start" c={ink.copy}>with the sample</T><T x={0} y={112} a="start" c={ink.muted}>without it</T>
        {[[72, .25, .75, ink.copy], [102, .7, .3, ink.muted]].map(([y, seven, nine, c]) => { const x = 110, w = E - x - 2; return <g key={y}><R x={x} y={y} w={w * seven} h={14} r={0} c={c} /><R x={x + w * seven} y={y} w={w * nine} h={14} r={0} c={c} fill={c} o={.4} /><T x={x + w * seven / 2} y={y + 10.6} c={ink.text}>7</T><T x={x + w * (seven + nine / 2)} y={y + 10.6} c={ink.text}>9</T></g>; })}
        <T x={E} y={140} a="end" c={ink.muted}>width = chance of the code</T></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function UnheardFigure() {
  const px = (E, f) => 6 + (f - 550) / 110 * (E - 12);
  const rows = [['regular voice', 627], ['voice with its own o', 581]];
  return <Figure id="vcln-unheard">
    <Canvas label="Places for the vowel o, which the sample never held. Leaving it alone gives 570 hertz, stretching the whole voice gives 639. For a regular voice the truth is 627, near the stretch. For a voice with its own o it is 581, near the average." height={148} max={320}>
      {E => <g>{rows.map(([name, f], i) => { const y = 34 + i * 48; return <g key={name}><T x={0} y={y - 18} a="start" c={ink.voice}>{name}</T><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />
          <Mark x={px(E, 570)} y={y} shape="square" c={ink.average} hollow size={4.6} /><Mark x={px(E, 639)} y={y} shape="diamond" c={ink.copy} size={5} /><Mark x={px(E, f)} y={y} shape="circle" c={ink.voice} size={5} /></g>; })}
        <Axis x={px(E, 550)} y={106} w={px(E, 660) - px(E, 550)} from={550} to={660} ticks={[560, 580, 600, 620, 640]} name="first formant of o, Hz" digits={0} /></g>}
    </Canvas>
    <Key items={[{ name: 'left at the average: 570', shape: 'square', c: ink.average, hollow: true }, { name: 'whole voice stretched: 639', shape: 'diamond', c: ink.copy }, { name: 'true place', shape: 'circle', c: ink.voice }]} />
  </Figure>;
}

export const WAYS = [['shift', 'Shift', '6 3', 'triangle'], ['vector', 'Vector', '', 'square'], ['conditional', 'Conditional guess', '', 'circle'], ['pieces', 'Pieces of the sample', '3 3', 'diamond'], ['whole', 'Whole table', '10 4', 'cross']];
const wayInk = { shift: '#8fd0e6', vector: ink.copy, conditional: '#eda3c8', pieces: ink.pale, whole: ink.bad };
export function LengthsFigure() {
  const { average, lines, voice } = data.distance, top = Math.ceil(average + .5);
  return <Figure id="vcln-lengths">
    <Canvas label={`Distance to the true table for samples of 1, 3, 10 and 60 seconds. ${WAYS.map(([k, n]) => `${n}: ${lines[k].map(v => v.toFixed(2)).join(', ')}`).join('. ')}. The average voice misses by ${num(average, 2)} decibels.`} height={232} max={340}>
      {E => { const x0 = 26, x1 = E - 12, px = i => x0 + 12 + i * (x1 - x0 - 24) / 3, py = v => 190 - v / top * 170;
        return <g>{list(top + 1, v => <g key={v}><L plain c={ink.faint} sw={1} p={[[x0, py(v)], [x1, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{String(v)}</T></g>)}
          <L plain dash="5 4" c={ink.average} sw={2} p={[[x0, py(average)], [x1, py(average)]]} />
          {WAYS.map(([k, , dash, shape]) => <g key={k}><L plain c={wayInk[k]} sw={1.8} dash={dash} p={lines[k].map((v, i) => [px(i), py(v)])} />{lines[k].map((v, i) => <Mark key={i} x={px(i)} y={py(v)} shape={shape} c={wayInk[k]} size={4} />)}</g>)}
          <L plain c={ink.axis} sw={1} p={[[x0, 190], [x1, 190]]} />{['1 s', '3 s', '10 s', '60 s'].map((t, i) => <T key={t} x={px(i)} y={204} c={ink.muted}>{t}</T>)}<T x={(x0 + x1) / 2} y={222} c={ink.muted}>length of the sample</T></g>; }}
    </Canvas>
    <p className="vcln-caption-note">Up: distance to the true table in dB; 0 would be a perfect table. {voice}</p>
    <Key items={[{ name: 'Average voice', line: true, dash: '5 4', c: ink.average }, ...WAYS.map(([k, name, , shape]) => ({ name, shape, c: wayInk[k] }))]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: three systems, the same four boxes */

const SYSTEMS = {
  valle: { label: 'VALL-E. In go the sounds of the sample’s text and of the wanted text. The voice enters as the sample’s codes, in front. A first model writes codebook 1 step by step, a second fills codebooks 2 to 8, and a decoder makes the wave. The sample must bring its transcript.',
    rows: [['goes in', 'sounds of both texts'], ['voice enters', 'sample’s codes, in front'], ['makes the sound', 'model 1: codebook 1', 'model 2: books 2 to 8', 'decoder: wave'], ['sample brings', '3 s and its transcript']], lit: 1 },
  openvoice: { label: 'OpenVoice. In goes a text. A base voice speaks it, with words, rhythm and accent. A converter takes the base voice’s colour out and puts the sample’s in, from one vector. A decoder makes the wave. The sample must bring sound only.',
    rows: [['goes in', 'text, a chosen style'], ['voice enters', 'one vector, at the end'], ['makes the sound', 'base voice speaks', 'colour out, colour in', 'decoder: wave'], ['sample brings', 'sound, no transcript']], lit: 1 },
  xtts: { label: 'XTTS. In go text and language. The voice enters twice: as 32 vectors in front of the sequence model and as a speaker vector in the decoder. The sequence model writes codes, the decoder makes the wave. The sample must bring sound only.',
    rows: [['goes in', 'text and language'], ['voice enters', '32 vectors, in front', 'one vector, decoder'], ['makes the sound', 'model writes codes', 'decoder: wave'], ['sample brings', 'sound, no transcript']], lit: 1 },
};
export function SystemFigure({ which }) {
  const { label, rows, lit } = SYSTEMS[which]; let y = 4;
  const placed = rows.map(row => { const h = 21 + 16 * (row.length - 1), at = y; y += h + 14; return [row, at, h]; });
  return <Figure id={`vcln-${which}`}>
    <Canvas label={label} height={y - 8} max={290}>
      {E => <g>{placed.map(([[name, ...lines], at, h], i) => <g key={name}><R x={1} y={at} w={E - 2} h={h} c={i === lit ? ink.voice : ink.line} fill={ink.fill} sw={i === lit ? 2.4 : 1.4} dash={i === 3 ? '4 3' : undefined} />
        <T x={8} y={at + 14} a="start" c={ink.muted}>{name}</T>{lines.map((t, j) => <T key={t} x={16} y={at + 29 + j * 16} a="start" c={i === lit ? ink.voice : ink.text}>{t}</T>)}
        {i < 2 && <L c={ink.neutral} p={[[E / 2, at + h + 1], [E / 2, at + h + 13]]} />}</g>)}</g>}
    </Canvas>
  </Figure>;
}

export function RoomFigure() {
  const id = useId().replace(/:/g, ''), { columns, top, average } = data.room;
  return <Figure id="vcln-room">
    <Canvas label={`Distance to the true table for copies from 3 seconds. ${columns.map(c => `${c.mic} microphone, ${c.way}: ${c.miss.toFixed(1)} decibels`).join('. ')}. The average voice, without any sample, misses by ${num(average, 1)}.`} height={columns.length * 40 + 40} max={340}>
      {E => { const x0 = 4, w = E - 8, px = v => x0 + v / top * w, bottom = 14 + columns.length * 40 - 10;
        return <g><defs><Hatch id={`r${id}`} /></defs>{columns.map((c, i) => { const y = 14 + i * 40; return <g key={i}><T x={0} y={y} a="start" c={ink.text}>{`${c.mic}, ${c.way}`}</T>
          <R x={x0} y={y + 5} w={px(c.miss) - x0} h={13} r={0} c={ink.room} fill={`url(#r${id})`} /><T x={E} y={y} a="end" c={ink.text}>{`${c.miss.toFixed(1)} dB`}</T>
          <L plain dash="5 4" c={ink.average} sw={2} p={[[px(average), y + 4], [px(average), y + 19]]} /></g>; })}
          <Axis x={x0} y={bottom} w={w} from={0} to={top} ticks={[0, 2, 4, 6, 8, 10, 12].filter(v => v <= top)} name="distance to the true table, dB" digits={0} /></g>; }}
    </Canvas>
    <Key items={[{ name: `average voice, no sample: ${num(average, 1)} dB`, line: true, dash: '5 4', c: ink.average }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function JudgesFigure() {
  const { rows, x, y, ceiling, other } = data.judges;
  return <Figure id="vcln-judges">
    <Canvas label={`Two judges on copies from 3 seconds. ${rows.map(r => `${r.name}: voice score ${num(r.score, 2)}, wrong sounds ${num(r.wrong, 1)} percent`).join('. ')}. A different voice scores ${num(other, 2)}, the voice itself ${num(ceiling, 2)}.`} height={226} max={340}>
      {E => { const x0 = 28, x1 = E - 14, px = v => x0 + (v - x[0]) / (x[1] - x[0]) * (x1 - x0), py = v => 184 - v / y * 166;
        return <g>{list(y / 2 + 1, i => <g key={i}><L plain c={ink.faint} sw={1} p={[[x0, py(2 * i)], [x1, py(2 * i)]]} /><T x={x0 - 5} y={py(2 * i) + 3.6} a="end" c={ink.muted}>{String(2 * i)}</T></g>)}
          <L plain dash="2 4" c={ink.neutral} sw={1.4} p={[[px(ceiling), 18], [px(ceiling), 184]]} />
          <L plain dash="6 3" c={ink.bad} sw={1.4} p={[[px(other), 18], [px(other), 184]]} />
          {rows.map(r => <Mark key={r.name} x={px(r.score)} y={py(r.wrong)} shape={r.shape} c={r.key === 'average' ? ink.average : r.key === 'true' ? ink.neutral : wayInk[r.key]} hollow={r.key === 'average' || r.key === 'true'} size={5} />)}
          <Axis x={x0} y={186} w={x1 - x0} from={x[0]} to={x[1]} ticks={data.judges.ticks} fixed name="voice score" /></g>; }}
    </Canvas>
    <p className="vcln-caption-note">Up: wrong sounds in percent, so lower is better. Right: more like the voice. Dashed line on the left: a different voice, {num(other, 2)}. Dotted line on the right: the voice itself, {num(ceiling, 2)}.</p>
    <Key items={rows.map(r => ({ name: `${r.name}: ${r.score.toFixed(2)}, ${r.wrong.toFixed(1)}%`, shape: r.shape, c: r.key === 'average' ? ink.average : r.key === 'true' ? ink.neutral : wayInk[r.key], hollow: r.key === 'average' || r.key === 'true' }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function CallFigure() {
  return <Figure id="vcln-call">
    <Canvas label="Two roads. A call comes in with Mara’s voice and asks for a new bank account; the voice cannot settle who it is. The office ends the call and dials the number that it already had; there the real Mara answers yes or no." height={186} max={300}>
      {E => <g>
        <Box x={0} y={14} w={92} c={ink.copy} dash="4 3">unknown caller</Box><Box x={E - 60} y={60} w={58}>office</Box><Box x={0} y={106} w={92} c={ink.voice}>Mara</Box>
        <L c={ink.copy} dash="4 3" p={[[94, 24], [E - 34, 24], [E - 34, 57]]} /><T x={98} y={16} a="start" c={ink.copy}>“new account”</T>
        <L c={ink.voice} sw={2.2} p={[[E - 34, 82], [E - 34, 116], [96, 116]]} /><T x={96} y={134} a="start" c={ink.voice}>number on file</T>
        <T x={0} y={160} a="start" c={ink.neutral}>the voice travels on both roads;</T><T x={0} y={176} a="start" c={ink.neutral}>only the second one leads to Mara</T></g>}
    </Canvas>
  </Figure>;
}

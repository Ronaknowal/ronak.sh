import { Axis, C, Canvas, Cells, Figure, Img, Key, L, Mark, R, T, ink, num } from './StShared.jsx';
import { alpha, clip, clipMel, cutMel, list, spoken, state } from '../../../data/speech-text-model.js';
import { equalWords, startErrors } from '../../../data/speech-text-results.js';

/* Static drawings of the speech recognition and text-to-speech lesson, in reading order. */

/** A long wave as an outline: lowest and highest value in each of `steps` slices. */
export function Outline({ x, y, w, h, data, c = ink.wave, top = 0.5, steps = 200 }) {
  const size = data.length / steps, rows = list(steps, i => { let lo = 0, hi = 0; for (let n = Math.floor(i * size); n < Math.min(data.length, (i + 1) * size); n++) { lo = Math.min(lo, data[n]); hi = Math.max(hi, data[n]); } return [lo, hi]; });
  const px = i => x + (i + 0.5) / steps * w, py = v => y + h / 2 - v / top * h / 2;
  return <L plain close c={c} fill={c} o={0.55} sw={1} p={[...rows.map((r, i) => [px(i), py(r[1])]), ...rows.map((r, i) => [px(steps - 1 - i), py(rows[steps - 1 - i][0])])]} />;
}
const Box = ({ x, y, w, h = 20, c, children, sub }) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + (sub ? 12 : h / 2 + 3.6)} c={c} b>{children}</T>{sub && <T x={x + w / 2} y={y + 25} c={ink.neutral}>{sub}</T>}</g>;

/* ------------------------------------------------------------ section 1 */

/** The clip, its four sounds to scale, and the six letters evenly spaced. */
export function ClocksFigure() {
  const letters = [['s', 0], ['e', 1], ['e', 1], ['t', 2], ['w', 3], ['o', 3]];
  return <Figure id="spt-clocks">
    <Canvas label="The clip see two. Top: its spectrogram with 121 frames. Middle: its four sounds drawn to scale, s 0.17 seconds, ee 0.25, t 0.13 including its gap, oo 0.27, with quiet before and after. Bottom: the six letters s, e, e, t, w, o. Threads join each letter to its sound." height={214} max={340}>
      {E => { const px = c => c / 120 * E, lx = i => E * (0.14 + 0.144 * i);
        return <g><T x={0} y={10} a="start" c={ink.wave}>sound: 121 frames, 10 ms apart</T><Img x={0} y={16} w={E} h={56} href={clipMel()} />
          {spoken.map(([name, a, b]) => <g key={name}><L plain c={ink.sound} dash="2 3" sw={1} p={[[px(a), 16], [px(a), 84]]} /><R x={px(a)} y={84} w={px(b - a)} h={20} c={ink.sound} fill={ink.fill} r={0} /><T x={px((a + b) / 2)} y={97.6} c={ink.sound} b>{name}</T></g>)}
          <L plain c={ink.sound} dash="2 3" sw={1} p={[[px(102), 16], [px(102), 84]]} /><T x={px(10)} y={97.6} c={ink.muted}>quiet</T><T x={px(111)} y={97.6} c={ink.muted}>quiet</T>
          {letters.map(([letter, k], i) => { const [, a, b] = spoken[k]; return <g key={i}><L plain c={ink.axis} sw={1.3} p={[[px((a + b) / 2), 104], [lx(i), 146]]} /><R x={lx(i) - 9} y={146} w={18} h={20} c={ink.letter} fill={ink.fill} /><T x={lx(i)} y={159.6} c={ink.letter} b>{letter}</T></g>; })}
          <T x={0} y={186} a="start" c={ink.sound}>middle: 4 speech sounds, to scale</T><T x={0} y={204} a="start" c={ink.letter}>bottom: text, 6 letters, no times</T></g>; }}
    </Canvas>
  </Figure>;
}

/** One published recogniser, whole. */
export function RecogniserFigure() {
  const rows = [['wave', '30 s: 480,000 samples', ink.wave], ['mel frames', '3,000 frames × 80 bands', ink.wave], ['encoder', '1,500 positions, 20 ms apart', ink.sound], ['writer', 'one piece of text after another', ink.letter], ['text rules', 'for a program that reads it', ink.letter]];
  return <Figure id="spt-recogniser">
    <Canvas label="A recogniser from top to bottom, with the sizes of Whisper. A wave of 30 seconds is 480,000 samples. Mel frames: 3,000 frames of 80 bands. The encoder turns them into 1,500 positions, 20 milliseconds apart. The writer puts out one piece of text after another. Text rules come last." height={256} max={300}>
      {E => <g>{rows.map(([name, size, c], i) => <g key={name}><Box x={6} y={4 + i * 52} w={E - 12} h={32} c={c} sub={size}>{name}</Box>{i < 4 && <L c={ink.muted} p={[[E / 2, 37 + i * 52], [E / 2, 54 + i * 52]]} />}</g>)}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function CtcFigure() {
  const path = ['−', 's', 's', '−', 'ee', 'ee', '−', '−', 't', 'oo', 'oo', '−'];
  return <Figure id="spt-ctc">
    <Canvas label="CTC on see two, twelve columns: blank, s, s, blank, ee, ee, blank, blank, t, oo, oo, blank. Repeats are joined and blanks dropped. What remains is s, ee, t, oo." height={112} max={330}>
      {E => { const w = (E - 4) / 12, at = [2, 5, 8.5, 10];
        return <g><T x={0} y={10} a="start" c={ink.neutral}>one name per column</T><Cells x={2} y={16} w={w} h={22} rows={[path]} c={ink.line} text={ink.sound} />
          {at.map((c, i) => <g key={i}><L c={ink.axis} p={[[2 + c * w, 40], [E * (0.2 + 0.2 * i), 66]]} sw={1.2} /><T x={E * (0.2 + 0.2 * i)} y={82} c={ink.sound} b>{['s', 'ee', 't', 'oo'][i]}</T></g>)}<T x={0} y={106} a="start" c={ink.neutral}>repeats joined, blanks − dropped</T></g>; }}
    </Canvas>
  </Figure>;
}

export function AloneFigure() {
  const words = [['their', 'i', 'r', true], ['there', 'r', 'e', true], ['theie', 'i', 'e', false], ['ther', 'r', 'r', false]];
  return <Figure id="spt-alone">
    <Canvas label="Two columns choose the last letters alone. The first gives i one half and r one half. The second gives r one half and e one half. Four strings come out, each with a quarter: their, there, theie, and ther, because two r in a row are joined." height={150} max={300}>
      {E => { const c = E / 2;
        return <g><T x={0} y={28} a="start" c={ink.letter} b>t h e</T><Cells x={c - 42} y={4} w={84} h={18} rows={[['i 0.5'], ['r 0.5']]} c={ink.letter} /><Cells x={E - 72} y={4} w={70} h={18} rows={[['r 0.5'], ['e 0.5']]} c={ink.letter} />
          <T x={0} y={62} a="start" c={ink.neutral}>what they give together:</T>
          {words.map(([word, a, b, right], i) => <g key={word}><T x={0} y={82 + i * 19} a="start" c={right ? ink.letter : ink.bad} b>{word}</T><T x={62} y={82 + i * 19} a="start" c={ink.muted}>{`${a}, ${b}`}</T><T x={112} y={82 + i * 19} a="start" c={ink.neutral}>0.25</T><T x={150} y={82 + i * 19} a="start" c={right ? ink.letter : ink.bad}>{right ? 'a word' : 'no word'}</T></g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/** The transducer's grid with the chance of arriving in each state. */
export function GridFigure() {
  return <Figure id="spt-grid">
    <Canvas label="A grid with three columns and three levels: nothing written, t written, t and oo written. Arrows to the right mean go on to the next column, arrows upwards mean write the next sound. The path in blue writes t in column 1 and oo in column 2 and has the chance 0.156." height={246} max={320}>
      {E => { const px = j => 66 + j * (E - 106) / 2, py = u => 184 - u * 72, levels = ['nothing', 't', 't oo'], used = new Set(['0,0,u', '0,1,r', '1,1,u', '1,2,r', '2,2,r']);
        return <g>{list(3, j => list(3, u => { const right = used.has(`${j},${u},r`), up = used.has(`${j},${u},u`);
          return <g key={`${j}${u}`}>
            {j < 2 && <g><L c={right ? ink.melody : ink.axis} sw={right ? 3 : 1.4} p={[[px(j) + 17, py(u)], [px(j + 1) - 17, py(u)]]} /><T x={(px(j) + px(j + 1)) / 2} y={py(u) - 5} c={right ? ink.melody : ink.muted}>{num(state[u][j][0])}</T></g>}
            {u < 2 && <g><L c={up ? ink.melody : ink.axis} sw={up ? 3 : 1.4} p={[[px(j), py(u) - 12], [px(j), py(u + 1) + 13]]} /><T x={px(j) + 6} y={py(u) - 32} a="start" c={up ? ink.melody : ink.muted}>{num(state[u][j][u + 1])}</T></g>}
            <R x={px(j) - 17} y={py(u) - 11} w={34} h={22} c={ink.sound} fill={ink.fill} /><T x={px(j)} y={py(u) + 3.6} c={ink.sound}>{num(alpha[j][u], 3).replace(/^0\./, '.')}</T></g>; }))}
          <L c={ink.melody} sw={3} p={[[px(2) + 17, py(2)], [E - 2, py(2)]]} />
          {levels.map((name, u) => <T key={name} x={0} y={py(u) + 3.6} a="start" c={ink.sound}>{name}</T>)}
          {[1, 2, 3].map(j => <T key={j} x={px(j - 1)} y={212} c={ink.wave}>{`col. ${j}`}</T>)}<T x={E / 2 + 12} y={236} c={ink.neutral}>right: go on · up: write</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

export function WaitFigure() {
  const parts = [['window', 0, 1, ink.wave], ['look-ahead', 1, 3.4, ink.sound], ['hold time', 3.4, 5, ink.melody], ['computing', 5, 6, ink.muted]];
  return <Figure id="spt-wait">
    <Canvas label="The total wait from the middle of a frame until its name is written: half a window, then the look-ahead, then the hold time, then computing, one after the other." height={134} max={320}>
      {E => { const px = v => 4 + v / 6 * (E - 12);
        return <g>{parts.map(([name, a, b, c], i) => <g key={name}><T x={i < 2 ? px(a) : px(b)} y={12 + i * 24} a={i < 2 ? 'start' : 'end'} c={c === ink.muted ? ink.neutral : c}>{name}</T><L plain c={c} sw={6} p={[[px(a), 20 + i * 24], [px(b), 20 + i * 24]]} /></g>)}
          <L c={ink.neutral} p={[[px(0), 108], [px(6), 108]]} /><T x={0} y={126} a="start" c={ink.neutral}>sound is said</T><T x={E} y={126} a="end" c={ink.letter}>name is written</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

/** Two candidates: sound score plus weight times language score, straight lines that cross. */
export function WeightFigure() {
  const now = [-1, -7], not = [-4, -5], at = ([a, b], w) => a + w * b;
  return <Figure id="spt-weight">
    <Canvas label="Total score against the language weight from 0 to 3. The line for now starts at minus 1 and falls by 7 per unit. The line for not starts at minus 4 and falls by 5. They cross at a weight of 1.5: below it now wins, above it not." height={212} max={330}>
      {E => { const x0 = 34, w = E - x0 - 34, px = v => x0 + v / 3 * w, py = v => 14 - v / 22 * 150;
        return <g>{[0, -10, -20].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><T x={x0 - 6} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={ink.sound} sw={2.2} p={[[px(0), py(now[0])], [px(3), py(at(now, 3))]]} /><L plain c={ink.letter} sw={2.2} dash="6 4" p={[[px(0), py(not[0])], [px(3), py(at(not, 3))]]} />
          <L plain c={ink.neutral} dash="2 3" sw={1} p={[[px(1.5), py(at(now, 1.5))], [px(1.5), 178]]} /><C x={px(1.5)} y={py(at(now, 1.5))} r={3.6} c={ink.neutral} fill={ink.ground} />
          <T x={px(3) + 4} y={py(at(now, 3)) + 3} a="start" c={ink.sound} b>now</T><T x={px(3) + 4} y={py(at(not, 3)) + 3} a="start" c={ink.letter} b>not</T>
          <Axis x={x0} y={178} w={w} from={0} to={3} ticks={[0, 1, 2, 3]} name="language weight λ" /></g>; }}
    </Canvas>
  </Figure>;
}

export function EqualWordsFigure() {
  const at = { 0: 0, 1: 1, 3: 2, 12: 3 }, pick = way => equalWords.filter(r => r.way === way);
  return <Figure id="spt-equal">
    <Canvas label={`Share of places where GPT-2 chose the spelling that was printed, against the number of following words. ${pick('GPT-2').map(r => `${r.after} words after: commoner spelling ${r.common} percent, rarer spelling ${r.rare} percent`).join('. ')}.`} height={200} max={330}>
      {E => { const x0 = 40, w = E - x0 - 16, px = n => x0 + 14 + at[n] / 3 * (w - 28), py = v => 10 + (100 - v) / 50 * 140, g = pick('GPT-2');
        return <g>{[50, 60, 70, 80, 90, 100].map(v => <g key={v}><L plain c={v === 50 ? ink.axis : ink.faint} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{`${v}%`}</T></g>)}
          <L plain c={ink.letter} sw={2} p={g.map(r => [px(r.after), py(r.common)])} /><L plain c={ink.sound} sw={2} dash="6 4" p={g.map(r => [px(r.after), py(r.rare)])} />
          {g.map(r => <g key={r.after}><Mark x={px(r.after)} y={py(r.common)} c={ink.letter} size={4} /><Mark x={px(r.after)} y={py(r.rare)} c={ink.sound} size={4} shape="square" /><T x={px(r.after)} y={168} c={ink.neutral}>{r.after}</T></g>)}
          <T x={x0 + w / 2} y={186} c={ink.neutral}>following words known</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'the spelling that is commoner in news', shape: 'circle', c: ink.letter }, { name: 'the rarer spelling', shape: 'square', c: ink.sound }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

/** A speaking system in five words: text, sounds, lengths, sound picture, wave. */
export function SpeakerFigure() {
  return <Figure id="spt-speaker">
    <Canvas label="A speaking system from top to bottom for see two. Text: see two. Sounds: s, ee, t, oo. Lengths: 17, 25, 13 and 27 frames, 82 together, and a pitch for each voiced frame, falling from 128 to 92 hertz. Sound picture: 82 frames of 80 mel bands. Wave: 13,120 samples." height={346} max={330}>
      {E => { const scale = (E - 2) / 82, start = [0, 17, 42, 55], n = [17, 25, 13, 27], arrow = y => <L c={ink.muted} p={[[E / 2, y], [E / 2, y + 13]]} />;
        return <g><T x={0} y={12} a="start" c={ink.letter}>text</T><T x={E / 2} y={12} c={ink.letter} b>see two</T>{arrow(18)}
          <T x={0} y={46} a="start" c={ink.sound}>sounds</T>{spoken.map(([name], i) => <g key={name}><R x={E * (0.3 + 0.17 * i)} y={34} w={30} h={18} c={ink.sound} fill={ink.fill} /><T x={E * (0.3 + 0.17 * i) + 15} y={46.6} c={ink.sound} b>{name}</T></g>)}{arrow(56)}
          <T x={0} y={82} a="start" c={ink.melody}>lengths in frames; melody 128 to 92 Hz</T>
          {spoken.map(([name], i) => <g key={name}><R x={start[i] * scale} y={88} w={n[i] * scale} h={20} c={ink.sound} fill={ink.fill} r={0} /><T x={(start[i] + n[i] / 2) * scale} y={101.6} c={ink.sound}>{n[i]}</T></g>)}
          <L plain c={ink.melody} sw={2.2} p={list(26, i => [(17 + i) * scale, 116 + i / 25 * 7])} /><L plain c={ink.melody} sw={2.2} p={list(28, i => [(55 + i) * scale, 120.4 + i / 27 * 11.4])} />{arrow(136)}
          <T x={0} y={164} a="start" c={ink.wave}>sound picture: 82 frames × 80 bands</T><Img x={0} y={170} w={82 * scale} h={60} href={cutMel()} />{arrow(236)}
          <T x={0} y={264} a="start" c={ink.wave}>wave: 82 × 160 = 13,120 samples</T><Outline x={0} y={272} w={E - 2} h={60} data={clip.slice(3200, 16320)} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function MelodyFigure() {
  const rows = [['falls', 'falls: 150, 120, 100 Hz', [150, 120, 100], ink.letter], ['rises', 'rises: 100, 120, 150 Hz', [100, 120, 150], ink.sound], ['mean', 'their mean: 125, 120, 125 Hz', [125, 120, 125], ink.bad]];
  return <Figure id="spt-melody">
    <Canvas label="Three pitch lines over three syllables. One falls from 150 through 120 to 100 hertz. One rises from 100 through 120 to 150. Their mean goes 125, 120, 125 and is almost flat." height={192} max={320}>
      {E => <g>{rows.map(([key, name, values, c], i) => { const y = i * 64; return <g key={key}><T x={0} y={y + 11} a="start" c={c}>{name}</T><L plain c={ink.faint} sw={1} p={[[0, y + 54], [E, y + 54]]} />
        <L plain c={c} sw={2.4} dash={i === 2 ? '6 4' : undefined} p={values.map((v, k) => [E * (0.12 + 0.38 * k), y + 54 - (v - 95) / 60 * 34])} />{values.map((v, k) => <Mark key={k} x={E * (0.12 + 0.38 * k)} y={y + 54 - (v - 95) / 60 * 34} c={c} size={3.4} shape={i === 2 ? 'cross' : 'circle'} />)}</g>; })}</g>}
    </Canvas>
  </Figure>;
}

export function StartsFigure() {
  const top = 80, colour = { times: ink.sound, order: ink.bad, none: ink.neutral }, note = { times: 'told the times', order: 'told the order', none: 'does not listen' };
  const names = { 'equal parts': 'equal parts', 'usual length of each sound': 'usual lengths', 'window rule, 160 ms ahead': 'window rule', 'network told the times': 'network', 'network told the order (CTC)': 'CTC' };
  return <Figure id="spt-starts">
    <Canvas label={`Mean distance from the true start of a sound. ${startErrors.map(r => `${r.name}: ${r.seven[0]} milliseconds for the other seven sounds, ${r.stops[0]} for t and k`).join('. ')}.`} height={startErrors.length * 50 + 40} max={340}>
      {E => { const w = E - 56, px = v => 6 + v / top * w;
        return <g>{startErrors.map((r, i) => { const y = 14 + i * 50, c = colour[r.told]; return <g key={r.name}><T x={0} y={y} a="start" c={c}>{`${names[r.name]}: ${note[r.told]}`}</T>
          {[r.seven, r.stops].map(([v, low, high], k) => <g key={k}><L plain c={ink.faint} sw={1} p={[[6, y + 11 + k * 14], [6 + w, y + 11 + k * 14]]} /><L plain c={c} sw={3} p={[[px(low), y + 11 + k * 14], [px(high), y + 11 + k * 14]]} /><Mark x={px(v)} y={y + 11 + k * 14} size={4} c={c} shape={k ? 'square' : 'circle'} /><T x={E} y={y + 14.6 + k * 14} a="end" c={ink.neutral}>{v.toFixed(1)}</T></g>)}</g>; })}
          <Axis x={6} y={startErrors.length * 50 + 6} w={w} from={0} to={top} ticks={[0, 20, 40, 60, 80]} name="ms from the true start" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'the other seven sounds', shape: 'circle', c: ink.neutral }, { name: 't and k', shape: 'square', c: ink.neutral }, { name: 'short bar: 95% range when the 40 voices are drawn again', line: true, c: ink.neutral }]} />
  </Figure>;
}

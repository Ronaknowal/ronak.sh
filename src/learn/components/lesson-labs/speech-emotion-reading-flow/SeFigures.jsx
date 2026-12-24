import { Axis, C, Canvas, Cells, Figure, Key, L, Mark, R, T, ink, num } from './SeShared.jsx';
import { farther, list, semitones } from '../../../data/speech-emotion-model.js';
import { habit } from '../../../data/speech-emotion-results.js';

/* Static drawings of the speech emotion lesson, in reading order. */

/* ------------------------------------------------------------ section 1 */

export function ThreeFigure() {
  const rows = [['felt', 'known to Sam, if to anyone', ink.good], ['shown', 'the voice: loud', ink.raised], ['perceived', 'a listener: “angry”', ink.bad]];
  return <Figure id="semo-three">
    <Canvas label="Three boxes from top to bottom. Felt: known to Sam, if to anyone. Shown: the voice, loud. Perceived: a listener says angry. The arrow to the label of this call starts only at the box perceived. The links between the boxes are dashed, because one does not fix the next." height={236} max={250}>
      {E => <g>{rows.map(([name, text, c], i) => <g key={name}><R x={4} y={4 + i * 62} w={E - 8} h={42} c={c} fill={ink.fill} />
        <T x={14} y={21 + i * 62} a="start" c={c} b>{name}</T><T x={14} y={37 + i * 62} a="start">{text}</T>
        {i < 2 && <L c={ink.muted} dash="3 3" p={[[E / 2, 48 + i * 62], [E / 2, 64 + i * 62]]} />}</g>)}
        <L c={ink.bad} sw={2} p={[[E / 2, 172], [E / 2, 196]]} /><T x={E / 2} y={211} c={ink.text} b>the label of this call</T><T x={E / 2} y={228} c={ink.muted}>comes from here only</T></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function SourceFigure() {
  const rows = [['acted', 'script says “play anger”', 'the script'], ['provoked', 'a rigged game, a sad film', 'the plan, or listeners'], ['natural', 'a podcast, a real call', 'listeners, afterwards']];
  return <Figure id="semo-sources">
    <Canvas label={rows.map(([a, b, c]) => `${a}: for example ${b}. The label comes from ${c}.`).join(' ')} height={222} max={260}>
      {E => <g>{rows.map(([name, how, who], i) => { const y = 6 + i * 74; return <g key={name}><T x={2} y={y + 9} a="start" c={ink.text} b>{name}</T><T x={2} y={y + 25} a="start">{how}</T>
        <L c={ink.bad} sw={2} p={[[6, y + 42], [28, y + 42]]} /><T x={34} y={y + 46} a="start" c={ink.bad}>{`label: ${who}`}</T>
        {i < 2 && <L plain c={ink.axis} sw={1} p={[[2, y + 58], [E - 2, y + 58]]} />}</g>; })}</g>}
    </Canvas>
  </Figure>;
}

export function PlaneFigure() {
  const points = [['angry', -0.62, 0.62, ink.bad], ['excited', 0.6, 0.66, ink.raised], ['sad', -0.58, -0.5, ink.usual], ['calm', 0.6, -0.56, ink.good]];
  return <Figure id="semo-plane">
    <Canvas label="A plane with valence from unpleasant on the left to pleasant on the right, and arousal from inactive at the bottom to activated at the top. Angry stands top left, excited top right, sad bottom left, calm bottom right. The places are illustrative." height={232} max={260}>
      {E => { const x = E / 2, y = 112, w = E / 2 - 8, h = 88; return <g><R x={x - w} y={y - h} w={2 * w} h={2 * h} c={ink.axis} r={0} />
        <L plain c={ink.axis} sw={1} p={[[x - w, y], [x + w, y]]} /><L plain c={ink.axis} sw={1} p={[[x, y - h], [x, y + h]]} />
        {points.map(([name, a, b, c]) => <g key={name}><Mark x={x + a * w} y={y - b * h} c={c} size={4.5} /><T x={x + a * w} y={y - b * h + 17} c={ink.text}>{name}</T></g>)}
        <T x={x} y={14} c={ink.muted}>activated</T><T x={x} y={y + h + 13} c={ink.muted}>inactive</T>
        <T x={x - w} y={y + h + 27} a="start" c={ink.muted}>unpleasant</T><T x={x + w} y={y + h + 27} a="end" c={ink.muted}>pleasant</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const CALLS = ['AAAAA', 'AAANN', 'AANNN', 'NNNNA', 'NNNNN', 'AANNO'];
const letters = { A: ink.raised, N: ink.usual, O: ink.other };
export function VotesFigure() {
  return <Figure id="semo-votes">
    <Canvas label={`Six invented calls with five votes each: ${CALLS.join(', ')}. The majority says A, A, N, N, N, and none for the last call, which is lost. The share of A is 1, 0.6, 0.4, 0.2, 0 and 0.4.`} height={184} max={280}>
      {E => { const x = 26, m = E - 84, q = E - 18; return <g><T x={x + 44} y={12} c={ink.muted}>five votes</T><T x={m} y={12} c={ink.muted}>majority</T><T x={q} y={12} c={ink.muted}>A</T>
        {CALLS.map((votes, i) => { const y = 33 + i * 27, count = [...votes].filter(v => v === 'A').length, winner = ['A', 'N'].find(v => [...votes].filter(u => u === v).length > 2);
          return <g key={votes}><T x={4} y={y + 3.6} c={ink.muted}>{i + 1}</T>{[...votes].map((v, j) => <g key={j}><C x={x + j * 22} y={y} r={9} c={letters[v]} /><T x={x + j * 22} y={y + 3.6} c={letters[v]} b>{v}</T></g>)}
            <T x={m} y={y + 3.6} c={winner ? letters[winner] : ink.bad} b>{winner ?? 'lost'}</T><T x={q} y={y + 3.6} c={ink.text}>{num(count / 5, 1)}</T></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'A: angry', c: letters.A }, { name: 'N: neutral', c: letters.N }, { name: 'O: other', c: letters.O }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function DistanceFigure() {
  const distances = [10, 20, 40];
  return <Figure id="semo-distance">
    <Canvas label="The same voice reaches a microphone at 10, 20 and 40 centimetres. Its level is 0, minus 6.0 and minus 12.0 decibels." height={150} max={290}>
      {E => { const x0 = 22, scale = (E - 62) / 40; return <g>{distances.map((d, i) => { const y = 22 + i * 44, x = x0 + d * scale; return <g key={d}>
        <C x={12} y={y} r={7} c={ink.signal} /><L plain c={ink.axis} sw={1.2} p={[[x0, y], [x - 5, y]]} />
        {list(3, k => { const r = 12 + k * 7; return x0 + r < x - 8 && <L key={k} plain c={ink.raised} sw={1.6 - 0.4 * k} p={list(13, j => { const a = (-28 + 56 * j / 12) * Math.PI / 180; return [12 + r * Math.cos(a), y + r * Math.sin(a)]; })} />; })}
        <R x={x - 4} y={y - 6} w={8} h={12} c={ink.good} fill={ink.fill} /><T x={d < 40 ? x + 10 : x + 5} y={d < 40 ? y + 3.6 : y + 21} a={d < 40 ? 'start' : 'end'} c={ink.text}>{`${d} cm: ${num(farther(10, d), 1)} dB`}</T></g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

const TOY = [4, 1, -3, -2, 2, 1, -2, -1, 4, 1, -3, -2, 2, 1, -2, -1];
export function SlideFigure() {
  const show = v => String(v).replace('-', '−'), lags = [4, 8];
  return <Figure id="semo-slide">
    {lags.map(lag => { const top = TOY.slice(lag), low = TOY.slice(0, 16 - lag), products = top.map((v, i) => v * low[i]), sum = products.reduce((a, b) => a + b, 0), n = 16 - lag;
      return <Canvas key={lag} label={`Shift ${lag}. The list from its number ${lag + 1} on, ${top.join(' ')}, stands above its beginning, ${low.join(' ')}. The products are ${products.join(', ')}, with the sum ${sum} over ${n} pairs, mean ${sum / n}.`} height={n > 8 ? 148 : 84} max={290}>
        {E => { const per = 8, w = Math.min(24, (E - 58) / per); return <g><T x={0} y={11} a="start" c={ink.text} b>{`lag ${lag}: ${sum} / ${n} = ${(sum / n).toFixed(2)}`}</T>
          {list(Math.ceil(n / per), k => { const y = 20 + k * 64, part = a => [a.slice(k * per, (k + 1) * per).map(show)]; return <g key={k}>
            <T x={0} y={y + 12} a="start" c={ink.usual}>list</T><T x={0} y={y + 29} a="start" c={ink.raised}>copy</T><T x={0} y={y + 47} a="start" c={ink.muted}>product</T>
            <Cells x={54} y={y} w={w} h={17} rows={part(top)} c={ink.usual} /><Cells x={54} y={y + 17} w={w} h={17} rows={part(low)} c={ink.raised} />
            {products.slice(k * per, (k + 1) * per).map((v, j) => <T key={j} x={54 + (j + 0.5) * w} y={y + 47} c={v < 0 ? ink.bad : ink.good}>{show(v)}</T>)}</g>; })}</g>; }}
      </Canvas>; })}
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function LadderFigure() {
  const own = [110, 220];
  return <Figure id="semo-ladder">
    <Canvas label="Two ladders in semitones. For the speaker with an own usual pitch of 110 hertz, 165 hertz lies 7.0 semitones above it. For the speaker with 220 hertz, the same 165 hertz lies 5.0 semitones below it." height={226} max={260}>
      {E => own.map((f, i) => { const x = E * (0.25 + 0.5 * i), y0 = 122, u = 9, d = semitones(165, f); return <g key={f}>
        <T x={x} y={12} c={ink.text} b>{`own ${f} Hz`}</T>
        {list(19, k => k - 9).map(k => <L key={k} plain c={k ? ink.axis : ink.usual} sw={k ? 1 : 2.4} p={[[x - (k % 3 ? 5 : 9), y0 - k * u], [x + (k % 3 ? 5 : 9), y0 - k * u]]} />)}
        <L plain c={ink.axis} sw={1} p={[[x, y0 - 9 * u], [x, y0 + 9 * u]]} />
        <L c={ink.raised} sw={2.4} p={[[x + 16, y0], [x + 16, y0 - d * u + (d > 0 ? 1 : -1)]]} /><Mark x={x} y={y0 - d * u} c={ink.raised} size={4.6} />
        <T x={x - 14} y={y0 + 3.6} a="end" c={ink.usual}>own</T><T x={x + 22} y={y0 - d * u / 2 + 3.6} a="start" c={ink.raised} b>{num(d, 1).replace(/^(\d)/, '+$1').replace(/^([+−]\d+)$/, '$1.0')}</T>
        <T x={x} y={221} c={ink.muted}>165 Hz</T></g>; })}
    </Canvas>
    <Key items={[{ name: 'the speaker’s own usual pitch', line: true, c: ink.usual }, { name: '165 Hz', c: ink.raised }]} />
    <p className="semo-caption-note">Each rung is one semitone.</p>
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function SplitFigure() {
  const panels = [['random clips', (s, t) => (s * 5 + t * 3) % 4 === 1], ['new speakers', s => s === 3], ['new sentences', (s, t) => t === 2]];
  return <Figure id="semo-split">
    {panels.map(([name, test]) => <Canvas key={name} label={`${name}: a grid of four speakers by four sentences. ${name === 'random clips' ? 'Test clips are scattered, so every speaker and every sentence is also in training.' : name === 'new speakers' ? 'All clips of the fourth speaker are test clips; every sentence is also in training.' : 'All clips of the third sentence are test clips; every speaker is also in training.'}`} height={106} max={236}>
      {E => { const x = 92, w = 30, y = 24; return <g><T x={0} y={11} a="start" c={ink.text} b>{name}</T><T x={x + 2 * w} y={11} c={ink.muted} a="start">sentences</T>
        {list(4, s => <g key={s}><T x={x - 8} y={y + s * 20 + 12} a="end" c={ink.muted}>{`speaker ${s + 1}`}</T>
          {list(4, t => { const isTest = test(s, t); return <g key={t}><R x={x + t * w} y={y + s * 20} w={w - 3} h={17} r={1} c={isTest ? ink.raised : ink.axis} fill={isTest ? ink.raised : ink.fill} o={isTest ? 0.9 : 1} />{isTest && <Mark x={x + t * w + (w - 3) / 2} y={y + s * 20 + 8.5} size={3} c={ink.ground} />}</g>; })}</g>)}</g>; }}
    </Canvas>)}
    <Key items={[{ name: 'filled, with a dot: test clip', c: ink.raised, shape: 'square' }, { name: 'dark: training clip', c: ink.axis, shape: 'square', hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function HabitFigure() {
  return <Figure id="semo-habit">
    {[0, 3, 6].map(size => <Canvas key={size} label={`Habit ${size} decibels, 20 speakers with 8 usual clips each. False flags per speaker without a baseline: ${habit[size].none.false.join(', ')}. With the own usual baseline: ${habit[size].usual.false.join(', ')}.`} height={118} max={300}>
      {E => { const w = (E - 24) / 20, row = (key, y, c) => { const v = [...habit[size][key].false].sort((a, b) => b - a), total = v.reduce((a, b) => a + b, 0); return <g>
          <L plain c={ink.axis} sw={1} p={[[24, y], [E, y]]} /><T x={18} y={y - 21} a="end" c={ink.muted}>8</T><T x={18} y={y + 1} a="end" c={ink.muted}>0</T>
          {v.map((n, i) => n > 0 && <R key={i} x={24 + i * w + 1} y={y - n * 3.4} w={w - 2} h={n * 3.4} c={c} fill={c} o={0.85} r={0} sw={0.6} />)}
          <T x={E} y={y - 31} a="end" c={c}>{`${key === 'none' ? 'no baseline' : 'own baseline'}: ${total} of 160`}</T></g>; };
        return <g><T x={0} y={11} a="start" c={ink.text} b>{size ? `${size} dB louder` : 'no habit'}</T>{row('none', 58, ink.bad)}{row('usual', 112, ink.good)}</g>; }}
    </Canvas>)}
    <p className="semo-caption-note">Each bar is one generated speaker, the most flagged first. Its height is the number of that speaker’s 8 usual clips that were wrongly marked raised.</p>
  </Figure>;
}


import { useId } from 'react';
import { C, Canvas, Cells, Figure, Key, L, Mark, R, T, ink, num, voiceInk } from './SdShared.jsx';
import { TEN, score } from '../../../data/speaker-voices-model.js';
import data from '../../../data/speaker-voices-data.json';

/* Static drawings of the speaker lesson, in reading order. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export function Axis({ x, y, w, from, to, ticks, name, digits = 2 }) {
  return <g><L plain c={ink.axis} sw={1} p={[[x, y], [x + w, y]]} />
    {ticks.map(v => { const px = x + (v - from) / (to - from) * w; return <g key={v}><L plain c={ink.axis} sw={1} p={[[px, y], [px, y + 3.5]]} /><T x={px} y={y + 14} c={ink.muted}>{num(v, digits)}</T></g>; })}
    {name && <T x={x + w / 2} y={y + 27} c={ink.muted}>{name}</T>}</g>;
}
/** Diagonal hatching, so that an error is readable without its colour. `lean` 1 or -1; `step` in pixels. */
export function Hatch({ id, c, lean = 1, step = 6 }) {
  return <pattern id={id} width={step} height={step} patternUnits="userSpaceOnUse" patternTransform={`rotate(${45 * lean})`}><rect width={step} height={step} fill={ink.ground} /><rect width={step / 2.4} height={step} fill={c} /></pattern>;
}

/* ------------------------------------------------------------ section 1 */

export function QuestionsFigure() {
  const wave = (x, y, c) => <g>{[4, 9, 6, 11, 5, 8, 3].map((h, i) => <L key={i} plain c={c} sw={2.4} p={[[x + i * 5, y - h], [x + i * 5, y + h]]} />)}</g>;
  const card = (x, y, name, c) => <g key={name}><R x={x} y={y} w={36} h={20} c={c} fill={ink.fill} /><T x={x + 18} y={y + 13.6} c={c}>{name}</T></g>;
  return <Figure id="spkv-questions">
    <Canvas label="Three questions. Verification compares one sound with one card, Ada. Identification compares one sound with a shelf of three cards, Ada, Ben and Cleo. Diarization takes a recording and marks when voice 1 and voice 2 speak, without any card." height={222} max={300}>
      {E => <g>
        <T x={0} y={12} a="start" c={ink.text} b>verification</T><T x={E} y={12} a="end" c={ink.muted}>is this Ada?</T>
        {wave(6, 34, ink.a)}<L p={[[50, 34], [92, 34]]} />{card(98, 24, 'Ada', ink.a)}<T x={E} y={38} a="end" c={ink.good}>yes or no</T>
        <T x={0} y={74} a="start" c={ink.text} b>identification</T><T x={E} y={74} a="end" c={ink.muted}>which of these?</T>
        {wave(6, 98, ink.b)}<L p={[[50, 98], [92, 98]]} />{card(98, 88, 'Ada', ink.a)}{card(138, 88, 'Ben', ink.b)}{card(178, 88, 'Cleo', ink.c)}<T x={98} y={123} a="start" c={ink.good}>Ben, or none</T>
        <T x={0} y={152} a="start" c={ink.text} b>diarization</T><T x={E} y={152} a="end" c={ink.muted}>who spoke when?</T>
        <T x={0} y={174} a="start" c={ink.a}>voice 1</T><T x={0} y={194} a="start" c={ink.b}>voice 2</T>
        {[[0, .3], [.55, .8]].map(([a, b]) => <R key={a} x={50 + a * (E - 52)} y={165} w={(b - a) * (E - 52)} h={12} c={ink.a} fill={ink.a} />)}
        {[[.27, .5], [.84, 1]].map(([a, b]) => <R key={a} x={50 + a * (E - 52)} y={185} w={(b - a) * (E - 52)} h={12} c={ink.b} fill={ink.b} />)}
        <L c={ink.axis} p={[[50, 206], [E, 206]]} /><T x={E} y={219} a="end" c={ink.muted}>time</T></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function PeaksFigure() {
  const rows = [['voice 1, “ee”', [270, 2290, 3010], ink.a], ['voice 2, “ee”', [297, 2519, 3311], ink.b], ['voice 1, “ah”', [730, 1090, 2440], ink.a]];
  return <Figure id="spkv-peaks">
    <Canvas label="Places of the first three formants on an axis with equal ratios. Voice 1 says ee: 270, 2290, 3010 hertz. Voice 2 has a throat ten percent shorter and says ee: 297, 2519, 3311, every peak moved right by the same distance. Voice 1 says ah: 730, 1090, 2440, a different pattern." height={182} max={330}>
      {E => { const px = f => 6 + Math.log(f / 200) / Math.log(4500 / 200) * (E - 12);
        return <g>{rows.map(([name, peaks, c], i) => { const y = 34 + i * 48; return <g key={name}>
          <T x={i < 2 ? px(400) : 0} y={y - 18} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />
          {peaks.map(f => <L key={f} plain close c={c} fill={c} o={0.55} sw={1.4} p={[[px(f) - 5, y], [px(f), y - 14], [px(f) + 5, y]]} />)}
          {i === 1 && rows[0][1].map(f => <L key={f} plain dash="2 3" c={ink.a} sw={1.2} p={[[px(f), y - 48], [px(f), y]]} />)}</g>; })}
          <Axis x={0} y={150} w={0} from={0} to={1} ticks={[]} />
          {[300, 1000, 3000].map(f => <T key={f} x={px(f)} y={152} c={ink.muted}>{f.toLocaleString('en-US')}</T>)}<T x={E / 2} y={170} c={ink.muted}>hertz, equal steps are equal ratios</T></g>; }}
    </Canvas>
  </Figure>;
}

export function SqueezeFigure() {
  return <Figure id="spkv-squeeze">
    <Canvas label="A table with two bands and three frames: band 1 holds 1, 3, 5 and band 2 holds 4, 4, 1. Over time, band 1 has mean 3 and spread 1.63, band 2 has mean 3 and spread 1.41. The four numbers together are the vector." height={150} max={300}>
      {E => <g>
        <T x={74} y={12} c={ink.muted}>3 frames</T><T x={E - 30} y={12} c={ink.muted}>the vector</T>
        <T x={0} y={36} a="start">band 1</T><T x={0} y={58} a="start">band 2</T>
        <Cells x={42} y={22} w={22} h={22} rows={[['1', '3', '5'], ['4', '4', '1']]} />
        <L p={[[114, 44], [E - 58, 44]]} /><T x={(114 + E - 62) / 2} y={37}>over time</T>
        <Cells x={E - 50} y={22} w={42} h={22} c={ink.good} rows={[['3'], ['3'], ['1.63'], ['1.41']]} />
        <T x={E - 56} y={81} a="end" c={ink.good}>means above,</T><T x={E - 56} y={99} a="end" c={ink.good}>spreads below</T>
        <T x={0} y={134} a="start" c={ink.muted}>300 frames give four numbers too</T></g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const CLIPS = [['A', 1, 2], ['A', 2, 8], ['B', 4, 3], ['B', 5, 9], ['C', 7, 1], ['C', 8, 7]];
export function WeighFigure() {
  const c = { A: ink.a, B: ink.b, C: ink.c }, shape = { A: 'circle', B: 'square', C: 'triangle' };
  return <Figure id="spkv-weigh">
    <Canvas label="Six clips of three voices, drawn twice at the same scale. Raw: the two clips of a voice are far apart from top to bottom, and the nearest neighbour is always another voice. After dividing by the spread within voices, clips of one voice lie close together and voices lie far apart from left to right." height={284} max={330}>
      {E => { const w = Math.min(E - 30, 226), s = w / 18;
        return <g>{[['as measured', 1, 1, 134], ['divided by the spread within voices: 0.5 and 3', 0.5, 3, 232]].map(([title, u, v, y], i) => <g key={title}>
          <T x={0} y={i ? 164 : 12} a="start" c={ink.text}>{E < 300 && i ? 'divided by 0.5 and by 3' : title}</T>
          <L plain c={ink.axis} sw={1} p={[[12, y - (i ? 50 : 96)], [12, y], [12 + w, y]]} />
          {['A', 'B', 'C'].map(n => { const [p, q] = CLIPS.filter(r => r[0] === n).map(([, a, b]) => [12 + a / u * s, y - b / v * s]); return <L key={n} plain c={c[n]} dash="3 3" sw={1.3} p={[p, q]} />; })}
          {CLIPS.map(([n, a, b], k) => <g key={k}><Mark x={12 + a / u * s} y={y - b / v * s} shape={shape[n]} c={c[n]} size={4} />{k % 2 === 1 && <T x={12 + a / u * s + 7} y={y - b / v * s - 3} a="start" c={c[n]}>{n}</T>}</g>)}
        </g>)}
        <T x={12} y={254} a="start" c={ink.muted}>to the right: measurement 1</T><T x={12} y={270} a="start" c={ink.muted}>up: measurement 2</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'voice A', shape: 'circle', c: ink.a }, { name: 'voice B', shape: 'square', c: ink.b }, { name: 'voice C', shape: 'triangle', c: ink.c }]} />
  </Figure>;
}

export function NetworkFigure() {
  const box = (x, y, w, h, c, lines) => <g><R x={x} y={y} w={w} h={h} c={c} fill={ink.fill} />{lines.map((t, i) => <T key={t} x={x + w / 2} y={y + h / 2 + 3.6 + (i - (lines.length - 1) / 2) * 13} c={i ? ink.muted : ink.text}>{t}</T>)}</g>;
  return <Figure id="spkv-network">
    <Canvas label="The network from top to bottom: a table of 40 bands and any number of frames; layers that look at 15 frames at a time, giving 128 numbers for each frame; mean and spread over time, 256 numbers; the vector of 64 numbers; and a last layer with one output for each of the 160 training voices. The last layer has a broken outline: it is used in training only." height={256} max={270}>
      {E => { const w = Math.min(E, 236), x = (E - w) / 2, m = E / 2;
        return <g>
          {box(x, 2, w, 32, ink.line, ['table', '40 bands × any frames'])}<L p={[[m, 34], [m, 46]]} />
          {box(x, 48, w, 32, ink.line, ['layers over time', '15 frames at a time → 128 numbers'])}<L p={[[m, 80], [m, 92]]} />
          {box(x, 94, w, 32, ink.line, ['mean and spread', '256 numbers, whatever the length'])}<L p={[[m, 126], [m, 138]]} />
          {box(x, 140, w, 32, ink.good, ['the vector', '64 numbers: this is kept'])}<L dash="4 3" p={[[m, 172], [m, 200]]} />
          <R x={x} y={202} w={w} h={32} c={ink.bad} dash="5 4" /><T x={m} y={215} c={ink.bad}>names</T><T x={m} y={228} c={ink.muted}>160 training voices</T>
          <T x={m} y={250} c={ink.bad}>used in training, then thrown away</T></g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const SAME = [0.86, 0.78, 0.71, 0.64, 0.40], OTHER = [0.66, 0.58, 0.44, 0.37, 0.33, 0.28, 0.22, 0.15, 0.09, 0.02];
export function LineFigure() {
  return <Figure id="spkv-line">
    <Canvas label="Fifteen scores on a line from 0 to 1. Five trials of the same person: 0.86, 0.78, 0.71, 0.64 and 0.40. Ten trials of different people: 0.66, 0.58, 0.44 and seven lower ones. A threshold at 0.50: one same-person trial lies below it, two others lie above it." height={136} max={330}>
      {E => { const px = v => 5 + v * (E - 10);
        return <g><R x={px(0.5)} y={16} w={E - px(0.5)} h={82} c="none" fill={ink.good} o={0.09} r={0} />
          <T x={0} y={28} a="start" c={ink.a}>same person</T><T x={0} y={72} a="start" c={ink.b}>different people</T>
          {SAME.map(v => <Mark key={v} x={px(v)} y={42} c={ink.a} hollow={v < 0.5} size={4.4} />)}
          {OTHER.map(v => <Mark key={v} x={px(v)} y={86} c={ink.b} shape="square" hollow={v < 0.5} size={4} />)}
          <L plain c={ink.good} sw={2} p={[[px(0.5), 14], [px(0.5), 100]]} /><T x={px(0.5)} y={10} c={ink.good}>threshold 0.50</T>
          <Axis x={5} y={102} w={E - 10} from={0} to={1} ticks={[0, 0.25, 0.5, 0.75, 1]} name="cosine" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'filled: accepted', shape: 'circle', c: ink.d }, { name: 'hollow: refused', shape: 'circle', c: ink.d, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function TreeFigure() {
  const order = [1, 2, 5, 3, 4], value = { 12: .8, 13: .3, 14: .2, 15: .6, 23: .2, 24: .1, 25: .7, 34: .75, 35: .35, 45: .25 };
  const at = (i, j) => (i === j ? '' : value[`${Math.min(i, j)}${Math.max(i, j)}`].toFixed(2));
  return <Figure id="spkv-tree">
    <Canvas label="The tree over pieces 1, 2, 5, 3, 4. Pieces 1 and 2 join at height 0.20, 3 and 4 at 0.25, piece 5 joins 1 and 2 at 0.35, and everything joins at 0.77. A cut at 0.5 leaves two groups: 1, 2, 5 and 3, 4. Below it stand the ten cosines between pieces, in the same order: high inside the groups, low between them." height={276} max={300}>
      {E => { const x0 = 30, w = (E - x0) / 5, px = k => x0 + (k + .5) * w, y = h => 128 - h * 130, a = px(.5), b = px(3.5), abc = (px(.5) + px(2)) / 2;
        return <g>
          {[0, .25, .5, .75].map(h => <T key={h} x={x0 - 5} y={y(h) + 3.6} a="end" c={ink.muted}>{num(h, 2)}</T>)}
          <L plain c={ink.a} sw={2} p={[[px(0), y(0)], [px(0), y(.2)], [px(1), y(.2)], [px(1), y(0)]]} />
          <L plain c={ink.a} sw={2} p={[[a, y(.2)], [a, y(.35)], [px(2), y(.35)], [px(2), y(0)]]} />
          <L plain c={ink.b} sw={2} p={[[px(3), y(0)], [px(3), y(.25)], [px(4), y(.25)], [px(4), y(0)]]} />
          <L plain c={ink.muted} sw={2} p={[[abc, y(.35)], [abc, y(.767)], [b, y(.767)], [b, y(.25)]]} />
          <L plain c={ink.good} dash="5 4" sw={2} p={[[x0, y(.5)], [E, y(.5)]]} /><T x={px(2) + 4} y={y(.5) - 5} c={ink.good}>cut</T>
          {order.map((n, k) => <T key={n} x={px(k)} y={143} c={k < 3 ? ink.a : ink.b} b>{String(n)}</T>)}
          {order.map((n, i) => <g key={n}><T x={x0 - 10} y={168 + i * 22} a="end" c={i < 3 ? ink.a : ink.b} b>{String(n)}</T>
            {order.map((m, j) => <g key={m}><R x={x0 + j * w} y={153 + i * 22} w={w} h={22} r={0} c={ink.axis} sw={1} fill={i !== j && (i < 3) === (j < 3) ? (i < 3 ? ink.a : ink.b) : ink.fill} o={i !== j && (i < 3) === (j < 3) ? 0.22 : 1} /><T x={px(j)} y={168 + i * 22}>{at(n, m)}</T></g>)}</g>)}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

const errors = [['missed', ink.d, 1], ['false', ink.bad, -1], ['confused', ink.good, 1]];
/** Truth, output and errors on one time axis. Shared with the lab. */
export function TenSeconds({ E, result, output, tolerance, id }) {
  const x0 = 4, to = 11, px = t => x0 + t / to * (E - x0), row = { A: 30, B: 48, 1: 88, 2: 106 }, c = { A: ink.a, B: ink.b, 1: ink.a, 2: ink.b };
  return <g><defs>{errors.map(([name, color, lean], i) => <Hatch key={name} id={`${id}-${name}`} c={color} lean={lean} step={5 + i * 3} />)}</defs>
    <T x={0} y={20} a="start" c={ink.muted}>truth</T><T x={0} y={78} a="start" c={ink.muted}>output</T>
    {[...TEN.truth, ...output].map(([a, b, n], i) => <g key={i}><R x={px(a)} y={row[n]} w={px(b) - px(a)} h={14} c={c[n]} fill={c[n]} o={0.3} r={1} /><T x={(px(a) + px(b)) / 2} y={row[n] + 10.8} c={ink.text}>{px(b) - px(a) > 9 ? String(n) : ''}</T></g>)}
    <T x={0} y={138} a="start" c={ink.muted}>errors</T>
    {result.spans.filter(s => s.kept).flatMap((s, i) => errors.map(([name]) => s[name] > 0 && <R key={`${i}${name}`} x={px(s.from)} y={144} w={px(s.to) - px(s.from)} h={14} r={0} c={errors.find(e => e[0] === name)[1]} fill={`url(#${id}-${name})`} sw={1} />))}
    {tolerance > 0 && result.spans.filter(s => !s.kept).map((s, i) => <R key={i} x={px(Math.max(0, s.from))} y={26} w={px(s.to) - px(Math.max(0, s.from))} h={134} r={0} c="none" fill={ink.neutral} o={0.28} />)}
    <Axis x={x0} y={162} w={E - x0} from={0} to={to} ticks={[0, 2, 4, 6, 8, 10]} name="seconds" /></g>;
}
export function ErrorKey({ tolerance = 0, id }) {
  return <ul className="spkv-key">{errors.map(([name, color, lean], i) => <li key={name}><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><defs><Hatch id={`${id}-k-${name}`} c={color} lean={lean} step={5 + i * 3} /></defs><rect x="1" y="1" width="24" height="12" fill={`url(#${id}-k-${name})`} stroke={color} /></svg><span>{name}</span></li>)}
    {tolerance > 0 && <li><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true"><rect width="26" height="14" fill={ink.neutral} fillOpacity=".28" /></svg><span>not scored</span></li>}</ul>;
}
export function StripsFigure() {
  const id = useId().replace(/:/g, ''), output = TEN.output(6);
  return <Figure id="spkv-strips">
    <Canvas label="Truth: A speaks from 0 to 4 and from 8 to 10 seconds, B from 3.5 to 7. Output: 1 from 0 to 3.5, 2 from 3.5 to 6, 1 from 6 to 7 and from 8 to 10.5. Errors: missed from 3.5 to 4, confused from 6 to 7, false from 10 to 10.5." height={192} max={340}>
      {E => <TenSeconds E={E} result={score(TEN.truth, output)} output={output} tolerance={0} id={id} />}
    </Canvas><ErrorKey id={id} />
  </Figure>;
}

export function RecordingsFigure() {
  const id = useId().replace(/:/g, ''), rows = [...data.recordings].sort((a, b) => b.missed + b.false + b.confused - a.missed - a.false - a.confused), top = Math.max(50, 10 * Math.ceil((rows[0].missed + rows[0].false + rows[0].confused) / 10));
  return <Figure id="spkv-recordings">
    <Canvas label={`Diarization error of 36 generated test conversations, from the worst to the best, network seed 0, number of voices unknown. The worst has ${num(rows[0].missed + rows[0].false + rows[0].confused, 0)} percent, the middle one about ${num(data.middle, 0)} percent. Every bar has a similar missed part; the confused part differs greatly.`} height={186} max={360}>
      {E => { const x0 = 24, w = (E - x0) / 36, y = v => 136 - v / top * 120;
        return <g><defs>{errors.map(([name, color, lean], i) => <Hatch key={name} id={`${id}-${name}`} c={color} lean={lean} step={5 + i * 3} />)}</defs>
          {[0, 20, 40, 60, 80].filter(v => v <= top).map(v => <g key={v}><L plain c={ink.faint} sw={1} p={[[x0, y(v)], [E, y(v)]]} /><T x={x0 - 4} y={y(v) + 3.6} a="end" c={ink.muted}>{String(v)}</T></g>)}
          {rows.map((r, i) => { let base = 0; return <g key={i}>{errors.map(([name, color]) => { const from = base; base += r[name]; return r[name] > 0 && <R key={name} x={x0 + i * w + 0.6} y={y(base)} w={w - 1.2} h={y(from) - y(base)} r={0} c={color} sw={0.8} fill={`url(#${id}-${name})`} />; })}<Mark x={x0 + (i + .5) * w} y={144} c={voiceInk[r.voices - 2]} shape={['circle', 'square', 'triangle'][r.voices - 2]} size={Math.min(3, w / 2.6)} /></g>; })}
          <T x={x0} y={164} a="start" c={ink.muted}>one bar for each recording</T><T x={0} y={10} a="start" c={ink.muted}>DER, %</T></g>; }}
    </Canvas><ErrorKey id={id} />
    <Key items={[2, 3, 4].map((n, i) => ({ name: `${n} voices`, shape: ['circle', 'square', 'triangle'][i], c: voiceInk[i] }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function OverlapFigure() {
  const rows = [['label for a moment', [['A', 'A', 'B', 'B']]], ['yes or no for each voice', [['1', '1', '0', '0'], ['0', '1', '1', '0']]]];
  return <Figure id="spkv-overlap">
    <Canvas label="Four steps of time; in step 2 two people speak. With one label for each step the output is A, A, B, silence, so one voice is missing in step 2. With a yes or no for each voice, the row of A is 1, 1, 0, 0 and the row of B is 0, 1, 1, 0: both are marked in step 2." height={196} max={280}>
      {E => { const x0 = 44, w = (E - x0) / 4;
        return <g><R x={x0 + w} y={16} w={w} h={176} r={0} c="none" fill={ink.good} o={0.1} />
          <T x={0} y={12} a="start" c={ink.muted}>truth</T>{[[0, 2, 'A', ink.a, 18], [1, 3, 'B', ink.b, 36]].map(([a, b, n, c, y]) => <g key={n}><R x={x0 + a * w} y={y} w={(b - a) * w} h={14} c={c} fill={c} o={0.3} /><T x={x0 + (a + b) / 2 * w} y={y + 10.8}>{n}</T></g>)}
          <T x={0} y={76} a="start" c={ink.muted}>one label for each step</T><Cells x={x0} y={82} w={w} h={20} rows={[['A', 'A', 'B', '–']]} />
          <T x={0} y={130} a="start" c={ink.muted}>{rows[1][0]}</T><T x={x0 - 8} y={150} a="end" c={ink.a}>A</T><T x={x0 - 8} y={170} a="end" c={ink.b}>B</T><Cells x={x0} y={136} w={w} h={20} rows={rows[1][1]} />
          <T x={x0 + 1.5 * w} y={188} c={ink.good}>both</T></g>; }}
    </Canvas>
  </Figure>;
}

import { C, Canvas, Figure, Key, L, Mark, Photo, R, T, fixed, ink, num } from './SslvShared.jsx';
import { Button } from './SslvLabs.jsx';
import { AGREE_LOSS, DIAL, FEATURES, FEW, FLOORS, PHOTOGRAPHS, REACHES } from '../../../data/ssl-views-results.js';

/* Drawings of the lesson on views and representation evaluation. Every one fits the narrowest column (236 units). */

const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });

/* ------------------------------------------------ three people, one tin */
export function PeopleFigure() {
  const twin = PHOTOGRAPHS.map((p, i) => PHOTOGRAPHS.some((q, j) => i !== j && p.button === q.button));
  return <Figure id="people"><Canvas max={300} height={150} label={`Five photographs of buttons and what each person wants to know. ${PHOTOGRAPHS.map((p, i) => `Photograph ${i + 1}: ${p.four ? 4 : 2} holes, ${p.blue ? 'blue' : 'amber'}${twin[i] ? ', the same button as another one here' : ''}`).join('. ')}.`}>
    {E => { const w = E / 5, x = i => (i + 0.5) * w; return <g>
      {PHOTOGRAPHS.map((p, i) => <Photo key={i} x={x(i) - 21} y={2} size={42} src={p.src} />)}
      {[['operator: how many holes?', p => [p.four ? '4' : '2', ink.text]], ['dyer: which colour?', p => [p.blue ? 'blue' : 'amber', p.blue ? ink.blue : ink.amber]]].map(([who, what], r) => { const y = 60 + r * 32; return <g key={who}>
        <T x={3} y={y} a="start" c={ink.muted}>{who}</T>{PHOTOGRAPHS.map((p, i) => { const [text, c] = what(p); return <T key={i} x={x(i)} y={y + 13} c={c} b>{text}</T>; })}</g>; })}
      <T x={3} y={124} a="start" c={ink.muted}>coat owner: is it the same button?</T>
      {PHOTOGRAPHS.map((p, i) => (twin[i] ? <T key={i} x={x(i)} y={138} c={ink.text} b>same</T> : <T key={i} x={x(i)} y={138} c={ink.neutral}>other</T>))}</g>; }}
  </Canvas></Figure>;
}

export function EncoderFigure() {
  const top = Math.max(...FEATURES.map(Math.abs));
  return <Figure id="encoder"><Canvas max={320} height={128} label="A photograph of 16 by 16 pixels with three colours, 768 numbers, goes through an encoder f and becomes a row of 32 numbers, h. A simple reader gives the answer: four holes.">
    {E => { const gap = (E - 236) / 3, a = 4, b = 74 + gap, c = 138 + 2 * gap, d = 182 + 3 * gap, mid = 56; return <g>
      <Photo x={a} y={mid - 24} size={48} src={PHOTOGRAPHS[1].src} /><T x={a + 24} y={96}>x</T><T x={2} y={110} a="start" c={ink.muted}>768 numbers</T>
      <L p={[[a + 52, mid], [b - 3, mid]]} />
      <L plain close c={ink.neutral} fill={ink.fill} p={[[b, mid - 36], [b + 38, mid - 18], [b + 38, mid + 18], [b, mid + 36]]} /><T x={b + 18} y={mid + 4} c={ink.text} b>f</T><T x={b + 19} y={mid - 42}>encoder</T>
      <L p={[[b + 41, mid], [c - 3, mid]]} />
      {FEATURES.map((v, i) => <R key={i} x={c + (i % 2) * 9} y={mid - 40 + Math.floor(i / 2) * 5} w={9} h={5} c={ink.axis} fill={v < 0 ? ink.muted : ink.text} o={0.08 + 0.85 * Math.abs(v) / top} r={0} sw={0.6} />)}
      <T x={c + 9} y={mid + 54}>h</T><T x={c + 9} y={mid + 68} c={ink.muted}>32 numbers</T>
      <L p={[[c + 21, mid], [d - 3, mid]]} /><R x={d} y={mid - 14} w={50} h={28} c={ink.neutral} fill={ink.fill} /><T x={d + 25} y={mid + 4} c={ink.text}>reader</T>
      <L p={[[d + 25, mid - 17], [d + 25, 26]]} /><T x={d + 25} y={19} c={ink.text} b>4 holes</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ a ring by hand */
const RINGS = [['two', 90, [0, 0, 1, 0, 0, 0, 1, 0]], ['two', 0, [1, 0, 0, 0, 1, 0, 0, 0]], ['four', 45, [0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0]]];
export function RingFigure() {
  return <Figure id="ring"><Canvas max={300} height={190} label="Three rows of eight numbers read on a ring. A button with two holes after a quarter turn: 0 0 1 0 0 0 1 0. The same button before: 1 0 0 0 1 0 0 0. A button with four holes: a half at every second place. The distance between the first two rows is 2, between the last two it is 1.">
    {E => { const x0 = 58, w = (E - x0 - 4) / 8; return <g>
      {RINGS.map(([holes, turn, row], i) => { const y = 27 + i * 68; return <g key={i}>
        <Button x={27} y={y} r={22} hue={0} holes={holes} turn={turn} />
        {row.map((v, k) => { const a = k * Math.PI / 4; return <g key={k}><C x={27 + 7.9 * Math.cos(a)} y={y + 7.9 * Math.sin(a)} r={1.7} c={ink.text} fill="none" sw={1} />
          <R x={x0 + k * w} y={y - 10} w={w} h={20} c={ink.line} fill={ink.text} o={v * 0.35} r={0} /><T x={x0 + (k + 0.5) * w} y={y + 4} c={ink.text}>{num(v, 1).replace('0.', '.')}</T></g>; })}
      </g>; })}
      {[['the same button: distance 2', 61], ['another button: distance 1', 129]].map(([text, y]) => <T key={text} x={x0 + 4 * w} y={y + 4} c={ink.text} b>{text}</T>)}</g>; }}
  </Canvas><p className="sslv-caption-note">Eight small circles mark the places where the darkness is read, starting on the right and going round clockwise. Two holes give 1 each, four smaller holes 0.5 each, so both buttons have the same total darkness.</p></Figure>;
}

/* ------------------------------------------------ the ruler */
export function TraysFigure() {
  const trays = [['pretraining data', '1,000 buttons, 2 photos each', 'no labels', 2, null], ['probe training data', '500 buttons, 4 photos each', 'labels for the reader', 4, 'L'], ['validation data', '300 buttons, 2 photos each', 'labels; choose the penalty', 2, 'L'], ['test data', '500 buttons, 4 photos each', 'labels; asked at the end', 4, '?']];
  return <Figure id="trays"><Canvas max={330} height={212} label="Four separate trays. Pretraining data: 1,000 buttons with two photographs each and no labels. Probe training data: 500 buttons with four photographs each and labels. Validation data: 300 buttons with two photographs each. Test data: 500 buttons with four photographs each. All photographs of one button lie in the same tray.">
    {E => trays.map(([name, count, use, shots, mark], i) => { const y = 2 + i * 53; return <g key={name}>
      <R x={2} y={y} w={E - 4} h={47} c={mark === '?' ? ink.text : ink.line} sw={mark === '?' ? 2.2 : 1.4} dash={mark ? undefined : '4 3'} r={3} />
      {[0, 1].map(b => <g key={b}>{Array.from({ length: shots }, (_, k) => <R key={k} x={8 + b * 25 + (k % 2) * 11} y={y + (shots === 2 ? 18 : 12) + Math.floor(k / 2) * 11} w={9} h={9} c={ink.neutral} fill={b ? ink.neutral : ink.ground} o={0.75} r={1} />)}</g>)}
      <T x={61} y={y + 13} a="start" c={ink.text} b>{name}</T><T x={61} y={y + 27} a="start">{count}</T><T x={61} y={y + 41} a="start" c={ink.muted}>{use}</T></g>; })}
  </Canvas><p className="sslv-caption-note">Each small group of squares stands for one button with all its photographs. A group is never divided between trays.</p></Figure>;
}

export function LineFigure() {
  const rows = [[0.1, 0], [0.3, 0], [0.7, 1], [0.9, 1]];
  return <Figure id="line"><Canvas max={300} height={156} label="Four labelled buttons on a number line. Feature values 0.1 and 0.3 have two holes, written as 0; 0.7 and 0.9 have four holes, written as 1. Least squares gives a line with slope 1.5, a penalty of 0.4 a line with slope 0.75. Both cross one half at 0.5, the cut.">
    {E => { const b = plot({ x0: 34, x1: E - 8, y0: 14, y1: 108, xs: [0, 1], ys: [-0.25, 1.25] }), line = (m, o) => <L plain {...o} p={[[b.x(0), b.y(0.5 - m / 2)], [b.x(1), b.y(0.5 + m / 2)]]} />; return <g>
      <L plain c={ink.axis} p={[[34, 112], [E - 8, 112]]} />
      {[[1, '1'], [0, '0']].map(([v, name]) => <g key={v}><L plain c={ink.axis} dash="1 4" p={[[34, b.y(v)], [E - 8, b.y(v)]]} /><T x={30} y={b.y(v) + 3.6} a="end">{name}</T></g>)}
      {line(1.5, { c: ink.text, sw: 2 })}{line(0.75, { c: ink.neutral, sw: 2, dash: '6 3' })}
      <L plain c={ink.muted} dash="2 3" p={[[b.x(0.5), 18], [b.x(0.5), 112]]} /><T x={b.x(0.5)} y={12} c={ink.text}>cut</T><T x={2} y={12} a="start">target</T>
      {rows.map(([x, y]) => <Mark key={x} x={b.x(x)} y={b.y(y)} shape={y ? 'square' : 'circle'} c={ink.text} size={4} />)}
      {[0, 0.5, 1].map(v => <T key={v} x={b.x(v) - (v - 0.5) * 6} y={125}>{num(v, 1)}</T>)}<T x={(34 + E - 8) / 2} y={141}>one feature of h</T></g>; }}
  </Canvas><Key items={[{ name: 'two holes, target 0', shape: 'circle', c: ink.text }, { name: 'four holes, target 1', shape: 'square', c: ink.text }, { name: 'no penalty, slope 1.5', line: true, c: ink.text }, { name: 'penalty 0.4, slope 0.75', line: true, dash: '6 3', c: ink.neutral }]} /></Figure>;
}

/* ------------------------------------------------ results */
function Dots({ b, x, values, width = 13 }) {
  return <g>{values.map((v, i) => <C key={i} x={x + (i - (values.length - 1) / 2) * width / values.length} y={b.y(v)} r={1.7} c={ink.neutral} fill={ink.neutral} sw={0.5} />)}<L plain sw={2.6} c={ink.text} p={[[x - width * 0.62, b.y(mean(values))], [x + width * 0.62, b.y(mean(values))]]} /></g>;
}
export function DialFigure() {
  const panels = [['operator: holes, share right', 'holes few', [0.4, 1], [0.5, 1], [['untrained', FLOORS.untrained]]], ['dyer: colour, share right', 'family few', [0.4, 1], [0.5, 1], [['ring', FLOORS['ring waves']]]], ['coat owner: share with twin first', 'twin', [0, 0.6], [0, 0.5], [['untrained', FLOORS.untrained]]]];
  return <Figure id="dial-results"><Canvas max={330} height={337} label={panels.map(([name, key]) => `${name}: ${REACHES.map(r => `reach ${r} gives ${fixed(mean(DIAL[key][r]), 2)}`).join(', ')}.`).join(' ')}>
    {E => panels.map(([name, key, ys, ticks, floors], i) => { const y0 = 25 + i * 100, b = plot({ x0: 48, x1: E - 18, y0, y1: y0 + 68, xs: [0, 5], ys }); return <g key={key}>
      <T x={2} y={y0 - 12} a="start" c={ink.text} b>{name}</T>
      {ticks.map(v => <g key={v}><T x={30} y={b.y(v) + 3.6} a="end">{num(v, 1)}</T><L plain c={ink.axis} dash="1 4" p={[[34, b.y(v)], [E - 4, b.y(v)]]} /></g>)}
      {floors.map(([n, f]) => <L key={n} plain c={ink.muted} sw={1.6} dash="5 3" p={[[34, b.y(f[key])], [E - 4, b.y(f[key])]]} />)}
      {REACHES.map((r, k) => <g key={r}><Dots b={b} x={b.x(k)} values={DIAL[key][r]} width={18} />{i === 2 && <T x={b.x(k)} y={y0 + 84}>{r}</T>}</g>)}
      {i === 2 && <T x={(34 + E) / 2} y={y0 + 99}>colour turned by up to (degrees)</T>}</g>; })}
  </Canvas><Key items={[{ name: 'one tin, one training', shape: 'circle', c: ink.neutral }, { name: 'mean of ten', line: true, c: ink.text }, { name: 'without training (for the dyer: the best rule that sees no colour)', line: true, dash: '5 3', c: ink.muted }]} /></Figure>;
}

export function RivalFigure() {
  const rows = [['probe on views', 'probe'], ['labels only, first try', 'scratch first try'], ['labels only, searched', 'scratch searched'], ['views, then tuned', 'tuned searched'], ['hand-made ring', 'ring waves']];
  return <Figure id="rival"><Canvas max={330} height={206} label={`Share of photographs with the right number of holes from 8 labelled buttons of each kind. ${rows.map(([n, k]) => `${n}: ${fixed(mean(FEW[k]), 2)}`).join('. ')}.`}>
    {E => { const X = v => 8 + (v - 0.4) / 0.6 * (E - 46); return <g>
      {[0.5, 0.75, 1].map(v => <g key={v}>{rows.map((_, i) => <L key={i} plain dash="1 3" c={ink.axis} p={[[X(v), 18 + i * 34], [X(v), 35 + i * 34]]} />)}<T x={X(v)} y={188}>{num(v, 2)}</T></g>)}
      {rows.map(([name, key], i) => { const y = 14 + i * 34, m = mean(FEW[key]); return <g key={key}><T x={3} y={y} a="start" c={ink.text}>{name}</T>
        {FEW[key].map((v, k) => <C key={k} x={X(v)} y={y + 9 + (k % 3) * 3.4} r={1.7} c={ink.neutral} fill={ink.neutral} sw={0.5} />)}
        <L plain sw={2.8} c={ink.text} p={[[X(m), y + 5], [X(m), y + 20]]} /><T x={E - 2} y={y + 16} a="end" c={ink.text} b>{fixed(m, 2)}</T></g>; })}
      <T x={E / 2} y={203}>share right, 8 labels of each kind</T></g>; }}
  </Canvas><Key items={[{ name: 'one tin, mean of two draws of labels', shape: 'circle', c: ink.neutral }, { name: 'mean of ten tins', line: true, c: ink.text }]} /></Figure>;
}

export function CollapseFigure() {
  const low = -14, lg = v => (v > 0 ? Math.max(low + 1, Math.log10(v)) : low);
  return <Figure id="agree"><Canvas max={330} height={162} label="Loss over 800 steps for ten trainings that ask only for agreement. With the usual ReLU the loss drops to exactly 0 early in most trainings and stays there. With a leaky ReLU it falls slowly and does not reach 0.">
    {E => { const n = AGREE_LOSS.plain[0].length, b = plot({ x0: 46, x1: E - 8, y0: 24, y1: 124, xs: [0, n - 1], ys: [low, 0] }); return <g>
      {[[0, '1'], [-4, '.0001'], [-8, '1e−8'], [low, '0']].map(([v, name]) => <g key={v}><T x={42} y={b.y(v) + 3.6} a="end">{name}</T><L plain c={ink.axis} dash="1 4" p={[[46, b.y(v)], [E - 8, b.y(v)]]} /></g>)}
      {AGREE_LOSS.leaky.map((row, i) => <L key={`l${i}`} plain sw={1.3} dash="4 2" c={ink.neutral} p={row.map((v, k) => [b.x(k), b.y(lg(v))])} />)}
      {AGREE_LOSS.plain.map((row, i) => <L key={`p${i}`} plain sw={1.8} c={ink.text} p={row.map((v, k) => [b.x(k), b.y(lg(v))])} />)}
      <T x={2} y={11} a="start">loss, by factors of 10,000</T><T x={46} y={141} a="start">0</T><T x={E - 8} y={141} a="end">800</T><T x={(38 + E) / 2} y={156}>training step</T></g>; }}
  </Canvas><Key items={[{ name: 'head with a ReLU', line: true, c: ink.text }, { name: 'head with a leaky ReLU', line: true, dash: '4 2', c: ink.neutral }]} /></Figure>;
}

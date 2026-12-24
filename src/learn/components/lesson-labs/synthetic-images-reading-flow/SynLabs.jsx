import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider, FlowChoice } from '../LessonFlow.jsx';
import { Canvas, Digit, Key, L, Mark, Pick, Pixels, R, T, ink, num } from './SynShared.jsx';
import { blend, boxOf, countsOf, inkOf, nearest } from '../../../data/synthetic-images-model.js';
import data from '../../../data/synthetic-images-strokes.json';
import widths from '../../../data/synthetic-images-ranges.json';

/* Labs of the lesson on made training pictures. The first and third compute in the page; the second shows a saved run. */

/* ------------------------------------------------------------ section 1: draw and measure */

export function DrawLab() {
  const [way, setWay] = useState(data.ways.findIndex(w => w.name === '7, with a bar')), [lean, setLean] = useState(0), [pen, setPen] = useState(5);
  const { digit, strokes } = data.ways[way], pixels = inkOf(strokes, { lean, pen, width: 22 }), counts = countsOf(pixels), box = boxOf(pixels);
  const close = nearest(counts, data.look.x), read = data.look.y[close], ink32 = counts.reduce((a, b) => a + b, 0);
  return <FlowLab id="syn-draw" label="When does the drawing stop showing its label?">
    <Canvas label={`The digit ${digit} as 32 by 32 pixels with its box, as 8 by 8 counts, and the nearest real digit, a ${read}.`} height={100} max={280}>
      {E => { const w = 72, gap = (E - 3 * w) / 2, at = [0, w + gap, 2 * (w + gap)], s = w / 32;
        return <g>
          <T x={at[0]} y={11} a="start" c={ink.made}>drawn</T><T x={at[1]} y={11} a="start" c={ink.made}>counted</T><T x={at[2]} y={11} a="start" c={ink.real}>like real</T>
          <Pixels rows={pixels} x={at[0]} y={18} w={w} c={ink.line} />
          <R x={at[0] + box[0] * s} y={18 + box[1] * s} w={(box[2] - box[0]) * s} h={(box[3] - box[1]) * s} c={ink.made} sw={2} r={0} />
          <Digit counts={counts} x={at[1]} y={18} w={w} c={ink.made} sw={2} />
          <Digit counts={data.look.x[close]} x={at[2]} y={18} w={w} c={ink.real} sw={2} /></g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Digit and way of writing it" options={data.ways.map((w, i) => [String(i), w.name])} value={String(way)} onChange={v => setWay(Number(v))} />
      <FlowSlider name="Lean" value={lean} min={-0.9} max={0.9} step={0.1} onChange={v => setLean(Number(v.toFixed(1)))} format={v => (Math.abs(v) < 0.05 ? '0, as written' : `${num(v, 1)}, top to the ${v > 0 ? 'left' : 'right'}`)} />
      <FlowSlider name="Pen width, pixels" value={pen} min={1.5} max={9} step={0.5} onChange={setPen} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>The record says <strong>{digit}</strong>. The most similar of 50 real digits is a <strong>{read}</strong>{read === digit ? '.' : `. Would you still read a ${digit}?`} Label box [{box.join(', ')}], {ink32} ink pixels.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 2: width of the ranges */

export function RangeLab() {
  const [step, setStep] = useState(2), now = widths.ranges[step];
  const missed = widths.y.map((label, i) => now.answers.filter(a => a[i] !== label).length), often = missed.filter(n => n >= 3).length;
  return <FlowLab id="syn-range" label="Which range covers real digits without breaking labels?">
    <Canvas label={`Twenty drawings with ranges set to ${now.name}, and the 50 real digits; ${often} of them are misnamed in at least three of five sets.`} height={E => { const w = E / 10; return 18 + 2 * w + 24 + 5 * w + 4; }} max={300}>
      {E => { const w = E / 10, y = 18 + 2 * w + 22;
        return <g><T x={0} y={11} a="start" c={ink.made}>drawn, two of each digit</T>
          {now.sample.map((c, i) => <Digit key={i} counts={c} x={(i % 10) * w + 1.2} y={18 + Math.floor(i / 10) * w} w={w - 2.4} c={ink.made} sw={1} />)}
          <T x={0} y={y - 6} a="start" c={ink.real}>real, five of each digit</T>
          {widths.x.map((c, i) => <Digit key={i} counts={c} x={Math.floor(i / 5) * w + 1.2} y={y + (i % 5) * w} w={w - 2.4} c={missed[i] >= 3 ? ink.bad : ink.real} sw={missed[i] >= 3 ? 2.6 : 1} />)}
          {missed.map((n, i) => n >= 3 && <L key={i} plain c={ink.bad} sw={2.2} p={[[Math.floor(i / 5) * w + 2, y + (i % 5) * w + w - 3], [(Math.floor(i / 5) + 1) * w - 2, y + (i % 5) * w + 0.8]]} />)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Ranges" value={step} min={0} max={4} step={1} onChange={setStep} format={v => widths.ranges[v].name} /></FlowControls>
    <FlowReadout>Real digits given the right name by the nearest of 500 drawings, in five sets of drawings: <strong>{now.right.join(', ')}</strong> of 50. Struck through: the {often} digits misnamed in at least three of the five sets.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: how much made data */

const TOP = 0.1;
export function ShareLab() {
  const [w, setW] = useState(0.5), [gap, setGap] = useState(0.3), [n, setN] = useState(10);
  const now = blend(w, gap, n), alone = now.v, points = Array.from({ length: 101 }, (_, i) => i / 100);
  const same = Math.abs(now.error - alone) < 5e-5;
  return <FlowLab id="syn-share" label="At which share does made data help, and where does it begin to harm?">
    <Canvas label={`Error against the share of drawn data. At share ${num(w, 2)} the error is ${num(now.error, 4)}, with real data alone ${num(alone, 4)}, lowest ${num(now.least, 4)} at share ${num(now.best, 2)}.`} height={164} max={320}>
      {E => { const x0 = 30, W = E - x0 - 8, y0 = 132, H = 114, X = v => x0 + v * W, Y = v => y0 - v / TOP * H, line = f => points.map(p => [X(p), Y(f(blend(p, gap, n)))]);
        return <g>
          {[0, 0.05, 0.1].map(v => <g key={v}><L plain c="#2c2a26" sw={1} p={[[x0, Y(v)], [x0 + W, Y(v)]]} /><T x={x0 - 4} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.axis} p={[[x0, y0 - H], [x0, y0], [x0 + W, y0]]} />
          {[0, 0.5, 1].map(v => <T key={v} x={X(v)} y={y0 + 12} c={ink.muted}>{v}</T>)}
          <T x={x0 + W / 2} y={y0 + 26} c={ink.neutral}>share of drawn data w</T>
          <L plain c={ink.real} sw={1.8} dash="6 4" p={[[x0, Y(alone)], [x0 + W, Y(alone)]]} />
          <L plain c={ink.made} sw={1.8} dash="2 3" p={line(e => e.fromGap)} />
          <L plain c={ink.chance} sw={1.8} dash="2 3" p={line(e => e.fromChance)} />
          <L plain c={ink.text} sw={2.4} p={line(e => e.error)} />
          <Mark x={X(now.best)} y={Y(now.least)} shape="diamond" c={ink.text} hollow size={4.4} />
          <Mark x={X(w)} y={Y(now.error)} c={ink.text} size={4.6} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Share of drawn data" value={w} min={0} max={1} step={0.01} onChange={v => setW(Number(v.toFixed(2)))} format={v => num(v, 2)} />
      <FlowSlider name="Gap between program and people" value={gap} min={0} max={0.3} step={0.05} onChange={v => setGap(Number(v.toFixed(2)))} format={v => num(v, 2)} />
      <FlowChoice label="Real 7s" options={[[10, '10'], [50, '50'], [200, '200']]} value={n} onChange={setN} />
    </FlowControls>
    <FlowReadout>Error {num(now.error, 4)}; real data alone {num(alone, 4)}: <strong>{same ? 'no difference' : now.error < alone ? 'drawn data helps' : 'drawn data harms'}</strong>. Best share {num(now.best, 2)}. {now.even >= 1 ? 'No share harms.' : `Harm begins above ${num(now.even, 2)}.`}</FlowReadout>
    <Key items={[{ name: 'whole error at your share', shape: 'circle', c: ink.text }, { name: 'lowest possible', shape: 'diamond', c: ink.text, hollow: true }, { name: 'part from the gap', line: true, c: ink.made, dash: '2 3' }, { name: 'part from chance', line: true, c: ink.chance, dash: '2 3' }, { name: 'real data alone', line: true, c: ink.real, dash: '6 4' }]} />
  </FlowLab>;
}


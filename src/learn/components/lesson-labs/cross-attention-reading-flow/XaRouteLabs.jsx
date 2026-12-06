import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, L, Mark, R, T, hues, ink, num } from './XaShared.jsx';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const texts = ['ask 1', 'ans 1', 'ask 2', 'ans 2'];
const arc = (x1, x2, y, h) => Array.from({ length: 25 }, (_, i) => { const t = Math.PI * i / 24; return [(x1 + x2) / 2 - (x2 - x1) / 2 * Math.cos(t), y - h * Math.sin(t)]; });

export function ArrivalLab() {
  const [after, setAfter] = useState([0, 2]), [policy, setPolicy] = useState('recent');
  const order = []; for (let i = 0; i <= 4; i++) { after.forEach((a, k) => a === i && order.push(['img A', 'img B'][k])); if (i < 4) order.push(texts[i]); }
  const reads = order.map((name, i) => (name.startsWith('img') ? null : order.slice(0, i).map((n, j) => (n.startsWith('img') ? j : -1)).filter(j => j >= 0).slice(policy === 'recent' ? -1 : 0)));
  const none = order.filter((_, i) => reads[i] && !reads[i].length);
  return <FlowLab id="xa-arrival" label="Which image may each piece of text read?">
    <Canvas label={`In order: ${order.map((n, i) => n + (reads[i] ? ` reads ${reads[i].map(j => order[j]).join(' and ') || 'no image'}` : '')).join('; ')}`} height={96}>
      {E => { const w = 39.2, x = (E - 6 * w) / 2, mid = i => x + (i + 0.5) * w; return <g>
        {reads.map((list, i) => list && list.map((j, n) => <L key={`${i}${j}`} c={hues[order[j] === 'img A' ? 0 : 1]} sw={1.8} p={arc(mid(j) + (i - j - 2.5) * 2.6, mid(i) + (n - (list.length - 1) / 2) * 12, 70, 12 + (i - j) * 10.5)} />))}
        {order.map((name, i) => <Cells key={name} x={x + i * w + 1.5} y={73} w={w - 3} h={21} rows={[[name]]} c={name === 'img A' ? hues[0] : name === 'img B' ? hues[1] : ink.line} sw={name.startsWith('img') ? 2.6 : 1.2} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Text may read" options={[['recent', 'the latest image'], ['all', 'every earlier image']]} value={policy} onChange={setPolicy} />
      {['A', 'B'].map((n, k) => <FlowSlider key={n} name={`Text pieces before image ${n}`} value={after[k]} min={0} max={4} step={1} onChange={v => setAfter(replace(after, k, v))} />)}
    </FlowControls>
    <FlowReadout>{none.length ? <><strong>{none.join(', ')}</strong> {none.length === 1 ? 'comes' : 'come'} before any image and {none.length === 1 ? 'has' : 'have'} nothing to read.</> : 'Every piece of text has at least one earlier image to read.'}</FlowReadout>
  </FlowLab>;
}

export function PlacementLab() {
  const [every, setEvery] = useState(4), n = Math.floor(12 / every);
  return <FlowLab id="xa-placement" label="How many layers read the image?">
    <Canvas label={`Twelve language layers with a visual read after every ${every}`} height={46}>
      {E => { const x = (E - 234) / 2; return Array.from({ length: 12 }, (_, i) => { const on = (i + 1) % every === 0; return <g key={i}>
        <Cells x={x + i * 19.5} y={2} w={17} rows={[[String(i + 1)]]} c={ink.line} />{on && <R x={x + i * 19.5} y={24} w={17} h={18} r={0} c={ink.computed} fill={ink.computed} o={0.6} />}</g>; }); }}
    </Canvas>
    <FlowControls><FlowSlider name="A visual read every … layers" value={every} min={1} max={6} step={1} onChange={setEvery} /></FlowControls>
    <FlowReadout><strong>{n}</strong> of 12 layers read the image (violet). The number of images is a separate choice.</FlowReadout>
  </FlowLab>;
}

/** Each layer: text 2 reads text 1, then text 1 reads image A (adds 1) and text 2 reads image B (adds 2). */
function passOn(layers, carry) {
  const steps = []; let earlier = 0, later = 0, through = 0;
  for (let l = 0; l < layers; l++) {
    through += carry * earlier; later += carry * earlier; steps.push({ self: true, earlier, later });
    earlier += 1; later += 2; steps.push({ self: false, earlier, later });
  }
  return { steps, later, through };
}
export function IndirectLab() {
  const [layers, setLayers] = useState(2), [carry, setCarry] = useState(1), r = passOn(layers, carry);
  return <FlowLab id="xa-indirect" label="How can image A reach text that may only read image B?">
    <Canvas label={`After ${layers} layers the later text holds ${num(r.later)}, of which ${num(r.through)} came from image A through the earlier text`} height={20 + r.steps.length * 28}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 120} y={12} c={ink.text}>text 1</T><T x={x + 202} y={12} c={ink.text}>text 2</T>
        {r.steps.map((s, i) => { const y = 20 + i * 28, { self } = s; return <g key={i}>
          <T x={x} y={y + 13} a="start">{1 + (i >> 1)} {self ? 'self' : 'image'}</T>
          {!self && <><T x={x + 76} y={y + 13} a="end" c={hues[0]}>+A</T><T x={x + 160} y={y + 13} a="end" c={hues[1]}>+B</T></>}
          <Cells x={x + 88} y={y} w={56} rows={[[num(s.earlier, 2)]]} c={s.earlier ? hues[0] : ink.axis} /><Cells x={x + 174} y={y} w={56} rows={[[num(s.later, 2)]]} c={s.later ? hues[1] : ink.axis} />
          {self && i > 0 && carry > 0 && <L c={hues[0]} sw={2} p={[[x + 145, y - 17], [x + 172, y + 8]]} />}
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Layers" value={layers} min={1} max={4} step={1} onChange={setLayers} /><FlowSlider name="Carried by self-attention" value={carry} min={0} max={1} step={0.25} format={v => num(v, 2)} onChange={setCarry} /></FlowControls>
    <FlowReadout>{layers === 1 ? 'With one layer, text 2 has no way to learn about image A.' : carry ? <>Text 2 holds <strong>{num(r.later)}</strong>. The part that came through text 1 is <strong>{num(r.through)}</strong>.</> : 'The route exists, but self-attention carries nothing along it.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export function CollisionLab() {
  const [second, setSecond] = useState([2, 2]), rows = [[1, 3], second], mean = v => (v[0] + v[1]) / 2, same = mean(rows[0]) === mean(second);
  return <FlowLab id="xa-collision" label="Which memories look the same after averaging?">
    <Canvas label={`Memory 1 holds 1 and 3 with mean 2. Memory 2 holds ${second.join(' and ')} with mean ${num(mean(second))}`} max={380} height={102}>
      {E => { const X = v => 10 + v / 6 * (E - 20); return <g>{rows.map((v, i) => { const y = 27 + i * 42; return <g key={i}>
        <T x={0} y={y - 14} a="start" c={hues[i]}>memory {i + 1}: {v.join(', ')}</T><T x={E} y={y - 14} a="end" c={ink.computed}>mean {num(mean(v))}</T>
        <L plain c={ink.axis} p={[[X(0), y], [X(6), y]]} />{v.map((n, k) => <Mark key={k} x={X(n)} y={y} c={hues[i]} size={5.4} hollow />)}<Mark x={X(mean(v))} y={y} c={ink.computed} shape="diamond" size={3.6} /></g>; })}
        {[0, 1, 2, 3, 4, 5, 6].map(v => <T key={v} x={X(v)} y={96} c={ink.muted}>{v}</T>)}</g>; }}
    </Canvas>
    <FlowControls>{[0, 1].map(k => <FlowSlider key={k} name={`Memory 2, ${k ? 'second' : 'first'} number`} value={second[k]} min={0} max={6} step={1} onChange={v => setSecond(replace(second, k, v))} />)}</FlowControls>
    <FlowReadout>{same ? <>Both store the mean 2, so a later reader cannot tell them apart. The largest numbers are <strong>3</strong> and <strong>{Math.max(...second)}</strong>.</> : <>The means 2 and <strong>{num(mean(second))}</strong> differ, so a later reader can tell these two apart.</>}</FlowReadout>
  </FlowLab>;
}

export function GateLab() {
  const [alpha, setAlpha] = useState(0), [update, setUpdate] = useState(2);
  const loss = a => 0.5 * (1 + Math.tanh(a) * update - 3) ** 2, g = (1 + Math.tanh(alpha) * update - 3) * update * (1 - Math.tanh(alpha) ** 2), next = alpha - 0.1 * g, top = 13;
  return <FlowLab id="xa-gate" label="Where does one learning step move the gate?">
    <Canvas label={`Loss ${num(loss(alpha), 3)} at alpha ${num(alpha, 1)}; one step moves alpha to ${num(next, 3)} and the loss to ${num(loss(next), 3)}`} max={380} height={188}>
      {E => { const X = a => 26 + (a + 3.2) / 6.4 * (E - 34), Y = v => 152 - v / top * 130; return <g>
        <T x={0} y={11} a="start">loss</T>{[0, 4, 8, 12].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[X(-3.2), Y(v)], [X(3.2), Y(v)]]} /><T x={20} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[-3, -2, -1, 0, 1, 2, 3].map(v => <T key={v} x={X(v)} y={168} c={ink.muted}>{num(v)}</T>)}<T x={E / 2} y={184} c={ink.param}>gate number α</T>
        <L plain c={ink.computed} sw={2} p={Array.from({ length: 65 }, (_, i) => [X(-3.2 + i / 10), Y(loss(-3.2 + i / 10))])} />
        <Mark x={X(alpha)} y={Y(loss(alpha))} c={ink.text} size={4.4} /><Mark x={X(next)} y={Y(loss(next))} c={ink.backward} shape="diamond" size={4.4} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Gate number, α" value={alpha} min={-2} max={2} step={0.1} format={v => num(v, 1)} onChange={setAlpha} /><FlowSlider name="Update, F" value={update} min={-2} max={3} step={0.5} format={v => num(v, 1)} onChange={setUpdate} /></FlowControls>
    <FlowReadout>The gradient of α is <strong>{num(g, 3)}</strong>. A step of 0.1 moves α from {num(alpha, 1)} (circle) to <strong>{num(next, 3)}</strong> (diamond). The loss goes from {num(loss(alpha), 3)} to {num(loss(next), 3)}.</FlowReadout>
  </FlowLab>;
}

import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, Photo, R, T, fixed, ink } from './SslcShared.jsx';
import { CANDIDATES, RATIOS, effectiveStrangers, proves, pushes, shares, stale, truth, wander } from '../../../data/contrastive-model.js';
import { SOCKS } from '../../../data/contrastive-results.js';

/* Labs of the lesson on contrastive learning. */

const count = n => n.toLocaleString('en-US');

/* ------------------------------------------------------- 1. what a score can prove */
export function BoundLab() {
  const [at, setAt] = useState(5), [scorer, setScorer] = useState('best'), [crowd, setCrowd] = useState('all');
  const value = k => proves(k, RATIOS[scorer], crowd === 'all'), here = value(CANDIDATES[at]), cap = Math.log2(CANDIDATES[at]), over = here > truth;
  return <FlowLab id="sslc-bound-lab" label="How much can the score of a line-up prove?">
    <Canvas max={300} height={194} label={`${CANDIDATES[at]} candidates. The score proves ${fixed(here, 2)} bits, the truth is ${fixed(truth, 2)} bits, the cap is ${cap} bits.`}>
      {E => { const X = i => 24 + i * (E - 34) / 11, Y = b => 167 - b * 11.6, curve = CANDIDATES.map((k, i) => [X(i), Y(value(k))]); return <g>
        {[0, 4, 8, 12].map(b => <g key={b}><L plain c={ink.axis} dash={b ? '1 4' : undefined} p={[[24, Y(b)], [E - 6, Y(b)]]} /><T x={19} y={Y(b) + 3.6} a="end">{b}</T></g>)}
        <L plain c={ink.muted} sw={2} dash="2 3" p={CANDIDATES.map((k, i) => [X(i), Y(Math.log2(k))])} />
        <L plain c={ink.text} sw={2} dash="7 4" p={[[24, Y(truth)], [E - 6, Y(truth)]]} />
        <L plain c={ink.amber} sw={2.4} p={curve} /><Mark x={X(at)} y={Y(here)} c={ink.amber} size={4.4} />
        {[0, 5, 11].map(i => <T key={i} x={X(i) - (i === 11 ? 8 : 0)} y={182}>{count(CANDIDATES[i])}</T>)}<T x={2} y={12} a="start" c={ink.muted}>bits</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'log(candidates) − loss', line: true, c: ink.amber }, { name: 'information really shared', line: true, dash: '7 4', c: ink.text }, { name: 'log(candidates), the cap', line: true, dash: '2 3', c: ink.muted }]} />
    <FlowControls><FlowSlider name="Candidates" value={at} min={0} max={11} step={1} onChange={setAt} format={i => count(CANDIDATES[i])} />
      <FlowChoice label="Scorer:" value={scorer} onChange={setScorer} options={[['best', 'best'], ['timid', 'too timid'], ['sure', 'too sure']]} />
      <FlowChoice label="Strangers:" value={crowd} onChange={setCrowd} options={[['all', 'as they come'], ['out', 'look-alikes out']]} /></FlowControls>
    <FlowReadout>With {count(CANDIDATES[at])} candidates the number is <strong>{fixed(here, 2)}</strong> bits; the truth is {fixed(truth, 2)} and the cap {cap}. {over ? <><strong>It claims more than there is.</strong> The rule for drawing strangers was changed, so it is no longer a lower bound.</> : crowd === 'out' ? 'Here it lies below the truth, but with these strangers nothing guarantees that.' : truth > cap ? 'The cap lies below the truth: so few candidates could never show it all.' : 'It stays below the truth.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 2. who pushes */
const TAUS = [0.03, 0.05, 0.1, 0.2, 0.5, 1, 2];
export function PushLab() {
  const [at, setAt] = useState(3), [near, setNear] = useState(0.7);
  const similarity = [0.8, near, 0.5, 0.1, -0.4], tau = TAUS[at], p = shares(similarity, tau), push = pushes(p), eff = effectiveStrangers(p), loss = -Math.log(p[0]);
  const top = push.indexOf(Math.max(...push)), even = Math.max(...push) - Math.min(...push) < 0.1;
  return <FlowLab id="sslc-push-lab" label="Which strangers push?">
    <Canvas max={300} height={186} label={`Temperature ${tau}. Shares of the push for the four strangers: ${push.map(v => fixed(v, 2)).join(', ')}. Effective strangers ${fixed(eff, 2)}.`}>
      {E => { const x0 = 98, w = E - x0 - 34; return <g>
        <T x={44} y={10} a="start" c={ink.muted}>similar</T><T x={x0} y={10} a="start" c={ink.muted}>share of the push</T>
        {similarity.slice(1).map((s, i) => { const y = 16 + i * 42; return <g key={i}>
          <Photo x={2} y={y} size={36} src={SOCKS.lineup[i + 1].src} /><T x={90} y={y + 22} a="end" c={ink.text}>{fixed(s, 2)}</T>
          <R x={x0} y={y + 10} w={w} h={16} c={ink.axis} r={0} /><R x={x0} y={y + 10} w={w * push[i]} h={16} c={ink.text} fill={ink.text} o={0.4} r={0} />
          <T x={E - 2} y={y + 22} a="end" c={ink.text} b>{fixed(push[i], 2)}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Temperature τ" value={at} min={0} max={6} step={1} onChange={setAt} format={i => String(TAUS[i])} />
      <FlowSlider name="Similarity of the first stranger" value={near} min={-0.4} max={0.95} step={0.05} onChange={v => setNear(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} /></FlowControls>
    <FlowReadout>The four push like <strong>{fixed(eff, 2)}</strong> equal strangers. {even ? 'All push almost alike, however different they are.' : `Stranger ${top + 1} does ${Math.round(100 * push[top])}% of the pushing.`} The partner, at 0.80, gets a share of {fixed(p[0], 2)}; the loss is {fixed(loss, 2)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- 3. old keys */
export function KeysLab() {
  const [m, setM] = useState(0.9), [length, setLength] = useState(1024);
  const steps = length / 32, off = stale(m, steps), { fast, slow } = wander(m, 48), last = 47;
  return <FlowLab id="sslc-keys-lab" label="How far do old keys lag behind?">
    <Canvas max={300} height={150} label={`Slow encoder with m = ${m}; the list holds keys from the last ${steps} steps. The key that is furthest off differs by ${Math.round(off)} degrees from today's answer.`}>
      {E => { const all = [...fast, ...slow], lo = Math.min(...all) - 9, hi = Math.max(...all) + 9, X = i => 8 + i * (E - 20) / last, Y = v => 122 - (v - lo) / (hi - lo) * 104; return <g>
        <R x={X(last - steps + 1) - 3} y={14} w={X(last) - X(last - steps + 1) + 8} h={112} c={ink.axis} fill={ink.text} o={0.09} r={2} dash="4 3" />
        <T x={E - 4} y={10} a="end" c={ink.muted}>steps still in the list</T>
        <L plain c={ink.muted} sw={1.6} dash="2 2" p={fast.map((v, i) => [X(i), Y(v)])} /><L plain c={ink.amber} sw={2.2} p={slow.map((v, i) => [X(i), Y(v)])} />
        {slow.map((v, i) => (i > last - steps ? <C key={i} x={X(i)} y={Y(v)} r={2} c={ink.amber} fill={ink.amber} sw={0.5} /> : null))}
        <T x={8} y={140} a="start">47 steps ago</T><T x={E - 4} y={140} a="end">now</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'what the trained encoder says of one photograph (an angle)', line: true, dash: '2 2', c: ink.muted }, { name: 'what its slow copy says; dots are keys in the list', line: true, c: ink.amber }]} />
    <FlowControls><FlowChoice label="m:" value={m} onChange={setM} options={[[0, '0'], [0.9, '0.9'], [0.99, '0.99'], [0.999, '0.999']]} />
      <FlowChoice label="Keys in the list:" value={length} onChange={setLength} options={[[32, '32'], [256, '256'], [1024, '1,024']]} /></FlowControls>
    <FlowReadout>{steps === 1 ? <>The list holds only the last step, so its keys are <strong>up to date</strong> whatever m is.</> : <>The list goes back {steps} steps. Its worst key is <strong>{Math.round(off)}°</strong> away from what the slow copy says today.</>}{m === 0 ? ' With m = 0 the copy is the trained encoder itself.' : ''}</FlowReadout>
  </FlowLab>;
}

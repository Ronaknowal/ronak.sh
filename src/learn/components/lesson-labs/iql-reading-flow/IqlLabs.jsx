import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink } from './IqlShared.jsx';
import { Beam } from './IqlFigures.jsx';
import { METHODS, MONTHS, PRICE, SELL, STORE, dial, expectile, quantile, smallNotebooks } from '../../../data/iql-model.js';

/* Labs of the IQL lesson. Everything is computed in the page. */

export function ExpectileLab() {
  const [tau, setTau] = useState(0.6), [top, setTop] = useState(5);
  const x = [0, 1, top], m = expectile(x, [1, 1, 1], tau), q = quantile(x, [1, 1, 1], tau);
  const up = x.reduce((s, v) => s + Math.max(0, v - m), 0), down = x.reduce((s, v) => s + Math.max(0, m - v), 0);
  return <FlowLab id="iql-expectile-lab" label="Where does the leaning mean stand?">
    <Canvas label={`Values 0, 1 and ${top}. The expectile is ${fixed(m, 2)}, the quantile ${q}.`} height={100} max={290}>
      {E => <Beam E={E} x={x} m={m} top={20} median={q} y={36} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Level" value={tau} onChange={setTau} min={0.05} max={0.95} step={0.05} format={v => fixed(v, 2)} />
      <FlowSlider name="Top value" value={top} onChange={setTop} min={1} max={20} step={1} format={v => fixed(v, 0)} />
    </FlowControls>
    <FlowReadout>Expectile <strong>{fixed(m, 2)}</strong>, quantile <strong>{q}</strong>. Pull from above {fixed(tau, 2)} · {fixed(up, 2)} = {fixed(tau * up, 2)}, from below {fixed(1 - tau, 2)} · {fixed(down, 2)} = {fixed((1 - tau) * down, 2)}.</FlowReadout>
    <Key items={[{ name: 'the values', shape: 'square', c: ink.log }, { name: 'expectile', shape: 'triangle', c: ink.lean }, { name: 'quantile at the same level', line: true, c: ink.other }]} />
  </FlowLab>;
}

export function LuckLab() {
  const [tau, setTau] = useState(0.9), [win, setWin] = useState(0.1), [fits, setFits] = useState('one');
  const v = fits === 'one' ? expectile([5, 0], [win, 1 - win], tau) : 5 * win, fair = v > 1 + 1e-9, tie = Math.abs(v - 1) < 1e-9;
  return <FlowLab id="iql-luck-lab" label="Does the value fall for luck?">
    <Canvas label={`The gate pays 1. The fair is valued at ${fixed(v, 2)}.`} height={62} max={290}>
      {E => { const len = q => q / 5 * (E - 84); return <g>{[['gate', 1, ink.log], ['fair', v, ink.luck]].map(([name, q, c], i) => <g key={name}>
        <T x={2} y={21 + 26 * i} a="start" c={c}>{name}</T><R x={36} y={9 + 26 * i} w={len(q)} h={16} r={0} c={c} fill={c} o={0.4} /><T x={41 + len(q)} y={21 + 26 * i} a="start" c={c}>{fixed(q, 2)}</T>
      </g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Fit" value={fits} onChange={setFits} options={[['one', 'lean on the payouts'], ['two', 'average, then lean']]} />
      <FlowSlider name="Level" value={tau} onChange={setTau} min={0.5} max={0.99} step={0.01} format={x => fixed(x, 2)} />
      <FlowChoice label="Chance of the prize" value={win} onChange={setWin} options={[[0.1, '0.1'], [0.3, '0.3'], [1, '1']]} />
    </FlowControls>
    <FlowReadout>The fair is worth {fixed(5 * win, 2)} on average and is valued at <strong>{fixed(v, 2)}</strong>. The apples go <strong>{tie ? 'either way' : fair ? 'to the fair' : 'to the gate'}</strong>{fair && 5 * win < 1 ? ', which is wrong.' : '.'}</FlowReadout>
  </FlowLab>;
}

export function DialLab() {
  const [tau, setTau] = useState(0.7), [store, setStore] = useState(0.35);
  const { V, stores } = useMemo(() => dial(tau, store), [tau, store]);
  const first = stores.findIndex((s, m) => stores.slice(m, MONTHS - 1).every(Boolean) && m < MONTHS - 1);
  return <FlowLab id="iql-dial-lab" label="How far back does the good news travel?">
    <Canvas label={`Value V and best choice for each month. ${stores.map((s, m) => `Month ${m}: ${s ? 'store' : 'sell'}, V ${fixed(V[m], 2)}`).join('. ')}.`} height={156} max={290}>
      {E => { const x0 = 4, w = (E - 8) / MONTHS, base = 104, ys = v => base - v * 8; return <g>
        <T x={2} y={11} a="start" c={ink.muted}>value</T>
        {V.map((v, m) => { const c = stores[m] ? ink.join : ink.log; return <g key={m}>
          <R x={x0 + m * w + 3} y={ys(v)} w={w - 6} h={base - ys(v)} r={0} c={c} fill={c} o={0.4} />
          <T x={x0 + (m + 0.5) * w} y={ys(v) - 4} c={ink.text}>{v >= 9.95 ? fixed(v, 0) : fixed(v, 1)}</T>
          <T x={x0 + (m + 0.5) * w} y={base + 14} c={ink.muted}>{m}</T><T x={x0 + (m + 0.5) * w} y={base + 29} c={c} b>{stores[m] ? '→' : PRICE[m]}</T>
        </g>; })}
        <L plain c={ink.axis} p={[[x0, base], [E - 4, base]]} /><T x={E - 4} y={base + 45} a="end" c={ink.muted}>month</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Level of V" value={tau} onChange={setTau} min={0.5} max={0.99} step={0.01} format={x => fixed(x, 2)} />
      <FlowSlider name="Share of “store” in the notebook" value={store} onChange={setStore} min={0.05} max={0.95} step={0.05} format={x => fixed(x, 2)} />
    </FlowControls>
    <FlowReadout>{first === 0 ? <>Storing wins from <strong>month 0 on</strong>: the whole way of 7 steps is joined.</> : first > 0 ? <>Storing wins from <strong>month {first} on</strong>: the way is joined over {MONTHS - 1 - first} of 7 {MONTHS - 1 - first === 1 ? 'step' : 'steps'}.</> : <>Storing wins in <strong>no month</strong>.</>}</FlowReadout>
    <Key items={[{ name: '→ the best choice under Q is to store', shape: 'square', c: ink.join }, { name: 'the best choice is to sell, for 1 or 10; the bar is V', shape: 'square', c: ink.log }]} />
  </FlowLab>;
}

const letters = { sell: ink.log, store: ink.join, fair: ink.luck };
export function NotebookLab() {
  const [method, setMethod] = useState('iql999'), [barrels, setBarrels] = useState(100);
  const choices = useMemo(() => smallNotebooks(method, barrels), [method, barrels]);
  const joined = choices.filter(c => c.slice(0, 7).every(a => a === STORE) && c[7] === SELL).length, lucky = choices.filter(c => c.some(a => a > STORE)).length;
  return <FlowLab id="iql-notebook-lab" label="What does a small notebook do to each method?">
    <Canvas label={`${joined} of 20 notebooks joined. In ${lucky} the policy goes to a fair in some month.`} height={160} max={280}>
      {E => { const x0 = 20, w = (E - x0 - 4) / 20, h = 13; return <g>
        {choices.map((c, i) => c.map((a, m) => { const k = a === SELL ? 'sell' : a === STORE ? 'store' : 'fair', x = x0 + i * w, y = 18 + m * h; return <g key={`${i}-${m}`}>
          <R x={x + 0.5} y={y + 0.5} w={w - 1} h={h - 1} r={0} c={letters[k]} fill={letters[k]} o={k === 'store' ? 0.55 : k === 'sell' ? 0.12 : 0.9} sw={0.8} />
        </g>; }))}
        {Array.from({ length: MONTHS }, (_, m) => <T key={m} x={x0 - 5} y={28 + m * h} a="end" c={ink.muted}>{m}</T>)}
        <T x={2} y={11} a="start" c={ink.muted}>month</T><T x={E - 4} y={138} a="end" c={ink.muted}>20 notebooks, one per column</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Method" value={method} onChange={setMethod} options={METHODS.map(([id, name]) => [id, name])} />
      <FlowChoice label="Barrels in each notebook" value={barrels} onChange={setBarrels} options={[[100, '100'], [300, '300'], [1000, '1,000'], [3000, '3,000']]} />
    </FlowControls>
    <FlowReadout><strong>{joined} of 20</strong> notebooks lead to the whole way. In {lucky} the policy goes to a fair in at least one month.</FlowReadout>
    <Key items={[{ name: 'store', shape: 'square', c: ink.join }, { name: 'sell (empty square)', shape: 'square', c: ink.log, hollow: true }, { name: 'a fair (full square)', shape: 'square', c: ink.luck }]} />
  </FlowLab>;
}

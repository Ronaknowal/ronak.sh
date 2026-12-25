import { useDeferredValue, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, num } from './SacShared.jsx';
import { plot } from './SacFigures.jsx';
import { bellEntropy, logPi, restTemperature, spread, squash, supper, temperaturePath, averageEntropy } from '../../../data/sac-model.js';

/* Labs of the SAC lesson. */

/** Temperatures: always three significant digits. */
const small = v => num(Number(v.toPrecision(3)), 8);
const percent = (p, tau) => (p > 0.9995 && tau > 0 ? 'over 99.9%' : p < 0.0005 && tau > 0 ? 'under 0.1%' : `${(100 * p).toFixed(1)}%`);

export function SupperLab() {
  const [tau, setTau] = useState(0.5), [extra, setExtra] = useState(1), [ways, setWays] = useState(4);
  const soft = supper(tau, { souffle: 9 + extra, ways }), now = supper(tau, { souffle: 9 + extra, ways, kind: 'now' });
  const best = supper(0, { souffle: 9 + extra, ways }).ordinary;
  const rows = [['best soft', soft], ['now only', now]];
  return <FlowLab id="sac-supper-lab" label="When does the cook change sides, and what does it cost?">
    <Canvas label={`Temperature ${fixed(tau, 2)}. Chance of the soufflé: best soft cook ${percent(soft.chance[0], tau)}, now-only cook ${percent(now.chance[0], tau)}.`} height={106} max={330}>
      {E => { const x0 = 62, w = E - x0 - 4; return <g>
        {rows.map(([name, r], i) => { const y = 6 + i * 30; return <g key={name}><T x={x0 - 6} y={y + 14} a="end" c={ink.text}>{name}</T>
          <R x={x0} y={y} w={w * r.chance[0]} h={20} c={ink.actor} fill={ink.actor} o={0.4} r={0} /><R x={x0 + w * r.chance[0]} y={y} w={w * r.chance[1]} h={20} c={ink.critic} fill={ink.critic} o={0.2} r={0} /></g>; })}
        <T x={x0} y={84} a="start" c={ink.actor}>soufflé</T><T x={E - 4} y={84} a="end" c={ink.critic}>stew</T><T x={(x0 + E - 4) / 2} y={101}>length: chance at the menu</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Temperature" value={tau} min={0} max={2} step={0.01} onChange={setTau} format={v => fixed(v, 2)} />
      <FlowSlider name="Soufflé tastes better by" value={extra} min={0} max={2} step={0.1} onChange={setExtra} format={v => fixed(v, 1)} />
      <FlowChoice label="Stew moves" options={[[1, '1'], [2, '2'], [4, '4'], [8, '8']]} value={ways} onChange={setWays} />
    </FlowControls>
    <FlowReadout>The best soft cook takes the soufflé with chance <strong>{percent(soft.chance[0], tau)}</strong> and earns {fixed(soft.ordinary, 2)} in ordinary return, {fixed(best - soft.ordinary, 2)} less than the most that is possible. The cook that is random only “now” takes it with chance {percent(now.chance[0], tau)} and earns {fixed(now.ordinary, 2)}.</FlowReadout>
  </FlowLab>;
}

export function SquashLab() {
  const [m, setM] = useState(0.5), [s, setS] = useState(0.6);
  const r = useMemo(() => squash(m, s), [m, s]);
  const curve = useMemo(() => Array.from({ length: 401 }, (_, i) => m + s * (-7 + 14 * i / 400)).map(u => [Math.tanh(u), Math.exp(logPi(u, m, s))]), [m, s]);
  const twoPeaks = useMemo(() => { let n = 0; for (let i = 1; i < curve.length - 1; i += 1) if (curve[i][1] > curve[i - 1][1] && curve[i][1] >= curve[i + 1][1]) n += 1; return n > 1; }, [curve]);
  const cut = r.top > 12, top = cut ? 12 : Math.max(1, r.top);
  return <FlowLab id="sac-squash-lab" label="What does the squash do to a bell curve?">
    <Canvas label={`Density of the action for m ${fixed(m, 1)} and σ ${fixed(s, 2)}. Entropy ${fixed(r.entropy, 2)}. Centre ${fixed(r.centre, 2)}, average ${fixed(r.mean, 2)}.`} height={146} max={330}>
      {E => { const b = plot({ x0: 34, x1: E - 8, y0: 18, y1: 100, xs: [-1, 1], ys: [0, top] }); return <g>
        <T x={30} y={b.y(top) + 4} a="end">{num(top, 1)}</T><T x={30} y={103} a="end">0</T>
        <R x={b.x(-1)} y={b.y(0.5)} w={b.x(1) - b.x(-1)} h={b.y(0) - b.y(0.5)} c={ink.neutral} dash="2 4" />
        <L plain sw={2.6} c={ink.actor} p={curve.map(([a, v]) => [b.x(a), b.y(Math.min(v, top))])} /><L plain c={ink.axis} p={[[34, 100], [E - 8, 100]]} />
        <Mark x={b.x(r.centre)} y={100} shape="triangle" c={ink.actor} size={4.5} /><Mark x={b.x(r.mean)} y={100} shape="circle" hollow c={ink.critic} size={4} />
        {[-1, 0, 1].map(v => <T key={v} x={b.x(v) - v * 3} y={118}>{num(v)}</T>)}<T x={(26 + E) / 2} y={134}>action a</T><T x={34} y={12} a="start">density</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'density of the action', line: true, c: ink.actor }, { name: 'an even draw, entropy 0.693', line: true, dash: '2 4', c: ink.neutral }, { name: `centre tanh(m) ${fixed(r.centre, 3)}`, shape: 'triangle', c: ink.actor }, { name: `average action ${fixed(r.mean, 3)}`, shape: 'circle', hollow: true, c: ink.critic }]} />
    <FlowControls>
      <FlowSlider name="m" value={m} min={-3} max={3} step={0.1} onChange={setM} format={v => fixed(v, 1)} />
      <FlowSlider name="σ" value={s} min={0.05} max={3} step={0.01} onChange={setS} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Entropy <strong>{fixed(r.entropy, 2)}</strong>, as random as an even draw over {fixed(100 * Math.exp(r.entropy) / 2, 1)}% of the range. {twoPeaks ? 'The density has two peaks, one near each limit.' : `The highest density is at ${fixed(r.peak, 3)}.`}{cut ? ' The drawing is cut at a density of 12.' : ''}</FlowReadout>
  </FlowLab>;
}

const sizes = [0.1, 1, 10];
export function TemperatureLab() {
  const [target, setTarget] = useState(-1), [size, setSize] = useState(1), [learned, setLearned] = useState(true);
  const at = useDeferredValue(target), tau = learned ? restTemperature(at, size) : 0.1, sig = spread(tau, size), h = sig.map(bellEntropy);
  const path = useMemo(() => (learned ? temperaturePath(at, size) : [0.1, 0.1]), [at, size, learned]);
  const now = path[path.length - 1];
  return <FlowLab id="sac-temperature-lab" label="Where does the temperature settle?">
    <Canvas label={`Two states. Sharp: spread ${fixed(sig[0], 3)}, entropy ${fixed(h[0], 2)}. Flat: spread ${fixed(sig[1], 3)}, entropy ${fixed(h[1], 2)}. Temperature ${small(tau)}.`} height={167} max={330}>
      {E => { const half = E / 2 - 8; return <g>
        {[['sharp state', 0], ['flat state', 1]].map(([name, k]) => { const cx = 4 + half / 2 + k * (half + 8), reach = 1.5, w = v => cx + v / reach * half / 2; return <g key={name}>
          <T x={cx} y={12} c={ink.text}>{name}</T>
          <L plain sw={2.4} c={ink.actor} p={Array.from({ length: 121 }, (_, i) => -reach + i * reach / 60).map(v => [w(v), 74 - 50 * Math.exp(-0.5 * (v / sig[k]) ** 2)])} />
          <L plain c={ink.axis} p={[[w(-reach), 74], [w(reach), 74]]} />{[-1, 0, 1].map(v => <T key={v} x={w(v)} y={88}>{num(v)}</T>)}<T x={cx} y={103}>{`entropy ${fixed(h[k], 2)}`}</T></g>; })}
        <T x={E / 2} y={88} c={ink.text}>a</T>
        {(() => { const b = plot({ x0: 34, x1: E - 8, y0: 114, y1: 148, xs: [0, path.length - 1], ys: [-4.2, 1] }), y = v => b.y(Math.max(-4.2, Math.min(1, Math.log10(v)))); return <g>
          {[0, -2, -4].map(v => <T key={v} x={30} y={b.y(v) + 3.6} a="end">{['1', '.01', '.0001'][-v / 2]}</T>)}
          <L plain sw={2.2} dash="6 3" c={ink.entropy} p={path.map((v, i) => [b.x(i), y(v)])} />
          <T x={(28 + E) / 2} y={162}>2,000 updates</T></g>; })()}</g>; }}
    </Canvas>
    <Key items={[{ name: 'density of the amount a, each bell drawn to its own height', line: true, c: ink.actor }, { name: 'temperature', line: true, dash: '6 3', c: ink.entropy }]} />
    <FlowControls>
      <FlowChoice label="Temperature" options={[[true, 'learned'], [false, 'held at 0.1']]} value={learned} onChange={setLearned} />
      <FlowChoice label="Rewards times" options={sizes.map(v => [v, String(v)])} value={size} onChange={setSize} />
      <FlowSlider name="Target entropy" value={target} min={-3} max={0.5} step={0.1} onChange={setTarget} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>{learned ? <>The temperature settles at <strong>{small(tau)}</strong>{Math.abs(now / tau - 1) > 0.02 ? `; after 2,000 updates it is still at ${small(now)}` : ''}. The entropies are {fixed(h[0], 2)} and {fixed(h[1], 2)}, on average {fixed(averageEntropy(tau, size), 2)}, as asked.</> : <>Held at 0.1, the target plays no part. The entropies are {fixed(h[0], 2)} and {fixed(h[1], 2)}, on average <strong>{fixed(averageEntropy(tau, size), 2)}</strong>.</>} The spreads are {num(sig[0], 3)} and {num(sig[1], 3)}.</FlowReadout>
  </FlowLab>;
}

import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './LoptShared.jsx';
import { scale } from './LoptFigures.jsx';
import { bestSingle, follow, greedy, strings, twoTurns, windows } from '../../../data/learned-opt-model.js';

const tiny = v => (v < 5e-5 ? '< 0.0001' : fixed(v, 4));

/* Labs of the lesson Learned Optimizers & Learning to Optimize. */

export function TurnsLab() {
  const [p, setP] = useState(0.5), [q, setQ] = useState(0.1), [h, setH] = useState(1), r = twoTurns(p, q, h);
  const errors = [1, r.e1, r.e2], low = Math.min(-0.5, ...errors) * 1.05, top = Math.max(1, ...errors) * 1.05, better = r.slopeP < -5e-4 ? 'raise p' : r.slopeP > 5e-4 ? 'lower p' : 'leave p';
  return <FlowLab id="lopt-turns-lab" label="Two turns of one pin">
    <Canvas label={`Error of the pin: 1, then ${fixed(r.e1, 3)}, then ${fixed(r.e2, 3)}.`} height={122} fit max={320}>
      {E => { const x = scale(0, 2, 34, E - 34), y = scale(low, top, 104, 18); return <g>
        <L plain c={ink.muted} dash="3 3" p={[[14, y(0)], [E - 6, y(0)]]} /><T x={10} y={y(0) + 3.5} a="end">0</T>
        <L plain c={ink.blocks} sw={2} p={errors.map((v, i) => [x(i), y(v)])} />{errors.map((v, i) => <g key={i}><Mark x={x(i)} y={y(v)} size={3.8} c={ink.blocks} /><T x={x(i)} y={y(v) - 8} c={ink.text}>{fixed(v, 2)}</T><T x={x(i)} y={119}>{['start', 'turn 1', 'turn 2'][i]}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="p" value={p} min={0} max={1.5} step={0.05} onChange={setP} format={v => fixed(v, 2)} />
      <FlowSlider name="q" value={q} min={-0.5} max={0.5} step={0.05} onChange={setQ} format={v => fixed(v, 2)} />
      <FlowSlider name="Sharpness" value={h} min={0.5} max={2} step={0.25} onChange={setH} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Score {fixed(r.score, 5)}. Slope in p <strong>{fixed(r.slopeP, 3)}</strong> ({better}), in q {fixed(r.slopeQ, 3)}. Without the dashed arrow p would get {fixed(r.dropped, 3)}.</FlowReadout>
  </FlowLab>;
}

export function EarlyLab() {
  const [judged, setJudged] = useState(5), [sluggish, setSluggish] = useState(0.05), [noise, setNoise] = useState(0.2);
  const r = useMemo(() => {
    const world = strings(sluggish, noise), pick = bestSingle(judged, world), late = bestSingle(200, world), one = v => follow(Array(200).fill(v), world);
    return { pick, late, picked: one(pick.step), best: one(late.step), greedy: follow(greedy(200, world), world) };
  }, [judged, sluggish, noise]);
  const lines = [['picked', `step picked after ${judged} turns`, ink.blocks], ['best', 'step picked after 200 turns', ink.plain, '2 4'], ['greedy', 'greedy, a new step every turn', ink.greedy, '6 3']], end = k => r[k][200];
  return <FlowLab id="lopt-early-lab" label="Judged after J turns">
    <Canvas label={`Score over 200 turns. At the end: ${lines.map(([k, name]) => `${name} ${tiny(end(k))}`).join(', ')}.`} height={142} fit max={340}>
      {E => { const x = scale(0, 200, 32, E - 8), y = v => scale(-5.5, 0.3, 112, 8)(Math.max(-5, Math.log10(v))); return <g>
        {[[1, '1'], [0.01, '.01'], [0.00001, '10⁻⁵']].map(([v, t]) => <g key={t}><L plain c={ink.axis} sw={0.7} p={[[32, y(v)], [E - 8, y(v)]]} /><T x={29} y={y(v) + 3.5} a="end">{t}</T></g>)}
        <L plain c={ink.muted} dash="1 3" p={[[x(judged), 8], [x(judged), 112]]} />
        {lines.map(([k, , c, dash]) => <L key={k} plain c={c} sw={2.2} dash={dash} p={r[k].map((v, t) => [x(t), y(v)])} />)}
        {[0, 100, 200].map(t => <T key={t} x={Math.min(x(t), E - 12)} y={125}>{t}</T>)}<T x={x(100)} y={139}>turns</T></g>; }}
    </Canvas>
    <Key items={lines.map(([, name, c, dash]) => ({ name, c, dash, line: true }))} />
    <FlowControls>
      <FlowChoice label="Judged after" options={[1, 5, 20, 50, 200].map(v => [v, String(v)])} value={judged} onChange={setJudged} />
      <FlowSlider name="Sharpness of the second string" value={sluggish} min={0.05} max={1} step={0.05} onChange={setSluggish} format={v => fixed(v, 2)} />
      <FlowSlider name="Noise" value={noise} min={0} max={0.5} step={0.05} onChange={setNoise} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Picked step {fixed(r.pick.step, 2)}; after 200 turns {tiny(end('picked'))}. Best single step {fixed(r.late.step, 2)}: <strong>{tiny(end('best'))}</strong>. Greedy: {tiny(end('greedy'))}.</FlowReadout>
  </FlowLab>;
}

export function PairsLab() {
  const [window, setWindow] = useState(10), [pairs, setPairs] = useState(300), [seed, setSeed] = useState(1), exact = -0.1549;
  const r = useMemo(() => windows(window, pairs, seed), [window, pairs, seed]), rows = [['truncated', r.truncated, ink.greedy], ['persistent', r.persistent, ink.schedule]];
  return <FlowLab id="lopt-pairs-lab" label="Mirrored pairs in windows">
    <Canvas label={`Estimated slope: truncated ${fixed(r.truncated, 3)}, persistent ${fixed(r.persistent, 3)}, exact ${fixed(exact, 3)}.`} height={92} fit max={330}>
      {E => { const lim = 0.8, x = scale(-lim, lim / 2, 10, E - 10); return <g>
        <L plain c={ink.plain} dash="3 3" sw={2} p={[[x(exact), 10], [x(exact), 66]]} /><L plain c={ink.axis} p={[[x(0), 10], [x(0), 66]]} />
        {rows.map(([name, v, c], i) => { const at = Math.max(-lim, Math.min(lim / 2, v)); return <g key={name}><L plain c={ink.axis} sw={0.7} p={[[10, 24 + i * 28], [E - 10, 24 + i * 28]]} /><T x={10} y={18 + i * 28} a="start" c={c}>{name}</T><Mark x={x(at)} y={24 + i * 28} size={4.2} c={c} hollow={at !== v} /></g>; })}
        {[-0.6, -0.3, 0, 0.3].map(v => <T key={v} x={x(v)} y={79}>{fixed(v, 1).replace('0.', '.')}</T>)}</g>; }}
    </Canvas>
    <Key items={[{ name: `exact slope ${fixed(exact, 3)}`, c: ink.plain, dash: '3 3', line: true }]} />
    <FlowControls>
      <FlowChoice label="Turns in a window" options={[1, 10, 50, 200].map(v => [v, String(v)])} value={window} onChange={setWindow} />
      <FlowChoice label="Pairs averaged" options={[1, 30, 300].map(v => [v, String(v)])} value={pairs} onChange={setPairs} />
      <FlowSlider name="Draw number" value={seed} min={1} max={20} step={1} onChange={setSeed} />
    </FlowControls>
    <FlowReadout>Truncated <strong>{fixed(r.truncated, 3)}</strong>, persistent <strong>{fixed(r.persistent, 3)}</strong>, exact {fixed(exact, 3)}.</FlowReadout>
  </FlowLab>;
}

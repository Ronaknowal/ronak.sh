import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, Waiting, hue, ink, num, useSaved } from './PpoShared.jsx';
import { ADVANTAGE, OLD, SONGS, STYLES, TRUE_CALLS, climb, dot, kl, rest, silent } from '../../../data/ppo-model.js';

const SHAPES = ['circle', 'square', 'triangle'];

/* ------------------------------------------------------------ section 3: which songs still pull */

export const WIDTHS = [0.1, 0.2, 0.3, 0.5, 1];
export const WEIGHTS = [1, 2, 5, 10];
export function PullLab() {
  const [looks, setLooks] = useState(40), [brake, setBrake] = useState('clip'), [w, setW] = useState(1), [c, setC] = useState(1);
  const strength = brake === 'clip' ? WIDTHS[w] : WEIGHTS[c];
  const path = useMemo(() => climb(300, brake, strength), [brake, strength]);
  const mix = path[looks], ratios = mix.map((p, a) => p / OLD[a]), quiet = SONGS.map(([s], i) => brake === 'clip' && silent(ratios[s], ADVANTAGE[i], strength));
  const count = quiet.filter(Boolean).length;
  return <FlowLab id="ppo-pull-lab" label="Which songs still pull after many looks?">
    <Canvas label={`The mix after ${looks} looks: ${mix.map((p, a) => `${STYLES[a]} ${num(p, 3)}, ${num(ratios[a], 2)} times its old chance`).join('; ')}. ${count} of ten songs are silent.`} max={400} height={176}>
      {E => { const X = v => 34 + v * (E - 118), at = i => 12 + (i + 0.5) / 10 * (E - 24);
        return <g>{STYLES.map((name, a) => { const y = 8 + a * 27;
          return <g key={name}><T x={2} y={y + 13} a="start" c={hue[a]}>{name}</T>
            <R x={X(0)} y={y} w={X(mix[a]) - X(0)} h={18} r={0} c={hue[a]} fill={hue[a]} o={0.35} /><L plain c={ink.text} sw={2} p={[[X(OLD[a]), y - 2], [X(OLD[a]), y + 20]]} />
            <T x={E - 2} y={y + 13} a="end" c={ink.text}>{mix[a].toFixed(3)} ×{ratios[a].toFixed(2)}</T></g>; })}
          <T x={2} y={108} a="start" c={ink.neutral}>The ten songs, by their advantage</T>
          {SONGS.map(([s], i) => { const up = ADVANTAGE[i] > 0, size = 3 + 5 * Math.abs(ADVANTAGE[i]);
            return <g key={i}>{!quiet[i] && <L c={hue[s]} sw={2} head={4.5} p={[[at(i), 140], [at(i), 140 + (up ? -1 : 1) * (6 + size)]]} />}<Mark x={at(i)} y={140} size={3.8} shape={SHAPES[s]} c={quiet[i] ? ink.muted : hue[s]} hollow={quiet[i]} /></g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Looks at the notes" value={looks} min={0} max={300} step={5} onChange={setLooks} format={v => String(v)} />
      <FlowChoice label="Brake" options={[['none', 'none'], ['clip', 'clip'], ['penalty', 'penalty (section 5)']]} value={brake} onChange={setBrake} />
      {brake === 'clip' && <FlowSlider name="Clip width" value={w} min={0} max={WIDTHS.length - 1} step={1} onChange={setW} format={i => String(WIDTHS[i])} />}
      {brake === 'penalty' && <FlowSlider name="Weight of the penalty" value={c} min={0} max={WEIGHTS.length - 1} step={1} onChange={setC} format={i => String(WEIGHTS[i])} />}
    </FlowControls>
    <FlowReadout>{brake === 'clip' ? <><strong>{count} of 10</strong> songs are silent. </> : null}KL from the old mix: <strong>{kl(OLD, mix).toFixed(3)}</strong>. This mix would truly bring <strong>{dot(mix, TRUE_CALLS).toFixed(2)}</strong> calls a song; the old one brought 5.30.</FlowReadout>
    <Key items={[{ name: 'white line: old chance', line: true, c: ink.text }, { name: 'arrow up: wants its style likelier; down: rarer', shape: 'triangle', c: ink.folk }, { name: 'hollow: silent', shape: 'circle', c: ink.muted, hollow: true }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: where a good action rests */

export const CHANCES = [0.01, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
export const REST_CLIPS = [0.1, 0.2, 0.3];
export function RestLab() {
  const [i, setI] = useState(3), [k, setK] = useState(1), p = CHANCES[i], clip = REST_CLIPS[k];
  const end = rest(p, clip), final = end.never ? 1 : p * end.good, edge = p * (1 + clip);
  return <FlowLab id="ppo-rest-lab" label="Where does the good action come to rest?">
    <Canvas label={end.never ? `Old chance ${p}. The edge would be at ${num(edge, 3)}, above 1, so it is never reached. The chance drifts towards 1.` : `Old chance ${p}, edge at ${num(edge, 3)}, resting chance ${num(final, 3)}, ${num(end.good, 2)} times the old chance. The others rest at ${num(end.others, 2)} times theirs.`} max={400} height={92}>
      {E => { const X = v => 4 + v / 1.2 * (E - 8);
        return <g><R x={X(0)} y={26} w={X(1) - X(0)} h={22} r={0} c={ink.neutral} fill={ink.neutral} o={0.1} /><R x={X(0)} y={26} w={X(final) - X(0)} h={22} r={0} c={ink.folk} fill={ink.folk} o={end.never ? 0.15 : 0.4} dash={end.never ? '4 3' : undefined} />
          <L plain c={ink.text} sw={2.4} p={[[X(p), 20], [X(p), 54]]} /><L plain c={ink.bad} sw={2} dash="4 3" p={[[X(edge), 20], [X(edge), 54]]} />
          {[0, 0.5, 1].map(v => <T key={v} x={X(v)} y={68} a={v ? 'middle' : 'start'} c={ink.muted}>{v}</T>)}<T x={X(0.5)} y={85} c={ink.muted}>chance of the good action</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Old chance" value={i} min={0} max={CHANCES.length - 1} step={1} onChange={setI} format={v => String(CHANCES[v])} />
      <FlowSlider name="Clip width" value={k} min={0} max={REST_CLIPS.length - 1} step={1} onChange={setK} format={v => String(REST_CLIPS[v])} />
    </FlowControls>
    <FlowReadout>{end.never ? <>The edge is at {edge.toFixed(3)}. No chance can be that high, so the good action <strong>never goes silent</strong>, and the KL grows without an upper limit.</>
      : <>The good action rests at <strong>{end.good.toFixed(2)}</strong> times its old chance, the others at {end.others.toFixed(2)} times theirs. KL: <strong>{end.kl.toFixed(3)}</strong>.</>}</FlowReadout>
    <Key items={[{ name: 'old chance', line: true, c: ink.text }, { name: 'its edge, (1 + clip) × old chance', line: true, c: ink.bad, dash: '4 3' }, { name: end.never ? 'where it drifts: towards 1' : 'where it rests', shape: 'square', c: ink.folk }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: the instruments */

const RUN_NAMES = { healthy: 'unchanged, step 0.003', 'step x 30': 'step 0.09, 30 times larger', 'no clipping': 'clipping removed, step 0.003' };
const DIALS = [['kl', 'KL of the update', 4], ['clip_fraction', 'clip fraction', 2], ['silent', 'silent samples', 2], ['max_ratio', 'largest ratio', 1], ['explained', 'explained variance', 3]];
export function PanelLab() {
  const { data, error } = useSaved('runs-summary.json');
  const [name, setName] = useState('healthy'), [update, setUpdate] = useState(10);
  if (!data) return <Waiting error={error} what="saved runs" />;
  const arm = data.watch.find(a => a.arm === name), tests = arm.evaluation, at = Math.floor(update / 5) - 1;
  const log = v => Math.log10(Math.max(v, 1e-4));
  return <FlowLab id="ppo-panel-lab" label="What does each instrument tell you?">
    <Canvas label={`${RUN_NAMES[name]}, KL of each update, on a scale where each line is a hundred times the one below. At update ${update}: ${arm.kl.run[update - 1]}.`} max={400} height={128}>
      {E => { const left = 40, right = E - 6, X = i => left + (i - 1) / 29 * (right - left), Y = v => 8 + (3 - log(v)) / 7 * 92, c = name === 'healthy' ? ink.clip : ink.none;
        return <g>{[1e-3, 1e-1, 10, 1000].map(v => <g key={v}><L plain c={ink.grid} sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 4} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain close c="none" fill={c} o={0.16} p={[...arm.kl.high.map((v, i) => [X(i + 1), Y(v)]), ...arm.kl.low.map((v, i) => [X(i + 1), Y(v)]).reverse()]} />
          <L plain c={c} sw={2} p={arm.kl.run.map((v, i) => [X(i + 1), Y(v)])} /><Mark x={X(update)} y={Y(arm.kl.run[update - 1])} size={4.4} c={ink.pop} />
          {[1, 10, 20, 30].map(v => <T key={v} x={X(v)} y={122} c={ink.muted}>{v}</T>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Run" options={Object.entries(RUN_NAMES)} value={name} onChange={setName} />
      <FlowSlider name="Update" value={update} min={1} max={30} step={1} onChange={setUpdate} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>{DIALS.map(([key, title, digits]) => <span key={key} className="ppo-dial">{title} <strong>{arm[key].run[update - 1].toFixed(digits).replace('-', '−')}</strong> </span>)}
      <span className="ppo-dial">last test return <strong>{at < 0 ? 'none yet' : tests[at].toFixed(0).replace('-', '−')}</strong></span></FlowReadout>
    <Key items={[{ name: 'KL by update, in the run with the middle final score', line: true, c: name === 'healthy' ? ink.clip : ink.none }, { name: 'shaded: all 16 runs', shape: 'square', c: ink.muted }]} />
  </FlowLab>;
}

import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Clip, Dot, Heat, Key, L, Pick, R, T, Waiting, ink, num, useSaved } from './EbmShared.jsx';
import { Axis, box } from './EbmFigures.jsx';
import { LINE, LINE_DATA, STRIPS, changes, compose, inkCount, lineTraining, noiseError, normal, onUpper, stripModel } from '../../../data/ebm-models.js';

const fmt = (v, d = 3) => num(v, d);

/* ------------------------------------------------------------ section 1: eight strips */

export function StripLab() {
  const [J, setJ] = useState(1), [b, setB] = useState(0), [shift, setShift] = useState('0');
  const model = stripModel(J, b, Number(shift));
  return <FlowLab id="ebm-strip-lab" label="Which changes to an energy change the probabilities?">
    <Canvas label={`Eight strips of three pixels with their energies and probabilities. ${STRIPS.map((s, i) => `${s.join('')}: energy ${fmt(model.energy[i], 2)}, probability ${fmt(model.p[i], 3)}`).join('; ')}.`} max={330} height={8 * 21 + 18}>
      {E => { const b0 = 104, b1 = E - 42;
        return <g>
          <T x={22} y={11} c={ink.muted}>strip</T><T x={88} y={11} a="end" c={ink.param}>energy</T><T x={b0} y={11} a="start" c={ink.computed}>probability</T>
          {STRIPS.map((s, i) => { const y = 18 + i * 21, w = model.p[i] * (b1 - b0);
            return <g key={i}>
              {s.map((v, j) => <R key={j} x={4 + j * 12} y={y + 2} w={12} h={12} r={0} sw={1.2} fill={v ? '#f4f4f4' : '#080808'} />)}
              <T x={88} y={y + 12} a="end" c={ink.param}>{fmt(model.energy[i], 1)}</T>
              <R x={b0} y={y + 2} w={w} h={12} r={0} sw={0} c="none" fill={ink.computed} o={0.75} />
              <T x={b0 + w + 4} y={y + 12} a="start" c={ink.text}>{model.p[i] < 0.0005 ? '<.001' : model.p[i].toFixed(3).replace(/^0/, '')}</T>
            </g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name={"Cost of a change,\u00a0J"} value={J} min={-2} max={3} step={0.1} onChange={setJ} format={v => fmt(v, 1)} />
      <FlowSlider name={"Reward per white pixel,\u00a0b"} value={b} min={-2} max={2} step={0.1} onChange={setB} format={v => fmt(v, 1)} />
      <FlowChoice label="Add to every energy" options={[['0', 'nothing'], ['5', '5']]} value={shift} onChange={setShift} />
    </FlowControls>
    <FlowReadout>Z = <strong>{fmt(model.Z, 4)}</strong>. The strip 000 has {changes(STRIPS[0])} changes and {inkCount(STRIPS[0])} white pixels, so its energy is {fmt(model.energy[0], 1)} and its probability e<sup>{fmt(-model.energy[0], 1)}</sup> / Z = <strong>{fmt(model.p[0], 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: both terms, or only the data term */

const STEPS = 60, RUNS = { both: lineTraining('both', STEPS), data: lineTraining('data', STEPS) };
export function TermsLab() {
  const [rule, setRule] = useState('data'), [step, setStep] = useState(20);
  const now = RUNS[rule][step], start = RUNS[rule][0];
  return <FlowLab id="ebm-terms-lab" label="What goes wrong if training only lowers the energy of the data?">
    <Canvas label={`After ${step} steps with ${rule === 'both' ? 'both terms' : 'the data term only'}. Upper panel: the energy along the line from −3 to 3. Lower panel: the data density, with a tall peak near −1.2 and a lower one near 1.3, and the model density, whose highest point is ${fmt(Math.max(...now.density), 2)}. Average energy of the data ${fmt(now.level, 2)}; loss ${fmt(now.loss, 3)} nats.`} max={340} height={264}>
      {E => { const p = box(-3, 3, -26, 3, 30, E - 8, 18, 88), q = box(-3, 3, 0, 2.8, 30, E - 8, 132, 236);
        return <g>
          <T x={30} y={11} a="start" c={ink.param}>energy</T><T x={30} y={121} a="start" c={ink.computed}>densities</T>
          {[0, -10, -20].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[p.left, p.Y(v)], [p.right, p.Y(v)]]} /><T x={22.5} y={p.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {[0, 1, 2].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[q.left, q.Y(v)], [q.right, q.Y(v)]]} /><T x={22.5} y={q.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={ink.param} sw={2.2} p={LINE.map((x, i) => [p.X(x), p.Y(now.energy[i])])} />
          <L plain close c="none" sw={0} fill={ink.input} o={0.28} p={[[q.X(LINE[0]), q.bottom], ...LINE.map((x, i) => [q.X(x), q.Y(LINE_DATA[i])]), [q.X(LINE.at(-1)), q.bottom]]} />
          <L plain c={ink.computed} sw={2.2} p={LINE.map((x, i) => [q.X(x), q.Y(now.density[i])])} />
          <Axis b={q} ticks={[-3, -2, -1, 0, 1, 2, 3]} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'data density', shape: 'square', c: ink.input }, { name: 'model density', line: true, c: ink.computed }]} />
    <FlowControls>
      <FlowChoice label="Each step uses" options={[['data', 'data term'], ['both', 'both']]} value={rule} onChange={setRule} />
      <FlowSlider name="Gradient steps" value={step} min={0} max={STEPS} step={1} onChange={setStep} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>The average energy of the data is <strong>{fmt(now.level, 2)}</strong> (it began at {fmt(start.level, 2)}). The loss, −log p averaged over the data, is <strong>{fmt(now.loss, 3)} nats</strong> (it began at {fmt(start.loss, 3)}).</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: learned density, and where the chains are */

const RULES = [['exact', 'exact model term'], ['short', '20 steps from noise'], ['kept', 'kept chains, 5% restarts'], ['stay', 'kept chains, no restarts'], ['data', '20 steps from data (CD)'], ['score', 'score matching'], ['denoise', 'denoising score matching'], ['nce', 'noise-contrastive']];
const STOPS = [0, 5, 20, 100, 500, 2000, 10000], word = v => v.toLocaleString('en-US');
export function ChainsLab() {
  const { data, error } = useSaved('plane_energies.json');
  const [rule, setRule] = useState('short'), [stop, setStop] = useState(2);
  const points = data ? data.rules[rule].chains[STOPS[stop]] : null;
  const share = useMemo(() => (points ? points.filter(onUpper).length / points.length : 0), [points]);
  if (!data) return <Waiting error={error} what="trained energies" />;
  const saved = data.rules[rule], top = Math.max(...data.truth), [distance, dense] = saved.runs[saved.shown];
  return <FlowLab id="ebm-chains-lab" label="Do the chains show what the energy learned?">
    <Canvas label={`The square from −3 to 3. The shading is the density learned with the rule ${RULES.find(r => r[0] === rule)[1]}; its upper crescent holds ${fmt(dense, 2)} of the probability. The dots are 300 chains after ${word(STOPS[stop])} steps from noise; ${fmt(share, 2)} of them are nearer the upper crescent.`} max={290} height={E => E - 2}>
      {E => { const size = E - 21, b = box(-3, 3, -3, 3, 20, 20 + size, 2, 2 + size);
        return <g>
          <Heat x={20} y={2} size={size} up values={saved.density} top={top} />
          <Clip x={20} y={2} w={size} h={size}>{points.map(([x, y], i) => <Dot key={i} x={b.X(x)} y={b.Y(y)} r={1.7} c={ink.param} o={0.9} />)}</Clip>
          {[-2, 0, 2].map(v => <g key={v}><T x={b.X(v)} y={size + 14} c={ink.muted}>{num(v)}</T><T x={16} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'learned density', shape: 'square', c: ink.computed }, { name: '300 chains', shape: 'circle', c: ink.param }]} />
    <FlowControls>
      <Pick label="Model term used in training" value={rule} options={RULES} onChange={setRule} />
      <FlowSlider name="Steps from noise" value={stop} min={0} max={STOPS.length - 1} step={1} onChange={setStop} format={v => word(STOPS[v])} />
    </FlowControls>
    <FlowReadout>Upper crescent: <strong>{share.toFixed(2)}</strong> of the chains, <strong>{dense.toFixed(3)}</strong> of the learned density, 0.700 of the truth. The learned density is {fmt(distance, distance > 2 ? 1 : 3)} nats from the truth.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the choice of noise */

const XS = Array.from({ length: 281 }, (_, i) => -4 + i * 0.05);
export function NoiseLab() {
  const [centre, setCentre] = useState(4), [width, setWidth] = useState(1);
  const wrong = noiseError(centre, width, 1000), chance = x => { const p = normal(x, 0, 1), q = normal(x, centre, width); return p + q > 0 ? p / (p + q) : 0.5; };
  return <FlowLab id="ebm-noise-lab" label="Which noise makes log Z easy to learn?">
    <Canvas label={`Upper panel, on the line from −4 to 10: the data density, a normal at 0 with width 1, and the noise density, a normal at ${fmt(centre, 1)} with width ${fmt(width, 1)}. Lower panel: the best classifier's probability that a point is data. Expected error of log Z ${fmt(wrong, 3)}.`} max={340} height={224}>
      {E => { const p = box(-4, 10, 0, 1.35, 30, E - 8, 18, 98), q = box(-4, 10, 0, 1, 30, E - 8, 140, 196);
        return <g>
          <T x={30} y={11} a="start" c={ink.text}>densities</T><T x={30} y={131} a="start" c={ink.param}>P(data | x)</T>
          {[0, 0.5, 1].map(v => <g key={v}><T x={22.5} y={p.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T><T x={22.5} y={q.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T><L plain c="#2b2824" sw={1} p={[[p.left, p.Y(v)], [p.right, p.Y(v)]]} /><L plain c="#2b2824" sw={1} p={[[q.left, q.Y(v)], [q.right, q.Y(v)]]} /></g>)}
          <L plain c={ink.input} sw={2.2} p={XS.map(x => [p.X(x), p.Y(normal(x, 0, 1))])} />
          <L plain c={ink.neutral} sw={2.2} dash="6 4" p={XS.map(x => [p.X(x), p.Y(normal(x, centre, width))])} />
          <L plain c={ink.param} sw={2.2} p={XS.map(x => [q.X(x), q.Y(chance(x))])} />
          <Axis b={q} ticks={[-4, -2, 0, 2, 4, 6, 8, 10]} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'data', line: true, c: ink.input }, { name: 'noise', line: true, c: ink.neutral, dash: '6 4' }]} />
    <FlowControls>
      <FlowSlider name="Centre of the noise" value={centre} min={0} max={5} step={0.5} onChange={setCentre} format={v => fmt(v, 1)} />
      <FlowSlider name="Width of the noise" value={width} min={0.3} max={3} step={0.1} onChange={setWidth} format={v => fmt(v, 1)} />
    </FlowControls>
    <FlowReadout>With 1,000 points of each kind, the learned log Z would typically miss the true value by <strong>{wrong > 0.5 ? 'more than 0.5' : wrong < 0.0005 ? 'less than 0.001' : fmt(wrong, 3)}</strong> {wrong > 0.5 ? '(too large an error for the large-sample formula to give a reliable figure)' : '(one standard deviation, large-sample formula)'}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: composing two energies */

const KINDS = [['a', 'ring'], ['b', 'spot'], ['and', 'ring and spot'], ['or', 'ring or spot'], ['not', 'ring, not spot']];
export function ComposeLab() {
  const [kind, setKind] = useState('or'), [shift, setShift] = useState(0);
  const model = useMemo(() => compose(kind, shift), [kind, shift]);
  const parts = useMemo(() => { const a = Math.exp(compose('a', shift).logZ), b = Math.exp(compose('b', shift).logZ); return b / (a + b); }, [shift]);
  return <FlowLab id="ebm-compose-lab" label="When does an unknown constant matter?">
    <Canvas label={`Density over the square from −2.4 to 2.4 of ${KINDS.find(k => k[0] === kind)[1]}, with ${fmt(shift, 1)} added to the spot's energy. ${{ a: 'A ring of radius 1.4.', b: 'A round spot at (1, 0.6).', and: 'A short arc where the ring passes the spot.', or: 'The ring and the spot together.', not: 'The ring, faded where it passes the spot.' }[kind]}`} max={270} height={E => E - 2}>
      {E => { const size = E - 21, b = box(-2.4, 2.4, -2.4, 2.4, 20, 20 + size, 2, 2 + size);
        return <g><Heat x={20} y={2} size={size} values={model.density} top={Math.max(...model.density)} />
          {[-2, 0, 2].map(v => <g key={v}><T x={b.X(v)} y={size + 14} c={ink.muted}>{num(v)}</T><T x={16} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Combine" value={kind} options={KINDS} onChange={setKind} />
      <FlowSlider name="Added to the spot’s energy" value={shift} min={-3} max={3} step={0.5} onChange={setShift} format={v => fmt(v, 1)} />
    </FlowControls>
    <FlowReadout>log Z = {fmt(model.logZ, 2)}, highest density <strong>{fmt(Math.max(...model.density), 2)}</strong>. {kind === 'or' ? <>The spot contributes <strong>{fmt(parts, 2)}</strong> of the mixture.</> : kind === 'a' ? 'The spot is not used here, so the added constant changes nothing.' : 'The added constant moves log Z only.'}</FlowReadout>
  </FlowLab>;
}

import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { rbmDefault, binaryStates, tinyDistribution, hiddenProbabilities, statistics, updateTiny, probabilityFlow, tinyDraw, particleTrace, persistenceTrace, rbmMetrics } from '../../data/rbm-models.js';
import { SwitchGraph, ProbabilityBars, RbmFigure, RbmStateTable, RbmTable, rbmNumber as f, scientific, stateName, vector } from './RbmElements.jsx';
import libraryModel from '../../data/rbm-library-model.js';
const states = binaryStates(2);
const options = states.map((v, i) => [i, stateName(v)]);

// Each investigation has its own explicitly stated fixed model, rather than
// silently inheriting unrelated edits from an earlier section.
function BinaryState({ values }) {
  return <span className="rbm-binary-state" aria-label={'binary state ' + stateName(values)}>{values.map((value, i) => <b key={i}>{value}</b>)}</span>;
}
function Distribution({ model, offset = 0 }) {
  const distribution = tinyDistribution(model, offset);
  return <ProbabilityBars title="Probability of each visible pair" rows={states.map((v, i) => ({ label: stateName(v), current: distribution.p[i] }))} />;
}
export function RbmGeneralFigure() {
  const [interaction, setInteraction] = useState(Math.log(3));
  const mass = [1, 1, 1, Math.exp(interaction)], total = mass.reduce((a, b) => a + b, 0);
  const marginal = (1 + mass[3]) / total;
  return <FlowLab id="rbm-general" label="Direct interaction between two binary variables">
    <SwitchGraph model={{ ...rbmDefault(), w: [[interaction], [interaction]] }} visible={[1, 1]} hidden={0} general />
    <ProbabilityBars title="Probability of each pair" rows={states.map((v, i) => ({ label: stateName(v), current: mass[i] / total }))} />
    <FlowControls><FlowSlider name="Direct interaction J" value={interaction} min={-3} max={3} step={.05} onChange={setInteraction} /></FlowControls>
    <FlowReadout>State 11 has mass exp(J) = <strong>{f(mass[3])}</strong>; the other masses stay 1. Both-on probability is <strong>{f(mass[3] / total)}</strong>, whereas multiplying the two marginal on-probabilities gives <strong>{f(marginal ** 2)}</strong>. At J = 0 these agree.</FlowReadout>
  </FlowLab>;
}
export function RbmHiddenSumFigure({ model = rbmDefault() }) {
  const distribution = tinyDistribution(model);
  return <div className="rbm-hidden-sums">{states.map((v, i) => {
    const rows = distribution.joint.slice(2 * i, 2 * i + 2);
    const sum = f(rows.reduce((total, row) => total + Math.exp(-row.energy), 0), 3);
    return <svg key={i} viewBox="0 0 280 118" role="img" aria-label={'Visible ' + stateName(v) + ' has two hidden alternatives; their masses add to ' + sum}>
      <path d="M128 36 L84 63 M152 36 L196 63" fill="none" stroke="#aaa" />
      <rect x="118" y="6" width="44" height="30" rx="15" fill="#7cc8db22" stroke="#7cc8db" /><text x="140" y="26" textAnchor="middle">{stateName(v)}</text>
      <text x="6" y="26">visible</text><text x="274" y="26" textAnchor="end">sum {sum}</text>
      {rows.map((row, j) => <g key={j}><circle cx={70 + 140 * j} cy="75" r="17" fill="#bd9ee522" stroke="#bd9ee5" /><text x={70 + 140 * j} y="80" textAnchor="middle">h={row.h}</text><text x={70 + 140 * j} y="111" textAnchor="middle">mass {f(Math.exp(-row.energy), 3)}</text></g>)}
    </svg>;
  })}</div>;
}
export function RbmEnergyLab() {
  const [weights, setWeights] = useState([Math.log(3), Math.log(3)]);
  const [biases, setBiases] = useState([0, 0]);
  const [hiddenBias, setHiddenBias] = useState(0);
  const edgeModel = { ...rbmDefault(), w: weights.map(w => [w]) };
  const visibleModel = { ...rbmDefault(), a: biases };
  const hiddenModel = { ...rbmDefault(), b: [hiddenBias] };
  return <>
    <FlowLab id="rbm-energy" label="Change the two cross-layer interactions">
      <SwitchGraph model={edgeModel} visible={[1, 1]} hidden={1} />
      <Distribution model={edgeModel} />
      <FlowControls>{weights.map((w, i) => <FlowSlider key={i} name={'Interaction W' + '₁₂'[i]} value={w} min={-4} max={4} step={.05} onChange={value => setWeights(old => old.map((x, j) => j === i ? value : x))} />)}</FlowControls>
      <FlowReadout>Biases stay zero. p(10) = <strong>{f(tinyDistribution(edgeModel).p[2])}</strong> and p(01) = <strong>{f(tinyDistribution(edgeModel).p[1])}</strong>. The drawn state (v = 11, h = 1) has energy <strong>{f(-weights[0] - weights[1])}</strong>.</FlowReadout>
    </FlowLab>
    <p>Those edges reward joint on-states. A bias instead rewards a single switch, regardless of the other layer. In this separate investigation, the edges return to ln 3 and the hidden bias stays zero.</p>
    <FlowLab id="rbm-visible-bias" label="Change the two visible biases">
      <Distribution model={visibleModel} />
      <FlowControls>{biases.map((bias, i) => <FlowSlider key={i} name={'Visible bias a' + '₁₂'[i]} value={bias} min={-4} max={4} step={.05} onChange={value => setBiases(old => old.map((x, j) => j === i ? value : x))} />)}</FlowControls>
      <FlowReadout>The visible on-probabilities are <strong>{vector(tinyDistribution(visibleModel).marginals)}</strong>. A positive a₁ rewards both 10 and 11; it does not reward 01.</FlowReadout>
    </FlowLab>
    <p>The last bias rewards the unobserved switch. Visible biases are back at zero here. Each small drawing fixes one visible pair and shows both values the hidden switch can take, with the mass of each.</p>
    <FlowLab id="rbm-hidden-bias" label="Change the hidden bias">
      <RbmHiddenSumFigure model={hiddenModel} />
      <FlowControls><FlowSlider name="Hidden bias b" value={hiddenBias} min={-4} max={4} step={.05} onChange={setHiddenBias} /></FlowControls>
      <Distribution model={hiddenModel} />
      <FlowReadout>Both interactions stay ln 3. The hidden marginal on-probability is <strong>{f(tinyDistribution(hiddenModel).hidden)}</strong>. Increasing b multiplies every h = 1 mass, before the common normalization.</FlowReadout>
    </FlowLab>
  </>;
}
export function RbmOffsetLab() {
  const [offset, setOffset] = useState(0);
  return <FlowLab id="rbm-offset" label="Shift every energy by the same amount">
    <ProbabilityBars title="Probability of each pair, with J = ln 3" rows={states.map((v, i) => ({ label: stateName(v), current: (i === 3 ? 3 : 1) / 6 }))} />
    <FlowControls><FlowSlider name="Common energy offset" value={offset} min={-100} max={100} step={1} onChange={setOffset} /></FlowControls>
    <FlowReadout>With J fixed at ln 3, every mass gains the same factor exp(−offset). log Z becomes <strong>{f(Math.log(6) - offset)}</strong>, but p(11) stays <strong>0.5</strong>. Changing a score and changing a normalized probability are different operations.</FlowReadout>
  </FlowLab>;
}
export function RbmConditionalLab() {
  const [index, setIndex] = useState(3);
  const probability = hiddenProbabilities(states[index], rbmDefault())[0];
  const onMass = Math.exp(states[index].reduce((sum, v) => sum + v * Math.log(3), 0));
  return <FlowLab id="rbm-conditional" label="Normalize two hidden alternatives with visible values fixed">
    <SwitchGraph model={rbmDefault()} visible={states[index]} hidden="?" />
    <ProbabilityBars title="Hidden value, given the drawn visible pair" rows={[{ label: 'h=0', current: 1 - probability }, { label: 'h=1', current: probability }]} />
    <FlowControls><FlowChoice label="Fixed visible pair" options={options} value={index} onChange={setIndex} /></FlowControls>
    <FlowReadout>For visible <strong>{stateName(states[index])}</strong>, hidden masses are 1 and <strong>{f(onMass)}</strong>, so p(h = 1 | v) is <strong>{f(probability)}</strong>. The hidden value remains a binary draw; its probability may be fractional.</FlowReadout>
  </FlowLab>;
}
export function RbmParameterLab() {
  const [model, setModel] = useState(rbmDefault), [coefficient, setCoefficient] = useState(0), [event, setEvent] = useState(7);
  const values = [...model.w.flat(), ...model.a, ...model.b];
  const distribution = tinyDistribution(model), inspected = distribution.joint[event];
  const setValue = value => {
    const next = values.map((x, i) => i === coefficient ? value : x);
    setModel({ w: [[next[0]], [next[1]]], a: next.slice(2, 4), b: [next[4]] });
  };
  return <FlowLab id="rbm-parameters" label="Assemble an arbitrary three-switch probability model">
    <Distribution model={model} /><SwitchGraph model={model} visible={inspected.v} hidden={inspected.h} />
    <FlowControls>
      <label className="rbm-flow-select">Parameter to edit<select value={coefficient} onChange={event => setCoefficient(Number(event.target.value))}>{['W₁','W₂','a₁','a₂','b'].map((name, i) => <option key={name} value={i}>{name}</option>)}</select></label>
      <FlowSlider name={'Value of ' + ['W₁','W₂','a₁','a₂','b'][coefficient]} value={values[coefficient]} min={-6} max={6} step={.05} onChange={setValue} />
      <label className="rbm-flow-select">State to draw<select value={event} onChange={event => setEvent(Number(event.target.value))}>{distribution.joint.map((row, i) => <option key={i} value={i}>v={stateName(row.v)}, h={row.h}</option>)}</select></label>
    </FlowControls>
    <FlowReadout>Drawn state: energy <strong>{f(inspected.energy)}</strong>, probability <strong>{f(inspected.probability, 6)}</strong>. Visible on-probabilities <strong>{vector(distribution.marginals)}</strong>; covariance <strong>{f(distribution.covariance, 6)}</strong>.</FlowReadout>
    <RbmStateTable distribution={distribution} />
  </FlowLab>;
}
export function RbmEnumerationFigure() {
  const [visible, setVisible] = useState(64), [hidden, setHidden] = useState(8);
  return <FlowLab id="rbm-enumeration" label="Count the configurations of the smaller layer">
    <RbmFigure title="One fixed hidden vector leaves separate visible choices" width={280} height={190}>
      {[0, 1, 2].map(i => <g key={i}><circle cx={50 + 90 * i} cy="35" r="17" stroke="#bd9ee5" fill="#bd9ee522" /><text x={50 + 90 * i} y="40" textAnchor="middle">h{'₁₂₃'[i]}</text>{[0, 1, 2].map(j => <line key={j} x1={50 + 90 * i} y1="52" x2={50 + 90 * j} y2="100" stroke="#e6b854" opacity=".4" />)}</g>)}
      {[0, 1, 2].map(i => <g key={i}><circle cx={50 + 90 * i} cy="118" r="17" stroke="#7cc8db" fill="#7cc8db22" /><text x={50 + 90 * i} y="123" textAnchor="middle">v{'₁₂₃'[i]}</text><text x={50 + 90 * i} y="158" textAnchor="middle">0 or 1</text></g>)}
      <text x="140" y="184" textAnchor="middle">schematic: more units omitted</text>
    </RbmFigure>
    <FlowControls><FlowSlider name="Visible binary units D" value={visible} min={1} max={80} step={1} onChange={setVisible} /><FlowSlider name="Hidden binary units H" value={hidden} min={1} max={30} step={1} onChange={setHidden} /></FlowControls>
    <FlowReadout>Visible enumeration would visit <strong>{(1n << BigInt(visible)).toLocaleString('en-US')}</strong> states; hidden enumeration visits <strong>{(1n << BigInt(hidden)).toLocaleString('en-US')}</strong>. Enumerate the layer with fewer states and sum the other one in closed form.</FlowReadout>
  </FlowLab>;
}
function StatisticsFigure({ result }) {
  return <figure className="rbm-statistics"><div className="rbm-statistic-key">Cyan: data average. Violet: model average. A full-width bar is 1.</div>{['W₁', 'W₂', 'a₁', 'a₂', 'b'].map((name, i) => <div key={name}><span>{name}: {f(result.positive[i])} − {f(result.negative[i])} = <strong>{f(result.gradient[i])}</strong></span><div className="rbm-statistic-track"><i style={{ width: result.positive[i] * 100 + '%', background: '#7cc8db' }} /></div><div className="rbm-statistic-track"><i style={{ width: result.negative[i] * 100 + '%', background: '#bd9ee5' }} /></div></div>)}</figure>;
}
export function RbmGradientLab() {
  const [mixture, setMixture] = useState(1), [rate, setRate] = useState(.1), [modelData, setModelData] = useState(false);
  const model = rbmDefault();
  const counts = modelData ? tinyDistribution(model).p : [0, 0, 1 - mixture, mixture];
  const result = statistics(model, counts), updated = updateTiny(model, result.gradient, rate);
  return <FlowLab id="rbm-gradient" label="Compare data and model expectations before a simultaneous update">
    <StatisticsFigure result={result} />
    <FlowControls><FlowSlider name="Share of 11 in the data; the rest is 10" value={mixture} min={0} max={1} step={.01} onChange={value => { setMixture(value); setModelData(false); }} /><FlowSlider name="Learning rate" value={rate} min={0} max={.5} step={.01} onChange={setRate} /><button type="button" onClick={() => setModelData(true)}>Use the model as data</button></FlowControls>
    <FlowReadout>{modelData ? 'The data are the model’s own four probabilities, so every difference is zero.' : 'The model stays fixed.'} Mean data log probability: <strong>{f(result.logLikelihood, 6)}</strong> before the update, <strong>{f(statistics(updated, counts).logLikelihood, 6)}</strong> after.</FlowReadout>
    <RbmTable caption="One simultaneous update" headers={['Parameter', 'Before', 'After']} rows={['W₁', 'W₂', 'a₁', 'a₂', 'b'].map((name, i) => [name, f([...model.w.flat(), ...model.a, ...model.b][i]), f([...updated.w.flat(), ...updated.a, ...updated.b][i])])} />
  </FlowLab>;
}
export function RbmEmpiricalLab() {
  const [counts, setCounts] = useState([0, 0, 0, 1]);
  const [index, setIndex] = useState(3);
  const total = counts.reduce((a, b) => a + b, 0);
  const result = total ? statistics(rbmDefault(), counts) : null;
  return <FlowLab id="rbm-empirical" label="Build an arbitrary empirical distribution">
    <ProbabilityBars title="Share of each pair in the data" rows={states.map((v, i) => ({ label: stateName(v), current: total ? counts[i] / total : 0 }))} />
    <FlowControls><FlowChoice label="Mass to edit" value={index} onChange={setIndex} options={options} /><FlowSlider name={'Data mass for ' + stateName(states[index])} value={counts[index]} min={0} max={10} step={.1} onChange={value => setCounts(old => old.map((x, i) => i === index ? value : x))} /></FlowControls>
    <FlowReadout>{result ? <>The masses sum to <strong>{f(total)}</strong> and are normalized before averaging. All five exact gradients are <strong>{vector(result.gradient)}</strong>.</> : 'All data masses are zero. No empirical distribution or likelihood gradient is defined; the empty bars are not a uniform distribution.'}</FlowReadout>
  </FlowLab>;
}
export function RbmHandDrawLab() {
  const [uniforms, setUniforms] = useState([.4, .3, .6]);
  const draw = tinyDraw([1, 0], rbmDefault(), uniforms);
  const names = ['h', 'v₁', 'v₂'], results = [draw.hidden, ...draw.next];
  return <FlowLab id="rbm-hand-draw" label="One binary Gibbs draw, with explicit uniform numbers">
    <SwitchGraph model={rbmDefault()} visible={[1, 0]} hidden={draw.hidden} />
    <RbmFigure title="Each draw is 1 when its uniform number falls inside the violet segment" width={280} height={168}>
      {[draw.ph, ...draw.pv].map((probability, i) => <g key={i}><text x="20" y={18 + 56 * i}>{names[i]}: p={f(probability)} u={f(uniforms[i], 3)} → {results[i]}</text><line x1="20" y1={36 + 56 * i} x2="260" y2={36 + 56 * i} stroke="#aaa" /><line x1="20" y1={36 + 56 * i} x2={20 + 240 * probability} y2={36 + 56 * i} stroke="#bd9ee5" strokeWidth="8" /><circle cx={20 + 240 * uniforms[i]} cy={36 + 56 * i} r="6" fill="#eee" /></g>)}
    </RbmFigure>
    <FlowControls>{uniforms.map((u, i) => <FlowSlider key={i} name={'Uniform for ' + names[i]} value={u} min={0} max={.999} step={.001} onChange={value => setUniforms(old => old.map((x, j) => i === j ? value : x))} />)}</FlowControls>
    <FlowReadout>The hidden draw gives <strong>{draw.hidden}</strong>, which sets both visible probabilities. The next visible pair is <strong>{stateName(draw.next)}</strong>.</FlowReadout>
  </FlowLab>;
}
export function RbmChainLab() {
  const [initial, setInitial] = useState(3), [steps, setSteps] = useState(1), [equilibriumStart, setEquilibriumStart] = useState(false);
  const model = rbmDefault(), equilibrium = tinyDistribution(model).p;
  const q0 = equilibriumStart ? equilibrium : equilibrium.map((_, i) => Number(i === initial));
  const flow = probabilityFlow(model, q0, steps), current = flow.traces.at(-1);
  const dataStats = statistics(model, q0), negative = statistics(model, current.mass).positive;
  return <FlowLab id="rbm-chain" label="Evolve exact distribution mass under fixed-parameter Gibbs transitions">
    <ProbabilityBars title={'Exact probability after ' + steps + (steps === 1 ? ' transition' : ' transitions')} baselineLabel="model distribution" rows={states.map((v, i) => ({ label: stateName(v), current: current.mass[i], baseline: equilibrium[i] }))} />
    <FlowControls><FlowChoice label="Start at" options={options} value={initial} onChange={value => { setInitial(value); setEquilibriumStart(false); }} /><FlowSlider name="Full hidden–visible transitions" value={steps} min={0} max={30} step={1} onChange={setSteps} /><button type="button" onClick={() => setEquilibriumStart(true)}>Start at the model distribution</button></FlowControls>
    <FlowReadout>Total variation from the model distribution: <strong>{f(current.tv, 9)}</strong>. Expected gradient after this many steps: <strong>{vector(dataStats.positive.map((x, i) => x - negative[i]))}</strong>; exact gradient: <strong>{vector(dataStats.gradient)}</strong>.</FlowReadout>
    <RbmTable caption="Probability of each next pair; every row sums to 1" headers={['From / to', '00', '01', '10', '11']} rows={flow.transition.map((row, i) => [stateName(states[i]), ...row.map(x => f(x, 6))])} />
  </FlowLab>;
}
export function RbmParticleLab() {
  const [seed, setSeed] = useState(19), [steps, setSteps] = useState(4);
  const trace = particleTrace([1, 1], rbmDefault(), steps, seed);
  return <FlowLab id="rbm-particle" label="Follow one sampled trajectory from 11">
    <div className="rbm-particle-path">{[[1, 1], ...trace.map(row => row.next)].map((v, i) => <span key={i}>{i > 0 && <span aria-hidden="true"> → </span>}<BinaryState values={v} /><small>{i === 0 ? 'start' : 'draw ' + i}</small></span>)}</div>
    <FlowControls><FlowSlider name="Sampled transitions" value={steps} min={1} max={12} step={1} onChange={setSteps} /><FlowSlider name="Random seed" value={seed} min={0} max={100} step={1} onChange={setSeed} /></FlowControls>
    <FlowReadout>This path ends at <strong>{stateName(trace.at(-1).next)}</strong>.</FlowReadout>
    <RbmTable caption="Every probability, uniform number and state on this path" headers={['Step', 'Input', 'p hidden', 'u hidden', 'h', 'p visible', 'u visible', 'Output']} rows={trace.map((row, i) => [i + 1, stateName(row.previous), f(row.ph), f(row.uniforms[0], 3), row.hidden, vector(row.pv), '[' + row.uniforms.slice(1).map(u => f(u, 3)).join(', ') + ']', stateName(row.next)])} />
  </FlowLab>;
}
export function RbmPersistenceLab() {
  const [second, setSecond] = useState(0), [seed, setSeed] = useState(31);
  const batches = [[[1, 1], [1, 1], [1, 0], [0, 1]], [states[second], [0, 1], [1, 0], [1, 0]]];
  const trace = persistenceTrace(rbmDefault(), batches, seed);
  return <FlowLab id="rbm-persistence" label="Compare data starts and persistent particle starts at fixed parameters">
    <div className="rbm-persistence-path">{['cd', 'pcd'].map(method => <div key={method}><strong>{method.toUpperCase()}, first particle</strong><div className="rbm-particle-path">{[trace[0][method][0].previous, trace[0][method][0].next, trace[1][method][0].previous, trace[1][method][0].next].map((v, i) => <span key={i}>{i > 0 && <span aria-hidden="true"> → </span>}<BinaryState values={v} /><small>{['A start', 'A draw', 'B start', 'B draw'][i]}</small></span>)}</div></div>)}</div>
    <FlowControls><FlowChoice label="First image of minibatch B" options={options} value={second} onChange={setSecond} /><FlowSlider name="Random seed" value={seed} min={0} max={100} step={1} onChange={setSeed} /></FlowControls>
    <FlowReadout>In minibatch B, CD starts at <strong>{stateName(trace[1].cd[0].previous)}</strong> and PCD at <strong>{stateName(trace[1].pcd[0].previous)}</strong>.</FlowReadout>
    <RbmTable caption="All four particles in both minibatches" headers={['Batch, particle', 'CD start → draw', 'PCD start → draw', 'Uniform numbers']} rows={trace.flatMap(row => row.cd.map((cd, i) => [(row.step ? 'B' : 'A') + ', ' + (i + 1), stateName(cd.previous) + ' → ' + stateName(cd.next), stateName(row.pcd[i].previous) + ' → ' + stateName(row.pcd[i].next), row.draws[i].map(u => f(u, 3)).join(', ')]))} />
  </FlowLab>;
}
export function RbmMeanFigure() {
  const model = rbmDefault(), mass = probabilityFlow(model, [0, 0, 0, 1], 1).traces[1].mass;
  const average = mass.reduce((sum, p, i) => sum + p * hiddenProbabilities(states[i], model)[0], 0);
  const atMean = hiddenProbabilities([.725, .725], model)[0];
  return <figure>
    <p>Route 1: apply σ to each binary pair, multiply by that pair’s probability, then add.</p>
    <RbmFigure title="Four binary pairs through the hidden sigmoid, then a weighted sum" width={290} height={196}>
      {states.map((v, i) => <g key={i}>
        {[0, 1].map(j => <g key={j}><circle cx={18 + 32 * j} cy={20 + i * 40} r="14" fill="#7cc8db22" stroke="#7cc8db" /><text x={18 + 32 * j} y={25 + i * 40} textAnchor="middle">{v[j]}</text></g>)}
        <line x1="64" y1={20 + i * 40} x2="84" y2={20 + i * 40} stroke="#aaa" />
        <rect x="84" y={5 + i * 40} width="34" height="30" fill="none" stroke="#ddd" /><text x="101" y={25 + i * 40} textAnchor="middle">σ</text>
        <line x1="118" y1={20 + i * 40} x2="138" y2={20 + i * 40} stroke="#aaa" />
        <text x="145" y={25 + i * 40}>{f(hiddenProbabilities(v, model)[0], 2)} × {f(mass[i], 5)}</text>
      </g>)}<text x="145" y="188">sum {f(average, 6)}</text>
    </RbmFigure>
    <p>Route 2: average the visible pairs first, then apply σ once.</p>
    <RbmFigure title="The average visible pair through the hidden sigmoid" width={290} height={42}>
      <text x="2" y="26">[0.725, 0.725]</text><line x1="132" y1="21" x2="146" y2="21" stroke="#aaa" /><rect x="146" y="6" width="34" height="30" stroke="#ddd" fill="none" /><text x="163" y="26" textAnchor="middle">σ</text><line x1="180" y1="21" x2="194" y2="21" stroke="#aaa" /><text x="201" y="26">{f(atMean, 6)}</text>
    </RbmFigure>
    <ProbabilityBars title="The two routes give different answers" rows={[{ label: 'route 1', current: average }, { label: 'route 2', current: atMean }]} />
  </figure>;
}
export function RbmReconstructionLab() {
  const [index, setIndex] = useState(3), v = states[index];
  const models = [{ w: [[20], [20]], a: [-10, -10], b: [-20] }, { w: [[0], [0]], a: [Math.log(9), Math.log(9)], b: [0] }];
  return <FlowLab id="rbm-reconstruction" label="Compare a decoder mean with a normalized probability distribution">
    <div className="rbm-two">{models.map((model, i) => <div key={i}><p>Model {i ? 'B: independent pixels' : 'A: two sharp modes'}</p><Distribution model={model} /></div>)}</div>
    <div className="rbm-two">{models.map((model, i) => {
      const result = rbmMetrics(v, model);
      return <div key={i} className="rbm-return"><strong>{i ? 'B' : 'A'}</strong> <BinaryState values={v} /> → h mean {f(hiddenProbabilities(v, model)[0], 3)} → <span className="rbm-nowrap">{'[' + result.reconstructed.map(x => f(x, 3)).join(', ') + ']'}</span><br />MSE <strong>{f(result.mse, 6)}</strong>; NLL <strong>{f(result.nll, 6)}</strong></div>;
    })}</div>
    <FlowControls><FlowChoice label="Input to both models" value={index} onChange={setIndex} options={options} /></FlowControls>
    <FlowReadout>Input <strong>{stateName(v)}</strong>: {(() => { const [a, b] = models.map(model => rbmMetrics(v, model)); return <>lower return-path error in <strong>{a.mse < b.mse ? 'A' : 'B'}</strong>, lower NLL in <strong>{a.nll < b.nll ? 'A' : 'B'}</strong>.</>; })()}</FlowReadout>
  </FlowLab>;
}
export function RbmLibraryLab() {
  const [bias, setBias] = useState(0);
  const model = { ...libraryModel, b: [libraryModel.b[0] + bias] }, dist = tinyDistribution(model);
  const after = probabilityFlow(model, dist.p, 1).traces[1].mass;
  return <FlowLab id="rbm-library" label="The same two weights in both storage layouts">
    <div className="rbm-matrix-transpose"><figure><figcaption>Library: hidden rows × visible columns</figcaption><div className="rbm-matrix-row">{libraryModel.w.map((row, i) => <span key={i}>{f(row[0], 5)}<small>h₁, v{'₁₂'[i]}</small></span>)}</div></figure><span aria-hidden="true">→ transpose →</span><figure><figcaption>Our code: visible rows × hidden columns</figcaption><div className="rbm-matrix-column">{libraryModel.w.map((row, i) => <span key={i}>{f(row[0], 5)}<small>v{'₁₂'[i]}, h₁</small></span>)}</div></figure></div>
    <Distribution model={model} />
    <FlowControls><FlowSlider name="Added hidden bias" value={bias} min={-3} max={3} step={.05} onChange={setBias} /></FlowControls>
    <FlowReadout>Only the hidden bias moves. One Gibbs transition changes the four probabilities by at most <strong>{scientific(Math.max(...dist.p.map((p, i) => Math.abs(p - after[i]))))}</strong>, so they are stationary.</FlowReadout>
    <RbmTable stack={20} caption="Hidden and visible probabilities from the same parameters" headers={['Visible', 'p(h=1)', 'p(v)', 'log p(v)']} rows={states.map((v, i) => [stateName(v), f(hiddenProbabilities(v, model)[0], 6), f(dist.p[i], 6), f(Math.log(dist.p[i]), 6)])} />
  </FlowLab>;
}

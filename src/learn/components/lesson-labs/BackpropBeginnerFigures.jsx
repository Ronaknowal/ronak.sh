import { useState } from 'react';
import { engineOrder, engineTrace, unitTwoOffThreshold, nudgeChain, tinyDefaults, tinyNetwork, tinyParameters } from '../../data/backprop-beginner-models.js';
import { BackpropFigure, BackpropSteps, Box, Canvas, Key, Label, Markers, ink } from './BackpropShared.jsx';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import './backprop-beginner.css';

const superscript = text => text.replace(/^\+/, '').replace(/-/g, '⁻').replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]);
// One number format for the worked network's drawing, readout and collection lines. Exact
// short values (weights, inputs, biases) print as they are; everything else keeps `places`
// decimals (at least 2 significant figures from 0.001 up), with more decimals whenever
// rounding would make a non-integer look like an integer; below 0.001 two significant
// figures times a power of ten. Exact zeros print as 0.
const d = (value, places = 4) => {
  if (value === 0 || Object.is(value, -0)) return '0';
  if (Math.abs(value) < 0.001) {
    const [mantissa, exponent] = value.toExponential(1).split('e');
    return `${mantissa.replace('-', '−')}×10${superscript(exponent)}`;
  }
  let text;
  if (Math.abs(value * 100 - Math.round(value * 100)) < 1e-9) text = String(Number(value.toFixed(2)));
  else {
    let digits = places;
    text = value.toFixed(digits);
    while (digits < 9 && Number.isInteger(Number(text))) { digits += 1; text = value.toFixed(digits); }
  }
  return text.replace('-', '−');
};

const t = value => Number(value.toFixed(4)).toString();

// §1: nudge w by 0.01 and follow the change stage by stage. Each stage is a value
// (amber parameter, violet computed); between stages, the orange local rate.
export function NudgeChainFigure() {
  const model = nudgeChain(0.01);
  const stages = [
    { role: 'param', name: 'w', before: 3, after: 3.01 },
    { role: 'computed', name: 'z = wx + b', before: model.before.z, after: model.after.z },
    { role: 'computed', name: 'a = ReLU(z)', before: model.before.a, after: model.after.a },
    { role: 'computed', name: 'L = ½(a − 1)²', before: model.before.loss, after: model.after.loss },
  ];
  const rates = [
    ['Δz / Δw', model.rates.zPerW, 'the input x = 2 multiplies w'],
    ['Δa / Δz', model.rates.aPerZ, 'ReLU passes a positive score through'],
    ['ΔL / Δa', model.rates.lossPerA, 'about the current error a − y = 4'],
  ];
  return <BackpropFigure id="nudge-chain" title="Nudge w by 0.01 and follow the change through each stage">
    <ol className="bpb-chain">{stages.flatMap((stage, index) => [
      <li key={stage.name} className={`bpb-stage bpb-${stage.role}`}>
        <span className="bpb-stage-name">{stage.name}</span>
        <span className="bpb-stage-values">{t(stage.before)} → {t(stage.after)}</span>
        <span className="bpb-stage-change">change {index === 0 ? '+0.01' : `+${t(stage.after - stage.before)}`}</span>
      </li>,
      index < rates.length && <li key={`rate-${index}`} className="bpb-rate" aria-label={`local rate ${rates[index][0]} = ${d(rates[index][1], 2)}`}>
        <span aria-hidden="true">↓</span> {rates[index][0]} = <b>{d(rates[index][1], 2)}</b> <small>({rates[index][2]})</small>
      </li>,
    ])}</ol>
    <figcaption>Exact arithmetic for x = 2, w = 3, b = −1, target 1. Multiply the three orange rates: 2 × 1 × 4.01 = <b className="bpb-sens-text">8.02</b>, the measured change of L per unit change of w. With a smaller nudge the last rate approaches 4 and the product approaches <b className="bpb-sens-text">2 × 1 × 4 = 8</b>.</figcaption>
  </BackpropFigure>;
}

// §3: the downloadable engine's reverse sweep over §2's graph, drawn as that graph. Each
// recorded value carries its .grad buffer under it; the badge gives its place in the sweep.
const engineValues = { x: 'x = 3', u: 'u = 9', c: 'const 2', m: 'm = 18', L: 'L = 27' };
const engineRoles = { x: 'data', u: 'computed', c: 'data', m: 'computed', L: 'computed' };
const sweepOrder = [...engineOrder].reverse();
// Backward arrows of each pullback: [from op, to value, contribution label, slot side].
const pullbackEdges = {
  L: [['plus', 'u', '+1'], ['plus', 'm', '+1']],
  m: [['mul2', 'u', '+2'], ['mul2', 'c', 'dropped']],
  u: [['mul1', 'x', '+9', 'left'], ['mul1', 'x', '+9', 'right']],
};

function engineLayout(W, fs) {
  const u = fs;
  const boxW = 6.6 * u, boxH = 3.2 * u, opW = 2.4 * u, opH = 1.7 * u;
  const cxM = 7.4 * u, cxR = cxM + boxW + 3.6 * u;
  const width = cxR + boxW / 2 + 5.4 * u;
  const off = Math.max(0, (W - width) / 2);
  const X = value => value + off;
  return {
    u, boxW, boxH, opW, opH, height: 28.6 * u,
    values: { x: [X(cxM), 2.0 * u], u: [X(cxM), 10.1 * u], c: [X(cxR), 10.1 * u], m: [X(cxR), 18.2 * u], L: [X(cxM), 26.3 * u] },
    ops: { mul1: [X(cxM), 6.05 * u, '×'], mul2: [X(cxR), 14.15 * u, '×'], plus: [X(cxM), 22.25 * u, '+'] },
  };
}

function EngineGraph({ stage }) {
  const state = engineTrace[stage];
  const previous = engineTrace[Math.max(0, stage - 1)].grads;
  const describe = `The graph of u = x × x, L = u + m with m = u × 2, drawn top to bottom. Values with their gradient buffers after this step: ${engineOrder.map(name => `${engineValues[name]}, grad ${state.grads[name]}`).join('; ')}. Reverse sweep order: ${sweepOrder.map(name => (name === 'c' ? 'const 2' : name)).join(', ')}. ${state.node === 'seed' ? 'The seed has just set L.grad to 1.' : `The pullback of ${state.node === 'c' ? 'const 2' : state.node} has just run.`}`;
  return <Canvas label={describe} maxWidth={560} size={(width, rem) => Math.max(13, Math.min(17, 0.75 * rem, width / 26.5))} height={(W, fs) => engineLayout(W, fs).height}>{({ width: W, fs }) => {
    const G = engineLayout(W, fs);
    const { u, boxW, boxH, opW, opH } = G;
    const [xM] = G.values.x, [xR] = G.values.c;
    const vTop = name => G.values[name][1] - boxH / 2, vBottom = name => G.values[name][1] + boxH / 2;
    const oTop = name => G.ops[name][1] - opH / 2, oBottom = name => G.ops[name][1] + opH / 2;
    // Forward wires, grey.
    const wires = [
      [xM - 0.9 * u, vBottom('x'), xM - 0.9 * u, oTop('mul1')], [xM + 0.9 * u, vBottom('x'), xM + 0.9 * u, oTop('mul1')],
      [xM, oBottom('mul1'), xM, vTop('u')],
      [xM, vBottom('u'), xM, oTop('plus')],
      [xM + boxW / 2, G.values.u[1] + 0.6 * u, xR - opW / 2, G.ops.mul2[1] - 0.2 * u],
      [xR, vBottom('c'), xR, oTop('mul2')],
      [xR, oBottom('mul2'), xR, vTop('m')],
      [xR - boxW / 2 + 0.6 * u, vBottom('m'), xM + opW / 2, G.ops.plus[1] - 0.1 * u],
      [xM, oBottom('plus'), xM, vTop('L')],
    ];
    // Backward arrows of the pullback that just ran, offset beside their forward wires.
    const reverse = {
      'plus-u': { line: [xM - 0.5 * u, oTop('plus'), xM - 0.5 * u, vBottom('u')], label: [xM - 0.9 * u, (vBottom('u') + oTop('plus')) / 2 + 0.35 * u, 'end'] },
      'plus-m': { line: [xM + opW / 2 + 0.2 * u, G.ops.plus[1] + 0.45 * u, xR - boxW / 2 + 0.9 * u, vBottom('m') + 0.5 * u], label: [(xM + xR) / 2 + 0.6 * u, G.ops.plus[1] + 1.7 * u, 'start'] },
      'mul2-u': { line: [xR - opW / 2 - 0.1 * u, G.ops.mul2[1] + 0.45 * u, xM + boxW / 2 + 0.2 * u, G.values.u[1] + 1.25 * u], label: [(xM + xR) / 2 - 0.2 * u, G.ops.mul2[1] + 1.2 * u, 'end'] },
      'mul2-c': { line: [xR + 0.5 * u, oTop('mul2'), xR + 0.5 * u, vBottom('c')], label: [xR + 0.9 * u, (vBottom('c') + oTop('mul2')) / 2 + 0.35 * u, 'start'] },
      'mul1-x-left': { line: [xM - 1.4 * u, oTop('mul1'), xM - 1.4 * u, vBottom('x')], label: [xM - 2.5 * u, (vBottom('x') + oTop('mul1')) / 2 + 0.55 * u, 'end'] },
      'mul1-x-right': { line: [xM + 1.4 * u, oTop('mul1'), xM + 1.4 * u, vBottom('x')], label: [xM + 2.5 * u, (vBottom('x') + oTop('mul1')) / 2 + 0.55 * u, 'start'] },
    };
    const active = pullbackEdges[state.node] || [];
    const activeOp = { L: 'plus', m: 'mul2', u: 'mul1' }[state.node];
    return <g>
      <Markers id="bp-engine" />
      {wires.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#bp-engine-fwd)" />)}
      {active.map(([from, to, text, side]) => {
        const edge = reverse[`${from}-${to}${side ? `-${side}` : ''}`];
        const [x1, y1, x2, y2] = edge.line;
        const [lx, ly, anchor] = edge.label;
        return <g key={`${from}-${to}-${side || ''}`}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.grad} strokeWidth="2.2" strokeDasharray="5 3" markerEnd={text === 'dropped' ? undefined : 'url(#bp-engine-grad)'} />
          <Label x={lx} y={ly} anchor={anchor} fill={text === 'dropped' ? ink.muted : ink.grad} weight={600}>{text}</Label>
        </g>;
      })}
      {Object.entries(G.ops).map(([name, [cx, cy, symbol]]) => <Box key={name} x={cx - opW / 2} y={cy - opH / 2} w={opW} h={opH} lines={[symbol]} fs={fs} stroke={name === activeOp ? ink.grad : ink.op} strokeWidth={name === activeOp ? 2.8 : 1.6} />)}
      {engineOrder.map(name => {
        const [cx, cy] = G.values[name];
        const role = engineRoles[name];
        const changed = state.node === 'seed' ? name === 'L' : state.grads[name] !== previous[name];
        const isActive = state.node === name;
        const order = sweepOrder.indexOf(name) + 1;
        const x = cx - boxW / 2, y = cy - boxH / 2;
        return <g key={name}>
          <rect x={x} y={y} width={boxW} height={boxH} rx="6" fill={role === 'data' ? ink.dataFill : ink.computedFill} stroke={isActive ? ink.grad : ink[role]} strokeWidth={isActive ? 3 : 1.6} strokeDasharray={name === 'c' ? '5 3' : undefined} />
          <line x1={x} x2={x + boxW} y1={cy} y2={cy} stroke={ink[role]} strokeWidth="1" />
          <Label x={cx} y={y + 0.25 * boxH + 0.35 * fs} anchor="middle" fill={ink[role]}>{engineValues[name]}</Label>
          <rect x={x + 0.25 * u} y={cy + 0.22 * u} width={boxW - 0.5 * u} height={boxH / 2 - 0.44 * u} rx="3" fill="none" stroke={changed ? ink.trace : 'none'} strokeWidth="2.2" />
          <Label x={cx} y={cy + 0.25 * boxH + 0.35 * fs} anchor="middle" fill={ink.grad} weight={changed ? 700 : 400}>{`.grad ${state.grads[name]}`}</Label>
          <circle cx={x - 1.15 * u} cy={cy} r={0.85 * u} fill={ink.ground} stroke={isActive ? ink.grad : ink.dim} strokeWidth={isActive ? 2.4 : 1.4} />
          <Label x={x - 1.15 * u} y={cy + 0.35 * fs} anchor="middle" fill={isActive ? ink.grad : ink.muted}>{order}</Label>
        </g>;
      })}
    </g>;
  }}</Canvas>;
}

export function EngineOrderFigure() {
  const [stage, setStage] = useState(0);
  const state = engineTrace[stage];
  return <BackpropFigure id="engine-order" title="The engine's reverse sweep over u = x × x, L = u + 2u">
    <EngineGraph stage={stage} />
    <Key items={[{ mark: 'box', colour: ink.data, fill: ink.dataFill, name: 'leaf' }, { mark: 'box', colour: ink.computed, fill: ink.computedFill, name: 'computed result' }, { mark: 'box', colour: ink.grad, width: 2.6, name: 'node whose pullback runs' }, { line: true, colour: ink.grad, dash: '5 3', name: 'its contributions' }, { mark: 'box', colour: ink.trace, width: 2.2, name: 'buffer changed' }]} />
    <BackpropSteps index={stage} setIndex={setStage} count={engineTrace.length} name="Engine sweep" />
    <FlowReadout><strong>{state.node === 'seed' ? 'Seed' : `Run ${state.node === 'c' ? 'const 2' : state.node}.pullback()`}.</strong> {state.note}</FlowReadout>
    <figcaption>The same graph as §2, as the engine records it: the × c branch is the product m = u × 2 with a constant leaf. Each box shows the forward value on top and the .grad buffer below it. An orange outline marks the node whose pullback runs at this step; a white outline marks a buffer that this step changed. The numbered circles give the reverse sweep, the forward order read backwards. Every buffer value was read from teaching-autodiff.py after each pullback at x = 3.</figcaption>
  </BackpropFigure>;
}

const listNames = indices => indices.map(j => j + 1).join(' and ');
const factor = value => (value < 0 ? `(${d(value)})` : d(value));
const perceptronsWiring = '/learn/path/full-curriculum/perceptrons-neurons-activation-functions?module=deep-learning-fundamentals#neuron-network-wiring';

// The worked network, left to right: inputs (cyan) → hidden ReLU units → class logits
// (violet), every edge labelled. Forward view: amber weights on grey arrows. Backward
// view: the same edges carry orange dashed reverse arrows; each edge label becomes that
// weight's sensitivity and each node shows the sensitivity arriving there.
function WiringDiagram({ off, trueClass, r, view }) {
  const backward = view === 'backward';
  const { W1, b1, W2 } = tinyParameters;
  const nodes = { x1: [44, 64], x2: [44, 184], h1: [184, 64], h2: [184, 184], A: [324, 64], B: [324, 184] };
  const edges = [
    ['x1', 'h1', W1[0][0], r.gW1[0][0], [114, 54]], ['x2', 'h2', W1[1][1], r.gW1[1][1], [114, 204]], ['x1', 'h2', W1[0][1], r.gW1[0][1], [100, 92]], ['x2', 'h1', W1[1][0], r.gW1[1][0], [100, 166]],
    ['h1', 'A', W2[0][0], r.gW2[0][0], [254, 54]], ['h2', 'B', W2[1][1], r.gW2[1][1], [254, 204]], ['h1', 'B', W2[0][1], r.gW2[0][1], [240, 92]], ['h2', 'A', W2[1][0], r.gW2[1][0], [240, 166]],
  ];
  const label = { x1: 'x₁', x2: 'x₂', h1: 'h₁', h2: 'h₂', A: 'A', B: 'B' };
  const role = name => (name[0] === 'x' ? 'supplied' : 'computed');
  const unitOff = name => name[0] === 'h' && off[Number(name[1]) - 1];
  const description = backward
    ? `Backward view. Logit sensitivities p minus target: A ${d(r.g2[0])}, B ${d(r.g2[1])}. Hidden activation sensitivities: h1 ${d(r.ga1[0])}, h2 ${d(r.ga1[1])}. Weight sensitivities: ${edges.map(([from, to, , g]) => `${from} to ${to} ${d(g)}`).join(', ')}.`
    : `Network wiring with inputs ${d(r.x[0])} and ${d(r.x[1])}. Input to hidden weights: x1 to h1 ${W1[0][0]}, x2 to h1 ${W1[1][0]}, x1 to h2 ${W1[0][1]}, x2 to h2 ${W1[1][1]}. Hidden biases ${b1.join(' and ')}. Hidden to logit weights: h1 to A ${W2[0][0]}, h1 to B ${W2[0][1]}, h2 to A ${W2[1][0]}, h2 to B ${W2[1][1]}.`;
  return <svg className={`backprop-svg bpb-wiring-svg ${backward ? 'is-backward' : ''}`} viewBox="0 0 392 250" role="img" aria-label={description} data-view={view}>
    <defs>
      <marker id={`bpb-wiring-${view}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" className={backward ? 'bpb-back-head' : 'bpb-forward-head'} /></marker>
    </defs>
    {edges.map(([from, to, weight, grad, [lx, ly]]) => {
      const text = backward ? d(grad) : d(weight);
      const marker = `url(#bpb-wiring-${view})`;
      const [x0, y0] = [nodes[from][0] + 24, nodes[from][1]];
      const [x1, y1] = [nodes[to][0] - 24, nodes[to][1]];
      const className = unitOff(from) || unitOff(to) ? 'bpb-edge is-off' : 'bpb-edge';
      if (y0 === y1) {
        return <g key={from + to} className={className}>
          <line x1={x0} y1={y0} x2={x1} y2={y1} markerStart={backward ? marker : undefined} markerEnd={backward ? undefined : marker} />
          <text x={lx} y={ly} textAnchor="middle" className={backward ? 'bpb-edge-sens' : 'bpb-edge-weight'}>{text}</text></g>;
      }
      // A crossing edge carries its label on the line itself, a quarter of the way from its
      // source, and the line breaks around the label so no stroke runs through it.
      const length = Math.hypot(x1 - x0, y1 - y0);
      const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
      const [cx, cy] = [x0 + 0.24 * length * ux, y0 + 0.24 * length * uy];
      const halfWidth = text.length * 0.62 * 17 / 2 + 2, halfHeight = 10;
      const gap = Math.min(halfWidth / Math.abs(ux), halfHeight / Math.abs(uy)) + 3;
      return <g key={from + to} className={className}>
        <line x1={x0} y1={y0} x2={cx - gap * ux} y2={cy - gap * uy} markerStart={backward ? marker : undefined} />
        <line x1={cx + gap * ux} y1={cy + gap * uy} x2={x1} y2={y1} markerEnd={backward ? undefined : marker} />
        <text x={cx} y={cy + 5.5} textAnchor="middle" className={backward ? 'bpb-edge-sens' : 'bpb-edge-weight'}>{text}</text></g>;
    })}
    {Object.entries(nodes).map(([name, [cx, cy]]) => {
      const isTrue = (name === 'A' && trueClass === 0) || (name === 'B' && trueClass === 1);
      const isHidden = name[0] === 'h';
      const j = isHidden ? Number(name[1]) - 1 : null;
      return <g key={name} className={`bpb-wiring-node bpc-${role(name)} ${unitOff(name) ? 'is-off' : ''} ${isTrue ? 'is-true' : ''}`}>
        <circle cx={cx} cy={cy} r="22" /><text x={cx} y={unitOff(name) ? cy : cy + 6} textAnchor="middle" className="bpb-node-label">{label[name]}</text>
        {isHidden && !backward && <text x={cx} y={cy + 42} textAnchor="middle" className="bpb-bias">b = {d(b1[j])}</text>}
        {isHidden && backward && <text x={cx} y={cy < 100 ? cy - 32 : cy + 42} textAnchor="middle" className="bpb-node-sens">∂L/⁠∂a = {d(r.ga1[j])}</text>}
        {isHidden && unitOff(name) && <text x={cx} y={cy + 17} textAnchor="middle" className="bpb-off-label">off</text>}
        {!isHidden && name[0] !== 'x' && backward && <text x={cx} y={cy < 100 ? cy - 46 : cy + 38} textAnchor="middle" className="bpb-node-sens"><tspan x={cx}>p − target</tspan><tspan x={cx} dy="15">= {d(r.g2[name === 'A' ? 0 : 1])}</tspan></text>}
        {isTrue && <text x={cx + 30} y={cy + 5} className="bpb-true-label">true</text>}
      </g>;
    })}
  </svg>;
}

// The opening forward state of the worked network: x = (1, 2), true class B.
export function TinyNetworkFigure() {
  const r = tinyNetwork(tinyDefaults);
  const off = r.mask.map(value => value === 0);
  return <BackpropFigure id="tiny-network-forward" title="The worked network, forward, at x = (1, 2) with true class B">
    <WiringDiagram off={off} trueClass={tinyDefaults.label} r={r} view="forward" />
    <p className="bpc-reading-key">Inputs are <span className="bpc-key-value">cyan</span> circles; hidden units and class scores are <span className="bpc-key-computed">violet</span> circles, each a whole neuron (weighted sum, bias, and ReLU for h) as in the <a href={perceptronsWiring}>Perceptrons network wiring</a>. <span className="bpc-key-param">Amber</span> edge labels are weights; hidden biases are written under each unit; output biases are 0. A dashed circle marked “off” is a ReLU unit whose score is at most 0. The thick white ring and “true” mark the correct class.</p>
  </BackpropFigure>;
}

function band(pTrue) {
  if (pTrue >= 0.8) return 'The true class already has most of the probability, so p − target and every sensitivity are small: a confident correct example asks for little change.';
  if (pTrue > 0.2) return 'The model is undecided, so p − target is moderate. Switching the true class reverses the sign of every sensitivity and rescales it by the ratio of the two probabilities; at exactly p = 0.5 the sizes stay the same.';
  return 'The true class has little probability, so p − target is large and the whole backward pass carries large sensitivities.';
}

// The worked network as a lab, backward view: input x₁ stays at 1; change x₂ and the true
// class. The forward weights are drawn in TinyNetworkFigure directly above the lab.
export function TinyNetworkLab() {
  const [x2, setX2] = useState(tinyDefaults.x2);
  const [label, setLabel] = useState(tinyDefaults.label);
  const inputs = { x1: tinyDefaults.x1, x2, label };
  const r = tinyNetwork(inputs);
  const classes = ['A', 'B'];
  const off = r.mask.map(value => value === 0);
  const offUnits = [0, 1].filter(j => off[j]);
  const atCorner = [0, 1].filter(j => r.z1[j] === 0);
  const { W2 } = tinyParameters;
  const pTrue = r.p[label];
  const plural = offUnits.length > 1;
  const offText = offUnits.length === 0
    ? `Both hidden units are on, so ReLU passes each collected sensitivity back as it is and every weight receives a nonzero sensitivity. Unit 2's score is x₂ − x₁ − 1.5; lower x₂ to ${d(unitTwoOffThreshold(inputs.x1))} or below to switch it off again.`
    : `Hidden unit${plural ? 's' : ''} ${listNames(offUnits)} ${plural ? 'have scores' : 'has a score'} ≤ 0${atCorner.length ? ` (unit ${listNames(atCorner)} is exactly 0, ReLU's corner, where the §2 convention sets the slope to 0)` : ''}, so ReLU outputs 0 with slope 0. ${plural ? 'Each still receives' : 'It still receives'} a sensitivity (${offUnits.map(j => d(r.ga1[j])).join(', ')}), but the slope 0 stops it: its incoming weights and bias get 0, and its outgoing weights get 0 because their input a is 0.${plural ? ' With both units off, every weight sensitivity is 0; only the output biases still receive p − target.' : ''}`;
  return <FlowLab id="tiny-network-lab" label="The worked network: change an input or the true class">
    <p className="bpc-reading-key">Same wiring as the forward figure above, run backward: <span className="bpc-key-sens">orange</span> dashed arrows point toward the inputs. The number on each edge is ∂L/⁠∂(that weight); the number beside each node is the sensitivity arriving there, p − target at the class scores and ∂L/⁠∂a at the hidden units.</p>
    <WiringDiagram off={off} trueClass={label} r={r} view="backward" />
    <FlowControls>
      <FlowChoice label="True class" options={[[0, 'A'], [1, 'B']]} value={label} onChange={setLabel} />
      <FlowSlider name="Input x₂ (x₁ stays 1)" value={x2} min={-3} max={4} step={0.25} onChange={setX2} format={value => d(value)} />
    </FlowControls>
    <FlowReadout data-tiny-summary data-loss={r.loss} data-mask={r.mask.join(',')}>Loss <strong>{d(r.loss)}</strong>; the network gives the true class {classes[label]} probability <strong>{d(pTrue)}</strong>, so the logit sensitivities p − target are ({d(r.g2[0])}, {d(r.g2[1])}). They add to zero because raising both logits equally changes no probability.</FlowReadout>
    <div className="bpb-collect" data-collect>
      {[0, 1].map(j => <p key={j} data-collect-unit={j + 1}><span className="bpb-collect-unit">h{j === 0 ? '₁' : '₂'} collects</span> <span className="bpb-sens-text">{factor(r.g2[0])}</span> × {factor(W2[j][0])} <small>(edge to A)</small> + <span className="bpb-sens-text">{factor(r.g2[1])}</span> × {factor(W2[j][1])} <small>(edge to B)</small> = <b className="bpb-sens-text">{d(r.ga1[j])}</b>{off[j] ? <> → × slope 0 = <b className="bpb-off-text">0</b></> : <> → × slope 1 = <b className="bpb-sens-text">{d(r.g1[j])}</b></>}</p>)}
    </div>
    <p className="flow-readout" data-tiny-explanation>{offText} {band(pTrue)}</p>
  </FlowLab>;
}

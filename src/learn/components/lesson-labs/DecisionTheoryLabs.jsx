import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Axes, Marker, Panel, fmt, scales } from './DecisionTheoryDrawings.jsx';
import { abstentionDecision, binaryDecision, contingentInspection, finiteTailRisk, informationValue, inspectionProbabilities, mixedStateRisk, provisioningRisk, signalRuleRisks, utilityLottery } from '../../data/decision-theory-models.js';
import './decision-theory-reading.css';

const Reset = ({ onClick }) => <button type="button" className="dt-reset" onClick={onClick}>Reset</button>;
const path = (s, rows) => rows.map(([x, y], i) => `${i ? 'L' : 'M'}${s.sx(x).toFixed(1)},${s.sy(y).toFixed(1)}`).join(' ');
const actionName = ['release', 'quarantine', 'fallback'];
// Label placement against strokes, in user units. A label box uses the largest label size the drawing renders
// (14.5 units for small labels in a narrow column) so the chosen spot stays clear at every width.
const LABEL_UNITS = 14.5;
const labelBox = (x, y, text, anchor) => { const w = [...text].length * LABEL_UNITS * .62, l = anchor === 'end' ? x - w : x; return [l - 3, y - LABEL_UNITS * .8 - 3, l + w + 3, y + LABEL_UNITS * .25 + 3]; };
const turn = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
const touches = ([x1, y1, x2, y2], [l, t, r, b]) => { const p = [x1, y1], q = [x2, y2], inside = ([x, y]) => x >= l && x <= r && y >= t && y <= b; if (inside(p) || inside(q)) return true; const c = [[l, t], [r, t], [r, b], [l, b]]; return c.some((a, i) => { const d = c[(i + 1) % 4]; return turn(p, q, a) !== turn(p, q, d) && turn(a, d, p) !== turn(a, d, q); }); };
const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// The label's baseline (in data units) closest to the preferred one whose box clears every stroke and box.
// spots: [x, anchor, preferred baseline] in order of preference; the first spot with any free baseline wins.
function freeBaseline(s, text, spots, segments, boxes) {
  for (const [x, anchor, preferred] of spots) {
    const ys = Array.from({ length: 51 }, (_, i) => s.y[0] + (s.y[1] - s.y[0]) * i / 50).sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred));
    const fits = y => { const box = labelBox(x, s.sy(y), text, anchor); return box[1] >= 0 && box[3] <= s.height - s.bottom && !segments.some(g => touches(g, box)) && !boxes.some(o => overlaps(o, box)); };
    const y = ys.find(fits);
    if (y !== undefined) return { x, anchor, y: s.sy(y), box: labelBox(x, s.sy(y), text, anchor) };
  }
  const [x, anchor, preferred] = spots[0];
  return { x, anchor, y: s.sy(preferred), box: labelBox(x, s.sy(preferred), text, anchor) };
}

// L1 (DT03): two risk lines, their lower envelope and the crossing.
export function RiskLinesLab() {
  const [p, setP] = useState(0.08);
  const [handling, setHandling] = useState(10);
  const result = binaryDecision(p, [[0, 80], [handling, handling]]);
  const s = scales({ width: 380, height: 240, x: [0, 1], y: [0, 80] });
  const cross = handling / 80;
  const envelope = [[0, 0], [Math.min(cross, 1), Math.min(handling, 80)], [1, Math.min(handling, 80)]];
  const chosen = result.actions.length === 2 ? 'both' : actionName[result.actions[0]];
  return <FlowLab id="dt-lab-risk-lines" label="Expected loss of release and quarantine as the fault probability changes">
    <div className="dt-panels" data-mechanism="DT03">
      <Panel s={s} label={`Release line 80p and quarantine line ${handling}; current p ${fmt(p)}`}>
        {/* When the quarantine point sits on the p axis, drop any tick its selection ring would cover. */}
        <Axes s={s} xTicks={[0.125, 0.5, 1].filter(t => handling > 2 || Math.abs(s.sx(t) - s.sx(p)) > 32)} yTicks={[20, 40, 60, 80]} xLabel="fault probability p" yLabel="expected loss" />
        {/* The shared origin label sits below-left of the corner, clear of a selection ring at p = 0. */}
        <text x={s.left - 10} y={s.sy(0) + 18} textAnchor="end" className="dt-small">0</text>
        <path className="dt-envelope" d={path(s, envelope)} />
        <line className="dt-line dt-release" x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(1)} y2={s.sy(80)} />
        <line className="dt-line dt-quarantine" x1={s.sx(0)} y1={s.sy(handling)} x2={s.sx(1)} y2={s.sy(handling)} />
        <line className="dt-line dt-result" x1={s.sx(p)} x2={s.sx(p)} y1={s.sy(0) - 6} y2={s.sy(0) + 4} />
        <Marker kind="release" x={s.sx(p)} y={s.sy(80 * p)} r={5} selected={result.actions.includes(0)} />
        <Marker kind="quarantine" x={s.sx(p)} y={s.sy(handling)} r={5} selected={result.actions.includes(1)} />
        {cross > 0 && cross < 1 && <circle className="dt-fill-amber" cx={s.sx(cross)} cy={s.sy(handling)} r="3.5" />}
        <text x={s.sx(0.55)} y={s.sy(56)} textAnchor="end" className="dt-small">release 80p</text>
        <text x={s.sx(0.62)} y={p > 0.5 ? (handling >= 12 ? s.sy(handling) + 24 : s.sy(handling) - 17) : s.sy(handling) - 8} className="dt-small">quarantine {fmt(handling)}</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Fault probability p" value={p} onChange={setP} min={0} max={1} step={0.005} format={v => fmt(v)} />
      <FlowSlider name="Quarantine cost" value={handling} onChange={setHandling} min={0} max={40} step={1} format={v => fmt(v)} />
      <Reset onClick={() => { setP(0.08); setHandling(10); }} />
    </FlowControls>
    <FlowReadout>Release costs <strong>{fmt(result.risks[0])}</strong> and quarantine <strong>{fmt(result.risks[1])}</strong> in expectation, so the lower envelope picks <strong>{chosen}</strong>. The lines cross at p = {fmt(handling)}/80 = <strong>{fmt(cross)}</strong>.</FlowReadout>
  </FlowLab>;
}

// L2 (DT05): joint masses of state and signal; the selected rule's error cells.
export function JointGridLab() {
  const [rule, setRule] = useState(2);
  const [prior, setPrior] = useState(0.3);
  const result = signalRuleRisks(prior);
  const names = ['always low', 'always high', 'follow signal', 'invert signal'];
  const actions = result.rules[rule];
  const conditional = [[0.8, 0.2], [0.2, 0.8]];
  const rowMass = [1 - prior, prior];
  // A compact view box keeps the in-cell numbers near reading size at 390 px and at 768 px with 200% text.
  const W = 190, H = 180, x0 = 44, y0 = 40;
  const rowError = [0, 1].map(theta => [0, 1].reduce((sum, x) => sum + conditional[theta][x] * Number(actions[x] !== theta), 0));
  const signalContribution = [0, 1].map(x => [0, 1].reduce((sum, theta) => sum + rowMass[theta] * conditional[theta][x] * Number(actions[x] !== theta), 0));
  const bare = value => fmt(value).replace(/^0\./, '.');
  let y = y0;
  return <FlowLab id="dt-lab-joint-grid" label="Joint masses of model state and signal, with the chosen rule's errors">
    <div className="dt-panels" data-mechanism="DT05">
      <Panel s={{ width: 320, height: 270 }} label={`Mosaic of joint masses at prior ${fmt(prior)} for rule ${names[rule]}`}>
        <text x={x0 + W + 10} y="16" className="dt-small">error</text>
        <text x={x0 + W + 10} y="35" className="dt-small">area</text>
        {[0, 1].map(theta => {
          const h = rowMass[theta] * H;
          const top = y;
          y += h;
          let x = x0;
          return <g key={theta}>
            <text x={x0 - 8} y={top + h / 2 + 5} textAnchor="end">{theta ? 'high' : 'low'}</text>
            {[0, 1].map(signal => {
              const w = conditional[theta][signal] * W;
              const error = actions[signal] !== theta;
              const left = x;
              x += w;
              return <g key={signal}>
                {error ? <rect className="dt-hatch" x={left} y={top} width={w} height={h} /> : <rect className="dt-cell" x={left} y={top} width={w} height={h} />}
                <rect className="dt-outline" x={left} y={top} width={w} height={h} />
                {error && <rect className="dt-selected" x={left + 1.5} y={top + 1.5} width={Math.max(w - 3, 0)} height={Math.max(h - 3, 0)} />}
                {h > 24 && <text x={left + w / 2} y={top + h / 2 + 5} textAnchor="middle">{bare(rowMass[theta] * conditional[theta][signal])}</text>}
                {/* Signal names sit outside the mosaic: above the top row's pieces, below the bottom row's. */}
                <text x={left + w / 2} y={theta ? y0 + H + 18 : y0 - 8} textAnchor="middle" className="dt-small">X = {signal}</text>
              </g>;
            })}
            {h > 14 && <text x={x0 + W + 10} y={top + h / 2 + 5}>{bare(rowMass[theta] * rowError[theta])}</text>}
          </g>;
        })}
        <text x={x0 + W + 10} y={y0 + H + 18} className="dt-small">sum</text>
        <text x={x0 + W + 10} y={y0 + H + 40} className="dt-strong">{bare(result.bayesRisks[rule])}</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowChoice label="Rule" options={names.map((name, i) => [i, name])} value={rule} onChange={setRule} />
      <FlowSlider name="Prior P(high)" value={prior} onChange={setPrior} min={0.05} max={0.95} step={0.05} format={v => fmt(v)} />
      <Reset onClick={() => { setRule(2); setPrior(0.3); }} />
    </FlowControls>
    <FlowReadout>Error width in each row is the fixed-state risk: R(low, δ) = <strong>{fmt(rowError[0])}</strong>, R(high, δ) = <strong>{fmt(rowError[1])}</strong>. The prior changes the row heights, so the error areas π(θ)R(θ, δ) are {fmt(rowMass[0] * rowError[0])} and {fmt(rowMass[1] * rowError[1])}, and their total is the Bayes risk <strong>{fmt(result.bayesRisks[rule])}</strong>. Grouped by signal instead, the same areas give {fmt(signalContribution[0])} for X = 0 and {fmt(signalContribution[1])} for X = 1.</FlowReadout>
  </FlowLab>;
}

// L3 (DT07): cumulative demand, the target quantile and the expected-cost curve.
export function ProvisioningLab() {
  const [under, setUnder] = useState(4);
  const values = [0, 2, 10], weights = [0.2, 0.5, 0.3];
  const tau = under / (under + 1);
  const candidates = [0, 2, 10];
  const costs = candidates.map(q => provisioningRisk(q, values, weights, under, 1).risk);
  const best = Math.min(...costs);
  const minimizers = candidates.filter((_, i) => Math.abs(costs[i] - best) < 1e-9);
  const curve = Array.from({ length: 121 }, (_, i) => [i / 10, provisioningRisk(i / 10, values, weights, under, 1).risk]);
  const yMax = Math.max(...curve.map(point => point[1]));
  const cdf = scales({ width: 260, height: 200, left: 40, right: 12, x: [0, 12], y: [0, 1] });
  const cost = scales({ width: 260, height: 200, left: 40, right: 12, x: [0, 12], y: [0, Math.ceil(yMax / 5) * 5] });
  const steps = [[0, 0.2], [2, 0.2], [2, 0.7], [10, 0.7], [10, 1], [12, 1]];
  const range = minimizers.length > 1 ? `every order from ${minimizers[0]} to ${minimizers[minimizers.length - 1]}` : `order ${minimizers[0]}`;
  return <FlowLab id="dt-lab-provisioning" label="Choosing an order quantity when shortage and surplus cost differently">
    <div className="dt-panels" data-mechanism="DT07">
      <Panel s={cdf} label={`Cumulative demand probability with the target level ${fmt(tau)}`}>
        <Axes s={cdf} xTicks={[0, 2, 10]} yTicks={[0, 0.2, 0.7, 1]} xLabel="order quantity q" yLabel="P(S ≤ q)" />
        <path className="dt-line dt-ref" d={path(cdf, steps)} />
        <line className="dt-line dt-cmp" x1={cdf.sx(0)} x2={cdf.sx(12)} y1={cdf.sy(tau)} y2={cdf.sy(tau)} />
        <text x={cdf.sx(6)} y={tau >= 0.55 && tau < 0.7 ? cdf.sy(tau) + 16 : cdf.sy(tau) - 6} textAnchor="middle" className="dt-small">τ = {fmt(tau)}</text>
      </Panel>
      <Panel s={cost} label="Expected cost of each order quantity">
        <Axes s={cost} xTicks={[0, 2, 10]} yTicks={[0, Math.ceil(yMax / 5) * 5]} xLabel="order quantity q" yLabel="expected cost" />
        <path className="dt-line dt-ref" d={path(cost, curve)} />
        {minimizers.map(q => <circle key={q} className="dt-fill-amber" cx={cost.sx(q)} cy={cost.sy(best)} r="5" />)}
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Shortage cost per unit" value={under} onChange={setUnder} min={0.5} max={9} step={0.5} format={v => fmt(v)} />
      <Reset onClick={() => setUnder(4)} />
    </FlowControls>
    <FlowReadout>Target level τ = c<sub>u</sub>/(c<sub>u</sub> + c<sub>o</sub>) = <strong>{fmt(tau)}</strong>. Expected costs at orders 0, 2 and 10 are {costs.map(c => fmt(c)).join(', ')}; the minimum <strong>{fmt(best)}</strong> is reached by {range}.</FlowReadout>
  </FlowLab>;
}

// L4 (DT08): two prediction lines and a flat fallback.
export function FallbackLab() {
  const [fallback, setFallback] = useState(0.6);
  const s = scales({ width: 380, height: 230, x: [0, 1], y: [0, 2] });
  const sound = fallback / 8, faulty = 1 - fallback / 2;
  const middle = sound < faulty;
  const at = p => abstentionDecision(p, fallback);
  const envelope = Array.from({ length: 201 }, (_, i) => [i / 200, Math.min(...at(i / 200).risks)]);
  const boundary = fallback === 0 ? 'use the fallback everywhere; it ties with predict sound at p = 0 and with predict faulty at p = 1' : middle ? `predict sound below ${fmt(sound)}, use the fallback between ${fmt(sound)} and ${fmt(faulty)}, predict faulty above ${fmt(faulty)}` : `never use the fallback; predict sound below .2 and faulty above it`;
  // Both line labels take the free baseline nearest their usual place: clear of the three risk lines, the
  // fallback marker, the axes and each other, for every fallback value.
  const fy = s.sy(Math.min(fallback, 2)), mx = s.sx(0.93);
  const strokes = [[s.sx(0), s.sy(0), s.sx(0.25), s.sy(2)], [s.sx(0), s.sy(2), s.sx(1), s.sy(0)], [s.sx(0), fy, s.sx(1), fy], [s.left, s.top, s.left, s.height - s.bottom], [s.left, s.height - s.bottom, s.width - s.right, s.height - s.bottom]];
  const marker = [mx - 8, fy - 8, mx + 8, fy + 8], soundX = s.sx(0.3);
  const soundLabel = freeBaseline(s, 'predict sound: 8p', [[soundX, 'start', 1.62], [s.sx(0.55), 'start', 1.62]], strokes, [marker]);
  // Above the quarantine line at the right end; when the fallback fills that band, below the line at the left.
  const faultyLabel = freeBaseline(s, 'predict faulty: 2(1 − p)', [[s.width - s.right, 'end', 1.32], [s.sx(0.08), 'start', 0.3]], strokes, [marker, soundLabel.box]);
  return <FlowLab id="dt-lab-fallback" label="When an abstain-and-review action beats both predictions">
    <div className="dt-panels" data-mechanism="DT08">
      <Panel s={s} label={`Risk lines 8p, 2(1 − p) and fallback ${fmt(fallback)}`}>
        <Axes s={s} xTicks={[0, 0.5, 1]} yTicks={[0, 1, 2]} xLabel="fault probability p" yLabel="expected loss" />
        <path className="dt-envelope" d={path(s, envelope)} />
        <line className="dt-line dt-release" x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(0.25)} y2={s.sy(2)} />
        <line className="dt-line dt-quarantine" x1={s.sx(0)} y1={s.sy(2)} x2={s.sx(1)} y2={s.sy(0)} />
        <line className="dt-line dt-fallback" x1={s.sx(0)} x2={s.sx(1)} y1={s.sy(Math.min(fallback, 2))} y2={s.sy(Math.min(fallback, 2))} />
        <text x={soundLabel.x} y={soundLabel.y} textAnchor={soundLabel.anchor} className="dt-small">predict sound: 8p</text>
        <text x={faultyLabel.x} y={faultyLabel.y} textAnchor={faultyLabel.anchor} className="dt-small">predict faulty: 2(1 − p)</text>
        <Marker kind="fallback" x={s.sx(0.93)} y={s.sy(Math.min(fallback, 2))} r={5} />
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Fallback expected loss" value={fallback} onChange={setFallback} min={0} max={2} step={0.05} format={v => fmt(v)} />
      <Reset onClick={() => setFallback(0.6)} />
    </FlowControls>
    <FlowReadout>With fallback loss <strong>{fmt(fallback)}</strong>: {boundary}. At each boundary the two neighbouring actions tie.</FlowReadout>
  </FlowLab>;
}

// L6 (DT13): fold a test tree back to the value of observing it.
export function TestTreeLab() {
  const [prior, setPrior] = useState(0.08);
  const [timing, setTiming] = useState('before');
  const result = informationValue(prior, 0.8, 0.1, 2);
  const committed = timing === 'after';
  const after = committed ? result.baseline : result.afterSignal;
  const branches = [result.branches[1], result.branches[0]];
  // Branches are stacked one above the other; each leaf lists its joint masses, posterior and contribution under it.
  const s = { width: 320, height: 262 };
  return <FlowLab id="dt-lab-test-tree" label="Value of a test that can change the action">
    <div className="dt-panels" data-mechanism="DT13">
      <Panel s={s} label={`Test tree at prior ${fmt(prior)}`}>
        <circle className="dt-node" cx="26" cy="118" r="13" />
        <text x="26" y="150" textAnchor="middle" className="dt-small">test</text>
        {branches.map((branch, i) => {
          const y = i ? 186 : 46;
          const action = committed ? binaryDecision(prior).actions[0] : branch.actions[0];
          return <g key={i}>
            <line className="dt-edge" x1="39" y1="118" x2="96" y2={y} />
            <text x="104" y={y - 20}>{i ? 'negative' : 'positive'}, P = {fmt(branch.mass)}</text>
            {action !== undefined && <Marker kind={actionName[action]} x={112} y={y} r={6} selected />}
            <text x="128" y={y + 5} className="dt-strong">{action === undefined ? 'no cases' : actionName[action]}</text>
            <text x="104" y={y + 28}>posterior {branch.posterior === null ? '—' : fmt(branch.posterior)}</text>
            <text x="104" y={y + 47} className="dt-small">faulty {fmt(branch.joint[1], 4)}, sound {fmt(branch.joint[0], 4)}</text>
            <text x="104" y={y + 65} className="dt-small">contributes {fmt(committed ? (action === 0 ? 80 * branch.joint[1] : 10 * branch.mass) : branch.weightedRisks[branch.actions[0]] ?? 0)}</text>
          </g>;
        })}
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Prior fault probability" value={prior} onChange={setPrior} min={0.01} max={0.6} step={0.01} format={v => fmt(v)} />
      <FlowChoice label="Action is fixed" options={[['before', 'after the result'], ['after', 'before the result']]} value={timing} onChange={setTiming} />
      <Reset onClick={() => { setPrior(0.08); setTiming('before'); }} />
    </FlowControls>
    <FlowReadout>No test: <strong>{fmt(result.baseline)}</strong>. {committed ? 'The action is fixed before the result arrives, so it cannot depend on it: ' : 'Choosing after the result: '}<strong>{fmt(after)}</strong>, a value of <strong>{fmt(result.baseline - after)}</strong> before the price 2, so the test {result.baseline - after > 2 ? 'is worth buying' : 'is not worth buying'} (total {fmt(after + 2)}).</FlowReadout>
  </FlowLab>;
}

// L7 (DT18): mix rules A and B and watch the worst-state risk.
export function MinimaxMixLab() {
  const [weight, setWeight] = useState(0.4);
  const result = mixedStateRisk(weight);
  const s = scales({ width: 300, height: 270, left: 40, right: 18, top: 22, bottom: 44, x: [0, 6.5], y: [0, 6.5] });
  const rules = [['A', 0, 6, 'release'], ['B', 4, 0, 'quarantine'], ['C', 2.5, 2.5, 'fallback']];
  return <FlowLab id="dt-lab-minimax" label="Randomizing between two rules to lower the worst-state risk">
    <div className="dt-panels" data-mechanism="DT18">
      <Panel s={s} label={`Risk plane; mixture with weight ${fmt(weight)} on A`}>
        <Axes s={s} xTicks={[0, 2, 4, 6]} yTicks={[0, 2, 4, 6]} xLabel="risk in state 0" xTickDy={22} yTickDx={12} />
        <text className="dt-axis-name" x={s.left + 64} y={s.top - 6}>risk in state 1</text>
        <line className="dt-guide" x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(6.5)} y2={s.sy(6.5)} />
        <line className="dt-line dt-cmp" x1={s.sx(0)} y1={s.sy(6)} x2={s.sx(4)} y2={s.sy(0)} />
        {rules.map(([name, x, y]) => <g key={name}>
          <text x={name === 'C' ? s.sx(x) : s.sx(x) + 8} y={s.sy(y) - (name === 'C' ? 12 : 6)} textAnchor={name === 'C' ? 'middle' : 'start'} className="dt-strong">{name}</text>
          {name === 'A' ? <circle className="dt-outline" cx={s.sx(x)} cy={s.sy(y)} r="5" />
            : name === 'B' ? <rect className="dt-outline" x={s.sx(x) - 5} y={s.sy(y) - 5} width="10" height="10" />
              : <path className="dt-outline" d={`M${s.sx(x)},${s.sy(y) - 6.5} L${s.sx(x) + 6.5},${s.sy(y)} L${s.sx(x)},${s.sy(y) + 6.5} L${s.sx(x) - 6.5},${s.sy(y)} Z`} />}
        </g>)}
        <circle className="dt-fill-amber" cx={s.sx(result.risk[0])} cy={s.sy(result.risk[1])} r="6" />
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Weight λ on rule A" value={weight} onChange={setWeight} min={0} max={1} step={0.02} format={v => fmt(v)} />
      <Reset onClick={() => setWeight(0.4)} />
    </FlowControls>
    <FlowReadout>The mixture's risks are <strong>{fmt(result.risk[0])}</strong> and <strong>{fmt(result.risk[1])}</strong>, worst <strong>{fmt(result.worst)}</strong>, against 2.5 for the best single rule C. The dashed segment from A to B lies on the line .6 × (risk in state 0) + .4 × (risk in state 1) = 2.4, and C lies above it at 2.5.</FlowReadout>
  </FlowLab>;
}

// L8 (DT19): a concave utility and the certainty equivalent of a symmetric lottery.
export function UtilityLab() {
  const [spread, setSpread] = useState(50);
  const result = utilityLottery(100 - spread, 100 + spread, 0.5, 95);
  const s = scales({ width: 380, height: 240, x: [0, 210], y: [0, 15] });
  const curve = Array.from({ length: 106 }, (_, i) => [2 * i, Math.sqrt(2 * i)]);
  const low = 100 - spread, high = 100 + spread;
  const ceX = s.sx(result.certaintyEquivalent), meanX = s.sx(100), euY = s.sy(result.expectedUtility), axisY = s.sy(0);
  const premium = 100 - result.certaintyEquivalent;
  // The certainty-equivalent label sits above and to the left of its dot (above the curve there);
  // when the dot moves far left, the label starts at the axis and rises so it stays clear of the curve.
  const ceClamped = result.certaintyEquivalent < 68;
  const ceLabel = ceClamped ? { x: s.left + 6, anchor: 'start', y: euY - 60 } : { x: ceX - 10, anchor: 'end', y: euY - 50 };
  return <FlowLab id="dt-lab-utility" label="Expected utility of a lottery against the utility of its mean">
    <div className="dt-panels" data-mechanism="DT19">
      <Panel s={s} label={`Square-root utility; lottery ${low} or ${high}`}>
        <Axes s={s} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 5, 10, 15]} xLabel="final outcome w" yLabel="utility √w" />
        <path className="dt-line dt-ref" d={path(s, curve)} />
        <line className="dt-line dt-cmp" x1={s.sx(low)} y1={s.sy(Math.sqrt(low))} x2={s.sx(high)} y2={s.sy(Math.sqrt(high))} />
        <line className="dt-guide" x1={ceX} x2={meanX} y1={euY} y2={euY} />
        {premium > 0.05 && <>
          <line className="dt-guide" x1={ceX} x2={ceX} y1={euY + 6} y2={axisY - 4} />
          <line className="dt-guide" x1={meanX} x2={meanX} y1={euY + 6} y2={axisY - 4} />
          <path className="dt-line dt-result" d={`M${ceX.toFixed(1)},${axisY - 13} v6 H${meanX.toFixed(1)} v-6`} />
        </>}
        <text x={meanX + 8} y={axisY - 6} className="dt-small">risk premium {fmt(premium, 1)}</text>
        <text x={meanX + 6} y={s.sy(10) - 22}>u(100)</text>
        <circle className="dt-fill-cmp" cx={meanX} cy={euY} r="5" />
        <circle className="dt-ring-ref" cx={meanX} cy={s.sy(10)} r="7.5" />
        <text x={meanX + 10} y={euY + 18}>E[u(W)] = {fmt(result.expectedUtility, 2)}</text>
        <text x={meanX + 10} y={euY + 37} className="dt-small">on the chord</text>
        <circle className="dt-fill-amber" cx={ceX} cy={euY} r="5" />
        <text x={ceLabel.x} y={ceLabel.y} textAnchor={ceLabel.anchor} className="dt-small">certainty</text>
        <text x={ceLabel.x} y={ceLabel.y + 18} textAnchor={ceLabel.anchor} className="dt-small">equivalent</text>
        <text x={ceLabel.x} y={ceLabel.y + 37} textAnchor={ceLabel.anchor} className="dt-strong dt-text-amber">{fmt(result.certaintyEquivalent, 1)}</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Spread around 100" value={spread} onChange={setSpread} min={0} max={100} step={5} format={v => fmt(v)} />
      <Reset onClick={() => setSpread(50)} />
    </FlowControls>
    <FlowReadout>The lottery pays {fmt(low)} or {fmt(high)} with equal chance: mean <strong>{fmt(result.mean)}</strong>, expected utility <strong>{fmt(result.expectedUtility)}</strong>, certainty equivalent <strong>{fmt(result.certaintyEquivalent)}</strong>, so the risk premium is 100 − {fmt(result.certaintyEquivalent)} = <strong>{fmt(premium)}</strong>. A sure 95 is {result.sureUtility > result.expectedUtility ? 'preferred to' : result.sureUtility === result.expectedUtility ? 'tied with' : 'less attractive than'} the lottery under this utility.</FlowReadout>
  </FlowLab>;
}

// L9 (DT21): fill exactly the worst 1 − α of probability mass.
export function TailFillLab() {
  const [alpha, setAlpha] = useState(0.9);
  const result = finiteTailRisk([0, 10, 100], [0.8, 0.15, 0.05], alpha);
  const s = { width: 440, height: 176 };
  const total = 380, x0 = 30;
  const atoms = [...result.atoms].reverse();
  let x = x0;
  const rankOf = index => atoms.findIndex(a => a.index === index);
  return <FlowLab id="dt-lab-tail" label="Upper-tail average loss with probability atoms">
    <div className="dt-panels" data-mechanism="DT21">
      <Panel s={s} size="wide" label={`Loss masses sorted from worst; tail mass ${fmt(1 - alpha)}`}>
        {atoms.map(atom => {
          const used = result.tail.find(t => t.index === atom.index)?.usedMass ?? 0;
          const w = atom.mass * total, wu = used * total;
          const left = x;
          const rank = rankOf(atom.index);
          x += w;
          return <g key={atom.index}>
            <rect className="dt-cell" x={left} y="30" width={w} height="40" />
            {wu > 0 && <rect className="dt-fill-amber" opacity="0.55" x={left} y="30" width={wu} height="40" />}
            <rect className="dt-outline" x={left} y="30" width={w} height="40" />
            <line className="dt-guide" x1={left + w / 2} x2={left + w / 2} y1="70" y2={80 + (2 - rank) * 36} />
            <text x={left + w / 2} y={96 + (2 - rank) * 36} textAnchor={rank === 2 ? 'middle' : 'start'} dx={rank === 2 ? 0 : -4} className="dt-small">loss {atom.value}, mass {fmt(atom.mass)}</text>
          </g>;
        })}
        <text x={x0} y="20" className="dt-small">worst losses first; amber = the tail mass {fmt(1 - alpha)}</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Level α" value={alpha} onChange={setAlpha} min={0.5} max={0.98} step={0.01} format={v => fmt(v)} />
      <Reset onClick={() => setAlpha(0.9)} />
    </FlowControls>
    <FlowReadout>VaR<sub>α</sub> = <strong>{fmt(result.valueAtRisk)}</strong>; the tail takes {result.tail.filter(t => t.usedMass > 0).map(t => `${fmt(t.usedMass)} at ${t.value}`).join(' and ')}, so CVaR<sub>α</sub> = <strong>{fmt(result.cvar)}</strong> (mean loss {fmt(result.mean)}).</FlowReadout>
  </FlowLab>;
}

// L10 (DT22): which item to test before allocating two quarantine slots.
export function CapstoneLab() {
  const [item, setItem] = useState(3);
  const result = contingentInspection(item, 1, 2);
  const s = { width: 440, height: 190 };
  return <FlowLab id="dt-lab-capstone" label="Test one item, then allocate two quarantine slots">
    <div className="dt-panels" data-mechanism="DT22">
      <Panel s={s} size="wide" label={`Branches after testing item ${item + 1}`}>
        {result.branches.map((branch, row) => <g key={branch.state}>
          <text x="6" y={44 + row * 84} className="dt-small">item {item + 1} {branch.state ? 'faulty' : 'sound'}</text>
          <text x="6" y={63 + row * 84} className="dt-small">probability {fmt(branch.mass)}</text>
          {inspectionProbabilities.map((p, i) => {
            const prob = i === item ? branch.state : p;
            const chosen = branch.selected.includes(i);
            return <g key={i}>
              <Marker kind={chosen ? 'quarantine' : 'release'} x={150 + i * 40} y={44 + row * 84} r={7} selected={chosen} />
              <text x={150 + i * 40} y={70 + row * 84} textAnchor="middle" className="dt-small">{fmt(prob)}</text>
            </g>;
          })}
          <text x="436" y={48 + row * 84} textAnchor="end" className="dt-small">loss {fmt(branch.risk)}</text>
        </g>)}
      </Panel>
    </div>
    <FlowControls>
      <FlowChoice label="Item to test" options={inspectionProbabilities.map((p, i) => [i, `${i + 1}`])} value={item} onChange={setItem} />
      <Reset onClick={() => setItem(3)} />
    </FlowControls>
    <FlowReadout>Testing item {item + 1} (prior {fmt(inspectionProbabilities[item])}): expected operational loss <strong>{fmt(result.afterSignal)}</strong>, plus price 1 gives <strong>{fmt(result.total)}</strong>, against <strong>{fmt(result.baseline.risk)}</strong> with no test. Squares mark the two quarantined items in each branch.</FlowReadout>
  </FlowLab>;
}

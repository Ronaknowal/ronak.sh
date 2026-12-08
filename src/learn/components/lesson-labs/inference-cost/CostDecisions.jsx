import React, { useState } from 'react';
import * as m from "../../../data/inference-cost-models.js";
import { Figure, Controls, Choice, NumberControl, RangeControl, Readout, Note, Bars, Strip, Matrix, attempt, n, money } from './CostPrimitives.jsx';
const BLUE = '#5da9ff',
  CYAN = '#59d9ed',
  ROSE = '#ff83ad',
  VIOLET = '#b595ff',
  AMBER = '#ffc04d';
export function WorkloadSurface() {
  const [fraction, setFraction] = useState(.5),
    [unknown, setUnknown] = useState(0);
  const {
    result: r,
    error
  } = attempt(() => m.workload(fraction, unknown));
  return <Figure id="D15" label="Declared workload response surface"><table className="cost-table cost-surface-table"><thead><tr><th scope="col">Input tokens</th><th scope="col">16 output</th><th scope="col">128 output</th></tr></thead><tbody>{[[128, 10, 30], [2048, 80, 180], [8192, null, null]].map(([input, ...values]) => <tr key={input}><th scope="row">{input}</th>{values.map((v, j) => <td key={j} className={v === null ? 'cost-unknown' : ''}>{v === null ? 'unknown' : `${v} ms`}</td>)}</tr>)}</tbody></table>{r ? <Strip total={1} pieces={[{
      label: '128→16 class',
      value: (1 - unknown) * (1 - fraction),
      color: BLUE
    }, {
      label: '2048→16 class',
      value: (1 - unknown) * fraction,
      color: AMBER
    }, {
      label: 'Unmeasured 8192-input class',
      value: unknown,
      color: '#777'
    }]} /> : <div className="cost-unknown">No mix drawn for these inputs.</div>}<Controls><NumberControl name="Long class fraction among known classes" value={fraction} step={.1} max={1} onChange={setFraction} /><NumberControl name="Unknown class weight" value={unknown} step={.1} max={1} onChange={setUnknown} /></Controls><Readout>{!r ? `Calculation refused: ${error}` : r.meanMs === null ? 'Mixture rate is unresolved because an unknown class has positive weight.' : `Mean service time ${n(1 - fraction)} × 10 + ${fraction} × 80 = ${n(r.meanMs)} ms; serial reciprocal rate ${n(r.rate)} tasks/s.`}</Readout><Note>All times are constructed response-surface cells, not this checkpoint's measurements. The 8192-input row stays unknown: no rate is given for any output length at that input size.</Note></Figure>;
}
function StairChart({
  capacity = 180000,
  fixed = 1200,
  variable = .002,
  alternative = null,
  volume = 160000,
  alwaysOn = false
}) {
  const count = Math.max(3, Math.ceil(volume / capacity)),
    maxV = capacity * count,
    maxY = Math.max(count * fixed + maxV * variable, alternative ? maxV * alternative : 0, 1),
    x = v => 50 + v / maxV * 295,
    y = v => 190 - v / maxY * 160;
  const points = [];
  for (let k = 1; k <= count; k++) {
    points.push(`${x((k - 1) * capacity)},${y(k * fixed + (k - 1) * capacity * variable)}`, `${x(k * capacity)},${y(k * fixed + k * capacity * variable)}`);
  }
  const kLabel = k => capacity * k >= 1e6 ? `${n(k * capacity / 1e6, 2)}M` : `${n(k * capacity / 1000)}k`;
  return <><svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 232" role="img" aria-label="Expense against completed task volume with integer capacity stairs"><line x1="50" y1="190" x2="345" y2="190" /><line x1="50" y1="190" x2="50" y2="26" /><text x="50" y="16">USD per horizon</text><text x="345" y="228" textAnchor="end">completed tasks per horizon</text>{alternative !== null && <line x1={x(0)} y1={y(0)} x2={x(maxV)} y2={y(maxV * alternative)} style={{
        stroke: CYAN,
        strokeWidth: 3
      }} />}<polyline points={points.join(' ')} fill="none" stroke={VIOLET} strokeWidth="3" /><circle cx={x(0)} cy={y(alwaysOn ? fixed : 0)} r="5" fill={VIOLET} />{!alwaysOn && <circle cx={x(0)} cy={y(fixed)} r="5" fill="#121212" stroke={VIOLET} strokeWidth="2" />}{Array.from({
        length: count
      }, (_, i) => i + 1).map(k => <g key={k}>{(count <= 4 || k === 1 || k === count) && <><line x1={x(k * capacity)} y1="190" x2={x(k * capacity)} y2="195" /><text x={x(k * capacity)} y="210" textAnchor={k === count ? 'end' : 'middle'}>{kLabel(k)}</text></>}<circle cx={x(k * capacity)} cy={y(k * fixed + k * capacity * variable)} r="5" fill={VIOLET} />{k < count && <circle cx={x(k * capacity)} cy={y((k + 1) * fixed + k * capacity * variable)} r="5" fill="#121212" stroke={VIOLET} strokeWidth="2" />}</g>)}<text x="44" y="210" textAnchor="end">0</text>{[.5, 1].map(f => <text key={f} x="44" y={y(f * maxY) + 4} textAnchor="end">{n(f * maxY, 0)}</text>)}<circle cx={x(volume)} cy={y(m.fleet(volume, capacity, fixed, variable, alwaysOn).cost)} r="7" fill={AMBER} stroke="white" strokeWidth="2" /></svg><div className="cost-legend"><span><i style={{
          background: VIOLET
        }} />Integer reserved fleet</span>{alternative !== null && <span><i style={{
          background: CYAN
        }} />Metered alternative</span>}<span><i style={{
          background: AMBER
        }} />Selected volume</span><span>● closed capacity endpoint; ○ open next region</span></div></>;
}
export function CapacityStairs() {
  const [volume, setVolume] = useState(160000),
    [always, setAlways] = useState(false);
  const {
    result: r,
    error
  } = attempt(() => m.fleet(volume, 180000, 1200, .002, always));
  return <Figure id="D16" label="Integer capacity and fixed expense">{r ? <><div className="cost-replicas cost-replicas-compact">{Array.from({
        length: r.slots
      }, (_, i) => <div key={i} style={{
        borderColor: m.identityColors[i % 5]
      }}>Replica {i + 1} · 180,000 tasks · $1,200</div>)}{r.slots === 0 && <span className="cost-empty-region">No replicas provisioned</span>}</div><StairChart volume={volume} alwaysOn={always} /></> : <div className="cost-unknown">No fleet drawn for these inputs.</div>}<Controls><NumberControl name="Tasks in horizon" value={volume} max={540000} onChange={setVolume} /><Choice name="Zero-demand policy" value={always} onChange={setAlways} options={[[false, 'Release all slots'], [true, 'Keep one always on']]} /><button type="button" onClick={() => setVolume(180000)}>At capacity</button><button type="button" onClick={() => setVolume(180001)}>One task beyond</button></Controls><Readout>{r ? `${r.slots} ${r.slots === 1 ? 'slot' : 'slots'} × $1,200 + ${n(volume)} × $0.002 = ${money(r.cost)}; average ${r.average === null ? '— (no tasks, so no per-task average)' : `${money(r.average)} per task`}.` : `Calculation refused: ${error}`}</Readout></Figure>;
}
export function SurvivingSupply() {
  const [replicas, setReplicas] = useState(4),
    [demand, setDemand] = useState(150000),
    [fraction, setFraction] = useState(.7),
    [failed, setFailed] = useState(0);
  const {
    result: r,
    error
  } = attempt(() => m.surviving(demand, fraction, replicas, Math.min(failed, Math.max(0, replicas - 1))));
  return <Figure id="D17" label="Usable supply after one failure">{r ? <><div className="cost-replicas cost-replicas-compact">{Array.from({
        length: replicas
      }, (_, i) => <button type="button" key={i} className={i === r.failed ? 'cost-failed' : ''} style={{
        borderColor: m.identityColors[i % 5]
      }} aria-pressed={i === r.failed} onClick={() => setFailed(i)}>Replica {i + 1}: {i === r.failed ? 'failed, zero supply' : `${n(r.usable)} usable of 100,000`}</button>)}</div><Bars rows={[{
        label: 'Surviving usable supply',
        value: r.supply,
        color: CYAN
      }, {
        label: 'Required demand',
        value: demand,
        color: AMBER
      }]} unit="tasks" /></> : <div className="cost-unknown">No replicas drawn for these inputs.</div>}<Controls><NumberControl name="Replicas" value={replicas} min={1} max={8} onChange={setReplicas} /><NumberControl name="Demand" value={demand} step={10000} max={1000000} onChange={setDemand} /><NumberControl name="Usable fraction" value={fraction} max={1} step={.1} onChange={setFraction} /></Controls><Readout>{r ? `${replicas - 1} survivors × ${n(r.usable)} usable tasks = ${n(r.supply)}: ${r.feasible ? 'satisfies' : 'fails'} demand. Required total slots for one failure: ${r.required === null ? 'no finite count' : r.required}.` : `Calculation refused: ${error}`}</Readout><Note>Select a replica to fail it. Its identity colour stays while hatching marks failure; the usable fraction already includes the chosen headroom.</Note></Figure>;
}
export function Crossovers() {
  const [capacity, setCapacity] = useState(180000),
    [alt, setAlt] = useState(.01),
    [volume, setVolume] = useState(160000);
  const {
    result: r,
    error
  } = attempt(() => ({
    fleet: m.fleet(volume, capacity),
    cross: m.crossovers(capacity, 1200, .002, alt)
  }));
  return <Figure id="D18" label="Feasible economic crossover">{r ? <StairChart capacity={capacity} alternative={alt} volume={volume} /> : <div className="cost-unknown">No chart drawn for these inputs.</div>}<Controls><Choice name="Per-slot capacity" value={capacity} onChange={setCapacity} options={[[180000, '180,000'], [100000, '100,000']]} /><NumberControl name="Metered USD / task" value={alt} step={.001} max={.05} onChange={setAlt} /><NumberControl name="Tasks" value={volume} max={1000000} onChange={setVolume} /></Controls>{r && r.cross.length > 0 && <ul className="cost-crossings">{r.cross.map(row => <li key={row.slots}>{row.slots} {row.slots === 1 ? 'slot' : 'slots'}: crossing {n(row.crossing)}; region ({n(row.lower)}, {n(row.upper)}] → <strong>{row.feasible ? 'feasible' : 'outside region'}</strong></li>)}</ul>}<Readout>{r ? `At ${n(volume)} tasks: reserved ${money(r.fleet.cost)} versus metered ${money(volume * alt)}.${!r.cross.length ? ' No positive fixed-cost crossover when the metered rate is no greater than the variable expense.' : ''}` : `Calculation refused: ${error}`}</Readout></Figure>;
}
export function MarginalCost() {
  const [volume, setVolume] = useState(180000),
    [paid, setPaid] = useState(false);
  const r = m.marginal(volume, paid);
  return <Figure id="D19" label="Cost of one more task"><div className="cost-two-branches cost-two-keep">{[[volume, r.before], [volume + 1, r.after]].map(([v, record]) => <div key={v}><strong>{n(v)} tasks</strong><div className="cost-replicas cost-replicas-compact">{Array.from({
            length: record.slots
          }, (_, i) => <div key={i}>Slot {i + 1} · $1,200</div>)}</div><span>variable {money(v * .002)}<br />total {money(record.cost)}</span></div>)}</div><Controls><Choice name="Starting demand" value={volume} onChange={setVolume} options={[[160000, '160,000'], [180000, '180,000']]} /><Choice name="Short-run boundary" value={paid} onChange={setPaid} options={[[false, 'Plan all required slots'], [true, 'Inspect paid spare slot']]} /></Controls><Readout>Next-task increment: {money(r.after.cost)} − {money(r.before.cost)} = {money(r.incremental)}. Current average: {money(r.before.average)} per task. {paid && (r.paidNext === null ? 'No paid spare capacity for the next task; a $0.002 shortcut is invalid.' : `Within paid spare capacity, short-run increment is ${money(r.paidNext)}.`)}</Readout></Figure>;
}
function RetryDrawing({
  r,
  enabled,
  conditional
}) {
  const bar = 340,
    seg = [[r.first, BLUE], [r.recovered, CYAN], [r.terminalFailure, ROSE]];
  let x = 10;
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 248" role="img" aria-label="Attempt probability tree with leaf masses and cumulative spend">
    <rect x="105" y="4" width="150" height="42" rx="3" fill="#17171b" stroke="#ddd" /><text x="180" y="21" textAnchor="middle">Task</text><text x="180" y="39" textAnchor="middle">attempt 1 · $0.01</text>
    <path d="M 160 46 L 75 74" stroke={BLUE} strokeWidth="2" fill="none" /><path d="M 200 46 L 275 74" stroke={ROSE} strokeWidth="2" fill="none" />
    <text x="96" y="56" textAnchor="end">{n(r.first)}</text><text x="262" y="56">{n(r.failed)}</text>
    <rect x="10" y="74" width="130" height="58" rx="3" fill="#17171b" stroke={BLUE} strokeWidth="2" /><text x="18" y="91">Success</text><text x="18" y="108">mass {n(r.first)}</text><text x="18" y="125">spent $0.01</text>
    {enabled ? <><rect x="200" y="74" width="150" height="42" rx="3" fill="#17171b" stroke={ROSE} strokeWidth="2" /><text x="208" y="91">First failure</text><text x="208" y="108">retry · +$0.01</text>
      <path d="M 262 116 L 200 146" stroke={CYAN} strokeWidth="2" fill="none" /><path d="M 290 116 L 304 146" stroke={ROSE} strokeWidth="2" fill="none" />
      <text x="224" y="130" textAnchor="end">{n(conditional)}</text><text x="308" y="132">{n(1 - conditional)}</text>
      <rect x="150" y="146" width="102" height="58" rx="3" fill="#17171b" stroke={CYAN} strokeWidth="2" /><text x="157" y="163">Recovered</text><text x="157" y="180">mass {n(r.recovered)}</text><text x="157" y="197">spent $0.02</text>
      <rect x="258" y="146" width="96" height="58" rx="3" fill="#17171b" stroke={ROSE} strokeWidth="2" /><text x="264" y="163">Still failed</text><text x="264" y="180">mass {n(r.terminalFailure)}</text><text x="264" y="197">spent $0.02</text></> : <><rect x="200" y="74" width="150" height="58" rx="3" fill="#17171b" stroke={ROSE} strokeWidth="2" /><text x="208" y="91">Failed, no retry</text><text x="208" y="108">mass {n(r.failed)}</text><text x="208" y="125">spent $0.01</text></>}
    {seg.map(([mass, color], i) => {
      const w = mass * bar,
        rect = <rect key={i} x={x} y="222" width={Math.max(0, w)} height="18" fill={color} stroke="#111" strokeWidth=".5" />;
      x += Math.max(0, w);
      return rect;
    })}
  </svg>;
}
export function RetryTree() {
  const [first, setFirst] = useState(.8),
    [conditional, setConditional] = useState(.8),
    [enabled, setEnabled] = useState(true);
  const r = m.retry(first, conditional, enabled);
  return <Figure id="D23" label="Attempt tree with terminal outcomes"><RetryDrawing r={r} enabled={enabled} conditional={conditional} /><p className="cost-axis">Edge labels are probabilities; the retry edges are conditional on a first failure. Bottom bar: leaf masses on one scale (blue first-attempt success, cyan recovered, rose still failed).</p><Controls><RangeControl name="First success probability" value={first} onChange={setFirst} /><RangeControl name="Retry success given first failure" value={conditional} onChange={setConditional} /><Choice name="Retry policy" value={enabled} onChange={setEnabled} options={[[true, 'One retry'], [false, 'No retry']]} /></Controls><Readout>Expected expense {money(r.cost)} per task; success probability {n(r.success)}; expense per success {r.perSuccess === null ? '— (no successes, so no per-success ratio)' : money(r.perSuccess)}. Failed terminal work remains in the numerator.</Readout></Figure>;
}
function RoutingDrawing({
  r,
  falsePositive,
  miss,
  strong
}) {
  const pct = v => `${n(v * 100, 1)}%`;
  const wrongReplacement = r.flagged - r.replacements;
  const segs = [[r.retainedCorrect, BLUE], [r.replacements, CYAN], [r.retainedWrong, ROSE], [wrongReplacement, '#c76a8b']];
  let x = 10;
  const node = (x0, y0, w, lines, color) => <g><rect x={x0} y={y0} width={w} height={lines.length * 17 + 8} rx="3" fill="#17171b" stroke={color} strokeWidth="2" />{lines.map((line, i) => <text key={i} x={x0 + 6} y={y0 + 18 + i * 17}>{line}</text>)}</g>;
  return <svg className="cost-chart cost-chart-narrow" viewBox="0 0 360 318" role="img" aria-label="Routing tree: cheap answers, verifier flags, strong-route replacements and final outcome masses">
    {node(70, 4, 220, ['100 cheap answers · $0.20'], '#ddd')}
    <path d="M 140 29 L 90 50" stroke={BLUE} strokeWidth="2" fill="none" /><path d="M 220 29 L 270 50" stroke={ROSE} strokeWidth="2" fill="none" />
    {node(8, 50, 164, ['initially correct 82'], BLUE)}{node(188, 50, 164, ['initially wrong 18'], ROSE)}
    <path d="M 46 75 L 46 104" stroke={BLUE} strokeWidth="2" fill="none" /><path d="M 120 75 L 134 104" stroke={BLUE} strokeWidth="2" fill="none" /><path d="M 240 75 L 222 104" stroke={ROSE} strokeWidth="2" fill="none" /><path d="M 314 75 L 310 104" stroke={ROSE} strokeWidth="2" fill="none" />
    {node(4, 104, 84, [`keep ${pct(1 - falsePositive)}`, `${n(r.retainedCorrect)} ✓`], BLUE)}{node(92, 104, 84, [`flag ${pct(falsePositive)}`, n(r.flaggedCorrect)], AMBER)}{node(180, 104, 84, [`flag ${pct(1 - miss)}`, n(r.flaggedWrong)], AMBER)}{node(268, 104, 84, [`keep ${pct(miss)}`, `${n(r.retainedWrong)} ✗`], ROSE)}
    <path d="M 134 146 L 160 168" stroke={AMBER} strokeWidth="2" fill="none" /><path d="M 222 146 L 200 168" stroke={AMBER} strokeWidth="2" fill="none" />
    {node(92, 168, 176, [`strong route: ${n(r.flagged)}`, `+${money(r.flagged * .02)}`], VIOLET)}
    <path d="M 140 210 L 135 228" stroke={CYAN} strokeWidth="2" fill="none" /><path d="M 220 210 L 225 228" stroke={ROSE} strokeWidth="2" fill="none" />
    {node(92, 228, 86, [`${pct(strong)} ✓`, n(r.replacements)], CYAN)}{node(182, 228, 86, [`${pct(1 - strong)} ✗`, n(wrongReplacement)], ROSE)}
    {segs.map(([mass, color], i) => {
      const w = Math.max(0, mass / 100 * 340),
        rect = <rect key={i} x={x} y="290" width={w} height="18" fill={color} stroke="#111" strokeWidth=".5" />;
      x += w;
      return rect;
    })}
  </svg>;
}
export function ConditionalRouting() {
  const [falsePositive, setFalsePositive] = useState(.1),
    [miss, setMiss] = useState(.2),
    [strong, setStrong] = useState(.95);
  const {
    result: r,
    error
  } = attempt(() => m.routing(falsePositive, miss, strong));
  return <Figure id="D24" label="Verifier-conditioned routing cohorts">{r ? <><RoutingDrawing r={r} falsePositive={falsePositive} miss={miss} strong={strong} /><p className="cost-axis">Expected task counts out of 100. Bottom bar: final outcomes on one scale (blue kept correct, cyan strong-route correct, rose kept wrong, dark rose strong-route wrong).</p></> : <div className="cost-unknown">No tree drawn for these inputs.</div>}<Controls><NumberControl name="False-positive probability" value={falsePositive} max={1} step={.05} onChange={setFalsePositive} /><NumberControl name="Miss probability" value={miss} max={1} step={.05} onChange={setMiss} /><NumberControl name="Strong quality on flagged cohort" value={strong} max={1} step={.05} onChange={setStrong} /></Controls><Readout>{r ? `Expected correct ${n(r.retainedCorrect)} + ${n(r.replacements)} = ${n(r.success)} / 100. Expense ${money(r.cost)}; ${r.perSuccess === null ? '— per success (no successes)' : `${money(r.perSuccess)} per expected success`}. Quality ≥ 95%: ${r.eligible ? 'eligible' : 'ineligible'}.` : `Calculation refused: ${error}`}</Readout><Note>These are expected cohort masses. Overall strong-model accuracy does not establish its quality on verifier-selected tasks.</Note></Figure>;
}
export function AllocationLattice() {
  const [demand, setDemand] = useState(7),
    [selected, setSelected] = useState([2, 0]);
  const r = m.lattice(demand),
    cell = r.cells.find(c => c.x === selected[0] && c.y === selected[1]);
  return <Figure id="D25" label="Integer allocation lattice"><div className="cost-lattice" role="group" aria-label="x horizontal, y vertical integer allocations"><p className="cost-lattice-hint">x → across, y ↑ up</p>{[3, 2, 1, 0].map(y => <div className="cost-lattice-row" key={y}><strong>y={y}</strong>{[0, 1, 2, 3].map(x => {
          const c = r.cells.find(v => v.x === x && v.y === y);
          return <button type="button" key={x} className={`${c.feasible ? '' : 'cost-infeasible'} ${r.optimum === c ? 'cost-optimum' : ''}`} aria-pressed={selected[0] === x && selected[1] === y} onClick={() => setSelected([x, y])}><span>({x},{y})</span><span>supply {c.supply}</span><span>cost {c.cost}</span></button>;
        })}</div>)}<div className="cost-lattice-row cost-lattice-axis"><span />{[0, 1, 2, 3].map(x => <strong key={x}>x={x}</strong>)}</div></div><Controls><Choice name="Required supply" value={demand} onChange={setDemand} options={[[7, 'Seven units'], [13, 'Thirteen units']]} /></Controls><Readout>Selected ({cell.x},{cell.y}): 4x + 2y = {cell.supply} {cell.supply >= demand ? '≥' : '<'} {demand}; x + y = {cell.slots} {cell.slots <= 3 ? '≤' : '>'} 3; cost 7x + 4y = {cell.cost}. {cell.feasible ? 'Feasible.' : 'Infeasible.'} Optimum: {r.optimum ? `(${r.optimum.x},${r.optimum.y}), cost ${r.optimum.cost}` : 'none'}.</Readout><Note>Hatching marks infeasibility; amber border marks the optimum; white outline marks the selected cell. Every lattice cell is a complete integer allocation.</Note></Figure>;
}
export function ClassAssignment() {
  const [quality, setQuality] = useState(.9),
    [capacity, setCapacity] = useState(10),
    [cheap, setCheap] = useState(20);
  const r = m.classAssignment(quality, capacity, cheap),
    o = r.optimum;
  return <Figure id="D26" label="Class-conditional route eligibility"><div className="cost-class-routes"><div style={{
        borderColor: BLUE
      }}><strong>20 easy tasks</strong><p>Cheap quality 1; strong .95</p><span>{o ? `${o.easyCheap} → cheap; ${o.easyStrong} → strong` : 'No feasible assignment'}</span></div><div style={{
        borderColor: ROSE
      }}><strong>10 hard tasks</strong><p>Cheap .5 {quality <= .5 ? 'eligible' : 'ineligible'}; strong .95 {quality <= .95 ? 'eligible' : 'ineligible'}</p><span>{o ? `${o.hardCheap} → cheap; ${o.hardStrong} → strong` : 'No feasible assignment'}</span></div><div>Cheap route<br />{o?.cheap ?? '—'} / {cheap} capacity<br />$0.002 per task</div><div>Strong route<br />{o?.strong ?? '—'} / {capacity} capacity<br />$0.02 per task</div></div><Controls><Choice name="Required hard-class quality" value={quality} onChange={setQuality} options={[[.4, '.40'], [.9, '.90'], [.99, '.99']]} /><Choice name="Strong capacity" value={capacity} onChange={setCapacity} options={[[10, 'Ten'], [5, 'Five']]} /><Choice name="Cheap capacity" value={cheap} onChange={setCheap} options={[[20, 'Twenty'], [30, 'Thirty']]} /></Controls><Readout>{o ? `Feasible minimum expense ${money(o.cost)} for all 30 tasks.` : 'No assignment meets each class quality and route capacity. Infeasibility is not a zero-dollar result.'}</Readout><Note>Each assigned route must itself meet that class's quality requirement. The easy-class requirement stays .9.</Note></Figure>;
}
export function SolverMapping() {
  const [variant, setVariant] = useState('integer'),
    [row, setRow] = useState('capacity');
  const demand = variant === 'infeasible' ? 13 : 7;
  return <Figure id="D27" label="Solver arrays and saved SciPy results"><div className="cost-solver-equation"><Matrix label="c · objective" rows={[[7, 4]]} color={AMBER} /><Matrix label="A · constraint rows" rows={[[4, 2], [1, 1]]} selectedRow={row === 'capacity' ? 0 : 1} color={BLUE} /><div><strong>{row === 'capacity' ? 'Capacity row: 4x + 2y' : 'Slot row: x + y'}</strong><p>lower = [{demand}, −∞]<br />upper = [∞, 3]<br />variable bounds = [0, 3] each<br />integrality = [{variant === 'relaxed' ? '0, 0' : '1, 1'}]</p></div></div><Controls><Choice name="Solver case" value={variant} onChange={setVariant} options={[['integer', 'Whole-slot optimum'], ['infeasible', 'Demand thirteen'], ['relaxed', 'Continuous relaxation']]} /><Choice name="Trace a constraint" value={row} onChange={setRow} options={[['capacity', 'Capacity row'], ['slots', 'Slot row']]} /></Controls><Readout>{variant === 'integer' ? 'SciPy status 0: x = [2, 0], objective 14. Matches the integer lattice.' : variant === 'infeasible' ? 'SciPy status 2: infeasible; no allocation or expense to deploy.' : 'SciPy continuous relaxation: x = [1.75, 0], objective 12.25. Fractional devices are not an integer deployment.'}</Readout><Note>These are saved results of running SciPy's milp on these arrays, checked against finite enumeration. The browser does not execute SciPy.</Note></Figure>;
}
function SensitivityBands({
  r
}) {
  const max = Math.max(...r.rows.map(v => Math.max(v.high, v.alternative))) * 1.05;
  const x = v => 12 + v / max * 336;
  const height = 24 + r.rows.length * 50 + 36;
  return <svg className="cost-chart cost-chart-narrow" viewBox={`0 0 360 ${height}`} role="img" aria-label="Reserved expense band and metered expense at each declared demand endpoint">{r.rows.map((row, i) => {
      const y = 20 + i * 50;
      return <g key={row.volume}><text x="12" y={y}>{n(row.volume)} tasks</text><rect x={x(row.low)} y={y + 9} width={Math.max(3, x(row.high) - x(row.low))} height="18" fill={VIOLET} fillOpacity=".55" stroke={VIOLET} /><path d={`M ${x(row.alternative)} ${y + 6} l 7 12 l -7 12 l -7 -12 Z`} fill={CYAN} stroke="#111" /></g>;
    })}<line x1="12" y1={height - 28} x2="348" y2={height - 28} /><text x="12" y={height - 8}>$0</text><text x="348" y={height - 8} textAnchor="end">${n(max, 0)}</text></svg>;
}
export function Sensitivity() {
  const [scenario, setScenario] = useState('uncertain'),
    [known, setKnown] = useState(true);
  const args = scenario === 'robust' ? [160000, 170000, 1000, 1100] : scenario === 'stair' ? [170000, 190000, 1000, 1400] : [120000, 160000, 1000, 1400],
    r = m.sensitivity(...args);
  return <Figure id="D30" label="Cost bands across declared assumptions"><SensitivityBands r={r} /><div className="cost-legend"><span><i style={{
          background: VIOLET
        }} />Reserved, low to high fixed expense</span><span><i style={{
          background: CYAN
        }} />Metered alternative</span></div><Controls><Choice name="Declared input range" value={scenario} onChange={setScenario} options={[['uncertain', 'Fixed 1000–1400; demand 120–160k'], ['robust', 'Fixed 1000–1100; demand 160–170k'], ['stair', 'Cross the 180k capacity stair']]} /><Choice name="Quality requirement" value={known} onChange={setKnown} options={[[true, 'Both known eligible'], [false, 'Quality unknown']]} /></Controls><table className="cost-table cost-band-table"><thead><tr><th scope="col">Tasks</th><th scope="col">Reserved</th><th scope="col">Metered</th></tr></thead><tbody>{r.rows.map(row => <tr key={row.volume}><th scope="row">{n(row.volume)}</th><td>{money(row.low, 2)}–<wbr />{money(row.high, 2)}</td><td>{money(row.alternative, 2)}</td></tr>)}</tbody></table><Readout>{!known ? 'No eligible winner: required quality is unknown.' : r.robustReserved ? 'Reserved expense is lower across every declared endpoint and capacity boundary.' : r.robustMetered ? 'Metered expense is lower across every declared endpoint and capacity boundary.' : 'Ordering changes or overlaps within this declared range; no robust expense winner.'}</Readout><Note>These are scenario ranges, not confidence intervals. Integer stair endpoints and their next tasks are evaluated explicitly.</Note></Figure>;
}

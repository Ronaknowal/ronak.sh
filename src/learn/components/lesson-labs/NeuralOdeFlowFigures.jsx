import { useId, useLayoutEffect, useRef, useState } from 'react';
import { flowNumber as number } from './LessonFlow.jsx';
import { linearOdeComparison, odeStep } from '../../data/neural-ode-models.js';
import { observedFlow, linearPatch } from '../../data/neural-ode-flow-models.js';
import './neural-ode-flow.css';

export const odeFlowRoles = {
  input: '#79c8e8', parameter: '#e6bb60', computed: '#c5a5e8',
  operation: '#e2e2e2', forward: '#858585', derivative: '#f09a68',
};

export function OdeArray({ values, names, role = 'computed', roles, digits = 4, label }) {
  return <div className="ode-flow-array" role="group" aria-label={label}>
    {values.map((value, index) => <div key={index} className="ode-flow-value"
      style={{ '--ode-role': odeFlowRoles[roles?.[index] ?? role] }}>
      <span>{names?.[index] ?? `coordinate ${index + 1}`}</span>
      <strong>{number(value, digits)}</strong>
    </div>)}
  </div>;
}

export function OdeWire({ children, backward = false }) {
  return <div className={`ode-flow-wire${backward ? ' ode-flow-wire--backward' : ''}`}>
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <path d="M20 2 V30 M12 23 L20 33 L28 23" />
    </svg>
    {children && <span>{children}</span>}
  </div>;
}

export function OdeOperation({ name, children }) {
  return <div className="ode-flow-operation">
    <span className="ode-flow-operation-symbol">{name}</span>
    {children && <span>{children}</span>}
  </div>;
}

// A table that never scrolls sideways. When its estimated natural width does not fit the
// current column (measured in the table's own font size), every row becomes a labelled card.
const longestWord = text => Math.max(1, ...String(text).split(/\s+/).map(word => [...word].length));
function tableWidthEm(columns, rows, wrap) {
  return columns.reduce((total, column, index) => {
    const cell = row => String(index === 0 ? row.head : row.cells[index - 1] ?? '');
    const widest = Math.max(longestWord(column), ...rows.map(row =>
      wrap ? Math.max(Math.min(14, [...cell(row)].length), longestWord(cell(row))) : [...cell(row)].length));
    return total + widest * .62 + 1.5;
  }, 1);
}

function useCardMode(needEm) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const check = () => {
      const size = parseFloat(getComputedStyle(node).fontSize) || 16;
      setCards(node.clientWidth < needEm * size);
    };
    check();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [needEm]);
  return [ref, cards];
}

export function OdeTable({ caption, columns, rows, role = 'computed', wrap = false }) {
  const [ref, cards] = useCardMode(tableWidthEm(columns, rows, wrap));
  return <div ref={ref} className={`ode-table-wrap${cards ? ' is-cards' : ''}${wrap ? ' is-text' : ''}`} style={{ '--ode-role': odeFlowRoles[role] }}>
    <table className="ode-table">
      {caption && <caption>{caption}</caption>}
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>
        <th scope="row">{row.head}</th>
        {row.cells.map((cell, column) => <td key={column} data-label={columns[column + 1]}>{cell}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

export function OdeMatrix({ matrix, rowNames, columnNames, label, role = 'parameter', digits = 4 }) {
  return <OdeTable caption={label} role={role} columns={['', ...columnNames]}
    rows={matrix.map((row, index) => ({ head: rowNames[index], cells: row.map(value => number(value, digits)) }))} />;
}

// Shared arrowhead marker for drawings with arrows.
function ArrowMarker({ id, color = odeFlowRoles.forward }) {
  return <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 Z" fill={color} stroke="none" />
  </marker>;
}

function Legend({ items }) {
  return <ul className="ode-flow-legend">{items.map(([kind, color, text]) => <li key={text}>
    <svg viewBox="0 0 34 14" width="34" height="14" aria-hidden="true">
      {kind === 'line' && <path d="M2 7 H32" stroke={color} strokeWidth="2" />}
      {kind === 'dash' && <path d="M2 7 H32" stroke={color} strokeWidth="2" strokeDasharray="6 4" />}
      {kind === 'dot' && <circle cx="17" cy="7" r="4.5" fill={color} />}
      {kind === 'ring' && <circle cx="17" cy="7" r="5.5" fill="none" stroke={color} strokeWidth="2" />}
      {kind === 'arrow' && <path d="M2 7 H30 M24 2 L31 7 L24 12" fill="none" stroke={color} strokeWidth="2" />}
      {kind === 'fill' && <rect x="4" y="1" width="26" height="12" fill={color} fillOpacity=".25" stroke={color} />}
    </svg>
    <span>{text}</span>
  </li>)}</ul>;
}

export function OdeDecayStepDrawing() {
  const x = time => 40 + 2400 * time;
  const y = state => 20 + 600 * (1 - state);
  const exact = Array.from({ length: 33 }, (_, index) => {
    const time = .1 * index / 32;
    return `${x(time)},${y(Math.exp(-2 * time))}`;
  }).join(' ');
  return <figure aria-label="State 1, rate −2, interval 0.1, change −0.2 and Euler state 0.8, compared with the exact 0.81873.">
    <div className="ode-flow-split-route">
      <div><OdeArray values={[1]} names={['starting state z']} role="input" />
        <OdeWire>copy this state to the final add</OdeWire>
      </div>
      <div><OdeArray values={[-2]} names={['fixed coefficient']} role="parameter" />
        <OdeOperation name="×">−2 × the starting 1</OdeOperation>
        <OdeArray values={[-2]} names={['rate per unit time']} />
        <OdeWire />
        <OdeOperation name="×">interval h = 0.1</OdeOperation>
        <OdeArray values={[-.2]} names={['proposed change']} />
      </div>
    </div>
    <OdeWire>starting state + proposed change</OdeWire>
    <OdeOperation name="+">1 + (−0.2)</OdeOperation>
    <OdeArray values={[.8]} names={['accepted Euler state']} />
    <svg className="ode-flow-scene" viewBox="0 0 410 182" role="img"
      aria-label="At time 0.1, Euler 0.8 lies 0.01873 below the exact state 0.81873.">
      <path d="M40 152 H284 M40 152 V10" />
      <text x="40" y="174">time 0</text><text x="284" y="174" textAnchor="end">time 0.1</text>
      <text x="32" y="25" textAnchor="end">1</text>
      <polyline points={exact} stroke={odeFlowRoles.input} />
      <path d={`M40 ${y(1)} L280 ${y(.8)}`} stroke={odeFlowRoles.computed} strokeDasharray="6 4" />
      <path d={`M280 ${y(Math.exp(-.2))} V${y(.8)}`} stroke={odeFlowRoles.derivative} strokeWidth="3" />
      <circle cx="40" cy={y(1)} r="4" fill={odeFlowRoles.input} />
      <circle cx="280" cy={y(Math.exp(-.2))} r="4" fill={odeFlowRoles.input} />
      <circle cx="280" cy={y(.8)} r="4" fill={odeFlowRoles.computed} />
      <text x="292" y="121" fill={odeFlowRoles.input}>exact 0.81873</text>
      <text x="292" y="146" fill={odeFlowRoles.computed}>Euler 0.8</text>
    </svg>
    <p>The orange segment at time 0.1 is the numerical error, 0.01873.</p>
  </figure>;
}

export function OdeTinyFieldDrawing() {
  const hidden = [Math.tanh(1.1), Math.tanh(.3)];
  const velocity = [.5 * hidden[0] - .25 * hidden[1] + .05,
    -.2 * hidden[0] + .4 * hidden[1] - .1];
  return <figure aria-label="The complete constructed two-state neural field, its input and output matrices, biases, tanh and an Euler state add.">
    <OdeArray values={[1, 0, 0]} names={['state z₁', 'state z₂', 'clock t']} role="input" />
    <OdeWire>each row uses all three input values</OdeWire>
    <OdeMatrix matrix={[[1, -1, .5], [.5, .25, -.5]]}
      rowNames={['hidden 1', 'hidden 2']} columnNames={['z₁', 'z₂', 't']}
      label="Input weights: two output rows × three inputs" />
    <OdeArray values={[.1, -.2]} names={['bias b₁,₁', 'bias b₁,₂']} role="parameter" />
    <OdeOperation name="Σ + b">
      <span>1×1 − 1×0 + 0.5×0 + 0.1 = 1.1</span>
      <span>0.5×1 + 0.25×0 − 0.5×0 − 0.2 = 0.3</span>
    </OdeOperation>
    <OdeArray values={[1.1, .3]} names={['hidden sum 1', 'hidden sum 2']} />
    <OdeWire /><OdeOperation name="tanh" />
    <OdeArray values={hidden} names={['hidden output q₁', 'hidden output q₂']} />
    <OdeWire>each derivative row reads both hidden outputs</OdeWire>
    <OdeMatrix matrix={[[.5, -.25], [-.2, .4]]} rowNames={['rate 1', 'rate 2']}
      columnNames={['q₁', 'q₂']} label="Output weights: two rates × two hidden outputs" />
    <OdeArray values={[.05, -.1]} names={['bias b₂,₁', 'bias b₂,₂']} role="parameter" />
    <OdeOperation name="Σ + b" />
    <OdeArray values={velocity} digits={6} names={['rate dz₁/dt', 'rate dz₂/dt']} />
    <OdeWire>the network ends here; the solver makes the move</OdeWire>
    <OdeOperation name="× h">h = 0.1</OdeOperation>
    <OdeArray values={velocity.map(value => .1 * value)} names={['change Δz₁', 'change Δz₂']} />
    <OdeWire /><OdeOperation name="+ z">starting state (1, 0) through the identity route</OdeOperation>
    <OdeArray values={[1 + .1 * velocity[0], .1 * velocity[1]]}
      names={['next state z₁', 'next state z₂']} digits={6} />
  </figure>;
}

export function OdeFieldSolverReadoutDrawing() {
  return <figure aria-label="A state enters repeated field rate evaluations, each numerical move updates the state, and the final state enters a class readout. The recorded class goes only to the loss.">
    <div className="ode-flow-unrolled">
      <div><OdeArray values={[1, 0]} names={['initial z₁', 'initial z₂']} role="input" />
        <OdeWire /><OdeOperation name="fθ(t, z)">the same learned field</OdeOperation>
        <OdeWire>returns a rate vector, not the next state</OdeWire>
        <OdeOperation name="× h, + z">one numerical move</OdeOperation>
        <OdeWire /><OdeOperation name="repeat">update the clock and state; reuse θ</OdeOperation>
      </div>
      <div><OdeWire>the final full state reaches the readout</OdeWire>
        <OdeOperation name="Wz + b">class scores</OdeOperation>
        <OdeWire /><OdeOperation name="softmax">probabilities</OdeOperation>
        <OdeWire /><OdeOperation name="loss">compare with the recorded correct class</OdeOperation>
        <p className="ode-flow-label-route">Correct class → loss only. It is separate from the state, field and solver path.</p>
      </div>
    </div>
  </figure>;
}

const niceStep = extent => {
  const raw = extent / 3;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map(value => value * power).find(value => value >= raw);
};

export function OdePlane({ matrix = [[0, -1], [1, 0]], initial = [1, 0],
  endpoint = 1, steps = 4, method = 'euler', showField = true,
  stageIndex = null, probe = 0, live = false }) {
  const id = useId().replaceAll(':', '');
  const result = linearOdeComparison(matrix, initial, endpoint, steps, method);
  const extent = Math.max(1.3, ...result.trace.flatMap(row => row.map(Math.abs)),
    ...result.exactTrace.flatMap(row => row.map(Math.abs)),
    ...result.stages.flatMap(stages => stages.flatMap(stage => stage.state.map(Math.abs)))) * 1.08;
  // Plot box 92..332 × 40..280; tick labels sit in the reserved left and bottom margins.
  const px = value => 212 + 120 * value / extent;
  const py = value => 160 - 120 * value / extent;
  const tick = extent >= 100 ? number(extent, 0) : extent >= 10 ? number(extent, 1) : number(extent, 2);
  const gridStep = niceStep(extent);
  const grid = [-2, -1, 0, 1, 2].map(k => k * gridStep).filter(value => Math.abs(value) < extent * .95);
  const maxRate = Math.max(1e-9, ...grid.flatMap(gx => grid.map(gy =>
    Math.hypot(matrix[0][0] * gx + matrix[0][1] * gy, matrix[1][0] * gx + matrix[1][1] * gy))));
  const velocityScale = Math.min(.15, .8 * gridStep / maxRate);
  const selected = stageIndex === null ? null : Math.min(stageIndex, steps - 1);
  const selectedStages = selected === null ? [] : result.stages[selected];
  const probeIndex = Math.min(probe, Math.max(0, selectedStages.length - 1));
  const path = rows => rows.map(row => `${px(row[0])},${py(row[1])}`).join(' ');
  return <figure aria-label="A coordinate plane separates scaled field velocity arrows, the exact curve, the accepted numerical path and tentative solver probes.">
    <Legend items={[
      ['dot', odeFlowRoles.input, 'cyan dot: starting state'],
      ['line', odeFlowRoles.input, 'cyan curve: exact path; ring: exact endpoint'],
      // In a lab the legend stays fixed; the changing method and arrow factor are printed in the drawing and readout.
      ['dash', odeFlowRoles.computed, live ? 'violet dashes and dots: accepted states of the chosen method'
        : `violet dashes and dots: ${method === 'rk4' ? 'classical RK4' : 'Euler'} accepted states`],
      ...(showField ? [['arrow', odeFlowRoles.forward, live ? 'gray arrows: local rate × the factor at top right'
        : `gray arrows: local rate × ${number(velocityScale, 3)}`]] : []),
      ...(selectedStages.length ? [['ring', odeFlowRoles.derivative, 'orange rings: tentative probes of the selected interval']] : []),
    ]} />
    <svg className="ode-flow-scene" viewBox="0 0 360 316" role="img"
      aria-label={`${method}, ${steps} accepted intervals; equal axes span ±${number(extent, 3)}.`}>
      <defs><ArrowMarker id={`${id}-arrow`} /></defs>
      <path d="M92 160 H332 M212 40 V280" />
      <text x="92" y="20">vertical y</text>
      {live && showField && <text x="332" y="20" textAnchor="end" fill="#a8a8a8">arrows × {number(velocityScale, 3)}</text>}
      <text x="84" y="46" textAnchor="end">+{tick}</text>
      <text x="84" y="280" textAnchor="end">−{tick}</text>
      <text x="92" y="304">−{tick}</text>
      <text x="212" y="304" textAnchor="middle">horizontal x</text>
      <text x="332" y="304" textAnchor="end">+{tick}</text>
      {showField && grid.flatMap(gx => grid.map(gy => {
        const velocity = matrix.map(row => row[0] * gx + row[1] * gy);
        if (Math.hypot(...velocity) * velocityScale * 120 / extent < 3) return null;
        // An arrow whose tip would leave the plot box is omitted rather than drawn over the tick labels.
        if (Math.abs(gx + velocityScale * velocity[0]) > extent || Math.abs(gy + velocityScale * velocity[1]) > extent) return null;
        return <line key={`${gx}-${gy}`} x1={px(gx)} y1={py(gy)}
          x2={px(gx + velocityScale * velocity[0])} y2={py(gy + velocityScale * velocity[1])}
          markerEnd={`url(#${id}-arrow)`} />;
      }))}
      <polyline points={path(result.trace)} stroke={odeFlowRoles.computed} strokeDasharray="7 4" />
      {result.trace.map((state, index) => <circle key={index} cx={px(state[0])}
        cy={py(state[1])} r={index === result.trace.length - 1 ? 4.5 : steps > 16 ? 1.6 : 3} fill={odeFlowRoles.computed} />)}
      <polyline points={path(result.exactTrace)} stroke={odeFlowRoles.input} />
      {selectedStages.map((stage, index) => <circle key={index} cx={px(stage.state[0])}
        cy={py(stage.state[1])} r={index === probeIndex ? 7 : 4} stroke={odeFlowRoles.derivative}
        fill="none" strokeWidth={index === probeIndex ? 2.5 : 1.5} />)}
      <circle cx={px(initial[0])} cy={py(initial[1])} r="5" fill={odeFlowRoles.input} />
      <circle cx={px(result.exact[0])} cy={py(result.exact[1])} r="8" fill="none"
        stroke={odeFlowRoles.input} strokeWidth="2" />
    </svg>
  </figure>;
}

export function OdeRotationFieldDrawing() {
  return <OdePlane steps={64} method="rk4" />;
}

export function OdeRotationEulerDrawing() {
  return <OdePlane steps={4} method="euler" showField={false} />;
}

// One classical RK4 step of size 1 on the rotation field, drawn in the plane at equal scale.
export function OdeRkStagesDrawing() {
  const id = useId().replaceAll(':', '');
  const h = 1;
  const result = odeStep((_, [x, y]) => [-y, x], 0, [1, 0], h, 'rk4');
  const scale = 240;
  const px = value => 40 + scale * (value - .2);
  const py = value => 276 - scale * value;
  const ring = 10;
  const start = result.stages[0].state;
  const toward = (from, to, gap) => {
    const dx = px(to[0]) - px(from[0]);
    const dy = py(to[1]) - py(from[1]);
    const length = Math.hypot(dx, dy);
    return [px(from[0]) + dx * gap / length, py(from[1]) + dy * gap / length];
  };
  const arc = Array.from({ length: 41 }, (_, index) => {
    const angle = .05 + .95 * index / 40;
    return `${px(Math.cos(angle))},${py(Math.sin(angle))}`;
  }).join(' ');
  const exact = [Math.cos(1), Math.sin(1)];
  const format = pair => `(${pair.map(value => number(value, 6)).join(', ')})`;
  return <figure aria-label="One classical RK4 step of size 1 from (1, 0) on the rotation field: four hollow probes, their rates, and the filled accepted state beside the exact arc.">
    <svg className="ode-flow-scene" viewBox="0 0 360 300" role="img"
      aria-label="Probes at (1, 0), (1, 0.5), (0.75, 0.5) and (0.5, 0.75); accepted state (0.541667, 0.833333) next to the exact endpoint (0.540302, 0.841471).">
      <defs><ArrowMarker id={`${id}-rate`} /></defs>
      <polyline points={arc} stroke={odeFlowRoles.input} />
      {result.stages.slice(1).map((stage, index) => {
        const [x1, y1] = toward(start, stage.state, ring);
        const [x2, y2] = toward(stage.state, start, ring);
        return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a0a0a0" strokeDasharray="3 4" />;
      })}
      {result.stages.map((stage, index) => {
        const tip = [stage.state[0] + .3 * stage.derivative[0], stage.state[1] + .3 * stage.derivative[1]];
        const [x1, y1] = toward(stage.state, tip, ring + 1);
        return <line key={index} x1={x1} y1={y1} x2={px(tip[0])} y2={py(tip[1])}
          markerEnd={`url(#${id}-rate)`} strokeWidth="2" />;
      })}
      {result.stages.map((stage, index) => <g key={index}>
        <circle cx={px(stage.state[0])} cy={py(stage.state[1])} r={ring} fill="#0a0a0a"
          stroke={odeFlowRoles.derivative} strokeWidth="1.8" />
        <text x={px(stage.state[0])} y={py(stage.state[1]) + 4.5} textAnchor="middle"
          className="ode-flow-ring-text" fill={odeFlowRoles.derivative}>{index + 1}</text>
      </g>)}
      <circle cx={px(exact[0])} cy={py(exact[1])} r="8" fill="none" stroke={odeFlowRoles.input} strokeWidth="2" />
      <circle cx={px(result.next[0])} cy={py(result.next[1])} r="4.5" fill={odeFlowRoles.computed} />
      <text x="138" y="64" fill={odeFlowRoles.computed}>accepted</text>
      <text x="250" y="215" fill={odeFlowRoles.input}>exact arc</text>
      <text x="248" y="281" fill={odeFlowRoles.input}>start (1, 0)</text>
    </svg>
    <Legend items={[
      ['ring', odeFlowRoles.derivative, 'numbered orange rings: the four tentative probes'],
      ['dash', '#a0a0a0', 'dotted lines: probes 2, 3 and 4 each start again from (1, 0)'],
      ['arrow', odeFlowRoles.forward, 'gray arrows: the rate k measured at each probe, × 0.3'],
      ['dot', odeFlowRoles.computed, 'violet dot: accepted state after the weighted sum'],
      ['line', odeFlowRoles.input, 'cyan arc and ring: exact turn and exact endpoint'],
    ]} />
    <p>Drawn in the x–y plane at equal horizontal and vertical scale. Probe 2 moves half a step along k₁, probe 3 half a step along k₂,
      {' '}and probe 4 a full step along k₃, each from (1, 0).</p>
    <OdeTable caption="The same step as numbers (h = 1)" role="derivative"
      columns={['probe', 'clock', 'tentative state', 'rate k']}
      rows={[...result.stages.map((stage, index) => ({ head: String(index + 1), cells: [
        number(stage.time), format(stage.state), format(stage.derivative)] }))]} />
    <p>No probe is accepted. The accepted state at clock 1 is (1, 0) + h(k₁ + 2k₂ + 2k₃ + k₄)/6
      {' '}= {format(result.next)}; the exact endpoint is {format(exact)}.</p>
  </figure>;
}

export function OdeCoordinates({ series, xLabel = 'clock t', yLabel = 'state',
  xDomain, yDomain, marks = [], children }) {
  const points = series.flatMap(row => row.values);
  const xs = xDomain ?? [Math.min(...points.map(point => point[0])), Math.max(...points.map(point => point[0]))];
  const ys = yDomain ?? [Math.min(0, ...points.map(point => point[1])), Math.max(0, ...points.map(point => point[1]))];
  const xSpan = xs[1] - xs[0] || 1;
  const ySpan = ys[1] - ys[0] || 1;
  const x = value => 52 + 250 * (value - xs[0]) / xSpan;
  const y = value => 245 - 205 * (value - ys[0]) / ySpan;
  let nextLabelY = 320;
  const labels = series.map(row => {
    const lines = [''];
    row.label.split(' ').forEach(word => {
      const last = lines.length - 1;
      if ((lines[last] + ' ' + word).trim().length > 28 && lines[last]) lines.push(word);
      else lines[last] = (lines[last] + ' ' + word).trim();
    });
    const top = nextLabelY;
    nextLabelY += lines.length * 22 + 10;
    return { top, lines };
  });
  return <svg className="ode-flow-scene" viewBox={`0 0 360 ${nextLabelY + 10}`}
    role="img" aria-label={`${xLabel} against ${yLabel}; numerical domains and each drawn series are labelled.`}>
    <path d="M52 30 V245 H309" />
    <text x="8" y="20">{yLabel}</text>
    <text x="52" y="270">{number(xs[0], 3)}</text>
    <text x="309" y="270" textAnchor="end">{number(xs[1], 3)}</text>
    <text x="180" y="296" textAnchor="middle">{xLabel}</text>
    <text x="46" y="249" textAnchor="end">{number(ys[0], 2)}</text>
    <text x="46" y="45" textAnchor="end">{number(ys[1], 2)}</text>
    {series.map((row, index) => <g key={row.label}>
      <polyline points={row.values.map(point => `${x(point[0])},${y(point[1])}`).join(' ')}
        stroke={row.color ?? odeFlowRoles.computed} strokeDasharray={row.dashed ? '7 4' : undefined} />
      {row.dots && row.values.map((point, pointIndex) => <circle key={pointIndex}
        cx={x(point[0])} cy={y(point[1])} r="3" fill={row.color ?? odeFlowRoles.computed} />)}
      {/* Key below the axis: a short sample of the series' stroke, then its name. */}
      <path d={`M14 ${labels[index].top + 11} H46`}
        stroke={row.color ?? odeFlowRoles.computed} strokeDasharray={row.dashed ? '7 4' : undefined} strokeWidth="2.5" />
      <text x="56" y={labels[index].top + 17} fill={row.color ?? odeFlowRoles.computed}>
        {labels[index].lines.map((line, lineIndex) => <tspan key={lineIndex} x="56" dy={lineIndex ? 22 : 0}>{lineIndex < labels[index].lines.length - 1 ? `${line} ` : line}</tspan>)}
      </text>
    </g>)}
    {marks.map((mark, index) => <g key={index}>
      <circle cx={x(mark.x)} cy={y(mark.y)} r="5" fill="none" stroke={odeFlowRoles.parameter} />
      <text x={x(mark.x) + (mark.dx ?? 5)} y={y(mark.y) + (mark.dy ?? -8)}
        textAnchor={mark.anchor ?? 'start'}>{mark.label}</text>
    </g>)}
    {children?.({ x, y })}
  </svg>;
}

export function OdeAdaptiveEstimateDrawing() {
  const start = 1;
  const h = .1;
  const first = -start;
  const euler = start + h * first;
  const second = -euler;
  const heun = start + h * (first + second) / 2;
  return <figure aria-label="Euler and Heun share the first rate and produce two endpoint estimates; their difference enters the controller.">
    <OdeArray values={[start, h]} names={['old state', 'proposed interval']} role="input" />
    <OdeWire /><OdeOperation name="rate −z">first rate −1</OdeOperation>
    <OdeWire /><OdeOperation name="Euler">1 + 0.1 × (−1)</OdeOperation>
    <OdeArray values={[euler]} names={['tentative Euler endpoint']} />
    <OdeWire /><OdeOperation name="rate −z">second rate −0.9 at that tentative endpoint</OdeOperation>
    <OdeWire /><OdeOperation name="Heun">1 + 0.1 × (−1 − 0.9) / 2</OdeOperation>
    <OdeArray values={[heun, heun - euler]} names={['tentative Heun endpoint', 'difference Heun − Euler']} />
    <p>Neither endpoint has been accepted yet. The controller reads the difference 0.005.</p>
  </figure>;
}

export function OdeAdaptiveScaleDrawing() {
  return <figure aria-label="A difference is divided by an absolute-plus-relative coordinate scale before squaring, averaging and taking a square root.">
    <OdeArray values={[.005]} names={['Heun − Euler']} />
    <OdeWire /><OdeOperation name="÷ scale">0.001 + 0.02 × max(1, 0.905) = 0.021</OdeOperation>
    <OdeArray values={[.005 / .021]} names={['standardized difference']} />
    <OdeWire /><OdeOperation name="square → mean → √">one coordinate: √(0.238095²)</OdeOperation>
    <OdeArray values={[.005 / .021]} names={['ratio r; accept if r ≤ 1']} />
  </figure>;
}

export function OdeAdaptiveAttemptsDrawing() {
  return <figure aria-label="An accepted attempt advances state and time; a rejected attempt returns to the same old state with a smaller interval.">
    <OdeArray values={[1, .1]} names={['old state', 'proposed h']} role="input" />
    <OdeWire /><OdeOperation name="two rate evaluations">Euler 0.9; Heun 0.905; compare difference with scale</OdeOperation>
    <div className="ode-flow-split-route">
      <div><OdeWire>r ≤ 1</OdeWire><OdeArray values={[.905, .1]} names={['accepted state', 'advanced clock']} />
        <OdeWire>choose next interval from this state</OdeWire></div>
      <div><OdeWire>r &gt; 1</OdeWire><OdeArray values={[1, 0]} names={['same old state', 'same clock']} role="input" />
        <OdeWire>reduce h and retry; discard the failed endpoint</OdeWire></div>
    </div>
  </figure>;
}

export function OdeStiffnessDrawing() {
  const times = Array.from({ length: 65 }, (_, index) => index * .4 / 64);
  return <figure aria-label="Slow and fast decaying perturbations share the same clock; explicit and implicit formulas have different amplification.">
    <OdeCoordinates series={[
      { label: 'slow: exp(−t)', color: odeFlowRoles.input, values: times.map(time => [time, Math.exp(-time)]) },
      { label: 'fast: exp(−100t)', color: odeFlowRoles.computed, dashed: true, values: times.map(time => [time, Math.exp(-100 * time)]) },
    ]} yDomain={[0, 1]} />
    <OdeOperation name="Euler">κ = 100, h = 0.1: multiply by 1 − κh = −9</OdeOperation>
    <OdeOperation name="backward Euler">solve (1 + κh) × next z = old z; multiply by 1 / 11</OdeOperation>
  </figure>;
}

export function OdeDiscreteReverseDrawing() {
  const rate = -.7;
  const initial = 1.2;
  const h = .325;
  const final = initial * (1 + h * rate);
  const adjoint = final - .4;
  return <figure aria-label="The one-step loss credit splits into identity, state-rate and shared-parameter routes with each derivative product labelled.">
    <OdeArray values={[initial, rate, h]} names={['starting state', 'field weight θ', 'interval h']} roles={['input', 'parameter', 'input']} />
    <OdeWire /><OdeOperation name="z + hθz">accepted state 0.927</OdeOperation>
    <OdeWire /><OdeOperation name="½(z − target)²">target 0.4; terminal state credit 0.527</OdeOperation>
    <OdeWire backward>reverse credit splits at the state add</OdeWire>
    <div className="ode-flow-split-route">
      <div><OdeArray values={[adjoint]} names={['identity-route credit']} role="derivative" />
        <OdeWire backward /><OdeArray values={[adjoint * h * rate]} names={['rate-route state credit']} role="derivative" />
        <OdeOperation name="+">0.527 − 0.1198925 = 0.4071075</OdeOperation></div>
      <div><OdeArray values={[adjoint * h]} names={['credit arriving at θz']} role="derivative" />
        <OdeWire backward>multiply by the rate's θ derivative, z = 1.2</OdeWire>
        <OdeArray values={[adjoint * h * initial]} names={['weight credit dL/dθ']} role="derivative" /></div>
    </div>
  </figure>;
}

// The continuous adjoint drawn on its actual backward clock: z(t), a(t) and g(t) from T down to 0.
export const adjointExample = (() => {
  const theta = -.7, start = 1.2, stop = 1.3, target = .4;
  const zT = start * Math.exp(theta * stop);
  const aT = zT - target;
  const z = t => zT * Math.exp(theta * (t - stop));
  const a = t => aT * Math.exp(theta * (stop - t));
  const g = t => (stop - t) * zT * aT;
  return { theta, start, stop, target, zT, aT, z, a, g };
})();

export function OdeContinuousReverseDrawing() {
  const id = useId().replaceAll(':', '');
  const { stop, z, a, g, zT, aT } = adjointExample;
  const px = t => 40 + 230 * t / stop;
  const top = value => 150 - 90 * value / 1.2;
  const low = value => 330 - 110 * value / .09;
  const clocks = Array.from({ length: 53 }, (_, index) => stop * index / 52);
  const line = (fn, map) => clocks.map(t => `${px(t)},${map(fn(t))}`).join(' ');
  return <figure aria-label="Backward solve over clock from T = 1.3 down to 0: the reconstructed state z, the adjoint a and the parameter accumulator g, each starting from its terminal value at T.">
    <svg className="ode-flow-scene" viewBox="0 0 370 384" role="img"
      aria-label={`Terminal values at T: z ${number(zT, 3)}, a ${number(aT, 4)}, g 0. At clock 0: a ${number(a(0), 4)}, g ${number(g(0), 4)}.`}>
      <defs><ArrowMarker id={`${id}-back`} color={odeFlowRoles.derivative} /></defs>
      <path d="M262 26 H52" stroke={odeFlowRoles.derivative} strokeWidth="2" markerEnd={`url(#${id}-back)`} />
      <text x="60" y="16" fill={odeFlowRoles.derivative}>backward solve: T = 1.3 → 0</text>
      <path d="M40 46 V150 H270" />
      <text x="34" y="64" textAnchor="end">1.2</text>
      <text x="34" y="154" textAnchor="end">0</text>
      <polyline points={line(z, top)} stroke={odeFlowRoles.computed} />
      <circle cx={px(stop)} cy={top(zT)} r="4.5" fill={odeFlowRoles.computed} />
      <text x="278" y={top(zT) + 5} fill={odeFlowRoles.computed}>z {number(zT, 3)}</text>
      <path d="M40 210 V330 H270" />
      <text x="34" y={low(.08) + 4} textAnchor="end">0.08</text>
      <text x="34" y="334" textAnchor="end">0</text>
      <polyline points={line(a, low)} stroke={odeFlowRoles.derivative} />
      <polyline points={line(g, low)} stroke={odeFlowRoles.derivative} strokeDasharray="7 4" />
      <circle cx={px(stop)} cy={low(aT)} r="4.5" fill={odeFlowRoles.derivative} />
      <circle cx={px(stop)} cy={low(0)} r="5" fill="#0a0a0a" stroke={odeFlowRoles.derivative} strokeWidth="2" />
      <text x="278" y={low(aT) + 5} fill={odeFlowRoles.derivative}>a {number(aT, 4)}</text>
      <text x="278" y="335" fill={odeFlowRoles.derivative}>g 0</text>
      <circle cx={px(0)} cy={low(a(0))} r="4.5" fill={odeFlowRoles.derivative} />
      <circle cx={px(0)} cy={low(g(0))} r="4.5" fill={odeFlowRoles.derivative} />
      <text x="48" y="198" fill={odeFlowRoles.derivative}>at clock 0: a {number(a(0), 4)}, g {number(g(0), 4)}</text>
      <text x="40" y="360" textAnchor="middle">0</text>
      <text x="262" y="360" textAnchor="middle">1.3</text>
      <text x="155" y="376" textAnchor="middle">clock t</text>
    </svg>
    <Legend items={[
      ['line', odeFlowRoles.computed, 'violet: state z(t), rebuilt backward from z(T)'],
      ['line', odeFlowRoles.derivative, 'orange: adjoint a(t), starting at a(T) = z(T) − 0.4'],
      ['dash', odeFlowRoles.derivative, 'orange dashes: parameter accumulator g(t), starting at g(T) = 0'],
    ]} />
    <p>Rates on the way back: z′ = θz, a′ = −θa and g′ = −a z, with θ = −0.7. The accumulator g never feeds
      {' '}back into z or a. Read at clock 0: a(0) = {number(a(0), 6)} and g(0) = {number(g(0), 6)}, the exact dL/dθ.</p>
  </figure>;
}

export function OdeObservationAdjointDrawing() {
  return <figure aria-label="State observation losses insert additional adjoint credit at their own times; a running cost adds another derivative source.">
    <OdeArray values={[.5, .8]} names={['reconstructed state at observation', 'observed target']} role="input" />
    <OdeWire backward /><OdeOperation name="add observation credit">a(t⁻) = a(t⁺) + (0.5 − 0.8)</OdeOperation>
    <OdeArray values={[-.3]} names={['observation contribution']} role="derivative" />
    <OdeWire backward>continue toward the previous observation</OdeWire>
    <p>A running half-square cost r(z) = z²/2 contributes −z continuously to a′, rather than a jump only at a requested output time.</p>
  </figure>;
}

export function OdeReverseConditioningDrawing() {
  const exactEndpoint = Math.exp(-20);
  const shifted = exactEndpoint + 1e-8;
  return <figure aria-label="Forward decay multiplies by exp(−20), while backward reconstruction magnifies a small endpoint perturbation by exp(20).">
    <OdeArray values={[1]} names={['initial state']} role="input" />
    <OdeWire>forward: multiply by exp(−20)</OdeWire>
    <OdeArray values={[exactEndpoint, shifted]} digits={12} names={['exact endpoint', 'endpoint plus 10⁻⁸']} />
    <OdeWire backward>backward: multiply by exp(20)</OdeWire>
    <OdeArray values={[1, shifted * Math.exp(20)]} names={['exact reconstruction', 'perturbed reconstruction']} role="derivative" />
    <p>Checkpoint anchors keep selected forward states. Replay reconstructs a shorter interval from each anchor instead of relying only on the rounded final state.</p>
  </figure>;
}

// Three exact decay tracks z(t) = z₀ e^(−t) and a separate amber readout threshold.
export function OdeOrderingDrawing() {
  const clocks = Array.from({ length: 33 }, (_, index) => index / 32);
  const px = t => 44 + 256 * t;
  const py = z => 150 - 100 * z;
  const threshold = .2;
  return <figure aria-label="Three exact one-dimensional decay tracks keep their order at every shared clock; one amber threshold cannot put both outer points on the same side as each other and the middle point on the other.">
    <svg className="ode-flow-scene" viewBox="0 0 370 300" role="img"
      aria-label="Tracks starting at 1, 0 and −1 end at 0.368, 0 and −0.368; the readout threshold is 0.2.">
      <path d="M44 30 V270 H300" />
      <text x="44" y="18">1D position z</text>
      <text x="38" y="55" textAnchor="end">1</text>
      <text x="38" y="155" textAnchor="end">0</text>
      <text x="38" y="255" textAnchor="end">−1</text>
      <text x="44" y="290" textAnchor="middle">0</text>
      <text x="300" y="290" textAnchor="middle">1</text>
      <text x="172" y="290" textAnchor="middle">clock t</text>
      <path d={`M44 ${py(threshold)} H300`} stroke={odeFlowRoles.parameter} strokeDasharray="7 4" strokeWidth="2" />
      <text x="50" y={py(threshold) - 7} fill={odeFlowRoles.parameter}>readout threshold 0.2</text>
      {[1, 0, -1].map(start => <g key={start}>
        <polyline points={clocks.map(t => `${px(t)},${py(start * Math.exp(-t))}`).join(' ')} stroke={odeFlowRoles.input} strokeWidth="2" />
        <circle cx={px(0)} cy={py(start)} r="4.5" fill={odeFlowRoles.input} />
        <circle cx={px(1)} cy={py(start * Math.exp(-1))} r="4.5" fill={odeFlowRoles.input} />
        <text x="308" y={py(start * Math.exp(-1)) + 5} fill={odeFlowRoles.input}>start {number(start)}</text>
      </g>)}
    </svg>
    <p>At the readout clock only the track that started at 1 lies above the threshold. Any single threshold
      {' '}splits the three ordered endpoints into a lower group and an upper group, so it cannot give the two outer points one class and the middle point another.</p>
  </figure>;
}

export function OdeLiftDrawing({ points = [-1, 0, 1], endpoint = 1, threshold = .5 }) {
  const xMin = Math.min(-1.5, ...points) - .2;
  const xMax = Math.max(1.5, ...points) + .2;
  const yMax = Math.max(1.3, threshold + .2, ...points.map(value => endpoint * value * value));
  const x = value => 52 + 252 * (value - xMin) / (xMax - xMin);
  const y = value => 265 - 205 * value / yMax;
  return <figure aria-label="Each input keeps its horizontal coordinate and gains height T times x squared. A horizontal readout threshold changes its class.">
    <svg className="ode-flow-scene" viewBox="0 0 360 410" role="img" aria-label="The augmented (x, a) plane, with final coordinates and readout threshold.">
      <path d="M52 32 V265 H310" />
      <text x="8" y="20">added height a</text><text x="180" y="306" textAnchor="middle">input x (does not move)</text>
      <text x="52" y="284">{number(xMin, 2)}</text><text x="310" y="284" textAnchor="end">{number(xMax, 2)}</text>
      <text x="46" y="269" textAnchor="end">0</text><text x="46" y="65" textAnchor="end">{number(yMax, 2)}</text>
      <path d={`M52 ${y(threshold)} H310`} stroke={odeFlowRoles.parameter} strokeDasharray="7 4" />
      <text x="52" y="334" fill={odeFlowRoles.parameter}>class 1 when height &gt; {number(threshold)}</text>
      {points.map((value, index) => <g key={index}>
        <line x1={x(value)} y1={y(0)} x2={x(value)} y2={y(endpoint * value * value)} stroke={odeFlowRoles.computed} />
        <circle cx={x(value)} cy={y(0)} r="5" fill={odeFlowRoles.input} />
        <circle cx={x(value)} cy={y(endpoint * value * value)} r="5" fill={odeFlowRoles.computed} />
        <text x="52" y={360 + index * 21}>point {index + 1}: ({number(value)}, {number(endpoint * value * value)}) → class {Number(endpoint * value * value > threshold)}</text>
      </g>)}
    </svg>
  </figure>;
}

export function OdeOrderNumericalDrawing() {
  return <figure aria-label="At one coarse step, Euler reverses three positions while exact positive decay preserves their order.">
    <OdeArray values={[-1, 0, 1]} names={['left starting point', 'middle', 'right starting point']} role="input" />
    <div className="ode-flow-split-route">
      <div><OdeWire>Euler h = 1, θ = −2: factor −1</OdeWire>
        <OdeArray values={[1, 0, -1]} names={['started left', 'middle', 'started right']} /></div>
      <div><OdeWire>exact: factor exp(−2) &gt; 0</OdeWire>
        <OdeArray values={[-Math.exp(-2), 0, Math.exp(-2)]} names={['left stays left', 'middle', 'right stays right']} /></div>
    </div>
  </figure>;
}

export function OdeParameterizationsDrawing() {
  return <figure aria-label="Clock input, piecewise field selection, weighted field basis and generated weights are four different parameter routes.">
    <div className="ode-flow-split-route">
      <div><OdeArray values={[1, .25]} names={['state z', 'clock t']} role="input" />
        <OdeWire /><OdeMatrix matrix={[[.5, .2]]} rowNames={['rate']}
          columnNames={['z', 't']} label="Concatenated clock input" />
        <OdeArray values={[.55]} names={['rate 0.5×1 + 0.2×0.25']} /></div>
      <div><OdeArray values={[.25]} names={['clock t']} role="input" />
        <OdeWire /><OdeOperation name="t &lt; 0.5 ?">select f₀(z) = −z; later select f₁(z) = z</OdeOperation>
        <OdeArray values={[-1]} names={['selected rate at z = 1']} /></div>
      <div><OdeArray values={[-1, 1]} names={['rate from f₀', 'rate from f₁']} />
        <OdeWire /><OdeOperation name="weighted add">(1−0.25)×(−1) + 0.25×1</OdeOperation>
        <OdeArray values={[-.5]} names={['basis-blended rate']} /></div>
      <div><OdeArray values={[.25]} names={['clock given to the weight generator']} role="input" />
        <OdeWire /><OdeOperation name="w(t) = 2t">generated weight 0.5</OdeOperation>
        <OdeWire /><OdeOperation name="w(t) × z">0.5 × the state 1</OdeOperation>
        <OdeArray values={[.5]} names={['generated-weight rate']} /></div>
    </div>
  </figure>;
}

// The hidden-state path drawn as one line that includes each measurement jump.
export function OdeObservationPlot({ events, query, decay, mixing, omit }) {
  const result = observedFlow({ events, query, decay, mixing, omit });
  const domain = [0, Math.max(.1, query, ...events.map(event => event.time)) + .15];
  const path = result.segments.flatMap((segment, index) => {
    const update = result.updates[index];
    return update ? [...segment, [update.time, update.after]] : segment;
  });
  const states = path.map(point => point[1]);
  return <OdeCoordinates series={[{ label: 'hidden state h; cyan jumps are updates', values: path, color: odeFlowRoles.computed }]}
    xDomain={domain} yDomain={[Math.min(-.05, ...states) - .05, Math.max(.1, ...states) + .05]} yLabel="hidden h">
    {({ x, y }) => <>
      <path d={`M${x(query)} 32 V245`} stroke={odeFlowRoles.parameter} strokeDasharray="7 4" />
      <text x={Math.min(300, Math.max(120, x(query)))} y="22" textAnchor="middle" fill={odeFlowRoles.parameter}>query t = {number(query)}</text>
      {result.updates.map(update => <g key={update.index}>
        <line x1={x(update.time)} y1={y(update.before)} x2={x(update.time)} y2={y(update.after)}
          stroke={odeFlowRoles.input} strokeWidth="3" />
        <circle cx={x(update.time)} cy={y(update.after)} r="4" fill={odeFlowRoles.input} />
      </g>)}
    </>}
  </OdeCoordinates>;
}

export function OdeObservationEvents({ events, query, decay, mixing, omit }) {
  const result = observedFlow({ events, query, decay, mixing, omit });
  return <ol className="ode-flow-event-list">{events.map((event, index) => <li key={index}>
    Measurement {index + 1}: time {number(event.time)}, value {number(event.value)};
    {' '}{index === omit ? 'omitted' : result.available[index] ? 'available and assimilated' : 'future: excluded from the query'}.
  </li>)}</ol>;
}

export function OdeObservationDrawing({ events = [{ time: .2, value: 1 },
  { time: .9, value: -.5 }, { time: 1.3, value: .8 }], query = 1.6, decay = .5,
  mixing = .3, omit = -1 }) {
  const props = { events, query, decay, mixing, omit };
  const result = observedFlow(props);
  return <figure aria-label="Hidden-state decay between measurements and jumps at each measurement, with a query boundary that excludes future measurements.">
    <OdeObservationPlot {...props} />
    <OdeObservationEvents {...props} />
    <p>Cyan vertical jumps are the measurement updates. The final query state is {number(result.state, 9)}.</p>
  </figure>;
}

export function OdeLatentDrawing() {
  const mean = .4;
  const scale = .6;
  const noise = -.5;
  const kl = .5 * (mean * mean + scale * scale - 1 - Math.log(scale * scale));
  return <figure aria-label="Observed times, values and masks feed posterior inference; a Gaussian sample enters the ODE and decoder, with likelihood and KL as separate loss routes.">
    <OdeMatrix matrix={[[.2, 1, 1], [.9, -.5, 1], [1.3, .8, 1]]}
      rowNames={['measurement 1', 'measurement 2', 'measurement 3']}
      columnNames={['time', 'value', 'mask']} label="Encoder information; a missing entry has mask 0" role="input" />
    <OdeWire /><OdeOperation name="encoder">infer posterior parameters; constructed μ = 0.4, σ = 0.6</OdeOperation>
    <OdeArray values={[mean, scale, noise]} names={['posterior mean μ', 'posterior scale σ', 'noise sample ε']} role="input" />
    <OdeWire /><OdeOperation name="μ + σε">0.4 + 0.6 × (−0.5)</OdeOperation>
    <OdeArray values={[mean + scale * noise]} names={['sampled latent initial state']} />
    <OdeWire /><OdeOperation name="solve → decoder">state at each measured time → observation distribution</OdeOperation>
    <div className="ode-flow-split-route">
      <div><OdeWire>available measured values enter here</OdeWire>
        <OdeOperation name="log-likelihood">decoder mean 0.7, scale 0.2; observed value 0.8</OdeOperation>
        <OdeArray values={[-.5 * Math.log(2 * Math.PI * .04) - .1 ** 2 / .08]}
          names={['constructed observation log-density']} /></div>
      <div><OdeWire>posterior μ, σ versus prior N(0, 1)</OdeWire>
        <OdeOperation name="KL">(0.4² + 0.6² − 1 − log 0.6²) / 2</OdeOperation>
        <OdeArray values={[kl]} names={['prior-divergence penalty']} /></div>
    </div>
    <p>The decoder numbers are a separate constructed likelihood example, not fitted outputs from this sample.</p>
  </figure>;
}

export function OdeEventRateDrawing() {
  return <figure aria-label="Two measured event times contribute log rates, while the full observed window contributes the integrated rate.">
    <svg className="ode-flow-scene" viewBox="0 0 360 270" role="img" aria-label="Piecewise rate 2 then 1 over clock 0 to 1, events at 0.2 and 0.8, integrated area 1.5.">
      <path d="M40 200 H315 M40 200 V36" />
      <path d="M40 200 V60 H170 V200 Z" fill={odeFlowRoles.computed} fillOpacity=".12" />
      <path d="M170 200 V130 H300 V200 Z" fill={odeFlowRoles.computed} fillOpacity=".12" />
      <path d="M40 60 H170 V130 H300" stroke={odeFlowRoles.computed} />
      <text x="65" y="49">rate 2</text><text x="205" y="118">rate 1</text>
      <path d="M92 180 V216 M248 180 V216" stroke={odeFlowRoles.input} strokeWidth="3" />
      <text x="84" y="240" textAnchor="middle" fill={odeFlowRoles.input}>0.2</text><text x="248" y="240" textAnchor="middle" fill={odeFlowRoles.input}>0.8</text>
      <text x="40" y="240" textAnchor="middle">0</text><text x="170" y="240" textAnchor="middle">0.5</text><text x="300" y="240" textAnchor="middle">1</text>
      <text x="170" y="265" textAnchor="middle">observed clock window</text>
    </svg>
    <OdeOperation name="sum log rates − integral">log 2 + log 1 − (2×0.5 + 1×0.5) = −0.806853</OdeOperation>
  </figure>;
}

// Equal-scale patches: the cyan unit square, its image after depth 1 under A, and a rotation of the same square.
export const densityMatrix = [[.2, 2], [.4, -.1]];
export const densityDepth = 1;

export function OdeDensityPatchDrawing() {
  const result = linearPatch(densityMatrix, densityDepth);
  const scale = 66;
  const px = value => 30 + scale * (value + .2);
  const py = value => 172 - scale * (value + .2);
  const polygon = rows => rows.map(point => `${px(point[0])},${py(point[1])}`).join(' ');
  const angle = .8;
  const rotated = result.original.map(([x, y]) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)]);
  const rotationArea = Math.abs(rotated.reduce((sum, point, index) => {
    const next = rotated[(index + 1) % 4];
    return sum + point[0] * next[1] - point[1] * next[0];
  }, 0) / 2);
  const rs = 100;
  const rx = value => 130 + rs * value;
  const ry = value => 200 - rs * value;
  const rpoly = rows => rows.map(point => `${rx(point[0])},${ry(point[1])}`).join(' ');
  return <figure aria-label="A unit square's transported corners form a parallelogram of larger area with the same probability mass; a rotation moves the square without changing its area.">
    <div className="ode-flow-panels">
      <svg className="ode-flow-scene" viewBox="0 0 360 214" role="img"
        aria-label={`Unit square and its image under exp(A) at depth 1; equal axes; area ratio ${number(result.area)}.`}>
        <path d={`M${px(-.2)} ${py(0)} H${px(4.45)} M${px(0)} ${py(-.2)} V${py(2.1)}`} />
        {[1, 2, 3, 4].map(tick => <g key={tick}>
          <path d={`M${px(tick)} ${py(0) - 3} V${py(0) + 3}`} />
          <text x={px(tick)} y={py(0) + 20} textAnchor="middle">{tick}</text>
        </g>)}
        <text x={px(0) - 6} y={py(1) + 5} textAnchor="end">1</text>
        <path d={`M${px(0) - 3} ${py(1)} H${px(0) + 3}`} />
        <text x={px(4.45)} y={py(0) - 8} textAnchor="end">z₁</text>
        <text x={px(0) + 8} y={py(2.1) + 4}>z₂</text>
        <polygon points={polygon(result.original)} fill={odeFlowRoles.input} fillOpacity=".18" stroke={odeFlowRoles.input} strokeWidth="2" />
        <polygon points={polygon(result.moved)} fill={odeFlowRoles.computed} fillOpacity=".2" stroke={odeFlowRoles.computed} strokeWidth="2" />
        {result.moved.map((point, index) => <circle key={index} cx={px(point[0])} cy={py(point[1])} r="4" fill={odeFlowRoles.computed} />)}
        <text x={px(.5)} y={py(1.12)} textAnchor="middle" fill={odeFlowRoles.input}>area 1</text>
        <text x={px(3.3)} y={py(.45)} textAnchor="middle" fill={odeFlowRoles.computed}>area {number(result.area, 3)}</text>
      </svg>
      <svg className="ode-flow-scene" viewBox="0 0 300 236" role="img"
        aria-label={`The same unit square rotated by ${angle} radians; area ${number(rotationArea, 3)}.`}>
        <path d={`M${rx(-1)} ${ry(0)} H${rx(1.45)} M${rx(0)} ${ry(-.2)} V${ry(1.95)}`} />
        <polygon points={rpoly(result.original)} fill="none" stroke={odeFlowRoles.input} strokeDasharray="5 4" strokeWidth="1.5" />
        <polygon points={rpoly(rotated)} fill={odeFlowRoles.computed} fillOpacity=".2" stroke={odeFlowRoles.computed} strokeWidth="2" />
        <text x="28" y="40" fill={odeFlowRoles.computed}>area {number(rotationArea, 3)}</text>
        <text x={rx(1.1)} y={ry(.5)} fill={odeFlowRoles.input}>start</text>
        <text x={rx(1.45)} y={ry(0) + 20} textAnchor="end">z₁</text>
        <text x={rx(0) + 8} y={ry(1.95) + 12}>z₂</text>
      </svg>
    </div>
    <Legend items={[
      ['fill', odeFlowRoles.input, 'cyan square: starting patch, area 1, probability mass m'],
      ['fill', odeFlowRoles.computed, `violet: the same corners after depth 1, area ${number(result.area)}, still mass m`],
    ]} />
    <p>Both panels use equal scales on their two axes. Density ratio is 1 / {number(result.area)} = {number(1 / result.area)}.
      {' '}The second panel rotates the square by {angle} radians: its points move, but its area stays 1.</p>
    <OdeMatrix matrix={result.moved} rowNames={['corner (0, 0)', 'corner (1, 0)', 'corner (1, 1)', 'corner (0, 1)']}
      columnNames={['final z₁', 'final z₂']} label="Exact transported corners at depth 1" role="computed" />
  </figure>;
}

export function OdeDensityAccumulatorDrawing() {
  const finalState = linearPatch(densityMatrix, densityDepth).moved[1];
  return <figure aria-label="State rates and a log-density rate are integrated together, while log-density does not feed back into the field.">
    <div className="ode-flow-split-route"><div>
      <OdeArray values={[1, 0]} names={['initial state z₁', 'initial state z₂']} role="input" />
      <OdeWire /><OdeMatrix matrix={densityMatrix} rowNames={['rate z₁′', 'rate z₂′']}
        columnNames={['z₁', 'z₂']} label="A multiplies only the state coordinates" />
      <OdeArray values={[.2, .4]} names={['initial state rate 1', 'initial state rate 2']} />
    </div><div>
      <OdeArray values={[0]} names={['initial log-density change ℓ']} role="input" />
      <OdeWire /><OdeOperation name="−trace A">−(0.2 − 0.1)</OdeOperation>
      <OdeArray values={[-.1]} names={['log-density rate ℓ′']} />
      <p>This rate uses the field’s state Jacobian; ℓ does not enter the state field.</p>
    </div></div>
    <OdeWire>solve all three channels at shared clocks</OdeWire>
    <OdeArray values={[...finalState, -.1]}
      names={['solved state z₁ at depth 1', 'solved state z₂ at depth 1', 'solved log-density change ℓ = −0.1']} />
    <OdeWire>read the solved ℓ; it never changed the state coordinates</OdeWire>
    <div className="ode-flow-split-route"><div><OdeOperation name="exp(ℓ)">exp(−0.1)</OdeOperation>
      <OdeArray values={[Math.exp(-.1)]} names={['density ratio']} /></div>
      <div><OdeOperation name="exp(−ℓ) = 1 / exp(ℓ)">exp(+0.1)</OdeOperation>
        <OdeArray values={[Math.exp(.1)]} names={['volume ratio']} /></div></div>
  </figure>;
}

export function OdeTraceProbeDrawing() {
  const matrix = densityMatrix;
  const probes = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  return <figure aria-label="Each sign vector is multiplied by A, then dotted with the same sign vector; the four results average to the trace 0.1.">
    {probes.map(probe => {
      const product = matrix.map(row => row.reduce((sum, value, index) => sum + value * probe[index], 0));
      const estimate = probe.reduce((sum, value, index) => sum + value * product[index], 0);
      return <div key={probe.join(',')} className="ode-flow-stage">
        <OdeArray values={probe} names={['probe ε₁', 'probe ε₂']} role="input" />
        <OdeWire /><OdeOperation name="Aε">0.2ε₁ + 2ε₂; 0.4ε₁ − 0.1ε₂</OdeOperation>
        <OdeArray values={product} names={['product coordinate 1', 'product coordinate 2']} />
        <OdeWire /><OdeOperation name="εᵀ(Aε)">{number(probe[0])} × {number(product[0])} + {number(probe[1])} × {number(product[1])}</OdeOperation>
        <OdeArray values={[estimate]} names={['one trace estimate']} />
      </div>;
    })}
    <p>The four equally likely estimates average to 0.1; one probe is not an exact trace.</p>
  </figure>;
}

export function OdeRegularizerDrawing() {
  return <figure aria-label="Squared velocity and all squared Jacobian entries enter one-way integral accumulators and then a weighted loss add.">
    <OdeMatrix matrix={densityMatrix} rowNames={['rate 1', 'rate 2']}
      columnNames={['state 1', 'state 2']} label="Jacobian of our linear field" />
    <OdeWire /><OdeOperation name="sum every squared entry">0.04 + 4 + 0.16 + 0.01 = 4.21</OdeOperation>
    <OdeArray values={[0, 4.21, 8.42]} names={['r_J starts at zero', 'r_J derivative', 'r_J at depth 2']} />
    <OdeWire /><OdeOperation name="task + λv rv + λJ rJ">state → rates → accumulators → loss; no accumulator → field wire</OdeOperation>
  </figure>;
}

export function OdeConditionalPathsDrawing({ mean = false }) {
  const times = Array.from({ length: 17 }, (_, index) => index / 16);
  return <figure aria-label="Two separate pair-conditioned straight paths present opposing velocities at the identical clock and location.">
    <OdeCoordinates series={[
      { label: 'conditional pair: 0 → 2, target +2', color: odeFlowRoles.input, values: times.map(time => [time, 2 * time]) },
      { label: 'conditional pair: 2 → 0, target −2', color: odeFlowRoles.computed, dashed: true, values: times.map(time => [time, 2 - 2 * time]) },
    ]} yLabel="position x" xDomain={[0, 1]} yDomain={[0, 2]}
      marks={[{ x: .5, y: 1, label: 'same (t, x)', dx: 0, dy: 52, anchor: 'middle' }]} />
    {mean && <><OdeArray values={[2, -2]} names={['first target velocity', 'second target velocity']} role="input" />
      <OdeWire /><OdeOperation name="conditional average">(+2 − 2) / 2</OdeOperation>
      <OdeArray values={[0, 4, 8]} names={['single regressor output', 'mean loss at output 0', 'mean loss at output +2']} />
      <p>The violet single output is a marginal-field value at this input. It is not a third claim that both paired segments follow that field.</p></>}
  </figure>;
}

export function OdeKnownCorrectionDrawing() {
  return <figure aria-label="Known and learned derivatives from the same state are added before the solver multiplies by h and adds the state.">
    <OdeArray values={[1]} names={['shared current state z']} role="input" />
    <div className="ode-flow-split-route">
      <div><OdeWire /><OdeOperation name="known −2z" /><OdeArray values={[-2]} names={['known rate']} /></div>
      <div><OdeWire /><OdeOperation name="learned forcing" /><OdeArray values={[.3]} names={['constructed correction rate']} /></div>
    </div>
    <OdeWire /><OdeOperation name="+ rates">−2 + 0.3 = −1.7</OdeOperation>
    <OdeWire /><OdeOperation name="h×rate + old z">0.1 × (−1.7) + 1</OdeOperation>
    <OdeArray values={[.83]} names={['Euler state after the combined rule']} />
  </figure>;
}

export function OdeHamiltonianDrawing() {
  const curve = Array.from({ length: 97 }, (_, index) => {
    const angle = 2 * Math.PI * index / 96;
    return `${180 + 100 * Math.cos(angle)},${160 - 100 * Math.sin(angle)}`;
  }).join(' ');
  return <figure aria-label="An energy contour, its outward gradient and tangent skew-gradient at position 1, momentum 0.">
    <svg className="ode-flow-scene" viewBox="0 0 360 348" role="img" aria-label="H = (q² + p²)/2 = 0.5 circle: gradient (1, 0) points right, velocity (0, −1) points down.">
      <path d="M32 160 H328 M180 20 V280" />
      <text x="11" y="16">momentum p</text><text x="235" y="313">position q</text>
      <polyline points={curve} stroke={odeFlowRoles.computed} />
      <circle cx="280" cy="160" r="5" fill={odeFlowRoles.input} />
      <path d="M280 160 H318 M311 153 L318 160 L311 167" stroke={odeFlowRoles.derivative} />
      <path d="M280 160 V205 M273 198 L280 205 L287 198" stroke={odeFlowRoles.forward} />
      <text x="266" y="146" textAnchor="end" fill={odeFlowRoles.input}>q=1, p=0</text>
      <text x="50" y="45" fill={odeFlowRoles.computed}>energy H = 0.5</text>
      <text x="36" y="335" fill={odeFlowRoles.derivative}>gradient → outward; velocity ↓ tangent</text>
    </svg>
    <OdeArray values={[1, 0]} names={['energy gradient in q', 'energy gradient in p']} role="derivative" />
    <OdeWire /><OdeMatrix matrix={[[0, 1], [-1, 0]]} rowNames={['q′', 'p′']}
      columnNames={['∂H/∂q', '∂H/∂p']} label="Fixed skew matrix converts the energy gradient to velocity" />
    <OdeArray values={[0, -1]} names={['position rate', 'momentum rate']} />
    <p>Energy change is gradient·velocity = 1×0 + 0×(−1) = 0.</p>
  </figure>;
}

export function OdeSolutionResidualDrawing() {
  return <figure aria-label="A learned solution differentiates its time output to form an equation residual; a learned field instead gives a solver its state rate.">
    <div className="ode-flow-split-route">
      <div><OdeArray values={[.5]} names={['input clock t']} role="input" />
        <OdeWire /><OdeOperation name="proposed u(t) = c exp(−t)">c is a solution parameter</OdeOperation>
        <OdeWire /><OdeOperation name="differentiate t">u′ = −c exp(−t)</OdeOperation>
        <OdeWire /><OdeOperation name="u′ + u">residual zero for every c</OdeOperation>
        <OdeWire /><OdeOperation name="initial-condition loss">u(0) = 1 selects c = 1</OdeOperation></div>
      <div><OdeArray values={[1, 0]} names={['input state', 'input clock']} role="input" />
        <OdeWire /><OdeOperation name="field f(t, z) = −z">return rate −1</OdeOperation>
        <OdeWire /><OdeOperation name="solve from initial state">initial value and numerical method determine later states</OdeOperation>
        <OdeArray values={[Math.exp(-.5)]} names={['exact state at clock 0.5']} /></div>
    </div>
  </figure>;
}

export function OdeEventResetDrawing() {
  return <figure aria-label="A falling state reaches zero at a detected root, is explicitly reset to 0.8, then follows a new continuous segment.">
    <OdeCoordinates series={[
      { label: 'before event: z = 1 − t', color: odeFlowRoles.input, values: [[0, 1], [1, 0]] },
      { label: 'after explicit reset: z = 0.8 − (t − 1)', color: odeFlowRoles.computed, dashed: true, values: [[1, .8], [1.5, .3]] },
    ]} yDomain={[0, 1]} xDomain={[0, 1.5]}>
      {({ x, y }) => <>
        <line x1={x(1)} y1={y(0)} x2={x(1)} y2={y(.8)} stroke={odeFlowRoles.parameter} strokeWidth="3" />
        <text x="110" y="22" fill={odeFlowRoles.parameter}>t = 1 reset: 0 → 0.8</text>
      </>}
    </OdeCoordinates>
  </figure>;
}

export function OdeControlledStochasticDrawing() {
  return <figure aria-label="A controlled-path increment and a Brownian increment are distinct operands with different step scaling.">
    <div className="ode-flow-split-route">
      <div><OdeArray values={[1, .2]} names={['current controlled state', 'input increment ΔX']} role="input" />
        <OdeWire /><OdeOperation name="z×ΔX + z">1×0.2 + 1</OdeOperation>
        <OdeArray values={[1.2, Math.exp(.2)]} names={['Euler controlled state', 'exact controlled state']} /></div>
      <div><OdeArray values={[.1, 1, .5]} names={['clock increment Δt', 'constructed noise ξ', 'noise coefficient b']} role="input" />
        <OdeWire /><OdeOperation name="b√Δt ξ">0.5 × √0.1 × 1</OdeOperation>
        <OdeArray values={[.5 * Math.sqrt(.1)]} names={['one random state increment']} /></div>
    </div>
  </figure>;
}

export function OdeReversibleStepDrawing() {
  const start = 1;
  const auxiliary = 1;
  const rate = -auxiliary;
  const step = .1;
  const nextAuxiliary = 2 * start - auxiliary + rate * step;
  const nextRate = -nextAuxiliary;
  const nextState = start + (rate + nextRate) * step / 2;
  const reconstructedAuxiliary = 2 * nextState - nextAuxiliary - nextRate * step;
  const reconstructedRate = -reconstructedAuxiliary;
  const reconstructedState = nextState - (reconstructedRate + nextRate) * step / 2;
  return <figure aria-label="One deterministic reversible Heun step keeps main state, auxiliary state and rate, then algebraically reconstructs all three old values.">
    <OdeArray values={[start, auxiliary, rate]} names={['main state z', 'auxiliary state ż', 'rate f(ż)']} role="input" />
    <OdeWire /><OdeOperation name="auxiliary update">2×1 − 1 + (−1)×0.1 = 0.9</OdeOperation>
    <OdeArray values={[nextAuxiliary, nextRate]} names={['next auxiliary', 'rate at next auxiliary']} />
    <OdeWire /><OdeOperation name="average rate, add">1 + 0.1×(−1−0.9)/2</OdeOperation>
    <OdeArray values={[nextState]} names={['next main state']} />
    <OdeWire backward /><OdeOperation name="reconstruct auxiliary">2×0.905 − 0.9 − (−0.9)×0.1 = 1</OdeOperation>
    <OdeWire backward /><OdeOperation name="reconstruct main state">0.905 − 0.1×(−1−0.9)/2 = 1</OdeOperation>
    <OdeArray values={[reconstructedState, reconstructedAuxiliary]} names={['recovered main state', 'recovered auxiliary']} role="derivative" />
    <p>This constructed deterministic step sets the diffusion term to zero. It reverses its numerical update; it does not claim that 0.905 is the exact exp(−0.1) solution.</p>
  </figure>;
}

export function OdeGradientComparisonDrawing() {
  return <figure aria-label="The same field parameter defines distinct finite Euler and continuous forward functions; each receives its own loss and derivative.">
    <OdeArray values={[-.7, 1.2, 1.3, .4]} names={['field weight θ', 'initial state', 'final clock T', 'loss target']}
      roles={['parameter', 'input', 'input', 'input']} />
    <div className="ode-flow-split-route">
      <div><OdeWire /><OdeOperation name="four Euler intervals">1.2 × (1 + 0.325θ)⁴</OdeOperation>
        <OdeArray values={[1.2 * (1 + .325 * -.7) ** 4]} names={['finite endpoint']} />
        <OdeWire backward /><OdeArray values={[(1.2 * (1 + .325 * -.7) ** 4 - .4) * 1.2 * 4 * .325 * (1 + .325 * -.7) ** 3]}
          names={['derivative of finite loss']} role="derivative" /></div>
      <div><OdeWire /><OdeOperation name="exact continuous solve">1.2 × exp(1.3θ)</OdeOperation>
        <OdeArray values={[1.2 * Math.exp(1.3 * -.7)]} names={['continuous endpoint']} />
        <OdeWire backward /><OdeArray values={[(1.2 * Math.exp(1.3 * -.7) - .4) * 1.3 * 1.2 * Math.exp(1.3 * -.7)]}
          names={['derivative of continuous loss']} role="derivative" /></div>
    </div>
  </figure>;
}

export function OdeClockSensitivityDrawing() {
  return <figure aria-label="A time-dependent rate receives the actual initial, internal and final clocks; backward clocks decrease from the actual endpoint.">
    <OdeArray values={[.2, 1.2, -.7]} names={['initial clock a', 'initial state z(a)', 'field weight θ']}
      roles={['input', 'input', 'parameter']} />
    <OdeWire /><OdeOperation name="rate θz + t">at clock 0.2: −0.7×1.2 + 0.2 = −0.64</OdeOperation>
    <OdeWire>every tentative RK probe carries its own actual clock</OdeWire>
    <OdeArray values={[1.3, 1.1845773937033843]} names={['final clock b', 'exact endpoint for this field']} />
    <OdeWire backward>reverse from 1.3 down to 0.2, not from zero down to −1.1</OdeWire>
    <OdeOperation name="at θ = 0">state change = (b² − a²) / 2</OdeOperation>
    <p>The start and stop clocks are fixed inputs. This program differentiates states and field parameters, not event times.</p>
  </figure>;
}

export function OdeSolverClocksDrawing() {
  return <figure aria-label="Requested output times, accepted solver states and intermediate rate evaluations occupy distinct roles on the same clock.">
    <svg className="ode-flow-scene" viewBox="0 0 360 264" role="img" aria-label="Requested outputs 0 and 1 are separate from eight Euler intervals and from an adaptive solver's internal clocks.">
      <text x="24" y="24" fill={odeFlowRoles.input}>requested outputs: 0 and 1</text>
      <path d="M40 54 H304" />
      {[0, 1].map(time => <g key={time}><circle cx={40 + 264 * time} cy="54" r="5" fill={odeFlowRoles.input} />
        <text x={40 + 264 * time} y="81" textAnchor="middle">{time}</text></g>)}
      <text x="24" y="121" fill={odeFlowRoles.computed}>eight Euler accepted intervals</text>
      <path d="M40 151 H304" />
      {Array.from({ length: 9 }, (_, index) => <circle key={index} cx={40 + 33 * index} cy="151" r="3" fill={odeFlowRoles.computed} />)}
      <text x="24" y="197">each Euler rate is at the interval start</text>
      <text x="24" y="224">adaptive internal clocks are solver-chosen;</text>
      <text x="24" y="250">no adaptive grid is drawn here</text>
    </svg>
  </figure>;
}

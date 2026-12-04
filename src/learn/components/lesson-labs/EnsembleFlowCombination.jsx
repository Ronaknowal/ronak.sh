import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';
import { combinedForecast, combinedClassVotes } from '../../data/ensemble-combination-flow-models.js';
import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { EnsembleQuantity, EnsembleVectorEntry, useEnsembleVotes } from './EnsembleFlowControls.jsx';
import './ensemble-flow-combination.css';

const colors = { A: '#7fc9ba', B: '#b2b7e1', C: '#db96af', mix: '#e8bb60' };
const number = value => ensembleNumber(value, 7);

// A figure is part of the reading flow: no border, banner or visible title.
// Its title stays available as the accessible name of the figure.
export function EnsembleFlowFigure({ title, job, children }) {
  return <figure className="ensemble-flow-figure" data-ensemble-job={job} aria-label={title}>
    {children}
  </figure>;
}

function useMeasuredWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => setWidth(previous => (Math.abs(previous - node.clientWidth) > .5 ? node.clientWidth : previous));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

const rootPixels = () => (typeof window === 'undefined' ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
// SVG labels are 16 user units. A drawing is shown at most at width/16 rem,
// so its labels never exceed the reader's root text size.
const LABEL_UNITS = 16;
const LABEL_FLOOR = 12.5;

function labelPixels(available, width) {
  const rendered = Math.min(available, width * rootPixels() / 16);
  return LABEL_UNITS * rendered / width;
}

// `stack` lists crop rectangles [x, y, width, height]. When the whole drawing
// would shrink its labels below the floor, the same drawing is recomposed as
// these stacked panels instead of scrolling or shrinking.
export function EnsembleFlowCanvas({ title, width = 420, height, children, stack }) {
  const id = useId();
  const [ref, available] = useMeasuredWidth();
  const stacked = Boolean(stack) && available > 0 && labelPixels(available, width) < LABEL_FLOOR;
  const panels = stacked ? stack : [[0, 0, width, height]];
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.querySelectorAll('svg').forEach(svg => {
      const [x, y, w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
      const cropped = svg.dataset.cropped === 'true';
      svg.querySelectorAll('text').forEach(text => {
        if (!cropped) { text.removeAttribute('visibility'); return; }
        const box = text.getBBox();
        const outside = box.x >= x + w || box.x + box.width <= x || box.y >= y + h || box.y + box.height <= y;
        if (outside) text.setAttribute('visibility', 'hidden');
        else text.removeAttribute('visibility');
      });
    });
  });
  return <div ref={ref} className="ensemble-flow-canvas" data-layout={stacked ? 'stacked' : 'whole'}>
    {panels.map(([x, y, w, h], index) => <Fragment key={index}>
      {index > 0 && <span className="ensemble-flow-continue" aria-hidden="true" />}
      <svg role={index ? undefined : 'img'} aria-hidden={index ? 'true' : undefined}
        aria-labelledby={index ? undefined : `${id}-title`} data-cropped={stacked ? 'true' : 'false'}
        fill="#ededf0" viewBox={`${x} ${y} ${w} ${h}`} style={{ maxWidth: `${w / 16}rem` }}>
        {index === 0 && <title id={`${id}-title`}>{title}</title>}
        {children}
      </svg>
    </Fragment>)}
  </div>;
}

// Tables fit the column. A table whose narrowest layout is still wider than
// the column is shown one record per block, each value with its column name.
export function EnsembleFitTable({ label, children }) {
  const ref = useRef(null);
  const lastWidth = useRef(-1);
  const arrange = () => {
    const node = ref.current;
    if (!node) return;
    const table = node.querySelector('table');
    if (!table) return;
    const headers = [...table.querySelectorAll('thead tr:last-child th')].map(cell => cell.textContent.trim());
    table.querySelectorAll('tbody tr, tfoot tr').forEach(row => {
      let column = 0;
      [...row.children].forEach(cell => {
        cell.setAttribute('data-label', headers[column] ?? '');
        column += cell.colSpan || 1;
      });
    });
    node.classList.remove('is-stacked');
    const needed = table.scrollWidth > node.clientWidth + 1;
    node.classList.toggle('is-stacked', needed);
  };
  useLayoutEffect(arrange);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(() => {
      if (Math.abs(node.clientWidth - lastWidth.current) < 1) return;
      lastWidth.current = node.clientWidth;
      arrange();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="ensemble-fit-table" role="region" aria-label={label}>{children}</div>;
}

// A short dataflow chain in HTML: each step names what it does and what it
// produces; the chain wraps to a vertical sequence in a narrow column.
export function EnsembleFlowSteps({ steps, label }) {
  return <ol className="ensemble-flow-steps" aria-label={label}>
    {steps.map((step, index) => <li key={index} style={{ '--step-hue': step.color ?? '#9a9aa4' }}>
      <strong>{step.title}</strong>
      {step.lines.map((line, position) => <span key={position}>{line}</span>)}
    </li>)}
  </ol>;
}

function Operand({ x, y, width = 112, label, value, color = '#dadade' }) {
  return <g>
    <rect x={x} y={y} width={width} height={64} rx={3} fill="#18191d" stroke={color} />
    <text x={x + 10} y={y + 23} fill={color}>{label}</text>
    <text x={x + 10} y={y + 48}>{value}</text>
  </g>;
}

function Wire({ x1, y1, x2, y2, color = '#dadade' }) {
  const direction = Math.sign(x2 - x1);
  return <g stroke={color} fill="none">
    <path d={`M${x1},${y1} H${(x1 + x2) / 2} V${y2} H${x2}`} />
    <path d={`M${x2 - direction * 7},${y2 - 4} L${x2},${y2} L${x2 - direction * 7},${y2 + 4}`} />
  </g>;
}

export function SavedPredictorFigure() {
  return <EnsembleFlowFigure job="D01" title="The same query reads two saved rules">
    <EnsembleFlowCanvas title="Saved line: query 2 times slope 2 plus intercept 3 gives 7 hours" width={620} height={150}
      stack={[[0, 0, 300, 150], [296, 0, 314, 150]]}>
      <text x={16} y={24} fill={colors.A}>Member A · saved line · hours</text>
      <Operand x={16} y={58} label="query x" value="2" />
      <Wire x1={128} y1={90} x2={162} y2={90} color={colors.A} />
      <Operand x={162} y={58} label="× slope" value="2 × 2 = 4" color={colors.A} />
      <Wire x1={274} y1={90} x2={310} y2={90} color={colors.A} />
      <Operand x={310} y={58} label="+ intercept" value="4 + 3 = 7" color={colors.A} width={138} />
      <Wire x1={448} y1={90} x2={488} y2={90} color={colors.A} />
      <Operand x={488} y={58} label="forecast A" value="7 hours" color={colors.A} />
    </EnsembleFlowCanvas>
    <EnsembleFlowCanvas title="Saved stump: 2 is not below 1.5, so the right leaf returns 9 hours" width={520} height={250}
      stack={[[0, 0, 312, 250], [308, 20, 210, 230]]}>
      <text x={16} y={24} fill={colors.B}>Member B · saved stump · hours</text>
      <Operand x={16} y={72} label="query x" value="2" />
      <Wire x1={128} y1={104} x2={164} y2={104} color={colors.B} />
      <Operand x={164} y={72} width={140} label="x < 1.5?" value="2 < 1.5: no" color={colors.B} />
      <Wire x1={304} y1={104} x2={390} y2={68} color="#909098" />
      <text x={326} y={49}>yes</text>
      <Operand x={390} y={36} label="left leaf" value="6 hours" color="#909098" />
      <Wire x1={304} y1={104} x2={390} y2={176} color={colors.B} />
      <text x={326} y={236} fill={colors.B}>no · taken</text>
      <Operand x={390} y={144} label="right leaf" value="9 hours" color={colors.B} />
    </EnsembleFlowCanvas>
    <EnsembleFlowCanvas title="Equal contributions 3.5 and 4.5 add to 8; the later target 8.5 stays outside prediction" width={600} height={196}
      stack={[[0, 0, 384, 196], [400, 0, 200, 196]]}>
      <Operand x={16} y={22} label="A × .5" value="7 × .5 = 3.5" color={colors.A} width={148} />
      <Operand x={16} y={108} label="B × .5" value="9 × .5 = 4.5" color={colors.B} width={148} />
      <Wire x1={164} y1={54} x2={238} y2={90} color={colors.A} />
      <Wire x1={164} y1={140} x2={238} y2={90} color={colors.B} />
      <Operand x={238} y={58} label="sum → mix" value="8 hours" color={colors.mix} width={132} />
      <path d="M416,12 V180" stroke="#909098" strokeDasharray="5 5" />
      <text x={432} y={63}>later outcome</text>
      <text x={432} y={94}>y = 8.5 hours</text>
      <text x={432} y={136}>not an input</text>
    </EnsembleFlowCanvas>
  </EnsembleFlowFigure>;
}

const roleHues = { fit: '#80b3e8', choice: '#c4a2e0', assess: '#db96af' };

export function ReservedRowsFigure() {
  const roles = [
    { id: 'fit', name: 'Fit', rows: [0, 1, 2], lines: ['labels set', 'parameters'] },
    { id: 'choice', name: 'Choice', rows: [3, 4], lines: ['labels', 'pick one'] },
    { id: 'assess', name: 'Assess', rows: [5], lines: ['label', 'scores it'] }
  ];
  const cellX = index => 20 + index * 66;
  return <EnsembleFlowFigure job="D02" title="Six schematic rows have distinct label permissions">
    <EnsembleFlowCanvas title="Rows A to C fit parameters, D and E choose a candidate, F assesses the chosen rule" width={420} height={206}>
      <text x={16} y={24}>Six rows · one label permission each</text>
      {roles.map(role => <g key={role.id}>
        {role.rows.map(row => <g key={row}>
          <rect x={cellX(row)} y={40} width={56} height={44} fill="#17171b" stroke={roleHues[role.id]} strokeWidth={2} />
          <text x={cellX(row) + 28} y={68} textAnchor="middle">{String.fromCharCode(65 + row)}</text>
        </g>)}
        <path d={`M${cellX(role.rows[0])},94 v8 H${cellX(role.rows.at(-1)) + 56} v-8`} stroke={roleHues[role.id]} fill="none" />
        {[role.name, ...role.lines].map((line, index) => {
          const centre = (cellX(role.rows[0]) + cellX(role.rows.at(-1)) + 56) / 2;
          return <text key={index} x={Math.min(centre, 372)} y={126 + index * 24} textAnchor="middle"
            fill={index ? '#ededf0' : roleHues[role.id]}>{line}</text>;
        })}
      </g>)}
    </EnsembleFlowCanvas>
  </EnsembleFlowFigure>;
}

export function WeightedForecastFigure() {
  const [forecasts, setForecasts] = useState([7, 9]);
  const [weight, setWeight] = useState(.25);
  const [revision, setRevision] = useState(0);
  const state = combinedForecast(forecasts, weight);
  return <EnsembleFlowFigure job="D03" title="Multiply comparable forecasts, then add their contributions">
    <EnsembleFlowCanvas title="Two weighted forecast products join the same sum" width={632} height={212}
      stack={[[0, 0, 384, 212], [440, 50, 192, 112]]}>
      {['A', 'B'].map((member, index) => <g key={member}>
        <Operand x={16} y={18 + index * 96} label={`forecast ${member}`} value={`${number(forecasts[index])} h`} color={colors[member]} width={150} />
        <Wire x1={166} y1={50 + index * 96} x2={204} y2={50 + index * 96} color={colors[member]} />
        <Operand x={204} y={18 + index * 96} label={`× ${number(state.weights[index])}`} value={`${number(state.contributions[index])} h`} color={colors[member]} width={170} />
        <Wire x1={374} y1={50 + index * 96} x2={458} y2={98} color={colors[member]} />
      </g>)}
      <Operand x={458} y={66} label="sum → mix" value={`${number(state.forecast)} h`} width={164} color={colors.mix} />
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleVectorEntry label="Forecasts A, B in hours" values={forecasts} onChange={setForecasts} revision={revision} />
      <EnsembleQuantity label="Weight on A" value={weight} onChange={setWeight} min={0} max={1} revision={revision} />
      <button type="button" onClick={() => {
        setForecasts([7, 9]);
        setWeight(.25);
        setRevision(previous => previous + 1);
      }}>Reset</button>
    </div>
    <p aria-live="polite">A contributes {number(state.contributions[0])} hours and B {number(state.contributions[1])} hours. Their sum is {number(state.forecast)} hours, between {number(Math.min(...forecasts))} and {number(Math.max(...forecasts))}.</p>
  </EnsembleFlowFigure>;
}

function ProbabilityBar({ label, probability, product, hue }) {
  return <div className="ensemble-flow-bar">
    <span>{label} <b>{product ?? number(probability)}</b></span>
    <span className="ensemble-flow-probability-track" aria-hidden="true"><i style={{ width: `${probability * 100}%`, background: hue }} /></span>
  </div>;
}

function ProbabilityRows({ state, weighted = false }) {
  return <div className="ensemble-flow-probabilities">
    {state.members.map(member => <div className="ensemble-flow-probability-row" key={member.id} style={{ '--member-hue': colors[member.id] }}>
      <p className="ensemble-flow-probability-name"><strong>Member {member.id}</strong>
        {weighted && <> · quantity {number(member.quantity)} · weight {member.weight === null ? 'unavailable' : number(member.weight)}</>}
        {' '}· ballot class {member.ballot}</p>
      {[1, 0].map(classId => <ProbabilityBar key={classId} hue={colors[member.id]}
        label={classId ? 'class 1 · delayed' : 'class 0 · on time'} probability={member.probabilities[classId]}
        product={weighted ? (member.weight === null ? 'unavailable' : `${number(member.weight)} × ${number(member.probabilities[classId])} = ${number(member.weight * member.probabilities[classId])}`) : null} />)}
    </div>)}
  </div>;
}

function VoteSummary({ state }) {
  return <div className="ensemble-flow-vote-summary">
    <div className="ensemble-flow-probability-summary">
      <p><strong>Soft vote</strong> · weighted mass: delayed {state.soft === null ? 'unavailable' : number(state.soft[1])}, on time {state.soft === null ? 'unavailable' : number(state.soft[0])} → {state.softClass === null ? 'no result' : `class ${state.softClass}`}</p>
      <p><strong>Hard vote</strong> · weighted ballots: delayed {state.ballotMass === null ? 'unavailable' : number(state.ballotMass[1])}, on time {state.ballotMass === null ? 'unavailable' : number(state.ballotMass[0])} → {state.hardClass === null ? 'no result' : `class ${state.hardClass}`}</p>
    </div>
    <p className="ensemble-flow-scale">Every bar uses the same scale, empty 0 to full 1. An exact tie chooses class 0.</p>
  </div>;
}

export function ProbabilityVoteFigure() {
  const context = useEnsembleVotes();
  const state = combinedClassVotes(context.probabilities, context.quantities);
  return <EnsembleFlowFigure job="D04" title="Ballots and probability mass can disagree">
    <ProbabilityRows state={state} />
    <div className="ensemble-flow-controls">
      {context.probabilities.map((probability, index) => <EnsembleQuantity key={index} label={`${['A', 'B', 'C'][index]}: P(delayed)`}
        value={probability} min={0} max={1} step={.01} revision={context.revision}
        onChange={next => context.setProbabilities(old => old.map((value, i) => i === index ? next : value))} />)}
      <button type="button" onClick={context.reset}>Reset</button>
    </div>
    <VoteSummary state={state} />
    <p aria-live="polite">With the shared member weights, {state.hardClass === null ? 'both rules are unavailable because all quantities are zero.' : `the hard vote chooses class ${state.hardClass}; the soft vote chooses class ${state.softClass} with delayed mass ${number(state.soft[1])}.`}</p>
  </EnsembleFlowFigure>;
}

export function MemberWeightFigure() {
  const context = useEnsembleVotes();
  const state = combinedClassVotes(context.probabilities, context.quantities);
  return <EnsembleFlowFigure job="D05" title="The same probability rows receive normalized member weights">
    <ProbabilityRows state={state} weighted />
    <div className="ensemble-flow-controls">
      {context.quantities.map((quantity, index) => <EnsembleQuantity key={index} label={`${['A', 'B', 'C'][index]} quantity`}
        value={quantity} min={0} max={10} step={.25} revision={context.revision}
        onChange={next => context.setQuantities(old => old.map((value, i) => i === index ? next : value))} />)}
      <button type="button" onClick={context.reset}>Reset</button>
    </div>
    <VoteSummary state={state} />
    <p aria-live="polite">{state.weights === null ? 'All three quantities are zero: normalization and both votes are unavailable.' : `Normalized weights A, B, C are ${state.weights.map(number).join(', ')}. The shared probabilities give soft class ${state.softClass} and hard class ${state.hardClass}.`}</p>
  </EnsembleFlowFigure>;
}

export function ClassAlignmentFigure() {
  const named = [
    { id: 'silver', value: '.1', color: '#c5c5ce', from: 16, to: 288, route: 136 },
    { id: 'amber', value: '.6', color: '#e8bb60', from: 152, to: 16, route: 152 },
    { id: 'blue', value: '.3', color: '#95b5e5', from: 288, to: 152, route: 168 }
  ];
  return <EnsembleFlowFigure job="D06-alignment" title="Move probability mass with its class name">
    <EnsembleFlowCanvas title="Input order silver, amber, blue maps to output order amber, blue, silver without changing class mass" width={420} height={306}>
      <text x={16} y={24}>Returned column order</text>
      {named.map(entry => <g key={entry.id}>
        <Operand x={entry.from} y={40} width={116} label={entry.id} value={entry.value} color={entry.color} />
        <path d={`M${entry.from + 58},104 V${entry.route} H${entry.to + 58} V206`} fill="none" stroke={entry.color} />
        <path d={`M${entry.to + 54},199 L${entry.to + 58},206 L${entry.to + 62},199`} fill="none" stroke={entry.color} />
        <Operand x={entry.to} y={206} width={116} label={entry.id} value={entry.value} color={entry.color} />
      </g>)}
      <text x={16} y={296}>Aligned output column order</text>
    </EnsembleFlowCanvas>
  </EnsembleFlowFigure>;
}

export function CopiedErrorFigure() {
  const patterns = Array.from({ length: 8 }, (_, index) => {
    const bits = [2, 1, 0].map(bit => (index >> bit) & 1);
    const errors = bits.reduce((sum, value) => sum + value, 0);
    return { bits, majorityWrong: errors >= 2, mass: .3 ** errors * .7 ** (3 - errors) };
  });
  return <EnsembleFlowFigure job="D06-copied-evidence" title="Independent error patterns differ from three copies of one error">
    <div className="ensemble-flow-roles">
      <div>
        <EnsembleFitTable label="Three independent members with error .3">
          <table><caption>Three independent .3 errors</caption>
            <thead><tr><th>A/B/C wrong?</th><th>Joint mass</th><th>Majority</th></tr></thead>
            <tbody>{patterns.map(pattern => <tr key={pattern.bits.join('')}>
              <td>{pattern.bits.join('/')}</td><td>{number(pattern.mass)}</td><td>{pattern.majorityWrong ? 'wrong' : 'correct'}</td>
            </tr>)}</tbody>
          </table>
        </EnsembleFitTable>
        <p>Three two-error cases plus the all-error case: 3 × .063 + .027 = .216.</p>
      </div>
      <div>
        <EnsembleFitTable label="Three copies of one member with error .3">
          <table><caption>Three copies of one .3 error</caption>
            <thead><tr><th>Same error</th><th>Joint mass</th><th>Majority</th></tr></thead>
            <tbody><tr><td>0/0/0</td><td>.7</td><td>correct</td></tr><tr><td>1/1/1</td><td>.3</td><td>wrong</td></tr></tbody>
          </table>
        </EnsembleFitTable>
        <p>Copying the error indicator keeps majority error .3.</p>
      </div>
    </div>
  </EnsembleFlowFigure>;
}

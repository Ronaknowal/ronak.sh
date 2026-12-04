import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import {
  Canvas, GraphDrawing, Label, Segmented, Select, Table, Toggles, edgeGeometry, fixed, ink, round, short, textWidth,
} from './BayesNetShared.jsx';
import {
  alarmNetwork, backdoorCriterion, childrenOf, classPosterior, counterfactualPair, declaredFrontdoorParameters,
  eliminationRun, fixtures, freeParameters, frontdoorModel, inducedWidth, jointProbability, markovBlanket,
  parentsOf, worldFactors,
} from '../../data/bayesnet-models.js';
import { protocol, trainingModels, validationSpecimens } from '../../data/bayesnet-data.js';

/** Inline figures for the Bayesian-networks lesson. Each figure draws from
 * `bayesnet-models.js`, never from a literal copied out of the prose. */

const NAMES = alarmNetwork.labels;
export const ALARM_PLACES = { B: [0, 0], E: [1, 0], A: [0.5, 1], J: [0, 2], M: [1, 2] };

/** The alarm graph's five nodes in their usual places. */
export const alarmNodes = (linesFor, styleFor = () => 'plain') => alarmNetwork.nodes.map(id => ({
  id, col: ALARM_PLACES[id][0], row: ALARM_PLACES[id][1],
  lines: linesFor(id), short: [id, ...linesFor(id).slice(1).map(line => line.replace(NAMES[id], id))],
  style: styleFor(id),
}));

/* ------------------------------------------ §1 · the graph with its tables */

const cptOf = node => {
  const parents = alarmNetwork.parents[node];
  const rows = Object.entries(alarmNetwork.chance[node]).map(([key, chance]) => ({ key, chance }));
  return { node, parents, rows, title: `${NAMES[node]} (${node})`, keyHead: parents.join(' ') };
};
const CPTS = alarmNetwork.nodes.map(cptOf);

function cptBox(cpt, fs) {
  const pad = 0.6 * fs;
  const colKey = cpt.parents.length ? Math.max(textWidth(cpt.keyHead, fs), textWidth('0 0', fs)) + 0.9 * fs : 0;
  const colVal = Math.max(textWidth('.999', fs), textWidth(`${cpt.node}=1`, fs)) + 0.9 * fs;
  const rowH = 1.5 * fs;
  const tableW = colKey + 2 * colVal;
  const w = Math.max(textWidth(cpt.title, fs), tableW) + 2 * pad;
  const h = pad + 1.3 * fs + 0.4 * fs + (cpt.rows.length + 1) * rowH + pad;
  return { w, h, pad, colKey, colVal, rowH, tableW };
}

function cptLayout(width, fs) {
  const boxes = Object.fromEntries(CPTS.map(cpt => [cpt.node, cptBox(cpt, fs)]));
  const widest = Math.max(...Object.values(boxes).map(box => box.w));
  const twoAcross = width >= 2 * widest + 2.2 * fs + 8;
  const place = {};
  let height;
  if (twoAcross) {
    const rows = [['B', 'E'], ['A'], ['J', 'M']];
    const xL = 4 + widest / 2;
    const xR = width - 4 - widest / 2;
    let y = 4;
    rows.forEach(row => {
      const rowH = Math.max(...row.map(node => boxes[node].h));
      row.forEach(node => {
        const x = row.length === 1 ? width / 2 : node === row[0] ? xL : xR;
        place[node] = { x, y: y + rowH / 2, ...boxes[node] };
      });
      y += rowH + 2.6 * fs;
    });
    height = y - 2.6 * fs + 6;
  } else {
    let y = 4;
    ['B', 'E', 'A', 'J', 'M'].forEach(node => {
      place[node] = { x: width / 2, y: y + boxes[node].h / 2, ...boxes[node] };
      y += boxes[node].h + 2.2 * fs;
    });
    height = y - 2.2 * fs + 6;
  }
  const bows = twoAcross ? {} : { 'B>A': widest / 2 + 1.4 * fs, 'A>M': -(widest / 2 + 1.4 * fs) };
  return { place, height, bows, twoAcross };
}

function CptBox({ cpt, p, fs, world }) {
  const left = p.x - p.w / 2;
  const top = p.y - p.h / 2;
  const tableLeft = left + p.pad;
  const headY = top + p.pad + 1.3 * fs + 0.4 * fs;
  const key = cpt.parents.map(parent => world[parent]).join(',');
  const chosen = cpt.rows.findIndex(row => row.key === key);
  const stateColumn = world[cpt.node] === 1 ? 0 : 1;
  const colX = [tableLeft + p.colKey, tableLeft + p.colKey + p.colVal];
  const text = (x, y, value, style) => <text x={x + 0.35 * fs} y={y + 1.05 * fs} className="bn-node-text"
    style={{ fontSize: `${fs}px`, ...style }}>{value}</text>;
  return <g data-cpt={cpt.node}>
    <rect x={left} y={top} width={p.w} height={p.h} rx={0.5 * fs} fill={ink.node} stroke={ink.neutral} strokeWidth="1.4" />
    <text x={left + p.pad} y={top + p.pad + 1.05 * fs} className="bn-node-text"
      style={{ fontSize: `${fs}px`, fontWeight: 600, fill: ink.text }}>{cpt.title}</text>
    <line x1={tableLeft} x2={tableLeft + p.tableW} y1={headY + p.rowH} y2={headY + p.rowH} stroke={ink.faint} />
    {cpt.parents.length > 0 && text(tableLeft - 0.35 * fs, headY + 0.1 * fs, cpt.keyHead, { fill: ink.muted })}
    {text(colX[0], headY + 0.1 * fs, `${cpt.node}=1`, { fill: ink.muted })}
    {text(colX[1], headY + 0.1 * fs, `${cpt.node}=0`, { fill: ink.muted })}
    {cpt.rows.map((row, index) => {
      const y = headY + (index + 1) * p.rowH;
      const picked = index === chosen;
      return <g key={row.key}>
        {picked && <rect x={colX[stateColumn] - 0.05 * fs} y={y} width={p.colVal - 0.05 * fs} height={p.rowH}
          fill={ink.focusFill} stroke={ink.focus} strokeWidth="2" rx="3" />}
        {cpt.parents.length > 0 && text(tableLeft - 0.35 * fs, y + 0.1 * fs, row.key.split(',').join(' '),
          { fill: picked ? ink.text : ink.muted })}
        {text(colX[0], y + 0.1 * fs, short(row.chance),
          { fill: picked && stateColumn === 0 ? '#f3e2c0' : ink.text, fontWeight: picked && stateColumn === 0 ? 600 : 400 })}
        {text(colX[1], y + 0.1 * fs, short(1 - row.chance),
          { fill: picked && stateColumn === 1 ? '#f3e2c0' : ink.text, fontWeight: picked && stateColumn === 1 ? 600 : 400 })}
      </g>;
    })}
  </g>;
}

export function CptGraphFigure() {
  const [world, setWorld] = useState(fixtures.assembledWorld);
  const factors = worldFactors(alarmNetwork, world);
  const product = jointProbability(alarmNetwork, world);
  const ones = alarmNetwork.nodes.filter(node => world[node] === 1);
  const describe = `The alarm network drawn with each variable's conditional probability table inside its box. `
    + `Burglary and Earthquake point into Alarm sounds, which points into John calls and Mary calls. `
    + `For the world ${alarmNetwork.nodes.map(node => `${node}=${world[node]}`).join(', ')} the highlighted entries are `
    + `${factors.map(factor => short(factor.value)).join(', ')}.`;
  return <Investigation id="bn-world" kicker="Figure" title="One world read off five tables">
    <Canvas label={describe} maxWidth={820}
      height={(width, canvasFs) => cptLayout(width, Math.max(13, Math.min(canvasFs, width / 26))).height}>
      {({ width, fs: canvasFs }) => {
        const fs = Math.max(13, Math.min(canvasFs, width / 26));
        const { place, bows } = cptLayout(width, fs);
        return <>
          {fixtures.alarmEdges.map(([from, to]) => {
            const geometry = edgeGeometry(place[from], place[to], { bow: bows[`${from}>${to}`] ?? 0, gap: 0.3 * fs });
            const points = geometry.points;
            const [tx, ty] = points[points.length - 1];
            const [bx, by] = points[points.length - 4];
            const length = Math.hypot(tx - bx, ty - by) || 1;
            const ux = (tx - bx) / length;
            const uy = (ty - by) / length;
            const head = Math.max(8, 0.6 * fs);
            const baseX = tx - ux * head;
            const baseY = ty - uy * head;
            return <g key={`${from}${to}`} className="bn-edge">
              <polyline points={points.slice(0, -3).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
                + ` ${baseX.toFixed(1)},${baseY.toFixed(1)}`} fill="none" stroke={ink.edge} strokeWidth="1.6" />
              <polygon fill={ink.edge} points={`${tx},${ty} ${baseX - uy * head * 0.42},${baseY + ux * head * 0.42} ${baseX + uy * head * 0.42},${baseY - ux * head * 0.42}`} />
            </g>;
          })}
          {CPTS.map(cpt => <CptBox key={cpt.node} cpt={cpt} p={place[cpt.node]} fs={fs} world={world} />)}
        </>;
      }}
    </Canvas>
    <div className="bn-controls">
      <Toggles legend="Variables in state 1 (unticked means 0)"
        items={alarmNetwork.nodes.map(node => [node, `${NAMES[node]} (${node})`])}
        chosen={ones}
        onChange={next => setWorld(Object.fromEntries(alarmNetwork.nodes.map(node => [node, next.includes(node) ? 1 : 0])))} />
      <button type="button" onClick={() => setWorld(fixtures.assembledWorld)}>Back to the worked world</button>
    </div>
    <p className="bn-readout" aria-live="polite">
      World {alarmNetwork.nodes.map(node => `${node}=${world[node]}`).join(', ')}:{' '}
      {factors.map(factor => short(factor.value)).join(' × ')} = <strong>{round(product, 10)}</strong>.
      {' '}Each table's row is chosen by its parents' states, and the column by the variable's own state.
    </p>
  </Investigation>;
}

/* ------------------------------------------------- §3 · the factor workbench */

export function FactorWorkbenchFigure() {
  const run = eliminationRun(alarmNetwork, fixtures.eliminationEvidence, fixtures.eliminationOrder);
  const [step, setStep] = useState(run.steps.length);
  const done = run.steps.slice(0, step);
  const current = done.at(-1) ?? null;
  const eliminated = new Map(done.map((entry, index) => [entry.variable, index + 1]));
  const scope = new Set(current ? current.resultScope : []);
  const lines = id => {
    if (id === 'B') return [NAMES.B, 'query B'];
    if (eliminated.has(id)) return [NAMES[id], `summed out, step ${eliminated.get(id)}`];
    if (id in fixtures.eliminationEvidence) return [NAMES[id], `${id} = ${fixtures.eliminationEvidence[id]} observed`];
    if (scope.has(id)) return [NAMES[id], 'in the factor just made'];
    return [NAMES[id], `${id} still to sum out`];
  };
  const style = id => {
    if (id === 'B') return 'focus';
    if (eliminated.has(id)) return 'dim';
    if (id in fixtures.eliminationEvidence) return 'observed';
    if (scope.has(id)) return 'blanket';
    return 'plain';
  };
  const describe = `The alarm network after ${step} of ${run.steps.length} eliminations in the order ${run.order.join(', ')}. `
    + alarmNetwork.nodes.map(id => lines(id).join(': ')).join('; ') + '.';
  return <Investigation id="bn-elimination" kicker="Figure" title="Variable elimination on the two-call query">
    <GraphDrawing label={describe} nodes={alarmNodes(lines, style)} edges={fixtures.alarmEdges} />
    <div className="bn-controls">
      <button type="button" onClick={() => setStep(0)} disabled={step === 0}>Start again</button>
      <button type="button" onClick={() => setStep(value => Math.max(0, value - 1))} disabled={step === 0}>Back</button>
      <button type="button" onClick={() => setStep(value => Math.min(run.steps.length, value + 1))}
        disabled={step === run.steps.length}>Sum out the next variable</button>
    </div>
    <p className="bn-readout" aria-live="polite">
      {current
        ? <>Step {step} of {run.steps.length}: the factors that mention {current.variable} range
          over {current.productScope.join(', ')} together ({current.productCells} cells). Summing {current.variable} out
          leaves a table over {current.resultScope.join(', ') || 'no variables'} ({current.cells.length} cells).</>
        : <>Nothing is summed out yet. The five tables are the starting factors, with John's and Mary's calls already
          fixed at 1; {run.steps.length} eliminations remain, in the order {run.order.join(', ')}.</>}
      {step === run.steps.length && <> The burglary masses are {round(run.mass[0], 12)} and {round(run.mass[1], 12)};
        their sum {round(run.evidenceProbability, 12)} is the probability of the evidence, and dividing
        gives {round(run.posterior, 12)}.</>}
    </p>
    {current && <Table caption={`The factor produced by summing out ${current.variable}`}
      headings={[...current.resultScope, 'value']}
      rows={current.cells.map(cell => [...current.resultScope.map(name => String(cell.states[name])), fixed(cell.value, 6)])}
      footnote="Factors a step does not touch wait alongside the one it makes: here the burglary prior, which multiplies these values into the burglary masses." />}
  </Investigation>;
}

/* --------------------------------------------- §3 · what an order costs */

function ChainOrder({ order, fills }) {
  const nodes = ['A', 'B', 'C', 'D'];
  const describe = `The undirected chain A–B–C–D eliminated in the order ${order.join(', ')}`
    + `${fills.length ? `, creating the fill edges ${fills.map(pair => pair.join('–')).join(' and ')}` : ', creating no fill edge'}.`;
  const lift = span => (1.1 + 0.9 * span);
  return <Canvas label={describe} maxWidth={520}
    height={(width, fs) => (fills.length ? lift(3) * fs + 0.5 * fs : fs) + 2.4 * fs + 2 * fs + 8}>
    {({ width, fs }) => {
      const radius = 1.1 * fs;
      const margin = textWidth('step 4', fs) / 2 + 4;
      const top = (fills.length ? lift(3) * fs + 0.5 * fs : fs) + radius;
      const x = index => margin + index * (width - 2 * margin) / 3;
      return <>
        {nodes.slice(1).map((node, index) => <line key={node} x1={x(index) + radius} x2={x(index + 1) - radius}
          y1={top} y2={top} stroke={ink.edge} strokeWidth="1.6" />)}
        {fills.map(([from, to]) => {
          const a = nodes.indexOf(from);
          const b = nodes.indexOf(to);
          const peak = top - radius - lift(b - a) * fs;
          return <path key={`${from}${to}`} d={`M ${x(a)} ${top - radius - 2} Q ${(x(a) + x(b)) / 2} ${2 * peak - (top - radius - 2)} ${x(b)} ${top - radius - 2}`}
            fill="none" stroke={ink.focus} strokeWidth="1.8" strokeDasharray="5 4" />;
        })}
        {nodes.map((node, index) => <g key={node}>
          <circle cx={x(index)} cy={top} r={radius} fill={ink.node} stroke={ink.neutral} strokeWidth="1.4" />
          <text x={x(index)} y={top + 0.35 * fs} textAnchor="middle" className="bn-node-text" style={{ fontWeight: 600 }}>{node}</text>
          <Label x={x(index)} y={top + radius + 1.25 * fs} anchor="middle" fill={ink.neutral}>step {order.indexOf(node) + 1}</Label>
        </g>)}
      </>;
    }}
  </Canvas>;
}

export function EliminationGeometryFigure() {
  const chainNetwork = {
    nodes: ['A', 'B', 'C', 'D'],
    parents: { A: [], B: ['A'], C: ['B'], D: ['C'] },
    chance: { A: { '': 0.5 }, B: { 0: 0.5, 1: 0.5 }, C: { 0: 0.5, 1: 0.5 }, D: { 0: 0.5, 1: 0.5 } },
  };
  const panels = [
    ['Endpoints first', fixtures.chainEndpointOrder, inducedWidth(chainNetwork, fixtures.chainEndpointOrder)],
    ['Middle first', fixtures.chainMiddleOrder, inducedWidth(chainNetwork, fixtures.chainMiddleOrder)],
  ];
  return <figure className="bn-figure">
    <div className="bn-panels">
      {panels.map(([name, order, result]) => <div key={name}>
        <p className="bn-panel-title">{name}: {order.join(', ')}</p>
        <ChainOrder order={order} fills={result.fillEdges} />
        <p className="bn-panel-note">Largest intermediate table: {result.width + 1} variables,
          {' '}{result.largestBinaryFactorCells} binary cells.
          {' '}{result.fillEdges.length ? `Dashed fill edges: ${result.fillEdges.map(pair => pair.join('–')).join(', ')}.`
            : 'No fill edge is created.'}</p>
      </div>)}
    </div>
  </figure>;
}

/* ---------------------------------- §4 · chain, fork and collider segments */

const SEGMENT_CASES = [
  { pattern: 'Chain', edges: [['X', 'Z'], ['Z', 'Y']], places: { X: [0, 0], Z: [0.5, 0], Y: [1, 0] }, observed: [] },
  { pattern: 'Chain', edges: [['X', 'Z'], ['Z', 'Y']], places: { X: [0, 0], Z: [0.5, 0], Y: [1, 0] }, observed: ['Z'] },
  { pattern: 'Fork', edges: [['Z', 'X'], ['Z', 'Y']], places: { Z: [0.5, 0], X: [0, 1], Y: [1, 1] }, observed: [] },
  { pattern: 'Fork', edges: [['Z', 'X'], ['Z', 'Y']], places: { Z: [0.5, 0], X: [0, 1], Y: [1, 1] }, observed: ['Z'] },
  { pattern: 'Collider', edges: [['X', 'Z'], ['Y', 'Z'], ['Z', 'D']], places: { X: [0, 0], Y: [1, 0], Z: [0.5, 1], D: [0.5, 2] }, observed: [] },
  { pattern: 'Collider', edges: [['X', 'Z'], ['Y', 'Z'], ['Z', 'D']], places: { X: [0, 0], Y: [1, 0], Z: [0.5, 1], D: [0.5, 2] }, observed: ['Z'] },
  { pattern: 'Collider', edges: [['X', 'Z'], ['Y', 'Z'], ['Z', 'D']], places: { X: [0, 0], Y: [1, 0], Z: [0.5, 1], D: [0.5, 2] }, observed: ['D'] },
];

const segmentOpen = item => {
  if (item.pattern !== 'Collider') return !item.observed.includes('Z');
  return item.observed.length > 0;
};

export function SegmentPatternsFigure() {
  return <figure className="bn-figure">
    <div className="bn-panels">
      {SEGMENT_CASES.map((item, index) => {
        const open = segmentOpen(item);
        const state = item.observed.length === 0 ? 'nothing observed'
          : item.observed[0] === 'Z' ? 'Z observed' : 'D, a child of Z, observed';
        return <div key={index}>
          <p className="bn-panel-title">{item.pattern}, {state}</p>
          <GraphDrawing maxWidth={380} rowGap={1.8}
            label={`${item.pattern}: ${item.edges.map(edge => edge.join(' → ')).join(', ')}; ${state}. The path X–Z–Y is ${open ? 'open' : 'blocked'}.`}
            nodes={Object.entries(item.places).map(([id, [col, row]]) => ({
              id, col, row,
              lines: item.observed.includes(id) ? [id, 'observed'] : [id],
              style: item.observed.includes(id) ? 'observed' : 'plain',
            }))}
            edges={item.edges} trails={[{ path: ['X', 'Z', 'Y'], open }]} />
          <p className="bn-panel-note">{open ? 'Open' : 'Blocked at Z'}: {item.pattern !== 'Collider'
            ? (open ? 'dependence can pass through Z.' : 'knowing Z cuts the route.')
            : !open ? 'two causes of an unknown common effect stay unlinked.'
              : item.observed[0] === 'Z' ? 'the common effect Z is known, so its two causes become linked.'
                : 'a child of the common effect is known, which links the two causes too.'}</p>
        </div>;
      })}
    </div>
  </figure>;
}

/* ---------------------------------------------------- §4 · the Markov blanket */

export function MarkovBlanketFigure() {
  const [focus, setFocus] = useState('B');
  const result = markovBlanket(fixtures.alarmEdges, focus);
  const parents = parentsOf(fixtures.alarmEdges, focus);
  const children = childrenOf(fixtures.alarmEdges, focus);
  const role = id => {
    if (id === focus) return 'focus';
    if (parents.includes(id)) return 'parent';
    if (children.includes(id)) return 'child';
    if (result.blanket.includes(id)) return 'co-parent';
    return 'outside';
  };
  const outside = alarmNetwork.nodes.filter(id => role(id) === 'outside');
  const describe = `The alarm network with ${NAMES[focus]} as the focus. `
    + alarmNetwork.nodes.map(id => `${NAMES[id]}: ${role(id)}`).join('; ') + '.';
  return <Investigation id="bn-blanket" kicker="Figure" title="The Markov blanket of one variable">
    <GraphDrawing label={describe} edges={fixtures.alarmEdges}
      nodes={alarmNodes(id => [NAMES[id], role(id)],
        id => (role(id) === 'focus' ? 'focus' : role(id) === 'outside' ? 'dim' : 'blanket'))} />
    <div className="bn-controls">
      <Select label="Focus variable" value={focus}
        options={alarmNetwork.nodes.map(id => [id, NAMES[id]])} onChange={setFocus} />
    </div>
    <p className="bn-readout" aria-live="polite">
      The blanket of {NAMES[focus]} is {result.blanket.map(id => NAMES[id]).join(', ') || 'empty'}
      {' '}({parents.length} parent{parents.length === 1 ? '' : 's'}, {children.length} child{children.length === 1 ? '' : 'ren'},
      {' '}{result.blanket.length - parents.length - children.length} co-parent{result.blanket.length - parents.length - children.length === 1 ? '' : 's'}).
      {outside.length
        ? ` Once those are known, ${outside.map(id => NAMES[id]).join(' and ')} add${outside.length === 1 ? 's' : ''} nothing about ${NAMES[focus]}.`
        : ` Every other variable is in the blanket, so the graph makes nothing redundant for ${NAMES[focus]}.`}
    </p>
  </Investigation>;
}

/* ------------------------------------- §5 · naive Bayes and tree-augmented */

function ClassifierDrawing({ parents, describe }) {
  const names = protocol.featureLabels;
  const tree = parents.map((parent, child) => (parent === null ? null : [parent, child])).filter(Boolean);
  const reach = tree.length ? Math.max(...tree.map(([parent, child]) => Math.abs(child - parent))) : 0;
  return <Canvas label={describe} maxWidth={560}
    height={(width, fs) => 4 + 1.9 * fs + 5 * (1.9 * fs + 1.1 * fs) + 4}>
    {({ width, fs }) => {
      const pillH = 1.9 * fs;
      const pitch = pillH + 1.1 * fs;
      const cW = textWidth('cultivar C', fs) + 1.1 * fs;
      const busX = 4 + 1.3 * fs;
      const mLeft = busX + 2.3 * fs;
      const mW = Math.max(...names.map(name => textWidth(name, fs))) + 1.1 * fs;
      const yOf = row => 4 + pillH / 2 + row * pitch;
      const right = mLeft + mW;
      const head = Math.max(8, 0.6 * fs);
      const bowFor = span => (1.4 + 1.5 * span) * fs;
      const fitsArcs = right + bowFor(reach) / 2 + 6 <= width;
      return <>
        <line x1={busX} x2={busX} y1={yOf(0) + pillH / 2} y2={yOf(4)} stroke={ink.edge} strokeWidth="1.6" />
        {names.map((name, index) => {
          const y = yOf(index + 1);
          return <g key={name}>
            <line x1={busX} x2={mLeft - head - 3} y1={y} y2={y} stroke={ink.edge} strokeWidth="1.6" />
            <polygon fill={ink.edge} points={`${mLeft - 3},${y} ${mLeft - 3 - head},${y - head * 0.42} ${mLeft - 3 - head},${y + head * 0.42}`} />
          </g>;
        })}
        {fitsArcs && tree.map(([parent, child]) => {
          const y0 = yOf(parent + 1);
          const y1 = yOf(child + 1);
          const cx = right + bowFor(Math.abs(child - parent));
          const start = [right + 3, y0 + (y1 > y0 ? 0.3 : -0.3) * fs];
          const end = [right + 3, y1 + (y1 > y0 ? -0.3 : 0.3) * fs];
          const tangent = [end[0] - cx, end[1] - (y0 + y1) / 2];
          const length = Math.hypot(...tangent) || 1;
          const ux = tangent[0] / length;
          const uy = tangent[1] / length;
          const baseX = end[0] - ux * head;
          const baseY = end[1] - uy * head;
          return <g key={`${parent}-${child}`}>
            <path d={`M ${start[0]} ${start[1]} Q ${cx} ${(y0 + y1) / 2} ${baseX} ${baseY}`} fill="none" stroke={ink.violet} strokeWidth="1.8" />
            <polygon fill={ink.violet} points={`${end[0]},${end[1]} ${baseX - uy * head * 0.42},${baseY + ux * head * 0.42} ${baseX + uy * head * 0.42},${baseY - ux * head * 0.42}`} />
          </g>;
        })}
        <rect x={4} y={yOf(0) - pillH / 2} width={cW} height={pillH} rx={0.8 * fs} fill={ink.focusFill} stroke={ink.focus} strokeWidth="2" />
        <text x={4 + cW / 2} y={yOf(0) + 0.35 * fs} textAnchor="middle" className="bn-node-text" style={{ fontWeight: 600 }}>cultivar C</text>
        {names.map((name, index) => <g key={name}>
          <rect x={mLeft} y={yOf(index + 1) - pillH / 2} width={mW} height={pillH} rx={0.8 * fs}
            fill={ink.node} stroke={ink.neutral} strokeWidth="1.4" />
          <text x={mLeft + mW / 2} y={yOf(index + 1) + 0.35 * fs} textAnchor="middle" className="bn-node-text">{name}</text>
        </g>)}
      </>;
    }}
  </Canvas>;
}

export function ClassifierStructuresFigure() {
  const naive = freeParameters(fixtures.naiveBayesParameters);
  const tree = freeParameters(fixtures.treeAugmentedParameters);
  const treeParents = trainingModels.treeAugmented.parents;
  const treeEdges = treeParents.map((parent, child) => (parent === null ? null
    : `${protocol.featureLabels[parent]} → ${protocol.featureLabels[child]}`)).filter(Boolean);
  return <figure className="bn-figure">
    <div className="bn-panels">
      <div>
        <p className="bn-panel-title">Naive Bayes</p>
        <ClassifierDrawing parents={[null, null, null, null]}
          describe="The cultivar node C has an arrow to each of the four measurements: alcohol, malic acid, flavanoids and colour intensity. No measurement has a measurement parent." />
        <p className="bn-panel-note">{naive.free} free parameters: {naive.rows[0].free} for the cultivar prior, then
          {' '}{naive.rows[1].configurations} × 1 = {naive.rows[1].free} for each measurement.</p>
      </div>
      <div>
        <p className="bn-panel-title">Tree-augmented naive Bayes</p>
        <ClassifierDrawing parents={treeParents}
          describe={`The same four arrows from the cultivar, plus the violet tree arrows learned from the training specimens: ${treeEdges.join(', ')}.`} />
        <p className="bn-panel-note">{tree.free} free parameters: {tree.rows[0].free} for the prior,
          {' '}{tree.rows[1].free} for alcohol, and {tree.rows[2].configurations} × 1 = {tree.rows[2].free} for each
          measurement with an alcohol parent. Violet arrows: {treeEdges.join(', ')}.</p>
      </div>
    </div>
  </figure>;
}

/* ------------------------------- §5 · two fitted models on the same specimens */

/** Recompute both models' answers for every validation specimen. The means of
 * the log-loss columns reproduce the recorded validation scores. */
export function measuredContrast() {
  const medians = trainingModels.treeAugmented.medians;
  return validationSpecimens.map(specimen => {
    const bits = specimen.features.map((value, index) => (value > medians[index] ? 1 : 0));
    const naive = classPosterior(trainingModels.naiveBayes, bits, [0, 1, 2, 3]);
    const tree = classPosterior(trainingModels.treeAugmented, bits, [0, 1, 2, 3]);
    return {
      id: specimen.id, cultivar: specimen.cultivar,
      naiveTrue: naive.posterior[specimen.cultivar],
      treeTrue: tree.posterior[specimen.cultivar],
      naiveLoss: -Math.log(naive.posterior[specimen.cultivar]),
      treeLoss: -Math.log(tree.posterior[specimen.cultivar]),
      naiveCorrect: naive.leading === specimen.cultivar,
      treeCorrect: tree.leading === specimen.cultivar,
    };
  });
}

export function MeasuredContrastFigure() {
  const rows = measuredContrast();
  const mean = key => rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
  const ordered = [...rows].sort((left, right) =>
    Math.abs(right.naiveLoss - right.treeLoss) - Math.abs(left.naiveLoss - left.treeLoss));
  const naiveWrong = rows.filter(row => !row.naiveCorrect);
  const treeWrong = rows.filter(row => !row.treeCorrect);
  const disagreements = rows.filter(row => row.naiveCorrect !== row.treeCorrect);
  return <div className="bn-figure">
    <Table caption="Validation specimens, largest disagreement first: the probability each model gave the true cultivar, and its log-loss contribution"
      headings={['specimen', 'true cultivar', 'NB p(true)', 'TAN p(true)', 'NB −log p', 'TAN −log p', 'correct']}
      rowClass={index => (ordered[index].naiveCorrect !== ordered[index].treeCorrect ? 'is-marked' : undefined)}
      rows={ordered.map(row => [
        String(row.id), String(row.cultivar),
        fixed(row.naiveTrue, 4), fixed(row.treeTrue, 4),
        fixed(row.naiveLoss, 4), fixed(row.treeLoss, 4),
        row.naiveCorrect && row.treeCorrect ? 'both' : row.naiveCorrect ? 'NB only' : row.treeCorrect ? 'TAN only' : 'neither',
      ])}
      footnote={`Column means over all ${rows.length} rows: NB ${round(mean('naiveLoss'), 6)} and TAN ${round(mean('treeLoss'), 6)}, the two validation log losses above. `
        + (naiveWrong.length === treeWrong.length
          ? `Both models misclassify ${naiveWrong.length} of ${rows.length} specimens`
          : `NB misclassifies ${naiveWrong.length} specimens and TAN ${treeWrong.length}`)
        + (disagreements.length
          ? `; they disagree about the leading class on ${disagreements.length} (specimen${disagreements.length === 1 ? '' : 's'} ${disagreements.map(row => row.id).join(', ')}, marked).`
          : '; they never disagree about the leading class.')} />
  </div>;
}

/* -------------------------------------------- §6 · choosing an adjustment set */

const ADJUSTMENT_SETS = [['none', []], ['E', ['E']], ['S', ['S']], ['ES', ['E', 'S']]];
const setText = set => (set.length ? `{${set.join(', ')}}` : 'no adjustment');
const EDU_PLACES = { S: [0.5, 0], E: [0, 1], Y: [1, 1], T: [0.5, 2] };
const EDU_NAMES = { S: 'status', E: 'education', T: 'training', Y: 'salary' };

export function BackdoorFigure() {
  const [graph, setGraph] = useState('base');
  const [choice, setChoice] = useState('none');
  const edges = graph === 'base' ? fixtures.educationEdges : fixtures.educationWithDirectEffect;
  const adjustment = ADJUSTMENT_SETS.find(([key]) => key === choice)[1];
  const result = backdoorCriterion(edges, 'T', 'Y', adjustment);
  const all = ADJUSTMENT_SETS.map(([, set]) => ({ set, ...backdoorCriterion(edges, 'T', 'Y', set) }));
  const describe = `The graph ${edges.map(edge => edge.join(' → ')).join(', ')} with adjustment ${setText(adjustment)}. `
    + result.backdoorPaths.map(entry => `Backdoor path ${entry.path.join('–')} is ${entry.blocked ? 'blocked' : 'open'}.`).join(' ');
  return <Investigation id="bn-backdoor" kicker="Figure" title="Which adjustment sets block the backdoor paths">
    <GraphDrawing label={describe} edges={edges}
      trails={result.backdoorPaths.map(entry => ({ path: entry.path, open: !entry.blocked }))}
      nodes={Object.entries(EDU_PLACES).map(([id, [col, row]]) => ({
        id, col, row,
        lines: [id, adjustment.includes(id) ? `${EDU_NAMES[id]}, adjusted` : EDU_NAMES[id]],
        short: [id],
        style: adjustment.includes(id) ? 'observed' : id === 'T' || id === 'Y' ? 'focus' : 'plain',
      }))} />
    <div className="bn-controls">
      <Segmented label="Graph" value={graph} onChange={setGraph}
        options={[['base', 'as drawn'], ['direct', 'add E → Y']]} />
      <Segmented label="Adjust for" value={choice} onChange={setChoice}
        options={ADJUSTMENT_SETS.map(([key, set]) => [key, setText(set)])} />
    </div>
    <p className="bn-readout" aria-live="polite">
      {adjustment.length ? `Adjusting for ${setText(adjustment)}` : 'Comparing without adjustment'} is <strong>{result.valid ? 'valid' : 'not valid'}</strong> for the effect of T on Y.{' '}
      {result.backdoorPaths.map(entry => `${entry.path.join('–')} is ${entry.blocked ? 'blocked' : 'open'}: ${entry.reason}.`).join(' ')}
      {' '}The direct arrow T → Y is the effect being measured, so it is not a backdoor path.
    </p>
    <Table caption={`Every candidate set for this graph (${graph === 'base' ? 'as drawn' : 'with E → Y'})`}
      headings={['set', 'descendant of T?', 'backdoor paths open', 'valid']}
      rowClass={index => (all[index].set.join() === adjustment.join() ? 'is-marked' : undefined)}
      rows={all.map(entry => [
        setText(entry.set),
        entry.descendantViolations.length ? entry.descendantViolations.join(', ') : 'no',
        entry.openPaths.length ? entry.openPaths.map(path => path.path.join('–')).join(', ') : 'none',
        entry.valid ? 'yes' : 'no',
      ])} />
  </Investigation>;
}

/* ------------------------------------------- §7 · the two frontdoor averages */

export function FrontdoorGraphFigure() {
  const places = { U: [0.5, 0], X: [0, 1], Y: [1, 1], M: [0.5, 2] };
  const roles = { U: 'unobserved', X: 'treatment', M: 'mediator', Y: 'outcome' };
  return <figure className="bn-figure">
    <GraphDrawing label="U points into X and into Y with dashed arrows because U is never observed. X points into M, and M points into Y. There is no direct arrow from X to Y."
      edges={fixtures.frontdoorEdges} edgeStyle={{ 'U>X': 'latent', 'U>Y': 'latent' }}
      nodes={Object.entries(places).map(([id, [col, row]]) => ({
        id, col, row, lines: [id, roles[id]], short: [id], style: id === 'U' ? 'latent' : 'plain',
      }))} />
  </figure>;
}

export function FrontdoorFigure() {
  const model = frontdoorModel();
  const rows = model.observedRiskGivenMediatorAndTreatment;
  return <figure className="bn-figure">
    <Table caption="The generative model behind the example (each probability of 0 is the complement)"
      headings={['mechanism', 'given', 'probability of 1']}
      rows={[
        ['U', 'nothing', String(declaredFrontdoorParameters.latentPrior)],
        ...declaredFrontdoorParameters.chanceX.map((value, u) => ['X', `U = ${u}`, String(value)]),
        ...declaredFrontdoorParameters.chanceM.map((value, x) => ['M', `X = ${x}`, String(value)]),
        ...declaredFrontdoorParameters.chanceY.flatMap((row, m) => row.map((value, u) =>
          ['Y', `M = ${m}, U = ${u}`, String(value)])),
      ]} />
    <Table caption={`Inner average: the observed outcome rate for each mediator state and treatment, averaged over P(X) = (${round(model.marginX[0], 6)}, ${round(model.marginX[1], 6)})`}
      headings={['mediator', 'X = 0', 'X = 1', 'q(m)']}
      rows={[0, 1].map(m => [`M = ${m}`, fixed(rows[m][0], 6), fixed(rows[m][1], 6), fixed(model.inner[m], 6)])} />
    <Table caption="Outer average: the mediator distribution each intervention induces, applied to q(m). The last two columns are the same quantity by two routes."
      headings={['intervention', 'P(M=0 | x)', 'P(M=1 | x)', 'frontdoor formula', 'full model with U']}
      rows={model.queries.map(query => [
        `do(X = ${query.treatment})`,
        fixed(query.mediatorGiven[0], 6), fixed(query.mediatorGiven[1], 6),
        fixed(query.frontdoor, 6), fixed(query.truncated, 6),
      ])} />
    <p className="bn-figure-note">
      The two right-hand columns agree to the last digit, by different routes: the frontdoor formula uses only X, M
      and Y, while the truncated factorisation uses the complete model including the hidden U. Plain conditioning on
      the treatment gives {round(model.queries[0].observational, 6)} and {round(model.queries[1].observational, 6)},
      a gap of {round(model.observationalDifference, 6)} against the causal {round(model.frontdoorDifference, 6)}.
    </p>
  </figure>;
}

/* --------------------------------- §7 · the same units across two worlds */

export function CounterfactualFigure() {
  const { models } = counterfactualPair();
  return <figure className="bn-figure">
    <div className="bn-panels">
      {models.map(model => <Table key={model.name}
        caption={`Model ${model.name}: ${model.assignment}. Each unit has weight one half.`}
        headings={['unit U', 'Y if X = 0', 'Y if X = 1', 'changes?']}
        rows={[
          ...model.rows.map(row => [
            String(row.unit), String(row.outcomeUnderZero), String(row.outcomeUnderOne),
            row.outcomeUnderZero === row.outcomeUnderOne ? 'no' : 'yes',
          ]),
          ['average', fixed(model.averageUnderZero, 1), fixed(model.averageUnderOne, 1), '—'],
        ]} />)}
    </div>
    <p className="bn-figure-note">
      Read down a column for a population average and across a row for one unit's pair of outcomes. Both column
      averages are one half in both models; in model A no unit's outcome moves when X changes, and in model B every
      unit's does.
    </p>
  </figure>;
}

/* ------------------------------------------- §8 · a Markov equivalence family */

export function EquivalenceFigure() {
  const members = [...fixtures.equivalenceClass, fixtures.collider];
  const places = { X: [0, 0], Y: [1, 0], Z: [0.5, 1] };
  return <figure className="bn-figure">
    <div className="bn-panels">
      {members.map(member => <div key={member.name}>
        <p className="bn-panel-title">{member.name}{member.name === 'collider' ? ' (a separate class)' : ''}</p>
        <GraphDrawing maxWidth={320} rowGap={1.8}
          label={`A three-node graph, ${member.name}: ${member.edges.map(edge => edge.join(' → ')).join(', ')}.`}
          nodes={Object.entries(places).map(([id, [col, row]]) => ({ id, col, row, lines: [id] }))}
          edges={member.edges} />
      </div>)}
    </div>
    <p className="bn-figure-note">
      All four share the skeleton X–Z–Y, drawn in the same places so that only the arrowheads differ. The first three
      have no unshielded collider and all say X and Y are independent once Z is given. The collider says the
      opposite: X and Y are independent with nothing observed, and dependence becomes possible once Z is.
    </p>
  </figure>;
}


/* Labs for Reductions, P, NP & Computational Intractability. Inline in the reading flow: no frame, banner
   or visible heading; each lab's question is the lead sentence in the lesson prose and its title survives
   only as the accessible name. Controls sit under the drawing they change. Colour follows the vocabulary
   in IntractabilityFigures.jsx: amber marks your selection, blue the matching, dashed rose a forbidden or
   uncovered connection, and a light neutral fill a true literal. No green or olive. */
import { useState } from 'react';
import { formulaPresets, coverPresets, literalName, formatFormula, parseFormula, evaluateFormula, reduceFormulaToClique, inspectSelection, firstCliqueChoices, isCover, matchingCover } from '../../data/intractability-models.js';
import { fit } from './IntractabilityFigures.jsx';
import './intractability-labs.css';
const name = vertex => String.fromCharCode(65 + vertex);
const names = vertices => vertices.length ? vertices.map(name).join(', ') : '∅';
const truth = value => value ? 'T' : 'F';

function FormulaEditor({
  clauses,
  onApply
}) {
  const [draft, setDraft] = useState(formatFormula(clauses));
  const [error, setError] = useState('');
  function apply(text) {
    try {
      const value = parseFormula(text);
      onApply(value);
      setDraft(text);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  return <details className="intract-edit"><summary>Change the formula</summary>
    <p>One clause per line; 1 means x1, −1 means not x1. Use 1–3 clauses and 1–3 literals per clause, drawn from ±1, ±2, ±3. Whitespace separates literals. Repeated occurrences stay distinct. Changes apply only on Apply formula.</p>
    <label>Clause draft<textarea aria-label="Clause draft" value={draft} maxLength={300} rows={3} onChange={event => setDraft(event.target.value)} /></label>
    <div className="intract-controls"><button onClick={() => apply(draft)}>Apply formula</button>
      <button onClick={() => apply(formatFormula(formulaPresets.satisfiable))}>Default formula</button>
      <button onClick={() => apply(formatFormula(formulaPresets.contradictory))}>Contradictory clauses</button>
      <button onClick={() => apply(formatFormula(formulaPresets.repeated))}>Repeated literals</button>
    </div>{error && <p role="alert">{error} Applied formula is unchanged.</p>}
  </details>;
}

export function CertificateLab() {
  const clauses = formulaPresets.satisfiable;
  const [assignment, setAssignment] = useState([false, false, false]);
  const evaluated = evaluateFormula(clauses, assignment);
  return <section className="intract-lab" aria-label="Certificate checker" data-lab="certificate">
    <div className="intract-circuit">{evaluated.rows.map((row, index) => <div className="intract-clause" key={index}>
      <span className="intract-clause-name">C{index + 1}</span>
      <div className="intract-literals">{row.literals.map((literal, i) => <span className={row.values[i] ? 'is-true' : 'is-false'} key={i}>{literalName(literal)}<small>{truth(row.values[i])}</small></span>)}</div>
      <span className="intract-or">OR →</span><strong className={row.satisfied ? 'intract-verdict is-true' : 'intract-verdict is-false'}>{truth(row.satisfied)}</strong>
    </div>)}</div>
    <div className="intract-switches">{assignment.map((value, index) => <button key={index} aria-pressed={value} aria-label={`Toggle x${index + 1}`} onClick={() => setAssignment(assignment.map((old, i) => i === index ? !old : old))}><strong>x{index + 1}</strong><span>{value ? 'True' : 'False'}</span></button>)}
      <button onClick={() => setAssignment([false, false, false])}>Reset</button></div>
    <p className="intract-result" aria-live="polite">AND of all clauses → <strong>{evaluated.satisfied ? 'Accepted certificate' : 'Rejected certificate'}</strong>. {evaluated.satisfied ? 'This assignment proves that a solution exists.' : 'This assignment fails. Other assignments may still work.'}</p>
  </section>;
}

/* Clause groups sit on a circle (clause 1 at the top, 2 lower left, 3 lower right), so every compatibility
   edge is a straight chord that passes no other vertex. */
const CENTER = [170, 165];
const RADIUS = 115;
const GROUP_ANGLE = [-90, 150, 30];
const OFFSETS = [[0], [-16, 16], [-32, 0, 32]];
function occurrencePosition(clause, occurrence, count) {
  // Clause 2 runs counter-clockwise so that every group reads top-to-bottom or left-to-right.
  const offset = OFFSETS[count - 1][occurrence] * (clause === 1 ? -1 : 1);
  const angle = (GROUP_ANGLE[clause] + offset) * Math.PI / 180;
  return [CENTER[0] + RADIUS * Math.cos(angle), CENTER[1] + RADIUS * Math.sin(angle)];
}
const headingPositions = [[170, 16, 'it-mid'], [6, 312, ''], [334, 312, 'it-end']];
function OccurrenceGraph({
  clauses,
  selected
}) {
  const state = inspectSelection(clauses, selected);
  const at = new Map(state.graph.vertices.map(vertex => [vertex.id, occurrencePosition(vertex.clause, vertex.occurrence, clauses[vertex.clause].length)]));
  const chosen = new Set(selected.filter(Boolean));
  return <svg className="it-svg" viewBox="0 0 340 320" style={fit(340)} role="img" aria-label="Literal occurrences grouped by clause; compatibility edges join different clauses without opposite literals">
    {clauses.map((_, clause) => <text key={clause} x={headingPositions[clause][0]} y={headingPositions[clause][1]} className={`it-t14 it-label ${headingPositions[clause][2]}`}>Clause {clause + 1}</text>)}
    {state.graph.edges.map(([from, to]) => {
      const [x1, y1] = at.get(from);
      const [x2, y2] = at.get(to);
      return <line key={`${from}-${to}`} x1={x1} y1={y1} x2={x2} y2={y2} className="it-edge is-faint" />;
    })}
    {state.pairs.map(pair => {
      const [x1, y1] = at.get(pair.first.id);
      const [x2, y2] = at.get(pair.second.id);
      return <line key={`${pair.first.id}-${pair.second.id}`} x1={x1} y1={y1} x2={x2} y2={y2} className={pair.compatible ? 'it-edge is-amber' : 'it-edge is-forbidden'} />;
    })}
    {state.graph.vertices.map(vertex => {
      const [x, y] = at.get(vertex.id);
      return <g key={vertex.id} className={chosen.has(vertex.id) ? 'it-occurrence is-amber' : 'it-occurrence'}>
        <rect x={x - 24} y={y - 16} width="48" height="32" rx="5" />
        <text x={x} y={y + 6} className="it-t16 it-mid it-mono">{literalName(vertex.literal)}</text>
        <title>{`Clause ${vertex.clause + 1}, occurrence ${vertex.occurrence + 1}: ${literalName(vertex.literal)}`}</title>
      </g>;
    })}
  </svg>;
}
export function ReductionLab() {
  const [clauses, setClauses] = useState(formulaPresets.satisfiable);
  const [selected, setSelected] = useState([null, null, null]);
  const result = inspectSelection(clauses, selected);
  const [oracle, setOracle] = useState(undefined);
  function apply(value) {
    setClauses(value);
    setSelected(value.map(() => null));
    setOracle(undefined);
  }
  const conflict = result.pairs.find(pair => !pair.compatible);
  const graph = reduceFormulaToClique(clauses);
  return <section className="intract-lab" aria-label="SAT to clique reduction" data-lab="reduction">
    <OccurrenceGraph clauses={clauses} selected={selected} />
    <div className="intract-choice-columns">{clauses.map((clause, c) => <fieldset key={c}><legend>Clause {c + 1}</legend>{clause.map((literal, occurrence) => <button key={occurrence} aria-label={`Clause ${c + 1}, occurrence ${occurrence + 1}: ${literalName(literal)}`} aria-pressed={selected[c] === `${c}:${occurrence}`} onClick={() => setSelected(selected.map((id, index) => index === c ? `${c}:${occurrence}` : id))}>{literalName(literal)}</button>)}</fieldset>)}</div>
    <p className="intract-result" aria-live="polite">Target: {graph.target} mutually connected vertices. {result.clique ? `Valid clique → recovered assignment ${result.assignment.map(truth).join(', ')} for x1, x2, x3. Every clause is true.` : conflict ? `${literalName(conflict.first.literal)} in clause ${conflict.first.clause + 1} and ${literalName(conflict.second.literal)} in clause ${conflict.second.clause + 1} contradict, so no edge joins them: this selection is not a clique. It does not settle whether a different selection works.` : 'Choose one occurrence in every clause.'}</p>
    <div className="intract-controls"><button onClick={() => {
        setSelected(clauses.map(() => null));
        setOracle(undefined);
      }}>Clear choices</button><button onClick={() => {
        const answer = firstCliqueChoices(clauses);
        setOracle(answer);
        if (answer !== null) setSelected(answer);
      }}>Search this tiny graph</button></div>
    {oracle !== undefined && <p role="status">{oracle === null ? 'Exhaustive finite search found no target clique; this formula is unsatisfiable.' : 'Exhaustive finite search found the displayed clique.'} This bounded search is not an efficient general clique algorithm.</p>}
    <FormulaEditor clauses={clauses} onApply={apply} />
  </section>;
}

const coverPositions = [[50, 46], [160, 26], [275, 62], [270, 172], [160, 210], [50, 172]];
export function CoverMatchingLab() {
  const edges = coverPresets.trianglePath;
  const [selected, setSelected] = useState([]);
  const approximation = matchingCover(edges);
  const valid = isCover(edges, selected);
  const uncovered = edges.filter(([u, v]) => !selected.includes(u) && !selected.includes(v)).length;
  const lower = approximation.matching.length;
  return <section className="intract-lab" aria-label="Vertex cover with a matching lower bound" data-lab="cover">
    <svg className="it-svg" viewBox="0 0 325 240" style={fit(325)} role="img" aria-label="Six vertices A to F; blue edges are the disjoint matching; dashed rose edges are not yet covered by your selection">
      {edges.map(([u, v], index) => {
        const covered = selected.includes(u) || selected.includes(v);
        const matching = approximation.matching.includes(index);
        const className = matching ? `it-edge is-blue${covered ? '' : ' is-dashed'}` : covered ? 'it-edge' : 'it-edge is-forbidden';
        return <line key={`${u}-${v}`} x1={coverPositions[u][0]} y1={coverPositions[u][1]} x2={coverPositions[v][0]} y2={coverPositions[v][1]} className={className} />;
      })}
      {coverPositions.map(([x, y], vertex) => <g key={vertex} className={selected.includes(vertex) ? 'it-vertex is-amber' : 'it-vertex'}><circle cx={x} cy={y} r="21" /><text x={x} y={y + 7} className="it-t20 it-mid">{name(vertex)}</text><title>{name(vertex)}: {selected.includes(vertex) ? 'selected' : 'not selected'}</title></g>)}
    </svg>
    <div className="intract-controls">{coverPositions.map((_, vertex) => <button key={vertex} aria-label={`Toggle vertex ${name(vertex)}`} aria-pressed={selected.includes(vertex)} onClick={() => setSelected(selected.includes(vertex) ? selected.filter(value => value !== vertex) : [...selected, vertex].sort())}>{name(vertex)}</button>)}</div>
    <div className="intract-controls"><button onClick={() => setSelected([...approximation.selected].sort())}>Use matching endpoints</button><button onClick={() => setSelected([])}>Clear</button></div>
    <p className="intract-result" aria-live="polite">Selected {names(selected)} ({selected.length}). {valid ? `Every edge is covered, so OPT ≤ ${selected.length}.` : `${uncovered} edge${uncovered === 1 ? '' : 's'} still uncovered: not yet a cover.`} The {lower} blue matching edges share no endpoint, so {lower} ≤ OPT.</p>
  </section>;
}

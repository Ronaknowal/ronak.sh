import { GraphDrawing } from './BayesNetShared.jsx';
import './bayesnet-intuition.css';

/* Two inline figures for the deeper sections: the graph each do-calculus rule
   tests, and one junction-tree message. Drawn with the lesson's shared graph
   primitive: amber marks a variable fixed by an action, and a cut arrow is amber,
   dashed and crossed. */

const RULES = [
  {
    title: 'Rule 1: can an observation be dropped?',
    places: { X: [0.5, 0], Y: [0, 1], Z: [1, 1] },
    edges: [['X', 'Y'], ['X', 'Z']],
    cut: [],
    fixedNode: 'X',
    label: 'X points to Y and to Z. X is fixed by an action, which blocks the fork Y–X–Z.',
    before: 'Original model: X → Y and X → Z. No arrow enters X, so nothing is cut. Given X, the fork Y ← X → Z is blocked.',
    result: 'P(y | do(x), z) = P(y | do(x))',
    after: 'Observing a second consequence of the already fixed X adds nothing about Y in this model.',
  },
  {
    title: 'Rule 2: can an action become an observation?',
    places: { X: [0, 0], Y: [1, 0] },
    edges: [['X', 'Y']],
    cut: ['X>Y'],
    label: 'The only arrow, X to Y, is cut for the rule 2 test, leaving X and Y unconnected.',
    before: 'Original model: X → Y only. For this test, cut the arrow leaving X. No route between X and Y remains.',
    result: 'P(y | do(x)) = P(y | x)',
    after: 'The cut is a test for exchanging the two expressions; it does not claim the effect of X on Y vanishes. A hidden common cause would leave a route and break the argument.',
  },
  {
    title: 'Rule 3: can an extra action be dropped?',
    places: { Z: [0, 0], X: [0.5, 0], Y: [1, 0] },
    edges: [['Z', 'X'], ['X', 'Y']],
    cut: ['Z>X'],
    fixedNode: 'X',
    label: 'Z points to X and X points to Y. Fixing X cuts the arrow from Z into X, so Z is separated from Y.',
    before: 'Original model: Z → X → Y. Fixing X cuts Z → X. No arrow enters Z and no W is observed, so Z is separated from Y.',
    result: 'P(y | do(x), do(z)) = P(y | do(x))',
    after: 'Once X is fixed, changing the variable that used to set X cannot travel through the replaced mechanism.',
  },
];

export function DoCalculusSurgeryFigure() {
  return <figure className="bn-figure" data-concept="do-calculus-graph-surgery">
    <div className="bn-panels">
      {RULES.map(rule => <div key={rule.title}>
        <p className="bn-panel-title">{rule.title}</p>
        <GraphDrawing maxWidth={360} rowGap={2} label={rule.label}
          edges={rule.edges} edgeStyle={Object.fromEntries(rule.cut.map(key => [key, 'cut']))}
          nodes={Object.entries(rule.places).map(([id, [col, row]]) => ({
            id, col, row, lines: id === rule.fixedNode ? [id, 'fixed'] : [id],
            style: id === rule.fixedNode ? 'focus' : 'plain',
          }))} />
        <p className="bn-panel-note">{rule.before}</p>
        <p className="bn-intuition-result">{rule.result}</p>
        <p className="bn-panel-note">{rule.after}</p>
      </div>)}
    </div>
  </figure>;
}

export function JunctionMessageFigure() {
  const left = [[2, 1], [1, 3]];
  const right = [[4, 1], [1, 2]];
  const message = [0, 1].map(b => left[0][b] + left[1][b]);
  const marginal = [0, 1].map(c => message.reduce((sum, weight, b) => sum + weight * right[b][c], 0));
  return <figure className="bn-figure" data-concept="junction-tree-separator-message">
    <p className="bn-figure-note">The model: P(A, B, C) is proportional to φ(A, B) ψ(B, C), with both factors
      unnormalised. The clusters {'{A, B}'} and {'{B, C}'} share only B, so their separator is {'{B}'}.</p>
    <div className="bn-message-stages">
      <section><p className="bn-panel-title">Left cluster {'{A, B}'}</p><p className="bn-panel-note">Rows are A; columns are B.</p>
        <table><caption>Factor φ</caption><thead><tr><th>A \ B</th><th>0</th><th>1</th></tr></thead><tbody>{left.map((row, a) => <tr key={a}><th>{a}</th>{row.map((value, b) => <td key={b}>{value}</td>)}</tr>)}</tbody></table>
      </section>
      <section className="bn-message-separator"><p className="bn-panel-title">Message: a function of B →</p>
        <p className="bn-panel-note">Sum out A separately for each B.</p>
        <p className="bn-panel-note">B=0: 2+1 = <b>{message[0]}</b><br />B=1: 1+3 = <b>{message[1]}</b></p>
        <p className="bn-panel-note">Keep both entries. A single total of 7 would erase which B was supported.</p></section>
      <section><p className="bn-panel-title">Right cluster {'{B, C}'}</p><p className="bn-panel-note">Rows are B; columns are C.</p>
        <table><caption>Factor ψ</caption><thead><tr><th>B \ C</th><th>0</th><th>1</th></tr></thead><tbody>{right.map((row, b) => <tr key={b}><th>{b}</th>{row.map((value, c) => <td key={c}>{value}</td>)}</tr>)}</tbody></table>
      </section>
    </div>
    <p className="bn-figure-note">At the receiving cluster, multiply each B row by its incoming message, then sum B:
      C=0: 3·4+4·1 = <strong>{marginal[0]}</strong>; C=1: 3·1+4·2 = <strong>{marginal[1]}</strong>.
      The total mass is {marginal[0] + marginal[1]}, so P(C=1) = 11/27 ≈ {(marginal[1] / (marginal[0] + marginal[1])).toFixed(6)}.</p>
  </figure>;
}

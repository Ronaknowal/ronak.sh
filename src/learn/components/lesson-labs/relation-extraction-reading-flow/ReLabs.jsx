import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, L, R, T, fixed, ink } from './ReShared.jsx';
import { wide } from './ReFigures.jsx';
import { edits, factKey, labelRelation, listPairs, listRelations, predictedFacts, rightFacts, scoreFacts, scoreText, spanText, startList, wordings } from '../../../data/relation-extraction-model.js';
import { labScores } from '../../../data/relation-extraction-results.js';

/* Labs of the relation extraction lesson. */

const fillIn = (text, names) => text.replace(/\{(\w)\}/g, (_, s) => names[s]);
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Lab A: saved scores of one trained model. */
export function ReadingLab() {
  const [at, setAt] = useState(0), [which, setWhich] = useState('new'), [wanted, setPair] = useState('AC');
  const s = labScores.sentences[at], names = labScores.names[which], pairs = Object.keys(s.scores[which]);
  const pair = pairs.includes(wanted) ? wanted : pairs[0], [first, second] = pair, scores = Object.entries(s.scores[which][pair]);
  const said = s.said.filter(([a, , b]) => a + b === pair).map(f => f[1]), given = scores.filter(([, p]) => p >= labScores.cut).map(([r]) => r);
  const known = which === 'known' ? labScores.known.filter(([a, , b]) => a + b === pair).map(f => f[1]) : [];
  const list = r => (r.length ? r.join(' and ') : 'none');
  return <FlowLab id="relx-reading-lab" label="Does the answer change with the pair, the names or the words?">
    <p className="relx-sentence">{s.text.split(/(\{\w\})/).map((part, i) => { const id = part.match(/^\{(\w)\}$/)?.[1]; return id ? <span key={i} data-role={id === first ? 'first' : id === second ? 'second' : undefined}>{names[id]}{id === first ? <small> first</small> : id === second ? <small> second</small> : null}</span> : part; })}</p>
    <Canvas label={`Scores: ${scores.map(([r, p]) => `${r} ${fixed(p, 2)}`).join(', ')}. Cut-off ${fixed(labScores.cut, 2)}.`} height={18 + scores.length * 24} max={300}>
      {E => { const x0 = 66, w = E - x0 - 34, c = x0 + labScores.cut * w; return <g>
        {scores.map(([r, p], i) => { const y = 16 + i * 24, on = p >= labScores.cut; return <g key={r}><T x={62} y={y + 12} a="end" c={on ? ink.relation : ink.neutral} b={on}>{r}</T>
          <R x={x0} y={y + 1} w={w} h={15} r={0} c={ink.axis} sw={1} /><R x={x0} y={y + 1} w={Math.max(1, p * w)} h={15} r={0} c={ink.relation} fill={ink.relation} o={on ? 0.7 : 0.25} />
          <T x={E - 2} y={y + 12} a="end" c={ink.text}>{fixed(p, 2)}</T></g>; })}
        <T x={c} y={10} c={ink.muted}>cut-off</T><L plain c={ink.text} dash="3 3" p={[[c, 13], [c, 16 + scores.length * 24]]} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <label className="relx-pick">Sentence <select value={at} onChange={e => setAt(Number(e.target.value))}>{labScores.sentences.map((x, i) => <option key={i} value={i}>{fillIn(x.text, names)}</option>)}</select></label>
      <label className="relx-pick">Names <select value={which} onChange={e => setWhich(e.target.value)}><option value="new">new to the model</option><option value="known">known from training</option></select></label>
      <label className="relx-pick">First and second name <select value={pair} onChange={e => setPair(e.target.value)}>{pairs.map(x => <option key={x} value={x}>{names[x[0]]} → {names[x[1]]}</option>)}</select></label>
    </FlowControls>
    <FlowReadout>The model answers <strong>{list(given)}</strong>. The sentence states {list(said)}{given.join() === said.join() ? ', so this is right.' : ', so this is wrong.'} {known.length ? <>In training, every fact about this pair was {known[0]}.</> : which === 'known' ? 'The model knows both names, but never saw them as a pair with a fact.' : 'The model has never seen this pair.'}</FlowReadout>
  </FlowLab>;
}

/** Lab B: labels from a list, computed in the page. Each tick stands in the heading of its own pair. */
export function ListLab() {
  const relation = 'born_in', [list, setList] = useState(new Set(startList)), [keep, setKeep] = useState(false);
  const flip = k => setList(old => { const next = new Set(old); if (!next.delete(k)) next.add(k); return next; });
  const x = labelRelation(relation, list, keep), verb = w => wordings[w][0].slice(2, -2);
  return <FlowLab id="relx-list-lab" label="What do a missing fact and an extra fact do to the labels?">
    <FlowReadout>Share with the label: {Object.entries(x.shares).map(([w, [n, m]], i) => <span key={w}>{i ? '; ' : ''}{verb(w)} {n} of {m}</span>)}.</FlowReadout>
    <label className="relx-pick">Labels go to <select value={keep ? 'best' : 'all'} onChange={e => setKeep(e.target.value === 'best')}><option value="all">every sentence of a listed pair</option><option value="best">only its best sentence</option></select></label>
    <FlowReadout><strong>{x.given ? `Wrong: ${x.wrong} of ${count(x.given, 'label')}.` : 'No label.'}</strong> Missed: {x.missed} of {x.stated}.</FlowReadout>
    <div className="relx-pairs">{listPairs.map((p, i) => p.kind === listRelations[relation] && <div key={i}>
      <label className="relx-tick"><input type="checkbox" checked={list.has(factKey(i, relation))} onChange={() => flip(factKey(i, relation))} /> <span>{p.a}, {p.b}</span></label>
      <ul>{x.rows.filter(r => r.pair === i).map(r => { const bad = r.label !== null && Boolean(r.label) !== r.says; return <li key={r.w}><span>{verb(r.w)}</span> <strong data-bad={bad || undefined}>{r.label === null ? 'set aside' : r.label ? (r.says ? 'right' : 'wrong') : r.says ? 'missed' : 'no label'}</strong></li>; })}</ul></div>)}</div>
  </FlowLab>;
}

/** Lab C: two match rules, computed in the page. */
export function MatchLab() {
  const [state, setState] = useState(rightFacts.map(() => new Set())), [at, setAt] = useState(1);
  const flip = e => setState(old => old.map((s, i) => { if (i !== at) return s; const next = new Set(s); if (!next.delete(e)) next.add(e); return next; }));
  const given = predictedFacts(state), rules = [['boundaries', false], ['strict', true]].map(([name, strict]) => [name, scoreFacts(rightFacts, given, strict)]);
  const say = ([a, r, b]) => `${spanText(a)} (${a[2]}), ${r}, ${spanText(b)} (${b[2]})`;
  const chosen = predictedFacts(rightFacts.map((_, j) => (j === at ? state[at] : new Set(['removed']))));
  return <FlowLab id="relx-match-lab" label="Which mistake does each rule notice?">
    <p className="relx-sentence">{scoreText}</p>
    <label className="relx-pick">Fact <select value={at} onChange={e => setAt(Number(e.target.value))}>{rightFacts.map((f, i) => <option key={i} value={i}>{spanText(f[0])}, {f[1]}, {spanText(f[2])}{state[i].size ? ' (changed)' : ''}</option>)}</select></label>
    <div className="flow-choice" role="group" aria-label="Change this fact"><span className="flow-choice-label">Change this fact</span>
      {edits.map(([k, text]) => <button key={k} type="button" aria-pressed={state[at].has(k)} disabled={k !== 'removed' && state[at].has('removed')} onClick={() => flip(k)}>{text}</button>)}
      <button type="button" onClick={() => setState(rightFacts.map(() => new Set()))}>Start again</button></div>
    <FlowReadout><span className="relx-rule">Given: {chosen.length ? `${say(chosen[0])}${chosen.length > 1 ? ', given twice' : ''}` : 'left out'}.</span>{rules.map(([name, s]) => <span key={name} className="relx-rule"><strong>{name}:</strong> {s.hits} of {s.given} right, {s.hits} of {s.stated} found, F1 {fixed(s.f1, 2)}. </span>)}</FlowReadout>
  </FlowLab>;
}

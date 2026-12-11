import { useState } from 'react';
import { ADJ, CHUNKS, GRAPH, LEAF_REPORTS, QUESTIONS, ROOT_REPORTS, chunkSearch, covered, globalSearch, hierarchy, localSearch, modularity, reports, runAgent, words } from '../../data/graphrag-models.js';
import { Controls, Figure, Graph, Range, Select, Table, fmt } from './GraphRagShared.jsx';
import { EntityGraph } from './GraphRagGraph.jsx';
import { AMBER, MUTED, ORG, PERSON, SHORT_Q } from './GraphRagFigures.jsx';

// A community takes the colour of the first anchor entity it contains, so a group keeps
// its colour while the resolution changes and only a split introduces a new colour.
const ANCHORS = [['Globex', '#6daeff'], ['Finco', '#ffc266'], ['Tarn Grid', '#5fd3e6'],
  ['Acme Corp', '#b39cff'], ['Waystone', '#ff91b4'], ['Helios Labs', '#ff7a6e']];
export function communityColours(parts) {
  const used = new Set();
  return parts.map(p => {
    const hit = ANCHORS.find(([a, c]) => p.includes(a) && !used.has(c));
    const colour = hit ? hit[1] : MUTED;
    used.add(colour);
    return colour;
  });
}
const OUTSIDE = GRAPH.entities.map(e => e.title).filter(n => !(n in ADJ));

/** Section 3: resolution and hierarchy level on the lesson's graph. */
export function GrCommunityLab() {
  const [gamma, setGamma] = useState(1);
  const [level, setLevel] = useState('0');
  const levels = hierarchy(ADJ, gamma, 4);
  const shown = Math.min(Number(level), levels.length - 1);
  const parts = levels[shown];
  const colours = communityColours(parts);
  const index = name => parts.findIndex(p => p.includes(name));
  const qGamma = modularity(ADJ, parts, gamma), qOne = modularity(ADJ, parts, 1);
  const list = reports(GRAPH, parts, shown);
  return <Figure id="community-lab" caption="Fill and outline show community membership; dimmed arrows cross between communities. Grey dashed entities are outside the largest connected component and are not clustered, as in GraphRAG's default.">
    <EntityGraph label={`Communities at resolution ${gamma}, level ${shown}`}
      nodeTone={name => {
        const i = index(name);
        if (i < 0) return { stroke: MUTED, dashed: true };
        return { stroke: colours[i], fill: `${colours[i]}33`, width: 2 };
      }}
      edgeTone={r => {
        const a = index(r.source), b = index(r.target);
        return a >= 0 && a === b ? { tone: colours[a] } : { tone: MUTED, dim: true };
      }} />
    <Controls reset={() => { setGamma(1); setLevel('0'); }}>
      <Range label="Resolution γ" value={gamma} min={0.25} max={2.5} step={0.25} onChange={setGamma} display={v => v.toFixed(2)} />
      <Select label="Hierarchy level" value={level} options={[['0', 'Level 0'], ['1', 'Level 1']]} onChange={setLevel} />
    </Controls>
    <p className="gr-readout" aria-live="polite">
      <strong>{parts.length}</strong> {parts.length === 1 ? 'community' : 'communities'} of sizes {parts.map(p => p.length).join(', ')}.
      {' '}Modularity at this γ: <span className="gr-number">{fmt(qGamma)}</span>; the same partition scored at γ = 1: <span className="gr-number">{fmt(qOne)}</span>.
      {Number(level) > 0 && levels.length === 1 && ' No community is larger than 4, so level 1 is the same as level 0.'}
    </p>
    <ul className="gr-list">
      {list.map((r, i) => <li key={r.id}><span className="gr-swatch" style={{ background: colours[i] }} />{r.text}</li>)}
      <li><span className="gr-swatch" style={{ background: 'transparent', borderColor: MUTED }} />Not clustered: {OUTSIDE.join(', ')}.</li>
    </ul>
  </Figure>;
}

const SECTIONS = [['community', 'Community reports', '#b39cff'], ['local', 'Entities and relationships', ORG], ['text_units', 'Text units', AMBER]];

/** Section 5: what local search puts into one context window. */
export function GrLocalLab() {
  const [qid, setQid] = useState('founder');
  const [budget, setBudget] = useState(100);
  const q = QUESTIONS.find(x => x.id === qid);
  const ctx = localSearch(GRAPH, LEAF_REPORTS, q.text, budget);
  const rows = [...ctx.community, ...ctx.local, ...ctx.text_units];
  const hits = covered(GRAPH, q, rows);
  const chunkHits = covered(GRAPH, q, chunkSearch(GRAPH, q.text, budget));
  const chosen = new Set(ctx.entities);
  const contextText = rows.join(' ');
  const usedPhrases = new Set(GRAPH.relationships.filter(r => contextText.includes(r.phrase)).map(r => r.phrase));
  const evidenceText = Object.values(q.evidence);
  const isEvidence = row => evidenceText.some(s => row.includes(s)) || GRAPH.relationships.some(r => evidenceText.some(s => r.sources.includes(s)) && row.includes(r.phrase));
  const allowed = ctx.budgets;
  return <Figure id="local-lab" caption="White outlines mark the three entities whose descriptions best match the question. Amber arrows are relationships that made it into the context; dimmed ones did not fit or are not connected to a chosen entity. The bar shows each section's share of the budget and how many words it used.">
    <EntityGraph label={`Local search context for: ${q.text}`}
      nodeTone={name => (chosen.has(name) ? { stroke: '#ffffff', width: 3, fill: '#ffffff22' } : { stroke: MUTED, dim: !GRAPH.relationships.some(r => usedPhrases.has(r.phrase) && (r.source === name || r.target === name)) })}
      edgeTone={r => (usedPhrases.has(r.phrase) ? { tone: AMBER, width: 2.5 } : { tone: MUTED, dim: true })} />
    <Graph label="Context budget by section" width={720} height={86} narrow={{ width: 380, height: 150 }}>
      {narrow => {
        const span = narrow ? 360 : 700;
        let x = 10;
        return <g>{SECTIONS.map(([key, name, tone], i) => {
          const share = allowed[key === 'text_units' ? 'text' : key];
          const used = ctx[key].reduce((s, r) => s + words(r), 0);
          const w = span * share / budget;
          const g = <g key={key}>
            <rect x={x} y={narrow ? 12 + i * 44 : 12} width={narrow ? span * share / budget : w} height="18" fill="none" stroke={tone} />
            <rect x={x} y={narrow ? 12 + i * 44 : 12} width={(narrow ? span * share / budget : w) * used / Math.max(share, 1)} height="18" fill={`${tone}88`} />
            <text x={narrow ? 10 : x + 2} y={narrow ? 48 + i * 44 : 52} fill={tone}>{narrow ? `${name}: ${used} of ${share}` : `${used}/${share}`}</text>
            {!narrow && <text x={x + 2} y="72" fill="#bfc2cf">{name.split(' ')[0].toLowerCase()}</text>}
          </g>;
          if (!narrow) x += w;
          return g;
        })}</g>;
      }}
    </Graph>
    <Controls reset={() => { setQid('founder'); setBudget(100); }}>
      <Select label="Question" value={qid} options={QUESTIONS.map(x => [x.id, SHORT_Q[x.id]])} onChange={setQid} />
      <Range label="Context budget (words)" value={budget} min={40} max={200} step={10} onChange={setBudget} />
    </Controls>
    <p className="gr-readout" aria-live="polite">
      “{q.text}” Chosen entities: {ctx.entities.join(', ')}. Local search holds <strong>{hits.length} of {Object.keys(q.evidence).length}</strong> evidence text units;
      {' '}chunk search with the same {budget}-word budget holds {chunkHits.length}.
    </p>
    <div className="gr-context">
      {SECTIONS.map(([key, name]) => <section key={key}>
        <p>{name} ({ctx[key].reduce((s, r) => s + words(r), 0)} words)</p>
        {ctx[key].length ? <ul>{ctx[key].map((r, i) => <li key={i} className={isEvidence(r) ? 'gr-hit' : undefined}>{r}{isEvidence(r) ? ' (evidence)' : ''}</li>)}</ul> : <ul><li>nothing fits</li></ul>}
      </section>)}
    </div>
  </Figure>;
}

const VERDICT = { correct: [ORG, 'correct'], ambiguous: ['#b39cff', 'ambiguous'], incorrect: [PERSON, 'incorrect'] };
const POLICIES = [['grade-stop', 'Check, stop early'], ['grade-all', 'Check, every step'], ['nocheck', 'No check']];
const AGENT_QUESTIONS = QUESTIONS.filter(q => q.kind !== 'aggregation');

/** Section 8: the scripted agent loop, step by step. */
export function GrAgentLab() {
  const [qid, setQid] = useState('founder');
  const [steps, setSteps] = useState(4);
  const [policy, setPolicy] = useState('grade-stop');
  const q = AGENT_QUESTIONS.find(x => x.id === qid);
  const r = runAgent(q.text, steps, policy !== 'grade-all', policy !== 'nocheck');
  const action = t => (t.verdict === 'correct' ? (t.answer ? `answer: ${t.answer}` : 'already answered') : t.verdict === 'ambiguous' ? 'keep, retrieve again' : 'discard, retrieve again');
  const correctAnswer = { single: 'Ruth Adeyemi', founder: 'Bob Ellis', lender: 'Northbank', auditor: 'Ledgerline' }[qid];
  const final = r.answered ? r.answers[r.answers.length - 1] : null;
  return <Figure id="agent-lab" caption="Each row is one pass of the loop: the query it sent, the best text unit it had not yet seen, the grader's verdict and the action taken. Blue marks correct, violet ambiguous and rose incorrect.">
    <Graph label={`Agent trace for: ${q.text}`} width={720} height={40 + r.trace.length * 40} narrow={{ width: 380, height: 40 + r.trace.length * 64 }}>
      {narrow => <g>
        <text x="8" y="22">plan: {r.plan.map((p, i) => `${i + 1}) ${p}`).join('  ')}</text>
        {r.trace.map((t, i) => {
          const [tone, name] = VERDICT[t.verdict];
          const y = narrow ? 52 + i * 64 : 54 + i * 40;
          return <g key={i} data-gr-step={t.step}>
            <text x="8" y={y}>{t.step}</text>
            <text x="34" y={y} className="gr-mono">{t.query}</text>
            <rect x={narrow ? 30 : 290} y={(narrow ? y + 10 : y - 17)} width="48" height="24" fill="#1b1d24" stroke={MUTED} />
            <text x={(narrow ? 30 : 290) + 24} y={(narrow ? y + 27 : y)} textAnchor="middle">{t.chunk}</text>
            <rect x={narrow ? 86 : 350} y={(narrow ? y + 10 : y - 17)} width="96" height="24" fill="#1b1d24" stroke={tone} strokeDasharray={t.verdict === 'ambiguous' ? '5 4' : undefined} />
            <text x={(narrow ? 86 : 350) + 48} y={(narrow ? y + 27 : y)} textAnchor="middle" fill={tone}>{name}</text>
            <text x={narrow ? 192 : 458} y={(narrow ? y + 27 : y)} fill={t.verdict === 'correct' && t.answer ? AMBER : '#bfc2cf'}>{action(t)}</text>
          </g>;
        })}
      </g>}
    </Graph>
    <Controls reset={() => { setQid('founder'); setSteps(4); setPolicy('grade-stop'); }}>
      <Select label="Question" value={qid} options={AGENT_QUESTIONS.map(x => [x.id, SHORT_Q[x.id]])} onChange={setQid} />
      <Range label="Step budget" value={steps} min={1} max={6} onChange={setSteps} />
      <Select label="Policy" value={policy} options={POLICIES} onChange={setPolicy} />
    </Controls>
    <p className="gr-readout" aria-live="polite">
      “{q.text}” {r.answered
        ? <>Final answer <strong>{final}</strong>{final === correctAnswer ? ', which the corpus supports' : `, which is wrong: the corpus says ${correctAnswer}`}.</>
        : <>No answer: {r.answers.length} of {r.plan.length} sub-questions answered when the {steps}-step budget ran out.</>}
      {' '}Steps used: {r.trace.length} of {steps}. Kept {r.kept.length ? r.kept.join(', ') : 'nothing'} ({r.contextWords} words); the grader read {r.readWords} words.
    </p>
  </Figure>;
}

const BUDGETS = Array.from({ length: 19 }, (_, i) => 20 + i * 10);
function smallest(build, q) {
  const b = BUDGETS.find(x => covered(GRAPH, q, build(x)).length === Object.keys(q.evidence).length);
  return b === undefined ? 'more than 200' : String(b);
}
/** Section 7: the comparison evaluate.py prints, recomputed from the same model. */
export function GrEvaluation() {
  const rows = QUESTIONS.map(q => {
    const local = b => { const c = localSearch(GRAPH, LEAF_REPORTS, q.text, b); return [...c.community, ...c.local, ...c.text_units]; };
    const agent = runAgent(q.text, 4, true, true);
    const found = covered(GRAPH, q, agent.kept.map(c => CHUNKS[c]));
    return [q.text, q.kind, smallest(b => chunkSearch(GRAPH, q.text, b), q), smallest(local, q),
      smallest(b => globalSearch(ROOT_REPORTS, q.text, b).context, q),
      `${found.length} of ${Object.keys(q.evidence).length} evidence, ${agent.trace.length} ${agent.trace.length === 1 ? 'step' : 'steps'}${agent.answered ? '' : ', no answer'}`];
  });
  return <Table label="Smallest context, in words, holding all the evidence for each question" headers={['Question', 'Kind', 'Chunk search', 'Local search', 'Global search', 'Agent loop, 4 steps']} rows={rows} />;
}

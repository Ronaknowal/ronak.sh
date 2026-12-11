import { useState } from 'react';
import { CHUNKS, GRAPH, QUESTIONS, ROOT_REPORTS, TfIdf, chunkSearch, findMentions, globalSearch, sentences, words } from '../../data/graphrag-models.js';
import { Arrow, Controls, Figure, Graph, Select, fmt } from './GraphRagShared.jsx';
import { EntityGraph, RELATIONS } from './GraphRagGraph.jsx';

export const ORG = '#6daeff', PERSON = '#ff91b4', AMBER = '#ffc266', MUTED = '#9da2b3';
const typeOf = name => GRAPH.entities.find(e => e.title === name)?.type;
const INDEX = new TfIdf(CHUNKS);
export const SHORT_Q = { single: 'Tarn Grid CEO', founder: 'Acme founder', lender: 'Helios lender', loans: 'All loans', auditor: 'Finco auditor' };
const questionOptions = QUESTIONS.map(q => [q.id, SHORT_Q[q.id]]);

/** Section 1: every text unit ranked by similarity to one question. */
export function GrChunkRanking() {
  const [qid, setQid] = useState('founder');
  const q = QUESTIONS.find(x => x.id === qid);
  const ranked = INDEX.rank(q.text);
  const kept = chunkSearch(GRAPH, q.text, 40).length;
  const ranks = Object.keys(q.evidence).map(c => [c, ranked.findIndex(([id]) => id === c) + 1]);
  return <Figure id="chunk-ranking" caption="Bars show the TF-IDF cosine similarity between the question and each text unit, on a fixed 0 to 0.75 scale. Amber bars are the text units that hold the evidence. The dashed line marks where a 40-word context ends when whole text units are taken in rank order.">
    <Graph label={`Eighteen text units ranked by similarity to: ${q.text}`} width={720} height={44 + 18 * 24 + 24} narrow={{ width: 380, height: 44 + 18 * 24 + 24 }}>
      {narrow => {
        const x0 = narrow ? 78 : 92, span = narrow ? 190 : 470;
        return <g>
          <text x="4" y="20">rank · text unit · similarity</text>
          {ranked.map(([c, s], i) => {
            const y = 44 + i * 24 + (i >= kept ? 24 : 0);
            const ev = c in q.evidence;
            const len = Math.max(1, span * s / 0.75);
            return <g key={c} data-gr-row={c}>
              <text x="26" y={y + 5} textAnchor="end">{i + 1}</text>
              <text x="34" y={y + 5} fill={ev ? AMBER : '#e4e7ef'}>{c}</text>
              <rect x={x0} y={y - 8} width={len} height="16" fill={ev ? AMBER : '#5b6072'} />
              <text x={x0 + len + 6} y={y + 5}>{s.toFixed(3)}</text>
              {ev && <text x={x0 + len + 54} y={y + 5} fill={AMBER}>evidence</text>}
            </g>;
          })}
          <line x1="4" x2={narrow ? 376 : 716} y1={44 + kept * 24 + 0} y2={44 + kept * 24 + 0} stroke={AMBER} strokeDasharray="6 5" />
          <text x={narrow ? 376 : 716} y={44 + kept * 24 + 16} textAnchor="end" fill={AMBER}>40-word context ends</text>
        </g>;
      }}
    </Graph>
    <Controls>
      <Select label="Question" value={qid} options={questionOptions} onChange={setQid} />
    </Controls>
    <p className="gr-readout" aria-live="polite">
      “{q.text}” Evidence ranks: {ranks.map(([c, r], i) => <span key={c}>{i ? '; ' : ''}<strong>{c}</strong> at rank {r}</span>)}. A 40-word context holds ranks 1–{kept}, so it contains {ranks.filter(([, r]) => r <= kept).length} of {ranks.length} evidence text units.
    </p>
    <ul className="gr-list">
      {Object.entries(q.evidence).map(([c, s]) => <li key={c}><span className="gr-tag">{c}</span> {CHUNKS[c]}</li>)}
    </ul>
  </Figure>;
}

/** Section 2: one text unit traced from sentences to slots to relationship instances. */
export function GrExtractionTrace() {
  const chunk = 'c04';
  const rows = sentences(CHUNKS[chunk]).map(s => {
    const [slotted, names] = findMentions(s);
    return { s, slotted, names };
  });
  const rels = RELATIONS.filter(r => r.text_units.includes(chunk));
  return <Figure id="extraction" caption="Text unit c04 has two sentences. Each entity mention becomes a numbered slot, a sentence pattern reads the slotted sentence, and each match becomes a directed relationship instance that remembers its text unit.">
    {rows.map((row, i) => <div className="gr-pipe-row" key={i}>
      <p>Sentence {i + 1}</p>
      <div className="gr-strip">
        {row.slotted.split(/(<\d+>)/).filter(Boolean).map((part, j) => {
          const m = part.match(/^<(\d+)>$/);
          if (!m) return <span className="gr-word" key={j}>{part.trim()}</span>;
          const name = row.names[+m[1]];
          const tone = typeOf(name) === 'person' ? PERSON : ORG;
          return <span className="gr-slot" style={{ '--gr-tone': tone }} key={j}><small>slot {m[1]}</small><b>{name}</b></span>;
        })}
      </div>
      <p className="gr-pattern">Pattern read: <code>{row.slotted.replace(/2021$/, 'YYYY')}</code></p>
    </div>)}
    <Graph label="Two relationship instances extracted from text unit c04" width={720} height={120} narrow={{ width: 380, height: 200 }}>
      {narrow => {
        const pairs = narrow
          ? rels.map((r, i) => ({ r, a: [70, 40 + i * 100], b: [310, 40 + i * 100] }))
          : rels.map((r, i) => ({ r, a: [90 + i * 360, 50], b: [290 + i * 360, 50] }));
        return <g>{pairs.map(({ r, a, b }) => <g key={r.n}>
          <rect x={a[0] - 64} y={a[1] - 17} width="128" height="34" rx={typeOf(r.source) === 'person' ? 17 : 3} fill="#1b1d24" stroke={typeOf(r.source) === 'person' ? PERSON : ORG} strokeWidth="1.5" />
          <text x={a[0]} y={a[1] + 5} textAnchor="middle">{r.source}</text>
          <rect x={b[0] - 64} y={b[1] - 17} width="128" height="34" rx="3" fill="#1b1d24" stroke={ORG} strokeWidth="1.5" />
          <text x={b[0]} y={b[1] + 5} textAnchor="middle">{r.target}</text>
          <Arrow x1={a[0] + 67} y1={a[1]} x2={b[0] - 67} y2={b[1]} />
          <text x={(a[0] + b[0]) / 2} y={a[1] - 10} textAnchor="middle" fill="#c9ccd6">{r.predicate}</text>
          <text x={(a[0] + b[0]) / 2} y={a[1] + 42} textAnchor="middle" fill="#bfc2cf">from c04</text>
        </g>)}</g>;
      }}
    </Graph>
  </Figure>;
}

/** Section 2: the merged entity graph, nodes shaped and coloured by type. */
export function GrEntityGraph() {
  return <Figure id="entity-graph" caption="Organizations are rectangles outlined in blue; people are rounded and outlined in rose. Each arrow is one merged relationship, pointing from the subject of the sentence to its object; ×2 marks a relationship extracted twice. Ledgerline is dashed because no pattern produced a relationship for it. The numbered list gives each relationship with the text units it came from; narrow screens show only the numbers on the arrows.">
    <EntityGraph label="Entity graph extracted from the eighteen text units"
      nodeTone={name => ({ stroke: typeOf(name) === 'person' ? PERSON : ORG, dashed: name === 'Ledgerline' })} />
    <ol className="gr-list gr-rel-list">
      {RELATIONS.map(r => <li key={r.n}><span className="gr-tag">{r.n}</span> {r.phrase}{' '}<span className="gr-muted">({r.text_units.join(', ')}{r.weight > 1 ? `; weight ${r.weight}` : ''})</span></li>)}
    </ol>
  </Figure>;
}

// Worked modularity example: two triangles joined by one bridge.
const MOD_NODES = { a: [36, 45], b: [36, 145], c: [126, 95], d: [214, 95], e: [304, 45], f: [304, 145] };
const MOD_EDGES = [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['d', 'f'], ['e', 'f']];
const MOD_PARTS = [
  { name: 'Partition A: two triangles', groups: [['a', 'b', 'c'], ['d', 'e', 'f']] },
  { name: 'Partition B: everything together', groups: [['a', 'b', 'c', 'd', 'e', 'f']] },
];
const MOD_TONES = [ORG, AMBER];
function modTerms(groups) {
  const m = MOD_EDGES.length, deg = {};
  for (const [u, v] of MOD_EDGES) { deg[u] = (deg[u] || 0) + 1; deg[v] = (deg[v] || 0) + 1; }
  return groups.map(g => {
    const inside = MOD_EDGES.filter(([u, v]) => g.includes(u) && g.includes(v)).length;
    const d = g.reduce((s, u) => s + deg[u], 0);
    return { g, inside, d, term: inside / m - (d / (2 * m)) ** 2 };
  });
}
const R = 17;
function edgeBetween([x1, y1], [x2, y2]) {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  return [x1 + ux * R, y1 + uy * R, x2 - ux * R, y2 - uy * R];
}
export function GrModularityExample() {
  return <Figure id="modularity" caption="Seven edges, so m = 7 and the degrees sum to 14. For each community the list gives its internal edges L and summed degree d; its contribution is L/m − (d/2m)². Splitting at the bridge keeps six of seven edges inside communities while each community expects only a quarter of the edges, so Q = 0.357. One all-inclusive community contains every edge but also expects every edge, so Q = 0.">
    <div className="gr-columns">
      {MOD_PARTS.map(p => {
        const terms = modTerms(p.groups);
        const q = terms.reduce((s, t) => s + t.term, 0);
        const group = n => p.groups.findIndex(g => g.includes(n));
        return <div key={p.name}>
          <p>{p.name}</p>
          <Graph label={`${p.name}; modularity ${fmt(q)}`} width={340} height={p.groups.length > 1 ? 210 : 180}>
            {() => <g>
              {MOD_EDGES.map(([u, v]) => {
                const same = group(u) === group(v);
                const [x1, y1, x2, y2] = edgeBetween(MOD_NODES[u], MOD_NODES[v]);
                return <line key={u + v} x1={x1} y1={y1} x2={x2} y2={y2} stroke={same ? MOD_TONES[group(u)] : MUTED} strokeWidth="2" strokeDasharray={same ? undefined : '5 4'} />;
              })}
              {Object.entries(MOD_NODES).map(([n, [x, y]]) => <g key={n}>
                <circle cx={x} cy={y} r={R} fill="#1b1d24" stroke={MOD_TONES[group(n)]} strokeWidth="2" />
                <text x={x} y={y + 5} textAnchor="middle">{n}</text>
              </g>)}
              {p.groups.length > 1 && <text x="170" y="196" textAnchor="middle" fill={MUTED}>dashed: between communities</text>}
            </g>}
          </Graph>
          <ul className="gr-list">
            {terms.map((t, i) => <li key={i}><span className="gr-swatch" style={{ background: MOD_TONES[i] }} />{'{'}{t.g.join(', ')}{'}'}: L = {t.inside}, d = {t.d}, contribution {t.inside}/7 − ({t.d}/14)² = <span className="gr-number">{fmt(t.term)}</span></li>)}
            <li><strong>Q = {fmt(q)}</strong></li>
          </ul>
        </div>;
      })}
    </div>
  </Figure>;
}

/** Section 6: the map and reduce steps of global search on one question. */
export function GrMapReduce() {
  const q = QUESTIONS.find(x => x.id === 'loans');
  const perReport = ROOT_REPORTS.map(r => ({ r, points: globalSearch([r], q.text, 999).points }));
  const all = globalSearch(ROOT_REPORTS, q.text, 30);
  const tones = [AMBER, ORG, '#5fd3e6', '#b39cff'];
  const tops = []; let y = 10;
  for (const { points } of perReport) { tops.push(y); y += 52 + 24 * Math.max(points.length, 1) + 14; }
  const reduceTop = y + 20;
  const height = reduceTop + 48 + 26 * all.points.length + 36;
  return <Figure id="map-reduce" caption={`Question: “${q.text}” over the ${ROOT_REPORTS.length} level-0 community reports. Map: each report is read on its own and returns scored points; a point scored 0 is dropped. Reduce: the surviving points, best score first and without repeats, fill a 30-word context from which one final answer would be written.`}>
    <Graph label="Map step over four community reports, then the reduce step" width={720} height={height} narrow={{ width: 380, height }}>
      {narrow => {
        const W = narrow ? 380 : 720, boxW = W - 40, bus = W - 14;
        return <g>
          {perReport.map(({ r, points }, i) => {
            const top = tops[i], h = 52 + 24 * Math.max(points.length, 1) - 10;
            return <g key={r.id} data-gr-report={r.id}>
              <rect x="6" y={top} width={boxW} height={h} fill="#1b1d24" stroke={tones[i]} strokeWidth="1.5" />
              <text x="16" y={top + 22} fill={tones[i]}>report {r.id}</text>
              <text x={narrow ? 120 : 130} y={top + 22} fill="#bfc2cf">{r.members.length} members, {r.facts.length} facts</text>
              {points.length === 0 && <text x="16" y={top + 48}>no point scored above 0</text>}
              {points.map(([score, , fact], j) => <g key={j}>
                <text x="16" y={top + 48 + j * 24} fill={AMBER}>{score}</text>
                <text x="50" y={top + 48 + j * 24}>{fact}</text>
              </g>)}
              <line x1={6 + boxW} y1={top + h / 2} x2={bus} y2={top + h / 2} stroke={MUTED} strokeWidth="1.5" />
            </g>;
          })}
          <line x1={bus} y1={tops[0] + 30} x2={bus} y2={reduceTop - 10} stroke={MUTED} strokeWidth="1.5" />
          <Arrow x1={bus} y1={reduceTop - 12} x2={bus - 20} y2={reduceTop - 2} tone={MUTED} width={1.5} />
          <rect x="6" y={reduceTop} width={boxW} height={48 + 26 * all.points.length + 22} fill="#1b1d24" stroke={AMBER} strokeWidth="2" />
          <text x="16" y={reduceTop + 24} fill={AMBER}>{narrow ? 'reduce: sorted, no repeats' : 'reduce: sorted by score, repeats removed, 30-word context'}</text>
          {all.points.map(([score, rid, fact], j) => <g key={j}>
            <text x="16" y={reduceTop + 52 + j * 26} fill={AMBER}>{score}</text>
            <text x="50" y={reduceTop + 52 + j * 26}>{fact}</text>
            {!narrow && <text x="360" y={reduceTop + 52 + j * 26} fill="#bfc2cf">from report {rid}</text>}
          </g>)}
          <text x="16" y={reduceTop + 52 + 26 * all.points.length + 4} fill="#bfc2cf">{all.context.length} points, {all.context.reduce((s, f) => s + words(f), 0)} words kept</text>
        </g>;
      }}
    </Graph>
  </Figure>;
}

/** Section 8: the loop an agentic retriever runs, drawn once before the lab. */
export function GrAgentLoop() {
  const box = (x, y, w, t, sub, tone = MUTED) => <g>
    <rect x={x} y={y} width={w} height="56" fill="#1b1d24" stroke={tone} strokeWidth="1.5" rx="3" />
    <text x={x + w / 2} y={y + 24} textAnchor="middle" fill={tone === MUTED ? '#e4e7ef' : tone}>{t}</text>
    <text x={x + w / 2} y={y + 44} textAnchor="middle" fill="#bfc2cf">{sub}</text>
  </g>;
  const line = d => <path d={d} fill="none" stroke={MUTED} strokeWidth="2" />;
  return <Figure id="agent-loop" caption="The loop starts from a plan of sub-questions. Each pass retrieves one text unit, grades it and chooses an action. Correct answers the current sub-question; ambiguous keeps the text and retrieves again; incorrect discards it and retrieves again. The loop leaves when every sub-question is answered or the step budget is spent.">
    <Graph label="Agentic retrieval loop with grading and a step budget" width={720} height={330} narrow={{ width: 380, height: 620 }}>
      {narrow => narrow ? <g>
        {box(90, 10, 200, 'question', 'decompose')}
        {box(90, 110, 200, 'retrieve', 'best unseen unit')}
        {box(90, 210, 200, 'grade', 'extract, check', AMBER)}
        {box(10, 330, 110, 'incorrect', 'discard', PERSON)}
        {box(135, 330, 110, 'ambiguous', 'keep', '#b39cff')}
        {box(260, 330, 110, 'correct', 'answer', ORG)}
        {box(260, 520, 110, 'stop', 'done or out')}
        <Arrow x1={190} y1={68} x2={190} y2={108} /><Arrow x1={190} y1={168} x2={190} y2={208} />
        <Arrow x1={150} y1={268} x2={65} y2={328} /><Arrow x1={190} y1={268} x2={190} y2={328} /><Arrow x1={230} y1={268} x2={315} y2={328} />
        {line('M65 388 V420 H190 V388')}
        {line('M127 420 V440 H4 V140')}
        <Arrow x1={10} y1={140} x2={88} y2={140} />
        <text x="50" y="462" fill="#bfc2cf">retrieve again</text>
        <Arrow x1={315} y1={388} x2={315} y2={518} />
        <text x="305" y="470" textAnchor="end" fill="#bfc2cf">all answered</text>
        {line('M370 358 H376 V138 H300')}
        <Arrow x1={300} y1={138} x2={292} y2={138} />
        <text x="370" y="192" textAnchor="end" fill="#bfc2cf">next sub-question</text>
      </g> : <g>
        <text x="482" y="16" textAnchor="middle" fill="#bfc2cf">answers remain: next sub-question</text>
        {box(10, 44, 150, 'question', 'decompose')}
        {box(200, 44, 150, 'retrieve', 'best unseen unit')}
        {box(400, 44, 150, 'grade', 'extract, check', AMBER)}
        {box(360, 160, 110, 'incorrect', 'discard', PERSON)}
        {box(480, 160, 110, 'ambiguous', 'keep', '#b39cff')}
        {box(600, 160, 110, 'correct', 'answer', ORG)}
        {box(600, 266, 110, 'stop', 'done or out')}
        <Arrow x1={162} y1={72} x2={198} y2={72} /><Arrow x1={352} y1={72} x2={398} y2={72} />
        <Arrow x1={430} y1={100} x2={415} y2={158} /><Arrow x1={475} y1={100} x2={535} y2={158} /><Arrow x1={520} y1={100} x2={655} y2={158} />
        {line('M415 216 V246 M535 216 V246 H275 V110')}
        <Arrow x1={275} y1={112} x2={275} y2={102} />
        <text x="300" y="268" fill="#bfc2cf">retrieve again</text>
        <Arrow x1={655} y1={216} x2={655} y2={264} />
        <text x="645" y="245" textAnchor="end" fill="#bfc2cf">all answered</text>
        {line('M690 160 V24 H275 V34')}
        <Arrow x1={275} y1={34} x2={275} y2={42} />
      </g>}
    </Graph>
  </Figure>;
}

/** Section 9: Self-RAG reflection tokens at inference, and how the two models are trained. */
export function GrSelfRag() {
  const tok = (x, y, t, tone = AMBER) => <g>
    <rect x={x} y={y} width={t.length * 8.2 + 16} height="28" rx="3" fill="#1b1d24" stroke={tone} strokeWidth="1.5" />
    <text x={x + 8} y={y + 19} fill={tone}>{t}</text>
  </g>;
  return <Figure id="self-rag" caption="Upper part: at each segment the generator may emit Retrieve; with retrieval it reads several passages in parallel and, for each, writes a candidate segment framed by its own critique tokens. The segment's probability plus a weighted critique score ranks the candidates and the best continue. Lower part: GPT-4 labels train a critic; the critic inserts reflection tokens into training text offline; the generator learns them as ordinary tokens.">
    <Graph label="Self-RAG inference with reflection tokens and its training pipeline" width={720} height={470} narrow={{ width: 380, height: 790 }}>
      {narrow => {
        if (narrow) return <g>
          <text x="8" y="20">inference, one segment</text>
          {tok(8, 34, 'input + text so far', MUTED)}
          <Arrow x1={100} y1={64} x2={100} y2={88} />
          {tok(8, 90, 'Retrieve = yes')}
          <Arrow x1={100} y1={120} x2={100} y2={144} />
          {[0, 1, 2].map(i => <g key={i}>
            {tok(8, 146 + i * 92, `passage d${i + 1}`, ORG)}
            {tok(140, 146 + i * 92, 'IsRel', AMBER)}
            {tok(8, 182 + i * 92, `segment y${i + 1}`, '#e4e7ef')}
            {tok(140, 182 + i * 92, 'IsSup', AMBER)}
            {tok(222, 182 + i * 92, 'IsUse', AMBER)}
          </g>)}
          <Arrow x1={190} y1={420} x2={190} y2={442} />
          {tok(8, 444, 'score each candidate, keep the best', '#b39cff')}
          <text x="8" y="520">training, before inference</text>
          {tok(8, 534, 'GPT-4 labels reflection tokens', MUTED)}
          <Arrow x1={140} y1={564} x2={140} y2={588} />
          {tok(8, 590, 'critic: language-model objective', ORG)}
          <Arrow x1={140} y1={620} x2={140} y2={644} />
          {tok(8, 646, 'critic marks the training corpus', ORG)}
          <Arrow x1={140} y1={676} x2={140} y2={700} />
          {tok(8, 702, 'generator: next-token objective', PERSON)}
          <text x="8" y="756" fill="#bfc2cf">retrieved passages are masked</text>
          <text x="8" y="776" fill="#bfc2cf">out of the generator's loss</text>
        </g>;
        return <g>
          <text x="8" y="20">inference, one segment</text>
          {tok(8, 34, 'input + text so far', MUTED)}
          <Arrow x1={176} y1={48} x2={208} y2={48} />
          {tok(210, 34, 'Retrieve = yes')}
          {[0, 1, 2].map(i => <g key={i}>
            <Arrow x1={330} y1={48} x2={358} y2={30 + i * 50 + 18} tone={MUTED} width={1.5} />
            {tok(360, 30 + i * 50, `d${i + 1}`, ORG)}
            {tok(400, 30 + i * 50, 'IsRel', AMBER)}
            {tok(466, 30 + i * 50, `y${i + 1}`, '#e4e7ef')}
            {tok(506, 30 + i * 50, 'IsSup', AMBER)}
            {tok(572, 30 + i * 50, 'IsUse', AMBER)}
          </g>)}
          <text x="360" y="194" fill="#bfc2cf">d: passage · y: candidate segment</text>
          <Arrow x1={540} y1={200} x2={540} y2={222} />
          {tok(360, 224, 'score each candidate, keep the best', '#b39cff')}
          <text x="8" y="300">training, before inference</text>
          {tok(8, 316, 'GPT-4 labels reflection tokens', MUTED)}
          <Arrow x1={270} y1={330} x2={296} y2={330} />
          {tok(298, 316, 'critic: language-model objective', ORG)}
          <Arrow x1={420} y1={346} x2={420} y2={372} />
          {tok(298, 374, 'critic marks the training corpus', ORG)}
          <Arrow x1={420} y1={404} x2={420} y2={424} />
          {tok(298, 426, 'generator: next-token objective', PERSON)}
          <text x="8" y="446" fill="#bfc2cf">retrieved passages masked from the loss</text>
        </g>;
      }}
    </Graph>
  </Figure>;
}

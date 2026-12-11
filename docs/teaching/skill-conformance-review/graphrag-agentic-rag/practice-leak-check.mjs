// Practice leak check for the GraphRAG & Agentic RAG lesson.
// Collects every string a learner can see outside the practice section (lesson body
// source, every reachable lab state of the browser models, programme outputs, saved
// results and bundle docs) and searches it for each practice task's answers and
// distinctive setup values. Run: node docs/teaching/skill-conformance-review/graphrag-agentic-rag/practice-leak-check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const M = await import(pathToFileURL(join(root, 'src/learn/data/graphrag-models.js')).href);
const fmt = (n, d = 3) => (Number.isInteger(n) ? String(n) : Math.abs(n) < 5e-13 ? '0' : Number(n.toFixed(d)).toString());

const seen = [];
const add = (where, text) => seen.push([where, String(text)]);

// Lesson body: the topic source before the practice ending, plus the figure/lab sources.
const topic = readFileSync(join(root, 'src/learn/data/topics/graphrag-agentic.jsx'), 'utf8');
const practiceStart = topic.indexOf('data-lesson-ending="practice"');
const practiceEnd = topic.indexOf('data-lesson-ending="further-learning"');
add('topic body', topic.slice(0, practiceStart) + topic.slice(practiceEnd));
for (const f of ['GraphRagFigures.jsx', 'GraphRagLabs.jsx', 'GraphRagGraph.jsx', 'GraphRagShared.jsx']) add(f, readFileSync(join(root, 'src/learn/components/lesson-labs', f), 'utf8'));

// Chunk ranking figure: every question.
for (const q of M.QUESTIONS) for (const [c, s] of new M.TfIdf(M.CHUNKS).rank(q.text)) add('ranking', `${q.id} ${c} ${s.toFixed(3)}`);
// Community lab: every γ step and level.
for (let k = 1; k <= 10; k++) {
  const g = k * 0.25;
  const levels = M.hierarchy(M.ADJ, g, 4);
  for (const parts of levels) {
    add('community', `${parts.length} ${parts.map(p => p.length).join(', ')} ${fmt(M.modularity(M.ADJ, parts, g))} ${fmt(M.modularity(M.ADJ, parts, 1))}`);
    M.reports(M.GRAPH, parts, 0).forEach(r => add('community report', r.text));
  }
}
// Local lab: every question and budget.
for (const q of M.QUESTIONS) for (let b = 40; b <= 200; b += 10) {
  const c = M.localSearch(M.GRAPH, M.LEAF_REPORTS, q.text, b);
  add('local', JSON.stringify(c));
  add('local chunk', M.chunkSearch(M.GRAPH, q.text, b).join(' '));
}
// Agent lab: every question, step budget and policy.
for (const q of M.QUESTIONS) for (let s = 1; s <= 6; s++) for (const [stop, chk] of [[true, true], [false, true], [true, false]]) {
  const r = M.runAgent(q.text, s, stop, chk);
  add('agent', JSON.stringify(r));
}
// Map-reduce figure.
add('global', JSON.stringify(M.globalSearch(M.ROOT_REPORTS, 'Which banks lend to which companies?', 30)));
// Programme outputs, saved results, bundle docs and programme sources.
const bundle = join(root, 'public/learn-code/graphrag');
for (const dir of ['', 'outputs', 'results']) for (const f of readdirSync(join(bundle, dir))) {
  if (/\.(py|txt|json|md)$/.test(f)) add(`bundle ${dir}/${f}`, readFileSync(join(bundle, dir, f), 'utf8'));
}

const PRACTICE = {
  '1 modularity by hand': ['0.2716', '0.2222', '0.1358', '0.1111', '22/81', 'p–s', 'p, q, r, s'],
  '2 local-search fill': ['75-word', '⌊75', '55 of 75', '37 + ', '12, 10 and 8'],
  '3 add a loan': ['c19', '0.4118', '18 relationships', 'data centre', 'Northbank lends to Waystone'],
  '4 loop without seen set': ['c17 at every step', 'c17 at steps', 'deletes the', 'two consecutive steps'],
  '5 price an index': ['18.12', '3,856,216', '546,000', '1,092', '364 chunks', '10,594', '3,547', '4,047', '400,000-token', '399,900'],
  '6 route a workload': ['X200', 'R7', 'torque', 'manuals'],
  '7 hosted model judgment': ['hosted model', 'weights they cannot change'],
};
let leaks = 0;
for (const [task, needles] of Object.entries(PRACTICE)) {
  for (const n of needles) {
    const hits = seen.filter(([, t]) => t.includes(n)).map(([w]) => w);
    if (hits.length) { leaks += 1; console.log(`LEAK task ${task}: "${n}" in ${[...new Set(hits)].join(', ')}`); }
  }
}
console.log(`${seen.length} visible texts checked; ${leaks} leaks`);
process.exitCode = leaks ? 1 : 0;

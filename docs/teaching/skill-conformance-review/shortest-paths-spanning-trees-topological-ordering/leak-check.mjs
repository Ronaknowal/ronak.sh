// Practice-leak check for Shortest Paths, Spanning Trees & Topological Ordering.
// Run from the repository root: node docs/teaching/skill-conformance-review/shortest-paths-spanning-trees-topological-ordering/leak-check.mjs
// 1. Searches every answer and setup phrase of the local exercises outside the practice ending: lesson body,
//    drawing and lab source (captions, labels, live messages), model messages, programme expected output
//    and the library bridge with its recorded output.
// 2. Checks lab reach: an exercise graph that the bounded editors could accept (at most six vertices,
//    at most 12 edges, weights −25…25) could be stepped in a lab, so each must exceed those limits.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// Word joiners (U+2060) bind edge names such as P—Q; drop them before matching.
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\u2060', '');
const topic = read('src/learn/data/topics/shortest-paths-spanning-trees-topological-ordering.jsx');
const endingStart = topic.indexOf('data-lesson-ending="practice"');
const practice = topic.slice(endingStart, topic.indexOf('<DsaPractice'));
const body = topic.slice(0, endingStart);
const { weightedGraphExamples } = await import(pathToFileURL('src/learn/data/weighted-graph-examples.js'));
const corpus = {
  body,
  drawings: read('src/learn/components/lesson-labs/WeightedGraphLabs.jsx'),
  models: read('src/learn/data/weighted-graph-models.js'),
  expectedOutput: Object.values(weightedGraphExamples).map(example => example.expected || '').join('\n'),
  bridge: read('src/learn/components/lesson-labs/WeightedGraphLibraryBridge.jsx') + read('src/learn/data/weighted-graph-library-output.json'),
};
const phrases = {
  'Dijkstra exercise': ['S→T 40', 'S→U 10', 'U→V 10', 'V→T 10', 'T→W 10', 'W→X 20', 'Y→S', 'T 40, W 70', 'W 80', 'X 90', 'S→U→V→T→W→X', 'W 40 is removed'],
  'negative-cycle exercise': ['X→Y 40', 'Y→Z −20', 'Z→X', 'U→Z 50', 'X→Y→Z→X', '40 − 20 − 30', 'S 0, P 30', 'U leads into'],
  'ties and transformation exercise': ['P—Q 30', 'P—R 50', 'w²', 'squar', 'four minimum spanning trees', '2700', '1800', '(−40)²', 'preserves the order'],
  'cycle and bottleneck exercise': ['strictly heavier than every other edge on some cycle', 'tied for heaviest'],
  'scheduling exercise': ['P and Q take 5 and 2', 'max(5,2)', '5+2+4=11', 'R→P'],
};
let leaks = 0;
for (const [exercise, list] of Object.entries(phrases)) {
  for (const phrase of list) {
    if (!practice.includes(phrase)) console.log(`note: "${phrase}" is not in the ${exercise} text (stale phrase list?)`);
    for (const [name, text] of Object.entries(corpus)) {
      if (text.toLowerCase().includes(phrase.toLowerCase())) {
        leaks += 1;
        console.log(`LEAK ${exercise}: "${phrase}" appears in ${name}`);
      }
    }
  }
}

// Lab reach: parse every "U→V w" or "U—V w" edge listed in each exercise prompt.
const prompts = [...practice.matchAll(/<H3>Exercise: ([^<]+)<\/H3>\s*<Prose>([\s\S]*?)<\/Prose>/g)];
for (const [, title, prompt] of prompts) {
  const edges = [...prompt.matchAll(/([A-Z])(→|—)([A-Z]) (−?\d+)/g)].map(([, u, , v, w]) => [u, v, Number(w.replace('−', '-'))]);
  if (!edges.length) continue;
  // Any source sees only the part of the graph it reaches; each such part with three or more edges
  // (one or two edges reproduce no exercise question) must also exceed the editors.
  const vertices = [...new Set(edges.flatMap(([u, v]) => [u, v]))];
  const parts = vertices.map(source => {
    const seen = new Set([source]);
    for (let grew = true; grew;) {
      grew = false;
      for (const [u, v] of edges) {
        const undirected = prompt.includes('—');
        if (seen.has(u) && !seen.has(v)) { seen.add(v); grew = true; }
        if (undirected && seen.has(v) && !seen.has(u)) { seen.add(u); grew = true; }
      }
    }
    const part = edges.filter(([u]) => seen.has(u));
    const outOfRange = part.some(([, , w]) => w < -25 || w > 25);
    return { source, size: seen.size, edges: part.length, enterable: seen.size <= 6 && part.length <= 12 && !outOfRange && part.length >= 3 };
  });
  const enterable = parts.filter(part => part.enterable);
  console.log(`${title}: ${vertices.length} vertices, ${edges.length} edges; ${enterable.length ? 'ENTERABLE from ' + enterable.map(part => part.source).join(', ') : 'no source reaches a part that a lab editor accepts'}`);
  leaks += enterable.length;
}
console.log(leaks ? `${leaks} problem(s)` : 'no leaks found');
process.exitCode = leaks ? 1 : 0;

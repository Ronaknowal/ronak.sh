import fs from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { parse } from '@babel/parser';
import { renderPreparedLesson } from './lib/prepared-lesson-renderer.mjs';
const folder = 'docs/teaching/llm-architecture-training/test-time-compute-scaling';
const sha = (value) => createHash('sha256').update(value).digest('hex');
const manuscript = fs.readFileSync(`${folder}/lesson.md`, 'utf8');
assert.equal(sha(manuscript), 'f6b0e3f4d7f355d98a7ac2cd38202e83113eb5c220f994bcec43fdcd6defeba8');
const groups = {
  Selection: [
    'CandidateBoundary',
    'WorkTimeline',
    'ComputeLedger',
    'Opportunity',
    'ScoreSelection',
    'AnswerGroups',
    'VoteDistribution',
    'RiskMatrix',
    'Aggregation',
  ],
  Search: ['SearchTree', 'SearchWork', 'Revisions', 'HybridSchedule', 'BudgetController'],
  Evidence: ['CandidateInspector', 'OutcomeGrid', 'ObservedCost', 'PassAtK'],
  Allocation: ['BudgetFrontier', 'AllocationInformation', 'AmortizedWork', 'ProviderFields'],
};
// Figure markers D01–D20 follow the group order; D21 and D22 are numbered after them.
const added = ['Aggregation', 'PassAtK'];
const figures = [...Object.values(groups).flat().filter((n) => !added.includes(n)), ...added];
const programs = [...manuscript.matchAll(/<!-- CODE ([a-z_]+\.py) -->/g)].map((m) => m[1]);
const replacements = [
  ...figures.map((name, i) => [`<!-- D${String(i + 1).padStart(2, '0')} `, `<${name}/>`]),
  ...programs.map((file) => [`<!-- CODE ${file}`, `<Program file="${file}"/>`]),
];
function render(text, options = {}) {
  const joined = text
    .replaceAll('\r\n', '\n')
    .replace(/^\$\$(.+)\$\$$/gm, (_, eq) => `\\[\n${eq}\n\\]`)
    .replace(/(<!--[^\n]+-->)/g, '\n$1\n');
  return renderPreparedLesson(joined, {
    assetBase: '/learn/examples/test-time-compute/',
    ...options,
    replacements: replacements.filter(([p]) => joined.includes(p)),
  }).jsx;
}
const [main, tail] = manuscript.split('## 15. Practice');
const [practice, ending] = tail.split('## Summary');
const exercises = practice.split(/(?=^### \d+\. )/m);
let body =
  '<section>\n' +
  render(main, {
    opening: [
      ['**Useful prerequisites:**', 'prerequisites'],
      ['**First pass:**', 'route'],
    ],
  }) +
  '</section>\n';
body +=
  '<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice"><H2>{"15. Practice"}</H2>\n' +
  render(exercises.shift());
for (const exercise of exercises) {
  const [question, rest] = exercise.split('**Hint:**'),
    [hint, solution] = rest.split('**Solution:**');
  assert.ok(solution);
  body += `<section className="ttc-practice" data-lesson-exercise>${render(question)}<details><summary>Hint</summary>${render(hint)}</details><details><summary>Worked solution</summary>${render(solution)}</details></section>\n`;
}
assert.equal(exercises.length, 16);
body += '</section>\n<section>' + render('## Summary' + ending);
for (const [heading, kind] of [
  ['Further learning', 'further-learning'],
  ['Technical references', 'references'],
  ['Readiness check', 'next'],
  ['Program files', 'resources'],
])
  body = body.replace(
    `<H2>{${JSON.stringify(heading)}}</H2>`,
    `</section><section className="lesson-ending lesson-ending--${kind}" data-lesson-ending="${kind}"><H2>{${JSON.stringify(heading)}}</H2>`,
  );
body += '</section>';
// Long file and field names in inline code or link text may break only after '.', '/' or '_'.
const breakable = (text) => text.split(/(?<=[./_])/).map((part) => JSON.stringify(part)).join('}<wbr/>{');
body = body
  .replace(/<code>\{("(?:[^"\\]|\\.)*")\}<\/code>/g, (m, lit) => {
    const text = JSON.parse(lit);
    return text.length > 12 && /[./_]/.test(text) && !/\s/.test(text) ? `<code>{${breakable(text)}}</code>` : m;
  })
  .replace(/(<a href=\{"[^"]*"\}>)\{("[A-Za-z0-9_./-]+\.(?:py|json|jsonl|md|zip)")\}<\/a>/g, (m, open, lit) => {
    const text = JSON.parse(lit);
    return text.length > 12 ? `${open}{${breakable(text)}}</a>` : m;
  });
// Every shell block gets a learner-facing file name instead of a generated example number.
const shellNames = [
  ['python -m venv', 'setup-environment.sh'],
  ['python probability.py', 'run-probability.sh'],
  ['python selection.py', 'run-selection.sh'],
  ['python search_budget.py', 'run-search-budget.sh'],
  ['hf download', 'repeat-study.sh'],
  ['python provider_budget.py', 'provider-requests.sh'],
];
body = body.replace(/<CodeBlock language=\{"shell"\}>\{"([^"]*)/g, (m, start) => {
  const hit = shellNames.find(([prefix]) => start.startsWith(prefix));
  assert.ok(hit, `unnamed shell block: ${start.slice(0, 40)}`);
  return `<CodeBlock language={"shell"} filename={${JSON.stringify(hit[1])}}>{"${start}`;
});
const aliases = [
  ['1. Spend work before choosing an answer', ['1-why-it-exists', '1-start-with-the-problem']],
  ['3. A correct candidate is an opportunity', ['2-core-intuition', '2-build-the-intuition']],
  [
    '6. Decide what agreement should mean',
    ['3-mathematical-foundation', '3-make-the-idea-precise'],
  ],
  ['4. Select with an imperfect score', ['4-from-scratch-implementation']],
  ['14. Use provider budget controls deliberately', ['5-production-implementation']],
  ['10. Run a fixed-model experiment', ['6-visual-walkthrough']],
  ['12. Allocate the next unit of work', ['7-decision-matrix']],
  ['13. Larger weights or more inference calls', ['8-what-scales-and-what-doesn-t']],
  ['11. Read the metric before the curve', ['9-failure-modes-and-gotchas']],
  ['Technical references', ['10-primary-sources']],
  ['15. Practice', ['11-self-check-exercises']],
];
for (const [heading, ids] of aliases) {
  const anchor = `<H2>{${JSON.stringify(heading)}}</H2>`;
  assert.ok(body.includes(anchor));
  body = body.replace(
    anchor,
    ids.map((id) => `<span id="${id}" aria-hidden="true"/>`).join('') + anchor,
  );
}
const source = `// Prepared accepted content rendered by scripts/render-test-time-lesson.mjs.
import { Prose, H2, H3, CodeBlock } from '../../../../src/learn/components/content';
import { Math as InlineMath, MathBlock } from '../../../../src/learn/components/content/Math.jsx';
import RemoteCodeBlock from '../../../../src/learn/components/content/RemoteCodeBlock.jsx';
import { Table as NeuralTable } from '../../../../src/learn/components/lesson-labs/TestTimeShared.jsx';
${Object.entries(groups)
  .map(
    ([group, names]) =>
      `import { ${names.join(', ')} } from '../../../../src/learn/components/lesson-labs/TestTime${group}.jsx';`,
  )
  .join('\n')}
import '../../../../src/learn/components/lesson-labs/lesson-flow.css';
function Program({ file }) { return <RemoteCodeBlock source={'/learn/examples/test-time-compute/' + file} language="python" title={file} filename={file}/>; }
function TestTimeLesson() { return <div className="lesson-flow ttc-flow">${body}</div>; }
export default { title: 'Test-Time Compute Scaling', slug: 'test-time-compute-scaling', readTime: '~70 min read + 80 min practice', content: TestTimeLesson };
`;
parse(source, { sourceType: 'module', plugins: ['jsx'] });
assert.ok(!source.includes('<!--'));
fs.writeFileSync(`${folder}/lesson.jsx`, source);
fs.writeFileSync(
  `${folder}/runtime-compatibility.json`,
  JSON.stringify(
    {
      manuscript: sha(manuscript),
      runtime: sha(source),
      figures,
      programs,
      practices: exercises.length,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  JSON.stringify({ figures: figures.length, programs: programs.length, practices: 16, runtime: sha(source) }),
);

// Practice-leak check for Binary Search, Sorting & Two-Pointer Patterns.
// Run from the repository root: node docs/teaching/skill-conformance-review/binary-search-sorting-two-pointer-patterns/leak-check.mjs
// Each closing or in-body checkpoint's setup and answer must appear only inside its own checkpoint: not in other
// prose, captions, drawing marks, programme code/output or practice text, and not in any reachable lab state.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orderedPatternExamples } from '../../../../src/learn/data/ordered-pattern-examples.js';
import { boundaryTrace, rateSearch, rateJobs } from '../../../../src/learn/data/ordered-pattern-models.js';

const read = path => readFileSync(new URL(`../../../../${path}`, import.meta.url), 'utf8');
const topic = read('src/learn/data/topics/binary-search-sorting-two-pointer-patterns.jsx');
const others = {
  figures: read('src/learn/components/lesson-labs/OrderedPatternFigures.jsx'),
  labs: read('src/learn/components/lesson-labs/OrderedPatternLabs.jsx'),
  practice: read('src/learn/data/practice/binary-search-sorting-two-pointer-patterns.js'),
  programmes: Object.values(orderedPatternExamples).map(example => `${example.code}\n${example.expected}`).join('\n'),
};
const checkpoints = [...topic.matchAll(/<Checkpoint prompt="([^"]*)">([\s\S]*?)<\/Checkpoint>/g)].map(match => match[0]);
const body = checkpoints.reduce((text, block) => text.replace(block, ''), topic);
const normalise = text => text.replace(/−/g, '-').replace(/\s+/g, '');

const tasks = [
  { name: 'boundaries of 30', setup: ['[10,30,30,60]', 'lower_boundreturnfor40'], answer: ['before60'] },
  { name: 'closed interval union', setup: ['[4,9],[1,4]and[5,6]'], answer: ['[1,9]'] },
  { name: 'warehouse prefix count', setup: ['[3,-3,3,0]', 'netstock', 'netchange'], answer: ['1+0+2+2', '{0:2,3:2}'] },
  { name: 'shared print capacity', setup: ['[5,5,9]', 'printqueue', 'ceiling(19/speed)'], answer: ['2+2+3', '1+1+2'] },
  { name: 'last occurrence', setup: ['lastoccurrence'], answer: ['upper-1'] },
];
for (const task of tasks) {
  for (const phrase of [...task.setup, ...task.answer]) {
    const key = normalise(phrase);
    const owners = checkpoints.filter(block => normalise(block).includes(key));
    assert.equal(owners.length, 1, `${task.name}: "${phrase}" should belong to exactly one checkpoint`);
    assert(!normalise(body).includes(key), `${task.name}: "${phrase}" appears in lesson body text`);
    for (const [name, text] of Object.entries(others)) assert(!normalise(text).includes(key), `${task.name}: "${phrase}" appears in ${name}`);
  }
}

// Earlier leaked setups must not return as checkpoint prompts.
for (const old of ['[0,0,0]andtarget0', '[1,3,3,6]', '[1,7]with[2,3]and[7,8]', 'budget4,speed4']) {
  assert(!checkpoints.some(block => normalise(block).includes(normalise(old))), `old leaked checkpoint "${old}" is back`);
}

// Lab reach: the boundary lab offers fixed arrays and targets -10..20; the rate lab has fixed jobs [3,6,7].
const labArrays = [[2, 4, 4, 4, 7, 9], [], [5], [-9, -6, -6, -2, 0, 1, 3, 3, 3, 5, 8, 11, 12, 14, 17, 19]];
assert(labArrays.every(values => values.join() !== '10,30,30,60'), 'boundary checkpoint array is a lab preset');
for (const target of [30, 40]) assert(target < -10 || target > 20, 'boundary checkpoint target reachable by the slider');
for (const values of labArrays) boundaryTrace(values, 4, 'left');
assert.notDeepEqual(rateJobs, [5, 5, 9], 'print-queue orders match the rate lab jobs');
for (let budget = 2; budget <= 10; budget += 1) rateSearch(budget);

// Recompute the checkpoint answers.
const count = (values, k) => { const seen = new Map([[0, 1]]); let prefix = 0; let total = 0; for (const value of values) { prefix += value; total += seen.get(prefix - k) ?? 0; seen.set(prefix, (seen.get(prefix) ?? 0) + 1); } return total; };
assert.equal(count([3, -3, 3, 0], 3), 5);
const separate = (jobs, budget) => { for (let speed = 1; ; speed += 1) if (jobs.reduce((sum, job) => sum + Math.ceil(job / speed), 0) <= budget) return speed; };
const shared = (jobs, budget) => { const total = jobs.reduce((a, b) => a + b, 0); for (let speed = 1; ; speed += 1) if (Math.ceil(total / speed) <= budget) return speed; };
assert.equal(separate([5, 5, 9], 5), 5);
assert.equal(shared([5, 5, 9], 5), 4);
console.log(`leak check passed: ${tasks.length} tasks, ${checkpoints.length} checkpoints`);

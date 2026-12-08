// Practice-leak check for KV-Cache & Memory Management.
// Run from the repository root: node docs/teaching/skill-conformance-review/kv-cache-memory-management/practice-leak-check.mjs
// Enumerates every reachable lab state that could reproduce a practice setup, then scans the
// lesson body (before "## Practice") and every shipped programme/data file for answer strings.
import fs from 'node:fs';
import { maskedTrace, workCounts, allocation, quantize, causalReach } from '../../../../src/learn/data/kv-cache-models.js';

const failures = [];
const fail = message => failures.push(message);
const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);

// C: P = 6, T = 2, capacity 11. D06 reaches P 0-4, T 1-3, capacity P + T + 2.
for (const past of range(0, 4)) for (const count of range(1, 3)) for (const mode of ['correct', 'upperLeft']) {
  const { grid } = maskedTrace(past, count, mode);
  const rows = grid.map(row => row.map(cell => cell[mode] ? 1 : 0).join(''));
  if (grid[0].length === 11 || rows.includes('11111110000') || rows.includes('11111111000')) fail(`D06 reaches practice C at P=${past}, T=${count}, ${mode}`);
}

// A: P = 12, G = 3 (lengths 12, 13, 14). F: P = 10, G = 4 and G = 1. D11 reaches P, G in 1-8.
for (const prompt of range(1, 8)) for (const generated of range(1, 8)) {
  const c = workCounts(prompt, generated);
  if (c.lengths.join() === '12,13,14' || c.cachedRows.join() === '12,1,1') fail(`D11 reaches practice A at ${prompt}/${generated}`);
  if ((c.fullRows === 46 && c.newRows === 13) || (c.fullAttention === 290 && c.cachedAttention === 91)) fail(`D11 reaches practice F at ${prompt}/${generated}`);
  if (c.fullPairs.includes(55) && c.lengths[0] === 10) fail(`D11 reaches practice F (G = 1) at ${prompt}/${generated}`);
}

// G: 288 bytes/token, lengths [13, 6], blocks of 4. D14 has 256 bytes/token and lengths 1-12.
for (const a of range(1, 12)) for (const b of range(1, 12)) for (const block of range(1, 8)) {
  const state = allocation([a, b, 1], 8, block);
  if (state.perToken === 288) fail('D14 uses the practice G architecture');
  if ([state.liveBytes, state.pagedBytes, state.slack * state.perToken].some(value => [5472, 6912, 1440, 2736, 3456].includes(value))
    && state.perToken === 288) fail(`D14 prints a practice G byte count at ${a}/${b}/${block}`);
}
if (allocation([3], 3, 1).perToken !== 256) fail('D14 per-token bytes changed; recheck practice G');

// B: eight cached IDs, edit at position 5, three layers. D17 has five tokens (edit 0-4); D02 has four positions.
if (causalReach(3).length !== 3 || causalReach(3)[0].length !== 4) fail('D02 shape changed; recheck practice B');

// K: three-bit group. D22 offers only 4 and 8 bits.
const k = quantize([-1, -0.26, 1], 3);
if (k.codes.join() !== '0,3,7') fail(`practice K codes are ${k.codes}`);
const rmse = Math.sqrt(k.reconstructed.reduce((s, v, i) => s + (v - [-1, -0.26, 1][i]) ** 2, 0) / 3);
if (Math.abs(rmse - 0.067632) > 5e-6) fail(`practice K RMSE ${rmse}`);

// J: eleven codes [2, 12, 5, 9, 1, 14, 6, 11, 3, 7, 10]: 14 vs 22 bytes, then 13 vs 20 without the last code.
// D22 reaches 3-8 coordinates at 4 or 8 bits, a free coordinate-2 value and a constant group; its storage line
// prints payload + 8 and the FP16 size, and its byte matrix prints packed byte values.
const jBytes = [194, 149, 225, 182, 115, 10];
for (const bits of [4, 8]) for (const count of range(3, 8)) for (const value of [...range(0, 15).map(v => v / 15), 0.5]) for (const constant of [false, true]) {
  const values = Array.from({ length: count }, (_, index) => constant ? 2.5 : [0, 1, value, 8 / 15, 3 / 15, .25, .7, .9][index]);
  const group = quantize(values, bits);
  const pair = `${group.bytes + 8}/${group.fp16}`;
  if (pair === '14/22' || pair === '13/20') fail(`D22 prints practice J storage ${pair} at ${count} coordinates, ${bits} bits`);
  if (bits === 4 && group.payload.length >= 4 && group.payload.slice(0, 4).join() === jBytes.slice(0, 4).join()) fail('D22 packs practice J bytes');
}
// Text scans: answers must not appear in the body, figure source, programmes or saved data.
const lesson = fs.readFileSync('docs/teaching/llm-architecture-training/kv-cache-memory-management/lesson.md', 'utf8');
const body = lesson.split('## Practice')[0];
const answers = {
  A: ['12, 13 and 14', 'fourteen processed positions', 'fifteen IDs'],
  B: ['nine K rows', 'length five'],
  C: ['seven and\neight', '11111110000'],
  D: ['slices `[7:10]`', 'Slots 2–8'],
  F: ['= 46', '= 290', '55 + 11 + 12 + 13'],
  G: ['288', '5,472', '6,912', '1,440', '2,736', '3,456', '10,944', '13,824'],
  J: ['194', '149', '225', '182', '115', 'twenty-two', 'twenty FP16'],
  K: ['0.067632', '0.142857', '−1/7', '[2, 0.6]'],
  L: ['[-2.5, 7.5]', '[6.5, -1]', '[0, 2.5]'],
  M: ['truncate(', '3,840'],
};
for (const [practice, strings] of Object.entries(answers)) for (const value of strings)
  if (new RegExp(`(?<![\\d,.])${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d,])`).test(body)) fail(`lesson body contains practice ${practice} answer "${value}"`);
const shipped = fs.readdirSync('public/learn-code/kv-cache').filter(name => !name.endsWith('.zip'))
  .map(name => [`public/learn-code/kv-cache/${name}`, fs.readFileSync(`public/learn-code/kv-cache/${name}`, 'utf8')]);
const labs = ['Shared', 'Foundations', 'Memory', 'Storage'].map(name => `src/learn/components/lesson-labs/KvCache${name}.jsx`)
  .map(file => [file, fs.readFileSync(file, 'utf8')]);
for (const [file, text] of [...shipped, ...labs]) {
  for (const needle of ['truncate', '[13, 6]', '13, 6]', '-0.26', '−0.26', '[2, 12, 5, 9', '[2, -1], [0, 3]', 'allocation([5, 9]', ...(file.endsWith('.py') ? ['3584', '5120', '288'] : [])])
    if (text.includes(needle)) fail(`${file} contains "${needle}"`);
}
console.log(JSON.stringify({ failures, checked: { D06: 30, D11: 64, D14: 1008, D22: 384, programmes: shipped.length, labs: labs.length } }, null, 2));
process.exit(failures.length ? 1 : 0);

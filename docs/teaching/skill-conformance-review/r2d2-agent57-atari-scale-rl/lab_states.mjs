// node lab_states.mjs : the page's models as JSON, for check_models.py
import * as m from '../../../../src/learn/data/atari-scale-models.js';
import { GAMES, WALKS } from '../../../../src/learn/data/atari-scale-results.js';
const out = { memory: [], coin: [], family: m.FAMILY, wings: m.WINGS, walks: WALKS, games: GAMES, rank: [] };
for (const change of Object.keys(m.CHANGES)) for (let c = 80; c < 100; c += 1) for (let lead = 0; lead <= m.WINDOW; lead += 1) {
  const carry = c / 100, lines = m.memoryLines(change, carry, lead);
  out.memory.push({ change, carry, lead, zero: m.meanError('zero', change, carry, lead), stored: m.meanError('stored', change, carry, lead), gaps: ['zero', 'stored'].map(k => [lines[k][0] - lines.truth[0], lines[k][lead] - lines.truth[lead]]) });
}
for (const x of [-500, -1, 0, 0.3, 1, 10, 29.75, 100, 1e4, 1e6]) out.coin.push([x, m.compress(x), m.expand(m.compress(x))]);
const score = a => GAMES.map(g => g[a]);
for (const how of Object.keys(m.SUMMARIES)) for (let i = 0; i <= 180; i += 1) { const cap = 10 ** (1.4 + i * 0.02); out.rank.push({ how, cap, agent57: m.SUMMARIES[how](score('agent57'), cap), muzero: m.SUMMARIES[how](score('muzero'), cap) }); }
console.log(JSON.stringify(out));

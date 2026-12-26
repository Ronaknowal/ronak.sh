// node check_model.mjs <file> : every state of both labs, for check_model.py
import fs from 'fs';
import { MEADOWS, slopes, trueShare, walkShare, share, farthest, pegSentence, GOATS } from '../../../../src/learn/data/imaml-model.js';
const pegs = [], meadows = [];
for (let peg = 0; peg <= 9; peg += 0.5) for (const rope of [0.25, 0.5, 1, 2, 4, 8]) for (const steps of [1, 2, 3, 5, 10, 20, 50]) pegs.push({ peg, rope, steps, far: farthest(peg, rope, steps), says: pegSentence(peg, rope, steps), ...slopes(peg, rope, steps), walkShare: GOATS.map(g => walkShare(g, rope, steps)), share: GOATS.map(g => share(g, rope)) });
for (const [kind, m] of Object.entries(MEADOWS)) { const [lo, hi, step] = m.range; for (let i = 0; i <= Math.round((hi - lo) / step); i += 1) { const peg = +(lo + i * step).toFixed(4), end = m.end(peg); meadows.push({ kind, peg, end, formula: m.formula(peg, end), true: trueShare(kind, peg) }); } }
fs.writeFileSync(process.argv[2], JSON.stringify({ pegs, meadows }));
console.log(pegs.length, 'states of the peg lab,', meadows.length, 'states of the meadow lab');

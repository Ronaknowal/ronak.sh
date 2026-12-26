// node check_model.mjs : prints what the page's model (task-vectors-model.js) computes, as JSON, for check_model.py to compare with taxi.py.
import { TOWN_A, TOWN_B, arrowFare, lawOneStep, machines, ridgePrices, run, stepPath, tokens, NOTE } from '../../../../src/learn/data/task-vectors-model.js';
const out = { law: [2, 4, 8, 16].map(K => lawOneStep(K)), path: stepPath([[1, 0, 2], [0, 1, -1], [1, 1, 1.6]], 0.7, 5), ridge: ridgePrices([[1, 0, 2], [0, 1, -1], [1, 1, 1.6]], 0.25), ls: ridgePrices([[1, 0, 2], [0, 1, -1], [1, 1, 1.6]], 0), one: ridgePrices([[1, 1, 1.6]], 0), swaps: {} };
for (const [name, make] of Object.entries(machines)) { const blocks = make(1, 2), src = run(tokens(TOWN_A.receipts, TOWN_A.ride), blocks), rows = [];
  rows.push(['plain B', 0, arrowFare(run(tokens(TOWN_B.receipts, TOWN_B.ride), blocks))], ['plain A', 0, arrowFare(src)]);
  for (let b = 1; b <= blocks.length; b += 1) for (const token of [1, 2]) rows.push([token === 1 ? 'arrow' : 'ride', b, arrowFare(run(tokens(TOWN_B.receipts, TOWN_B.ride), blocks, { after: b, token, state: src[b][src[b].length - token], slots: null }))]);
  rows.push(['slots', 1, arrowFare(run(tokens(TOWN_B.receipts, TOWN_B.ride), blocks, { after: 1, token: 2, state: src[1][src[1].length - 2], slots: NOTE }))]);
  out.swaps[name] = rows; }
console.log(JSON.stringify(out));

// node lab_values.mjs > file : every state of the exact lab, as the page computes it.
import { evening, SHARES } from '../../../../src/learn/data/decision-transformer-model.js';
const out = [];
for (const book of Object.keys(SHARES)) for (const lucky of [false, true]) for (const sees of ['now', 'history']) for (let ask = 0; ask <= 60; ask += 3) {
  const x = evening(book, lucky, ask, sees); out.push({ book, lucky, sees, ask, received: x.received, filled: x.filled, actions: x.steps.map(s => s.action), asks: x.steps.map(s => s.ask) });
}
console.log(JSON.stringify(out));

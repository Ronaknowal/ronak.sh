import fs from 'node:fs';
const m = await import(new URL('../../../../../src/learn/data/relation-extraction-model.js', import.meta.url));
const out = { list: [], score: [] };
const keys = m.listPairs.flatMap((p, i) => Object.entries(m.listRelations).filter(([, k]) => k === p.kind).map(([r]) => [i, r]));
for (let s = 0; s < 2 ** keys.length; s++) for (const keep of [false, true]) {
  const facts = keys.filter((_, i) => s >> i & 1), set = new Set(facts.map(([i, r]) => m.factKey(i, r)));
  out.list.push([facts, keep, Object.keys(m.listRelations).map(r => { const x = m.labelRelation(r, set, keep); return [r, x.given, x.wrong, x.stated, x.missed, x.rows.map(y => y.label), Object.entries(x.shares).map(([w, [a, b]]) => [m.wordings[w][0], a / b])]; })]);
}
const names = m.edits.map(e => e[0]);
let seed = 5; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const states = [];
for (let i = 0; i < 4; i++) for (let s = 0; s < 64; s++) states.push(m.rightFacts.map((_, j) => new Set(j === i ? names.filter((_, k) => s >> k & 1) : [])));
for (let t = 0; t < 1000; t++) states.push(m.rightFacts.map(() => new Set(names.filter(() => rnd() < .3))));
for (const st of states) { const g = m.predictedFacts(st); out.score.push([g, m.scoreFacts(m.rightFacts, g, false), m.scoreFacts(m.rightFacts, g, true)]); }
out.right = m.rightFacts; out.words = m.scoreWords;
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(m.rightFacts.map(f => `${m.spanText(f[0])} ${f[1]} ${m.spanText(f[2])}`).join('; '));

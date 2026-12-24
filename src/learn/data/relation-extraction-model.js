/* The rules behind the labs of the relation extraction lesson. The same rules are in
 * public/learn-code/relation-extraction/label_by_list.py and score_facts.py. */

/* ---------------------------------------------------------------- labels from a list */

export const wordings = {
  founded: ['A founded B', 'founded'], started: ['B was started by A', 'founded'], works: ['A works for B', 'works_for'], spoke: ['A spoke at B', null],
  sued: ['A sued B', null], born: ['A was born in B', 'born_in'], grew: ['A grew up in B', null], returned: ['A returned to B', null],
};
export const listPairs = [
  { a: 'Nia Roth', b: 'Juno Works', kind: 'company', said: ['founded', 'spoke', 'sued'] },
  { a: 'Omar Pell', b: 'Kite Bakery', kind: 'company', said: ['started', 'spoke'] },
  { a: 'Iva Storm', b: 'Moss Textiles', kind: 'company', said: ['works', 'spoke', 'sued'] },
  { a: 'Karl Enz', b: 'Juno Works', kind: 'company', said: ['works', 'spoke', 'sued'] },
  { a: 'Nia Roth', b: 'Ghent', kind: 'city', said: ['grew', 'born', 'returned'] },
  { a: 'Omar Pell', b: 'Bern', kind: 'city', said: ['grew', 'returned'] },
  { a: 'Iva Storm', b: 'Ghent', kind: 'city', said: ['born', 'returned'] },
  { a: 'Karl Enz', b: 'Bern', kind: 'city', said: ['grew', 'returned'] },
];
export const listRelations = { founded: 'company', works_for: 'company', born_in: 'city' };
export const factKey = (pair, relation) => `${pair}:${relation}`;
export const startList = [factKey(0, 'founded'), factKey(1, 'founded'), factKey(2, 'works_for'), factKey(4, 'born_in'), factKey(5, 'born_in')];
export const sayWording = (id, pair) => wordings[id][0].replace('A', listPairs[pair].a).replace('B', listPairs[pair].b);

const rowsFor = relation => listPairs.flatMap((p, pair) => (p.kind === listRelations[relation] ? p.said.map(w => ({ pair, w })) : []));

/** Share of a wording's sentences that carry the label. Sentences set aside (null) are not counted. */
const sharesOf = (rows, labels) => {
  const got = {};
  rows.forEach(({ w }, i) => { if (labels[i] !== null) { got[w] ??= [0, 0]; got[w][0] += labels[i]; got[w][1] += 1; } });
  return got;
};

/** Labels of one relation: 1, 0, or null for a sentence set aside. `list` is a set of fact keys. */
export function labelRelation(relation, list, keepOne = false) {
  const rows = rowsFor(relation), labels = rows.map(r => (list.has(factKey(r.pair, relation)) ? 1 : 0));
  if (keepOne) {
    const share = sharesOf(rows, labels), score = i => share[rows[i].w][0] / share[rows[i].w][1];
    for (const pair of new Set(rows.map(r => r.pair))) {
      if (!list.has(factKey(pair, relation))) continue;
      const at = rows.map((r, i) => i).filter(i => rows[i].pair === pair);
      const best = at.reduce((a, b) => (score(b) > score(a) ? b : a));         // the first of equals
      at.forEach(i => { labels[i] = i === best ? 1 : null; });
    }
  }
  const says = rows.map(r => wordings[r.w][1] === relation), used = labels.map(y => y !== null);
  const count = test => rows.filter((_, i) => used[i] && test(i)).length;
  return {
    rows: rows.map((r, i) => ({ ...r, label: labels[i], says: says[i] })), shares: sharesOf(rows, labels),
    given: count(i => labels[i]), wrong: count(i => labels[i] && !says[i]), stated: count(i => says[i]), missed: count(i => says[i] && !labels[i]),
  };
}

/* ---------------------------------------------------------------- when is a fact right? */

export const scoreText = 'Ines Quell, who lives in Varna, left Plume Paper and now works for Orchid Steel, founded by Juri Kask.';
export const scoreWords = scoreText.match(/\w+|[^\w\s]/g);
const span = { ines: [0, 2, 'person'], varna: [6, 7, 'city'], plume: [9, 11, 'company'], orchid: [15, 17, 'company'], juri: [20, 22, 'person'] };
export const rightFacts = [[span.ines, 'lives_in', span.varna], [span.ines, 'left', span.plume], [span.ines, 'works_for', span.orchid], [span.juri, 'founded', span.orchid]];
const otherRelation = { lives_in: 'born_in', left: 'founded', works_for: 'left', founded: 'works_for' };
export const edits = [['end', 'cut a name short'], ['type', 'wrong type'], ['relation', 'other relation'], ['direction', 'turn round'], ['twice', 'give it twice'], ['removed', 'leave it out']];
export const spanText = ([s, e]) => scoreWords.slice(s, e).join(' ');

/** The predictions after the edits. `state` is one set of edit names for each right fact. */
export function predictedFacts(state) {
  return rightFacts.flatMap(([a, r, b], i) => {
    const on = state[i];
    if (on.has('removed')) return [];
    let first = a, second = b, relation = r;
    if (on.has('end')) { if (b[1] - b[0] > 1) second = [b[0], b[1] - 1, b[2]]; else first = [a[0], a[1] - 1, a[2]]; }      // Varna is one word: cut Ines Quell
    if (on.has('type')) second = [second[0], second[1], second[2] === 'company' ? 'city' : 'company'];
    if (on.has('relation')) relation = otherRelation[r];
    const fact = on.has('direction') ? [second, relation, first] : [first, relation, second];
    return on.has('twice') ? [fact, fact] : [fact];
  });
}
export const factId = ([a, r, b], strict) => JSON.stringify([strict ? a : a.slice(0, 2), r, strict ? b : b.slice(0, 2)]);
export function scoreFacts(right, given, strict) {
  const a = new Set(right.map(f => factId(f, strict))), b = new Set(given.map(f => factId(f, strict)));
  const hits = [...b].filter(k => a.has(k)).length;
  return { hits, given: b.size, stated: a.size, f1: a.size + b.size ? 2 * hits / (a.size + b.size) : null };
}

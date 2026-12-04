/* Models for the LLM Application Frameworks lesson. They mirror retrieval_pipeline.py:
 * the same four passages, lowercase word analyzer, positive-IDF BM25 variant
 * (log((N + 1) / (df + 0.5)), query terms counted once) and greedy whole-passage packing.
 * The labs offer only a few fixed ASCII questions, so the JS analyzer below and Python's
 * \w+ analyzer split them identically. */

export const evidenceDocuments = [{
  id: 'with',
  text: 'A with statement closes a file when its block finishes even if an exception occurs. Open text files with an explicit encoding.',
  url: 'https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files'
}, {
  id: 'close',
  text: 'Calling close releases a file resource. Reading or writing after the file is closed fails. Use a context manager to manage its lifetime.',
  url: 'https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files'
}, {
  id: 'finally',
  text: 'A finally clause runs during normal exit and exception propagation. It is useful for cleanup. Returning inside finally can override an earlier return.',
  url: 'https://docs.python.org/3/tutorial/errors.html#defining-clean-up-actions'
}, {
  id: 'dictionary',
  text: 'A dictionary maps unique keys to values. Assigning a value for an existing key replaces the old value. Membership checks whether a key exists.',
  url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries'
}];

export const lexicalWords = text => text.toLowerCase().match(/[a-z0-9_]+/g) || [];

const corpus = evidenceDocuments.map(doc => ({ ...doc, words: lexicalWords(doc.text) }));
export const documentLengths = Object.fromEntries(corpus.map(doc => [doc.id, doc.words.length]));
export const averageLength = corpus.reduce((s, d) => s + d.words.length, 0) / corpus.length;

/** term -> [{ id, count }] in corpus order: the inverted index the lesson draws. */
export function postings() {
  const index = new Map();
  for (const doc of corpus) {
    const counts = new Map();
    for (const word of doc.words) counts.set(word, (counts.get(word) || 0) + 1);
    for (const [term, count] of counts) {
      if (!index.has(term)) index.set(term, []);
      index.get(term).push({ id: doc.id, count });
    }
  }
  return index;
}

/** The term-frequency factor f(k1 + 1) / (f + k1(1 − b + b L / L̄)). */
export const frequencyFactor = (f, k1, b, length, average = averageLength) =>
  f ? f * (k1 + 1) / (f + k1 * (1 - b + b * length / average)) : 0;

export const rarity = df => (df ? Math.log((corpus.length + 1) / (df + 0.5)) : 0);

export function retrieveEvidence(query, k1 = 1.5, b = 0.75) {
  const terms = [...new Set(lexicalWords(query))].sort();
  return corpus.map(doc => {
    const contributions = terms.map(term => {
      const frequency = doc.words.filter(word => word === term).length;
      const df = corpus.filter(d => d.words.includes(term)).length;
      const idf = rarity(df);
      const factor = frequencyFactor(frequency, k1, b, doc.words.length);
      return { term, frequency, df, idf, factor, score: idf * factor };
    });
    return { ...doc, contributions, score: contributions.reduce((s, c) => s + c.score, 0) };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

/** Greedy whole-passage packing of the top `topK` matching passages into the evidence
 * allowance left after the instruction and output reservations. */
export function packEvidence(query, total = 60, instructions = 10, reserve = 20, topK = 3) {
  const budget = Math.max(0, total - instructions - reserve);
  const feasible = total >= instructions + reserve;
  let used = 0;
  const candidates = retrieveEvidence(query).filter(d => d.score > 0).slice(0, topK).map(d => {
    const start = used;
    const admitted = feasible && used + d.words.length <= budget;
    if (admitted) used += d.words.length;
    return { ...d, start, admitted };
  });
  return { budget, feasible, used, candidates, unused: Math.max(0, budget - used) };
}

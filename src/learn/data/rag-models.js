// Models behind the RAG lesson's figures. They repeat rag_common.py exactly:
// fixed word windows, containment of an evidence sentence, and the ranking metrics.
import { RAG_DATA } from './rag-data.js';

/** Words of a text as [start, end) character spans (Python: re.finditer(r"\S+")). */
export function wordSpans(text) {
  const spans = [];
  for (const m of text.matchAll(/\S+/g)) spans.push([m.index, m.index + m[0].length]);
  return spans;
}

/** Windows of `size` words that share `overlap` words, as in fixed_words(). */
export function fixedWords(text, size, overlap) {
  const words = wordSpans(text);
  const step = size - overlap, chunks = [];
  for (let first = 0; first < words.length; first += step) {
    const last = Math.min(first + size, words.length) - 1;
    chunks.push({ first, last, start: words[first][0], end: words[last][1] });
    if (last === words.length - 1) break;
  }
  return chunks;
}

/** Index of the word that contains character position `pos`. */
export function wordAt(words, pos) {
  const i = words.findIndex(([s, e]) => pos >= s && pos < e);
  return i < 0 ? words.findIndex(([s]) => s >= pos) : i;
}

export const contains = (chunk, [start, end]) => chunk.start <= start && end <= chunk.end;

export const gridEntry = (size, overlap) => RAG_DATA.grid.find(g => g.size === size && g.overlap === overlap);

/* Ranking metrics from each question's first ranks (one rank per evidence group, null if never found). */
export const recallAt = (first, k) => first.filter(r => r !== null && r <= k).length / first.length;
export const reciprocalRank = first => {
  const found = first.filter(r => r !== null);
  return found.length ? 1 / Math.min(...found) : 0;
};
/** nDCG@k with a gain of 1 at each rank where a not-yet-covered evidence group first appears. */
export function ndcgAt(first, k) {
  const gains = [...new Set(first.filter(r => r !== null && r <= k))];
  const dcg = gains.reduce((s, r) => s + 1 / Math.log2(r + 1), 0);
  let ideal = 0;
  for (let r = 1; r <= Math.min(first.length, k); r += 1) ideal += 1 / Math.log2(r + 1);
  return dcg / ideal;
}

export function methodScores(method, k) {
  const all = RAG_DATA.ranks.first[method];
  const mean = f => all.reduce((s, first) => s + f(first), 0) / all.length;
  return {
    recall: mean(first => recallAt(first, k)),
    mrr: mean(reciprocalRank),
    ndcg: mean(first => ndcgAt(first, k)),
    found: all.reduce((s, first) => s + first.filter(r => r !== null && r <= k).length, 0),
    groups: all.reduce((s, first) => s + first.length, 0),
  };
}

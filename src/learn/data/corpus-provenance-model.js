// Removal tracing and benchmark-overlap checks for the corpus-provenance lesson.
// Mirrors public/learn-code/corpus-provenance/remove_and_verify.py and contamination_check.py.
import { CORPUS } from './corpus-provenance-data.js';

export { CORPUS };
export const SCAN_N = 8;

/** Lower-case words with punctuation removed (the GPT-3 overlap convention). */
export function grams(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s]|_/gu, ' ').split(/\s+/).filter(Boolean);
}

export function ngrams(text, n) {
  const words = grams(text);
  const out = new Set();
  for (let i = 0; i + n <= words.length; i += 1) out.add(words.slice(i, i + n).join(' '));
  return out;
}

const firstShared = (a, b) => [...a].filter(g => b.has(g)).sort()[0];
const recordById = Object.fromEntries(CORPUS.records.map(r => [r.record_id, r]));
export const record = id => recordById[id];

/** Follow one removal request through identifiers, dedup lineage and a content scan. */
export function traceRemoval(requestId, keep) {
  const request = CORPUS.requests.find(r => r.request_id === requestId);
  const build = CORPUS.builds[keep];
  const lineage = Object.fromEntries(build.lineage.map(l => [l.record_id, l]));
  let matched = [];
  let removedTexts;
  if (request.scope === 'benchmark') {
    const item = CORPUS.benchmark.find(i => i.item_id === request.value);
    removedTexts = [item.question, item.answer];
  } else {
    const key = request.scope === 'author' ? 'author' : 'source_id';
    matched = CORPUS.records.filter(r => r[key] === request.value).map(r => r.record_id).sort();
    removedTexts = matched.map(id => recordById[id].text);
  }
  const survivors = [...new Set(matched.map(id => lineage[id].dedup || 'kept')
    .filter(d => d.startsWith('dropped')).map(d => d.split(' ').at(-1)))].sort();
  const target = new Set(removedTexts.flatMap(t => [...ngrams(t, SCAN_N)]));
  const byIdRecords = new Set([...matched.filter(id => 'shard' in lineage[id]), ...survivors]);
  const byId = build.chunks.filter(c => byIdRecords.has(c.record_id)).map(c => c.chunk_id);
  const content = build.chunks.filter(c => [...ngrams(c.text, SCAN_N)].some(g => target.has(g))).map(c => c.chunk_id);
  const drop = new Set([...byId, ...content]);
  const contentOnly = content.filter(id => !byId.includes(id));
  const shards = [0, 1, 2].map(i => {
    const before = build.chunks.filter(c => c.shard === i).length;
    const after = build.chunks.filter(c => c.shard === i && !drop.has(c.chunk_id)).length;
    return { shard: i, before, after, rebuilt: after !== before };
  });
  // Lanes: every record that the request reaches by any route, in reading order.
  const contentRecords = [...new Set(build.chunks.filter(c => contentOnly.includes(c.chunk_id)).map(c => c.record_id))];
  const laneIds = [...new Set([...matched, ...survivors, ...contentRecords])];
  const lanes = laneIds.map(id => {
    const l = lineage[id];
    const route = matched.includes(id) ? 'identifier' : survivors.includes(id) ? 'dedup' : 'content';
    const chunks = build.chunks.filter(c => c.record_id === id).map(c => ({ id: c.chunk_id, dropped: drop.has(c.chunk_id) }));
    return { id, route, source: recordById[id].source_id, author: recordById[id].author, policy: l.policy,
      dedup: l.dedup || null, shard: l.shard ?? null, chunks };
  });
  // Which removed text survives a dropped-chunk policy because it is shorter than the scan window?
  const survivingShort = removedTexts.filter(t => grams(t).length < SCAN_N);
  return { request, matched, survivors, byId, content, contentOnly, drop: [...drop].sort(), shards, lanes, survivingShort,
    remaining: build.chunks.length - drop.size };
}

/** Overlap of each benchmark item with training chunks or whole kept records at n words. */
export function contamination(n, unit, keep = 'earliest') {
  const build = CORPUS.builds[keep];
  const units = unit === 'chunks'
    ? build.chunks.map(c => ({ id: c.chunk_id, record: c.record_id, text: c.text }))
    : [...new Set(build.chunks.map(c => c.record_id))].map(id => ({
      id, record: id, text: build.chunks.filter(c => c.record_id === id).map(c => c.text).join(' ') }));
  return CORPUS.benchmark.map(item => {
    const hits = [];
    for (const field of ['question', 'answer']) {
      const g = ngrams(item[field], n);
      for (const u of units) {
        const shared = firstShared(g, ngrams(u.text, n));
        if (shared) hits.push({ field, unit: u.id, record: u.record, gram: shared });
      }
    }
    const words = grams(item.question);
    return { item, hits, words: words.length };
  });
}

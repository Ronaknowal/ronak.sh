// Models behind the RAG ingestion lesson's labs. They follow the lesson's programmes:
// LineageIndex.sync / AppendOnlyIndex / NoDeleteIndex (ingest_and_update.py),
// LineageIndex.search (lineage_store.py) and simulate (freshness_clocks.py).

const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Run snapshots 0..upTo through one pipeline: 'reconcile', 'append' or 'nodelete'. */
export function runPipeline(snapshots, pipeline, upTo) {
  const entries = new Map();          // key -> { doc, version, heading, acl, bornAt }
  const current = new Map();          // doc -> { version, acl, keys }
  const embeddedBy = [];
  for (let s = 0; s <= upTo; s += 1) {
    const snap = snapshots[s];
    let embedded = 0;
    for (const d of snap.documents) {
      const old = current.get(d.doc);
      if (pipeline === 'append') {
        if (old && old.version === d.version) continue;      // only the text is compared
        const keys = d.chunks.map(c => `${d.version}:${c.key}`);
        d.chunks.forEach((c, i) => entries.set(keys[i], { doc: d.doc, version: d.version, heading: c.heading, acl: d.acl, bornAt: s }));
        embedded += d.chunks.length;
        current.set(d.doc, { version: d.version, acl: d.acl, keys });
        continue;
      }
      if (old && old.version === d.version) {
        if (!sameList(old.acl, d.acl)) {                     // permissions live on every chunk
          old.keys.forEach(k => { entries.get(k).acl = d.acl; });
          old.acl = d.acl;
        }
        continue;
      }
      const kept = new Set(old ? old.keys : []);
      const keys = d.chunks.map(c => c.key);
      kept.forEach(k => { if (!keys.includes(k)) entries.delete(k); });
      d.chunks.forEach(c => {
        const fresh = !kept.has(c.key);
        if (fresh) embedded += 1;
        const bornAt = fresh ? s : entries.get(c.key).bornAt;
        entries.set(c.key, { doc: d.doc, version: d.version, heading: c.heading, acl: d.acl, bornAt });
      });
      current.set(d.doc, { version: d.version, acl: d.acl, keys });
    }
    if (pipeline === 'reconcile') {
      const listed = new Set(snap.documents.map(d => d.doc));
      [...current.keys()].filter(doc => !listed.has(doc)).forEach(doc => {
        current.get(doc).keys.forEach(k => entries.delete(k));
        current.delete(doc);
      });
    }
    embeddedBy.push(embedded);
  }
  return { entries, current, embeddedBy };
}

/** Compare a pipeline's entries with the document store as it is at that snapshot. */
export function auditEntries(snapshot, run) {
  const source = new Map(snapshot.documents.map(d => [d.doc, d]));
  const rows = [];
  run.entries.forEach((e, key) => {
    const d = source.get(e.doc);
    let problem = null;
    if (!d) problem = 'withdrawn';
    else if (d.version !== e.version) problem = 'stale';
    else if (!sameList(d.acl, e.acl)) problem = 'old permissions';
    rows.push({ key, ...e, problem });
  });
  return rows;
}

/** The status of a cached citation, checked against the pipeline's own index (as check_citation does). */
export function citationStatus(run, cite, groups) {
  const doc = run.current.get(cite.doc);
  const keyIn = k => k === cite.key || k.endsWith(`:${cite.key}`);
  if (!doc) return 'withdrawn: document deleted';
  if (!doc.acl.some(g => groups.includes(g))) return 'no longer permitted for this user';
  if (!doc.keys.some(keyIn)) return 'stale: passage changed';
  if (doc.version !== cite.version) return 'supported: passage unchanged in the newer version';
  return 'current';
}

/** The same citation checked against the document store itself. */
export function citationTruth(snapshot, cite, groups) {
  const d = snapshot.documents.find(x => x.doc === cite.doc);
  if (!d) return 'withdrawn: document deleted';
  if (!d.acl.some(g => groups.includes(g))) return 'no longer permitted for this user';
  if (!d.chunks.some(c => c.key === cite.key)) return 'stale: passage changed';
  if (d.version !== cite.version) return 'supported: passage unchanged in the newer version';
  return 'current';
}

/** Rank chunks by saved cosine; modes as in LineageIndex.search. */
export function rankChunks(chunks, scores, groups, k, mode) {
  const allowed = c => c.acl.some(g => groups.includes(g));
  const order = chunks.map((c, i) => ({ ...c, score: scores[i] }))
    .sort((a, b) => b.score - a.score);
  let pool = mode === 'filter first' ? order.filter(allowed) : order;
  let top = pool.slice(0, k);
  if (mode === 'filter after top-k') top = top.filter(allowed);
  return { order, top: top.map(c => c.key), allowed };
}

/** freshness_clocks.py simulate(): one request per hour; returns versions served and index time. */
export function simulateClocks({ syncEvery, ttl, invalidate, edited = 10, hours = 96 }) {
  let indexVersion = 'v1', indexFrom = null, entry = null;
  const served = [];
  const builds = [];
  for (let hour = 0; hour < hours; hour += 1) {
    const source = hour >= edited ? 'v2' : 'v1';
    if (hour % syncEvery === 0 && indexVersion !== source) {
      indexVersion = source; indexFrom = hour;
      if (invalidate && entry && entry.version !== indexVersion) entry = null;
    }
    if (entry === null || hour >= entry.built + ttl) {
      entry = { version: indexVersion, built: hour };
      builds.push(hour);
    }
    served.push(entry.version);
  }
  return { served, indexFrom, builds };
}

import { data, num, Table } from './HybridSearchShared.jsx';

const kinds = [['all', 'all 33'], ['identifier', 'identifier 11'], ['paraphrase', 'paraphrase 11'], ['mixed', 'mixed 11']];
const triple = m => <span className="hs-triple"><span>{num(m.recall)}</span> <span>{num(m.mrr)}</span> <span>{num(m.ndcg)}</span></span>;

/** Test-set results from fusion.py: recall@5 · MRR@10 · nDCG@10 per question type. */
export function HsResultTable({ rows }) {
  if (rows === 'decisions') {
    return <Table label="Starting decisions for a retrieval stack" headers={['Situation', 'Start with', 'Why']} rows={[
      ['Questions are mostly codes, part numbers, citations', 'BM25 (with an identifier-preserving tokeniser)', 'Exact tokens decide relevance; the dense channel confuses near-identical identifiers.'],
      ['Questions are mostly natural language about the same topics', 'Dense retrieval', 'Wording differs from the documents; BM25 misses documents that share no word.'],
      ['A mix of both, the usual case for a help or RAG system', 'Hybrid: BM25 + dense, fused', 'Avoids each channel’s bad cases; tune k or α on validation questions.'],
      ['Top results must be right and a few hundred milliseconds are available', 'Hybrid, then try a cross-encoder on a short list', 'Joint attention can reorder the shortlist well, but it lowered quality on this lesson’s knowledge base; keep it only if validation questions show a gain, and choose K from a quality-against-time curve.'],
      ['Vocabulary mismatch but an inverted index is required', 'A trained learned-sparse model (SPLADE)', 'Adds expansion terms while keeping posting lists; check how it tokenises identifiers.'],
    ]} />;
  }
  const names = Object.keys(data.results).filter(n => rows === 'fusion' || n === 'BM25' || n.startsWith('dense'));
  return <Table label="Test questions: recall@5, MRR@10 and nDCG@10, one per line in each cell"
    note="Test questions. Each cell lists recall@5, MRR@10 and nDCG@10, one per line; the column gives the question type and count."
    headers={['System', ...kinds.map(([, t]) => t)]}
    rows={names.map(n => [n, ...kinds.map(([k]) => triple(data.results[n][k]))])} />;
}

/** rerank.py: quality and time against the shortlist size K. */
export function HsDepthTable() {
  const d = data.depth;
  return <Table label="Reranking the top K fused documents: test metrics and median cross-encoder time"
    headers={['K', 'time per question (ms)', 'test recall@5', 'test MRR@10', 'test nDCG@10']}
    rows={d.depths.map(k => [String(k), num(d.latency_ms[k], 1), num(d.test[k].recall), num(d.test[k].mrr), num(d.test[k].ndcg)])} />;
}

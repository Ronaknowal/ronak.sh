import { useMemo, useState } from 'react';
import {
  data, hue, termHue, docById, queryById, num, Drawing, Range, Choice,
  rrf, convex, metrics, nb,
} from './HybridSearchShared.jsx';

// ---------------------------------------------------------------- BM25 lab
const mini = data.mini;
const N = mini.tokens.length;
const lengths = mini.tokens.map(t => t.length);
const avgdl = lengths.reduce((a, b) => a + b, 0) / N;
const terms = [...new Set(mini.query)];

function idf(term, kind) {
  const n = mini.postings[term].length, ratio = (N - n + 0.5) / (n + 0.5);
  return kind === 'rsj' ? Math.log(ratio) : Math.log(1 + ratio);
}
function contributions(k1, b, kind) {
  return mini.tokens.map((_, doc) => terms.map(term => {
    const post = mini.postings[term].find(([d]) => d === doc);
    if (!post) return 0;
    const tf = post[1], norm = k1 * (1 - b + b * lengths[doc] / avgdl);
    return idf(term, kind) * tf * (k1 + 1) / (tf + norm);
  }));
}
// A fixed horizontal scale per IDF variant, wide enough for every slider position.
function extent(kind) {
  let low = 0, high = 0;
  for (let k1 = 0; k1 <= 3.0001; k1 += 0.1) for (let b = 0; b <= 1.0001; b += 0.05) {
    for (const row of contributions(k1, b, kind)) {
      low = Math.min(low, row.filter(x => x < 0).reduce((s, x) => s + x, 0));
      high = Math.max(high, row.filter(x => x > 0).reduce((s, x) => s + x, 0));
    }
  }
  return [low, high];
}

function IndexDrawing({ kind }) {
  return <Drawing label="Inverted index for the four-document example: each query term points to its posting list of documents and term frequencies"
    width={720} height={terms.length * 54 + 34} narrow={{ width: 380, height: terms.length * 54 + 34 }}>
    {small => {
      const chipX = small ? 122 : 230, chipW = small ? 58 : 118;
      return <g>
        <text x={10} y={20} className="hs-muted">term · n · idf</text>
        <text x={chipX} y={20} className="hs-muted">{small ? 'postings: doc ×tf' : 'posting list: document × term frequency'}</text>
        {terms.map((term, i) => {
          const y = 34 + i * 54, color = termHue[i];
          return <g key={term}>
            <rect x={10} y={y} width={small ? 106 : 200} height={44} fill={`${color}22`} stroke={color} />
            <text x={18} y={y + 18} fill={color}>{term}</text>
            <text x={18} y={y + 37}>n {mini.postings[term].length} · {num(idf(term, kind))}</text>
            {mini.postings[term].map(([doc, tf], j) => <g key={doc}>
              <rect x={chipX + j * (chipW + 6)} y={y + 6} width={chipW} height={32} fill="#1b1d24" stroke={color} />
              <text x={chipX + j * (chipW + 6) + chipW / 2} y={y + 27} textAnchor="middle">m{doc + 1} ×{tf}</text>
            </g>)}
          </g>;
        })}
      </g>;
    }}
  </Drawing>;
}

function ScoreBars({ k1, b, kind }) {
  const rows = contributions(k1, b, kind);
  const [low, high] = useMemo(() => extent(kind), [kind]);
  return <Drawing label="Each document's BM25 score drawn as stacked contributions of the query terms"
    width={720} height={4 * 58 + 40} narrow={{ width: 380, height: 4 * 74 + 40 }}>
    {small => {
      const x0 = small ? 10 : 190, x1 = small ? 300 : 620;
      const scale = v => x0 + (x1 - x0) * (v - low) / (high - low);
      const zero = scale(0);
      return <g>
        <line x1={zero} y1={22} x2={zero} y2={small ? 4 * 74 + 28 : 4 * 58 + 28} stroke="#d0d3dc" />
        <text x={zero} y={17} textAnchor="middle" className="hs-muted">0</text>
        {zero - x0 > 40 && <text x={x0} y={17} className="hs-muted">{num(low, 1)}</text>}
        {x1 - zero > 40 && <text x={x1} y={17} textAnchor="end" className="hs-muted">{num(high, 1)}</text>}
        {rows.map((parts, doc) => {
          const y = small ? 30 + doc * 74 + 22 : 30 + doc * 58;
          let pos = 0, neg = 0;
          const total = parts.reduce((s, x) => s + x, 0);
          return <g key={doc}>
            <text x={10} y={small ? y - 6 : y + 19}>m{doc + 1} · {lengths[doc]} tokens</text>
            {parts.map((v, t) => {
              if (v === 0) return null;
              const start = v > 0 ? pos : neg + v;
              if (v > 0) pos += v; else neg += v;
              const a = scale(start), w = scale(start + Math.abs(v)) - a;
              return <rect key={t} x={a} y={y + 4} width={Math.max(w, 0.5)} height={22} fill={termHue[t]} stroke="#121318" />;
            })}
            <text x={small ? 372 : 712} y={y + 21} textAnchor="end" fill={hue.text}>{num(total)}</text>
          </g>;
        })}
      </g>;
    }}
  </Drawing>;
}

export function HsBm25Lab() {
  const [k1, setK1] = useState(1.2), [b, setB] = useState(0.75), [kind, setKind] = useState('lucene');
  const totals = contributions(k1, b, kind).map((p, d) => [d, p.reduce((s, x) => s + x, 0)]).sort((x, y) => y[1] - x[1] || x[0] - y[0]);
  return <section className="hs-lab" id="hs-bm25-lab" aria-label="BM25 index and score lab">
    <IndexDrawing kind={kind} />
    <ScoreBars k1={k1} b={b} kind={kind} />
    <div className="hs-controls">
      <Choice label="IDF" value={kind} onChange={setKind} options={[['lucene', 'Lucene, log(1 + …)'], ['rsj', 'Robertson–Spärck Jones']]} />
      <button type="button" onClick={() => { setK1(1.2); setB(0.75); setKind('lucene'); }}>Reset</button>
      <Range label={<span>k<sub>1</sub></span>} value={k1} min={0} max={3} step={0.1} onChange={setK1} display={v => num(v, 1)} />
      <Range label="b" value={b} min={0} max={1} step={0.05} onChange={setB} display={v => num(v, 2)} />
    </div>
    <p className="hs-readout" aria-live="polite">Ranking: {totals.map(([d, s]) => `m${d + 1} (${num(s)})`).join(' > ')}.</p>
  </section>;
}

// ---------------------------------------------------------------- fusion lab
const validation = data.queries.filter(q => q.split === 'validation');

function fuse(qid, method, k, alpha) {
  const { bm25, dense } = data.channels[qid];
  return method === 'rrf' ? rrf([bm25, dense], k) : convex(bm25, dense, alpha);
}

function Columns({ qid, fused }) {
  const { bm25, dense } = data.channels[qid];
  const rel = queryById[qid].relevant;
  const rows = 8;
  return <Drawing label="BM25 top eight, fused top eight and dense top eight, with lines joining the same document"
    width={720} height={rows * 36 + 44} narrow={{ width: 380, height: rows * 36 + 44 }}>
    {small => {
      const w = small ? 104 : 196, xs = small ? [4, 138, 272] : [8, 262, 516];
      const cols = [bm25.slice(0, rows), fused.slice(0, rows), dense.slice(0, rows)];
      const tones = [hue.sparse, hue.fused, hue.dense];
      const titles = small ? ['BM25', 'fused', 'dense'] : ['BM25 (score)', 'fused (score)', 'dense (cosine)'];
      const yOf = (col, doc) => { const i = cols[col].findIndex(([d]) => d === doc); return i < 0 ? null : 40 + i * 36 + 15; };
      return <g>
        {titles.map((t, c) => <text key={t} x={xs[c] + w / 2} y={22} textAnchor="middle" fill={tones[c]}>{t}</text>)}
        {cols[1].map(([doc]) => [0, 2].map(c => {
          const y0 = yOf(c, doc);
          if (y0 === null) return null;
          const y1 = yOf(1, doc);
          return c === 0
            ? <line key={`${doc}${c}`} x1={xs[0] + w} y1={y0} x2={xs[1]} y2={y1} stroke={hue.sparse} strokeOpacity="0.7" />
            : <line key={`${doc}${c}`} x1={xs[2]} y1={y0} x2={xs[1] + w} y2={y1} stroke={hue.dense} strokeOpacity="0.7" />;
        }))}
        {cols.map((list, c) => list.map(([doc, score], i) => {
          const y = 40 + i * 36, grade = rel[doc];
          return <g key={`${c}${doc}`}>
            <rect x={xs[c]} y={y} width={w} height={30} fill={`${tones[c]}1f`} stroke={grade ? '#ffffff' : tones[c]} strokeWidth={grade ? 2.5 : 1} />
            <text x={xs[c] + 8} y={y + 20}>{doc}{grade ? ` ✓${grade}` : ''}</text>
            {!small && <text x={xs[c] + w - 8} y={y + 20} textAnchor="end">{num(score, c === 1 ? 4 : 3)}</text>}
          </g>;
        }))}
      </g>;
    }}
  </Drawing>;
}

export function HsFusionLab() {
  const [qid, setQid] = useState('q19'), [method, setMethod] = useState('rrf');
  const [k, setK] = useState(60), [alpha, setAlpha] = useState(0.5);
  const fused = fuse(qid, method, k, alpha);
  const one = metrics(fused.map(([d]) => d), queryById[qid].relevant);
  const mean = validation.map(q => metrics(fuse(q.id, method, k, alpha).map(([d]) => d), q.relevant))
    .reduce((s, m) => ({ recall: s.recall + m.recall / validation.length, mrr: s.mrr + m.mrr / validation.length, ndcg: s.ndcg + m.ndcg / validation.length }), { recall: 0, mrr: 0, ndcg: 0 });
  return <section className="hs-lab" id="hs-fusion-lab" aria-label="Fusion lab">
    <p className="hs-question">Question {qid}: <em>{nb(queryById[qid].text)}</em></p>
    <Columns qid={qid} fused={fused} />
    <div className="hs-controls">
      <Choice label="Validation question" value={qid} onChange={setQid} options={validation.map(q => [q.id, q.id])} />
      <Choice label="Fusion" value={method} onChange={setMethod} options={[['rrf', 'RRF'], ['convex', 'min–max convex']]} />
      {method === 'rrf'
        ? <Range label="RRF k" value={k} min={1} max={100} step={1} onChange={setK} />
        : <Range label="α, dense weight" value={alpha} min={0} max={1} step={0.05} onChange={setAlpha} display={v => num(v, 2)} />}
    </div>
    <p className="hs-readout" aria-live="polite">
      Fused top three: {fused.slice(0, 3).map(([d]) => `${d} ${nb(docById[d].title)}`).join('; ')}.
      {' '}This question: nDCG@10 <strong>{num(one.ndcg)}</strong>.
      {' '}Mean over the {validation.length} validation questions: recall@5 <strong>{num(mean.recall)}</strong>,
      {' '}MRR@10 <strong>{num(mean.mrr)}</strong>, nDCG@10 <strong>{num(mean.ndcg)}</strong>.
    </p>
  </section>;
}

// ---------------------------------------------------------------- shortlist depth lab
const depth = data.depth;

/** One small plot against log K. series: [{name, values, tone, dashed}]. */
function Curve({ label, series, at, format, unit, low, high }) {
  const ks = depth.depths;
  return <Drawing label={label} width={720} height={230} narrow={{ width: 380, height: 250 }}>
    {small => {
      const x0 = small ? 74 : 86, x1 = small ? 286 : 600, y0 = 34, y1 = 180;
      const x = kk => x0 + (x1 - x0) * Math.log(kk) / Math.log(ks[ks.length - 1]);
      const y = v => y1 - (y1 - y0) * (v - low) / (high - low);
      const i = ks.indexOf(at);
      return <g>
        <text x={x0} y={20}>{unit}</text>
        <line x1={x0} y1={y1} x2={x1} y2={y1} stroke="#d0d3dc" />
        <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="#d0d3dc" />
        {[low, high].map(v => <text key={v} x={x0 - 14} y={y(v) + 5} textAnchor="end" className="hs-muted">{format(v)}</text>)}
        {(small ? [1, 5, 20, 50] : [1, 2, 5, 10, 20, 50]).map(kk => <text key={kk} x={x(kk)} y={y1 + 20} textAnchor="middle" className="hs-muted">{kk}</text>)}
        <text x={x1} y={y1 + 42} textAnchor="end" className="hs-muted">shortlist size K (log scale)</text>
        <line x1={x(at)} x2={x(at)} y1={y0} y2={y1} stroke="#ffffff" strokeDasharray="3 4" />
        {series.map(({ name, values, tone, dashed }, n) => <g key={name}>
          <polyline points={ks.map((kk, j) => `${x(kk)},${y(values[j])}`).join(' ')} fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={dashed ? '7 5' : undefined} />
          {ks.map((kk, j) => <circle key={kk} cx={x(kk)} cy={y(values[j])} r={j === i ? 6.5 : 3.5} fill={j === i ? '#ffffff' : tone} stroke={tone} strokeWidth="2" />)}
          <text x={x1 + 12} y={y(values[values.length - 1]) + 5 + (series.length > 1 ? (n ? 9 : -9) : 0)} fill={tone}>{name}</text>
        </g>)}
      </g>;
    }}
  </Drawing>;
}

export function HsDepthLab() {
  const ks = depth.depths;
  const [index, setIndex] = useState(ks.indexOf(20));
  const K = ks[index];
  const v = depth.validation[K], t = depth.test[K];
  const latency = ks.map(kk => depth.latency_ms[kk]);
  return <section className="hs-lab" id="hs-depth-lab" aria-label="Rerank shortlist size lab">
    <Curve label="nDCG@10 after reranking the top K fused documents, validation and test questions" at={K}
      series={[{ name: 'validation', values: ks.map(kk => depth.validation[kk].ndcg), tone: hue.rerank },
        { name: 'test', values: ks.map(kk => depth.test[kk].ndcg), tone: hue.fused, dashed: true }]}
      format={x => num(x, 2)} unit="nDCG@10" low={0.8} high={1} />
    <Curve label="Cross-encoder time per question against K" at={K}
      series={[{ name: 'time', values: latency, tone: hue.sparse }]}
      format={x => `${Math.round(x)} ms`} unit="cross-encoder time per question (ms)" low={0} high={Math.ceil(Math.max(...latency) / 100) * 100} />
    <div className="hs-controls">
      <Range label="Shortlist size K" value={index} min={0} max={ks.length - 1} step={1} onChange={setIndex} display={i => String(ks[i])} />
    </div>
    <p className="hs-readout" aria-live="polite">
      Reranking the top <strong>{K}</strong>{K === 1 ? ' does not reorder the fused list' : ''}: nDCG@10 <strong>{num(v.ndcg)}</strong> on validation
      and <strong>{num(t.ndcg)}</strong> on test; test recall@5 <strong>{num(t.recall)}</strong>.
      {' '}Cross‑encoder time <strong>{num(depth.latency_ms[K], 1)} ms</strong> per question (median over the validation questions).
    </p>
  </section>;
}

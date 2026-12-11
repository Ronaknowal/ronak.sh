import { Arrow, Box, Drawing, Figure, GRID, HUE, INK, MUTED, RULE, fmt } from './EmbeddingVectorDbShared.jsx';
import { EV_DATA } from '../../data/embedding-vector-db-data.js';
import { pqToy, PQ_TOY } from '../../data/embedding-vector-db-models.js';

const charW = 7.8;                       // approximate width of one 14-unit character
const chipW = t => Math.max(26, t.length * charW + 14);

/* 1. From a sentence to a unit vector. */
function anatomyLayout(tokens, small) {
  const W = small ? 340 : 700, x0 = 10;
  const rows = [];
  let row = [], used = 0;
  tokens.forEach(t => {
    const w = chipW(t);
    if (used + w > W && row.length) { rows.push(row); row = []; used = 0; }
    row.push({ t, w, x: x0 + used });
    used += w + 6;
  });
  rows.push(row);
  const chipY = i => 56 + i * 34;
  const encY = chipY(rows.length - 1) + 40;
  const colTop = encY + 72;
  const nCols = tokens.length;
  const colGap = Math.min(30, (W - 20) / nCols);
  const colX = i => x0 + 10 + i * colGap;
  const cell = Math.min(12, colGap - 4);
  const colBottom = colTop + 6 * (cell + 2);
  const poolY = colBottom + 40;
  const pooledX = small ? 60 : 130;
  const circle = small ? { cx: 170, cy: poolY + 230, r: 95 } : { cx: 490, cy: Math.max(poolY + 40, colBottom + 110), r: 95 };
  const h = Math.max(poolY + 100, circle.cy + circle.r + 34);
  return { W, x0, rows, chipY, encY, colTop, nCols, colX, cell, colBottom, poolY, circle, pooledX, h };
}

export function EvAnatomy() {
  const { pieces, passages } = EV_DATA.anatomy;
  const tokens = ['[CLS]', ...pieces, '[SEP]'];
  return <Figure id="anatomy" caption={`The query is cut into ${pieces.length} word pieces, and the encoder adds [CLS] at the start and [SEP] at the end. Six transformer layers turn the ${tokens.length} tokens into ${tokens.length} vectors of 384 numbers each (one column per token; six cells stand for the 384). Mean pooling averages the columns of the real tokens into one vector; CLS pooling would keep the first column only. Dividing by the length puts the vector on the unit sphere. The circle shows each passage at its true angle to the query, arccos of the cosine printed by embed_corpus.py; angles between two passages are not drawn to scale.`}>
    <Drawing mechanism="embedding-anatomy" label="Word pieces, encoder, token vectors, mean pooling, normalising, and the query among four passages on the unit circle" width={720} height={anatomyLayout(tokens, false).h} narrow={{ width: 360, height: anatomyLayout(tokens, true).h }}>
      {small => {
        const { W, x0, rows, chipY, encY, colTop, nCols, colX, cell, colBottom, poolY, circle, pooledX } = anatomyLayout(tokens, small);
        return <g>
          <text x={x0} y={18} fill={HUE.query}>{`query: “${EV_DATA.anatomy.query}”`}</text>
          {rows.map((r, i) => r.map(c => <g key={`${i}-${c.x}`}>
            <rect x={c.x} y={chipY(i) - 18} width={c.w} height={26} rx="3" fill={`${HUE.query}18`} stroke={c.t.startsWith('[') ? MUTED : HUE.query} strokeDasharray={c.t.startsWith('[') ? '4 3' : undefined} />
            <text x={c.x + c.w / 2} y={chipY(i)} textAnchor="middle" fill={INK}>{c.t}</text>
          </g>))}
          <rect x={x0} y={encY} width={W} height={40} rx="4" fill={`${MUTED}14`} stroke={MUTED} />
          <text x={x0 + W / 2} y={encY + 25} textAnchor="middle" fill={INK}>{small ? 'encoder: 6 transformer layers' : 'encoder: 6 transformer layers, every token attends to every token'}</text>
          <Arrow x1={x0 + W / 2} y1={chipY(rows.length - 1) + 10} x2={x0 + W / 2} y2={encY - 2} />
          {tokens.map((t, i) => <g key={t + i}>
            <line x1={colX(i) + cell / 2} x2={colX(i) + cell / 2} y1={encY + 40} y2={encY + 46} stroke={RULE} />
            {Array.from({ length: 6 }, (_, k) => <rect key={k} x={colX(i)} y={colTop + k * (cell + 2)} width={cell} height={cell}
              fill={HUE.query} fillOpacity={0.18 + 0.6 * Math.abs(Math.sin(1.7 * i + 2.3 * k))} stroke={i === 0 ? 'white' : 'none'} strokeWidth={i === 0 ? 1.2 : 0} />)}
          </g>)}
          <text x={x0} y={colTop - 6} fill={MUTED}>{`${tokens.length} token vectors × 384`}</text>
          {/* mean pooling bracket over the real tokens */}
          <path d={`M${colX(0)} ${colBottom + 6} v8 H${colX(nCols - 1) + cell} v-8`} fill="none" stroke={HUE.query} strokeWidth="1.5" />
          <Arrow x1={(colX(0) + colX(nCols - 1) + cell) / 2} y1={colBottom + 14} x2={pooledX + cell / 2} y2={poolY - 4} tone={HUE.query} />
          {Array.from({ length: 6 }, (_, k) => <rect key={k} x={pooledX} y={poolY + k * (cell + 2)} width={cell} height={cell} fill={HUE.query} fillOpacity={0.5} stroke={HUE.query} />)}
          <text x={pooledX + cell + 10} y={poolY + 14} fill={INK}>mean pooling</text>
          <text x={pooledX + cell + 10} y={poolY + 34} fill={MUTED}>(CLS pooling keeps</text>
          <text x={pooledX + cell + 10} y={poolY + 52} fill={MUTED}>the outlined column)</text>
          <text x={pooledX + cell + 10} y={poolY + 80} fill={INK}>÷ length → unit vector</text>
          {/* unit circle with the query and three passages at their true angles */}
          <circle cx={circle.cx} cy={circle.cy} r={circle.r} fill="none" stroke={RULE} />
          <circle cx={circle.cx} cy={circle.cy} r="3" fill={MUTED} />
          {(() => {
            const SIDE = { escape: 1, unescape: -1, quoteattr: -1, quote: 1 };
            const items = [{ name: 'query', cos: 1, tone: HUE.query, side: 1 }, ...passages.map(p => ({ ...p, tone: HUE[p.tone], side: SIDE[p.name] ?? 1 }))]
              .map((p, i) => {
                const a = Math.acos(Math.min(1, p.cos)) * (i === 0 ? 0 : p.side);
                return { ...p, a, x: circle.cx + circle.r * Math.cos(a), y: circle.cy - circle.r * Math.sin(a), ly: circle.cy - (circle.r + 12) * Math.sin(a) + 5 };
              });
            // keep labels on the same side at least 18 units apart vertically
            [1, -1].forEach(side => {
              const same = items.filter((p, i) => i > 0 && p.side === side).sort((u, v) => u.ly - v.ly);
              for (let k = 1; k < same.length; k += 1) if (same[k].ly - same[k - 1].ly < 18) same[k - 1].ly = same[k].ly - 18;
            });
            return items.map((p, i) => {
              const lx = circle.cx + (circle.r + 12) * Math.cos(p.a);
              const right = Math.cos(p.a) > 0.2;
              return <g key={p.name}>
                <Arrow x1={circle.cx} y1={circle.cy} x2={p.x} y2={p.y} tone={p.tone} width={2.5} />
                <text x={lx} y={p.ly} textAnchor={right ? 'start' : 'end'} fill={p.tone}>{i === 0 ? 'query' : `${p.name} ${fmt(p.cos, 3)}`}</text>
              </g>;
            });
          })()}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 2. Bi-encoder and cross-encoder. */
export function EvEncoders() {
  return <Figure id="encoders" caption="Left (upper on a phone): a bi-encoder embeds the query and each passage separately with the same weights, so passage vectors are computed once when the corpus is indexed and a query costs one encoder run plus a vector search. Right (lower): a cross-encoder reads the query and one passage together, so every word of each can attend to every word of the other. It scores pairs more accurately but must run once per candidate at query time, which is why it re-ranks a short list instead of searching a corpus.">
    <Drawing mechanism="bi-cross-encoder" label="A bi-encoder embeds query and passage separately; a cross-encoder reads them together and outputs one score" width={720} height={250} narrow={{ width: 360, height: 500 }}>
      {small => {
        const right = small ? { x: 0, y: 250 } : { x: 370, y: 0 };
        return <g>
          <text x={10} y={20} fill={MUTED}>bi-encoder (retrieval)</text>
          <Box x={10} y={36} w={140} h={36} label="query" tone={HUE.query} />
          <Box x={190} y={36} w={140} h={36} label="passage" tone={HUE.positive} />
          <Arrow x1={80} y1={72} x2={80} y2={96} />
          <Arrow x1={260} y1={72} x2={260} y2={96} />
          <Box x={10} y={98} w={140} h={36} label="encoder" />
          <Box x={190} y={98} w={140} h={36} label="same encoder" />
          <Arrow x1={80} y1={134} x2={80} y2={158} tone={HUE.query} />
          <Arrow x1={260} y1={134} x2={260} y2={158} tone={HUE.positive} />
          <text x={80} y={176} textAnchor="middle" fill={HUE.query}>vector q</text>
          <text x={260} y={176} textAnchor="middle" fill={HUE.positive}>vector p (stored)</text>
          <Arrow x1={110} y1={190} x2={150} y2={212} />
          <Arrow x1={230} y1={190} x2={190} y2={212} />
          <text x={170} y={234} textAnchor="middle" fill={INK}>score = q · p</text>
          <g transform={`translate(${right.x} ${right.y})`}>
            <text x={10} y={20} fill={MUTED}>cross-encoder (re-ranking)</text>
            <rect x={10} y={36} width={150} height={36} rx="4" fill={`${HUE.query}1c`} stroke={HUE.query} strokeWidth="1.5" />
            <text x={85} y={59} textAnchor="middle" fill={INK}>query</text>
            <rect x={160} y={36} width={170} height={36} rx="4" fill={`${HUE.positive}1c`} stroke={HUE.positive} strokeWidth="1.5" />
            <text x={245} y={59} textAnchor="middle" fill={INK}>passage</text>
            <Arrow x1={170} y1={72} x2={170} y2={96} />
            <Box x={10} y={98} w={320} h={36} label="encoder over both texts at once" />
            <Arrow x1={170} y1={134} x2={170} y2={158} />
            <text x={170} y={176} textAnchor="middle" fill={INK}>one relevance score</text>
            <text x={170} y={210} textAnchor="middle" fill={MUTED}>no vector to store:</text>
            <text x={170} y={230} textAnchor="middle" fill={MUTED}>run once per candidate</text>
          </g>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Cosine, dot product and distance; an unnormalised vector. */
export function EvMetrics() {
  const A = 35 * Math.PI / 180, B = 70 * Math.PI / 180;
  const ca = Math.cos(A), cb = Math.cos(B);
  return <Figure id="metrics" caption={`Three unit vectors and one that is not. The query q (amber) makes an angle of 35° with a (cyan) and 70° with b (blue), so cos = ${fmt(ca, 3)} and ${fmt(cb, 3)}; for unit vectors these are also the dot products, and the squared distances 2 − 2 cos = ${fmt(2 - 2 * ca, 3)} and ${fmt(2 - 2 * cb, 3)} rank them the same way. The dashed vector is b stored three times as long. Its angle, and so its cosine, stay the same, but its dot product with q becomes ${fmt(3 * cb, 3)}, larger than a's ${fmt(ca, 3)}: an index that ranks by dot product now puts b first.`}>
    <Drawing mechanism="similarity-metrics" label="Unit vectors at 35 and 70 degrees from the query, and the second vector stretched to length three" width={720} height={340} narrow={{ width: 360, height: 340 }}>
      {small => {
        const ox = small ? 60 : 200, oy = small ? 318 : 318, r = small ? 90 : 95;
        const pt = (ang, len) => [ox + len * r * Math.cos(ang), oy - len * r * Math.sin(ang)];
        const [qx, qy] = pt(0, 1), [ax, ay] = pt(A, 1), [bx, by] = pt(B, 1), [b3x, b3y] = pt(B, 3);
        return <g>
          <path d={`M${ox + r} ${oy} A${r} ${r} 0 0 0 ${ox} ${oy - r}`} fill="none" stroke={RULE} strokeDasharray="4 4" />
          <text x={ox + r + 8} y={oy - 34} fill={MUTED}>unit circle</text>
          <Arrow x1={ox} y1={oy} x2={b3x} y2={b3y} tone={HUE.item} dashed />
          <Arrow x1={ox} y1={oy} x2={qx} y2={qy} tone={HUE.query} width={2.5} />
          <Arrow x1={ox} y1={oy} x2={ax} y2={ay} tone={HUE.positive} width={2.5} />
          <Arrow x1={ox} y1={oy} x2={bx} y2={by} tone={HUE.item} width={2.5} />
          <text x={qx + 8} y={qy + 5} fill={HUE.query}>q</text>
          <text x={ax + 8} y={ay} fill={HUE.positive}>a</text>
          <text x={bx - 14} y={by - 6} textAnchor="end" fill={HUE.item}>b</text>
          <text x={b3x + 8} y={b3y + 10} fill={HUE.item}>3b</text>
          <path d={`M${ox + 34} ${oy} A34 34 0 0 0 ${ox + 34 * Math.cos(A)} ${oy - 34 * Math.sin(A)}`} fill="none" stroke={HUE.positive} />
          {!small && <g>
            <text x={380} y={60} fill={INK}>{`a:   cos ${fmt(ca, 3)}   dot ${fmt(ca, 3)}`}</text>
            <text x={380} y={90} fill={INK}>{`b:   cos ${fmt(cb, 3)}   dot ${fmt(cb, 3)}`}</text>
            <text x={380} y={120} fill={HUE.wrong}>{`3b: cos ${fmt(cb, 3)}   dot ${fmt(3 * cb, 3)}`}</text>
            <text x={380} y={160} fill={MUTED}>ranking by dot product:</text>
            <text x={380} y={184} fill={MUTED}>3b, then a, then b</text>
          </g>}
          {small && <g>
            <text x={190} y={40} fill={INK}>{`a: cos ${fmt(ca, 3)}`}</text>
            <text x={190} y={64} fill={INK}>{`b: cos ${fmt(cb, 3)}`}</text>
            <text x={190} y={88} fill={HUE.wrong}>{`3b: dot ${fmt(3 * cb, 3)}`}</text>
          </g>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. Product quantisation and asymmetric distance computation. */
export function EvPq() {
  const r = pqToy();
  const num = (v, d) => v.toFixed(d).replace('-', '−');
  const { x, q, books } = PQ_TOY;
  return <Figure id="pq" caption={`A tiny version of product quantisation. The stored vector x has 8 numbers, cut into 4 sub-vectors of 2. Each sub-space has its own codebook of 4 centroids learnt by k-means, so each sub-vector is replaced by the index of its nearest centroid: the codes ${r.codes.join(', ')}. (Real indexes use 256 centroids, so each code is one byte.) At query time the full-precision query is cut the same way, and one table per sub-space holds the inner product of the query piece with every centroid. The score of x is four table lookups added up: ${r.lookups.map(v => v.toFixed(3)).join(' + ')} = ${r.adc.toFixed(3)}, close to the exact inner product ${r.exact.toFixed(3)}.`}>
    <Drawing mechanism="pq-adc" label="A vector split into four sub-vectors, each replaced by a codebook index, and the query’s lookup tables summed" width={720} height={400} narrow={{ width: 360, height: 560 }}>
      {small => {
        const cw = small ? 40 : 56;
        const colX = j => (small ? 20 : 120) + j * (small ? 82 : 140);
        const tableY = small ? 260 : 200;
        return <g>
          <text x={10} y={20} fill={MUTED}>stored vector x, in 4 sub-vectors</text>
          {books.map((_, j) => <g key={j}>
            {[0, 1].map(k => <g key={k}>
              <rect x={colX(j) + k * cw} y={32} width={cw} height={30} fill={`${HUE.item}22`} stroke={HUE.item} />
              <text x={colX(j) + k * cw + cw / 2} y={52} textAnchor="middle" fill={INK}>{num(x[2 * j + k], 2)}</text>
            </g>)}
            <Arrow x1={colX(j) + cw} y1={64} x2={colX(j) + cw} y2={96} tone={HUE.index} />
            <rect x={colX(j) + cw - 22} y={98} width={44} height={30} rx="3" fill={`${HUE.index}22`} stroke={HUE.index} strokeWidth="1.5" />
            <text x={colX(j) + cw} y={118} textAnchor="middle" fill={INK}>{r.codes[j]}</text>
          </g>)}
          {!small && <text x={10} y={118} fill={MUTED}>codes</text>}
          {small && <text x={10} y={150} fill={MUTED}>codes: nearest centroid in each codebook</text>}
          <text x={10} y={tableY - (small ? 58 : 34)} fill={MUTED}>query's tables: q piece · each centroid</text>
          {books.map((book, j) => <g key={j}>
            {small
              ? <g><text x={colX(j) + cw} y={tableY - 30} textAnchor="middle" fill={HUE.query}>{num(q[2 * j], 2)}</text><text x={colX(j) + cw} y={tableY - 10} textAnchor="middle" fill={HUE.query}>{num(q[2 * j + 1], 2)}</text></g>
              : <text x={colX(j) + cw} y={tableY - 10} textAnchor="middle" fill={HUE.query}>{`q = ${num(q[2 * j], 2)}, ${num(q[2 * j + 1], 2)}`}</text>}
            {book.map((_, c) => {
              const hit = c === r.codes[j];
              return <g key={c}>
                <rect x={colX(j) + cw - 40} y={tableY + c * 32} width={80} height={28} fill={hit ? `${HUE.query}33` : 'none'} stroke={hit ? 'white' : RULE} strokeWidth={hit ? 2 : 1} />
                {(!small || j === 0) && <text x={colX(j) + cw - 48} y={tableY + c * 32 + 19} textAnchor="end" fill={MUTED}>{c}</text>}
                <text x={colX(j) + cw} y={tableY + c * 32 + 19} textAnchor="middle" fill={INK}>{num(r.table[j][c], 3)}</text>
              </g>;
            })}
          </g>)}
          {small
            ? <g><text x={10} y={tableY + 4 * 32 + 30} fill={INK}>{`score ≈ ${r.lookups.slice(0, 2).map(v => num(v, 3)).join(' + ')}`}</text><text x={10} y={tableY + 4 * 32 + 52} fill={INK}>{`+ ${r.lookups.slice(2).map(v => num(v, 3)).join(' + ')} = ${num(r.adc, 3)}`}</text></g>
            : <text x={10} y={tableY + 4 * 32 + 30} fill={INK}>{`score ≈ ${r.lookups.map(v => num(v, 3)).join(' + ')} = ${num(r.adc, 3)}`}</text>}
          <text x={10} y={tableY + 4 * 32 + (small ? 78 : 54)} fill={MUTED}>{`exact q · x = ${num(r.exact, 3)}`}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. Recall against query time, on a logarithmic time axis. */
const SERIES = [
  ['flat', 'exact (flat)', HUE.positive, 'circle'],
  ['IVF1024', 'IVF, 1,024 cells', HUE.index, 'square'],
  ['IVF1024,PQ48', 'IVF + PQ, 48 bytes', HUE.wrong, 'diamond'],
  ['HNSW16', 'HNSW, M = 16', HUE.query, 'triangle'],
];
const mark = (shape, x, y, tone) => {
  if (shape === 'circle') return <circle cx={x} cy={y} r="6" fill={tone} />;
  if (shape === 'square') return <rect x={x - 5.5} y={y - 5.5} width="11" height="11" fill={tone} />;
  if (shape === 'diamond') return <path d={`M${x} ${y - 7} L${x + 7} ${y} L${x} ${y + 7} L${x - 7} ${y} Z`} fill={tone} />;
  return <path d={`M${x} ${y - 7} L${x + 7} ${y + 6} L${x - 7} ${y + 6} Z`} fill={tone} />;
};

export function EvRecallLatency() {
  const b = EV_DATA.bench;
  const all = SERIES.flatMap(([k]) => b.series[k]);
  const lo = Math.min(...all.map(p => p.ms)), hi = Math.max(...all.map(p => p.ms));
  const xMin = 10 ** Math.floor(Math.log10(lo)), xMax = 10 ** Math.ceil(Math.log10(hi));
  const yMin = Math.floor(Math.min(...all.map(p => p.recall)) * 10) / 10;
  return <Figure id="recall-latency" caption={`Overlap with the exact top 10 against the median time per query, measured by faiss_bench.py on ${b.n.toLocaleString('en-US')} synthetic clustered unit vectors of dimension ${b.d} (clustered points in 32 hidden dimensions, mapped into ${b.d} by a fixed random matrix), ${b.queries} queries one at a time on one CPU thread. The time axis is logarithmic: each grid line is ten times the one before. Each series is one index swept along its search setting (nprobe for IVF, efSearch for HNSW); the exact index is a single point at recall 1. Times are from one run on one laptop and vary between runs and machines; the order of the curves is what to read.`}>
    <Drawing mechanism="recall-latency" label="Recall at 10 against query time for exact, IVF, IVF with PQ and HNSW indexes" width={720} height={360} narrow={{ width: 360, height: 380 }}>
      {small => {
        const left = small ? 46 : 64, right = small ? 345 : 700, top = 34, bottom = small ? 300 : 290;
        const sx = v => left + (Math.log10(v) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin)) * (right - left);
        const sy = v => bottom - (v - yMin) / (1 - yMin) * (bottom - top);
        const decades = [];
        for (let v = xMin; v <= xMax * 1.0001; v *= 10) decades.push(v);
        return <g>
          {decades.map((v, i) => <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={top} y2={bottom} stroke={GRID} />
            <text x={sx(v)} y={bottom + 20} textAnchor={i === 0 ? 'start' : i === decades.length - 1 ? 'end' : 'middle'} fill={MUTED}>{Number(v.toPrecision(1))}</text>
          </g>)}
          {Array.from({ length: Math.round((1 - yMin) * 10) + 1 }, (_, i) => yMin + i / 10).map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={left - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v.toFixed(1)}</text>
          </g>)}
          <text x={right} y={bottom + 44} textAnchor="end" fill={MUTED}>median ms per query (log scale)</text>
          <text x={4} y={18} fill={MUTED}>recall@10</text>
          {SERIES.map(([k, , tone, shape]) => {
            const pts = b.series[k];
            return <g key={k}>
              {pts.length > 1 && <polyline points={pts.map(p => `${sx(p.ms)},${sy(p.recall)}`).join(' ')} fill="none" stroke={tone} strokeWidth="2" />}
              {pts.map(p => <g key={p.setting}>{mark(shape, sx(p.ms), sy(p.recall), tone)}</g>)}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <p className="ev-key">
      {SERIES.map(([k, name, tone, shape]) => <span key={k}><svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden="true">{mark(shape, 0, 0, tone)}</svg>{name}</span>)}
    </p>
  </Figure>;
}

/* 6. Exact search time grows with the corpus; HNSW time barely does. */
export function EvScaling() {
  const s = EV_DATA.bench.scaling;
  const maxMs = Math.max(...s.map(r => r.flat_ms));
  return <Figure id="scaling" caption={`Median query time on one CPU thread as the synthetic corpus grows from ${s[0].n.toLocaleString('en-US')} to ${s[s.length - 1].n.toLocaleString('en-US')} vectors (faiss_bench.py). Exact search scores every vector, so its time grows in proportion to N. HNSW at efSearch = 40 visits only a small part of the graph, and that part grows slowly with N, so its line stays near the bottom; its overlap with the exact top 10 stays at 0.989 or above (printed by the programme). Both axes are linear.`}>
    <Drawing mechanism="scaling" label="Query time against corpus size for exact search and HNSW" width={720} height={300} narrow={{ width: 360, height: 320 }}>
      {small => {
        const left = small ? 50 : 64, right = small ? 330 : 640, top = 24, bottom = small ? 250 : 240;
        const nMax = s[s.length - 1].n;
        const sx = n => left + n / nMax * (right - left);
        const stepMs = [1, 2, 5, 10, 20, 50].find(k => maxMs / k <= 5);
        const yMax = Math.ceil(maxMs / stepMs) * stepMs;
        const sy = v => bottom - v / yMax * (bottom - top);
        const ticks = Array.from({ length: yMax / stepMs + 1 }, (_, i) => i * stepMs);
        return <g>
          {ticks.map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={left - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{fmt(v, 2)}</text>
          </g>)}
          {s.map(r => <text key={r.n} x={sx(r.n)} y={bottom + 20} textAnchor="middle" fill={MUTED}>{small ? `${r.n / 1000}k` : r.n.toLocaleString('en-US')}</text>)}
          <text x={right} y={bottom + 44} textAnchor="end" fill={MUTED}>vectors in the index</text>
          <text x={left} y={top - 8} fill={MUTED}>ms per query</text>
          <polyline points={s.map(r => `${sx(r.n)},${sy(r.flat_ms)}`).join(' ')} fill="none" stroke={HUE.positive} strokeWidth="2.5" />
          <polyline points={s.map(r => `${sx(r.n)},${sy(r.hnsw_ms)}`).join(' ')} fill="none" stroke={HUE.query} strokeWidth="2.5" />
          {s.map(r => <g key={r.n}>
            {mark('circle', sx(r.n), sy(r.flat_ms), HUE.positive)}
            {mark('triangle', sx(r.n), sy(r.hnsw_ms), HUE.query)}
          </g>)}
          <text x={sx(nMax) - 8} y={sy(s[s.length - 1].flat_ms) - 12} textAnchor="end" fill={HUE.positive}>exact</text>
          <text x={sx(nMax) - 8} y={sy(s[s.length - 1].hnsw_ms) - 14} textAnchor="end" fill={HUE.query}>HNSW</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 7. A sharded index: scatter the query, gather and merge. */
export function EvShards() {
  const shards = [[0.91, 0.84, 0.80], [0.88, 0.86, 0.71], [0.93, 0.79, 0.77]];
  const merged = shards.flatMap((s, i) => s.map(v => ({ v, i }))).sort((a, b) => b.v - a.v).slice(0, 3);
  return <Figure id="shards" caption={`A collection split into three shards by a hash of each item's ID. The coordinator sends the query to every shard, each shard searches its own index and returns its best three scores, and the coordinator merges them: the global top three come from shards ${merged.map(m => m.i + 1).join(', ')}. Each shard must return at least k results, because the best k overall can all sit on one shard. With a shard key (say, a tenant), a query that names the key goes to one shard only. The scores are made up for the picture.`}>
    <Drawing mechanism="shards" label="Query fanned out to three shards, each returning its top three, merged into a global top three" width={720} height={320} narrow={{ width: 360, height: 470 }}>
      {small => {
        const shardX = i => (small ? 20 + i * 110 : 175 + i * 170);
        const sy = small ? 150 : 110;
        return <g>
          <Box x={small ? 110 : 120} y={small ? 10 : 10} w={140} h={40} label="query" tone={HUE.query} />
          <Box x={small ? 110 : 320} y={small ? 70 : 10} w={140} h={40} label="coordinator" />
          <Arrow x1={small ? 180 : 260} y1={small ? 50 : 30} x2={small ? 180 : 318} y2={small ? 68 : 30} tone={HUE.query} />
          {shards.map((s, i) => <g key={i}>
            <Arrow x1={small ? 180 : 390} y1={small ? 110 : 50} x2={shardX(i) + 45} y2={sy - 4} />
            <rect x={shardX(i)} y={sy} width={90} height={110} rx="4" fill={`${HUE.item}14`} stroke={HUE.item} />
            <text x={shardX(i) + 45} y={sy + 20} textAnchor="middle" fill={INK}>{`shard ${i + 1}`}</text>
            {s.map((v, k) => <text key={k} x={shardX(i) + 45} y={sy + 46 + k * 22} textAnchor="middle" fill={merged.some(m => m.i === i && m.v === v) ? HUE.positive : MUTED}>{v.toFixed(2)}</text>)}
          </g>)}
          {small
            ? <g>
              {shards.map((_, i) => <Arrow key={i} x1={shardX(i) + 45} y1={sy + 112} x2={180} y2={sy + 186} tone={HUE.positive} />)}
              <Box x={90} y={sy + 190} w={180} h={40} label={`top 3: ${merged.map(m => m.v.toFixed(2)).join(', ')}`} tone={HUE.positive} />
            </g>
            : <g>
              {shards.map((_, i) => <Arrow key={i} x1={shardX(i) + 45} y1={sy + 112} x2={500} y2={sy + 158} tone={HUE.positive} />)}
              <Box x={380} y={sy + 160} w={240} h={40} label={`merged top 3: ${merged.map(m => m.v.toFixed(2)).join(', ')}`} tone={HUE.positive} />
            </g>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

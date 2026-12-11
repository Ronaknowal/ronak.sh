import { data, hue, familyHue, docById, queryById, num, nb, Drawing, Figure, Arrow } from './HybridSearchShared.jsx';

const T = 14; // drawing text size in drawing units

// ---------------------------------------------------------------- 1. two bets
/** Two questions, each answered by BM25 and by the bi-encoder: top three, relevant marked. */
export function HsTwoBets({ pairs }) {
  return <Figure id="two-bets">
    <div className="hs-pair">
      {pairs.map(({ qid }) => {
        const q = queryById[qid], ch = data.channels[qid];
        return <Drawing key={qid} label={`Top three documents for “${q.text}” from BM25 and from dense retrieval`}
          width={420} height={290} narrow={{ width: 330, height: 290 }}>
          {small => { const W = small ? 330 : 420, cut = small ? 21 : 32; return <g>
          <text x={8} y={20} fill={hue.text}>{qid}: “{nb(q.text)}”</text>
          {[['BM25', ch.bm25, hue.sparse, 40], ['dense', ch.dense, hue.dense, 165]].map(([name, list, tone, y0]) => <g key={name}>
            <text x={8} y={y0 + 14} fill={tone}>{name}</text>
            {list.slice(0, 3).map(([doc, score], i) => {
              const grade = q.relevant[doc], y = y0 + 22 + i * 34;
              const title = docById[doc].title;
              return <g key={doc}>
                <rect x={8} y={y} width={W - 16} height={28} fill={`${tone}1f`} stroke={grade ? '#ffffff' : tone} strokeWidth={grade ? 2.5 : 1} />
                <text x={16} y={y + 19}>{i + 1}. {doc} {nb(title.length > cut ? `${title.slice(0, cut - 1)}…` : title)}</text>
                <text x={W - 16} y={y + 19} textAnchor="end">{grade ? '✓ ' : ''}{num(score, 2)}</text>
              </g>;
            })}
          </g>)}
          </g>; }}
        </Drawing>;
      })}
    </div>
  </Figure>;
}

// ---------------------------------------------------------------- 4. embedding space
export function HsSpace({ queries: qids }) {
  const pts = data.space.doc_xy;
  const xs = pts.map(p => p[0]).concat(qids.map(q => data.space.query_xy[q][0]));
  const ys = pts.map(p => p[1]).concat(qids.map(q => data.space.query_xy[q][1]));
  const [xl, xh, yl, yh] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const families = Object.keys(familyHue);
  return <Figure id="embedding-space">
    <Drawing label="Documents and two questions projected from 384 dimensions onto the two principal directions of the document vectors" width={560} height={470} narrow={{ width: 360, height: 470 }}>
      {small => {
        const W = small ? 360 : 560;
        const X = v => 30 + (W - 60) * (v - xl) / (xh - xl), Y = v => 50 + 300 * (yh - v) / (yh - yl);
        // Obstacles: every document dot, each question diamond, ring and dashed line, then each placed label.
        const qs = qids.map(qid => {
          const [qx, qy] = data.space.query_xy[qid];
          const ti = data.docs.findIndex(d => d.id === data.channels[qid].dense[0][0]);
          const rel = Object.keys(queryById[qid].relevant).find(d => queryById[qid].relevant[d] === 2);
          return { qid, x: X(qx), y: Y(qy), ti, ri: data.docs.findIndex(d => d.id === rel) };
        });
        const dots = pts.map(([u, v]) => [X(u), Y(v), 7]);
        qs.forEach(q => { dots.push([q.x, q.y, 11]); if (q.ri !== q.ti) dots.push([X(pts[q.ri][0]), Y(pts[q.ri][1]), 13]);
          const [tx, ty] = [X(pts[q.ti][0]), Y(pts[q.ti][1])]; for (let f = 0; f <= 1; f += 0.1) dots.push([q.x + (tx - q.x) * f, q.y + (ty - q.y) * f, 3]); });
        const boxes = [];
        const place = (px, py, text) => {
          const w = 8.2 * text.length, h = 14;
          for (const r of [14, 22, 30, 40, 52]) for (const ang of [-90, 90, 0, 180, -45, -135, 45, 135]) {
            const dx = Math.cos(ang * Math.PI / 180) * r, dy = Math.sin(ang * Math.PI / 180) * r;
            const x0 = px + dx - (Math.abs(dx) < 1 ? w / 2 : dx < 0 ? w : 0), y0 = py + dy - h / 2;
            const box = [x0, y0, x0 + w, y0 + h];
            if (box[0] < 2 || box[2] > W - 2 || box[1] < 2) continue;
            if (dots.some(([cx, cy, rr]) => cx > box[0] - rr && cx < box[2] + rr && cy > box[1] - rr && cy < box[3] + rr)) continue;
            if (boxes.some(o => o[0] < box[2] + 3 && o[2] > box[0] - 3 && o[1] < box[3] + 3 && o[3] > box[1] - 3)) continue;
            boxes.push(box);
            return { x: x0, y: y0 + h - 2, text };
          }
          return { x: px + 10, y: py - 10, text };
        };
        const labels = [];
        qs.forEach(q => {
          labels.push(place(q.x, q.y, q.qid));
          [...new Set([q.ti, q.ri])].forEach(k => labels.push(place(X(pts[k][0]), Y(pts[k][1]), data.docs[k].id)));
        });
        return <g>
          {data.docs.map((d, i) => <circle key={d.id} cx={X(pts[i][0])} cy={Y(pts[i][1])} r={5} fill={familyHue[d.family]} fillOpacity="0.8" />)}
          {qs.map(q => <g key={q.qid}>
            <line x1={q.x} y1={q.y} x2={X(pts[q.ti][0])} y2={Y(pts[q.ti][1])} stroke="#ffffff" strokeDasharray="4 4" />
            {q.ri !== q.ti && <circle cx={X(pts[q.ri][0])} cy={Y(pts[q.ri][1])} r={10} fill="none" stroke="#ffffff" strokeWidth="2" />}
            <rect x={q.x - 7} y={q.y - 7} width={14} height={14} fill="#ffffff" transform={`rotate(45 ${q.x} ${q.y})`} />
          </g>)}
          {labels.map((l, i) => <text key={i} x={l.x} y={l.y} fill="#ffffff">{l.text}</text>)}
          {families.map((f, i) => { const per = small ? 2 : 3, cx = 30 + (i % per) * (small ? 160 : 170), cy = (small ? 392 : 410) + Math.floor(i / per) * 26; return <g key={f}>
            <circle cx={cx} cy={cy} r={6} fill={familyHue[f]} />
            <text x={cx + 12} y={cy + 5}>{f}</text>
          </g>; })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

// ---------------------------------------------------------------- SPLADE weights
/** Bars over vocabulary entries: expansion entries (absent from the text) hatched. */
export function HsSplade({ splade, bm25 }) {
  // Each panel has its own scale: BM25 weights and SPLADE activations are different units.
  const panel = (rows, tone, title, hatch, max = Math.max(...rows.map(([, v]) => v))) => <Drawing label={title} width={360} height={rows.length * 26 + 40}>
    <defs><pattern id={`hs-hatch-${hatch}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill={`${tone}33`} /><line x1="0" y1="0" x2="0" y2="6" stroke={tone} strokeWidth="2" /></pattern></defs>
    <text x={8} y={20} fill={tone}>{title}</text>
    {rows.map(([term, value, expanded], i) => {
      const y = 32 + i * 26;
      return <g key={term + i}>
        <text x={118} y={y + 15} textAnchor="end">{term}{expanded ? ' *' : ''}</text>
        <rect x={126} y={y + 2} width={Math.max(1, 190 * value / max)} height={18} fill={expanded ? `url(#hs-hatch-${hatch})` : tone} stroke={tone} />
        <text x={352} y={y + 15} textAnchor="end">{num(value, 2)}</text>
      </g>;
    })}
  </Drawing>;
  return <Figure id="splade-weights">
    <div className="hs-pair">
      {panel(bm25, hue.sparse, 'BM25 weights in D22', 'a')}
      {panel(splade, hue.fused, 'SPLADE activation, untrained BERT', 'b')}
    </div>
  </Figure>;
}

// ---------------------------------------------------------------- metrics worked example
export function HsMetricsExample() {
  const ranked = [['D7', 0], ['D2', 2], ['D9', 0], ['D4', 1], ['D1', 0]];
  return <Figure id="metrics-example">
    <Drawing label="A ranked list of five results with graded relevance, its discounts and its discounted gains"
      width={720} height={204} narrow={{ width: 380, height: 332 }}>
      {small => <g>
        {ranked.map(([doc, grade], i) => {
          const disc = Math.log2(i + 2);
          const x = small ? 8 : 10 + i * 140, y = small ? 10 + i * 54 : 30, w = small ? 364 : 128;
          return <g key={doc}>
            <rect x={x} y={y} width={w} height={small ? 46 : 110} fill={grade ? '#c79bff22' : '#1b1d24'} stroke={grade ? '#ffffff' : hue.muted} strokeWidth={grade ? 2.5 : 1} />
            {small ? <>
              <text x={x + 10} y={y + 19}>rank {i + 1}: {doc}, grade {grade}</text>
              <text x={x + 10} y={y + 38} className="hs-muted">gain / log₂({i + 2}) = {grade} / {num(disc, 3)} = {num(grade / disc, 3)}</text>
            </> : <>
              <text x={x + 10} y={y + 22}>rank {i + 1}: {doc}</text>
              <text x={x + 10} y={y + 46}>grade {grade}</text>
              <text x={x + 10} y={y + 70} className="hs-muted">÷ log₂({i + 2})</text>
              <text x={x + 10} y={y + 94}>= {num(grade / disc, 3)}</text>
            </>}
          </g>;
        })}
        <text x={small ? 8 : 10} y={small ? 296 : 168} className="hs-muted">Not retrieved: D8, grade 1.</text>
        <text x={small ? 8 : 10} y={small ? 320 : 192}>DCG@5 = 1.693; ideal DCG@5 = 3.131; nDCG@5 = 0.541</text>
      </g>}
    </Drawing>
  </Figure>;
}

// ---------------------------------------------------------------- three scorer wirings
function Tower({ x, y, w, h, label, tone, shaded }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} fill={shaded ? `${tone}33` : '#1b1d24'} stroke={tone} strokeWidth="1.5" />
    <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle">{label}</text>
  </g>;
}
function Vec({ x, y, n = 4, tone }) {
  return <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * 14} y={y} width={12} height={12} fill={tone} />)}</g>;
}

export function HsWirings() {
  return <Figure id="scorer-wirings">
    <div className="hs-three">
      <Drawing label="Bi-encoder: query and document encoded separately; the document vector is precomputed; one dot product per pair" width={300} height={330}>
        <text x={150} y={20} textAnchor="middle" fill={hue.dense}>bi-encoder</text>
        <rect x={160} y={70} width={130} height={240} fill="#6daeff14" stroke={hue.dense} strokeDasharray="5 4" />
        <text x={225} y={300} textAnchor="middle" className="hs-muted">index time</text>
        <Tower x={20} y={190} w={110} h={44} label="encoder" tone={hue.dense} />
        <Tower x={170} y={190} w={110} h={44} label="encoder" tone={hue.dense} shaded />
        <text x={75} y={270} textAnchor="middle">query</text>
        <text x={225} y={270} textAnchor="middle">document</text>
        <Arrow x1={75} y1={255} x2={75} y2={238} />
        <Arrow x1={225} y1={255} x2={225} y2={238} />
        <Vec x={47} y={150} tone={hue.dense} />
        <Vec x={197} y={150} tone={hue.dense} />
        <Arrow x1={75} y1={146} x2={140} y2={66} />
        <Arrow x1={225} y1={146} x2={160} y2={66} />
        <circle cx={150} cy={52} r={16} fill="#1b1d24" stroke="#ffffff" />
        <text x={150} y={57} textAnchor="middle">·</text>
        <text x={174} y={57}>cosine</text>
      </Drawing>
      <Drawing label="Cross-encoder: one encoder reads the query and the document together; nothing can be precomputed; one full forward pass per pair" width={300} height={330}>
        <text x={150} y={20} textAnchor="middle" fill={hue.rerank}>cross-encoder</text>
        <Tower x={20} y={150} w={260} h={70} label="" tone={hue.rerank} />
        {[45, 75, 105, 175, 205, 235].map((x1, i) => [45, 75, 105, 175, 205, 235].filter((_, j) => (i < 3) !== (j < 3) && (i + j) % 2 === 0).map(x2 =>
          <line key={`${x1}-${x2}`} x1={x1} y1={212} x2={x2} y2={158} stroke={hue.rerank} strokeOpacity="0.55" />))}
        <text x={150} y={142} textAnchor="middle" className="hs-muted">attention across both texts</text>
        {['CLS', 'q', 'q', 'SEP', 'd', 'd', 'd'].map((t, i) => <g key={i}>
          <rect x={22 + i * 37} y={236} width={33} height={26} fill={t === 'q' ? '#ffc26633' : t === 'd' ? '#6daeff33' : '#1b1d24'} stroke={hue.muted} />
          <text x={38 + i * 37} y={254} textAnchor="middle" className="hs-small">{t}</text>
        </g>)}
        <text x={150} y={290} textAnchor="middle">one sequence: query + document</text>
        <Arrow x1={38} y1={150} x2={38} y2={84} tone={hue.rerank} />
        <rect x={20} y={48} width={110} height={34} fill="#1b1d24" stroke={hue.rerank} />
        <text x={75} y={70} textAnchor="middle">linear head</text>
        <text x={145} y={70}>→ score</text>
        <text x={150} y={318} textAnchor="middle" className="hs-muted">runs again for every pair</text>
      </Drawing>
      <Drawing label="Late interaction: query and document encoded separately into one vector per token; document token vectors precomputed; MaxSim joins them" width={300} height={330}>
        <text x={150} y={20} textAnchor="middle" fill={hue.fused}>late interaction (ColBERT)</text>
        <rect x={160} y={40} width={130} height={270} fill="#c79bff14" stroke={hue.fused} strokeDasharray="5 4" />
        <text x={225} y={300} textAnchor="middle" className="hs-muted">index time</text>
        <Tower x={20} y={200} w={110} h={44} label="encoder" tone={hue.fused} />
        <Tower x={170} y={200} w={110} h={44} label="encoder" tone={hue.fused} shaded />
        <text x={75} y={278} textAnchor="middle">query</text>
        <text x={225} y={278} textAnchor="middle">document</text>
        <Arrow x1={75} y1={264} x2={75} y2={248} />
        <Arrow x1={225} y1={264} x2={225} y2={248} />
        {[0, 1, 2].map(i => <rect key={`q${i}`} x={40 + i * 26} y={150} width={18} height={18} fill={hue.sparse} />)}
        <text x={20} y={190} className="hs-muted">query tokens</text>
        <text x={176} y={160} className="hs-muted">document tokens</text>
        {[0, 1, 2, 3, 4].map(i => <rect key={`d${i}`} x={180 + i * 22} y={70 + (i % 2) * 40} width={16} height={16} fill={hue.dense} />)}
        {[[0, 1], [1, 3], [2, 4]].map(([qi, di]) => <line key={qi} x1={49 + qi * 26} y1={150} x2={188 + di * 22} y2={86 + (di % 2) * 40} stroke="#ffffff" strokeWidth="1.5" />)}
        <text x={20} y={56}>MaxSim:</text>
        <text x={20} y={76}>best match</text>
        <text x={20} y={96}>per query</text>
        <text x={20} y={116}>token, summed</text>
      </Drawing>
    </div>
  </Figure>;
}

// ---------------------------------------------------------------- MaxSim matrix
export function HsMaxSim() {
  const { query_tokens: qt, doc_tokens: dt, similarity: sim, total } = data.maxsim;
  const cell = 34, left = 96, topPad = 100;
  const width = left + dt.length * cell + 80, height = topPad + qt.length * cell + 40;
  return <Figure id="maxsim-matrix">
    <Drawing label="Cosine similarity of every query token with every document token; each row's maximum is outlined and the maxima are summed"
      width={width} height={height} narrow={{ width: 360, height: 84 + dt.length * 30 + 70 }}>
      {small => small ? <g>
        {/* Narrow columns: the same grid transposed, one column per query token. */}
        {qt.map((q, i) => <text key={i} transform={`translate(${92 + i * 32 + 21} 76) rotate(-90)`}>{q}</text>)}
        {dt.map((d, j) => <text key={j} x={84} y={84 + j * 30 + 20} textAnchor="end">{d}</text>)}
        {qt.map((q, i) => {
          const col = sim[i], best = Math.max(...col);
          return <g key={i}>
            {col.map((v, j) => <rect key={j} x={92 + i * 32} y={84 + j * 30} width={30} height={28}
              fill={`rgba(199,155,255,${Math.max(0, v).toFixed(3)})`} stroke={v === best ? '#ffffff' : 'none'} strokeWidth="3" />)}
            <text x={92 + i * 32 + 15} y={84 + dt.length * 30 + 22} textAnchor="middle">{num(best, 2)}</text>
          </g>;
        })}
        <text x={10} y={84 + dt.length * 30 + 22} className="hs-muted">max</text>
        <text x={10} y={84 + dt.length * 30 + 52}>sum of the maxima = {num(total, 3)}</text>
      </g> : <g>
        {dt.map((d, j) => <text key={j} transform={`translate(${left + j * cell + cell / 2 + 5} ${topPad - 8}) rotate(-90)`}>{d}</text>)}
        {qt.map((q, i) => {
          const row = sim[i], best = Math.max(...row);
          return <g key={i}>
            <text x={left - 8} y={topPad + i * cell + 22} textAnchor="end">{q}</text>
            {row.map((v, j) => <rect key={j} x={left + j * cell} y={topPad + i * cell} width={cell - 2} height={cell - 2}
              fill={`rgba(199,155,255,${Math.max(0, v).toFixed(3)})`} stroke={v === best ? '#ffffff' : 'none'} strokeWidth="3" />)}
            <text x={left + dt.length * cell + 8} y={topPad + i * cell + 22}>{num(best, 2)}</text>
          </g>;
        })}
        <text x={left + dt.length * cell + 8} y={topPad + qt.length * cell + 24}>Σ {num(total, 2)}</text>
      </g>}
    </Drawing>
  </Figure>;
}

// ---------------------------------------------------------------- pipeline with stage times
export function HsPipeline() {
  const st = data.depth.stages_ms, rr = data.depth.latency_ms;
  const stages = [
    ['BM25 over the inverted index', st.bm25, hue.sparse],
    ['encode the question (MiniLM)', st['dense query'], hue.dense],
    ['fuse two top-50 lists', st.fusion, hue.fused],
    ['cross-encoder, top 20', rr[20], hue.rerank],
  ];
  return <Figure id="pipeline">
    <Drawing label="The query path: BM25 and dense retrieval in parallel, fusion, a cross-encoder over the shortlist, the top five passed to the prompt"
      width={720} height={250} narrow={{ width: 380, height: 384 }}>
      {small => {
        const box = (x, y, w, label, ms, tone) => <g key={label}>
          <rect x={x} y={y} width={w} height={54} fill={`${tone}1f`} stroke={tone} />
          <text x={x + 10} y={y + 22}>{label}</text>
          <text x={x + 10} y={y + 44} className="hs-muted">{num(ms, ms < 1 ? 2 : 1)} ms per question</text>
        </g>;
        if (small) return <g>
          <text x={190} y={20} textAnchor="middle">question</text>
          <Arrow x1={170} y1={28} x2={100} y2={50} />
          <Arrow x1={210} y1={28} x2={280} y2={50} />
          {box(10, 54, 172, 'BM25', stages[0][1], stages[0][2])}
          {box(198, 54, 172, 'encode (MiniLM)', stages[1][1], stages[1][2])}
          <Arrow x1={96} y1={110} x2={170} y2={146} />
          <Arrow x1={284} y1={110} x2={210} y2={146} />
          {box(80, 150, 220, 'fuse two top-50 lists', stages[2][1], stages[2][2])}
          <Arrow x1={190} y1={206} x2={190} y2={236} />
          {box(80, 240, 220, stages[3][0], stages[3][1], stages[3][2])}
          <Arrow x1={190} y1={296} x2={190} y2={326} />
          <text x={190} y={346} textAnchor="middle">top 5 into the prompt</text>
          <text x={190} y={372} textAnchor="middle" className="hs-muted">The two retrievers run in parallel.</text>
        </g>;
        return <g>
          <text x={10} y={124}>question</text>
          {box(90, 40, 250, stages[0][0], stages[0][1], stages[0][2])}
          {box(90, 150, 250, stages[1][0], stages[1][1], stages[1][2])}
          {box(380, 95, 160, 'fuse two lists', stages[2][1], stages[2][2])}
          {box(552, 30, 162, stages[3][0], stages[3][1], stages[3][2])}
          <Arrow x1={78} y1={110} x2={88} y2={70} />
          <Arrow x1={78} y1={124} x2={88} y2={176} />
          <Arrow x1={342} y1={67} x2={378} y2={112} />
          <Arrow x1={342} y1={177} x2={378} y2={140} />
          <Arrow x1={542} y1={112} x2={600} y2={88} />
          <Arrow x1={633} y1={88} x2={633} y2={168} />
          <text x={552} y={192}>top 5 into the prompt</text>
          <text x={10} y={240} className="hs-muted">The two retrievers are independent and can run in parallel.</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

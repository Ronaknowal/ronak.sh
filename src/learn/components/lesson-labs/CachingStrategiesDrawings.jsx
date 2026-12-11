import { Arrow, Box, Drawing, Figure, GRID, INK, LAYER_HUE, MUTED, RULE, TENANT_HUE, Table, WRONG, pct } from './CachingStrategiesShared.jsx';
import { CACHE_DATA } from '../../data/caching-strategies-data.js';

const EXACT = LAYER_HUE.exact, SEM = LAYER_HUE.semantic, ENG = LAYER_HUE.engine;

/* 1. Where the three caches sit on a request's path. */
export function CsStack() {
  return <Figure id="stack" caption="A request tries the exact cache first (blue), then the semantic cache (violet), and only then reaches the inference engine (cyan). Each response cache can answer on its own: an exact hit returns the answer stored under the same key, a semantic hit returns the answer stored for the most similar earlier question. The engine always runs the model, but it can reuse the key/value blocks of a prompt prefix it already holds and compute only the rest.">
    <Drawing mechanism="three-layers" label="Request path through exact cache, semantic cache and inference engine" width={720} height={215} narrow={{ width: 360, height: 500 }}>
      {small => (small
        ? <g>
          <Box x={70} y={8} w={150} h={42} label="request" />
          <Arrow x1={145} y1={50} x2={145} y2={86} />
          <Box x={40} y={88} w={210} h={60} label="exact cache" sub="same key" tone={EXACT} />
          <Arrow x1={145} y1={148} x2={145} y2={184} />
          <text x={153} y={172} fill={MUTED}>miss</text>
          <Box x={40} y={186} w={210} h={60} label="semantic cache" sub="similar question" tone={SEM} />
          <Arrow x1={145} y1={246} x2={145} y2={282} />
          <text x={153} y={270} fill={MUTED}>miss</text>
          <Box x={40} y={284} w={210} h={60} label="inference engine" sub="shared prefix blocks" tone={ENG} />
          <Arrow x1={145} y1={344} x2={145} y2={414} />
          <Box x={70} y={416} w={150} h={42} label="response" />
          <polyline points="250,118 300,118 300,428" fill="none" stroke={EXACT} strokeWidth="2" />
          <Arrow x1={300} y1={428} x2={222} y2={428} tone={EXACT} />
          <text x={256} y={110} fill={INK}>hit</text>
          <polyline points="250,216 330,216 330,446" fill="none" stroke={SEM} strokeWidth="2" />
          <Arrow x1={330} y1={446} x2={222} y2={446} tone={SEM} />
          <text x={258} y={208} fill={INK}>hit</text>
        </g>
        : <g>
          <Box x={10} y={30} w={100} h={64} label="request" />
          <Arrow x1={110} y1={62} x2={148} y2={62} />
          <Box x={150} y={30} w={120} h={64} label="exact cache" sub="same key" tone={EXACT} />
          <Arrow x1={270} y1={62} x2={308} y2={62} />
          <text x={289} y={22} textAnchor="middle" fill={MUTED}>miss</text>
          <Box x={310} y={30} w={140} h={64} label="semantic cache" sub="similar question" tone={SEM} />
          <Arrow x1={450} y1={62} x2={478} y2={62} />
          <text x={464} y={22} textAnchor="middle" fill={MUTED}>miss</text>
          <Box x={480} y={30} w={140} h={64} label="inference engine" sub="shared prefix" tone={ENG} />
          <Arrow x1={620} y1={62} x2={636} y2={62} />
          <Box x={638} y={30} w={76} h={64} label="answer" />
          <polyline points="210,94 210,128 690,128" fill="none" stroke={EXACT} strokeWidth="2" />
          <Arrow x1={690} y1={128} x2={690} y2={96} tone={EXACT} />
          <text x={220} y={120} fill={INK}>hit: the stored answer</text>
          <polyline points="380,94 380,158 664,158" fill="none" stroke={SEM} strokeWidth="2" />
          <Arrow x1={664} y1={158} x2={664} y2={96} tone={SEM} />
          <text x={390} y={150} fill={INK}>hit: a neighbour's answer</text>
          <text x={480} y={186} fill={MUTED}>reuses resident prefix blocks,</text>
          <text x={480} y={204} fill={MUTED}>computes the rest</text>
        </g>)}
    </Drawing>
  </Figure>;
}

/* 2. The request as the fields a key must cover. */
const FIELDS = [
  ['model', 'support-8b@2026-11-02'],
  ['system_version', 'sys-v7'],
  ['tools', 'track_order, start_return'],
  ['messages', 'user: return policy?'],
  ['sampling', 'temperature 0, max 256'],
  ['tenant', 'acme'],
];

function FieldColumn({ x, y, title, changed = {}, keyText, keyTone = EXACT }) {
  return <g>
    <text x={x} y={y + 14} fill={MUTED}>{title}</text>
    {FIELDS.map(([name, value], i) => {
      const v = changed[name] ?? value;
      const diff = name in changed;
      return <g key={name}>
        <rect x={x} y={y + 24 + i * 30} width={340} height={26} rx="3" fill={`${EXACT}12`} stroke={diff ? 'white' : RULE} strokeWidth={diff ? 2.5 : 1} />
        <text x={x + 10} y={y + 42 + i * 30} fill={MUTED}>{name}</text>
        <text x={x + 130} y={y + 42 + i * 30} fill={INK}>{v}</text>
      </g>;
    })}
    <Arrow x1={x + 170} y1={y + 206} x2={x + 170} y2={y + 236} />
    <rect x={x + 20} y={y + 238} width={300} height={34} rx="4" fill={`${EXACT}1c`} stroke={EXACT} strokeWidth="1.5" />
    <text x={x + 170} y={y + 260} textAnchor="middle" fill={INK}>SHA-256 of sorted-key JSON</text>
    <text x={x + 170} y={y + 298} textAnchor="middle" fill={keyTone}>{keyText}</text>
  </g>;
}

export function CsKey() {
  return <Figure id="key" caption="Top: requests A and B differ only in the system prompt version (white outline). Every field goes into the sorted-key JSON, so their SHA-256 keys differ and B cannot receive A's answer. Bottom: a key function that leaves out the tools field. Requests C and D then share one key, one stored entry and one answer, although D cannot call any tool. The key prefixes are the first 12 hex digits printed by exact_cache.py.">
    <Drawing mechanism="request-key" label="Request fields hashed into a cache key, and a key that leaves one field out" width={720} height={585} narrow={{ width: 360, height: 970 }}>
      {small => {
        const aY = 0, bX = small ? 10 : 370, bY = small ? 330 : 0, pY = small ? 680 : 360;
        return <g transform="translate(0 8)">
          <FieldColumn x={10} y={aY} title="request A" keyText="llm:v1:f44f53d7bfa0…" />
          <FieldColumn x={bX} y={bY} title="request B" changed={{ system_version: 'sys-v8' }} keyText="llm:v1:9f70a6180487…" />
          {!small && <text x={360} y={303} textAnchor="middle" fill={INK} className="cs-strong">≠</text>}
          <text x={10} y={pY + 14} fill={MUTED}>a key function that leaves out tools</text>
          {small
            ? <g>
              <rect x={10} y={pY + 26} width={340} height={30} rx="3" fill={`${EXACT}12`} stroke={RULE} />
              <text x={20} y={pY + 46} fill={INK}>C · tools: track_order, start_return</text>
              <rect x={10} y={pY + 66} width={340} height={30} rx="3" fill={`${EXACT}12`} stroke="white" strokeWidth="2.5" />
              <text x={20} y={pY + 86} fill={INK}>D · tools: none</text>
              <Arrow x1={180} y1={pY + 96} x2={180} y2={pY + 130} />
              <polyline points={`350,${pY + 41} 356,${pY + 41} 356,${pY + 149} 330,${pY + 149}`} fill="none" stroke={MUTED} strokeWidth="2" />
              <Arrow x1={340} y1={pY + 149} x2={331} y2={pY + 149} />
              <rect x={30} y={pY + 132} width={300} height={34} rx="4" fill={`${EXACT}1c`} stroke={EXACT} strokeWidth="1.5" />
              <text x={180} y={pY + 154} textAnchor="middle" fill={INK}>SHA-256 without tools</text>
              <Arrow x1={180} y1={pY + 166} x2={180} y2={pY + 196} tone={WRONG} />
              <rect x={60} y={pY + 198} width={240} height={40} rx="4" fill={`${WRONG}1c`} stroke={WRONG} strokeWidth="1.5" />
              <text x={180} y={pY + 223} textAnchor="middle" fill={INK}>one entry: answer#1</text>
              <text x={180} y={pY + 262} textAnchor="middle" fill={MUTED}>C and D get the same answer</text>
            </g>
            : <g>
              <rect x={10} y={pY + 26} width={330} height={30} rx="3" fill={`${EXACT}12`} stroke={RULE} />
              <text x={20} y={pY + 46} fill={INK}>C · tools: track_order, start_return</text>
              <rect x={380} y={pY + 26} width={330} height={30} rx="3" fill={`${EXACT}12`} stroke="white" strokeWidth="2.5" />
              <text x={390} y={pY + 46} fill={INK}>D · tools: none</text>
              <Arrow x1={175} y1={pY + 56} x2={300} y2={pY + 98} />
              <Arrow x1={545} y1={pY + 56} x2={420} y2={pY + 98} />
              <rect x={210} y={pY + 100} width={300} height={34} rx="4" fill={`${EXACT}1c`} stroke={EXACT} strokeWidth="1.5" />
              <text x={360} y={pY + 122} textAnchor="middle" fill={INK}>SHA-256 without tools</text>
              <Arrow x1={360} y1={pY + 134} x2={360} y2={pY + 160} tone={WRONG} />
              <rect x={240} y={pY + 162} width={240} height={40} rx="4" fill={`${WRONG}1c`} stroke={WRONG} strokeWidth="1.5" />
              <text x={360} y={pY + 187} textAnchor="middle" fill={INK}>one entry: answer#1</text>
              <text x={500} y={pY + 187} fill={MUTED}>C and D get the same answer</text>
            </g>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Hit rate against cache size for LRU, LFU and the best static cache. */
export function CsEvictionPlot() {
  const { rows, catalogue, requests, seed } = CACHE_DATA.zipf;
  const series = [['lru', 'LRU', 'circle', false], ['lfu', 'LFU', 'square', true], ['static', 'best static top K', null, true]];
  return <Figure id="eviction" caption={`Hit rate of an exact cache against its size, on one seeded trace of ${requests.toLocaleString('en-US')} requests over ${catalogue.toLocaleString('en-US')} distinct questions with Zipf popularity, s = 1 (seed ${seed}). The horizontal scale is logarithmic. Both policies belong to the exact cache, so both are drawn in its blue: LRU with circles on a solid line, LFU with squares on a dashed line. The dotted white line is a cache filled in advance with the true K most popular questions; when requests are independent draws, no policy that learns popularity online beats it on average. Values are those printed by zipf_eviction.py.`}>
    <Drawing mechanism="eviction-plot" label="Hit rate against cache size for LRU, LFU and the best static cache" width={720} height={300} narrow={{ width: 360, height: 320 }}>
      {small => {
        const left = small ? 52 : 70, right = small ? 345 : 700, top = 34, bottom = small ? 250 : 236;
        const lx = s => left + Math.log(s / 10) / Math.log(40) * (right - left);
        const ly = v => bottom - v * (bottom - top);
        return <g>
          {[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={ly(v)} y2={ly(v)} stroke={GRID} />
            <text x={left - 8} y={ly(v) + 5} textAnchor="end" fill={MUTED}>{pct(v)}</text>
          </g>)}
          <text x={8} y={16} fill={MUTED}>hit rate (share of requests)</text>
          {rows.map(r => <text key={r.size} x={lx(r.size)} y={bottom + 22} textAnchor="middle" fill={MUTED}>{r.size}</text>)}
          <text x={(left + right) / 2} y={bottom + 46} textAnchor="middle" fill={MUTED}>cache size K (entries, log scale)</text>
          {series.map(([k, , shape, dashed]) => <g key={k}>
            <path d={rows.map((r, i) => `${i ? 'L' : 'M'}${lx(r.size)} ${ly(r[k])}`).join(' ')} fill="none"
              stroke={k === 'static' ? 'white' : EXACT} strokeWidth={k === 'static' ? 1.5 : 2.5} strokeDasharray={k === 'static' ? '2 5' : dashed ? '7 5' : undefined} />
            {shape && rows.map(r => (shape === 'circle'
              ? <circle key={r.size} cx={lx(r.size)} cy={ly(r[k])} r="4.5" fill={EXACT} />
              : <rect key={r.size} x={lx(r.size) - 4.5} y={ly(r[k]) - 4.5} width="9" height="9" fill="#121318" stroke={EXACT} strokeWidth="2" />))}
          </g>)}
        </g>;
      }}
    </Drawing>
    <p className="cs-key">
      <span><svg width="1.6em" height="0.8em" viewBox="0 0 32 16" aria-hidden="true"><line x1="0" x2="32" y1="8" y2="8" stroke={EXACT} strokeWidth="3" /><circle cx="16" cy="8" r="5" fill={EXACT} /></svg>LRU</span>
      <span><svg width="1.6em" height="0.8em" viewBox="0 0 32 16" aria-hidden="true"><line x1="0" x2="32" y1="8" y2="8" stroke={EXACT} strokeWidth="3" strokeDasharray="7 5" /><rect x="11" y="3" width="10" height="10" fill="#121318" stroke={EXACT} strokeWidth="2" /></svg>LFU</span>
      <span><svg width="1.6em" height="0.8em" viewBox="0 0 32 16" aria-hidden="true"><line x1="0" x2="32" y1="8" y2="8" stroke="white" strokeWidth="2" strokeDasharray="2 5" /></svg>best static top K</span>
    </p>
    <Table label="Hit rates by cache size" headers={['size K', 'LRU', 'LFU', 'static top K']}
      rows={rows.map(r => [String(r.size), pct(r.lru, 1), pct(r.lfu, 1), pct(r.static, 1)])} />
  </Figure>;
}

/* 4. Semantic lookup geometry: a threshold is a cone around a stored question. */
const SUNDAY_QUERIES = [
  { text: 'closed on Sunday?', sim: 0.9449, same: false },
  { text: 'open on Saturday?', sim: 0.9311, same: false },
  { text: 'open on Sundays?', sim: 0.8434, same: true },
  { text: 'gift wrap orders?', sim: 0.3216, same: false },
];
function ConePanel({ tau }) {
  const half = Math.acos(tau);
  return <Drawing mechanism="semantic-cone" label={`Stored question and four queries at their true angles; threshold ${tau.toFixed(2)}`} width={420} height={318} narrow={{ width: 350, height: 254 }}>
    {small => {
      const x0 = 20, y0 = small ? 198 : 266, R = small ? 150 : 220, lx = small ? 176 : 238;
      const labelY = small ? [40, 62, 84] : [32, 54, 76];
      const at = (theta, r) => [x0 + r * Math.sin(theta), y0 - r * Math.cos(theta)];
      const [bx, by] = at(half, R);
      const [ex90, ey90] = at(Math.PI / 2, R);
      const inside = SUNDAY_QUERIES.filter(q => q.sim >= tau);
      return <g>
        <path d={`M${x0} ${y0} L${x0} ${y0 - R} A${R} ${R} 0 0 1 ${bx} ${by} Z`} fill={`${SEM}26`} stroke="none" />
        <line x1={x0} y1={y0} x2={bx} y2={by} stroke={SEM} strokeWidth="2" strokeDasharray="6 4" />
        <path d={`M${x0} ${y0 - R} A${R} ${R} 0 0 1 ${ex90} ${ey90}`} fill="none" stroke={RULE} strokeWidth="1" />
        <Arrow x1={x0} y1={y0} x2={x0} y2={y0 - R} tone="white" width={2.5} />
        <text x={x0 + 6} y={y0 - R - 12} fill={INK}>stored: open on Sunday?</text>
        {SUNDAY_QUERIES.map((q, i) => {
          const th = Math.acos(q.sim);
          const [px, py] = at(th, i === 1 ? R - 18 : R);
          const tag = `${q.text} ${q.sim.toFixed(3)}`;
          let label;
          if (i < 3) {
            const [ex, ey] = at(th, R + 12);
            label = <g>
              <line x1={ex} y1={ey} x2={lx - 6} y2={labelY[i] + 8} stroke={RULE} strokeWidth="1" />
              <text x={lx} y={labelY[i] + 13} fill={q.same ? INK : WRONG}>{tag}</text>
            </g>;
          } else {
            label = <text x={small ? lx : px + 14} y={py + 5} fill={q.same ? INK : WRONG}>{tag}</text>;
          }
          return <g key={q.text}>
            {q.sim >= tau && <circle cx={px} cy={py} r="10" fill="none" stroke="white" strokeWidth="2" />}
            {q.same
              ? <circle cx={px} cy={py} r="5.5" fill="white" />
              : <circle cx={px} cy={py} r="5" fill="#121318" stroke={WRONG} strokeWidth="2.5" />}
            {label}
          </g>;
        })}
        <text x={10} y={y0 + 24} fill={INK}>{`τ = ${tau.toFixed(2)}: cone half-angle ${(half * 180 / Math.PI).toFixed(1)}°`}</text>
        <text x={10} y={y0 + 44} fill={MUTED}>{`queries served this answer: ${inside.length} of 4`}</text>
      </g>;
    }}
  </Drawing>;
}

export function CsCone() {
  return <Figure id="cone" caption="Each drawing shows one stored question (white arrow) and four later queries as unit vectors. A query's angle from the arrow is drawn to scale: its cosine is the similarity printed beside it, computed with all-MiniLM-L6-v2. Which side of the arrow a query lies on carries no meaning, so all are drawn on one side. A threshold τ admits every query within the angle arccos τ (violet cone); a white ring marks a query that would receive the stored answer. Filled white dots need that answer; hollow pink dots need a different one. “open on Saturday?” sits only 2.3° from “closed on Sunday?” (21.4° against 19.1° from the arrow), so it is drawn a little inside the arc to keep the two marks apart; its angle is still the true one. In the first drawing, τ = 0.80 serves all three Sunday-like queries, two of them wrongly; in the second, τ = 0.95 serves none of them.">
    <div className="cs-pair">
      <ConePanel tau={0.8} />
      <ConePanel tau={0.95} />
    </div>
  </Figure>;
}

/* 5. Prefix blocks shared inside one engine. */
function BlockRow({ x, y, cells, w, tail, tailW, tailTone = MUTED, label }) {
  return <g>
    <text x={6} y={y + 20} fill={MUTED}>{label}</text>
    {cells.map((c, i) => <g key={i}>
      <rect x={x + i * w} y={y} width={w - 4} height={30} rx="3" fill={`${ENG}30`} stroke={ENG} strokeWidth="1.5" />
      <text x={x + i * w + (w - 4) / 2} y={y + 20} textAnchor="middle" fill={INK}>{c}</text>
    </g>)}
    <rect x={x + cells.length * w} y={y} width={tailW} height={30} rx="3" fill={`${tailTone}22`} stroke={tailTone} strokeWidth="1.5" strokeDasharray="5 3" />
    <text x={x + cells.length * w + tailW / 2} y={y + 20} textAnchor="middle" fill={INK}>{tail}</text>
  </g>;
}

export function CsPrefixBlocks() {
  return <Figure id="prefix-blocks" caption="Two requests start with the same 1,210-token system prompt and end with different 20-token questions. With 16-token blocks, the prompt fills 75 complete blocks (1,200 tokens) plus 10 tokens of a 76th. The engine's block table points both requests at the same 75 physical KV blocks (cyan), which the first request computed. Each request still computes its own tail (dashed): the 10 leftover prompt tokens and its question, 30 tokens in all, because only complete blocks are shared.">
    <Drawing mechanism="prefix-blocks" label="Two requests pointing at shared physical KV blocks for their common prefix" width={720} height={270} narrow={{ width: 360, height: 305 }}>
      {small => {
        const x = small ? 92 : 110, w = small ? 36 : 50, cells = small ? ['0', '1', '…', '74'] : ['0', '1', '2', '…', '73', '74'];
        const tailW = small ? 92 : 150, rowA = 20, mid = small ? 128 : 118, rowB = small ? 236 : 216;
        const phys = cells.map(c => (c === '…' ? '…' : `p${c}`));
        const tx = x + cells.length * w;
        return <g>
          <BlockRow x={x} y={rowA} cells={cells} w={w} tail={small ? 'tail 30' : 'tail: 30 tokens'} tailW={tailW} label="request 1" />
          <BlockRow x={x} y={rowB} cells={cells} w={w} tail={small ? 'tail 30' : 'tail: 30 tokens'} tailW={tailW} label="request 2" />
          <text x={6} y={mid + 20} fill={MUTED}>{small ? 'GPU' : 'GPU blocks'}</text>
          {phys.map((c, i) => <g key={i}>
            <rect x={x + i * w} y={mid} width={w - 4} height={30} rx="3" fill={`${ENG}66`} stroke={ENG} strokeWidth="2" />
            <text x={x + i * w + (w - 4) / 2} y={mid + 20} textAnchor="middle" fill={INK} className={small ? 'cs-small' : undefined}>{c}</text>
            {c !== '…' && <>
              <Arrow x1={x + i * w + (w - 4) / 2} y1={rowA + 30} x2={x + i * w + (w - 4) / 2} y2={mid - 2} tone={ENG} head={7} />
              <Arrow x1={x + i * w + (w - 4) / 2} y1={rowB} x2={x + i * w + (w - 4) / 2} y2={mid + 32} tone={ENG} head={7} />
            </>}
          </g>)}
          {!small && <text x={tx + 12} y={mid + 12} fill={MUTED}>75 shared blocks</text>}
          {!small && <text x={tx + 12} y={mid + 30} fill={MUTED}>= 1,200 tokens computed once</text>}
          {small && <text x={6} y={rowB + 56} fill={MUTED}>75 shared blocks = 1,200 tokens</text>}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 6. Where a hot prefix's KV lives in a fleet of four workers. */
function FleetPanel({ y, title, holds, router, small, store }) {
  const workers = [0, 1, 2, 3];
  const ww = small ? 82 : 120, wh = 70;
  const pos = i => (small ? [4 + i * 89, y + 96] : [170 + i * 135, y + 34]);
  const [rx, ry, rw, rh] = small ? [110, y + 30, 140, 40] : [10, y + 48, 130, 44];
  return <g>
    <text x={10} y={y + 18} fill={INK} className="cs-strong">{title}</text>
    <rect x={rx} y={ry} width={rw} height={rh} rx="4" fill={`${MUTED}1c`} stroke={MUTED} strokeWidth="1.5" />
    <text x={rx + rw / 2} y={ry + rh / 2 + 5} textAnchor="middle" fill={INK}>{router}</text>
    {workers.map(i => {
      const [x, wy] = pos(i);
      const has = holds[i];
      return <g key={i}>
        {small
          ? <line x1={rx + rw / 2} y1={ry + rh} x2={x + ww / 2} y2={wy} stroke={RULE} strokeWidth="1.5" />
          : <line x1={rx + rw} y1={ry + rh / 2} x2={x} y2={wy + wh / 2} stroke={RULE} strokeWidth="1.5" />}
        <rect x={x} y={wy} width={ww} height={wh} rx="4" fill="#1b1d24" stroke={MUTED} strokeWidth="1.5" />
        <text x={x + ww / 2} y={wy + 22} textAnchor="middle" fill={INK}>{`worker ${i + 1}`}</text>
        <rect x={x + 8} y={wy + 34} width={ww - 16} height={26} rx="3" fill={has ? `${ENG}55` : 'none'} stroke={has ? ENG : RULE} strokeWidth="1.5" strokeDasharray={has ? undefined : '4 3'} />
        <text x={x + ww / 2} y={wy + 52} textAnchor="middle" fill={has ? INK : MUTED}>{has === 'fetched' ? 'fetched' : has ? 'P' : 'no P'}</text>
      </g>;
    })}
    {store && (() => {
      const [sx, sy, sw] = small ? [80, y + 196, 200] : [300, y + 128, 240];
      const [w1x, w1y] = pos(0);
      return <g>
        <rect x={sx} y={sy} width={sw} height={38} rx="4" fill={`${ENG}1c`} stroke={ENG} strokeWidth="1.5" strokeDasharray="7 4" />
        <text x={sx + sw / 2} y={sy + 24} textAnchor="middle" fill={INK}>shared KV tier</text>
        <Arrow x1={w1x + ww / 2} y1={w1y + wh} x2={sx + 20} y2={sy - 1} tone={ENG} />
        <text x={small ? 4 : w1x + ww / 2 - 30} y={small ? sy + 24 : sy + 2} fill={MUTED}>write</text>
        {[1, 2, 3].map(i => {
          const [x, wy] = pos(i);
          return <Arrow key={i} x1={sx + sw / 2 + (i - 2) * 50} y1={sy} x2={x + ww / 2} y2={wy + wh + 1} tone={ENG} dashed />;
        })}
      </g>;
    })()}
  </g>;
}

export function CsFleet() {
  return <Figure id="fleet" caption="Four workers serve requests that share a hot prefix P. Random routing (top): every worker computes and keeps its own copy of P's KV blocks, so the pool stores P four times and pays four cold prefills. Prefix affinity (middle): the router sends P's requests to one worker, which keeps the only copy; that worker also takes all of P's traffic, the hot spot the routing lesson bounds. Shared KV tier (bottom): worker 1 computes P once and writes its blocks to memory outside the GPU; the other workers fetch them (dashed) instead of recomputing, if the transfer is faster than the prefill.">
    <Drawing mechanism="fleet-kv" label="Where a hot prefix's KV cache lives under random routing, prefix affinity and a shared KV tier" width={720} height={480} narrow={{ width: 360, height: 645 }}>
      {small => {
        const h = small ? 200 : 150;
        return <g>
          <FleetPanel y={0} title="random routing" router="random" holds={[true, true, true, true]} small={small} />
          <FleetPanel y={h} title="prefix affinity" router="hash(P) → 2" holds={[false, true, false, false]} small={small} />
          <FleetPanel y={2 * h} title="shared KV tier" router="any policy" holds={[true, 'fetched', 'fetched', 'fetched']} small={small} store />
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 7. Tenants sharing one store, with and without a namespace, and the timing signal. */
export function CsTenants() {
  const A = TENANT_HUE.acme, G = TENANT_HUE.globex;
  const Tag = ({ x, y, w, tone, text }) => <g>
    <rect x={x} y={y} width={w} height={30} rx="3" fill={`${tone}26`} stroke={tone} strokeWidth="1.5" />
    <text x={x + 10} y={y + 20} fill={INK}>{text}</text>
  </g>;
  return <Figure id="tenants" caption="Two tenants, acme (amber) and globex (pink), send the same question. Without a namespace (first panel) the question alone decides the key, so globex receives the answer generated for acme, which may contain acme's data. With the tenant in the key (second panel) the two requests have different keys and globex's request goes to the model. The timeline shows why even a correct namespace scheme must be chosen with care: a hit returns without any model work and a miss waits for prefill and decode, so anyone who can see response times inside one namespace can tell whether a question was asked recently. Bar lengths are schematic.">
    <Drawing mechanism="tenant-isolation" label="Tenant isolation with and without a namespace, and the timing difference between a hit and a miss" width={720} height={410} narrow={{ width: 360, height: 640 }}>
      {small => {
        const p2x = small ? 0 : 370, p2y = small ? 230 : 0, ty = small ? 470 : 250;
        return <g>
          <text x={10} y={16} fill={INK} className="cs-strong">one key space</text>
          <Tag x={10} y={28} w={160} tone={A} text="acme: Q3 summary" />
          <Tag x={185} y={28} w={165} tone={G} text="globex: Q3 summary" />
          <Arrow x1={90} y1={58} x2={160} y2={96} />
          <Arrow x1={267} y1={58} x2={200} y2={96} />
          <rect x={80} y={98} width={200} height={34} rx="4" fill={`${EXACT}1c`} stroke={EXACT} strokeWidth="1.5" />
          <text x={180} y={120} textAnchor="middle" fill={INK}>key: hash(question)</text>
          <Arrow x1={180} y1={132} x2={180} y2={156} />
          <rect x={80} y={158} width={200} height={34} rx="4" fill={`${A}26`} stroke={A} strokeWidth="1.5" />
          <text x={180} y={180} textAnchor="middle" fill={INK}>acme's answer</text>
          <text x={180} y={214} textAnchor="middle" fill={WRONG}>served to globex too</text>

          <text x={p2x + 10} y={p2y + 16} fill={INK} className="cs-strong">tenant in the key</text>
          <Tag x={p2x + 10} y={p2y + 28} w={160} tone={A} text="acme: Q3 summary" />
          <Tag x={p2x + 185} y={p2y + 28} w={165} tone={G} text="globex: Q3 summary" />
          <Arrow x1={p2x + 90} y1={p2y + 58} x2={p2x + 90} y2={p2y + 96} />
          <Arrow x1={p2x + 267} y1={p2y + 58} x2={p2x + 267} y2={p2y + 96} />
          <rect x={p2x + 10} y={p2y + 98} width={160} height={34} rx="4" fill={`${A}1c`} stroke={A} strokeWidth="1.5" />
          <text x={p2x + 90} y={p2y + 120} textAnchor="middle" fill={INK}>key acme:…</text>
          <rect x={p2x + 185} y={p2y + 98} width={165} height={34} rx="4" fill={`${G}1c`} stroke={G} strokeWidth="1.5" />
          <text x={p2x + 267} y={p2y + 120} textAnchor="middle" fill={INK}>key globex:…</text>
          <Arrow x1={p2x + 90} y1={p2y + 132} x2={p2x + 90} y2={p2y + 156} />
          <Arrow x1={p2x + 267} y1={p2y + 132} x2={p2x + 267} y2={p2y + 156} />
          <rect x={p2x + 10} y={p2y + 158} width={160} height={34} rx="4" fill={`${A}26`} stroke={A} strokeWidth="1.5" />
          <text x={p2x + 90} y={p2y + 180} textAnchor="middle" fill={INK}>acme's answer</text>
          <rect x={p2x + 185} y={p2y + 158} width={165} height={34} rx="4" fill="none" stroke={G} strokeWidth="1.5" strokeDasharray="5 3" />
          <text x={p2x + 267} y={p2y + 180} textAnchor="middle" fill={INK}>miss → model</text>

          <text x={10} y={ty + 16} fill={INK} className="cs-strong">what a response time reveals</text>
          <line x1={10} x2={small ? 350 : 710} y1={ty + 132} y2={ty + 132} stroke={RULE} />
          <text x={small ? 350 : 710} y={ty + 152} textAnchor="end" fill={MUTED}>time after sending →</text>
          <text x={10} y={ty + 48} fill={MUTED}>asked recently: hit</text>
          <rect x={10} y={ty + 56} width={24} height={20} rx="2" fill={EXACT} />
          <text x={42} y={ty + 72} fill={INK}>returns without model work</text>
          <text x={10} y={ty + 100} fill={MUTED}>not asked: miss</text>
          <rect x={10} y={ty + 108} width={small ? 220 : 420} height={20} rx="2" fill={`${ENG}66`} stroke={ENG} />
          <text x={small ? 238 : 440} y={ty + 124} fill={INK}>prefill + decode</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 8. A stampede at expiry, coalescing, and early probabilistic refresh. */
const REQ = [0.3, 0.8, 1.4, 2.0, 2.6];
export function CsStampede() {
  return <Figure id="stampede" caption="Five requests for one hot entry arrive just after it expires at time 0 (the vertical line); recomputing the answer takes 3 s. Without protection (top), each request misses and starts its own recomputation: five model calls for one answer. With coalescing (middle), the first miss recomputes and the others wait for its result (dashed): one model call, four waits. With early refresh (bottom), one request shortly before expiry wins a random draw, recomputes while the old answer is still served, and writes a new one before time 0, so the five requests all hit. The arrival times are an illustration; stampede.py measures the three policies on a full hour of traffic.">
    <Drawing mechanism="stampede" label="Timeline of a cache stampede, request coalescing and early refresh" width={720} height={380} narrow={{ width: 360, height: 452 }}>
      {small => {
        const left = small ? 16 : 175, right = small ? 346 : 706;
        const t0 = -6, t1 = 6;
        const sx = t => left + (t - t0) / (t1 - t0) * (right - left);
        const lanes = small ? [50, 178, 306] : [36, 136, 236];
        const titles = ['no protection', 'coalescing', 'early refresh'];
        const counts = ['5 model calls', '1 model call, 4 waits', '1 model call, 5 hits'];
        return <g>
          {lanes.map(ly => <line key={ly} x1={sx(0)} x2={sx(0)} y1={ly} y2={ly + 84} stroke="white" strokeWidth="1.5" />)}
          {!small && <line x1={sx(0)} x2={sx(0)} y1={24} y2={lanes[0]} stroke="white" strokeWidth="1.5" />}
          <text x={sx(0) + 6} y={small ? 18 : 18} fill={INK}>entry expires</text>
          {[-6, -3, 0, 3, 6].map(t => <text key={t} x={sx(t)} y={lanes[2] + 112} textAnchor="middle" fill={MUTED}>{t === 0 ? '0' : `${t > 0 ? '+' : '−'}${Math.abs(t)}`}</text>)}
          <text x={right} y={lanes[2] + 134} textAnchor="end" fill={MUTED}>seconds from expiry</text>
          {lanes.map((ly, k) => <g key={k}>
            {small
              ? <text x={left} y={ly - 10} fill={INK} className="cs-strong">{`${titles[k]}: ${counts[k]}`}</text>
              : <><text x={10} y={ly + 22} fill={INK} className="cs-strong">{titles[k]}</text>
                <text x={10} y={ly + 42} fill={MUTED}>{counts[k]}</text></>}
            <line x1={left} x2={right} y1={ly + 80} y2={ly + 80} stroke={GRID} />
          </g>)}
          {REQ.map((t, i) => <g key={`a${i}`}>
            <rect x={sx(t)} y={lanes[0] + 6 + i * 14} width={sx(t + 3) - sx(t)} height={10} rx="2" fill={`${ENG}88`} stroke={ENG} />
            <circle cx={sx(t)} cy={lanes[0] + 11 + i * 14} r="3.5" fill="white" />
          </g>)}
          <rect x={sx(REQ[0])} y={lanes[1] + 6} width={sx(REQ[0] + 3) - sx(REQ[0])} height={10} rx="2" fill={`${ENG}88`} stroke={ENG} />
          {REQ.map((t, i) => <g key={`b${i}`}>
            <circle cx={sx(t)} cy={lanes[1] + 11 + i * 14} r="3.5" fill="white" />
            {i > 0 && <line x1={sx(t) + 4} y1={lanes[1] + 11 + i * 14} x2={sx(REQ[0] + 3)} y2={lanes[1] + 11 + i * 14} stroke={MUTED} strokeWidth="1.5" strokeDasharray="4 3" />}
          </g>)}
          <rect x={sx(-4.2)} y={lanes[2] + 6} width={sx(-1.2) - sx(-4.2)} height={10} rx="2" fill={`${ENG}88`} stroke={ENG} />
          <circle cx={sx(-4.2)} cy={lanes[2] + 11} r="4.5" fill="#121318" stroke={ENG} strokeWidth="2.5" />
          <line x1={sx(-1.2)} x2={sx(-1.2)} y1={lanes[2] + 2} y2={lanes[2] + 76} stroke={ENG} strokeWidth="1.5" strokeDasharray="3 3" />
          {REQ.map((t, i) => <circle key={`c${i}`} cx={sx(t)} cy={lanes[2] + 30 + i * 9} r="3.5" fill={EXACT} />)}
        </g>;
      }}
    </Drawing>
    <p className="cs-key">
      <span><i style={{ background: 'white' }} />request</span>
      <span><i style={{ background: ENG, borderRadius: '2px' }} />recomputation (3 s)</span>
      <span><i className="cs-key-ring-cyan" />early refresh starts; dashed cyan line: new answer written</span>
      <span><i style={{ background: EXACT }} />request served by a hit</span>
    </p>
  </Figure>;
}

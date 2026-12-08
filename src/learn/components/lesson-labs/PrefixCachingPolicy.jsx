import { useState } from 'react';
import { Radix, radixFixture, parseIds, color, costs, route } from '../../data/prefix-caching-models.js';
import { Figure, Graph, Edge, Node, Controls, Range, Select, Check, Table, Pool, useObservations, Status, vec, fmt } from './PrefixCachingShared.jsx';

function narrowRadix(nodes) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const depth = n => n.parent === null ? 0 : 1 + depth(byId.get(n.parent));
  const rows = [];
  let y = 6;
  for (const n of nodes) {
    const d = depth(n), cx = 26 + d * 26, cy = y + 18, x0 = cx + 26;
    const cells = [];
    let x = x0, line = 0;
    for (const t of n.edge) {
      const w = Math.max(28, String(t).length * 8 + 12);
      if (x + w > 376 && x > x0) { x = x0; line++; }
      cells.push({ t, x, y: y + 4 + line * 30, w });
      x += w + 2;
    }
    const lines = n.edge.length ? line + 1 : 0;
    const textY = lines ? y + 4 + lines * 30 + 14 : y + 24;
    const height = Math.max(44, lines ? 4 + lines * 30 + 24 : 44);
    rows.push({ n, cx, cy, x0, cells, textY });
    y += height + 8;
  }
  return { rows, height: y + 4 };
}
function RadixDrawing({ nodes, label }) {
  const positions = new Map();
  let leaf = 0, maxDepth = 0;
  const cell = n => Math.max(38, ...n.edge.map(t => String(t).length * 9 + 12));
  const spacing = Math.max(220, ...nodes.map(n => cell(n) * n.edge.length + 50));
  const place = (id, depth) => {
    const n = nodes.find(x => x.id === id);
    maxDepth = Math.max(maxDepth, depth);
    const children = n.children.map(c => place(c, depth + 1));
    const x = children.length ? children.reduce((a, b) => a + b, 0) / children.length : spacing / 2 + 30 + leaf++ * spacing;
    positions.set(id, { x, y: 45 + depth * 180 });
    return x;
  };
  place(0, 0);
  const width = Math.max(650, leaf * spacing + 60);
  const small = narrowRadix(nodes);
  const rowOf = new Map(small.rows.map(r => [r.n.id, r]));
  return <Graph label={label} width={width} height={maxDepth * 180 + 130} narrow={{ width: 380, height: small.height }}>
    {narrow => narrow ? <>
      {small.rows.filter(r => r.n.parent !== null).map(r => {
        const p = rowOf.get(r.n.parent), tone = r.n.pins ? '#ffc266' : '#969cac';
        return <path key={`l${r.n.id}`} d={`M${p.cx} ${p.cy + 18}V${r.cy}H${r.cx - 18}`} stroke={tone} fill="none" strokeWidth="2" />;
      })}
      {small.rows.map(r => <g key={r.n.id}>
        <circle cx={r.cx} cy={r.cy} r="18" fill="#20232d" stroke={r.n.pins ? '#ffc266' : '#9fa5b6'} strokeWidth={r.n.pins ? 3 : 1.5} />
        <text x={r.cx} y={r.cy + 5} textAnchor="middle">{r.n.id === 0 ? 'root' : `n${r.n.id}`}</text>
        {r.cells.map((c, i) => <g key={i}>
          <rect x={c.x} y={c.y} width={c.w} height="26" fill="#20232d" stroke={color(c.t)} />
          <text x={c.x + c.w / 2} y={c.y + 18} textAnchor="middle" fill={color(c.t)}>{c.t}</text>
        </g>)}
        <text x={r.x0} y={r.textY}>pins {r.n.pins} · last {r.n.last}</text>
      </g>)}
    </> : <>
      {nodes.filter(n => n.parent !== null).map(n => {
        const p = positions.get(n.parent), q = positions.get(n.id), w = cell(n), tone = n.pins ? '#ffc266' : '#969cac';
        return <g key={n.id}>
          <path d={`M${p.x} ${p.y + 62}V${p.y + 70}H${q.x}V${q.y - 84}`} stroke={tone} fill="none" strokeWidth="2" />
          <Edge x1={q.x} y1={q.y - 52} x2={q.x} y2={q.y - 25} tone={tone} />
          <g transform={`translate(${q.x - n.edge.length * w / 2} ${q.y - 82})`}>
            {n.edge.map((t, i) => <g key={i}>
              <rect x={i * w} y="0" width={w - 2} height="28" fill="#20232d" stroke={color(t)} />
              <text x={i * w + w / 2 - 1} y="19" textAnchor="middle" fill={color(t)}>{t}</text>
            </g>)}
          </g>
        </g>;
      })}
      {nodes.map(n => {
        const p = positions.get(n.id);
        return <g key={n.id}>
          <circle cx={p.x} cy={p.y} r="23" fill="#20232d" stroke={n.pins ? '#ffc266' : '#9fa5b6'} strokeWidth={n.pins ? 3 : 1.5} />
          <text x={p.x} y={p.y + 5} textAnchor="middle">{n.id === 0 ? 'root' : `n${n.id}`}</text>
          <text x={p.x} y={p.y + 46} textAnchor="middle">pins {n.pins} · last {n.last}</text>
        </g>;
      })}
    </>}
  </Graph>;
}
export function PcRadix() {
  const [draft, setDraft] = useState('1,2,8'), [third, setThird] = useState([1, 2, 8]), [error, setError] = useState(''), [stage, setStage] = useState('2');
  const r = new Radix();
  r.insert([1, 2, 3, 4, 5]);
  if (Number(stage) > 0) r.insert([1, 2, 3, 9]);
  if (Number(stage) > 1) r.insert(third);
  const nodes = r.snapshot();
  const change = text => {
    setDraft(text);
    try {
      const next = parseIds(text);
      if (next.length > 8) throw Error('Use at most eight IDs in this drawing.');
      setThird(next);
      setError('');
    } catch (e) {
      setError(e.message + ' The last valid tree stays in place.');
    }
  };
  return <Figure id="D22" caption="A is 1, 2, 3, 4, 5 and B is 1, 2, 3, 9. Each edge holds an exact token sequence; circles identify persistent node objects. Inserting a mismatch splits an edge and reparents its old child. Empty input ends at root, and an exact duplicate adds no node.">
    <RadixDrawing nodes={nodes} label="Compressed radix edges after the selected insertion" />
    <Controls reset={() => { setDraft('1,2,8'); setThird([1, 2, 8]); setStage('2'); setError(''); }}>
      <label>Third sequence (comma-separated IDs)<input value={draft} disabled={stage !== '2'} onChange={e => change(e.target.value)} type="text" /></label>
      <Select label="Inserted so far" value={stage} onChange={setStage} options={[[0, 'A only'], [1, 'A, then B'], [2, 'A, B, then third']]} />
    </Controls>
    {error && <p role="alert">{error}</p>}
    <Table label="Parent and edge identities" headers={['Node', 'Parent', 'Edge IDs', 'Children']} rows={nodes.map(n => [n.id, n.parent ?? 'none', vec(n.edge), vec(n.children)])} />
  </Figure>;
}
export function PcPins() {
  const [all, setAll] = useState(false), [count, setCount] = useState(0);
  const result = radixFixture([1, 2, 8], true, count, all);
  return <Figure id="D23" caption="A is pinned before the later edges split. Its new intermediate ancestors inherit protection. Gold edges and circles carry positive path counts; only unpinned leaves can be removed. The endpoint handle stays attached to the node A pinned first.">
    <RadixDrawing nodes={result.nodes} label="Pinned radix paths and leaf eviction" />
    <Controls reset={() => { setAll(false); setCount(0); }}>
      <Check label="Also pin B and the third path (all leaves protected)" value={all} onChange={v => { setAll(v); setCount(0); }} />
      <Range label="Eviction attempts" value={count} min={0} max={5} onChange={setCount} />
    </Controls>
    <p>{result.removed.length ? `Attempt results: ${result.removed.map(n => n ? `remove n${n.id} edge ${vec(n.edge)}` : 'refused: no unpinned leaf').join('; ')}.` : 'No eviction attempted.'}{all && count > 0 ? ' All-pinned refusal leaves the entire tree unchanged.' : ''}</p>
  </Figure>;
}
export function PcDepthFirst() {
  const [order, setOrder] = useState('ABC');
  const rows = order === 'ABC' ? [['A', '1–10', 10], ['B', '11, 12', 2], ['C', '20–25', 6]] : [['A', '1–10', 10], ['C', '20–25', 6], ['B', '5–8, 11, 12', 6]];
  return <Figure id="D24" caption="Fixed token-granularity tree; the whole current path fits capacity 10 and requests run to completion. A, B, C is the depth-first order; A, C, B interleaves the branches. This edge-work argument is not an online queueing guarantee.">
    <Graph label="Three-leaf prefix tree and shared edge lengths" width={760} height={365} narrow={{ width: 380, height: 300 }}>
      {narrow => narrow ? <>
        <circle cx="190" cy="14" r="10" fill="#aaaebd" />
        <Edge x1={190} y1={25} x2={190} y2={48} />
        <Node x={125} y={50} width={130} label="1,2,3,4" sub="4 rows" tone="#62d7e2" />
        <Edge x1={150} y1={99} x2={95} y2={138} />
        <Edge x1={230} y1={99} x2={290} y2={138} />
        <Node x={20} y={140} width={130} label="5,6,7,8" sub="4 rows" tone="#bb96ff" />
        <Node x={230} y={140} width={140} label="20–25 → C" sub="6 rows" tone="#ffc266" />
        <Edge x1={60} y1={189} x2={50} y2={238} />
        <Edge x1={115} y1={189} x2={175} y2={238} />
        <Node x={4} y={240} width={120} label="9,10 → A" sub="2 rows" tone="#6daeff" />
        <Node x={134} y={240} width={120} label="11,12 → B" sub="2 rows" tone="#ff91b4" />
      </> : <>
        <circle cx="370" cy="25" r="12" fill="#aaaebd" />
        <Edge x1={370} y1={38} x2={370} y2={94} />
        <Node x={295} y={95} width={150} label="1,2,3,4" sub="4 rows" tone="#62d7e2" />
        <Edge x1={325} y1={145} x2={210} y2={203} />
        <Edge x1={418} y1={145} x2={600} y2={203} />
        <Node x={135} y={205} width={150} label="5,6,7,8" sub="4 rows" tone="#bb96ff" />
        <Node x={525} y={205} width={150} label="20–25 → C" sub="6 rows" tone="#ffc266" />
        <Edge x1={175} y1={255} x2={95} y2={303} />
        <Edge x1={240} y1={255} x2={330} y2={303} />
        <Node x={20} y={305} width={150} label="9,10 → A" sub="2 rows" tone="#6daeff" />
        <Node x={255} y={305} width={150} label="11,12 → B" sub="2 rows" tone="#ff91b4" />
      </>}
    </Graph>
    <Graph label="Current path stack at each completed visit" width={750} height={305} narrow={{ width: 380, height: 310 }}>
      {narrow => <>
        {[...order].map((name, i) => {
          const frames = name === 'C' ? ['1–4', '20–25'] : ['1–4', '5–8', name === 'A' ? '9,10' : '11,12'];
          const reused = i === 0 ? 0 : order === 'ABC' && name === 'B' ? 2 : 1;
          const x = narrow ? 4 + i * 126 : 20 + i * 250, w = narrow ? 120 : 220;
          return <g key={name}>
            <text x={x + (narrow ? 2 : 10)} y="25">Visit {i + 1}: {name}</text>
            {frames.map((frame, j) => <Node key={frame} x={x} y={220 - j * 67} width={w} height={55} label={frame} sub={j < reused ? (narrow ? 'kept' : 'kept from the previous path') : (narrow ? 'computed' : 'computed for this visit')} tone={j < reused ? '#62d7e2' : '#ffc266'} />)}
            {!narrow && <text x={x + 10} y="298">bottom → earlier prefix</text>}
          </g>;
        })}
        {narrow && <text x="4" y="300">Each stack's bottom is its earliest prefix.</text>}
      </>}
    </Graph>
    <Controls reset={() => setOrder('ABC')}>
      <Select label="Visit order" value={order} onChange={setOrder} options={[['ABC', 'A, B, C'], ['ACB', 'A, C, B']]} />
    </Controls>
    <Table label="Computed edges at each leaf" headers={['Visit', 'New IDs', 'New query rows']} rows={rows} />
    <p>The current path stack follows root → shared four → {order === 'ABC' ? 'shared eight → A, then B; it pops to four before C.' : 'A; switching to C discards the A/B-only edge, which B must rebuild.'} Total new rows: <strong>{rows.reduce((n, r) => n + r[2], 0)}</strong>.</p>
  </Figure>;
}
export function PcWaiting() {
  const [wait, setWait] = useState(20), r = route(wait);
  return <Figure id="D25" caption="Stated waiting and service estimates on one arrival-to-finish clock; no measured engine latency is implied. Warm service takes 4 ms, cold waiting takes 2 ms and cold service takes 10 ms.">
    <Graph label="Aligned worker waiting and service timelines" width={760} height={240} narrow={{ width: 380, height: 240 }}>
      {narrow => {
        const x0 = narrow ? 58 : 130, scale = narrow ? 13 : 25;
        const bars = [['Warm', wait, 4, 65, '#62d7e2', '#24464a'], ['Cold', 2, 10, 150, '#ff91b4', '#4a2d38']];
        return <>
          <line x1={x0} y1="205" x2={x0 + 24 * scale} y2="205" stroke="#6a7080" />
          {[0, 4, 8, 12, 16, 20, 24].map(t => <g key={t}>
            <line x1={x0 + t * scale} y1="200" x2={x0 + t * scale} y2="210" stroke="#6a7080" />
            <text x={x0 + t * scale} y="228" textAnchor="middle">{t}{narrow ? '' : ' ms'}</text>
          </g>)}
          {narrow && <text x="4" y="228">ms</text>}
          {bars.map(([name, w, s, y, tone, fill]) => <g key={name}>
            <text x="4" y={y + 25}>{name}</text>
            <rect x={x0} y={y} width={w * scale} height="40" fill="#515666" />
            <rect x={x0 + w * scale} y={y} width={s * scale} height="40" fill={fill} stroke={tone} />
            <text x={x0 + (w + s / 2) * scale} y={y + 25} textAnchor="middle">{narrow ? `svc ${s}` : `service ${s}`}</text>
            <text x={x0} y={y - 10}>wait {w}; finish {w + s} ms</text>
          </g>)}
        </>;
      }}
    </Graph>
    <Controls reset={() => setWait(20)}>
      <Range label="Warm waiting time (ms)" value={wait} min={0} max={20} onChange={setWait} />
    </Controls>
    <p>Finish: warm {r.warm} ms; cold {r.cold} ms. Choice: <strong>{r.choice}</strong>. The tie occurs at 8 ms of warm waiting.</p>
  </Figure>;
}
const brk = s => s.split(/(?<=[_.])/).flatMap((part, i) => i ? [<wbr key={i} />, part] : [part]);
export function PcProviders() {
  return <Figure id="D26" caption="These are request and lifetime contracts, not observed remote responses or physical cache-page layouts. Names and usage fields belong to the source-checked API routes in the adjacent program; model-specific eligibility and minimum sizes still apply.">
    <Graph label="Document and question placement in three provider cache contracts" width={800} height={590} narrow={{ width: 380, height: 760 }}>
      {narrow => narrow ? <>
        <text x="4" y="18">Implicit repeated prefix</text>
        <text x="4" y="40">(where the model or API supports it)</text>
        <Node x={4} y={52} width={226} height={42} label="stable document D" tone="#62d7e2" />
        <Node x={236} y={52} width={140} height={42} label="question Q₁" tone="#ff91b4" />
        <Edge x1={190} y1={95} x2={190} y2={122} />
        <Node x={40} y={124} width={300} height={50} label="matching eligible prefix" sub="inspect reported cached usage" />
        <text x="4" y="212">Explicit breakpoint</text>
        <Node x={4} y={224} width={226} height={42} label="stable document D" tone="#62d7e2" />
        <line x1="233" y1="218" x2="233" y2="272" stroke="#ffc266" strokeWidth="4" />
        <Node x={236} y={224} width={140} height={42} label="question Q₂" tone="#ff91b4" />
        <text x="4" y="292">D ends at cache_control or</text>
        <text x="4" y="312">prompt_cache_breakpoint; Q changes after it.</text>
        <text x="4" y="352">Named resource: document created separately</text>
        <Node x={90} y={364} width={200} height={42} label="document D" tone="#62d7e2" />
        <Edge x1={190} y1={407} x2={190} y2={438} label="create" lx={200} ly={427} anchor="start" />
        <Node x={90} y={440} width={200} height={42} label="resource name + TTL" tone="#ffc266" />
        <Edge x1={190} y1={483} x2={190} y2={514} label="use" lx={200} ly={503} anchor="start" />
        <Node x={90} y={516} width={200} height={42} label="name + question Q" tone="#ff91b4" />
        <text x="190" y="584" textAnchor="middle">get metadata · update TTL · delete</text>
        <line x1="20" y1="680" x2="360" y2="680" stroke="#aaaebd" />
        <circle cx="20" cy="680" r="5" fill="#62d7e2" />
        <circle cx="317" cy="680" r="5" fill="#62d7e2" />
        <line x1="321" y1="658" x2="321" y2="702" stroke="#ff91b4" strokeWidth="3" />
        <text x="20" y="724">create 0 s</text>
        <text x="306" y="650" textAnchor="end">89: eligible</text>
        <text x="360" y="724" textAnchor="end">90: expired</text>
      </> : <>
        <text x="10" y="25">Implicit repeated prefix (where the model/API supports it)</text>
        <Node x={10} y={40} width={235} label="stable document D" tone="#62d7e2" />
        <Node x={255} y={40} width={160} label="question Q₁" tone="#ff91b4" />
        <Edge x1={425} y1={64} x2={480} y2={64} />
        <Node x={490} y={40} width={280} label="matching eligible prefix" sub="inspect reported cached usage" />
        <text x="10" y="140">Explicit breakpoint</text>
        <Node x={10} y={155} width={235} label="stable document D" tone="#62d7e2" />
        <line x1="257" y1="150" x2="257" y2="210" stroke="#ffc266" strokeWidth="4" />
        <Node x={270} y={155} width={160} label="question Q₂" tone="#ff91b4" />
        <text x="10" y="242">D ends at cache_control or prompt_cache_breakpoint; Q changes after it.</text>
        <text x="10" y="300">Named resource: document is created separately</text>
        <Node x={10} y={320} width={165} label="document D" tone="#62d7e2" />
        <Edge x1={177} y1={344} x2={268} y2={344} label="create" />
        <Node x={270} y={320} width={215} label="resource name + TTL" tone="#ffc266" />
        <Edge x1={486} y1={344} x2={573} y2={344} label="use" />
        <Node x={575} y={320} width={210} label="name + question Q" tone="#ff91b4" />
        <Edge x1={375} y1={370} x2={375} y2={428} />
        <text x="375" y="457" textAnchor="middle">get metadata · update TTL · delete</text>
        <line x1="50" y1="515" x2="750" y2="515" stroke="#aaaebd" />
        <circle cx="50" cy="515" r="5" fill="#62d7e2" />
        <circle cx="673" cy="515" r="5" fill="#62d7e2" />
        <line x1="680" y1="490" x2="680" y2="535" stroke="#ff91b4" strokeWidth="3" />
        <text x="50" y="560">create 0 s</text>
        <text x="665" y="484" textAnchor="end">89: eligible</text>
        <text x="680" y="560" textAnchor="middle">90: expired</text>
      </>}
    </Graph>
    <Table label="Read the actual usage field rather than assuming a hit" headers={['Route', 'Usage meaning']} rows={[['Claude', <>{brk('cache_creation_input_tokens')} versus {brk('cache_read_input_tokens')}</>], ['OpenAI Responses', <>{brk('input_tokens_details.cached_tokens')}; compare input and output usage separately</>], ['Gemini', <>{brk('cached_content_token_count')} within {brk('usage_metadata')}; a named resource has its own lifetime</>]]} />
    <p>The 90-second timeline is an exclusive-expiry example. The optional Google program instead creates a 300-second resource, later updates it to 600 seconds, and deletes it in cleanup.</p>
  </Figure>;
}
export function PcCost() {
  const [hits, setHits] = useState(1), [storage, setStorage] = useState(0), c = costs(hits, storage);
  return <Figure id="D27" caption="Illustrative cost units: initial cached write 1.25, each cache read 0.10, ordinary request 1.00. Storage is one additional total charge in the same units. These are not provider prices.">
    <Graph label="Cumulative ordinary versus cached charges" width={760} height={430} narrow={{ width: 380, height: 400 }}>
      {narrow => {
        const x = n => narrow ? 40 + n * 32 : 65 + n * 62, y = v => narrow ? 318 - v * 18 : 345 - v * 21, right = narrow ? 360 : 700;
        return <>
          {[0, 5, 10, 15].map(v => <g key={v}>
            <line x1={x(0)} x2={right} y1={y(v)} y2={y(v)} stroke="#454b58" />
            <text x={x(0) - 10} y={y(v) + 5} textAnchor="end">{v}</text>
          </g>)}
          {Array.from({ length: 11 }, (_, n) => <text key={n} x={x(n)} y={y(0) + 25} textAnchor="middle">{n}</text>)}
          <polyline points={Array.from({ length: 11 }, (_, n) => `${x(n)},${y(costs(n, storage).normal)}`).join(' ')} fill="none" stroke="#ff91b4" strokeWidth="3" />
          <polyline points={Array.from({ length: 11 }, (_, n) => `${x(n)},${y(costs(n, storage).cached)}`).join(' ')} fill="none" stroke="#62d7e2" strokeWidth="3" />
          {[['cached', c.cached, '#62d7e2', 0], ['ordinary', c.normal, '#ff91b4', 1]].map(([name, v, tone, i]) => <g key={name}>
            <circle cx={x(hits)} cy={y(v)} r="6" fill={tone} stroke="white" />
            <text x={narrow ? 40 : i ? 420 : 85} y={narrow ? 372 + i * 22 : 400} fill={tone}>{name}: {fmt(v)} units</text>
          </g>)}
          <text x={narrow ? 4 : 75} y="20">Total cost units</text>
          <text x={narrow ? 376 : 700} y={narrow ? y(0) + 25 + 22 : 420} textAnchor="end">Later hit count</text>
        </>;
      }}
    </Graph>
    <Controls reset={() => { setHits(1); setStorage(0); }}>
      <Range label="Later hits" value={hits} min={0} max={10} onChange={setHits} />
      <Range label="Total storage charge (units)" value={storage} min={0} max={300} step={5} onChange={setStorage} display={v => (v / 100).toFixed(2)} />
    </Controls>
    <Table label="Charge decomposition and integer thresholds, in cost units" headers={['Quantity', 'Value']} rows={[['Cached write + reads + storage', `1.25 + ${(hits * .1).toFixed(2)} + ${(storage / 100).toFixed(2)}`], ['Saving', c.saving.toFixed(2).replace('-', '−')], ['First tie-or-better hit count', c.tieOrBetter], ['First strictly cheaper hit count', c.strict]]} />
  </Figure>;
}
export function PcSession() {
  const { data, error, retry } = useObservations(), [step, setStep] = useState(7), [policy, setPolicy] = useState('lru');
  if (!data) return <Figure id="D28" caption="Saved ended-hot-session workload."><Status error={error} retry={retry} /></Figure>;
  const ended = data.finite.prefix_workload.ended_session, run = ended[policy], admissions = run.events.filter(e => e.event === 'admit'), e = admissions[step], labels = ['A', 'A', 'A', 'A', 'A', 'B', 'C', 'B'];
  const tones = { A: '#6daeff', B: '#ff91b4', C: '#ffc266' };
  return <Figure id="D28" caption="The finite eight-request trace uses three pages. Each five-token request needs a four-token prefix page and a final-query page. A's past popularity outlives its session; this is a counterexample, not a universal policy ranking.">
    <Graph label="Eight sequential requests and the selected admission" width={740} height={130} narrow={{ width: 380, height: 170 }}>
      {narrow => labels.map((name, i) => {
        const x = narrow ? 4 + (i % 4) * 94 : 10 + i * 90, y = narrow ? 10 + Math.floor(i / 4) * 84 : 25, w = narrow ? 84 : 78;
        return <g key={i}>
          <Node x={x} y={y} width={w} height={60} label={name} sub={`request ${i}`} tone={tones[name]} selected={i === step} />
          {i < 7 && (!narrow || i % 4 !== 3) && <Edge x1={x + w + 1} y1={y + 30} x2={x + (narrow ? 94 : 90) - 1} y2={y + 30} />}
        </g>;
      })}
    </Graph>
    <Pool state={e.state} label={`${policy === 'lru' ? 'Inactive LRU' : 'Frequency'} state after request ${step} (${labels[step]}) is admitted`} />
    <Controls reset={() => { setStep(7); setPolicy('lru'); }}>
      <Range label="Request index" value={step} min={0} max={7} onChange={setStep} />
      <Select label="Eviction policy" value={policy} onChange={setPolicy} options={[['lru', 'Inactive LRU'], ['frequency', 'Frequency']]} />
    </Controls>
    <Table label="Matched work and victim IDs" headers={['Quantity', 'Saved value']} rows={[['Reused rows', e.decision.reused_rows], ['New query rows', e.decision.new_query_rows], ['Matched pages', vec(e.decision.matched)], ['Evicted pages', vec(e.decision.evicted)], ['All eight: reused / requested', `${run.reused_tokens} / ${run.requested_tokens}`]]} />
    <p>Last B: LRU reuses {ended.lru.events.filter(x => x.event === 'admit')[7].decision.reused_rows} rows; frequency reuses {ended.frequency.events.filter(x => x.event === 'admit')[7].decision.reused_rows}. The frequency policy keeps A's old prefix, whereas LRU's newer B prefix survives C.</p>
  </Figure>;
}
export function PcTrust() {
  const [isolated, setIsolated] = useState(true);
  const ns = g => isolated ? `namespace ${g} prefix` : 'shared compatible prefix';
  const obs = isolated ? 'no cross-group reuse in this model' : 'may distinguish another group’s reuse';
  return <Figure id="D29" caption="Numerical correctness and information exposure are separate paths. Namespace isolation prevents this cross-group sharing edge; it does not prove every other service security property. The hit/timing path is a conceptual observation channel, not an attack performed here.">
    <Graph label="Two trust groups, a correct-output path and a cache observation path" width={790} height={445} narrow={{ width: 380, height: 614 }}>
      {narrow => narrow ? <>
        <text x="12" y="16" fill="#6daeff">Trust group A</text>
        <rect x="4" y="24" width="372" height="152" fill="none" stroke="#6daeff" strokeDasharray="6 4" />
        <Node x={20} y={36} width={320} height={44} label="public document + A question" tone="#6daeff" />
        <Edge x1={180} y1={80} x2={180} y2={110} />
        <Node x={50} y={112} width={260} height={44} label={ns('A')} tone="#62d7e2" />
        <Edge x1={120} y1={156} x2={120} y2={252} dashed tone={isolated ? '#969cac' : '#ffc266'} />
        {isolated && <path d="M110 196l20 20m0-20l-20 20" stroke="#ff91b4" strokeWidth="3" />}
        <text x="140" y="204">{isolated ? 'sharing blocked' : 'sharing allowed'}</text>
        <text x="200" y="228" fill="#ff91b4">Trust group B</text>
        <rect x="4" y="236" width="372" height="160" fill="none" stroke="#ff91b4" strokeDasharray="6 4" />
        <Node x={50} y={254} width={260} height={44} label={ns('B')} tone="#62d7e2" />
        <Node x={20} y={334} width={320} height={44} label="same document + B question" tone="#ff91b4" />
        <Edge x1={180} y1={334} x2={180} y2={300} />
        <path d="M50 276H14V440H36" fill="none" stroke="#6daeff" strokeWidth="2" />
        <Edge x1={30} y1={440} x2={46} y2={440} tone="#6daeff" />
        <Node x={48} y={418} width={260} height={44} label="correct B output" tone="#6daeff" />
        <path d="M310 134H364V512" fill="none" stroke="#ffc266" strokeWidth="2" strokeDasharray="5 5" />
        <Edge x1={364} y1={512} x2={350} y2={512} tone="#ffc266" />
        <Node x={20} y={488} width={328} height={52} label="hit / timing / usage observer" sub={obs} tone="#ffc266" />
        <text x="4" y="576">Correct output alone says nothing about</text>
        <text x="4" y="598">whether reuse is distinguishable.</text>
      </> : <>
        <rect x="15" y="35" width="330" height="215" fill="none" stroke="#6daeff" strokeDasharray="6 4" />
        <rect x="435" y="35" width="330" height="215" fill="none" stroke="#ff91b4" strokeDasharray="6 4" />
        <text x="30" y="24" fill="#6daeff">Trust group A</text>
        <text x="450" y="24" fill="#ff91b4">Trust group B</text>
        <Node x={32} y={60} width={295} label="public document + A question" tone="#6daeff" />
        <Node x={452} y={60} width={295} label="same document + B question" tone="#ff91b4" />
        <Edge x1={180} y1={110} x2={180} y2={169} />
        <Edge x1={600} y1={110} x2={600} y2={169} />
        <Node x={68} y={170} width={225} label={ns('A')} tone="#62d7e2" />
        <Node x={487} y={170} width={225} label={ns('B')} tone="#62d7e2" />
        <Edge x1={293} y1={194} x2={486} y2={194} dashed tone={isolated ? '#969cac' : '#ffc266'} />
        <text x="390" y="150" textAnchor="middle">sharing</text>
        <text x="390" y="168" textAnchor="middle">{isolated ? 'blocked' : 'allowed'}</text>
        {isolated && <path d="M380 184l20 20m0-20l-20 20" stroke="#ff91b4" strokeWidth="3" />}
        <Edge x1={600} y1={220} x2={600} y2={305} tone="#6daeff" />
        <Node x={487} y={310} width={225} label="correct B output" tone="#6daeff" />
        <Edge x1={180} y1={220} x2={180} y2={305} dashed tone="#ffc266" />
        <Node x={32} y={310} width={300} label="hit / timing / usage observer" sub={obs} tone="#ffc266" />
        <text x="40" y="410">Correct output alone says nothing about whether reuse is distinguishable.</text>
      </>}
    </Graph>
    <Controls reset={() => setIsolated(true)}>
      <Check label="Isolate the two trust namespaces" value={isolated} onChange={setIsolated} />
    </Controls>
  </Figure>;
}

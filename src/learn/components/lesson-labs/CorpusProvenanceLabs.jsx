import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { CORPUS, SCAN_N, grams, ngrams, record, traceRemoval, contamination } from '../../data/corpus-provenance-model.js';
import { SOURCE_COLOR, AMBER, GREY, T } from './CorpusProvenanceDrawings.jsx';
import './corpus-provenance.css';

const list = items => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const plural = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;
const REQUEST_LABEL = { 'RR-01': 'author wren', 'RR-02': 'source requests-docs', 'RR-03': 'quiz item b3' };

// Which removed record (or quiz item) a content-only record shares an 8-gram with.
function relation(lane, trace) {
  if (lane.route === 'identifier') return 'by identifier';
  if (lane.route === 'dedup') return `copy of ${trace.lanes.find(l => l.dedup === `dropped, copy of ${lane.id}`).id}`;
  if (trace.request.scope === 'benchmark') return `has ${trace.request.value} text`;
  const text = CORPUS.records.find(r => r.record_id === lane.id).text;
  const own = ngrams(text, SCAN_N);
  const source = trace.matched.find(id => [...ngrams(record(id).text, SCAN_N)].some(g => own.has(g)));
  return `quotes ${source}`;
}

// Lab 1: follow a removal request through identifiers, dedup lineage and a content scan.
export function RemovalLineageLab() {
  const [requestId, setRequest] = useState('RR-01');
  const [keep, setKeep] = useState('earliest');
  const trace = traceRemoval(requestId, keep);
  const top = 58, laneH = 50;
  const lanesEnd = top + trace.lanes.length * laneH;
  const shardY = lanesEnd + 34;
  const height = shardY + 62;
  const style = { identifier: undefined, dedup: '6 4', content: '2 3' };
  const dedupText = lane => (lane.dedup === null ? ['—'] : lane.dedup === 'kept' ? ['kept'] : ['dropped,', lane.dedup.replace('dropped, ', '')]);
  const rebuilt = trace.shards.filter(s => s.rebuilt).map(s => String(s.shard));
  const missedByIds = trace.matched.filter(id => !trace.lanes.find(l => l.id === id)?.chunks.length);
  return <FlowLab id="cpv-removal-lab" label="Can a removed record's text survive in the training shards?">
    <svg viewBox={`0 0 360 ${height}`} className="cpv-svg cpv-svg--lab" role="img"
      aria-label={`${requestId}, ${REQUEST_LABEL[requestId]}, ${keep}-copy build: ${trace.lanes.map(l => `${l.id} ${l.route}`).join('; ')}. ${trace.drop.length} chunks dropped.`}>
      <T x={6} y={18} anchor="start" weight={600}>{requestId}: remove {REQUEST_LABEL[requestId]}</T>
      <T x={6} y={48} anchor="start" fill="#c9c9c9">record</T>
      <T x={104} y={48} anchor="start" fill="#c9c9c9">dedup</T>
      <T x={196} y={48} anchor="start" fill="#c9c9c9">chunks</T>
      <T x={334} y={48} fill="#c9c9c9">shard</T>
      {trace.lanes.map((lane, k) => {
        const y = top + k * laneH;
        const color = SOURCE_COLOR[lane.source];
        const dd = dedupText(lane);
        return <g key={lane.id} data-lane={lane.id}>
          <rect x={2} y={y} width={356} height={laneH - 6} rx={6} fill={color} fillOpacity={0.1} stroke={color} strokeWidth={1.3} strokeDasharray={style[lane.route]} />
          <T x={10} y={y + 19} anchor="start" weight={700} mono>{lane.id}</T>
          <T x={10} y={y + 37} anchor="start" size={12.5} fill="#c9c9c9">{relation(lane, trace)}</T>
          {dd.map((line, j) => <T key={j} x={104} y={y + (dd.length === 1 ? 27 : 19 + j * 18)} anchor="start" size={12.5}
            fill={line === 'kept' ? '#ececec' : '#c9c9c9'}>{line}</T>)}
          {lane.chunks.length === 0 && <T x={196} y={y + 27} anchor="start" size={12.5} fill="#b9b9b9">not in shards</T>}
          {lane.chunks.map((c, j) => {
            const x = 196 + j * 38;
            return <g key={c.id}>
              <rect x={x} y={y + 10} width={34} height={24} rx={4} fill={c.dropped ? 'none' : color} fillOpacity={c.dropped ? 0 : 0.35}
                stroke={c.dropped ? GREY : color} strokeWidth={1.2} strokeDasharray={c.dropped ? '3 2' : undefined} />
              <T x={x + 17} y={y + 27} size={12.5} fill={c.dropped ? '#b9b9b9' : '#ececec'}>#{c.id.split('#')[1]}</T>
              {c.dropped && <path d={`M${x + 27},${y + 12} l5,5 m0,-5 l-5,5`} stroke={AMBER} strokeWidth={1.6} strokeLinecap="round" />}
            </g>;
          })}
          <T x={334} y={y + 27} mono>{lane.shard === null ? '—' : `s${lane.shard}`}</T>
        </g>;
      })}
      <T x={6} y={lanesEnd + 22} anchor="start" fill="#c9c9c9">chunks per shard, before → after</T>
      {trace.shards.map(s => {
        const x = 4 + s.shard * 119;
        return <g key={s.shard}>
          <rect x={x} y={shardY} width={114} height={46} rx={6} fill="none" stroke={s.rebuilt ? AMBER : '#6b6b6b'} strokeWidth={1.4} strokeDasharray={s.rebuilt ? undefined : '4 3'} />
          <T x={x + 57} y={shardY + 19}>shard {s.shard}: {s.before} → {s.after}</T>
          <T x={x + 57} y={shardY + 37} size={12.5} fill={s.rebuilt ? AMBER : '#b9b9b9'}>{s.rebuilt ? 'rebuilt' : 'byte-identical'}</T>
        </g>;
      })}
    </svg>
    <FlowControls>
      <FlowChoice label="Request" options={[['RR-01', 'RR-01 author'], ['RR-02', 'RR-02 source'], ['RR-03', 'RR-03 quiz item']]} value={requestId} onChange={setRequest} />
      <FlowChoice label="Dedup keeps" options={[['earliest', 'earliest copy'], ['latest', 'latest copy']]} value={keep} onChange={setKeep} />
    </FlowControls>
    <FlowReadout>
      {trace.matched.length ? <>Identifiers find <strong>{list(trace.matched)}</strong>{missedByIds.length ? <>, but {list(missedByIds)} {missedByIds.length === 1 ? 'is' : 'are'} not in any shard</> : null}. </>
        : <>No record carries this identifier; only a content scan can find it. </>}
      {trace.survivors.length ? <>Dedup lineage adds <strong>{list(trace.survivors)}</strong>, the copy that was kept instead. </> : <>Dedup lineage adds nothing. </>}
      The {SCAN_N}-word scan finds {trace.contentOnly.length ? <><strong>{list(trace.contentOnly)}</strong> that no identifier reaches</> : <>nothing beyond those records</>}.
      {' '}{plural(trace.drop.length, 'chunk')} dropped, {rebuilt.length === 1 ? 'shard' : 'shards'} {rebuilt.length ? list(rebuilt) : 'none'} rebuilt, {trace.remaining} chunks remain.
      {trace.survivingShort.length > 0 && <> The answer <q>{trace.survivingShort.join(' ')}</q> is {plural(grams(trace.survivingShort.join(' ')).length, 'word')} long, shorter than the scan window, so the chunk holding it stays.</>}
    </FlowReadout>
  </FlowLab>;
}

// Records that any n from 3 to 13 at either unit flags: the matrix columns.
const COLUMNS = (() => {
  const seen = new Set();
  for (let n = 3; n <= 13; n += 1) for (const unit of ['chunks', 'records']) {
    contamination(n, unit).forEach(r => r.hits.forEach(h => seen.add(h.record)));
  }
  const order = CORPUS.records.map(r => r.record_id);
  return [...seen].sort((a, b) => order.indexOf(a) - order.indexOf(b));
})();

// Lab 2: benchmark items against the training corpus at a chosen n-gram length.
export function ContaminationLab() {
  const [n, setN] = useState(8);
  const [unit, setUnit] = useState('chunks');
  const [itemId, setItem] = useState('b3');
  const rows = contamination(n, unit);
  const left = 40, top = 64, cw = Math.min(40, 316 / COLUMNS.length), rh = 32;
  const width = left + COLUMNS.length * cw + 4;
  const flagged = rows.filter(r => r.hits.length);
  const sel = rows.find(r => r.item.item_id === itemId);
  const qHits = sel.hits.filter(h => h.field === 'question');
  const shared = qHits.length ? qHits.map(h => h.unit) : [];
  const answerHits = sel.hits.filter(h => h.field === 'answer').map(h => h.unit);
  return <FlowLab id="cpv-contamination-lab" label="Which quiz items share an n-word sequence with the training text?">
    <svg viewBox={`0 0 ${Math.max(width, 300)} ${top + rows.length * rh + 10}`} className="cpv-svg cpv-svg--lab" role="img"
      aria-label={`n = ${n}, ${unit}: ${flagged.length} of 6 items flagged${flagged.length ? `: ${flagged.map(r => `${r.item.item_id} in ${[...new Set(r.hits.map(h => h.unit))].join(' and ')}`).join('; ')}` : ''}.`}>
      <T x={left} y={16} anchor="start" fill="#c9c9c9">training record →</T>
      {COLUMNS.map((id, j) => <g key={id}>
        <rect x={left + j * cw + 3} y={26} width={cw - 6} height={6} rx={2} fill={SOURCE_COLOR[record(id).source_id]} />
        <T x={left + j * cw + cw / 2} y={52} size={12.5} mono>{id}</T>
      </g>)}
      {rows.map((r, i) => {
        const y = top + i * rh;
        const selected = r.item.item_id === itemId;
        return <g key={r.item.item_id}>
          {selected && <rect x={2} y={y - 1} width={width - 4} height={rh - 2} rx={5} fill="none" stroke="#ffffff" strokeWidth={1.8} />}
          <T x={20} y={y + 20} weight={selected ? 700 : 400}>{r.item.item_id}</T>
          {COLUMNS.map((id, j) => {
            const q = r.hits.some(h => h.record === id && h.field === 'question');
            const a = r.hits.some(h => h.record === id && h.field === 'answer');
            return <rect key={id} x={left + j * cw + 5} y={y + 5} width={cw - 10} height={rh - 12} rx={3}
              fill={q ? AMBER : 'none'} fillOpacity={q ? 0.8 : 0} stroke={q || a ? AMBER : '#4d4d4d'} strokeWidth={q || a ? 1.6 : 1}
              strokeDasharray={!q && a ? '4 2' : q ? undefined : '2 3'} />;
          })}
        </g>;
      })}
    </svg>
    <FlowControls>
      <FlowChoice label="Item" options={rows.map(r => [r.item.item_id, r.item.item_id])} value={itemId} onChange={setItem} />
      <FlowSlider name="n (words)" value={n} onChange={setN} min={3} max={13} step={1} format={v => String(v)} />
      <FlowChoice label="Compare with" options={[['chunks', 'chunks'], ['records', 'whole records']]} value={unit} onChange={setUnit} />
    </FlowControls>
    <FlowReadout>
      At n = <strong>{n}</strong> against {unit === 'chunks' ? 'chunks' : 'whole records'}, <strong>{flagged.length} of 6</strong> items are flagged.{' '}
      {itemId}'s question has {sel.words} words; {shared.length ? <>it shares <q>{qHits[0].gram}</q> with <strong>{list([...new Set(shared)])}</strong>.</> : <>no {n}-word sequence of it appears in the training text.</>}
      {answerHits.length > 0 && <> Its answer also appears in {list([...new Set(answerHits)])} (dashed cell).</>}
    </FlowReadout>
  </FlowLab>;
}

import { useState } from 'react';
import { Investigation } from './LessonInvestigation.jsx';
import { Canvas, Choice, Key, Label, Slider, Table, ink, placeLabels, round, textWidth } from './vector-databases/VdbShared.jsx';
import { vectorRecords, coarseRecords, coarseCentroids, filteredRetrieval, coarseRetrieval } from '../../data/vector-database-models.js';

/* Both investigations draw one coordinate map. Record labels are placed beside their
 * points where no grid line, returned-result line, mark or other label meets them, so
 * the placement is recomputed for every query position. */

const LO = -0.7;
const HI = 5.7;

function mapLayout(width, fs) {
  const gutter = textWidth('5', fs) + 0.9 * fs;
  const side = Math.max(160, Math.min(width - gutter - 2, Math.max(420, 20 * fs)));
  const unit = side / (HI - LO);
  return { gutter, side, unit, width: gutter + side + 2, height: side + 2.0 * fs };
}

function CoordinateMap({ label, records, query, winners, styleOf, centers = [], centreStyle }) {
  return <Canvas label={label} layout={mapLayout}>{({ fs, L }) => {
    const { gutter, side, unit } = L;
    const X = v => gutter + (v - LO) * unit;
    const Y = v => (HI - v) * unit;
    const r = Math.max(4, 0.3 * fs);
    const s = Math.max(7, 0.45 * fs);
    const half = Math.max(5, 0.36 * fs);
    const ticks = [0, 1, 2, 3, 4, 5];
    const q = [X(query.x), Y(query.y)];
    const lines = winners.map(record => {
      const p = [X(record.x), Y(record.y)];
      const dx = p[0] - q[0], dy = p[1] - q[1], n = Math.hypot(dx, dy);
      if (n < s + r + 2) return null;
      return { id: record.id, seg: [q[0] + dx * s / n, q[1] + dy * s / n, p[0] - dx * (r + 1) / n, p[1] - dy * (r + 1) / n] };
    }).filter(Boolean);
    const frameBox = { left: X(LO), right: X(HI), top: Y(HI), bottom: Y(LO) };
    const segments = [
      ...ticks.flatMap(t => [[X(t), frameBox.top, X(t), frameBox.bottom], [frameBox.left, Y(t), frameBox.right, Y(t)]]),
      ...lines.map(l => l.seg),
    ];
    const boxes = [
      { left: q[0] - s, right: q[0] + s, top: q[1] - s, bottom: q[1] + s },
      ...records.map(rec => ({ left: X(rec.x) - r - 1, right: X(rec.x) + r + 1, top: Y(rec.y) - r - 1, bottom: Y(rec.y) + r + 1 })),
      ...centers.map(c => ({ left: X(c.x) - half - 1, right: X(c.x) + half + 1, top: Y(c.y) - half - 1, bottom: Y(c.y) + half + 1 })),
    ];
    const items = [
      ...records.map(rec => ({ key: rec.id, x: X(rec.x), y: Y(rec.y), text: rec.id, r })),
      ...centers.map(c => ({ key: c.id, x: X(c.x), y: Y(c.y), text: c.id, r: half, prefer: ['se', 'sw', 'ne', 'nw', 's', 'e', 'w', 'n'] })),
    ];
    const pos = placeLabels(items, { segments, boxes, fs, frame: { left: frameBox.left + 1, right: frameBox.right - 1, top: frameBox.top + 1, bottom: frameBox.bottom - 1 } });
    return <>
      <rect x={frameBox.left} y={frameBox.top} width={side} height={side} fill="none" stroke={ink.grid} strokeWidth="1" />
      {ticks.map(t => <g key={t}>
        <line x1={X(t)} x2={X(t)} y1={frameBox.top} y2={frameBox.bottom} stroke={ink.grid} strokeWidth="1" />
        <line x1={frameBox.left} x2={frameBox.right} y1={Y(t)} y2={Y(t)} stroke={ink.grid} strokeWidth="1" />
        <Label x={X(t)} y={side + 1.35 * fs} anchor="middle" fill={ink.muted}>{t}</Label>
        <Label x={gutter - 0.45 * fs} y={Y(t) + 0.36 * fs} anchor="end" fill={ink.muted}>{t}</Label>
      </g>)}
      {lines.map(l => <line key={l.id} x1={l.seg[0]} y1={l.seg[1]} x2={l.seg[2]} y2={l.seg[3]} stroke={ink.query} strokeWidth="2.2" />)}
      {centers.map(c => { const st = centreStyle(c); return <rect key={c.id} x={X(c.x) - half} y={Y(c.y) - half} width={2 * half} height={2 * half}
        fill={st.fill} stroke={ink.index} strokeWidth="1.8" strokeDasharray={st.dash} />; })}
      {records.map(rec => { const st = styleOf(rec); return <circle key={rec.id} cx={X(rec.x)} cy={Y(rec.y)} r={r} fill={st.fill} stroke={st.stroke} strokeWidth="1.6" strokeDasharray={st.dash} />; })}
      <path d={`M${q[0]},${q[1] - s} L${q[0] + s},${q[1]} L${q[0]},${q[1] + s} L${q[0] - s},${q[1]} Z`} fill={ink.query} stroke="#111" />
      {centers.map(c => <Label key={c.id} x={pos[c.id].x} y={pos[c.id].y + 0.36 * fs} anchor="middle" fill={ink.index}>{c.id}</Label>)}
      {records.map(rec => <Label key={rec.id} x={pos[rec.id].x} y={pos[rec.id].y + 0.36 * fs} anchor="middle" fill={styleOf(rec).text}>{rec.id}</Label>)}
    </>;
  }}</Canvas>;
}

const ids = list => list.map(r => r.id).join(', ');
const point = r => `(${round(r.x, 1)}, ${round(r.y, 1)})`;

/* ============================================================ §2 · geometry and eligibility */

const METRICS = [['cosine', 'Cosine'], ['dot', 'Dot product'], ['l2', 'Squared L2']];
const SCORE_HEADING = { cosine: 'Cosine (higher is closer)', dot: 'q·x (higher is closer)', l2: '‖q − x‖² (lower is closer)' };

export function VectorMetricLab() {
  const [qx, setX] = useState(1);
  const [qy, setY] = useState(1);
  const [metric, setMetric] = useState('cosine');
  const [access, setAccess] = useState('public');
  const k = 2;
  const query = { x: qx, y: qy };
  const result = filteredRetrieval(query, metric, access, k);
  const permitted = r => access === 'all' || r.access === 'public';
  const reset = () => { setX(1); setY(1); setMetric('cosine'); setAccess('public'); };
  const score = r => (metric === 'l2' ? round(-r.score, 2) : metric === 'dot' ? round(r.score, 2) : round(r.score, 4));
  const globalTop = result ? result.ranking.slice(0, k) : [];
  return <Investigation id="vector-metric-filter" kicker="Investigation" title="Which records does each geometry return, and what does filtering after top-k lose?">
    <Key items={[
      { name: 'query q', colour: ink.query, mark: 'diamond' },
      { name: 'eligible record', colour: '#111', fill: ink.data, mark: 'dot' },
      { name: 'excluded by the access filter', colour: ink.invalid, fill: ink.background, dash: '3 2', mark: 'dot' },
      { name: 'returned: filter first, then top 2', colour: ink.query, line: true },
    ]} />
    <CoordinateMap label={`Six records on a 0 to 5 grid: ${vectorRecords.map(r => `${r.id} at ${point(r)}, ${r.access}`).join('; ')}. The query is at ${point(query)}. ${result ? `Lines join it to the returned records ${ids(result.winners)}.` : 'Cosine has no value for this query, so nothing is returned.'}`}
      records={vectorRecords} query={query} winners={result ? result.winners : []}
      styleOf={r => (permitted(r) ? { fill: ink.data, stroke: '#111', text: ink.text } : { fill: ink.background, stroke: ink.invalid, dash: '3 2', text: ink.invalid })} />
    <div className="vdb-controls">
      <Slider label="Query x:" value={qx} onChange={setX} min={0} max={5} step={0.1} format={v => round(v, 1)} />
      <Slider label="Query y:" value={qy} onChange={setY} min={0} max={5} step={0.1} format={v => round(v, 1)} />
      <Choice label="Scoring geometry" value={metric} onChange={setMetric} options={METRICS} />
      <Choice label="Eligible records" value={access} onChange={setAccess} options={[['public', 'Public only'], ['all', 'All six']]} />
      <button type="button" className="vdb-reset" onClick={reset}>Reset</button>
    </div>
    <p className="vdb-readout" aria-live="polite">{result
      ? <>Filter, then take the top 2: <strong>{ids(result.winners)}</strong>. Take the global top 2 ({ids(globalTop)}), then filter: <strong>{result.postfiltered.length ? ids(result.postfiltered) : 'nothing'}</strong>.{' '}
        {result.postfiltered.length < result.winners.length
          ? `Filtering after the cut lost ${result.winners.length - result.postfiltered.length === 1 ? 'an eligible record' : 'eligible records'}.`
          : 'Here both routes return the same records.'}</>
      : <>Cosine has no value at q = (0, 0): the zero vector has no direction, so no record can be ranked. Dot product and squared L2 still rank this query.</>}</p>
    <Table caption={result ? `All six records ranked for q = ${point(query)}; equal scores go to the alphabetically first ID.` : 'All six records; no cosine score exists for q = (0, 0).'}
      headings={['Rank', 'Record', 'Coordinates', 'Access', SCORE_HEADING[metric]]}
      rows={(result ? result.ranking : vectorRecords).map((r, i) => [result ? String(i + 1) : '', r.id, point(r), r.access, result ? score(r) : ''])} />
  </Investigation>;
}

/* ============================================================ §3 · coarse lists */

export function VectorCandidateLab() {
  const [qx, setX] = useState(2.1);
  const [qy, setY] = useState(0);
  const [probes, setProbes] = useState('1');
  const n = Number(probes);
  const query = { x: qx, y: qy };
  const result = coarseRetrieval(query, n);
  const searched = id => result.selected.some(s => s.id === id);
  const inSearched = r => result.candidates.some(c => c.id === r.id);
  const hits = Math.round(result.recall * 2);
  const reset = () => { setX(2.1); setY(0); setProbes('1'); };
  return <Investigation id="vector-coarse-candidates" kicker="Investigation" title="Which lists does the query search, and which true neighbours does that miss?">
    <Key items={[
      { name: 'query q', colour: ink.query, mark: 'diamond' },
      { name: 'record in a searched list', colour: '#111', fill: ink.data, mark: 'dot' },
      { name: 'record in a list not searched', colour: ink.muted, fill: ink.background, dash: '3 2', mark: 'dot' },
      { name: 'centroid: searched, not searched', colour: ink.index, fill: ink.indexFill, mark: 'box' },
      { name: 'candidate top 2', colour: ink.query, line: true },
    ]} />
    <CoordinateMap label={`Three centroids, ${coarseCentroids.map(c => `${c.id} at ${point(c)}`).join(', ')}, and six records, ${coarseRecords.map(r => `${r.id} at ${point(r)}`).join(', ')}. The query is at ${point(query)}; ${n} of 3 lists are searched (${ids(result.selected)}). Lines join it to the candidate top 2, ${ids(result.approximate)}.`}
      records={coarseRecords} query={query} winners={result.approximate} centers={coarseCentroids}
      centreStyle={c => (searched(c.id) ? { fill: ink.indexFill } : { fill: ink.background, dash: '4 3' })}
      styleOf={r => (inSearched(r) ? { fill: ink.data, stroke: '#111', text: ink.text } : { fill: ink.background, stroke: ink.muted, dash: '3 2', text: ink.muted })} />
    <div className="vdb-controls">
      <Slider label="Query x:" value={qx} onChange={setX} min={0} max={5} step={0.1} format={v => round(v, 1)} />
      <Slider label="Query y:" value={qy} onChange={setY} min={0} max={5} step={0.1} format={v => round(v, 1)} />
      <Choice label="Lists searched (probes)" value={probes} onChange={setProbes} options={[['1', '1'], ['2', '2'], ['3', '3']]} />
      <button type="button" className="vdb-reset" onClick={reset}>Reset</button>
    </div>
    <p className="vdb-readout" aria-live="polite">
      Exact top 2: <strong>{ids(result.exact)}</strong>. Searching {ids(result.selected)} scores {result.candidates.length} of 6 vectors ({ids(result.candidates)}) and returns <strong>{ids(result.approximate)}</strong>: recall@2 = {hits}/2.{' '}
      {hits < 2 ? 'A true neighbour sits in a list that was not searched, so no amount of exact scoring inside the searched lists can return it.' : 'Every exact neighbour is inside the searched lists for this query.'}
    </p>
    <Table caption="Each record belongs to the list of its nearest centroid."
      headings={['List', 'Centroid', 'Records', 'Searched']}
      rows={result.lists.map(list => [list.id, point(list), list.records.map(r => `${r.id} ${point(r)}`).join(', '), searched(list.id) ? 'yes' : 'no'])} />
  </Investigation>;
}

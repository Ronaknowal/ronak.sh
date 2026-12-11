import { useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Drawing, GRID, HUE, INK, MUTED, PAGE, RULE, fmt, svgPoint } from './EmbeddingVectorDbShared.jsx';
import { EV_DATA } from '../../data/embedding-vector-db-data.js';
import {
  FORMATS, buildHnsw, eligibility, eligibleComponents, exactTopK, filteredStrategies, hnswLinkBytes,
  hnswSearch, infoNce, ivfSearch, kmeans, layerCounts, makePoints, Y_MAX,
} from '../../data/embedding-vector-db-models.js';

const POINTS = makePoints();
const K = 5;

/* ---------- Lab 1: temperature in InfoNCE ---------- */
const TAUS = [0.02, 0.03, 0.05, 0.07, 0.1, 0.2, 0.5, 1];

export function EvTemperatureLab() {
  const [ti, setTi] = useState(2);
  const tau = TAUS[ti];
  const { sims, queries, passages } = EV_DATA.batch;
  const r = infoNce(sims, tau);
  return <FlowLab id="temperature-lab" label="Temperature in the InfoNCE loss on one batch">
    <Drawing mechanism="infonce-matrix" label={`Similarity matrix of four queries and five passages; softmax weights at temperature ${tau}`} width={720} height={300} narrow={{ width: 360, height: 420 }}>
      {small => {
        const left = small ? 44 : 250, top = small ? 60 : 50;
        const cw = small ? 62 : 86, ch = small ? 70 : 52;
        return <g>
          {passages.map((p, j) => <text key={p} x={left + j * cw + cw / 2} y={top - 14} textAnchor="middle" fill={j === 4 ? HUE.wrong : HUE.positive}>{p}</text>)}
          {queries.map((q, i) => <g key={q}>
            <text x={left - 10} y={top + i * ch + ch / 2 + 5} textAnchor="end" fill={HUE.query}>{small ? `q${i + 1}` : q}</text>
            {sims[i].map((s, j) => {
              const p = r.rows[i].p[j];
              const pos = i === j;
              return <g key={j}>
                <rect x={left + j * cw + 2} y={top + i * ch + 2} width={cw - 4} height={ch - 4} rx="3"
                  fill={HUE.query} fillOpacity={0.06 + 0.8 * p} stroke={pos ? HUE.positive : j === 4 ? HUE.wrong : RULE} strokeWidth={pos || j === 4 ? 2.5 : 1} />
                <text x={left + j * cw + cw / 2} y={top + i * ch + (small ? 30 : 23)} textAnchor="middle" fill={INK}>{s.toFixed(3)}</text>
                <text x={left + j * cw + cw / 2} y={top + i * ch + (small ? 52 : 42)} textAnchor="middle" fill={MUTED}>{p < 0.0005 ? '<0.001' : p.toFixed(3)}</text>
              </g>;
            })}
          </g>)}
          <text x={left} y={top + 4 * ch + 26} fill={MUTED}>{'upper number: cosine · lower: softmax weight at τ'}</text>
        </g>;
      }}
    </Drawing>
    <p className="ev-key">
      <span><i className="ev-ring" style={{ borderColor: HUE.positive, borderRadius: '2px' }} />positive (diagonal)</span>
      <span><i className="ev-ring-rose" style={{ borderRadius: '2px' }} />hard negative</span>
      <span><i style={{ background: `linear-gradient(90deg, ${HUE.query}10, ${HUE.query})`, width: '3em', borderRadius: '2px' }} />softmax weight 0 to 1</span>
    </p>
    <FlowControls>
      <FlowSlider name="temperature τ" value={ti} min={0} max={TAUS.length - 1} step={1} onChange={setTi} format={i => String(TAUS[i])} />
    </FlowControls>
    <FlowReadout className="ev-readout">
      {'At τ = '}<strong>{tau}</strong>{' the batch loss is '}<strong>{r.loss.toFixed(3)}</strong>{' (chance level, every weight equal, would be ln 5 = 1.609). Weight on the right passage: '}
      {r.rows.map((row, i) => <span key={i}>{i ? ', ' : ''}{`q${i + 1} `}<strong>{row.p[i].toFixed(3)}</strong></span>)}
      {'. q1’s hard negative takes '}<strong>{r.rows[0].p[4].toFixed(3)}</strong>{' of its weight, which is '}<strong>{`${Math.round(100 * r.rows[0].p[4] / (1 - r.rows[0].p[0]))}%`}</strong>{' of all the push q1’s gradient puts on its negatives.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------- Lab 2: truncating embeddings ---------- */
const MODELS = [['base', 'all-MiniLM-L6-v2 as downloaded', HUE.item], ['infonce', 'fine-tuned with InfoNCE', HUE.positive], ['matryoshka', 'fine-tuned with the Matryoshka loss', HUE.query]];

export function EvTruncationLab() {
  const t = EV_DATA.truncation;
  const [di, setDi] = useState(t.dims.length - 1);
  const m = t.dims[di];
  const at = k => t.results[k][m];
  return <FlowLab id="truncation-lab" label="Retrieval quality after keeping only the first dimensions">
    <Drawing mechanism="truncation" label={`Test recall at 10 against kept dimensions for three models; marker at ${m}`} width={720} height={300} narrow={{ width: 360, height: 320 }}>
      {small => {
        const left = small ? 48 : 64, right = small ? 340 : 690, top = 34, bottom = small ? 250 : 240;
        const sx = d => left + Math.log2(d / t.dims[0]) / Math.log2(t.dims[t.dims.length - 1] / t.dims[0]) * (right - left);
        const all = Object.values(t.results).flatMap(r => Object.values(r).map(v => v.r10));
        const yMin = Math.floor(Math.min(...all) * 10) / 10;
        const sy = v => bottom - (v - yMin) / (1 - yMin) * (bottom - top);
        return <g>
          {Array.from({ length: Math.round((1 - yMin) * 10) + 1 }, (_, i) => yMin + i / 10).map(v => <g key={v}>
            <line x1={left} x2={right} y1={sy(v)} y2={sy(v)} stroke={GRID} />
            <text x={left - 8} y={sy(v) + 5} textAnchor="end" fill={MUTED}>{v.toFixed(1)}</text>
          </g>)}
          {t.dims.map(d => <text key={d} x={sx(d)} y={bottom + 20} textAnchor="middle" fill={MUTED}>{d}</text>)}
          <text x={right} y={bottom + 44} textAnchor="end" fill={MUTED}>dimensions kept (log scale)</text>
          <text x={4} y={18} fill={MUTED}>recall@10 on 335 test queries</text>
          <line x1={sx(m)} x2={sx(m)} y1={top} y2={bottom} stroke="white" strokeWidth="1.5" strokeDasharray="5 4" />
          {MODELS.map(([k, , tone], idx) => <g key={k}>
            <polyline points={t.dims.map(d => `${sx(d)},${sy(t.results[k][d].r10)}`).join(' ')} fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={idx === 0 ? '6 4' : undefined} />
            {t.dims.map(d => <circle key={d} cx={sx(d)} cy={sy(t.results[k][d].r10)} r={d === m ? 6 : 4} fill={tone} stroke={d === m ? 'white' : 'none'} strokeWidth="2" />)}
          </g>)}
        </g>;
      }}
    </Drawing>
    <p className="ev-key">
      {MODELS.map(([k, name, tone], idx) => <span key={k}><i className="ev-line" style={{ background: tone, width: '1.4em', opacity: idx === 0 ? 0.8 : 1 }} />{name}{idx === 0 ? ' (dashed)' : ''}</span>)}
    </p>
    <FlowControls>
      <FlowSlider name="dimensions kept" value={di} min={0} max={t.dims.length - 1} step={1} onChange={setDi} format={i => String(t.dims[i])} />
    </FlowControls>
    <FlowReadout className="ev-readout">
      {m === 384 ? 'Keeping all 384 dimensions (' : `Keeping the first ${m} of 384 dimensions (`}<strong>{`${(4 * m).toLocaleString('en-US')} bytes`}</strong>{m === 384 ? ' per vector in float32): the right passage is in the top 10 for ' : ` per vector in float32, ${fmt(384 / m, 1)} times smaller): the right passage is in the top 10 for `}
      {MODELS.map(([k, name], i) => <span key={k}>{i ? (i === 2 ? ' and ' : ', ') : ''}<strong>{at(k).r10.toFixed(3)}</strong>{` with the ${k === 'base' ? 'downloaded model' : k === 'infonce' ? 'InfoNCE model' : 'Matryoshka model'}`}</span>)}
      {'. Top-1 accuracy: '}
      {MODELS.map(([k], i) => <span key={k}>{i ? ' / ' : ''}<strong>{at(k).r1.toFixed(3)}</strong></span>)}{'.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------- Shared 2-D scatter helpers ---------- */
// Equal scale on both axes: the drawing height follows from its width.
const PAD = 20;
const hFor = w => (w - 2 * PAD) * Y_MAX / 2 + 2 * PAD;
const VIEW = { w: 720, h: hFor(720), pad: PAD };
const px = (p, w = VIEW.w) => [PAD + p[0] / 2 * (w - 2 * PAD), PAD + (Y_MAX - p[1]) / Y_MAX * (hFor(w) - 2 * PAD)];
const unpx = (x, y, w = VIEW.w) => [
  Math.min(1.98, Math.max(0.02, (x - PAD) / (w - 2 * PAD) * 2)),
  Math.min(Y_MAX - 0.012, Math.max(0.012, Y_MAX - (y - PAD) / (hFor(w) - 2 * PAD) * Y_MAX)),
];

function useQuery(initial, stacked = false) {
  const [q, setQ] = useState(initial);
  const svgRef = useRef(null);
  const onPointerDown = event => {
    if (!svgRef.current) return;
    const p = svgPoint(svgRef.current, event);
    const vb = svgRef.current.viewBox.baseVal;
    let y = p.y;
    if (stacked) {                                   // stacked layer panels: use the y inside the panel clicked
      const h = hFor(vb.width);
      y = Math.max(0, p.y - 24) % (h + 28);
    }
    setQ(unpx(p.x, y, vb.width));
  };
  const onKeyDown = event => {
    const step = 0.03;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
    if (!move) return;
    event.preventDefault();
    setQ(([x, y]) => [Math.min(1.98, Math.max(0.02, x + move[0] * 2)), Math.min(Y_MAX - 0.012, Math.max(0.012, y + move[1] * Y_MAX))]);
  };
  return { q, svgRef, onPointerDown, onKeyDown };
}

const QueryMark = ({ q, w }) => {
  const [x, y] = px(q, w);
  return <g pointerEvents="none">
    <path d={`M${x - 9} ${y} H${x + 9} M${x} ${y - 9} V${y + 9}`} stroke={HUE.query} strokeWidth="3" />
    <circle cx={x} cy={y} r="5" fill="none" stroke={HUE.query} strokeWidth="2" />
  </g>;
};

/* ---------- Lab 3: IVF cells ---------- */
export function EvIvfLab() {
  const [k, setK] = useState(8);
  const [nProbe, setNProbe] = useState(1);
  const { q, svgRef, onPointerDown, onKeyDown } = useQuery([1.08, 0.58 * Y_MAX]);
  const model = useMemo(() => kmeans(POINTS, k), [k]);
  const probe = Math.min(nProbe, k);
  const r = ivfSearch(POINTS, model, q, probe, K);
  return <FlowLab id="ivf-lab" label="IVF: search only the cells nearest the query">
    <Drawing mechanism="ivf-cells" svgRef={svgRef} onPointerDown={onPointerDown} onKeyDown={onKeyDown} focusable
      label={`${POINTS.length} points in ${k} cells; ${probe} probed; ${r.found.filter(i => r.truth.includes(i)).length} of the 5 nearest found`}
      width={VIEW.w} height={VIEW.h} narrow={{ width: 360, height: hFor(360) }}>
      {small => {
        const w = small ? 360 : VIEW.w, h = hFor(w), s = small ? 1.15 : 1;
        // cell membership drawn by tinting every grid square with its nearest centroid
        const step = small ? 8 : 12, squares = [];
        for (let x = PAD; x < w - PAD; x += step) {
          for (let y = PAD; y < h - PAD; y += step) {
            const p = unpx(x + step / 2, y + step / 2, w);
            let best = 0;
            model.centroids.forEach((c, j) => { if ((c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 < (model.centroids[best][0] - p[0]) ** 2 + (model.centroids[best][1] - p[1]) ** 2) best = j; });
            if (r.probed.has(best)) squares.push(<rect key={`${x}-${y}`} x={x} y={y} width={step} height={step} fill={HUE.index} fillOpacity="0.16" />);
          }
        }
        return <g>
          <rect className="ev-hit" x={0} y={0} width={w} height={h} fill="transparent" />
          {squares}
          {POINTS.map((p, i) => {
            const [x, y] = px(p, w);
            const isTruth = r.truth.includes(i), found = r.found.includes(i);
            const scanned = r.probed.has(model.assign[i]);
            return <g key={i} pointerEvents="none">
              <circle cx={x} cy={y} r={(isTruth ? 6 : 3.5) * s} fill={isTruth ? (found ? HUE.positive : PAGE) : scanned ? HUE.item : `${MUTED}88`}
                stroke={isTruth && !found ? HUE.wrong : 'none'} strokeWidth="2.5" />
            </g>;
          })}
          {model.centroids.map((c, j) => {
            const [x, y] = px(c, w);
            return <g key={j} pointerEvents="none">
              <rect x={x - 6} y={y - 6} width="12" height="12" transform={`rotate(45 ${x} ${y})`} fill={r.probed.has(j) ? HUE.index : PAGE} stroke={HUE.index} strokeWidth="2" />
            </g>;
          })}
          <QueryMark q={q} w={w} />
        </g>;
      }}
    </Drawing>
    <p className="ev-key">
      <span><i style={{ background: HUE.index, borderRadius: '1px', transform: 'rotate(45deg)', width: '0.7em', height: '0.7em' }} />centroid (filled: probed)</span>
      <span><i style={{ background: HUE.item }} />point in a probed cell</span>
      <span><i style={{ background: HUE.positive }} />true neighbour found</span>
      <span><i className="ev-ring-rose" />true neighbour missed</span>
      <span><i style={{ background: HUE.query, width: '0.5em', height: '0.5em' }} />query (click or arrow keys)</span>
    </p>
    <FlowControls>
      <FlowSlider name="cells K" value={k} min={2} max={16} step={1} onChange={setK} format={String} />
      <FlowSlider name="cells probed" value={probe} min={1} max={k} step={1} onChange={setNProbe} format={String} />
    </FlowControls>
    <FlowReadout className="ev-readout">
      {'The query is compared with '}<strong>{k}</strong>{' centroids, then with the '}<strong>{r.scanned.length}</strong>{` points of the ${probe} nearest cell${probe > 1 ? 's' : ''} (`}<strong>{`${Math.round(100 * r.scanned.length / POINTS.length)}%`}</strong>{` of ${POINTS.length}). It finds `}
      <strong>{r.found.filter(i => r.truth.includes(i)).length}</strong>{' of the 5 true nearest neighbours'}
      {r.recall < 1 ? '; the missed ones sit in cells that were not probed.' : '.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------- Lab 4: HNSW layers and search ---------- */
const PANEL_H = hFor(720);

function LayerPanels({ g, layers, highlight, small }) {
  const w = small ? 360 : VIEW.w, h = hFor(w);
  return layers.map((l, row) => {
    const y0 = row * (h + 28) + 24;
    const nodes = g.points.map((_, i) => i).filter(i => g.level[i] >= l);
    const P = i => { const [x, y] = px(g.points[i], w); return [x, y + y0]; };
    return <g key={l}>
      <text x={4} y={y0 - 6} fill={MUTED}>{`layer ${l}: ${nodes.length} node${nodes.length === 1 ? '' : 's'}${l === 0 ? ', at most 2M links each' : `, at most M links each`}`}</text>
      <rect x={0} y={y0} width={w} height={h} fill="none" stroke={GRID} />
      {nodes.map(i => g.links[i][l].filter(n => n > i || !g.links[n][l].includes(i)).map(n => {
        const [x1, y1] = P(i), [x2, y2] = P(n);
        return <line key={`${i}-${n}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={l > 0 ? `${HUE.index}aa` : RULE} strokeWidth={l > 0 ? 1.5 : 1} />;
      }))}
      {highlight(l, P)}
      {nodes.map(i => {
        const [x, y] = P(i);
        return <circle key={i} cx={x} cy={y} r={l > 0 ? 4.5 : 3} fill={l > 0 ? HUE.index : HUE.item} pointerEvents="none" />;
      })}
    </g>;
  });
}

export function EvHnswLab() {
  const [M, setM] = useState(6);
  const [ef, setEf] = useState(5);
  const { q, svgRef, onPointerDown, onKeyDown } = useQuery([1.62, 0.42 * Y_MAX], true);
  const g = useMemo(() => buildHnsw(POINTS, M), [M]);
  const counts = layerCounts(g);
  const layers = counts.map((_, l) => counts.length - 1 - l);
  const res = hnswSearch(g, q, K, ef);
  const truth = exactTopK(POINTS, q, K);
  const hits = truth.filter(i => res.found.includes(i)).length;
  const highlight = (l, P) => {
    const steps = res.path.filter(s => s.layer === l);
    const pathLine = steps.length > 1 ? <polyline points={steps.map(s => P(s.node).join(',')).join(' ')} fill="none" stroke={HUE.query} strokeWidth="3" /> : null;
    const visited = l === 0 ? [...res.visited].map(i => { const [x, y] = P(i); return <circle key={`v${i}`} cx={x} cy={y} r="7" fill="none" stroke="white" strokeWidth="1.2" />; }) : null;
    const found = l === 0 ? truth.map(i => { const [x, y] = P(i); const ok = res.found.includes(i); return <circle key={`t${i}`} cx={x} cy={y} r="6.5" fill={ok ? HUE.positive : PAGE} stroke={ok ? 'none' : HUE.wrong} strokeWidth="2.5" />; }) : null;
    const start = steps.length ? (() => { const [x, y] = P(steps[0].node); return <circle cx={x} cy={y} r="9" fill="none" stroke={HUE.query} strokeWidth="2.5" />; })() : null;
    return <g pointerEvents="none">{pathLine}{visited}{found}{start}</g>;
  };
  return <FlowLab id="hnsw-lab" label="HNSW: layers, greedy descent and beam search">
    <Drawing mechanism="hnsw-layers" svgRef={svgRef} onPointerDown={onPointerDown} onKeyDown={onKeyDown} focusable
      label={`HNSW with M = ${M}: ${counts.join(', ')} nodes on layers 0 up; search with ef = ${ef} computed ${res.computed} distances and found ${hits} of the 5 nearest`}
      width={VIEW.w} height={layers.length * (PANEL_H + 28) + 24} narrow={{ width: 360, height: layers.length * (hFor(360) + 28) + 24 }}>
      {small => {
        const w = small ? 360 : VIEW.w, h = hFor(w);
        return <g>
          <rect className="ev-hit" x={0} y={0} width={w} height={layers.length * (h + 28) + 24} fill="transparent" />
          <LayerPanels g={g} layers={layers} highlight={highlight} small={small} />
          {layers.map((l, row) => {
            const [x, y] = px(q, w);
            const y0 = row * (h + 28) + 24;
            return <g key={l} pointerEvents="none">
              <path d={`M${x - 8} ${y + y0} H${x + 8} M${x} ${y + y0 - 8} V${y + y0 + 8}`} stroke={HUE.query} strokeWidth="3" />
            </g>;
          })}
        </g>;
      }}
    </Drawing>
    <p className="ev-key">
      <span><i style={{ background: HUE.index }} />node on an upper layer</span>
      <span><i style={{ background: HUE.item }} />node on layer 0</span>
      <span><i className="ev-line" style={{ background: HUE.query, width: '1.4em' }} />greedy path (query: + mark; click or arrow keys)</span>
      <span><i className="ev-ring" />distance computed on layer 0</span>
      <span><i style={{ background: HUE.positive }} />true neighbour found</span>
      <span><i className="ev-ring-rose" />missed</span>
    </p>
    <FlowControls>
      <FlowSlider name="links per node M" value={M} min={4} max={12} step={1} onChange={setM} format={String} />
      <FlowSlider name="beam width ef" value={ef} min={5} max={40} step={1} onChange={setEf} format={String} />
    </FlowControls>
    <FlowReadout className="ev-readout">
      {`With M = ${M}, levels drawn as ⌊−ln U / ln ${M}⌋ give `}<strong>{counts.join(', ')}</strong>{' nodes on layers 0, 1, … . The search starts at the top node, walks greedily down the upper layers, then keeps the '}
      <strong>{ef}</strong>{' best candidates on layer 0. It computed '}<strong>{res.computed}</strong>{` distances instead of ${POINTS.length} and found `}<strong>{hits}</strong>{' of the 5 true nearest neighbours.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------- Lab 5: filtered search ---------- */
const SHARES = [1, 0.7, 0.5, 0.3, 0.2, 0.1, 0.05];

export function EvFilterLab() {
  const [si, setSi] = useState(3);
  const share = SHARES[si];
  const { q, svgRef, onPointerDown, onKeyDown } = useQuery([0.98, 0.5 * Y_MAX]);
  const g = useMemo(() => buildHnsw(POINTS, 6), []);
  const draw = useMemo(() => eligibility(POINTS), []);
  const ok = i => draw[i] < share;
  const r = filteredStrategies(g, q, K, 10, ok);
  const pieces = eligibleComponents(g, ok);
  return <FlowLab id="filter-lab" label="A metadata filter during vector search">
    <Drawing mechanism="filtered-search" svgRef={svgRef} onPointerDown={onPointerDown} onKeyDown={onKeyDown} focusable
      label={`Layer 0 of an HNSW graph with ${r.eligible.length} of ${POINTS.length} points eligible`}
      width={VIEW.w} height={VIEW.h} narrow={{ width: 360, height: hFor(360) }}>
      {small => { const w = small ? 360 : VIEW.w, s = small ? 1.15 : 1; return <g>
        <rect className="ev-hit" x={0} y={0} width={w} height={hFor(w)} fill="transparent" />
        {POINTS.map((_, i) => g.links[i][0].filter(n => n > i || !g.links[n][0].includes(i)).map(n => {
          const both = ok(i) && ok(n);
          const [x1, y1] = px(POINTS[i], w), [x2, y2] = px(POINTS[n], w);
          return <line key={`${i}-${n}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={both ? HUE.item : GRID} strokeWidth={both ? 1.6 : 1} pointerEvents="none" />;
        }))}
        {POINTS.map((p, i) => {
          const [x, y] = px(p, w);
          const isTruth = r.truth.includes(i);
          return <circle key={i} cx={x} cy={y} r={(isTruth ? 6.5 : ok(i) ? 4 : 3) * s} pointerEvents="none"
            fill={isTruth ? HUE.positive : ok(i) ? HUE.item : PAGE} stroke={isTruth || ok(i) ? 'none' : MUTED} strokeWidth="1.2" />;
        })}
        <QueryMark q={q} w={w} />
      </g>; }}
    </Drawing>
    <p className="ev-key">
      <span><i style={{ background: HUE.item }} />passes the filter</span>
      <span><i className="ev-ring" style={{ borderColor: MUTED, borderWidth: '1px' }} />filtered out</span>
      <span><i className="ev-line" style={{ background: HUE.item, width: '1.4em' }} />link between two eligible nodes</span>
      <span><i style={{ background: HUE.positive }} />true 5 nearest eligible</span>
    </p>
    <FlowControls>
      <FlowSlider name="share passing the filter" value={si} min={0} max={SHARES.length - 1} step={1} onChange={setSi} format={i => `${Math.round(SHARES[i] * 100)}%`} />
    </FlowControls>
    <FlowReadout className="ev-readout">
      <strong>{r.eligible.length}</strong>{` of ${POINTS.length} points pass, and the links between them form `}<strong>{pieces}</strong>{` separate piece${pieces === 1 ? '' : 's'}. `}
      {'Search, then filter: '}<strong>{`${r.post.found.length} of 5`}</strong>{' results survive. Filter during the search: '}<strong>{`${Math.round(r.during.recall * 100)}%`}</strong>{' of the true 5 found with '}<strong>{r.during.computed}</strong>{' distance computations (every layer counts, so the total can pass 150). Walk only eligible nodes: '}
      <strong>{`${Math.round(r.walk.recall * 100)}%`}</strong>{' found. Exact search over the eligible points: '}<strong>{r.exact.computed}</strong>{' distances, all found.'}
    </FlowReadout>
  </FlowLab>;
}

/* ---------- Lab 6: memory budget ---------- */
const NS = [1e6, 1e7, 1e8, 1e9];
const DS = [384, 768, 1024, 1536, 3072];

export function EvMemoryLab() {
  const [ni, setNi] = useState(2);
  const [di, setDi] = useState(1);
  const [format, setFormat] = useState('float32');
  const N = NS[ni], d = DS[di];
  const vec = N * FORMATS[format].bytes(d) / 1e9;
  const links = N * hnswLinkBytes(16) / 1e9;
  const total = vec + links;
  const full = N * 4 * d / 1e9;
  const nLabel = n => (n >= 1e9 ? `${n / 1e9} billion` : `${n / 1e6} million`);
  return <FlowLab id="memory-lab" label="Memory of an HNSW index for a corpus">
    <Drawing mechanism="memory-bars" label={`Vectors ${fmt(vec, 1)} GB and HNSW links ${fmt(links, 1)} GB for ${nLabel(N)} vectors of dimension ${d} in ${format}`} width={720} height={190} narrow={{ width: 360, height: 230 }}>
      {small => {
        const left = small ? 10 : 20, right = small ? 350 : 700;
        const scale = (right - left) / Math.max(full + links, 1e-9);
        const y = 40, h = 40;
        const segs = [['vectors', vec, HUE.item], ['HNSW links', links, HUE.index]];
        let x = left;
        return <g>
          <text x={left} y={24} fill={MUTED}>{small ? 'dashed: float32 vectors + links' : `dashed outline: float32 vectors + links, ${fmt(full + links, 1)} GB`}</text>
          <rect x={left} y={y} width={(full + links) * scale} height={h} fill="none" stroke={RULE} strokeDasharray="5 4" />
          {segs.map(([name, v, tone]) => {
            const w = Math.max(1.5, v * scale);
            const el = <rect key={name} x={x} y={y} width={w} height={h} fill={`${tone}66`} stroke={tone} />;
            x += w;
            return el;
          })}
          <text x={left} y={y + h + 28} fill={HUE.item}>{`vectors: ${fmt(vec, 1)} GB`}</text>
          <text x={small ? left : left + 260} y={small ? y + h + 52 : y + h + 28} fill={HUE.index}>{`links (M = 16): ${fmt(links, 1)} GB`}</text>
          <text x={left} y={small ? y + h + 82 : y + h + 60} fill={INK}>{`total: ${fmt(total, 1)} GB`}</text>
        </g>;
      }}
    </Drawing>
    <FlowControls>
      <FlowSlider name="vectors N" value={ni} min={0} max={NS.length - 1} step={1} onChange={setNi} format={i => nLabel(NS[i])} />
      <FlowSlider name="dimension d" value={di} min={0} max={DS.length - 1} step={1} onChange={setDi} format={i => String(DS[i])} />
      <FlowChoice label="stored as" options={Object.entries(FORMATS).map(([k, f]) => [k, f.label])} value={format} onChange={setFormat} />
    </FlowControls>
    <FlowReadout className="ev-readout">
      {`${nLabel(N)} vectors × ${d} dimensions as ${FORMATS[format].label}: `}<strong>{`${fmt(vec, 1)} GB`}</strong>{' of vectors and '}<strong>{`${fmt(links, 1)} GB`}</strong>{' of graph links, '}<strong>{`${fmt(total, 1)} GB`}</strong>{' in all'}
      {format === 'float32' ? '.' : `, against ${fmt(full + links, 1)} GB in float32. Compressed vectors are only good for a first pass; keep the full vectors on disk for rescoring.`}
    </FlowReadout>
  </FlowLab>;
}

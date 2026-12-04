import { Canvas, Cell, Label, Markers, StepArrow, ink, placeLabels, round, fixed, textWidth } from './VdbShared.jsx';
import { examplePoints, exampleQuery, exampleRetrieval, hnswNodes, hnswQuery, hnswLayers, hnswSearch, hnswDistance, fusionLists, reciprocalRankFusion } from '../../../data/vector-database-models.js';

/* ============================================================ §1 · point, collection, index and one query */

const vectorText = v => round(v, 1);

function recordLayout(width, fs) {
  const idW = textWidth('22-1', fs) + 1.0 * fs;
  const cw = textWidth('−0.4', fs) + 0.7 * fs;
  const ch = 1.9 * fs;
  const inner = 0.8 * fs;
  const payloadW = textWidth('access: restricted · v1', fs);
  const rowW = Math.max(idW + 4 * cw, payloadW);
  const colTitleW = textWidth('collection “papers”', fs);
  const collW = Math.min(width - 2, Math.max(rowW, colTitleW) + 2 * inner);
  const nodeW = textWidth('22-1', fs) + 1.0 * fs;
  const nodeH = 1.8 * fs;
  const idxTitleW = textWidth('index over the IDs', fs);
  const idxW = Math.max(idxTitleW, 2 * nodeW + 2.2 * fs) + 2 * inner;
  const idxH = 1.7 * fs + 2 * nodeH + 1.6 * fs + inner;
  const side = collW + 1.2 * fs + idxW <= width - 2;
  const y = {};
  let at = 0.2 * fs;
  y.source = at; at += 3.6 * fs;
  y.arrow1 = at + 0.3 * fs; at += 2.8 * fs;
  y.coll = at; at += 1.9 * fs;
  y.coll2 = at; at += 2.6 * fs;
  y.header = at; at += 0.5 * fs;
  y.points = [];
  for (let i = 0; i < 3; i += 1) { y.points.push(at); at += ch + 1.6 * fs; }
  if (!side) { y.index = at + 0.2 * fs; at += idxH + 0.6 * fs; }
  at += 0.4 * fs;
  y.collEnd = side ? Math.max(at, y.coll + idxH + 1.6 * fs) : at;
  at = y.collEnd + 0.3 * fs;
  y.arrow2 = at; at += 2.6 * fs;
  y.queryTitle = at + 1.0 * fs; at += 1.5 * fs;
  y.query = at; at += ch;
  y.arrow3 = at + 0.3 * fs; at += 2.9 * fs;
  y.cands = [];
  for (let i = 0; i < 3; i += 1) { y.cands.push(at); at += ch + 0.4 * fs; }
  y.arrow4 = at + 0.2 * fs; at += 2.8 * fs;
  y.result = []; for (let i = 0; i < 2; i += 1) { y.result.push(at); at += ch + 0.4 * fs; }
  y.arrow5 = at + 0.2 * fs; at += 2.8 * fs;
  y.back = at; at += 2.2 * fs;
  return { idW, cw, ch, inner, collW, nodeW, nodeH, idxW, idxH, side, y, height: at + 0.4 * fs };
}

export function RecordPathFigure() {
  const { scored, returned } = exampleRetrieval(2);
  return <Canvas label="A passage from document 17, version v3, page 4 is encoded by encoder v2 into four numbers. The stored point has three parts: ID 17-4, the vector 0.1, minus 0.4, 0.9, 0.2, and a payload saying access public, version v3. It sits in the collection papers, configured for dimension 4 and cosine, beside points 17-5 and 22-1; 22-1 is restricted. An index links the same three IDs. A query vector scores 22-1 at 0.994, 17-4 at 0.989 and 17-5 at 0.985; the restricted 22-1 is removed, the top two public IDs 17-4 and 17-5 are returned, and their IDs lead back to pages 4 and 5 of document 17."
    layout={recordLayout}>{({ fs, L }) => {
      const { idW, cw, ch, inner, collW, nodeW, nodeH, idxW, idxH, side, y } = L;
      const x0 = 1;
      const px = x0 + inner;
      const ax = x0 + 1.6 * fs;
      const srcLines = ['doc-17 · version v3 · page 4', 'passage text and its source'];
      const srcW = Math.min(collW, Math.max(...srcLines.map(s => textWidth(s, fs))) + 1.6 * fs);
      const ix = side ? x0 + collW + 1.2 * fs : px;
      const iy = side ? y.coll : y.index;
      const node = k => {
        const row = k < 2 ? 0 : 1;
        const cx = row === 0 ? ix + inner + k * (nodeW + 2.2 * fs) : ix + inner + (nodeW + 2.2 * fs) / 2;
        return { x: cx, y: iy + 1.7 * fs + row * (nodeH + 1.6 * fs) };
      };
      const edge = (a, b) => {
        const A = node(a), B = node(b);
        const ca = [A.x + nodeW / 2, A.y + nodeH / 2], cb = [B.x + nodeW / 2, B.y + nodeH / 2];
        const clip = (c, d, toward) => {
          const dx = toward[0] - c[0], dy = toward[1] - c[1];
          const t = Math.min(dx ? (nodeW / 2 + 1) / Math.abs(dx) : Infinity, dy ? (nodeH / 2 + 1) / Math.abs(dy) : Infinity);
          return [c[0] + t * dx, c[1] + t * dy];
        };
        const p = clip(ca, null, cb), q = clip(cb, null, ca);
        return <line key={`${a}${b}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={ink.index} strokeWidth="1.6" />;
      };
      return <>
        <Markers id="vdb-rec" />
        <rect x={x0} y={y.source} width={srcW} height={3.2 * fs} fill="none" stroke={ink.frame} strokeWidth="1.2" />
        <Label x={x0 + 0.8 * fs} y={y.source + 1.35 * fs}>{srcLines[0]}</Label>
        <Label x={x0 + 0.8 * fs} y={y.source + 2.65 * fs} fill={ink.muted}>{srcLines[1]}</Label>
        <StepArrow id="vdb-rec" x={ax} y={y.arrow1} length={2.2 * fs} fs={fs} text="encoder v2: 4 numbers" />
        <rect x={x0} y={y.coll} width={collW} height={y.collEnd - y.coll} fill="none" stroke={ink.frame} strokeWidth="1.6" />
        <Label x={px} y={y.coll + 1.2 * fs} weight={600}>collection “papers”</Label>
        <Label x={px} y={y.coll2 + 0.9 * fs} fill={ink.muted}>dim 4 · cosine</Label>
        <Label x={px} y={y.header + 0.2 * fs} fill={ink.muted}>ID</Label>
        <Label x={px + idW} y={y.header + 0.2 * fs} fill={ink.muted}>vector</Label>
        {examplePoints.map((point, i) => {
          const restricted = point.access !== 'public';
          const top = y.points[i];
          return <g key={point.id}>
            <Cell x={px} y={top} w={idW} h={ch} fs={fs} value={point.id} stroke={restricted ? ink.invalid : ink.data} dash={restricted ? '5 3' : undefined}
              fill={restricted ? ink.invalidFill : ink.dataFill} strokeWidth={i === 0 ? 2.6 : 1.2} />
            {point.vector.map((v, k) => <Cell key={k} x={px + idW + k * cw} y={top} w={cw} h={ch} fs={fs} value={vectorText(v)} stroke={ink.data} fill={ink.dataFill} />)}
            {i === 0 && <rect x={px - 1} y={top - 1} width={idW + 4 * cw + 2} height={ch + 2} fill="none" stroke={ink.trace} strokeWidth="2" />}
            <Label x={px} y={top + ch + 1.1 * fs} fill={restricted ? ink.invalid : ink.muted}>{`access: ${point.access} · ${point.version}`}</Label>
          </g>;
        })}
        <rect x={ix} y={iy} width={idxW} height={idxH} fill="none" stroke={ink.index} strokeWidth="1.4" strokeDasharray="6 4" />
        <Label x={ix + inner} y={iy + 1.2 * fs} fill={ink.index}>index over the IDs</Label>
        {edge(0, 1)}{edge(0, 2)}{edge(1, 2)}
        {examplePoints.map((point, k) => { const n = node(k); return <Cell key={point.id} x={n.x} y={n.y} w={nodeW} h={nodeH} fs={fs} value={point.id} stroke={ink.index} fill={ink.indexFill} />; })}
        <StepArrow id="vdb-rec" x={ax} y={y.arrow2} length={2.2 * fs} fs={fs} text="a query arrives" />
        <Label x={x0} y={y.queryTitle} fill={ink.query}>query q, same encoder</Label>
        {exampleQuery.map((v, k) => <Cell key={k} x={x0 + idW + k * cw} y={y.query} w={cw} h={ch} fs={fs} value={vectorText(v)} stroke={ink.query} fill={ink.queryFill} />)}
        <Label x={x0} y={y.query + ch / 2 + 0.36 * fs} fill={ink.query}>q</Label>
        <StepArrow id="vdb-rec" x={ax} y={y.arrow3} length={2.3 * fs} fs={fs} text="score with the index" />
        {scored.map((point, i) => {
          const restricted = point.access !== 'public';
          const top = y.cands[i];
          return <g key={point.id}>
            <Cell x={x0} y={top} w={idW} h={ch} fs={fs} value={point.id} stroke={restricted ? ink.invalid : ink.data} dash={restricted ? '5 3' : undefined} fill={restricted ? ink.invalidFill : ink.dataFill} />
            <Label x={x0 + idW + 0.6 * fs} y={top + ch / 2 + 0.36 * fs}>{fixed(point.score, 3)}</Label>
            {restricted && <Label x={x0 + idW + 0.6 * fs + textWidth('0.000', fs) + 0.6 * fs} y={top + ch / 2 + 0.36 * fs} fill={ink.invalid}>restricted: removed</Label>}
          </g>;
        })}
        <StepArrow id="vdb-rec" x={ax} y={y.arrow4} length={2.2 * fs} fs={fs} text="eligible only, top 2" />
        {returned.map((point, i) => <g key={point.id}>
          <Label x={x0 + 0.2 * fs} y={y.result[i] + ch / 2 + 0.36 * fs} fill={ink.query}>{i + 1}</Label>
          <Cell x={x0 + 1.4 * fs} y={y.result[i]} w={idW} h={ch} fs={fs} value={point.id} stroke={ink.query} fill={ink.queryFill} strokeWidth={2} />
        </g>)}
        <StepArrow id="vdb-rec" x={ax} y={y.arrow5} length={2.2 * fs} fs={fs} text="fetch the source by ID" />
        <rect x={x0} y={y.back} width={Math.min(collW, textWidth('doc-17 v3 · pages 4 and 5', fs) + 1.6 * fs)} height={1.9 * fs} fill="none" stroke={ink.frame} strokeWidth="1.2" />
        <Label x={x0 + 0.8 * fs} y={y.back + 1.3 * fs}>doc-17 v3 · pages 4 and 5</Label>
      </>;
    }}</Canvas>;
}

/* ============================================================ §3 · a layered graph and one greedy search */

const LEVEL_NAMES = { 2: 'layer 2: entry layer', 1: 'layer 1', 0: 'layer 0: every node' };

function hnswLayout(width, fs) {
  const w = Math.min(width, Math.max(520, 40 * fs));
  const u = (w - 4) / 10.6;
  const uy = Math.max(u, 3.4 * fs);
  const pad = 1.5 * fs;
  const bandH = 1.9 * uy + 2 * pad;
  const titleH = 1.7 * fs;
  const bands = {};
  let at = 0;
  for (const level of [2, 1, 0]) { at += titleH; bands[level] = at; at += bandH + 0.9 * fs; }
  return { width: w, u, uy, pad, bandH, bands, height: at };
}

export function HnswFigure() {
  const search = hnswSearch(2);
  const wide = hnswSearch(3);
  const frontier = search.frontier;
  return <Canvas label={`A ten-node graph drawn three times as layers 2, 1 and 0, with the query q at (5, 1) in each. The search enters at node a in layer 2 and stays there, because a is closer to q than its only neighbour g. In layer 1 it moves from a to c. In layer 0 it keeps the best ${frontier.length} nodes found, ${frontier.join(' and ')}, outlined as the frontier. Node ${search.nearest}, the true nearest neighbour, is never reached: its links go to e and f, and the only route there is the long link from b to f.`}
    layout={hnswLayout}>{({ width, fs, L }) => {
      const { u, uy, pad, bandH, bands } = L;
      const X = x => 2 + (x + 0.3) * u;
      const Y = (level, y) => bands[level] + pad + (1.95 - y) * uy;
      const r = Math.max(4.5, 0.32 * fs);
      const P = (level, id) => [X(hnswNodes[id][0]), Y(level, hnswNodes[id][1])];
      const path = { 1: [['a', 'c']], 0: [['c', 'd']] };
      const descents = [[2, 'a'], [1, 'c']];
      const trim = (p, q, by) => { const dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy); return [p[0] + dx * by / n, p[1] + dy * by / n]; };
      const s = Math.max(7, 0.45 * fs);
      const fr = (() => {
        const pts = frontier.map(id => P(0, id));
        const m = 1.0 * fs;
        return { left: Math.min(...pts.map(p => p[0])) - m, right: Math.max(...pts.map(p => p[0])) + m, top: Math.min(...pts.map(p => p[1])) - m, bottom: Math.max(...pts.map(p => p[1])) + m };
      })();
      const descentSegs = descents.map(([level, id]) => { const a = P(level, id), b = P(level - 1, id); return [a[0], a[1], b[0], b[1]]; });
      const labelsFor = layer => {
        const segs = layer.links.map(([a, b]) => { const p = P(layer.level, a), q = P(layer.level, b); return [p[0], p[1], q[0], q[1]]; });
        if (layer.level === 0) segs.push([fr.left, fr.top, fr.right, fr.top], [fr.right, fr.top, fr.right, fr.bottom], [fr.left, fr.bottom, fr.right, fr.bottom], [fr.left, fr.top, fr.left, fr.bottom]);
        const q = [X(hnswQuery[0]), Y(layer.level, hnswQuery[1])];
        const boxes = [{ left: q[0] - s, right: q[0] + s, top: q[1] - s, bottom: q[1] + s },
          ...Object.keys(hnswNodes).map(id => { const p = P(layer.level, id); return { left: p[0] - r - 3, right: p[0] + r + 3, top: p[1] - r - 3, bottom: p[1] + r + 3 }; })];
        const items = layer.nodes.map(id => { const p = P(layer.level, id); return { key: id, x: p[0], y: p[1], text: id, r: id === search.nearest && layer.level === 0 ? r + 0.4 * fs : r, prefer: id === search.nearest ? ['ne', 'n', 'se', 'e'] : undefined }; });
        items.push({ key: 'q', x: q[0], y: q[1], text: 'q', r: s, prefer: ['sw', 's', 'nw', 'w'] });
        return placeLabels(items, { segments: [...segs, ...descentSegs], boxes, fs, frame: { left: 2, right: width - 2, top: bands[layer.level] + 2, bottom: bands[layer.level] + bandH - 2 } });
      };
      return <>
        <Markers id="vdb-hnsw" />
        {hnswLayers.map(layer => {
          const top = bands[layer.level];
          const pos = labelsFor(layer);
          const q = [X(hnswQuery[0]), Y(layer.level, hnswQuery[1])];
          return <g key={layer.level}>
            <Label x={width - 2} y={top - 0.55 * fs} anchor="end" weight={600}>{LEVEL_NAMES[layer.level]}</Label>
            <rect x={1} y={top} width={width - 2} height={bandH} fill="none" stroke={ink.frame} strokeWidth="1" />
            {layer.links.map(([a, b]) => { const p = P(layer.level, a), q2 = P(layer.level, b); const hot = (path[layer.level] || []).some(([m, n]) => (m === a && n === b) || (m === b && n === a));
              return <line key={a + b} x1={p[0]} y1={p[1]} x2={q2[0]} y2={q2[1]} stroke={hot ? ink.query : ink.index} strokeWidth={hot ? 3 : 1.4} />; })}
            {layer.level === 0 && <rect x={fr.left} y={fr.top} width={fr.right - fr.left} height={fr.bottom - fr.top} rx={0.6 * fs} fill="none" stroke={ink.query} strokeWidth="1.8" strokeDasharray="6 4" />}
            {layer.nodes.map(id => { const p = P(layer.level, id); const kept = layer.level === 0 && frontier.includes(id);
              return <g key={id}>
                {layer.level === 0 && id === search.nearest && <circle cx={p[0]} cy={p[1]} r={r + 0.4 * fs} fill="none" stroke={ink.invalid} strokeWidth="1.8" strokeDasharray="4 3" />}
                <circle cx={p[0]} cy={p[1]} r={r} fill={kept ? ink.query : ink.indexFill} stroke={kept ? '#111' : ink.index} strokeWidth="1.4" />
              </g>; })}
            <path d={`M${q[0]},${q[1] - s} L${q[0] + s},${q[1]} L${q[0]},${q[1] + s} L${q[0] - s},${q[1]} Z`} fill={ink.query} stroke="#111" />
            {layer.nodes.map(id => <Label key={id} x={pos[id].x} y={pos[id].y + 0.36 * fs} anchor="middle" fill={layer.level === 0 && id === search.nearest ? ink.invalid : ink.text}>{id}</Label>)}
            <Label x={pos.q.x} y={pos.q.y + 0.36 * fs} anchor="middle" fill={ink.query}>q</Label>
          </g>;
        })}
        {descents.map(([level, id]) => { const a = P(level, id), b = P(level - 1, id); const p = trim(a, b, r + 2), q = trim(b, a, r + 3);
          return <line key={id + level} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={ink.query} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#vdb-hnsw-amber)" />; })}
        <desc>{`Squared distances to q: ${Object.keys(hnswNodes).map(id => `${id} ${round(hnswDistance(id), 2)}`).join(', ')}. With a frontier of 3 the search keeps ${wide.frontier.join(', ')}.`}</desc>
      </>;
    }}</Canvas>;
}

/* ============================================================ §6 · reciprocal rank fusion */

function fusionLayout(width, fs) {
  const rankW = textWidth('3', fs) + 0.8 * fs;
  const cW = textWidth('1/61', fs) + 0.5 * fs;
  const cell = textWidth('A', fs) + 1.4 * fs;
  const ch = 1.8 * fs;
  const mid = Math.max(4 * fs, Math.min(9 * fs, width - 2 - (rankW + 2 * cW + 2 * cell + 0.6 * fs)));
  const gap = 0.5 * fs;
  const y = {};
  let at = 0;
  y.head = at + 1.2 * fs; at += 1.8 * fs;
  y.rows = [0, 1, 2].map(i => at + i * (ch + gap)); at += 3 * (ch + gap) + 1.0 * fs;
  y.fusedHead = at + 1.2 * fs; at += 1.9 * fs;
  y.fused = [0, 1, 2, 3].map(i => at + i * (ch + gap)); at += 4 * (ch + gap);
  return { rankW, cW, cell, ch, mid, y, height: at + 0.2 * fs };
}

export function RankFusionFigure() {
  const fused = reciprocalRankFusion();
  const { lexical, vector } = fusionLists;
  return <Canvas label={`Two ranked lists. Lexical: A, B, C. Vector: C, B, D. Each document at rank r adds 1/(60 + r). Lines join B in both lists and C in both lists. Fused order: ${fused.map(d => `${d.id} with ${d.parts.map(p => `1/${60 + p}`).join(' plus ')}, about ${fixed(d.score, 5)}`).join('; ')}.`}
    layout={fusionLayout}>{({ fs, L }) => {
      const { rankW, cW, cell, ch, mid, y } = L;
      const lx = 1 + rankW + cW;
      const rx = lx + cell + mid;
      const cy = i => y.rows[i] + ch / 2;
      const links = lexical.map((id, i) => [i, vector.indexOf(id)]).filter(([, j]) => j >= 0);
      return <>
        <Label x={lx + cell / 2} y={y.head} anchor="middle" fill={ink.muted}>lexical</Label>
        <Label x={rx + cell / 2} y={y.head} anchor="middle" fill={ink.muted}>vector</Label>
        {links.map(([i, j]) => <line key={i} x1={lx + cell} y1={cy(i)} x2={rx} y2={cy(j)} stroke={ink.axis} strokeWidth="1.6" />)}
        {[0, 1, 2].map(i => <g key={i}>
          <Label x={1} y={cy(i) + 0.36 * fs} fill={ink.muted}>{i + 1}</Label>
          <Label x={lx - 0.3 * fs} y={cy(i) + 0.36 * fs} anchor="end" fill={ink.text}>{`1/${61 + i}`}</Label>
          <Cell x={lx} y={y.rows[i]} w={cell} h={ch} fs={fs} value={lexical[i]} stroke={ink.data} fill={ink.dataFill} />
          <Cell x={rx} y={y.rows[i]} w={cell} h={ch} fs={fs} value={vector[i]} stroke={ink.data} fill={ink.dataFill} />
          <Label x={rx + cell + 0.3 * fs} y={cy(i) + 0.36 * fs} fill={ink.text}>{`1/${61 + i}`}</Label>
        </g>)}
        <Label x={1} y={y.fusedHead} weight={600} fill={ink.query}>fused: add 1/(60 + rank)</Label>
        {fused.map((d, i) => <g key={d.id}>
          <Label x={1} y={y.fused[i] + ch / 2 + 0.36 * fs} fill={ink.muted}>{i + 1}</Label>
          <Cell x={lx} y={y.fused[i]} w={cell} h={ch} fs={fs} value={d.id} stroke={ink.query} fill={ink.queryFill} strokeWidth={2} />
          <Label x={lx + cell + 0.5 * fs} y={y.fused[i] + ch / 2 + 0.36 * fs}>{`${d.parts.map(p => `1/${60 + p}`).join(' + ')} ≈ ${fixed(d.score, 5)}`}</Label>
        </g>)}
      </>;
    }}</Canvas>;
}

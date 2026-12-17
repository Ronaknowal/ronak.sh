// Static drawings for sections 1-6 of the Topology & TDA lesson (T01-T17b).
// Every value printed here is recomputed by
// docs/teaching/math-foundations-reading-flow/topology-topological-data-analysis-tda/check-content-r5.mjs.
import { AMBER, AMBER_FILL, Arrow, Axis, CYAN, CYAN_FILL, Complex, Dot, FACE_FILL, Fig, INK, Label, MUTED,
  Marker, NEUTRAL, PAPER, Panel, SQRT8, fmt, frame } from './TopologyReadingKit.jsx';

const SQUARE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const PERIMETER = [[0, 1], [1, 2], [2, 3], [0, 3]];
const DIAGONALS = [[0, 2], [1, 3]];
const SQUARE_FACES = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];

// T01 — the same four tracked points under an invertible scaling and under a collapse.
export function MapsOnPointsDrawing() {
  const angles = [60, 150, 210, 300].map(a => a * Math.PI / 180);
  const names = ['p', 'q', 'q′', 'p′'];
  const panel = (a, title, label) => {
    const cx = 176;
    const cy = 112;
    const r = 70;
    return <Panel title={title} label={label} viewBox="0 0 352 228">
      {a > 0
        ? <ellipse cx={cx} cy={cy} rx={r} ry={r * a} fill="none" stroke={NEUTRAL} strokeWidth={2.2} />
        : <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={NEUTRAL} strokeWidth={2.6} />}
      {angles.map((angle, index) => {
        const x = cx + r * Math.cos(angle);
        const y = cy - r * a * Math.sin(angle);
        const tracked = index === 0 || index === 3;
        const above = Math.sin(angle) > 0;
        const text = a === 0 ? (index === 0 ? 'p = p′' : index === 1 ? 'q = q′' : null) : names[index];
        return <g key={index}>
          <Dot x={x} y={y} r={tracked ? 6 : 4.5} fill={tracked ? AMBER : NEUTRAL} />
          {text && <Label x={x + (Math.cos(angle) > 0 ? 12 : -12)} y={y + (a === 0 ? -14 : above ? -10 : 20)}
            anchor={Math.cos(angle) > 0 ? 'start' : 'end'} tone={tracked ? AMBER : INK}>{text}</Label>}
        </g>;
      })}
      <Label x={cx} y={214} size={12} tone={MUTED}>{a === 1 ? 'radius 1' : a > 0 ? `(x, y) ↦ (x, ${a}y)` : '(x, y) ↦ (x, 0y)'}</Label>
    </Panel>;
  };
  return <Fig id="T01" label="Four labelled circle points tracked through an invertible vertical scaling and through a collapse"
    caption={<>Track the points, not just the outlines. With a = ½ every point keeps its own image, so the map (u, v) ↦ (u, v/a) undoes it. With a = 0 the amber pair p and p′, which share an x-coordinate, land on one point, and so do q and q′. No inverse can send that one point back to two places.</>}>
    {panel(1, 'Circle', 'A circle with points p, q, q′ and p′')}
    {panel(0.5, 'Ellipse: a = ½', 'The same points after vertical scaling by one half')}
    {panel(0, 'Segment: a = 0', 'After the collapse, p and p′ coincide, as do q and q′')}
  </Fig>;
}

// T02 — a relatively open set that contains an endpoint.
export function RelativeOpenDrawing() {
  const x = value => 96 + value * 220;
  const r = 0.35;
  return <Fig id="T02" label="The set [0, r) is open inside the space [0, 1] because it equals [0, 1] intersected with (−r, r)"
    caption={<>The space is the closed interval [0, 1] (pale). The amber set [0, r) contains its endpoint 0, yet it is open <em>in this space</em>: it is exactly the part of [0, 1] inside the dashed open interval (−r, r), which reaches beyond the space. “Open” always needs an ambient space.</>}>
    <Panel label="Number line with the space [0,1], the amber set [0,r) and the dashed interval (−r,r)" viewBox="0 0 352 132">
      <line x1={x(0)} y1={70} x2={x(1)} y2={70} stroke={NEUTRAL} strokeWidth={3} />
      <line x1={x(0)} y1={70} x2={x(r)} y2={70} stroke={AMBER} strokeWidth={7} />
      <Dot x={x(0)} y={70} r={6} fill={AMBER} />
      <Dot x={x(r)} y={70} r={6} fill={PAPER} stroke={AMBER} />
      <Dot x={x(1)} y={70} r={5} fill={NEUTRAL} />
      <line x1={x(-r)} y1={42} x2={x(r)} y2={42} stroke={CYAN} strokeWidth={2} strokeDasharray="6 4" />
      <Dot x={x(-r)} y={42} r={4.5} fill={PAPER} stroke={CYAN} />
      <Dot x={x(r)} y={42} r={4.5} fill={PAPER} stroke={CYAN} />
      <Label x={x(0)} y={28} tone={CYAN} size={12}>(−r, r)</Label>
      <Label x={x(0)} y={98}>0</Label>
      <Label x={x(r)} y={98}>r</Label>
      <Label x={x(1)} y={98}>1</Label>
      <Label x={x(0.68)} y={60} tone={MUTED} size={12}>space [0, 1]</Label>
      <Label x={x(r / 2)} y={122} tone={AMBER} size={12}>[0, r)</Label>
    </Panel>
  </Fig>;
}

// T03 — a disk contracts to its centre; a circle has no interior to contract across.
export function ContractionDrawing() {
  const disk = (u, cx) => {
    const r = 46;
    const angles = [0, 60, 120, 180, 240, 300].map(d => d * Math.PI / 180);
    return <g key={u}>
      <circle cx={cx} cy={78} r={r} fill={FACE_FILL} stroke={NEUTRAL} strokeOpacity={0.5} strokeDasharray="3 3" />
      {u < 1 && <circle cx={cx} cy={78} r={r * (1 - u)} fill={FACE_FILL} stroke={NEUTRAL} strokeWidth={2} />}
      {u > 0 && angles.map((angle, index) => <Arrow key={index}
        x1={cx + r * Math.cos(angle)} y1={78 - r * Math.sin(angle)}
        x2={cx + r * (1 - u) * Math.cos(angle) + (u === 1 ? 4 * Math.cos(angle) : 0)}
        y2={78 - r * (1 - u) * Math.sin(angle) - (u === 1 ? 4 * Math.sin(angle) : 0)} tone={AMBER} head={6} />)}
      <Dot x={cx} y={78} r={u === 1 ? 5 : 3} fill={u === 1 ? AMBER : NEUTRAL} />
      <Label x={cx} y={146}>{u === 0 ? 'u = 0' : u === 0.5 ? 'u = ½' : 'u = 1'}</Label>
    </g>;
  };
  return <Fig id="T03" label="A disk shrinking to its centre under H(x,u) = (1−u)x, beside a circle whose missing interior blocks such a contraction"
    caption={<>In the disk drawings, H(x, u) = (1 − u)x moves every disk point straight toward the centre; at u = ½ the image is the half-size disk, at u = 1 a single point. Every intermediate image stays inside the disk. In the circle drawing, the space is only its circumference. Pulling it to a point would drag points across the hatched interior, which is not part of the space.</>}>
    <Panel label="Disk contraction at u equals 0, one half and 1" viewBox="0 0 352 160">
      {[0, 0.5, 1].map((u, index) => disk(u, 62 + index * 114))}
    </Panel>
    <Panel label="A circle with its excluded interior hatched" viewBox="0 0 352 160">
      <defs><pattern id="tr-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke={MUTED} strokeWidth="1.2" /></pattern></defs>
      <circle cx={176} cy={78} r={50} fill="url(#tr-hatch)" fillOpacity={0.7} stroke={NEUTRAL} strokeWidth={2.6} />
      <Label x={176} y={82} tone={INK} size={12}>not in the space</Label>
      <Label x={176} y={150}>circle = circumference only</Label>
    </Panel>
  </Fig>;
}

// T04 — simplex anatomy and the face rule.
export function SimplexAnatomyDrawing() {
  const triangle = [[0, 1], [-1, -0.7], [1, -0.7]];
  const tetra = [[-1, -0.75], [1, -0.75], [0.15, 1], [0.35, -0.1]];
  const vertexLabel = (x, y, text, anchor = 'middle', dy = -10) => <Label x={x} y={y + dy} anchor={anchor} size={12}>{text}</Label>;
  return <Fig id="T04" label="A 0-, 1-, 2- and 3-simplex with faces named by vertex sets, and a valid and an invalid collection"
    caption={<>A simplex is named by its vertex set, and every nonempty subset of that set is a face that must be present too. In the second drawing, three edges with no face form a valid complex (a loop), while a face whose edges are missing is not a complex, because its faces &#123;0,1&#125;, &#123;0,2&#125; and &#123;1,2&#125; are absent.</>}>
    <Panel label="Simplices of dimension 0 to 3 with their vertex sets" viewBox="0 0 352 150">
      <Dot x={30} y={70} r={5} />
      {vertexLabel(30, 70, '{0}')}
      <Label x={30} y={128} size={12} tone={MUTED}>0-simplex</Label>
      <line x1={72} y1={86} x2={132} y2={52} stroke={NEUTRAL} strokeWidth={2.2} />
      <Dot x={72} y={86} r={4.5} /><Dot x={132} y={52} r={4.5} />
      {vertexLabel(72, 86, '0', 'middle', 20)}{vertexLabel(132, 52, '1')}
      <Label x={102} y={128} size={12} tone={MUTED}>{'{0,1}'}</Label>
      <polygon points="190,40 160,98 220,98" fill={FACE_FILL} stroke={NEUTRAL} strokeWidth={2} />
      {[[190, 40, '0', -10], [160, 98, '1', 18], [220, 98, '2', 18]].map(([x, y, t, dy]) => <g key={t}><Dot x={x} y={y} r={4.5} />{vertexLabel(x, y, t, 'middle', dy)}</g>)}
      <Label x={190} y={128} size={12} tone={MUTED}>{'{0,1,2}'}</Label>
      {(() => {
        const m = frame(tetra, { x0: 244, y0: 30, width: 92, height: 72, pad: 0.05 });
        const [a, b, c, d] = tetra.map(p => [m.x(p[0]), m.y(p[1])]);
        return <g>
          <polygon points={[a, b, c].map(p => p.join(',')).join(' ')} fill={FACE_FILL} stroke={NEUTRAL} strokeWidth={2} />
          <polygon points={[a, d, c].map(p => p.join(',')).join(' ')} fill={FACE_FILL} stroke="none" />
          <line x1={a[0]} y1={a[1]} x2={d[0]} y2={d[1]} stroke={NEUTRAL} strokeDasharray="3 3" />
          <line x1={b[0]} y1={b[1]} x2={d[0]} y2={d[1]} stroke={NEUTRAL} strokeDasharray="3 3" />
          <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={NEUTRAL} strokeDasharray="3 3" />
          {[a, b, c, d].map((p, i) => <Dot key={i} x={p[0]} y={p[1]} r={4} />)}
          <Label x={290} y={128} size={12} tone={MUTED}>{'{0,1,2,3}'}</Label>
        </g>;
      })()}
    </Panel>
    <Panel label="Valid: three edges without a face. Invalid: a face without its edges" viewBox="0 0 352 150">
      {[0, 1].map(k => {
        const m = frame(triangle, { x0: 20 + k * 176, y0: 22, width: 136, height: 84, pad: 0.05 });
        const pts = triangle.map(p => [m.x(p[0]), m.y(p[1])]);
        return <g key={k}>
          {k === 1 && <polygon points={pts.map(p => p.join(',')).join(' ')} fill={FACE_FILL} />}
          {k === 0 && [[0, 1], [1, 2], [0, 2]].map(([i, j]) => <line key={`${i}${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke={NEUTRAL} strokeWidth={2.2} />)}
          {k === 1 && [[0, 1], [1, 2], [0, 2]].map(([i, j]) => <line key={`${i}${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke={MUTED} strokeWidth={1.2} strokeDasharray="2 5" />)}
          {pts.map((p, i) => <g key={i}><Dot x={p[0]} y={p[1]} r={4.5} />{vertexLabel(p[0], p[1], String(i), 'middle', i === 0 ? -10 : 19)}</g>)}
          <Label x={88 + k * 176} y={140} size={12} tone={k ? CYAN : INK}>{k ? 'edges missing: invalid' : 'three edges: valid'}</Label>
        </g>;
      })}
    </Panel>
  </Fig>;
}

// T05 — a Rips complex is built by testing diameters.
export function RipsConstructionDrawing() {
  const panel = (epsilon, title) => {
    const m = frame(SQUARE, { x0: 40, y0: 26, width: 272, height: 168, pad: 0.12 });
    const qualifies = edge => Math.hypot(SQUARE[edge[0]][0] - SQUARE[edge[1]][0], SQUARE[edge[0]][1] - SQUARE[edge[1]][1]) <= epsilon + 1e-9;
    const all = [...PERIMETER, ...DIAGONALS];
    return <Panel title={title} label={`Square corners at Rips scale ${title}`} viewBox="0 0 352 236">
      {epsilon >= SQRT8 - 1e-9 && SQUARE_FACES.map(face => <polygon key={face.join()} points={face.map(v => `${m.x(SQUARE[v][0])},${m.y(SQUARE[v][1])}`).join(' ')} fill={FACE_FILL} />)}
      {all.map(edge => {
        const [a, b] = edge.map(v => SQUARE[v]);
        const ok = qualifies(edge);
        const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const diagonal = edge[0] === 0 && edge[1] === 2;
        const along = diagonal ? 0.74 : 0.5;
        const mx = m.x(a[0] + (b[0] - a[0]) * along) - (diagonal ? 30 : 0);
        const my = m.y(a[1] + (b[1] - a[1]) * along) + (diagonal ? 18 : 0);
        return <g key={edge.join()}>
          <line x1={m.x(a[0])} y1={m.y(a[1])} x2={m.x(b[0])} y2={m.y(b[1])} stroke={ok ? NEUTRAL : MUTED}
            strokeWidth={ok ? 2.4 : 1.3} strokeDasharray={ok ? undefined : '4 5'} />
          {(!DIAGONALS.some(d => d.join() === edge.join()) || diagonal) && <Label
            x={mx + (diagonal ? 30 : edge.join() === '1,2' ? 30 : edge.join() === '0,3' ? -30 : 0)}
            y={my + (diagonal ? -6 : edge.join() === '0,1' ? 20 : edge.join() === '2,3' ? -10 : 4)} size={12}
            tone={ok ? INK : MUTED}>{`${fmt(length, 2)} ${ok ? '≤' : '>'} ε`}</Label>}
        </g>;
      })}
      {SQUARE.map((p, i) => <g key={i}><Dot x={m.x(p[0])} y={m.y(p[1])} r={5} />
        <Label x={m.x(p[0]) + (p[0] < 0 ? -14 : 14)} y={m.y(p[1]) + (p[1] < 0 ? 18 : -8)}>{i}</Label></g>)}
      <Label x={176} y={226} size={12} tone={epsilon < SQRT8 ? AMBER : INK}>
        {epsilon < SQRT8 ? 'triangle {0,1,2}: edge {0,2} fails, so no face' : 'every edge ≤ ε: all four triangles enter'}</Label>
    </Panel>;
  };
  return <Fig id="T05" label="Rips construction on the square: at ε = 2 the four sides pass and the diagonals fail; at ε = 2√2 every edge and triangle enters"
    caption={<>Each candidate cell is admitted by one test: its largest pairwise distance (its diameter) must be at most ε. At ε = 2 the four sides of length 2 pass; the diagonals, 2√2 ≈ 2.83, fail, so no triangle can enter: each triangle contains a diagonal. At ε = 2√2 the diagonals pass, and every triangle whose three edges are present enters automatically.</>}>
    {panel(2, 'ε = 2')}
    {panel(SQRT8, 'ε = 2√2 ≈ 2.83')}
  </Fig>;
}

// T06 — Čech asks for one common point; Rips only for pairwise closeness.
export function CechRipsDrawing() {
  const vertices = [[0, 2 / Math.sqrt(3)], [-1, -1 / Math.sqrt(3)], [1, -1 / Math.sqrt(3)]];
  const panel = (radius, common) => {
    const s = 56;
    const x = v => 176 + s * v;
    const y = v => 132 - s * v;
    return <Panel title={common ? 'ε = 4/√3 ≈ 2.31 (ball radius 2/√3)' : 'ε = 2 (ball radius 1)'}
      label={common ? 'Three balls of radius 2 over root 3 share the centre point' : 'Three unit balls touch in pairs but leave the centre uncovered'} viewBox="0 0 352 262">
      {vertices.map(([vx, vy], i) => <circle key={i} cx={x(vx)} cy={y(vy)} r={s * radius} fill="rgba(222,213,191,0.07)" stroke={NEUTRAL} strokeOpacity={0.75} strokeWidth={1.6} />)}
      <polygon points={vertices.map(([vx, vy]) => `${x(vx)},${y(vy)}`).join(' ')} fill={FACE_FILL} stroke={NEUTRAL} strokeWidth={2} />
      {vertices.map(([vx, vy], i) => <Dot key={i} x={x(vx)} y={y(vy)} r={4.5} />)}
      <Dot x={176} y={132} r={5.5} fill={common ? AMBER : PAPER} stroke={AMBER} />
      <Label x={190} y={127} anchor="start" size={12} tone={AMBER}>centre</Label>
      <Label x={176} y={252} size={12} tone={common ? AMBER : INK}>{common ? 'Čech now has the triangle too' : 'Rips has the triangle; Čech does not'}</Label>
    </Panel>;
  };
  return <Fig id="T06" label="Equilateral triangle with side 2: Rips fills the face at ε = 2, Čech only at ε = 4/√3"
    caption={<>Side length 2, balls of radius ε/2. At ε = 2 every pair of balls touches, so Rips (pairwise tests) already contains the face, but the three balls share no point: the centre is 2/√3 ≈ 1.155 from each vertex. Čech (a common point) adds the face only when the radius reaches 2/√3, at ε = 4/√3.</>}>
    {panel(1, false)}
    {panel(2 / Math.sqrt(3), true)}
  </Fig>;
}

// T07 — the boundary operator traced.
export function BoundaryTracedDrawing() {
  const tri = [[0, 1.1], [-1, -0.6], [1, -0.6]];
  const panel = (edges, counts, title, survivors) => {
    const m = frame(tri, { x0: 60, y0: 24, width: 232, height: 150, pad: 0.06 });
    return <Panel title={title} label={title} viewBox="0 0 352 246">
      {[[0, 1], [0, 2], [1, 2]].map(edge => {
        const chosen = edges.some(e => e.join() === edge.join());
        const [a, b] = edge.map(v => tri[v]);
        return <line key={edge.join()} x1={m.x(a[0])} y1={m.y(a[1])} x2={m.x(b[0])} y2={m.y(b[1])}
          stroke={chosen ? AMBER : MUTED} strokeWidth={chosen ? 4 : 1.2} strokeDasharray={chosen ? undefined : '3 4'} />;
      })}
      {tri.map((p, i) => {
        const survive = survivors.includes(i);
        return <g key={i}>
          {survive ? <Dot x={m.x(p[0])} y={m.y(p[1])} r={8} fill={PAPER} stroke={CYAN} dashed /> : <Dot x={m.x(p[0])} y={m.y(p[1])} r={5} />}
          <Label x={m.x(p[0]) + (p[0] < 0 ? -16 : p[0] > 0 ? 16 : 0)} y={m.y(p[1]) + (p[1] > 0 ? -14 : 24)} anchor={p[0] < 0 ? 'end' : p[0] > 0 ? 'start' : 'middle'}>
            {`${i}: ${counts[i]}×`}</Label>
        </g>;
      })}
      <Label x={176} y={214} size={12}>{survivors.length ? `odd tallies survive: ∂ = {${survivors[0]}} + {${survivors[1]}}` : 'every tally is 2 = 0 in 𝔽₂: ∂ = 0'}</Label>
      <Label x={176} y={234} size={12} tone={MUTED}>vertex: how many selected edges contain it</Label>
    </Panel>;
  };
  return <Fig id="T07" label="Boundary of the three-edge cycle cancels to zero; boundary of the open path leaves its two endpoints"
    caption={<>Apply ∂ edge by edge and tally each vertex. In the cycle drawing, the amber chain &#123;0,1&#125; + &#123;0,2&#125; + &#123;1,2&#125; meets every vertex twice, and 1 + 1 = 0 in 𝔽₂, so its boundary is 0. In the open-path drawing, the chain &#123;0,1&#125; + &#123;1,2&#125; meets vertex 1 twice (it cancels) but vertices 0 and 2 once, so ∂ = &#123;0&#125; + &#123;2&#125;, the dashed endpoints.</>}>
    {panel([[0, 1], [0, 2], [1, 2]], [2, 2, 2], 'cycle: ∂ = 0', [])}
    {panel([[0, 1], [1, 2]], [1, 2, 1], 'open path: ∂ = endpoints', [0, 2])}
  </Fig>;
}

// T08 — ∂₁ of the square with a diagonal as an 𝔽₂ cell grid beside the signed incidence matrix.
export const BOUNDARY_EDGES = [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2]];
export function BoundaryGridDrawing() {
  const grid = (signed, x0, title) => <g>
    <Label x={x0 + 100} y={18} size={12} tone={MUTED}>{title}</Label>
    {BOUNDARY_EDGES.map((edge, c) => <Label key={c} x={x0 + 52 + c * 34} y={40} size={11}>{`${edge[0]}${edge[1]}`}</Label>)}
    {[0, 1, 2, 3].map(r => <g key={r}>
      <Label x={x0 + 18} y={66 + r * 30} size={12}>{r}</Label>
      {BOUNDARY_EDGES.map((edge, c) => {
        const value = edge[0] === r ? 1 : edge[1] === r ? (signed ? -1 : 1) : 0;
        return <g key={c}>
          <rect x={x0 + 36 + c * 34} y={48 + r * 30} width={32} height={28} fill={value ? (signed ? CYAN_FILL : AMBER_FILL) : 'none'} stroke={MUTED} strokeOpacity={0.5} />
          <Label x={x0 + 52 + c * 34} y={67 + r * 30} size={13} tone={value ? INK : MUTED}>{value === -1 ? '−1' : String(value)}</Label>
        </g>;
      })}
    </g>)}
  </g>;
  return <Fig id="T08" label="The boundary matrix of the square with a diagonal: a 4 by 5 grid over F2, beside the signed incidence grid, with five columns split into rank 3 and nullity 2"
    caption={<>Rows are vertices 0–3, columns the five edges. Each ∂₁ column has a 1 at the edge’s two endpoints. The signed grid is Cᵀ from <a href="/learn/path/full-curriculum/graph-fundamentals-adjacency-laplacian-connectivity?module=math-foundations#5-move-from-nodes-to-edges-and-back">Graph Fundamentals §5</a> (edge u→v: +1 at u, −1 at v); reducing it mod 2 turns every −1 into 1 and gives ∂₁. Five columns = rank 3 (the image) + nullity 2 (independent cycles), so β₁ = 2.</>}>
    <Panel label="F2 boundary grid" viewBox="0 0 352 220" title="∂₁ over 𝔽₂">
      {grid(false, 70, 'rows: vertices · columns: edges')}
      <rect x={106} y={180} width={100} height={14} fill={AMBER_FILL} stroke={AMBER} />
      <rect x={206} y={180} width={68} height={14} fill="none" stroke={CYAN} strokeDasharray="4 3" />
      <Label x={156} y={212} size={12} tone={AMBER}>rank 3</Label>
      <Label x={240} y={212} size={12} tone={CYAN}>nullity 2 = β₁</Label>
    </Panel>
    <Panel label="Signed incidence grid C transpose" viewBox="0 0 352 220" title="Cᵀ (signed, Graph Fundamentals)">
      {grid(true, 70, 'same rows and columns, with signs')}
    </Panel>
  </Fig>;
}

// T09 — two different loops in the same homology class.
export function HomologousCyclesDrawing() {
  const inner = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const outer = inner.map(([x, y]) => [2 * x, 2 * y]);
  const pts = [...inner, ...outer];
  const m = frame(outer, { x0: 70, y0: 20, width: 212, height: 212, pad: 0.06 });
  const strip = [];
  for (let i = 0; i < 4; i += 1) {
    const j = (i + 1) % 4;
    strip.push([i, j, 4 + i], [j, 4 + j, 4 + i]);
  }
  const poly = list => list.map(v => `${m.x(pts[v][0])},${m.y(pts[v][1])}`).join(' ');
  return <Fig id="T09" label="A triangulated square annulus: the inner amber loop and the outer dashed loop bound the shaded strip, so they are homologous"
    caption={<>The shaded strip of eight triangles lies between the amber inner loop and the dashed outer loop. Every spoke edge belongs to two strip triangles and cancels, so the strip’s boundary is exactly inner + outer. Their sum is a boundary: over 𝔽₂ that makes them the same homology class, even though they share no edge. The hole in the middle is the one thing both loops go around.</>}>
    <Panel label="Square annulus with two homologous loops" viewBox="0 0 352 252">
      {strip.map((t, i) => <polygon key={i} points={poly(t)} fill={FACE_FILL} stroke={NEUTRAL} strokeOpacity={0.35} />)}
      <polygon points={poly([0, 1, 2, 3])} fill="none" stroke={AMBER} strokeWidth={4} />
      <polygon points={poly([4, 5, 6, 7])} fill="none" stroke={CYAN} strokeWidth={3} strokeDasharray="7 5" />
      {pts.map((p, i) => <Dot key={i} x={m.x(p[0])} y={m.y(p[1])} r={4} />)}
      <Label x={176} y={130} size={12} tone={MUTED}>hole</Label>
      <Label x={176} y={92} size={12} tone={AMBER}>inner loop</Label>
      <Label x={176} y={14} size={12} tone={CYAN}>outer loop</Label>
    </Panel>
  </Fig>;
}

// T10 — the four small complexes of the Betti table.
export function BettiExamplesDrawing() {
  const tri = [[0, 1], [-1, -0.7], [1, -0.7]];
  const tet = [[-1, -0.75], [1, -0.75], [0.15, 1], [0.3, -0.15]];
  const items = [
    ['Three triangle edges', '(1, 1, 0)', 'one unfilled cycle', 'edges'],
    ['Filled triangle', '(1, 0, 0)', 'its face fills the cycle', 'filled'],
    ['Tetrahedron shell (four faces)', '(1, 0, 1)', 'the faces enclose a cavity', 'shell'],
    ['Filled tetrahedron', '(1, 0, 0)', 'the 3-cell fills it', 'solid'],
  ];
  return <Fig id="T10" label="Four small complexes with their Betti numbers (β0, β1, β2)"
    caption={<>Read the Betti numbers (β₀, β₁, β₂) only after deciding which cells are present. The shell and the solid look alike in a projection; the solid differs by one 3-cell, which turns the shell’s 2-cycle into a boundary.</>}>
    {items.map(([title, betti, reason, kind]) => {
      const pts = kind === 'edges' || kind === 'filled' ? tri : tet;
      const m = frame(pts, { x0: 24, y0: 12, width: 120, height: 92, pad: 0.06 });
      const P = pts.map(p => [m.x(p[0]), m.y(p[1])]);
      return <Panel key={kind} size="small" title={title} label={`${title}: Betti numbers ${betti}`} viewBox="0 0 168 158">
        {kind === 'filled' && <polygon points={P.map(p => p.join(',')).join(' ')} fill={FACE_FILL} />}
        {(kind === 'shell' || kind === 'solid') && [[0, 1, 2], [0, 2, 3], [1, 2, 3], [0, 1, 3]].map(f =>
          <polygon key={f.join()} points={f.map(v => P[v].join(',')).join(' ')} fill={kind === 'solid' ? 'rgba(222,213,191,0.3)' : FACE_FILL} />)}
        {(kind === 'edges' || kind === 'filled' ? [[0, 1], [1, 2], [0, 2]] : [[0, 1], [1, 2], [0, 2], [0, 3], [1, 3], [2, 3]]).map(([a, b]) =>
          <line key={`${a}${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={NEUTRAL} strokeWidth={1.8}
            strokeDasharray={(kind === 'shell' || kind === 'solid') && (a === 3 || b === 3) ? '3 3' : undefined} />)}
        {P.map((p, i) => <Dot key={i} x={p[0]} y={p[1]} r={3.5} />)}
        {kind === 'solid' && <Label x={84} y={64} size={11} tone={INK}>3-cell</Label>}
        <Label x={84} y={124} size={13} tone={AMBER}>{betti}</Label>
        <Label x={84} y={146} size={11} tone={MUTED}>{reason}</Label>
      </Panel>;
    })}
  </Fig>;
}

// T11 + T11b — the canonical barcode picture of the square and its H1 persistence module.
const SNAPSHOTS = [0, 1, 2, 2.5, SQRT8];
export function BarcodeDrawing() {
  const sx = value => 46 + value / 3.2 * 286;
  const mini = (epsilon, cx, cy) => {
    const s = 15;
    const P = SQUARE.map(([x, y]) => [cx + x * s, cy - y * s]);
    const filled = epsilon >= SQRT8 - 1e-9;
    return <g key={epsilon}>
      {filled && <polygon points={P.map(p => p.join(',')).join(' ')} fill={FACE_FILL} />}
      {epsilon >= 2 && PERIMETER.map(([a, b]) => <line key={`${a}${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]}
        stroke={epsilon < SQRT8 - 1e-9 ? AMBER : NEUTRAL} strokeWidth={epsilon < SQRT8 - 1e-9 ? 2.6 : 1.6} />)}
      {filled && DIAGONALS.map(([a, b]) => <line key={`${a}${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={NEUTRAL} strokeWidth={1.2} />)}
      {P.map((p, i) => <Dot key={i} x={p[0]} y={p[1]} r={2.8} />)}
    </g>;
  };
  const rows = [
    [0, 0, 2, '[0, 2)'], [0, 0, 2, '[0, 2)'], [0, 0, 2, '[0, 2)'], [0, 0, Infinity, '[0, ∞)'],
    [1, 2, SQRT8, '[2, 2√2)'],
  ];
  return <Fig id="T11" label="The square's Rips filtration in five snapshots over one ε axis, with its H0 and H1 bars aligned to the same axis"
    caption={<>One ε axis serves every part. Snapshots sit above their ε tick: four separate points (ε = 0, 1), the perimeter loop in amber (ε = 2, 2.5), and the filled square (ε = 2√2). Each bar starts where its class is born and stops where it dies. H₀: three bars [0, 2), whose components merge when the sides arrive, and one [0, ∞). H₁: the single bar [2, 2√2), the amber loop’s lifetime.</>}>
    <Panel label="Barcode of the square with aligned snapshots" viewBox="0 0 352 330">
      {SNAPSHOTS.map((epsilon, index) => {
        const upper = index % 2 === 0;
        const cy = upper ? 30 : 84;
        return <g key={epsilon}>
          <line x1={sx(epsilon)} y1={cy + 22} x2={sx(epsilon)} y2={124} stroke={MUTED} strokeOpacity={0.5} strokeDasharray="2 3" />
          {mini(epsilon, sx(epsilon), cy)}
        </g>;
      })}
      <Axis x0={sx(0)} x1={sx(3.2)} y={126} scale={sx} ticks={SNAPSHOTS} tickLabels={['0', '1', '2', '2.5', '2√2']} />
      <Label x={20} y={176} anchor="start" size={12} tone={MUTED}>H₀</Label>
      <Label x={20} y={288} anchor="start" size={12} tone={MUTED}>H₁</Label>
      {rows.map(([dim, birth, death, text], i) => {
        const y = 170 + i * 26 + (dim ? 14 : 0);
        const end = death === Infinity ? sx(3.2) : sx(death);
        return <g key={i}>
          <line x1={sx(birth)} y1={y} x2={end} y2={y} stroke={dim ? AMBER : NEUTRAL} strokeWidth={dim ? 6 : 5} />
          {death === Infinity && <Arrow x1={end - 4} y1={y} x2={end + 6} y2={y} tone={NEUTRAL} head={8} />}
          <Label x={death === Infinity ? end - 34 : end + 8} y={y - 7} anchor={death === Infinity ? 'end' : 'start'} size={11}>{text}</Label>
        </g>;
      })}
    </Panel>
  </Fig>;
}

export function ModuleDrawing() {
  const xs = [44, 132, 220, 308];
  const spaces = [['0', 'ε < 2'], ['𝔽₂', 'ε = 2'], ['𝔽₂', 'ε = 2.5'], ['0', 'ε ≥ √8']];
  const maps = [['', MUTED], ['loop ↦ loop', AMBER], ['loop ↦ 0', MUTED]];
  return <Fig id="T11b" label="The H1 persistence module of the square: 0, then F2 from ε = 2, then 0 from ε = 2√2"
    caption={<>The same filtration seen through H₁. Each ε gets a vector space V<sub>ε</sub> = H₁(K<sub>ε</sub>), and each inclusion K<sub>ε</sub> ⊆ K<sub>ε′</sub> gets a linear map. Here V<sub>ε</sub> is 0 before 2, a copy of 𝔽₂ spanned by the amber loop class from 2 until √8, and 0 again after. The map from ε = 2 to 2.5 keeps the basis vector; the map into ε = √8 sends it to 0. One copy of 𝔽₂ on [2, √8) and zero elsewhere is an <em>interval module</em>.</>}>
    <Panel label="Persistence module of the square in dimension one" viewBox="0 0 352 112">
      {spaces.map(([text, at], i) => <g key={i}>
        <rect x={xs[i] - 24} y={34} width={48} height={36} rx={4} fill={text === '0' ? 'none' : AMBER_FILL} stroke={text === '0' ? MUTED : AMBER} />
        <Label x={xs[i]} y={58} size={15} tone={text === '0' ? MUTED : INK}>{text}</Label>
        <Label x={xs[i]} y={92} size={11} tone={MUTED}>{at}</Label>
        {i < 3 && <Arrow x1={xs[i] + 26} y1={52} x2={xs[i + 1] - 27} y2={52} tone={maps[i][1]} head={6} />}
        {i < 3 && maps[i][0] && <Label x={(xs[i] + xs[i + 1]) / 2} y={22} size={11} tone={maps[i][1]}>{maps[i][0]}</Label>}
      </g>)}
    </Panel>
  </Fig>;
}

// T12 — equal Betti numbers, different classes.
export function SameCountDrawing() {
  const tri = [[0, 1], [-1, -0.7], [1, -0.7]];
  const place = (cx, cy, s) => tri.map(([x, y]) => [cx + x * s, cy - y * s]);
  const panel = (x0, stage) => {
    const A = place(x0 + 48, 92, 34);
    const B = place(x0 + 116, 92, 26);
    const poly = P => P.map(p => p.join(',')).join(' ');
    const edges = (P, tone, dashed) => [[0, 1], [1, 2], [0, 2]].map(([i, j]) => <line key={`${i}${j}`} x1={P[i][0]} y1={P[i][1]}
      x2={P[j][0]} y2={P[j][1]} stroke={tone} strokeWidth={3} strokeDasharray={dashed ? '6 4' : undefined} />);
    return <g>
      {stage === 1 && <polygon points={poly(A)} fill={FACE_FILL} />}
      {edges(A, stage === 0 ? AMBER : NEUTRAL, false)}
      {stage === 1 && edges(B, CYAN, true)}
      {[...A, ...B].map((p, i) => <Dot key={i} x={p[0]} y={p[1]} r={4.5} />)}
      <Label x={x0 + 48} y={92 + 8} size={13} tone={stage === 0 ? AMBER : MUTED}>{stage === 0 ? 'A' : 'A filled'}</Label>
      {stage === 1 && <Label x={x0 + 116} y={92 + 6} size={13} tone={CYAN}>B</Label>}
      {stage === 0 && <Label x={x0 + 116} y={136} size={11} tone={MUTED}>three points</Label>}
    </g>;
  };
  return <Fig id="T12" label="K0 has one loop A and three isolated points; K1 fills A and joins the three points into a new loop B; beta1 is 1 at both"
    caption={<>β₁ = 1 in both K₀ and K₁, yet the classes differ. In K₀ the loop is A (amber), and three points stand apart. K₁ contains everything in K₀, adds the face that fills A, and adds three edges that join the points into a new loop B (dashed). The inclusion K₀ ⊆ K₁ sends A’s class to 0, and B’s class has no source in K₀. Counting each snapshot cannot see this; following the map between them can.</>}>
    <Panel label="Two complexes with equal Betti numbers but different loops, joined by an inclusion" viewBox="0 0 352 196">
      <Label x={88} y={20} size={14}>K₀</Label>
      <Label x={264} y={20} size={14}>K₁</Label>
      <Arrow x1={110} y1={16} x2={240} y2={16} tone={MUTED} />
      <Label x={176} y={36} size={11} tone={MUTED}>inclusion K₀ ⊆ K₁</Label>
      {panel(10, 0)}
      {panel(186, 1)}
      <line x1={176} y1={50} x2={176} y2={150} stroke={MUTED} strokeOpacity={0.3} />
      <Label x={88} y={172} size={12}>β₁ = 1 (class of A)</Label>
      <Label x={264} y={172} size={12}>β₁ = 1 (class of B)</Label>
      <Label x={176} y={192} size={12} tone={AMBER}>[A] ↦ 0 under the inclusion</Label>
    </Panel>
  </Fig>;
}

// T13 — anatomy of a persistence diagram.
export function DiagramAnatomyDrawing() {
  const s = v => 50 + v / 3.4 * 250;
  const y = v => 290 - v / 3.4 * 250;
  return <Fig id="T13" label="Persistence diagram of the square: three H0 points at (0,2), the H1 point (2, 2√2) with its lifetime, the diagonal and the essential H0 line"
    caption={<>A diagram plots each finite bar [b, d) as the point (b, d), always above the dashed diagonal d = b. The H₁ triangle at (2, 2√2) sits ℓ = 2√2 − 2 ≈ 0.83 above the diagonal: its vertical distance is its lifetime. The three identical H₀ bars [0, 2) stay three points at one location, marked ×3, because a diagram is a multiset. The essential H₀ class has no finite death; here it is drawn on the line marked ∞.</>}>
    <Panel label="Persistence diagram anatomy" viewBox="0 0 352 330">
      <line x1={s(0)} y1={y(0)} x2={s(3.4)} y2={y(0)} stroke={MUTED} />
      <line x1={s(0)} y1={y(0)} x2={s(0)} y2={y(3.4)} stroke={MUTED} />
      <line x1={s(0)} y1={y(0)} x2={s(3.1)} y2={y(3.1)} stroke={MUTED} strokeDasharray="5 4" />
      <line x1={s(0)} y1={y(3.3)} x2={s(3.4)} y2={y(3.3)} stroke={NEUTRAL} strokeOpacity={0.5} strokeDasharray="2 3" />
      <Label x={s(0) - 8} y={y(3.3) + 4} anchor="end" size={12}>∞</Label>
      {[0, 1, 2, 3].map(t => <g key={t}><Label x={s(t)} y={y(0) + 18} size={11}>{t}</Label>
        <Label x={s(0) - 8} y={y(t) + 4} anchor="end" size={11}>{t}</Label></g>)}
      <Label x={s(1.7)} y={y(0) + 36} size={12} tone={MUTED}>birth b</Label>
      <Label x={16} y={y(1.7)} size={12} tone={MUTED} anchor="start">d</Label>
      <Label x={s(2.95)} y={y(3.0) + 22} size={11} tone={MUTED}>diagonal d = b</Label>
      <Marker dimension={0} x={s(0)} y={y(2)} size={6} fill={NEUTRAL} />
      <Label x={s(0) + 12} y={y(2) + 5} anchor="start" size={12}>H₀ ×3 at (0, 2)</Label>
      <Marker dimension={0} x={s(0)} y={y(3.3)} size={6} fill={NEUTRAL} />
      <Label x={s(0) + 12} y={y(3.3) - 8} anchor="start" size={12}>essential H₀</Label>
      <line x1={s(2)} y1={y(2)} x2={s(2)} y2={y(SQRT8)} stroke={AMBER} strokeWidth={2} />
      <Marker dimension={1} x={s(2)} y={y(SQRT8)} size={6} fill={AMBER} />
      <Label x={s(2) - 10} y={y(SQRT8) - 10} anchor="end" size={12} tone={AMBER}>H₁ (2, 2√2)</Label>
      <Label x={s(2) + 10} y={y(2.42)} anchor="start" size={12} tone={AMBER}>ℓ ≈ 0.83</Label>
    </Panel>
  </Fig>;
}

// T14 — H0 persistence is single linkage; every merge here is a tie.
export function SingleLinkageDrawing() {
  const xs = [0, 0.6, 2.0, 2.6];
  const px = v => 60 + v * 90;
  const py = h => 220 - h * 110;
  return <Fig id="T14" label="Four points on a line with the single-linkage merge tree above them and the matching H0 bars"
    caption={<>Leaves are the four points of the original program (0, 0.6, 2.0, 2.6); merge heights are on the vertical ε axis, as in the <a href="/learn/path/full-curriculum/k-means-hierarchical-clustering?module=classical-ml">single-linkage dendrogram</a>. At ε = 0.6 two pairs merge; at ε = 1.4, the gap between 0.6 and 2.0, the pairs merge. Each merge ends one H₀ bar: [0, 0.6) twice, [0, 1.4), and [0, ∞) for the survivor. Every point was born at 0, so each merge is a tie: either side may be called the survivor, the basis choice of §4.</>}>
    <Panel label="Single-linkage merge tree with H0 bars" viewBox="0 0 352 340">
      <line x1={36} y1={py(0)} x2={36} y2={py(1.7)} stroke={MUTED} />
      {[0, 0.6, 1.4].map(h => <g key={h}><line x1={32} y1={py(h)} x2={36} y2={py(h)} stroke={MUTED} />
        <Label x={28} y={py(h) + 4} anchor="end" size={11}>{fmt(h, 1)}</Label></g>)}
      <Label x={36} y={py(1.7) - 8} size={12} tone={MUTED} italic>ε</Label>
      {[[0, 1], [2, 3]].map(([a, b]) => <g key={a}>
        <polyline points={`${px(xs[a])},${py(0)} ${px(xs[a])},${py(0.6)} ${px(xs[b])},${py(0.6)} ${px(xs[b])},${py(0)}`} fill="none" stroke={NEUTRAL} strokeWidth={2} />
        <Label x={(px(xs[a]) + px(xs[b])) / 2 + 6} y={py(0.6) - 8} anchor="start" size={11} tone={AMBER}>tie</Label>
      </g>)}
      <polyline points={`${px(0.3)},${py(0.6)} ${px(0.3)},${py(1.4)} ${px(2.3)},${py(1.4)} ${px(2.3)},${py(0.6)}`} fill="none" stroke={NEUTRAL} strokeWidth={2} />
      <Label x={px(1.3) + 8} y={py(1.4) - 10} anchor="start" size={11} tone={AMBER}>tie: either survivor is valid</Label>
      <line x1={px(1.3)} y1={py(1.4)} x2={px(1.3)} y2={py(1.7)} stroke={NEUTRAL} strokeWidth={2} />
      {xs.map((v, i) => <g key={i}><Dot x={px(v)} y={py(0)} r={5} /><Label x={px(v)} y={py(0) + 20} size={11}>{fmt(v, 1)}</Label></g>)}
      <Label x={20} y={268} anchor="start" size={12} tone={MUTED}>H₀ bars</Label>
      {[[0.6, '[0, 0.6)'], [0.6, '[0, 0.6)'], [1.4, '[0, 1.4)'], [Infinity, '[0, ∞)']].map(([d, t], i) => {
        const bx = v => 90 + v / 1.8 * 200;
        const y = 262 + i * 18;
        return <g key={i}>
          <line x1={bx(0)} y1={y} x2={d === Infinity ? bx(1.8) : bx(d)} y2={y} stroke={NEUTRAL} strokeWidth={4} />
          <Label x={d === Infinity ? bx(1.8) + 6 : bx(d) + 6} y={y + 4} anchor="start" size={11}>{t}</Label>
        </g>;
      })}
    </Panel>
  </Fig>;
}

// T15 — anatomy of a diagram matching.
export function MatchingAnatomyDrawing() {
  // Axes zoomed to [0.5, 4.4] so the 0.2 neighbourhood is legible; the diagonal stays visible.
  const lo = 0.5;
  const s = v => 50 + (v - lo) / 3.9 * 270;
  const y = v => 300 - (v - lo) / 3.9 * 270;
  const A = [1, 4];
  const B = [1.2, 3.8];
  const lone = [2.5, 3];
  const mid = (lone[0] + lone[1]) / 2;
  return <Fig id="T15" label="Diagram A in amber and diagram B dashed: one matched pair with its L-infinity square of side 0.2, one unmatched point sent to the diagonal at cost 0.25"
    caption={<>Filled amber triangles are diagram A, hollow dashed triangles diagram B (both H₁); the axes start at 0.5 to enlarge the region of interest. Matching (1, 4) with (1.2, 3.8) costs max(|1 − 1.2|, |4 − 3.8|) = 0.2: B lies on the boundary of the dashed L∞ square of half-width 0.2 around A’s point. A’s point (2.5, 3) has no partner; it goes to the nearest diagonal point, the midpoint (2.75, 2.75), at cost (d − b)/2 = 0.25.</>}>
    <Panel label="Matching anatomy in a persistence diagram" viewBox="0 0 352 336">
      <line x1={s(lo)} y1={y(lo)} x2={s(4.4)} y2={y(lo)} stroke={MUTED} />
      <line x1={s(lo)} y1={y(lo)} x2={s(lo)} y2={y(4.4)} stroke={MUTED} />
      <line x1={s(lo)} y1={y(lo)} x2={s(4.3)} y2={y(4.3)} stroke={MUTED} strokeDasharray="5 4" />
      {[1, 2, 3, 4].map(t => <g key={t}><Label x={s(t)} y={y(lo) + 18} size={11}>{t}</Label>
        <Label x={s(lo) - 8} y={y(t) + 4} anchor="end" size={11}>{t}</Label></g>)}
      <Label x={s(2.45)} y={y(lo) + 32} size={12} tone={MUTED}>birth</Label>
      <Label x={20} y={y(2.45)} size={12} tone={MUTED} anchor="start">d</Label>
      <rect x={s(A[0] - 0.2)} y={y(A[1] + 0.2)} width={s(lo + 0.4) - s(lo)} height={y(lo) - y(lo + 0.4)} fill="none" stroke={AMBER} strokeOpacity={0.7} strokeDasharray="3 3" />
      <line x1={s(A[0])} y1={y(A[1])} x2={s(B[0])} y2={y(B[1])} stroke={AMBER} strokeWidth={2} />
      <Marker dimension={1} x={s(A[0])} y={y(A[1])} size={6} fill={AMBER} />
      <Marker dimension={1} x={s(B[0])} y={y(B[1])} size={7} fill="none" stroke={CYAN} dashed />
      <Label x={s(A[0]) + 12} y={y(A[1]) - 10} anchor="start" size={12} tone={AMBER}>(1, 4)</Label>
      <Label x={s(B[0]) + 16} y={y(B[1]) + 6} anchor="start" size={12} tone={CYAN}>(1.2, 3.8)</Label>
      <Label x={s(A[0]) - 6} y={y(A[1] - 0.2) + 18} size={12} tone={AMBER}>cost 0.2</Label>
      <line x1={s(lone[0])} y1={y(lone[1])} x2={s(mid)} y2={y(mid)} stroke={AMBER} strokeWidth={2} strokeDasharray="4 3" />
      <Marker dimension={1} x={s(lone[0])} y={y(lone[1])} size={6} fill={AMBER} />
      <Dot x={s(mid)} y={y(mid)} r={3.5} fill={INK} />
      <Label x={s(lone[0]) - 12} y={y(lone[1]) - 10} anchor="end" size={12} tone={AMBER}>(2.5, 3)</Label>
      <Label x={s(mid) + 10} y={y(mid) + 20} anchor="start" size={12}>(d − b)/2 = 0.25</Label>
    </Panel>
  </Fig>;
}

// T16 — the interleaving ladder.
export function InterleavingDrawing() {
  const xs = [56, 176, 296];
  const top = 46;
  const bottom = 166;
  const names = ['ε', 'ε + η', 'ε + 2η'];
  const box = (x, y, text, tone, dashed) => <g>
    <rect x={x - 46} y={y - 20} width={92} height={38} rx={5} fill="none" stroke={tone} strokeWidth={1.8} strokeDasharray={dashed ? '5 4' : undefined} />
    <Label x={x} y={y + 3} size={15} tone={tone}>{text}</Label>
  </g>;
  return <Fig id="T16" label="Two rows of nested complexes, Kᶠ and Kᵍ, joined by slanted shift arrows of size η"
    caption={<>Top row: the f-filtration; bottom row (dashed): the g-filtration on the same complex. Horizontal arrows are ordinary inclusions. If every cell’s entry values differ by at most η, a cell present in K<sup>f</sup><sub>ε</sub> is present in K<sup>g</sup><sub>ε+η</sub>, and back again: the slanted arrows. Going down and up returns you two steps along the row, matching its inclusion. That compatible ladder is an <em>interleaving</em>, and the stability theorem turns it into d<sub>B</sub> ≤ η.</>}>
    <Panel label="Interleaving ladder between two filtrations" viewBox="0 0 352 214">
      {xs.map((x, i) => <g key={i}>
        {box(x, top, <>K<tspan dy={-6} fontSize={12.5}>f</tspan><tspan dy={10} fontSize={12.5}>{names[i]}</tspan></>, NEUTRAL, false)}
        {box(x, bottom, <>K<tspan dy={-6} fontSize={12.5}>g</tspan><tspan dy={10} fontSize={12.5}>{names[i]}</tspan></>, CYAN, true)}
      </g>)}
      {[0, 1].map(i => <g key={i}>
        <Arrow x1={xs[i] + 48} y1={top} x2={xs[i + 1] - 50} y2={top} tone={MUTED} />
        <Arrow x1={xs[i] + 48} y1={bottom} x2={xs[i + 1] - 50} y2={bottom} tone={MUTED} />
      </g>)}
      <Arrow x1={xs[0] + 20} y1={top + 20} x2={xs[1] - 20} y2={bottom - 22} tone={AMBER} />
      <Arrow x1={xs[1] + 20} y1={bottom - 22} x2={xs[2] - 20} y2={top + 20} tone={AMBER} />
      <Arrow x1={xs[0] + 20} y1={bottom - 22} x2={xs[1] - 20} y2={top + 20} tone={CYAN} dashed />
      <Label x={176} y={108} size={12} tone={AMBER}>shift by η</Label>
      <Label x={176} y={206} size={12} tone={MUTED}>|f(σ) − g(σ)| ≤ η for every cell σ</Label>
    </Panel>
  </Fig>;
}

// T17 — one far outlier adds a long H0 bar.
export function OutlierDrawing() {
  const pts = [...SQUARE, [11, 0]];
  const m = frame(pts, { x0: 20, y0: 18, width: 312, height: 100, pad: 0.06 });
  const far = Math.sqrt(101);
  const bx = v => 40 + v / 11 * 260;
  const square = [[0, 2], [0, 2], [0, 2]];
  const withOutlier = [[0, 2], [0, 2], [0, 2], [0, far]];
  return <Fig id="T17" label="The square plus one far point at (11, 0) adds an H0 bar [0, √101), so the bottleneck distance is √101/2"
    caption={<>Adding one point at (11, 0) leaves H₁ unchanged at [2, 2√2), but the point stays a separate component until ε reaches its distance to (1, −1), √101 ≈ 10.05. That new H₀ bar [0, √101) has no partner in the square’s diagram, so the cheapest matching sends it to the diagonal: the bottleneck distance is exactly √101/2 ≈ 5.02. One point among five is enough; there is no small displacement to appeal to.</>}>
    <Panel label="Square with one far outlier, and the two H0 barcodes" viewBox="0 0 352 262">
      <line x1={m.x(1)} y1={m.y(-1)} x2={m.x(11)} y2={m.y(0)} stroke={AMBER} strokeDasharray="4 4" />
      <Label x={m.x(6)} y={m.y(-0.5) + 20} size={12} tone={AMBER}>√101 ≈ 10.05</Label>
      {pts.map((p, i) => <Dot key={i} x={m.x(p[0])} y={m.y(p[1])} r={i === 4 ? 6 : 4.5} fill={i === 4 ? AMBER : NEUTRAL} />)}
      <Label x={m.x(11)} y={m.y(0) - 12} size={12} tone={AMBER}>(11, 0)</Label>
      <Label x={20} y={140} anchor="start" size={12} tone={MUTED}>H₀ without the outlier (finite bars)</Label>
      {square.map(([b, d], i) => <line key={i} x1={bx(b)} y1={152 + i * 10} x2={bx(d)} y2={152 + i * 10} stroke={NEUTRAL} strokeWidth={4} />)}
      <Label x={20} y={196} anchor="start" size={12} tone={MUTED}>H₀ with it</Label>
      {withOutlier.map(([b, d], i) => <line key={i} x1={bx(b)} y1={208 + i * 10} x2={bx(d)} y2={208 + i * 10} stroke={i === 3 ? AMBER : NEUTRAL} strokeWidth={4} />)}
      <Label x={bx(far) - 4} y={256} anchor="end" size={14} tone={AMBER}>[0, √101): d<tspan dy={3} fontSize={12.5}>B</tspan><tspan dy={-3}> = √101/2 ≈ 5.02</tspan></Label>
    </Panel>
  </Fig>;
}

// T17b — the same five points under ordinary Rips and under DTM-Rips (k = 2), on one ε axis.
// Bars are the recorded GUDHI 3.13.0 output of public/learn-assets/topology-tda/outlier_dtm.py (outlierOutput).
export function DtmBarsDrawing() {
  const end = 19;
  const bx = v => 44 + Math.min(v, end) / end * 270;
  const rows = [
    { group: 'Ordinary Rips', y: 40, bars: [
      { b: 0, d: 2, n: 3 }, { b: 0, d: Math.sqrt(101), outlier: true, text: 'outlier: lifetime 10.05' }, { b: 0, d: Infinity }, { b: 2, d: SQRT8, h1: true }] },
    { group: 'DTM-Rips, k = 2', y: 132, bars: [
      { b: SQRT8, d: 4.82843, n: 3 }, { b: 14.2127, d: 18.5704, outlier: true, text: 'outlier: lifetime 4.36', left: true }, { b: SQRT8, d: Infinity },
      { b: 4.82843, d: 5.65685, h1: true }] },
  ];
  return <Fig id="T17b" label="Barcodes of the square plus (11, 0) under ordinary Rips and under DTM-Rips with k = 2 on one epsilon axis: the outlier's H0 bar shrinks from lifetime 10.05 to 4.36 but remains"
    caption={<>Same five points, two filtrations, one ε axis. Top, ordinary Rips: the three tied H₀ bars [0, 2) are drawn once and marked ×3, the outlier’s bar [0, √101) is amber, and the square’s loop (triangle) is [2, 2√2). Bottom, DTM-Rips with k = 2: each vertex now enters at its own distance-to-measure value, so the square’s bars start at 2.83 and its loop moves to [4.83, 5.66). The outlier enters late, at 14.21, and its bar lasts 4.36 instead of 10.05: shorter, but still there.</>}>
    <Panel label="Ordinary Rips and DTM-Rips barcodes for the square with one far outlier" viewBox="0 0 352 232">
      {rows.map(row => <g key={row.group}>
        <Label x={8} y={row.y - 16} anchor="start" size={12} tone={MUTED}>{row.group}</Label>
        {row.bars.map((bar, i) => {
          const y = row.y + i * 18;
          const x2 = bar.d === Infinity ? bx(end) : bx(bar.d);
          return <g key={i}>
            <Label x={8} y={y + 4} anchor="start" size={11} tone={MUTED}>{bar.h1 ? 'H₁' : 'H₀'}</Label>
            <line x1={bx(bar.b)} y1={y} x2={x2} y2={y} stroke={bar.outlier ? AMBER : NEUTRAL} strokeOpacity={bar.outlier ? 1 : 0.8} strokeWidth={5} />
            <Marker dimension={bar.h1 ? 1 : 0} x={bx(bar.b)} y={y} size={3.5} fill={bar.outlier ? AMBER : NEUTRAL} />
            {bar.n && <Label x={x2 + 6} y={y + 4} anchor="start" size={12}>{`×${bar.n}`}</Label>}
            {bar.d === Infinity && <Label x={x2 + 6} y={y + 4} anchor="start" size={12}>∞</Label>}
            {bar.text && <Label x={bar.left ? bx(bar.b) - 8 : x2 + 6} y={y + 4} anchor={bar.left ? 'end' : 'start'} size={12} tone={AMBER}>{bar.text}</Label>}
          </g>;
        })}
      </g>)}
      <Axis x0={bx(0)} x1={bx(end)} y={210} ticks={[0, 5, 10, 15]} scale={bx} label="" />
      <Label x={bx(end)} y={226} anchor="end" size={12} tone={MUTED} italic>ε</Label>
    </Panel>
  </Fig>;
}

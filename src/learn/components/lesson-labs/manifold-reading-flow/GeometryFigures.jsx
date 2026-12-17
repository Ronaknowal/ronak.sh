import React from 'react';
import { Drawing, Plot, Line, Matrix, Bars, Table, Digit, hues, number } from './ManifoldDrawing.jsx';
import { GraphView, SavedMapView, RecipeView, EnergyView } from './ManifoldInvestigations.jsx';
import { ids, uPoints, radiusGraph, shortestPath, fixedP, studentState, initialY, auditQuery } from './manifold-models.mjs';
import { digitRows, savedLayouts, layoutNames, layoutLabel, sourceRow, sourceIdScores } from './manifold-data.js';
import { DimensionedArray, DirectedLine, IdentityRulers, RankLadders, EncoderLayers, LengthResidual, FilledTetrahedron, RecordTrace, AffineOffsets, MappedExtrapolation } from './ManifoldObjects.jsx';
import { sheetPoint, sheetTangents, orthographic, residualObjects, recipeObjects, patchObjects, ripsSquare } from './manifold-geometry.mjs';
import { SupervisedTrainingBranch, ReferenceApiBranch, GridConvolution } from './ManifoldOperationObjects.jsx';
import { NullSignals, HeightStencil, TrainingStateFlow } from './NativeReadingObjects.jsx';
export function RecordAnatomy() {
  const row = sourceRow(30);
  return <Drawing caption="One real observation retains source ID 30 through all 64 measured cells and its two saved PCA projection coordinates.">
  <RecordTrace row={row} mapped={savedLayouts.pca.coordinates[digitRows.findIndex(r => r[0] === 30)]} />
  <Table caption="All 64 features of source 30: raw and normalized" headers={['feature a', 'row,col', 'count', 'count/16']} rows={row.slice(2).map((v, i) => [i, `${Math.floor(i / 8)},${i % 8}`, v, number(v / 16)])} />
</Drawing>;
}
export function FirstNeighborhood() {
  return <SavedMapView sourceId={30} k={10} layout="pca" />;
}
export function ProjectionVersusLayout() {
  return <Drawing caption="Constructed A/B/C: a shared linear ruler versus coordinates jointly chosen to keep graph relations.">
  <Plot points={[{
      x: -2,
      y: 0,
      id: 'A'
    }, {
      x: 0,
      y: 1,
      id: 'B'
    }, {
      x: 2,
      y: 0,
      id: 'C'
    }, {
      x: 0,
      y: 1 / 3,
      id: 'mean',
      color: '#fff'
    }]} arrows={[[-2, 0, -2, 1 / 3], [0, 1, 0, 1 / 3], [2, 0, 2, 1 / 3]]} caption="Perpendicular feet onto horizontal PCA ruler y=1/3" domain={[-3, 3, -2, 2]}>
    {({
        x,
        y
      }) => <><line x1={x(-3)} x2={x(3)} y1={y(1 / 3)} y2={y(1 / 3)} stroke={hues[1]} /><line x1={x(0)} x2={x(0)} y1={y(-2)} y2={y(2)} stroke={hues[2]} /></>}
  </Plot>
  <Plot points={[{
      x: -1,
      y: .4,
      id: 'A'
    }, {
      x: 0,
      y: -.7,
      id: 'B'
    }, {
      x: 1,
      y: .5,
      id: 'C'
    }]} edges={[[0, 1], [1, 2]]} caption="Constructed joint graph layout; no projection ruler and no inverse" />
  <Table caption="Whitening changes the ruler" headers={['candidate', 'ordinary distance', 'whitened distance, λ=(9, 1)']} rows={[['B=(2, 0)', 2, '2/3 (now nearer)'], ['C=(0, 1)', '1 (nearer)', 1], ['zero kept eigenvalue', '—', 'cannot divide by zero: choose a policy']]} />
</Drawing>;
}
export function RolledSheet() {
  const grid = Array.from({
    length: 37
  }, (_, i) => 3 * Math.PI * i / 36);
  const points = grid.flatMap(u => [-1, 0, 1].map(v => {
    const [x, y] = orthographic(sheetPoint(u, v));
    return {
      x,
      y,
      label: false
    };
  }));
  const edges = grid.flatMap((_, i) => [0, 1, 2].flatMap(j => [...(i < grid.length - 1 ? [[i * 3 + j, (i + 1) * 3 + j]] : []), ...(j < 2 ? [[i * 3 + j, i * 3 + j + 1]] : [])]));
  const endpoints = [orthographic(sheetPoint(Math.PI, 0)), orthographic(sheetPoint(3 * Math.PI, 0))];
  const tangents = sheetTangents(Math.PI).map(orthographic);
  const patch = [11 * 3, 13 * 3, 13 * 3 + 2, 11 * 3 + 2].map(i => points[i]);
  return <Drawing caption="Declared rolled sheet F(u,v); orthographic display is schematic, not a planar distance measurement.">
  <Plot points={[...points, ...endpoints.map(([x, y], i) => ({
      x,
      y,
      id: i ? '3π' : 'π',
      selected: true
    }))]} edges={[...edges, [points.length, points.length + 1, 0, 'missing']]} path={Array.from({
      length: 25
    }, (_, i) => (i + 12) * 3 + 1)} arrows={tangents.map(([dx, dy], i) => [endpoints[0][0], endpoints[0][1], endpoints[0][0] + .4 * dx, endpoints[0][1] + .4 * dy, hues[i + 1]])} caption="Ambient 3: amber surface route, dashed through-air chord, blue/pink local tangent arrows">
    {({
        x,
        y
      }) => <polygon points={patch.map(p => `${x(p.x)},${y(p.y)}`).join(' ')} fill={hues[1]} fillOpacity=".2" stroke={hues[1]} strokeWidth="2" />}
  </Plot>
  <Plot points={[{
      x: Math.PI,
      y: 0,
      id: 'patch', dx:-60, dy: 32
    }, {
      x: Math.PI + .4,
      y: 0,
      id: 'u'
    }, {
      x: Math.PI,
      y: .4,
      id: 'v'
    }]} arrows={[[Math.PI, 0, Math.PI + .4, 0, hues[1]], [Math.PI, 0, Math.PI, .4, hues[2]]]} domain={[Math.PI - .7, Math.PI + .7, -1.25, 1.25]} caption="Intrinsic 2 local(u,v) patch with tangent directions">
    {({
        x,
        y
      }) => <><rect x={x(Math.PI - Math.PI / 12)} y={y(1)} width={x(Math.PI + Math.PI / 12) - x(Math.PI - Math.PI / 12)} height={y(-1) - y(1)} stroke={hues[1]} fill="none" /><path d={`M${x(Math.PI)} ${y(0)}l-25 20`} fill="none" stroke={hues[0]}/></>}
  </Plot>
  <Table caption="Joined sheet and patch coordinates" headers={['selected point', 'u,v', 'ambient x,y,z']} rows={[['first turn', 'π,0', sheetPoint(Math.PI, 0).map(v => number(v)).join(', ')], ['next turn', '3π,0', sheetPoint(3 * Math.PI, 0).map(v => number(v)).join(', ')], ['highlighted patch', 'u=π±π/12, v∈[−1, 1]', 'two local tangent directions; not global isometry']]} />
</Drawing>;
}
export function UGraphRelaxation() {
  return <GraphView traceCount={3} showRouteAnnotations />;
}
export function ConnectivityShortcuts() {
  return <><div className="manifold-sequence">
  {[.75, 1, 1.5, 2].map(radius => <GraphView key={radius} radius={radius} />)}
</div><Drawing caption="Separate constructed noisy bridge: this point is never inserted into the seven-node source.">
  <Plot points={[{
        x: 0,
        y: 0,
        id: 'left'
      }, {
        x: .9,
        y: 0,
        id: 'noise'
      }, {
        x: 1.8,
        y: 0,
        id: 'right'
      }]} edges={[[0, 1], [1, 2]]} caption="Radius 1 can connect through a spurious observation" />
</Drawing></>;
}
export function PreservationQuestions() {
  const q = studentState(initialY).q[0][1];
  return <div className="manifold-sequence">
  <Drawing caption="PCA carries shared linear readings; the perpendicular foot supplies the coordinate.">
    <Plot points={[{
        x: 0,
        y: 1,
        id: 'A'
      }, {
        x: 0,
        y: 0,
        id: 'foot'
      }]} arrows={[[0, 1, 0, 0]]} caption="Projection onto horizontal ruler">
      {({
          x,
          y
        }) => <line x1={x(-.5)} x2={x(.5)} y1={y(0)} y2={y(0)} stroke={hues[1]} strokeWidth="2" />}
    </Plot>
  </Drawing>
  <p>PCA reads the same horizontal ruler for every row: A's perpendicular foot has coordinate 0. The shared linear ruler is the carried object.</p>
  <Drawing caption="MDS carries pair lengths into centered coordinate products; §9 opens this operation.">
    <Line values={[0, 2, 5]} labels={['A', 'B', 'C']} caption="AB = 2, BC = 3, AC = 5 → centered AB product 7/9" />
  </Drawing>
  <p>MDS starts with measured pair lengths 2, 3, 5. Subtracting the common center gives coordinates −7/3, −1/3, 8/3, so A's coordinate times B's is 7/9. §9 derives this centered product table, called a Gram matrix, directly from pair lengths.</p>
  <Drawing caption="Isomap carries a weighted route length, not the through-air chord.">
    <Plot points={uPoints.map(([x, y], i) => ({
        x,
        y,
        id: ids[i]
      }))} edges={radiusGraph().edges} path={[0, 1, 2, 3, 4, 5, 6]} caption="A→G graph route 6" />
  </Drawing>
  <p>Isomap sums six admitted unit edges from A to G. The carried distance is 6 along this weighted route, while the through-air AG chord is 2.</p>
  <Drawing caption="LLE carries a weighted-neighbor recipe whose weights sum 1; §9 develops it.">
    <Line values={[0, 2, 6]} labels={['L(2/3)', 'i', 'R(1/3)']} caption="Mapped recipe: 0·2/3+6·1/3=2" />
  </Drawing>
  <p>LLE carries weights 2/3 and 1/3, whose sum is 1. Applying the same recipe to mapped endpoints 0 and 6 reconstructs query 2. These are reconstruction coefficients; §9 explains why the name affine permits negative weights too.</p>
  <Drawing caption="t-SNE compares a fixed input pair mass with a map pair mass; §§4–5 build both.">
    <Plot points={[{
        x: 0,
        y: 0,
        id: 'A'
      }, {
        x: 1,
        y: 0,
        id: 'B'
      }]} caption="Input target AB mass .157500626245; same reverse-pair mass">
      {({
          x,
          y
        }) => <><line x1={x(0)} x2={x(1)} y1={y(0)} y2={y(0)} stroke={hues[1]} strokeWidth={2 + 20 * fixedP[0][1]} /><text x={x(.5)} y={y(0) + 28} textAnchor="middle">input AB {number(fixedP[0][1])}</text></>}
    </Plot>
    <Plot points={initialY.map((x, i) => ({
        x,
        y: 0,
        id: ids[i]
      }))} caption="Map pair AB shares the denominator with all six unordered pairs">
      {({
          x,
          y
        }) => <><line x1={x(initialY[0])} x2={x(initialY[1])} y1={y(0)} y2={y(0)} stroke={hues[2]} strokeWidth={2 + 20 * q} /><text x={x(-1)} y={y(0) + 28} textAnchor="middle">map AB {number(q)}</text></>}
    </Plot>
  </Drawing>
  <p>t-SNE keeps the input target mass fixed and changes the map mass by moving points. §4 names the ordered input table P; §5 builds the Student map table Q and its common denominator. Both highlighted widths use 2+20 times their mass; every nonself pair competes in the map normalization.</p>
  <Drawing caption="UMAP carries directed local support into a fuzzy union and map membership.">
    <Plot points={[{
        x: 0,
        y: 0,
        id: 'i'
      }, {
        x: 2,
        y: 0,
        id: 'j'
    }]} arrows={[[0, .2, 2, .2, hues[1]], [2, -.2, 0, -.2, hues[2]]]} caption="Input distance 2; opposite row strengths .5/.25">{({x,y})=><><text x={x(1)} y={y(.2)-20} textAnchor="middle" fill={hues[1]}>i→j .5</text><text x={x(1)} y={y(-.2)+32} textAnchor="middle" fill={hues[2]}>j→i .25</text></>}</Plot>
    <Plot points={[{
        x: 0,
        y: 0,
        id: 'i'
      }, {
        x: 1,
        y: 0,
        id: 'j'
      }]} caption="Map separation 1: teaching membership ν=.5">
      {({
          x,
          y
        }) => <><line x1={x(0)} x2={x(1)} y1={y(0)} y2={y(0)} stroke={hues[0]} strokeWidth="7" /><text x={x(.5)} y={y(0) + 28} textAnchor="middle">target union .625; ν .5</text></>}
    </Plot>
  </Drawing>
  <p>UMAP combines directed strengths .5 and .25 into union .625. For the declared a=b=1 map curve, separation 1 gives membership .5; the input edge and map edge are different objects.</p>
</div>;
}
export function DirectedNeighbors() {
  return <Drawing caption="Complete directed k1 neighborhoods on exact coordinate rulers; every ID remains joined across the two states.">
  <DirectedLine values={[0, 1, 3, 7]} labels={['A', 'B', 'C', 'D']} targets={[1, 0, 1, 2]} separateLabelTiers caption="Input line: A→B, B→A, C→B, D→C." />
  <DirectedLine values={[0, 5, 1, 11]} labels={['A', 'B', 'C', 'D']} targets={[2, 2, 0, 1]} separateLabelTiers caption="Map line: A→C, B→C, C→A, D→B." />
  <IdentityRulers input={[0, 1, 3, 7]} mapped={[0, 5, 1, 11]} labels={['A', 'B', 'C', 'D']} />
  <Table caption="Every directed edge and rank penalty" headers={['query', 'input edge length', 'map edge length', 'intruder input rank', 'omission map rank']} rows={[['A', 'AB = 1', 'AC = 1', 2, 2], ['B', 'BA = 1', 'BC = 4', 2, 2], ['C', 'CB = 2', 'CA = 1', 2, 2], ['D', 'DC = 4', 'DB = 6', 2, 2]]} />
  <p>All four selected input neighbors disappear, so R1=0. Every intrusion and omission has rank 2 in the opposite geometry; T1=C1=.5 for this fixture.</p>
</Drawing>;
}
export function RankBeforeScore() {
  return <Drawing caption="Separate rank ladders establish the penalties before any collection score.">
  <RankLadders />
  <Table caption="All four query contributions" headers={['query', 'common count', 'intrusion penalty', 'omission penalty']} rows={[['A', 0, '2−1=1', '2−1=1'], ['B', 0, '2−1=1', '2−1=1'], ['C', 0, '2−1=1', '2−1=1'], ['D', 0, '2−1=1', '2−1=1']]} />
  <Table caption="Complete normalization and domains" headers={['object', 'calculation']} rows={[['retention', '0 common / 4 = 0'], ['T₁', '1 − [2/(4·1·(8−3−1))]·4 = .5'], ['C₁', 'reverse ranks; same result .5 for this fixture'], ['rank-penalty normalizer', '2/[nk(2n−3k−1)] = 1/8 for n = 4, k = 1'], ['valid domain', '1 ≤ k < n/2; exclude self; ties by source ID'], ['library T and C', 'the library breaks ties its own way; its scores are labelled separately']]} />
</Drawing>;
}
// Small multiples: the same source 30 and its ten input neighbors in five saved maps.
export function SavedLayoutsScores() {
  const query = digitRows.findIndex(r => r[0] === 30);
  const names = ['pca', 'tsne-p5-s7', 'tsne-p30-s7', 'tsne-p80-s7', 'umap-n15-d01-s7'];
  return <><Drawing caption="The same 300 source IDs in five saved maps. Amber marks source 30. Each map is followed by an enlarged box around it. Its ten nearest records in the 64 input features are the same ten in every box: a neutral ring marks one that stays among source 30's ten nearest in that map, and a pink dashed ring marks one that does not. Within each map both axis scales match; distances between maps mean nothing.">
  {names.map(name => {
      const coordinates = savedLayouts[name].coordinates;
      const audit = auditQuery(digitRows, coordinates, 30, 10), kept = new Set(audit.common);
      // Zoom box: source 30 and its ten input neighbors, padded so their rings stay apart.
      const members = [query, ...audit.input.map(row => row.i)].map(i => coordinates[i]);
      const xs = members.map(p => p[0]), ys = members.map(p => p[1]);
      const pad = .15 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1e-6);
      const zoom = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
      const within = ([x, y]) => x >= zoom[0] && x <= zoom[1] && y >= zoom[2] && y <= zoom[3];
      return <div key={name} className="manifold-overview-panel"><Plot fit points={coordinates.map(([x, y], i) => ({
          x,
          y,
          id: digitRows[i][0],
          label: false,
          color: i === query ? hues[0] : '#6f747c'
        }))} caption={`${layoutLabel(name)}: whole map; the dashed box is enlarged below`}>
        {({ x, y }) => <rect x={x(zoom[0])} y={y(zoom[3])} width={Math.max(2, x(zoom[1]) - x(zoom[0]))} height={Math.max(2, y(zoom[2]) - y(zoom[3]))} fill="none" stroke={hues[0]} strokeWidth="1.5" strokeDasharray="4 3" />}
      </Plot><Plot fit domain={zoom} points={coordinates.flatMap(([x, y], i) => within([x, y]) ? [{
          x,
          y,
          id: digitRows[i][0],
          label: false,
          color: i === query ? hues[0] : '#6f747c'
        }] : [])} caption={`Enlarged: ${audit.common.length} of 10 input neighbors kept among source 30's ten map neighbors`}>
        {({ x, y }) => <g>{audit.input.map(row => <circle key={row.id} cx={x(coordinates[row.i][0])} cy={y(coordinates[row.i][1])} r="6" fill="none" stroke={kept.has(row.id) ? '#e0e2e7' : hues[2]} strokeWidth="2" strokeDasharray={kept.has(row.id) ? undefined : '3 2'} />)}<circle cx={x(coordinates[query][0])} cy={y(coordinates[query][1])} r="6" fill={hues[0]} stroke="#fff3d4" strokeWidth="2" /></g>}
      </Plot></div>;
    })}
</Drawing><Table caption="Collection scores from the library's ranking: 10 maps × 3 audit sizes" headers={['saved map', 'k', 'R', 'T', 'C']} rows={layoutNames.flatMap(name => [5, 10, 20].map(k => {
      const m = savedLayouts[name].metrics[k];
      return [layoutLabel(name), k, number(m.retention, 9), number(m.trustworthiness, 9), number(m.continuity, 9)];
    }))} /><Table caption="The same collection scores at k = 10 with ties broken by source ID" headers={['saved map', 'k', 'R', 'T', 'C']} rows={Object.entries(sourceIdScores).map(([name, m]) => [layoutLabel(name), m.k, number(m.retention, 9), number(m.trustworthiness, 9), number(m.continuity, 9)])} /><p>The source-ID scores come from the audit program in §3 and exist for these three maps. The library scores above cover every map and audit size, and the investigation below recomputes local neighbor lists for any of them.</p></>;
}
export function LocalReversal() {
  return <><SavedMapView sourceId={30} layout="pca" /><SavedMapView sourceId={30} layout="tsne-p30-s7" /></>;
}
export function SeedNullAndChange() {
  return <><Drawing caption="With PCA initialization, seeds 7 and 19 give identical maps at all three perplexities; no jitter is added.">
  {[5, 30, 80].map(p => <div key={p}>
    <Plot points={savedLayouts[`tsne-p${p}-s7`].coordinates.map(([x, y], i) => ({
          x,
          y,
          id: digitRows[i][0],
          label: false,
          color: hues[1]
        }))} caption={`Perplexity ${p}: seed 7 and seed 19 give exactly equal saved coordinates`} />
    <p>Seed 7 and seed 19 coordinates identical: {JSON.stringify(savedLayouts[`tsne-p${p}-s7`].coordinates) === JSON.stringify(savedLayouts[`tsne-p${p}-s19`].coordinates) ? 'yes' : 'no'}</p>
  </div>)}
</Drawing><Drawing caption="With random initialization at perplexity 30, the two seeds give different maps; their collection retention at k = 10 is .772000 and .769667.">
  {[7, 19].map(seed => <Plot key={seed} points={savedLayouts[`tsne-p30-random-s${seed}`].coordinates.map(([x, y], i) => ({
        x,
        y,
        id: digitRows[i][0],
        label: false,
        color: hues[seed === 7 ? 1 : 2]
      }))} caption={`Random initialization, seed ${seed}`} />)}
</Drawing></>;
}
export function TrainOnlyState() {
  return <Drawing caption="The 300 measured rows are split 225/75 before fitting. The arrays are drawn with their exact dimensions and symbolic entries.">
  <TrainingStateFlow />
  <Bars values={[73, 73, 71]} labels={['pixels → 5-NN', 'PCA 10 → 5-NN', 'UMAP 10 → 5-NN']} max={75} caption="Correct validation predictions out of 75" />
  <p>Train 5-NN on 225 training representations; send 75 transformed validation rows to that same classifier. Two-coordinate inspection is separate from these ten-coordinate prediction routes. Validation is separate from an untouched final test.</p>
</Drawing>;
}
export function FixedReferenceRoutes() {
  return <Drawing caption="A projection operator, a fixed reference and a trained neural function are distinct fitted objects.">
  <DimensionedArray name="PCA V_q" rows={64} columns={2} entries={[['v₁₁', 'v₁₂'], ['v₂₁', 'v₂₂'], ['v₃₁', 'v₃₂']]} caption="Projection route: subtract fitted mean 64 from a new 1×64 row, then multiply by this 64×2 operator" />
  <Plot points={[{
      x: 0,
      y: 0,
      id: 'μ'
    }, {
      x: 1,
      y: 1,
      id: 'new x'
    }, {
      x: 1,
      y: 0,
      id: 'foot'
    }]} arrows={[[1, 1, 1, 0]]} domain={[-.5, 2.5, -.5, 2.5]} caption="Constructed projection foot onto a fitted horizontal ruler">
    {({
        x,
        y
      }) => <line x1={x(-.5)} x2={x(2.5)} y1={y(0)} y2={y(0)} stroke={hues[1]} strokeWidth="2" />}
  </Plot>
  <Plot points={[{
      x: 0,
      y: 0,
      id: 'L'
    }, {
      x: 1,
      y: 0,
      id: 'query'
    }, {
      x: 3,
      y: 0,
      id: 'R'
    }]} arrows={[[1, .2, 0, .2, hues[1]], [1, -.2, 3, -.2, hues[2]]]} caption="Reference input 0/3; query 1 searches both fixed neighbors" />
  <Line values={[0, 2, 6]} labels={['fixed L', 'query', 'fixed R']} caption="Fixed reference map 0/6: weights 2/3, 1/3 initialize query at 2" />
  <EncoderLayers />
  <ReferenceApiBranch />
  <SupervisedTrainingBranch />
  <Table caption="Operations and API branches" headers={['route', 'state / boundary']} rows={[['ordinary UMAP', 'search input neighbors → query memberships → reference-weighted initialization → optimize query against fixed reference'], ['openTSNE', 'fit → reference embedding → transform future; new points do not interact with each other'], ['supervised UMAP', 'training labels enter and alter the training graph'], ['parametric UMAP', 'fit neural weights, then evaluate a learned function on a new row'], ['sklearn TSNE', 'no general transform method'], ['densMAP', 'training-cache return differs from unsupported new-row transform']]} />
</Drawing>;
}
export function AllocationObjects() {
  return <Drawing caption="Allocation counts in decimal bytes, before additional arrays; no measured timing/process-memory claim.">
  <div className="manifold-allocation">
    <div>
      <span>Exact row buffer</span>
      <div className="manifold-buffer">d<sub>i,0</sub> | d<sub>i,1</sub> | … | d<sub>i,n−1</sub></div>
      <span>n scalars: O(n) workspace</span>
    </div>
    <div>
      <span>Full pair matrix</span>
      <div className="manifold-matrix-stripes">
        n columns
        <br />
        d<sub>0,0</sub> … d<sub>0,n−1</sub>
        <br />
        ⋮
        <br />
        d<sub>n−1,0</sub> … d<sub>n−1,n−1</sub>
      </div>
      <span>n rows: 8n² bytes</span>
    </div>
    <div>
      <span>Sparse graph</span>
      <div className="manifold-buffer">
        (source ID, neighbor ID, weight)
        <br />
        n × k edges
      </div>
      <span>O(nk), before later dense operations</span>
    </div>
    <div className="manifold-scene">
      <svg viewBox="0 0 360 230" role="img" aria-label="Avoided n by n by D offset tensor: stacked feature planes, dashed because this workspace is not allocated by the row-wise audit">
        {[36, 18, 0].map(offset => <g key={offset}>
          <rect x={50 + offset} y={65 - offset} width="220" height="110" fill="none" stroke={hues[2]} strokeDasharray="5 4" />
          <path d={`M${50 + offset} ${100 - offset} h220 M${120 + offset} ${65 - offset} v110 M${195 + offset} ${65 - offset} v110`} fill="none" stroke="#777" strokeDasharray="3 4" />
        </g>)}
        <path d="M50 185 v8 h220 v-8 M38 65 h-8 v110 h8 M280 65 l36 -36" fill="none" stroke={hues[0]} />
        <text x="160" y="220" textAnchor="middle">n columns · n rows · D feature planes</text>
        <text x="328" y="29" textAnchor="middle">D</text>
        <text x="180" y="18" textAnchor="middle">Avoided offset tensor: 8n²D bytes</text>
      </svg>
      <p>Dashed planes denote the extra feature dimension avoided by a row-wise exact distance calculation. Input and output storage are counted separately; a sparse graph does not prevent later dense matrices.</p>
    </div>
  </div>
  <Table caption="One dense float64 matrix" headers={['n', 'bytes', 'decimal storage']} rows={[['10,000', '800,000,000', '800 MB'], ['100,000', '80,000,000,000', '80 GB'], ['500,000', '2,000,000,000,000', '2 TB'], ['offset tensor', '8n²D', 'extra feature dimension D avoided by row-wise audit']]} />
</Drawing>;
}
export function ApproximationTargets() {
  const pts = [[0, 0], [0, 1], [1, 0], [1, 1], [4, 4], [4, 5], [5, 4], [5, 5]];
  return <Drawing caption="Three different approximation targets: input neighbors, map tree forces and map grid convolution.">
  <Plot points={pts.map(([x, y], i) => ({
      x,
      y,
      id: `ID ${i}`
    }))} edges={[[0, 1], [0, 2, 0, 'missing'], [0, 3, 0, 'new']]} caption="Constructed ANN proposal: missed 0–2, false 0–3" />
  <Plot points={pts.map(([x, y], i) => ({
      x,
      y,
      id: i
    }))} caption="True quadtree: root[0, 8]² → [4, 8]² → far[4, 6]²; mass 4, center (4.5, 4.5)" domain={[-.5, 8.5, -.5, 8.5]}>
    {({
        x,
        y
      }) => <>{[[0, 0, 8], [0, 0, 4], [4, 0, 4], [0, 4, 4], [4, 4, 4], [4, 4, 2], [6, 4, 2], [4, 6, 2], [6, 6, 2]].map(([a, b, size], i) => <rect key={i} x={x(a)} y={y(b + size)} width={size * (x(1) - x(0))} height={size * (x(1) - x(0))} fill="none" stroke={i === 5 ? hues[0] : '#666'} />)}<circle cx={x(4.5)} cy={y(4.5)} r="7" stroke={hues[0]} fill="none" /><text x={x(0)} y={y(0) + 18}>query ID 0</text><text x={x(5)} y={y(6) - 8} textAnchor="middle" fill={hues[0]}>mass 4</text></>}
  </Plot>
  <GridConvolution />
  <p>Grid charges → convolution of force-related quantities → interpolation back to query. PCA preprocessing changes representation; ANN changes graph proposals; tree/grid approximate map repulsion. Cells are spatial objects, not benchmark bars.</p>
</Drawing>;
}
export function CenteredGram() {
  const d = [[0, 2, 5], [2, 0, 3], [5, 3, 0]],
    b = [[49, 7, -56], [7, 1, -8], [-56, -8, 64]].map(r => r.map(v => v / 9));
  return <Drawing caption="Measurements precede double-centering; AB follows an actual table entry into a coordinate product.">
  <Line values={[0, 2, 5]} labels={['A', 'B', 'C']} caption="Pair lengths 2, 3, 5" />
  <Matrix values={d.map(r => r.map(v => v * v))} labels={['A', 'B', 'C']} caption="Squared-distance table; row means 29/3, 13/3, 34/3; grand 76/9" />
  <Matrix values={b} labels={['A', 'B', 'C']} caption="B = −½ J D² J; entry AB = −.5 (4 − 29/3 − 13/3 + 76/9) = 7/9" />
  <Line values={[-7 / 3, -1 / 3, 8 / 3]} labels={['A', 'B', 'C']} caption="Centered coordinates; product A·B=7/9" />
</Drawing>;
}
export function StrainStressDisparities() {
  const residual = residualObjects();
  return <Drawing caption="Gram-entry strain, length-residual stress and monotone disparities operate on different objects.">
  <Bars values={[38 / 3, 0, 0]} labels={['positive eigenvalue', 'zero mode', 'zero mode']} max={13} caption="Euclidean line Gram spectrum" />
  <Line values={[-7, -1, 8].map(v => v / Math.sqrt(114))} labels={['A', 'B', 'C']} caption="Entries of the unit eigenvector (−7, −1, 8)/√114 for A, B and C, before the stretch" />
  <Line values={[-7 / 3, -1 / 3, 8 / 3]} labels={['A', 'B', 'C']} caption="Stretch the kept eigenvector by √(38/3) to recover the centered line" />
  <Matrix values={[[49 / 9, 7 / 9], [7 / 9, 1 / 9]]} labels={['A', 'B']} caption="Target Gram submatrix B from the three-point line above" />
  <Matrix values={[[1, 0], [0, 0]]} labels={['A', 'B']} caption="Constructed candidate YYᵀ with A at −1 and B at 0; no library fit" />
  <Table caption="One traced Gram-entry residual" headers={['target AB', 'candidate AB', 'residual', 'squared entry contribution']} rows={[[number(residual.targetGramAB), number(residual.mappedGramAB), number(residual.gramResidual), number(residual.gramSquared)]]} />
  <LengthResidual />
  <Plot points={[{
      x: 1,
      y: 1,
      id: 'd1→δ1'
    }, {
      x: 2,
      y: 3,
      id: 'd2→δ3'
    }, {
      x: 5,
      y: 4,
      id: 'd5→δ4'
    }]} edges={[[0, 1], [1, 2]]} caption="Constructed monotone disparities: horizontal dissimilarity d, vertical fitted disparity δ" />
  <Line values={[0, 1, 2]} labels={['A', 'B', 'C']} caption="AB = 1 and BC = 1 imply AC≤2; target AC = 3 is impossible" />
  <Line values={[4.5, 0, -5 / 6]} labels={['λ1', 'λ2', 'λ3']} caption="Non-Euclidean target Gram spectrum: the negative mode cannot have a real square-root stretch" />
  <Line values={[4.5, 0, 0]} labels={['λ1 kept', 'λ2 zero', 'λ3 clipped']} caption="Positive-mode approximation discards −5/6; it changes the requested distances" />
  <Line values={[-1.5, 0, 1.5]} labels={['A','B','C']} caption="The kept positive mode: centered line −1.5, 0, 1.5; its reflection is equivalent" />
  <Table caption="Requested versus positive-mode pair lengths" headers={['pair', 'requested', 'positive mode only']} rows={[["AB",1, 1.5],["BC",1, 1.5],["AC",3, 3]]}/>
  <Table caption="Separate objective/API boundaries" headers={['object', 'operation / boundary']} rows={[['classical strain', 'sum of every squared Gram-entry residual: the squared Frobenius norm of B − YYᵀ'], ['metric stress', 'sum over unordered pairs of (map length − given length)²'], ['Stress-1', 'sqrt(raw stress / declared squared-length sum)'], ['nonmetric', 'fit monotone disparities with separately declared normalization'], ['non-Euclidean spectrum', '4.5, 0, −5/6; clipping changes the requested distances'], ['shared scratch/library start', '[−1, 0, 1]; run the library estimator yourself to compare']]} />
  <Line values={[0, 0, 2]} labels={['A', 'B', 'C']} caption="Distinct coincident A/B: observed zero classical/metric; missing nonmetric API" />
</Drawing>;
}
export function RoutesBecomeCoordinates() {
  const matrix = uPoints.map((_, i) => shortestPath(radiusGraph().graph, i, 0).distance);
  return <Drawing caption="Only a complete finite route matrix enters scratch MDS. An infinite route is a refusal, never zero.">
  <Matrix values={matrix} labels={ids} caption="Full radius 1 route matrix d_ij=|i−j|" />
  <Line values={[-3, -2, -1, 0, 1, 2, 3]} labels={ids} caption="Centered 1D coordinates; A/G separation 6" />
  <Table caption="Changing the graph changes the coordinate question" headers={['radius', 'AG', 'next operation']} rows={[[1, 6, 'finite double-centering'], [1.5, '2+2√2', 'different route matrix'], [.75, '∞', 'refuse before MDS'], ['ordinary disconnected repair', 'modified graph', 'inspect repair; not scratch success']]} />
</Drawing>;
}
export function AffineRecipe() {
  return <><Drawing caption="Input offsets cancel with weights 2/3, 1/3. Negative weights deliberately extrapolate.">
  <AffineOffsets />
  <AffineOffsets extrapolate />
  <MappedExtrapolation />
</Drawing><RecipeView /></>;
}
export function LocalSolveAndCollapse() {
  const object = recipeObjects(),
    x = [0, 1, 3, 7],
    mean = 2.75;
  const normalized = x.map(v => (v - mean) / Math.sqrt(7.1875));
  return <Drawing caption="Numeric local ridge solve precedes a separate exact-affine global matrix example. Neither is a fitted library LLE run.">
  <Matrix values={object.offsets} labels={['L', 'R']} columnLabels={['a0', 'a1']} caption="Z: neighbor−query offsets for input query 1, neighbors 0/3" />
  <Matrix values={object.gram} labels={['L', 'R']} caption="C=ZZᵀ; trace 5, singular before ridge" />
  <Matrix values={object.regularized} labels={['L', 'R']} caption="C+.001·trace(C)I: diagonal ridge .005" />
  <Table caption="Complete local solve and normalization" headers={['neighbor', 'u from regularized Cu=1', 'w=u/(1ᵀu)']} rows={object.u.map((v, i) => [i ? 'R' : 'L', number(v, 9), number(object.weights[i], 9)])} />
  <p>The ridge weights slightly differ from exact affine 2/3, 1/3. Zero-trace coincident neighbors use the explicitly stated uniform fallback.</p>
  <Line values={x} labels={['A', 'B', 'C', 'D']} caption="Separate declared exact-affine line 0, 1, 3, 7 for sparse global correspondence" />
  <Matrix values={object.w} labels={['A', 'B', 'C', 'D']} caption="Complete W:two nonzero neighbor coefficients per row, diagonal 0" />
  <Plot points={x.map((value, i) => ({
      x: value,
      y: 0,
      id: ['A', 'B', 'C', 'D'][i]
    }))} arrows={[[0, .2, 1, .2, hues[1]], [0, -.2, 3, -.2, hues[2]]]} caption="Sparse row A owns A→B coefficient 1.5 and A→C coefficient −.5; its input reconstruction is 1.5·1−.5·3=0" />
  <Matrix values={object.difference} labels={['A', 'B', 'C', 'D']} caption="I−W: each row forms its reconstruction residual" />
  <Matrix values={object.m} labels={['A', 'B', 'C', 'D']} caption="M=(I−W)ᵀ(I−W): every entry computed from the displayed difference" />
  <Line values={[0, 0, 0, 0]} labels={['A', 'B', 'C', 'D']} caption="Collapsed zero-cost map violates YᵀY/n=I" />
  <Line values={normalized} labels={['A', 'B', 'C', 'D']} caption="Same exact-affine line centered/scaled: mean 0, covariance 1 and zero reconstruction residual" />
  <Table caption="Global selection and the curved five-point fixture" headers={['object', 'meaning']} rows={[['centered basis', 'QR of a nonredundant centered basis projects out the constant mode'], ['global eigen selection', 'lowest remaining modes of basisᵀ M basis under YᵀY/n=I'], ['disconnected/repeated zero modes', 'extra component ambiguity; not a unique global reconstruction'], ['curved five-point residuals', '.065553874, .000634876, .000608301, .001084197, .081670810'], ['costs', 'local Gram/solves and sparse W separate from the small dense global eigenproblem']]} />
</Drawing>;
}
export function GraphEnergy() {
  return <><EnergyView /><Drawing caption="Degree and normalization choose distinct eigenproblems; isolated vertices must precede division.">
  <Matrix values={[[0, 1, 0], [1, 0, 1], [0, 1, 0]]} labels={['A', 'B', 'C']} caption="Unit symmetric adjacency; degree (1, 2, 1)" />
  <Matrix values={[[1, -1, 0], [-1, 2, -1], [0, -1, 1]]} labels={['A', 'B', 'C']} caption="L = D − A; for y = (0, 1, 3), yᵀLy = 5 and the ordered edge sum is 10" />
  <NullSignals />
  <Table caption="Three conventions" headers={['matrix', 'eigenproblem / conversion']} rows={[['plain L', 'Lf=λf'], ['generalized', 'Lf = λDf, with D the degree matrix'], ['symmetric normalized', 'D⁻½ L D⁻½; multiply each eigenvector by D⁻½'], ['ordinary spectral', 'normalized convention; not equality of raw plain coordinates']]} />
</Drawing></>;
}
export function TangentPatch() {
  const patch = patchObjects();
  const display = ([u, v, z]) => ({
    x: u + .3 * v,
    y: z + .25 * v
  });
  return <Drawing caption="Actual five-point quadratic patch: every normal residual joins a measured point to the fitted tangent plane z = .16.">
  <Plot points={patch.points.map((p, i) => ({
      ...display(p),
      id: i
    }))} arrows={patch.points.map((p, i) => {
      const a = display(patch.projected[i]),
        b = display(p);
      return [a.x, a.y, b.x, b.y, hues[i]];
    }).concat([[0, .16, 1, .16, hues[1]], [0, .16, .3, .41, hues[2]]])} caption="Orthographic patch: normal residuals and two blue/pink tangent axes at the mean height z = .16">
    {({
        x,
        y
      }) => <><polygon points={[[-1, -1, .16], [-1, 1, .16], [1, 1, .16], [1, -1, .16]].map(p => {
        const d = display(p);
        return `${x(d.x)},${y(d.y)}`;
      }).join(' ')} fill={hues[1]} fillOpacity=".12" stroke={hues[1]} />
      {patch.points.map((p,i)=>{const a=display(patch.projected[i]), b=display(p), target=[[65, 197],[65, 70],[180, 215],[275, 197],[285, 70]][i], label=[[32, 215,'start'],[32, 55,'start'],[180, 238,'middle'],[315, 215,'end'],[315, 55,'end']][i];return <g key={i}><path d={`M${x((a.x+b.x)/2)} ${y((a.y+b.y)/2)}L${target[0]} ${target[1]}`} stroke={hues[i]} fill="none" strokeDasharray="3 3"/><text x={label[0]} y={label[1]} textAnchor={label[2]} fill={hues[i]}>r{i} {number(patch.residuals[i], 2)}</text></g>;})}
      <path d={`M${x(1)} ${y(.16)}L285 175`} stroke={hues[1]} fill="none"/><text x="285" y="192" textAnchor="middle" fill={hues[1]}>t1</text>
      <path d={`M${x(.3)} ${y(.41)}L230 85`} stroke={hues[2]} fill="none"/><text x="230" y="78" textAnchor="middle" fill={hues[2]}>t2</text>
      </>}
  </Plot>
  <p>t1/t2 name tangent-axis roles. r0…r4 name normal-connector distances for the printed point IDs; corners lie above the plane and the center lies below it. Distance .16 is a magnitude, not a positive signed height residual. Shared hues alone do not assign axis ownership.</p>
  <Table caption="Every patch row, projection and residual" headers={['ID', 'u,v,z', 'tangent projection z', 'normal residual']} rows={patch.points.map((p, i) => [i, p.map(v => number(v)).join(','), '.16', number(patch.residuals[i])])} />
  <Bars values={[2, 2, .17888543819998318]} labels={['σ1', 'σ2 (tie)', 'σ3']} max={2} caption="Economy singular values; tangent-axis orientation not unique" />
  <Table caption="Center shared coordinates before orthogonal alignment" headers={['patch', 'shared-coordinate mean']} rows={[['first', '(0, 1/3)'], ['second', '(−1/3, 0)']]} />
  <Plot points={patch.firstCentered.map(([x, y], i) => ({
      x,
      y,
      id: `shared ${i}`
    }))} edges={[[0, 1], [1, 2], [0, 2]]} domain={[-1.5, 1.5, -1.5, 1.5]} caption="Constructed shared-ID overlap in centered patch 1" />
  <Plot points={patch.secondCentered.map(([x, y], i) => ({
      x,
      y,
      id: `shared ${i}`
    }))} edges={[[0, 1], [1, 2], [0, 2]]} domain={[-1.5, 1.5, -1.5, 1.5]} caption="Same shared IDs in centered patch 2, rotated 90°" />
  <Matrix values={patch.crossProduct} labels={['first x', 'first y']} columnLabels={['second x', 'second y']} caption="Centered firstᵀsecond cross-product; singular values 2, 2/3 expose two resolved directions" />
  <Plot points={patch.alignedCentered.map(([x, y], i) => ({
      x,
      y,
      id: `shared ${i}`
    }))} edges={[[0, 1], [1, 2], [0, 2]]} domain={[-1.5, 1.5, -1.5, 1.5]} caption="Orthogonal 90° inverse rotation restores centered shared coordinates" />
  <HeightStencil />
  <Table caption="Tangent axes and distinct global variants" headers={['route', 'mechanism / boundary']} rows={[['local plane', 'two horizontal tangent axes span z = .16; compare projector under tied leading modes'], ['LTSA', 'align overlapping local tangent coordinates globally'], ['Hessian', 'second-order structure; q = 2 needs k > 5'], ['modified LLE', 'multiple local weights'], ['library variants', 'call with all 300 rows, q = 2 and k = 8; the five-row patch is too small'], ['economy factors', 'Z m×D; axes D×q; no full D×D right completion'], ['rank/overlap failure', 'unresolved tangent direction or deficient shared directions remains ambiguous']]} />
</Drawing>;
}
export function DiffusionWalk() {
  const p = [[0, 1, 0], [.5, 0, .5], [0, 1, 0]];
  return <Drawing caption="Actual unit chain transition: one and two steps distribute probability; they are not shortest routes.">
  <Plot points={[{
      x: 0,
      y: 0,
      id: 'A'
    }, {
      x: 1,
      y: 0,
      id: 'B'
    }, {
      x: 2,
      y: 0,
      id: 'C'
    }]} arrows={[[0, .2, 1, .2], [1, -.2, 0, -.2], [1, .2, 2, .2], [2, -.2, 1, -.2]]} caption="A→B 1; B→A or C .5 each; C→B 1">{({x,y})=><>{[[.5, .2,'A→B 1',-24],[.5, -.2,'B→A .5',34],[1.5, .2,'B→C .5',-24],[1.5, -.2,'C→B 1',34]].map(([u,v,label,dy])=><text key={label} x={x(u)} y={y(v)+dy} textAnchor="middle">{label}</text>)}</>}</Plot>
  <Matrix values={p} labels={['A', 'B', 'C']} caption="Walk transition matrix: each row sums to 1" />
  {[[1, 0, 0], [0, 1, 0], [.5, 0, .5]].map((values, t) => <Bars key={t} values={values} labels={['A', 'B', 'C']} caption={`Start at A, after ${t} step${t === 1 ? '' : 's'}`} />)}
  <Table caption="Time-weighted modes and periodicity" headers={['walk eigenvalue', 't0', 't1', 't2']} rows={[[1, 1, 1, 1], [0, 1, 0, 0], [-1, 1, -1, 1], ['stationary mode', 'removed from coordinate route', 'components remain separate', 'isolates separated'], ['lazy comparison', '(I+P)/2', 'changed transition', 'removes this alternation']]} />
</Drawing>;
}
export function FilledComplex() {
  const labels = ['A', 'B', 'C', 'D'];
  return <Drawing caption="The square loop lasts[1,√2); all triangles and the abstract tetrahedron are filled at√2.">
  {[.9, 1, Math.sqrt(2)].map((threshold, state) => {
      const complex = ripsSquare(threshold),
        points = complex.vertices.map(([x, y], i) => ({
          x,
          y,
          id: labels[i]
        }));
      return <Plot key={state} points={points} edges={complex.edges} caption={['ε<1:four isolated vertices', '1≤ε<√2:unfilled side loop', 'ε=√2:all diagonals and four filled triangular faces'][state]}>
    {({
          x,
          y
        }) => complex.faces.map((face, i) => <polygon key={i} points={face.map(j => `${x(points[j].x)},${y(points[j].y)}`).join(' ')} fill={hues[i + 1]} fillOpacity=".14" stroke={hues[i + 1]} strokeWidth="1" />)}
  </Plot>;
    })}
  <FilledTetrahedron />
  <Line values={[0, 1, Math.sqrt(2), 1.8]} labels={['0', 'loop born 1', 'filled√2', 'ε']} caption="Actual threshold ruler: loop interval[1,√2)" />
  <Line values={[0, 1, 1, 0]} labels={labels} caption="Projection to first coordinate: A/D and B/C coincide,with genuine zero edges" />
  <Table caption="Distinct identity, geometry and topology" headers={['object', 'state']} rows={[['input square', 'A(0, 0), B(1, 0), C(1, 1), D(0, 1)'], ['at√2', 'all six edges,four filled triangle faces and the 3-simplex; loop gone'], ['projection', 'two coincident ID pairs; original square-loop interval lost'], ['evidence', 'constructed linear projection; no topology software or nonlinear fit']]} />
</Drawing>;
}
export const geometryFigures = {
  D01: RecordAnatomy,
  D02: FirstNeighborhood,
  D03: ProjectionVersusLayout,
  D04: RolledSheet,
  D05: UGraphRelaxation,
  D06: ConnectivityShortcuts,
  D07: PreservationQuestions,
  D08: DirectedNeighbors,
  D09: RankBeforeScore,
  D27: SavedLayoutsScores,
  D28: LocalReversal,
  D29: SeedNullAndChange,
  D30: TrainOnlyState,
  D31: FixedReferenceRoutes,
  D32: AllocationObjects,
  D33: ApproximationTargets,
  D34: CenteredGram,
  D35: StrainStressDisparities,
  D36: RoutesBecomeCoordinates,
  D37: AffineRecipe,
  D38: LocalSolveAndCollapse,
  D39: GraphEnergy,
  D40: TangentPatch,
  D41: DiffusionWalk,
  D42: FilledComplex
};

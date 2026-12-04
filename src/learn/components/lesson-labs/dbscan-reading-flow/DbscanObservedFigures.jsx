import React, { useState } from 'react';
import { irisData, ringData, savedIrisRecord, savedRoleRows, spacingExample, irisStandardized } from '../../../data/dbscan-reading-flow/dbscan-observed-models.mjs';
import { Figure, Canvas, Plane, Point, Arrow, Table, CellStrip, RoleKey, NumericControl, Choice, LineDots, number, hues, neutral, focus, line, textWidth } from './DbscanDrawingPrimitives.jsx';
const featureLabels = ['sepal length', 'sepal width', 'petal length', 'petal width'];
const sub = ['₀', '₁', '₂', '₃'];
const clampX = (x, text, px, width) => {
  const half = textWidth(text, px) / 2;
  return Math.min(width - half, Math.max(half, x));
};
/** All 150 IDs as a compact grid: row label + column digit gives the ID; glyph shows the saved role and hue the group. */
function IdGrid({
  rows,
  label
}) {
  const layout = (width, rem) => {
    const columns = width / rem >= 20 ? 15 : 10,
      left = 2.6 * rem,
      cell = Math.min((width - left) / columns, 1.7 * rem);
    return {columns, left, cell, top: 1.7 * rem, height: 1.7 * rem + Math.ceil(rows.length / columns) * cell + .4 * rem};
  };
  return <Canvas height={(width, rem) => layout(width, rem).height} label={label}>
    {({
      width,
      rem
    }) => {
      const {columns, left, cell, top} = layout(width, rem),
        r = Math.min(5, cell * .28);
      const every = Math.ceil(1.25 * rem / cell);
      return <g>{Array.from({length: columns}, (_, j) => <text key={j} className="db-axis-label" x={left + (j + .5) * cell} y={1.1 * rem} textAnchor="middle">{j}</text>)}{Array.from({length: Math.ceil(rows.length / columns)}, (_, i) => i % every === 0 && <text key={i} className="db-axis-label" x={left - .5 * rem} y={top + (i + .5) * cell + .3 * rem} textAnchor="end">{i * columns}</text>)}{rows.map((row, i) => {
          const x = left + (i % columns + .5) * cell,
            y = top + (Math.floor(i / columns) + .5) * cell,
            hue = row.label >= 0 ? hues[row.label % hues.length] : neutral;
          return <g key={row.id}><title>{`ID ${row.id}: ${row.role}${row.label >= 0 ? `, group ${row.label}` : ''}`}</title>{row.role === 'noise' ? <path d={`M${x - r},${y - r}l${2 * r},${2 * r} M${x - r},${y + r}l${2 * r},${-2 * r}`} stroke={hue} strokeWidth="2" /> : <circle cx={x} cy={y} r={r} fill={row.role === 'core' ? hue : '#111'} stroke={hue} strokeWidth="2" />}</g>;
        })}</g>;
    }}
  </Canvas>;
}
const gridNote = 'Read an ID as the row start plus the column number: in the row that starts at 40, column 1 is ID 41. Rows run in order; where they are close, every other row start is printed.';
function D16() {
  const row = irisData.observations[0],
    {mean, scale, z} = irisStandardized;
  return <Figure id="D16" sentence={`Row 0 supplies four measured features. The standardizer fitted on all 150 rows subtracts each feature's mean and divides by its scale, so row 0 becomes (${z[0].map(v => number(v, 3)).join(', ')}). Every feature enters the distance; species 0 does not.`} after={<Table caption="Fitted state for the four features (all 150 rows; population scale)" headers={['Feature', 'Row 0 (cm)', 'Mean', 'Scale', 'Row 0 standardized']} rows={featureLabels.map((name, j) => [name, row.coordinates[j], number(mean[j], 6), number(scale[j], 6), number(z[0][j], 6)])} />}>
    <CellStrip label="Row 0: four feature cells in centimetres" values={row.coordinates.map((x, j) => `${featureLabels[j]} ${x}`)} />
    <Canvas height={(_, rem) => 14.8 * rem} label="Row 0 on each standardized feature axis from minus 3 to plus 3; each value is (x minus mean) divided by scale">
      {({
        width,
        rem
      }) => {
        const X = v => 1 * rem + (v + 3) / 6 * (width - 2 * rem);
        return <g>{z[0].map((value, j) => {
            const y = (1.7 + j * 3.1) * rem,
              text = `z${sub[j]} ${number(value, 2)}`;
            return <g key={j}><text className="db-axis-label" x={0} y={y - .65 * rem}>{featureLabels[j]}</text><line x1={X(-3)} x2={X(3)} y1={y} y2={y} stroke={line} /><line x1={X(0)} x2={X(0)} y1={y - .35 * rem} y2={y + .35 * rem} stroke={line} /><circle cx={X(value)} cy={y} r="5" fill={hues[0]} /><text className="db-point-label" x={clampX(X(value), text, .75 * rem, width)} y={y + 1.15 * rem} textAnchor="middle">{text}</text></g>;
          })}<text className="db-axis-label" x={X(-3)} y={14.3 * rem}>−3</text><text className="db-axis-label" x={X(0)} y={14.3 * rem} textAnchor="middle">0 (mean)</text><text className="db-axis-label" x={X(3)} y={14.3 * rem} textAnchor="end">+3</text></g>;
      }}
    </Canvas>
    <p>Species 0 stays beside the row as an annotation. It is read only after fitting, to compare groups with species; it never enters the scaler or the distance.</p>
  </Figure>;
}
function D17() {
  const [eps, setEps] = useState(.5),
    record = savedIrisRecord(eps),
    rows = savedRoleRows(record);
  return <Figure id="D17" sentence={`Saved fit at ε = ${eps}, minimum 5: ${150 - record.noise_ids.length} of 150 rows assigned to ${record.clusters} groups; ${record.core_ids.length} core, ${record.border_ids.length} border and ${record.noise_ids.length} noise. Each option shows a stored fit; no fit runs in the page.`} after={<><RoleKey /><CellStrip label="Noise IDs in this fit" values={record.noise_ids} /><Table caption="Which rows each number describes" headers={['Quantity', 'Value', 'Rows used']} rows={[["Coverage", `${150 - record.noise_ids.length} of 150`, 'all 150 IDs'], ["Assigned-only silhouette", number(record.silhouette_assigned, 6), 'assigned IDs only'], ["Species ARI", number(record.ari_all_rows_noise_is_one_label, 6), 'all 150; noise counts as one label']]} /></>}>
    <p className="db-axis-note">{gridNote}</p>
    <IdGrid rows={rows} label={`All 150 Iris IDs with their saved roles and group hues at ε ${eps}`} />
    <Choice label="Saved radius ε (four standardized features, minimum 5)" value={eps} onChange={v => setEps(Number(v))} options={[.3, .5, .8, 1].map(value => [value, String(value)])} onReset={() => setEps(.5)} />
  </Figure>;
}
function D64() {
  const {sorted} = irisStandardized,
    cuts = [.3, .5, .8, 1],
    noise = [41, 109, 117, 131];
  return <Figure id="D64" sentence="Each dot is one flower's fifth-neighbour distance (counting itself) in the standardized geometry, sorted from smallest to largest. A row is core at radius ε exactly when its dot is at or below the ε line: 19, 93, 138 and 142 rows at ε = .3, .5, .8 and 1. At ε = .8 the 12 rows above the line split into 8 border rows, which lie within .8 of a core row, and the 4 marked noise rows." after={<Table caption="Rows at or below each saved radius" headers={['ε', 'Fifth distance ≤ ε (core)', 'Above ε']} rows={cuts.map(c => [c, sorted.filter(r => r.value <= c).length, sorted.filter(r => r.value > c).length])} />}>
    <Canvas height={(width, rem) => Math.min(width * 1.05, 16 * rem)} label="Sorted self-inclusive fifth-neighbour distances of all 150 standardized Iris rows, with lines at the four saved radii and the noise IDs at radius .8 marked">
      {({
        width,
        height,
        rem
      }) => {
        const left = 2.4 * rem,
          right = width - .6 * rem,
          bottom = height - 1.6 * rem,
          top = .8 * rem,
          maxV = 2,
          X = i => left + i / 149 * (right - left),
          Y = v => bottom - v / maxV * (bottom - top),
          px = .75 * rem,
          noiseRows = sorted.map((r, i) => ({...r, i})).filter(r => noise.includes(r.id)).sort((a, b) => b.value - a.value);
        let previous = null;
        const labels = noiseRows.map((r, k) => {
          const text = String(r.id),
            x = X(r.i) - .45 * rem;
          if (r.value < 1.3) return {...r, text, x, y: Y(r.value) - .3 * rem};
          const y = k === 0 ? Y(r.value) - .4 * rem : Math.max(Y(r.value) + .3 * rem, previous + 1.05 * rem);
          previous = y;
          return {...r, text, x, y};
        }),
          cutLabels = cuts.map(c => ({c, text: `ε = ${c === 1 ? '1' : c.toFixed(1)}`, x: c === .3 ? right - .2 * rem : c === 1 ? left + .45 * (right - left) : left + .3 * rem, y: c === .3 ? Y(c) + .95 * rem : Y(c) - .25 * rem, anchor: c === .3 ? 'end' : 'start'}));
        return <g><line x1={left} x2={left} y1={top} y2={bottom} stroke={line} /><line x1={left} x2={right} y1={bottom} y2={bottom} stroke={line} />{[0, 1, 2].map(v => <g key={v}><line x1={left - 4} x2={left} y1={Y(v)} y2={Y(v)} stroke={line} /><text className="db-axis-label" x={left - .4 * rem} y={Y(v) + .3 * rem} textAnchor="end">{v}</text></g>)}{[0, 50, 100, 149].map(i => <text key={i} className="db-axis-label" x={clampX(X(i), String(i + 1), px, width)} y={bottom + 1.2 * rem} textAnchor="middle">{i + 1}</text>)}{cuts.map(c => <line key={c} x1={left} x2={right} y1={Y(c)} y2={Y(c)} stroke={c === .8 ? focus : neutral} strokeDasharray="5 4" strokeWidth={c === .8 ? 2 : 1} />)}{sorted.map((r, i) => noise.includes(r.id) ? <path key={r.id} d={`M${X(i) - 4},${Y(r.value) - 4}l8,8 M${X(i) - 4},${Y(r.value) + 4}l8,-8`} stroke={neutral} strokeWidth="2" /> : <circle key={r.id} cx={X(i)} cy={Y(r.value)} r="2.4" fill={r.value <= .8 ? hues[0] : '#111'} stroke={hues[0]} />)}{labels.map(r => <text key={r.id} className="db-point-label" x={r.x} y={r.y} textAnchor="end">{r.text}</text>)}{cutLabels.map(l => <text key={l.c} className="db-axis-label" x={l.x} y={l.y} textAnchor={l.anchor} style={l.c === .8 ? {fill: focus} : undefined}>{l.text}</text>)}</g>;
      }}
    </Canvas>
    <p className="db-axis-note">Horizontal axis: rank after sorting, 1 to 150. The dashed lines are the four saved radii, labelled in the drawing; ε = 0.8 is amber. Filled dots: core at ε = .8. Crosses: the four noise rows at ε = .8, labelled with their IDs 109, 41, 117 and 131.</p>
  </Figure>;
}
function D18() {
  const record = savedIrisRecord(.5, 10),
    rows = savedRoleRows(record);
  return <Figure id="D18" sentence="The saved fit with minimum 10 assigns 61 of the 150 IDs. Its species ARI is 1 on the 61 assigned rows and 0.279191 on all 150 rows. The two numbers describe different populations." after={<><Table caption="Both denominators side by side" headers={['Report', 'Rows used', 'Coverage', 'Species ARI']} rows={[["All rows", 150, '150 of 150', number(record.ari_all_rows_noise_is_one_label, 6)], ["Assigned only", 61, '61 of 150', number(record.ari_assigned, 6)]]} /><CellStrip label="The 89 rows removed from the assigned-only report" values={record.noise_ids} /><p>The cleaner assigned-only value describes these 61 cases. The 89 excluded rows are still part of the 150-row collection.</p></>}>
    <p className="db-axis-note">{gridNote}</p>
    <IdGrid rows={rows} label="All 150 IDs in the minimum-10 fit; crosses mark the 89 noise rows" />
    <Canvas height={(_, rem) => 7.6 * rem} label="The same 150 IDs branch into an all-row report and an assigned-only report">
      {({
        width,
        rem
      }) => {
        const px = .75 * rem,
          a = width * .27,
          b = width * .73;
        return <g><text className="db-point-label" x={width / 2} y={1 * rem} textAnchor="middle">150 IDs</text><Arrow x1={width / 2} y1={1.6 * rem} x2={a} y2={3.6 * rem} color={hues[0]} /><Arrow x1={width / 2} y1={1.6 * rem} x2={b} y2={3.6 * rem} color={hues[1]} /><text className="db-point-label" x={clampX(a, 'all rows', px, width)} y={4.8 * rem} textAnchor="middle">all rows</text><text className="db-point-label" x={clampX(a, '150 kept', px, width)} y={6 * rem} textAnchor="middle">150 kept</text><text className="db-point-label" x={clampX(b, 'label ≠ −1', px, width)} y={4.8 * rem} textAnchor="middle">label ≠ −1</text><text className="db-point-label" x={clampX(b, '61 kept', px, width)} y={6 * rem} textAnchor="middle">61 kept</text></g>;
      }}
    </Canvas>
  </Figure>;
}
function IrisProjection({
  rows,
  axes
}) {
  const values = rows.map(row => axes.map(j => row.coordinates[j])),
    xmin = Math.min(...values.map(v => v[0])) - .3,
    xmax = Math.max(...values.map(v => v[0])) + .3,
    ymin = Math.min(...values.map(v => v[1])) - .3,
    ymax = Math.max(...values.map(v => v[1])) + .3;
  return <Canvas height={width => Math.min(width * .8, 380)} label={`All 150 saved role marks in the display plane ${featureLabels[axes[0]]} by ${featureLabels[axes[1]]}; row 0 is ringed`}>
    {({
      width,
      height,
      rem
    }) => {
      const pad = 1.6 * rem,
        s = Math.min((width - 2 * pad) / (xmax - xmin), (height - 2 * pad) / (ymax - ymin)),
        X = x => width / 2 + (x - (xmin + xmax) / 2) * s,
        Y = y => height / 2 - (y - (ymin + ymax) / 2) * s;
      return <g><line x1={X(xmin)} x2={X(xmax)} y1={Y(ymin)} y2={Y(ymin)} stroke={line} /><line x1={X(xmin)} x2={X(xmin)} y1={Y(ymin)} y2={Y(ymax)} stroke={line} />{rows.map((row, i) => {
          const x = X(values[i][0]),
            y = Y(values[i][1]),
            hue = row.label < 0 ? neutral : hues[row.label % 3];
          return <g key={row.id}><title>{`ID ${row.id}: ${values[i].join(', ')} cm, saved ${row.role}, label ${row.label}`}</title>{row.role === 'noise' ? <path d={`M${x - 4},${y - 4}l8,8 M${x - 4},${y + 4}l8,-8`} stroke={hue} /> : <circle cx={x} cy={y} r="4" fill={row.role === 'core' ? hue : '#111'} stroke={hue} />}</g>;
        })}<circle cx={X(values[0][0])} cy={Y(values[0][1])} r={11} fill="none" stroke={focus} strokeWidth="2" /></g>;
    }}
  </Canvas>;
}
function D19() {
  const [pair, setPair] = useState('2,3'),
    axes = pair.split(',').map(Number),
    record = savedIrisRecord(.5),
    rows = savedRoleRows(record);
  return <Figure id="D19" sentence={`Only the display axes change, now ${featureLabels[axes[0]]} and ${featureLabels[axes[1]]}. All 150 roles stay those of the saved standardized fit at ε = .5, minimum 5. Ringed row 0 still contributes all four features to that fit.`} after={<><RoleKey /><CellStrip label="Row 0: all four features (cm)" values={irisData.observations[0].coordinates.map((x, j) => `${featureLabels[j]} ${x}`)} /><CellStrip label="Two separate routes" values={['all four features → saved standardized distance', `${featureLabels[axes[0]]} and ${featureLabels[axes[1]]} → this picture`]} /></>}>
    <p className="db-axis-note">Horizontal axis: {featureLabels[axes[0]]} (cm); vertical axis: {featureLabels[axes[1]]} (cm). Filled: core; hollow: border; ×: noise; ring: row 0.</p>
    <IrisProjection rows={rows} axes={axes} />
    <Choice label="Display axes only" value={pair} onChange={setPair} options={[['2,3', 'Petal length and width'], ['0,1', 'Sepal length and width'], ['0,2', 'Sepal length and petal length']]} onReset={() => setPair('2,3')} />
  </Figure>;
}
function D20() {
  const [spacing, setSpacing] = useState(.75),
    state = spacingExample(spacing),
    rows = state.observations.map((row, i) => ({
      x: row.coordinates[0],
      text: row.id,
      group: state.partition.labels[i],
      role: state.partition.core[i] ? 'core' : state.partition.labels[i] < 0 ? 'noise' : 'border',
      title: `${row.id} at ${number(row.coordinates[0])}`
    })),
    span = Math.max(1.25, 3 * spacing + .15);
  return <Figure id="D20" sentence={`Diffuse spacing δ = ${number(spacing)} needs ε ≥ ${number(state.required)}. Keeping the dense groups apart needs ε < .375, because D and E are .375 apart and the closed rule includes equality. ${state.feasible ? `Every ε in [${number(state.required)}, .375) works.` : 'No radius meets both requirements.'} Roles are shown at ε = ${number(state.required)}, minimum 3.`} after={<Table caption="Counts and roles at the required radius" headers={['ID', 'Position', 'Count', 'Role']} rows={rows.map((row, i) => [row.text, number(row.x), state.provider.neighbours(i, state.required).length, row.role])} />}>
    <p className="db-axis-note">Upper ruler: dense groups A–D and E–H, with the .375 gap from D to E marked in amber. Lower ruler: diffuse group I–L on the same scale, with one spacing δ marked. Then the radius axis: blue, ε ≥ δ supports the diffuse group (closed dot); rose, ε &lt; .375 keeps the dense groups apart (open dot); amber, both hold.</p>
    <LineDots items={rows.slice(0, 8)} domain={[-.05, -.05 + span]} interval={{lo: .375, hi: .75}} label="Dense rows A to H at spacing .125, with the .375 gap between D and E" />
    <LineDots items={rows.slice(8)} domain={[4.95, 4.95 + span]} interval={{lo: 5, hi: 5 + spacing}} label={`Diffuse rows I to L at spacing ${number(spacing)}`} />
    <Canvas height={(_, rem) => 5.8 * rem} label="Radius axis: the radii that support the diffuse group and the radii that keep the dense groups apart">
      {({
        width,
        rem
      }) => {
        const X = x => 1.2 * rem + x * (width - 2.4 * rem),
          y = 2.7 * rem,
          px = .75 * rem;
        return <g><line x1={X(0)} x2={X(1)} y1={y} y2={y} stroke={line} /><line x1={X(state.required)} x2={X(1)} y1={y - 1.1 * rem} y2={y - 1.1 * rem} stroke={hues[0]} strokeWidth="4" /><circle cx={X(state.required)} cy={y - 1.1 * rem} r="5" fill={hues[0]} /><line x1={X(0)} x2={X(.375)} y1={y + 1.1 * rem} y2={y + 1.1 * rem} stroke={hues[1]} strokeWidth="4" /><circle cx={X(.375)} cy={y + 1.1 * rem} r="5" fill="#111" stroke={hues[1]} strokeWidth="2" />{state.feasible && <line x1={X(state.required)} x2={X(.375)} y1={y} y2={y} stroke={focus} strokeWidth="5" />}<text className="db-point-label" x={clampX(X(state.required), number(state.required), px, width)} y={y - 1.7 * rem} textAnchor="middle">{number(state.required)}</text><text className="db-point-label" x={clampX(X(.375), '.375', px, width)} y={y + 2.6 * rem} textAnchor="middle">.375</text><text className="db-axis-label" x={X(0)} y={y + .3 * rem} textAnchor="end">0</text><text className="db-axis-label" x={X(1) + .2 * rem} y={y + .3 * rem}>1</text></g>;
      }}
    </Canvas>
    <NumericControl label="Diffuse spacing δ" value={spacing} onChange={setSpacing} min={.125} max={.9} step={.001} onReset={() => setSpacing(.75)} resetValue={.75} />
  </Figure>;
}
function RecordedRing({
  centres = false
}) {
  const shown = new Set([0, 1, 12, 13]);
  const rows = ringData.coordinates.map((coordinates, i) => {
    const radius = i < 12 ? 1 : 3,
      labelRadius = i < 12 ? 1.8 : 3.75;
    return {
      id: String(i),
      coordinates,
      role: 'core',
      label: centres ? ringData.kmeans_labels[i] : ringData.dbscan_labels[i],
      labelCoordinates: [coordinates[0] / radius * labelRadius, coordinates[1] / radius * labelRadius - .15],
      anchor: coordinates[0] > .2 ? 'start' : coordinates[0] < -.2 ? 'end' : 'middle',
      optional: true,
      hideLabel: !shown.has(i) && !(i >= 12 ? (i - 12) % 9 === 0 : i % 3 === 0),
      priority: shown.has(i) ? 2 : 0
    };
  });
  const centerRows = centres ? ringData.kmeans_centers.map((coordinates, i) => ({
    id: `C${i}`,
    coordinates,
    label: i,
    role: 'centre',
    priority: 3
  })) : [];
  const links = centres ? [] : rows.map((r, i) => ({
    a: i,
    b: i < 12 ? (i + 1) % 12 : 12 + (i - 12 + 1) % 36,
    color: hues[r.label]
  }));
  const normal = ringData.kmeans_centers[1].map((x, j) => x - ringData.kmeans_centers[0][j]),
    midpoint = ringData.kmeans_centers[1].map((x, j) => (x + ringData.kmeans_centers[0][j]) / 2),
    boundaryY = x => midpoint[1] - (x - midpoint[0]) * normal[0] / normal[1];
  const segments = centres ? [{
    a: [-3.8, boundaryY(-3.8)],
    b: [3.8, boundaryY(3.8)],
    color: neutral,
    dashed: true
  }] : [{
    a: ringData.coordinates[0],
    b: ringData.coordinates[1],
    width: 3
  }, {
    a: ringData.coordinates[12],
    b: ringData.coordinates[13],
    width: 3
  }, {
    a: ringData.coordinates[0],
    b: ringData.coordinates[12],
    dashed: true
  }];
  return <><Plane rows={[...rows, ...centerRows]} links={links} segments={segments} domain={[-4.8, 4.8, -4.8, 4.8]} height={width => Math.min(width, 430)} label={centres ? 'All 48 points with their KMeans memberships, the two centres and the equal-distance boundary between them' : 'All 48 points with their density memberships; chords 0–1 and 12–13 highlighted and the 0–12 cross-ring gap dashed'} />{centres ? <p>Boxed crosses mark the two KMeans centres C0 = ({number(ringData.kmeans_centers[0][0], 3)}, {number(ringData.kmeans_centers[0][1], 3)}) and C1 = ({number(ringData.kmeans_centers[1][0], 3)}, {number(ringData.kmeans_centers[1][1], 3)}); the dashed line is their equal-distance boundary. Hue follows the KMeans assignment.</p> : <p>Amber chords 0–1 and 12–13 are the two adjacent lengths; the dashed 0–12 segment is the shortest cross-ring distance, 2. Only some IDs are printed; the table lists all 48.</p>}</>;
}
function D21() {
  return <Figure id="D21" sentence="The 48 points lie on two circles: 12 at radius 1 and 36 at radius 3. Both adjacent chords are below ε = .6 and the rings are 2 apart, so density at ε = .6, minimum 3 recovers the two rings (ARI 1). Two-centre KMeans on the same points scores ARI −0.016." after={<><Table caption="Geometry and the two comparisons" headers={['Quantity', 'Value', 'Why it matters']} rows={[["Inner adjacent chord", number(2 * Math.sin(Math.PI / 12), 6), '2 sin(π/12), below .6'], ["Outer adjacent chord", number(6 * Math.sin(Math.PI / 36), 6), '6 sin(π/36), below .6'], ["Closest cross-ring distance", 2, 'above .6'], ["Density core rows", ringData.dbscan_core_count, 'each sees itself and two neighbours'], ["Density ARI", ringData.dbscan_ari, 'against ring identity'], ["KMeans ARI", number(ringData.kmeans_ari, 3), 'two centres, against ring identity']]} /><Table caption="All 48 coordinates and both memberships" headers={['ID', 'x', 'y', 'Density group', 'KMeans group']} rows={ringData.coordinates.map((r, i) => [i, number(r[0], 6), number(r[1], 6), ringData.dbscan_labels[i], ringData.kmeans_labels[i]])} /></>}>
    <div className="db-pair"><section><h4>Density membership</h4><RecordedRing /></section><section><h4>KMeans centre assignment</h4><RecordedRing centres /></section></div>
  </Figure>;
}
export const observedDrawings = {
  D16,
  D17,
  D18,
  D19,
  D20,
  D21,
  D64
};

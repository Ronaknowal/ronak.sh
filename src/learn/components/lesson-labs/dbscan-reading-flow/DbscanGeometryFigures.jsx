import React, { useState } from 'react';
import { anisotropic, uniformGeometry, equatorialArc, numericScaler, roleRows, trailProvider } from '../../../data/dbscan-reading-flow/dbscan-geometry-models.mjs';
import { Figure, Canvas, Plane, Trail, Arrow, Table, CellStrip, NumericControl, number, hues, focus, line } from './DbscanDrawingPrimitives.jsx';
const panelHeight = width => Math.min(width * .46, 200);
function D13() {
  const [scale, setScale] = useState(1),
    state = anisotropic(scale),
    original = [{
      id: 'p',
      coordinates: [0, 0],
      role: 'core',
      label: 0,
      dx: -9,
      dy: 22
    }, {
      id: 'q',
      coordinates: [1, 1],
      label: 1
    }];
  return <Figure id="D13" sentence={`Only the second feature is multiplied: q = (1, 1) becomes (1, ${number(scale)}). The original distance is √2 = ${number(state.original)}; the changed distance is √(1 + s²) = ${number(state.distance)}, so q is ${state.included ? 'inside' : 'outside'} the radius-2 disk. At s = 1 nothing changes.`} after={<CellStrip label="q's two feature cells after the change" values={['x: 1 → 1', `y: 1 → ${number(scale)} (s × 1)`]} />}><section><h4>Original coordinates</h4><Plane rows={original} domain={[-2.4, 2.4, -2.4, 2.4]} disk={{
          x: 0,
          y: 0,
          radius: 2
        }} height={panelHeight} label="Original p and q with the radius-2 disk" /></section><section><h4>Second feature multiplied by s</h4><Plane rows={[original[0], {
          ...original[1],
          coordinates: state.q
        }]} domain={[-2.4, 2.4, -2.4, Math.max(2.4, scale + 1)]} disk={{
          x: 0,
          y: 0,
          radius: 2
        }} height={panelHeight} label="Changed coordinates with the radius-2 disk" /></section><section><h4>The same rule drawn in the original units</h4><Plane rows={original} domain={[-2.4, 2.4, -2.4, 2.4]} ellipse={state.ellipseRadii} height={panelHeight} label="Ellipse x squared plus s squared y squared at most 4 in the original coordinates" /><p>x² + s²y² ≤ 4: half-widths 2 and {number(2 / scale)} in the original units.</p></section><NumericControl label="Scale s of feature 2" value={scale} onChange={setScale} min={1} max={10} step={.01} onReset={() => setScale(1)} resetValue={1} /></Figure>;
}
function D14() {
  const [scale, setScale] = useState(1),
    state = uniformGeometry(scale),
    base = roleRows(trailProvider, 1, 4),
    copy = base.map((r, i) => ({
      ...r,
      coordinates: state.provider.observations[i].coordinates
    }));
  return <Figure id="D14" sentence={`Every coordinate and ε are multiplied by a = ${number(scale, 6)}. D's interval becomes [${number(-2 * scale, 6)}, 0] and I stays on its closed boundary. All ten rosters ${state.agrees ? 'match' : 'do not match'} the original rosters, so roles and groups are unchanged.`} after={<Table caption="Rosters in both units" headers={['ID', 'Original roster', 'Converted roster']} rows={base.map((r, i) => [r.id, state.rosters[i].join(', '), state.rosters[i].join(', ')])} />}><section><h4>Original units, ε = 1</h4><Trail rows={base} selected={3} /></section><section><h4>Converted units, ε = {number(scale, 6)}</h4><Trail rows={copy} selected={3} eps={scale} unit="converted length units" /></section><NumericControl label="Unit factor a" value={scale} onChange={setScale} min={1} max={1000} step={.001} log onReset={() => setScale(1)} resetValue={1} /></Figure>;
}
function Globe({
  west
}) {
  const state = equatorialArc(west);
  return <Canvas height={(width, rem) => Math.min(width * .75, 15 * rem)} label={`Equator seen from above the pole: east 179 degrees and west ${number(west)} degrees joined by the shorter arc of ${number(state.theta, 6)} radians`}>{({
      width,
      height,
      rem
    }) => {
      const radius = Math.min(width / 2 - 1.5 * rem, height / 2 - 1.6 * rem),
        cx = width / 2,
        cy = height / 2,
        angle = d => (d + 90) * Math.PI / 180,
        X = d => cx + radius * Math.cos(angle(d)),
        Y = d => cy - radius * Math.sin(angle(d));
      let delta = (west - 179 + 540) % 360 - 180;
      const pts = Array.from({
        length: 41
      }, (_, i) => [X(179 + delta * i / 40), Y(179 + delta * i / 40)]);
      return <g><circle cx={cx} cy={cy} r={radius} fill="none" stroke={line} /><line x1={cx} y1={cy} x2={X(0)} y2={Y(0)} stroke={line} strokeDasharray="3 3" /><polyline points={pts.map(p => p.join(',')).join(' ')} stroke={focus} strokeWidth="5" fill="none" /><line x1={cx} y1={cy} x2={X(179)} y2={Y(179)} stroke={hues[0]} /><line x1={cx} y1={cy} x2={X(west)} y2={Y(west)} stroke={hues[1]} /><circle cx={X(179)} cy={Y(179)} r={5} fill={hues[0]} /><circle cx={X(west)} cy={Y(west)} r={5} fill={hues[1]} /><circle cx={cx} cy={cy} r={3} fill={line} /><text className="db-point-label" x={X(0)} y={Y(0) - .5 * rem} textAnchor="middle">0°</text><text className="db-point-label" style={{fill: hues[0]}} x={0} y={height - .3 * rem}>E 179°</text><text className="db-point-label" style={{fill: hues[1]}} x={width} y={height - .3 * rem} textAnchor="end">W {number(west)}°</text></g>;
    }}</Canvas>;
}
function D15() {
  const [west, setWest] = useState(-179),
    state = equatorialArc(west);
  return <Figure id="D15" sentence={`East stays at 179°. West ${number(west)}° is ${number(state.radians, 6)} rad. The shorter arc is θ = ${number(state.theta, 6)} rad, which is ${number(state.km, 3)} km on a sphere of radius 6371.0088 km. At west = 179° the two points coincide and θ = 0.`} after={<><Table caption="Unit conversion, step by step" headers={['Quantity', 'Degrees', 'Radians or length']} rows={[["East longitude", 179, number(state.eastRadians, 9)], ["West longitude", number(west), number(state.radians, 9)], ["Shorter arc θ", number(state.theta * 180 / Math.PI, 6), `${number(state.theta, 9)} rad`], ["Radius × θ", "6371.0088 km", `${number(state.km, 6)} km`]]} /><section><h4>Different longitude labels at one pole</h4><Canvas height={(_, rem) => 8 * rem} label="Two meridians meet at the north pole; their longitude labels do not separate that one point">{({
          width,
          height,
          rem
        }) => <g><path d={`M${1.5 * rem},${height - 1.6 * rem}Q${width / 2},${2.2 * rem - (height - 1.6 * rem - 2.2 * rem)} ${width - 1.5 * rem},${height - 1.6 * rem}`} fill="none" stroke={line} /><path d={`M${width * .35},${height - 1.6 * rem}Q${width / 2},${2.2 * rem - (height - 1.6 * rem - 2.2 * rem) / 3} ${width * .65},${height - 1.6 * rem}`} fill="none" stroke={line} /><circle cx={width / 2} cy={2.2 * rem} r="6" fill={focus} /><text className="db-point-label" x={width / 2} y={1.1 * rem} textAnchor="middle">north pole</text><text className="db-point-label" x={.3 * rem} y={height - .3 * rem}>λ₁</text><text className="db-point-label" x={width - .3 * rem} y={height - .3 * rem} textAnchor="end">λ₂</text></g>}</Canvas><p>Latitude +90° with longitude λ₁ or λ₂ is one physical point; their angular separation is 0.</p></section></>}><Globe west={west} /><NumericControl label="West longitude in degrees" value={west} onChange={setWest} min={-180} max={180} step={.1} onReset={() => setWest(-179)} resetValue={-179} /></Figure>;
}
function ArithmeticLane({
  title,
  values,
  result,
  operation,
  color
}) {
  return <section><h4 style={{
      color
    }}>{title}</h4><CellStrip label="Training cells" values={values} /><Canvas height={(_, rem) => 4.4 * rem} label={`${title}: the four values feed ${operation}, giving ${result}`}>{({
        width,
        rem
      }) => <g><Arrow x1={.5 * rem} y1={2.6 * rem} x2={width * .45} y2={2.6 * rem} color={color} label={operation} /><Arrow x1={width * .5} y1={2.6 * rem} x2={width - .5 * rem} y2={2.6 * rem} color={color} /><text className="db-point-label" x={width - .5 * rem} y={4.1 * rem} textAnchor="end">{result}</text></g>}</Canvas></section>;
}
function D61() {
  const s = numericScaler();
  return <Figure id="D61" sentence={`Only the training rows supply the mean (3, 30) and the population variances (2.5, 250), each a sum divided by 4. The stored scales are ${number(s.scale[0], 6)} and ${number(s.scale[1], 6)}. Held-out Q = (3, 90) becomes (0, ${number(s.queryTransformed[1], 6)}); Q sends nothing back into the training means or scales.`} after={<><Table caption="Deviations, squares and the population variance (divide by 4)" headers={['Step', 'x feature', 'y feature']} rows={[["Deviations", '−2, −1, 1, 2', '−20, −10, 10, 20'], ["Squared deviations", '4, 1, 1, 4', '400, 100, 100, 400'], ["Sum of squares", 10, 1000], ["Variance = sum ÷ 4", 2.5, 250], ["Scale = √variance", number(s.scale[0], 9), number(s.scale[1], 9)]]} /><CellStrip label="Stored mean array (two entries)" values={s.mean} /><CellStrip label="Stored scale array (two entries)" values={s.scale.map(x => number(x, 9))} /><Table caption="Held-out Q uses the stored arrays" headers={['Cell', 'Value', 'Minus stored mean', 'Divided by stored scale']} rows={[["Q x", 3, 0, 0], ["Q y", 90, 60, number(s.queryTransformed[1], 9)]]} /></>}><Table caption="Four training observations and their centred values" headers={['ID', 'x', 'y', 'x − mean', 'y − mean']} rows={s.rows.map((r, i) => [`T${i}`, ...r, ...s.deviations[i].map(v => number(v))])} /><div className="db-pair"><ArithmeticLane title="x feature" color={hues[0]} values={['1', '2', '4', '5']} operation="sum, ÷ 4" result="12 → mean 3" /><ArithmeticLane title="y feature" color={hues[1]} values={['10', '20', '40', '50']} operation="sum, ÷ 4" result="120 → mean 30" /></div><Plane rows={[...s.transformed.map((coordinates, i) => ({
      id: `T${i}`,
      coordinates,
      role: 'core',
      label: 0
    })), {
      id: 'Q',
      coordinates: s.queryTransformed,
      label: -1,
      role: 'query',
      selected: true
    }]} domain={[-2, 2, -2, 4.5]} label="Standardized training points T0 to T3 and the held-out Q on the same ruler" height={width => Math.min(width * .9, 330)} /><p>Q is drawn as a diamond: it is transformed but never fitted. A sample variance would divide by 3 instead; that is a different estimator.</p></Figure>;
}
export const geometryDrawings = {
  D13,
  D14,
  D15,
  D61
};

// Sections 6–9 drawings for Differential Geometry: connections, transport, curvature,
// application geometries and the optimization workflow. Values come from the model.
import { add, cellTransport, cross, diskRadiusForDistance, dot, latitudeAcceleration, norm, poincareDistance, radians, rayleighFixedStep, scale, sphereExp, sphereTransport, sphericalTriangle, subtract, unit } from '../../data/differential-geometry-reading-models.js';
import { Arrow, Axes, COLOR, Dot, Figure, Label, Line, Path, SphereCurve, SphereOutline, greatArc, num, plotFrame, sphereView, useFigureFit } from './DifferentialGeometryReadingPrimitives.jsx';

const deg = value => `${num(value, 4)}°`;

// DG19: the equator's acceleration is purely normal; a latitude circle's is not.
export function TangentAccelerationDrawing() {
  const view = sphereView({ cx: 180, cy: 132, radius: 96, azimuth: 25, elevation: 22 });
  const theta = radians(60), s = Math.sin(theta), z = Math.cos(theta);
  const lat = latitudeAcceleration(60, 115);
  const latPoint = lat.point, latNormal = lat.normal, latTangent = lat.tangent;
  const eq = latitudeAcceleration(90, 115);
  const eqPoint = eq.point, eqAccel = eq.acceleration;
  const latitude = Array.from({ length: 121 }, (_, i) => {
    const a = (2 * Math.PI * i) / 120;
    return [s * Math.cos(a), s * Math.sin(a), z];
  });
  const k = 70;
  return <Figure id="DG19" label="The equator's acceleration points straight into the sphere; a latitude circle's acceleration has a tangent part" width={360} height={260}
    caption={<>Two circles on the unit sphere, both traced at unit speed. On the equator (amber) the ambient acceleration, of length 1, points straight at the centre, so its tangent part is {num(eq.tangentLength, 6)}: the equator is a geodesic, as in section 5. On the circle at polar angle θ = 60° (cyan dashed) the acceleration has length 1/sin θ and splits into a normal part of length {num(lat.normalLength, 6)} (pale dotted) and a tangent part of length cot θ = {num(lat.tangentLength, 6)} (cyan arrow): that circle keeps turning within the surface.</>}>
    <SphereOutline view={view} meridians={[]} equator={false} />
    <SphereCurve view={view} points={latitude} color={COLOR.cyan} width={1.8} dashed />
    <SphereCurve view={view} points={greatArc([1, 0, 0], [0, 1, 0], 60, 4)} color={COLOR.amber} width={1.8} />
    <Arrow from={view.project(eqPoint)} to={view.vector(eqPoint, eqAccel, k * 0.7)} color={COLOR.neutral} width={1.8} />
    <Label x={view.vector(eqPoint, eqAccel, k * 0.7)[0] + 4} y={view.vector(eqPoint, eqAccel, k * 0.7)[1] + 14} size={11} color={COLOR.neutral}>all normal</Label>
    <Line from={view.project(latPoint)} to={view.vector(latPoint, latNormal, k)} color={COLOR.neutral} dotted width={2} />
    <Arrow from={view.project(latPoint)} to={view.vector(latPoint, latTangent, k)} color={COLOR.cyan} />
    <Label x={view.vector(latPoint, latTangent, k)[0] - 4} y={view.vector(latPoint, latTangent, k)[1] - 8} anchor="end" color={COLOR.cyan} size={11.5}>tangent part</Label>
    <Dot at={view.project(eqPoint)} color={COLOR.amber} r={3.5} />
    <Dot at={view.project(latPoint)} color={COLOR.cyan} r={3.5} />
  </Figure>;
}

// DG17: along a straight line the polar basis turns and stretches while the velocity stays fixed.
export function MovingFrameDrawing() {
  const fit = useFigureFit();
  const f = plotFrame({ x0: -2.4, x1: 2.4, y0: -0.4, y1: 2.2, left: 20, right: 340, top: 16, bottom: 190 });
  const P = ([x, y]) => [f.X(x), f.Y(y)];
  const unitPx = f.X(1) - f.X(0);
  const times = [-1.5, -0.5, 0.5, 1.5];
  return <Figure id="DG17" label="Polar basis vectors at four points of a straight line: they rotate and change length while the velocity stays constant" width={360} height={238} fit={fit}
    caption={<>The straight line (t, 1) is crossed by the plane polar coordinates (r, ψ). At each marked point the basis ∂<sub>r</sub> (pale, length 1) points away from the origin and ∂<sub>ψ</sub> (pale dashed, length r, drawn on the same scale) points around it; both turn as t changes, and ∂<sub>ψ</sub> stretches. The velocity (amber, (1, 0) every time) does not change at all. A connection is the bookkeeping that separates the turning basis from real change.</>}>
    <Line from={P([-2.4, 1])} to={P([2.4, 1])} color={COLOR.grid} width={1.2} />
    <Dot at={P([0, 0])} color={COLOR.neutral} r={3} />
    <Label x={P([0, 0])[0] + 6} y={P([0, 0])[1] + 14} size={11}>origin</Label>
    {times.map(t => {
      const r = Math.hypot(t, 1), psi = Math.atan2(1, t);
      const base = P([t, 1]);
      const radial = [base[0] + 0.55 * unitPx * Math.cos(psi), base[1] - 0.55 * unitPx * Math.sin(psi)];
      const angular = [base[0] - 0.55 * unitPx * r * Math.sin(psi), base[1] - 0.55 * unitPx * r * Math.cos(psi)];
      return <g key={t}>
        <Line from={P([0, 0])} to={base} color={COLOR.faint} width={1} dotted />
        <Arrow from={base} to={radial} color={COLOR.neutral} width={1.8} head={7} />
        <Arrow from={base} to={angular} color={COLOR.neutral} width={1.8} head={7} dashed />
        <Arrow from={base} to={[base[0] + 0.5 * unitPx, base[1]]} color={COLOR.amber} width={2.2} head={7} />
        {/* Compact layouts keep "r =" on the first point only, so the enlarged labels stay apart. */}
        <Label x={base[0] + (fit.compact && t === times[0] ? 34 : 14)} y={base[1] - 30} anchor={fit.compact && t === times[0] ? 'end' : 'middle'} size={10.5} color={COLOR.neutral}>{fit.compact && t !== times[0] ? '' : 'r = '}{num(r, 3)}</Label>
      </g>;
    })}
    <Label x={340} y={228} anchor="end" color={COLOR.amber} size={11}>velocity (1, 0) everywhere</Label>
  </Figure>;
}

// DG20: carrying the same arrow from N to P along two routes gives arrivals 90° apart.
export function RouteDependenceDrawing() {
  const view = sphereView({ cx: 180, cy: 138, radius: 100, azimuth: 45, elevation: 28 });
  const N = [0, 0, 1], P = [1, 0, 0], Q = [0, 1, 0];
  const start = [1, 0, 0];
  const direct = sphereTransport(N, P, start);
  const via = sphereTransport(Q, P, sphereTransport(N, Q, start));
  const angle = Math.acos(Math.max(-1, Math.min(1, dot(direct, via)))) * 180 / Math.PI;
  const k = 46;
  return <Figure id="DG20" label="The arrow (1, 0, 0) carried from N to P directly arrives as (0, 0, minus 1); carried via Q it arrives as (0, minus 1, 0)" width={360} height={270}
    caption={<>Start at the north pole N with the arrow (1, 0, 0) (pale). Carried straight down the meridian to P = (1, 0, 0) (amber route), it arrives as ({direct.map(v => num(v, 6)).join(', ')}). Carried first to Q = (0, 1, 0) and then along the equator to P (cyan dashed route), it arrives as ({via.map(v => num(v, 6)).join(', ')}). Same start, same end, arrivals {num(angle, 4)}° apart: parallel transport depends on the path.</>}>
    <SphereOutline view={view} meridians={[]} equator={false} />
    <SphereCurve view={view} points={greatArc(N, P)} color={COLOR.amber} width={2.4} />
    <SphereCurve view={view} points={greatArc(N, Q)} color={COLOR.cyan} width={2.2} dashed />
    <SphereCurve view={view} points={greatArc(Q, P)} color={COLOR.cyan} width={2.2} dashed />
    <Arrow from={view.project(N)} to={view.vector(N, start, k)} color={COLOR.neutral} />
    <Arrow from={view.project(P)} to={view.vector(P, direct, k)} />
    <Arrow from={view.project(P)} to={view.vector(P, via, k)} color={COLOR.cyan} dashed />
    {[[N, 'N', -14, -8], [P, 'P', -10, 20], [Q, 'Q', 10, 16]].map(([point, name, dx, dy]) => <g key={name}>
      <Dot at={view.project(point)} color={COLOR.neutral} r={3.5} />
      <Label x={view.project(point)[0] + dx} y={view.project(point)[1] + dy}>{name}</Label>
    </g>)}
    <Label x={view.vector(P, direct, k)[0] + 6} y={view.vector(P, direct, k)[1] + 4} color={COLOR.amber} size={11}>direct</Label>
    <Label x={view.vector(P, via, k)[0] - 6} y={view.vector(P, via, k)[1] - 6} anchor="end" color={COLOR.cyan} size={11}>via Q</Label>
  </Figure>;
}

// DG21: angle sums of geodesic triangles exceed π by K × area.
export function AngleExcessDrawing() {
  const fit = useFigureFit();
  // Compact: the flat comparison triangle moves below the sphere (panel shift −150, +240).
  const second = fit.compact ? 'translate(-150 236)' : undefined;
  const view = sphereView({ cx: 110, cy: 130, radius: 84, azimuth: 45, elevation: 30 });
  const N = [0, 0, 1], P = [1, 0, 0], Q = [0, 1, 0];
  const octant = sphericalTriangle(N, P, Q);
  const h = 0.2;
  const small = [[0, 0, 1], [Math.sin(h), 0, Math.cos(h)], [0, Math.sin(h), Math.cos(h)]];
  const smallTriangle = sphericalTriangle(...small);
  const tri = [[250, 170], [340, 170], [250, 80]];
  return <Figure id="DG21" label="An octant triangle with three right angles and a small right triangle whose angles sum to just over 180 degrees" width={fit.compact ? 230 : 360} height={fit.compact ? 448 : 250} fit={fit}
    caption={<>On the sphere: the octant triangle N, P, Q has three right angles, sum {deg(octant.angleSum * 180 / Math.PI)}, so its angle excess is {num(octant.excess, 6)}: exactly its area {num(octant.area, 6)} on the unit sphere (K = 1). Flat drawing: a small right triangle with legs 0.2 rad has angle sum {deg(smallTriangle.angleSum * 180 / Math.PI)}, excess {num(smallTriangle.excess, 6)}, equal to its area {num(smallTriangle.area, 6)}. Small triangles are nearly flat; for constant K, excess = K × area.</>}>
    <SphereOutline view={view} meridians={[]} equator={false} />
    <SphereCurve view={view} points={greatArc(N, P)} color={COLOR.amber} width={2.4} />
    <SphereCurve view={view} points={greatArc(P, Q)} color={COLOR.amber} width={2.4} />
    <SphereCurve view={view} points={greatArc(Q, N)} color={COLOR.amber} width={2.4} />
    {[[N, 'N  90°', 8, -6], [P, 'P  90°', 0, 24], [Q, 'Q  90°', 8, 16]].map(([point, text, dx, dy], i) => <g key={i}>
      <Dot at={view.project(point)} color={COLOR.neutral} r={3.2} />
      <Label x={view.project(point)[0] + dx} y={view.project(point)[1] + dy} size={11.5} anchor={i === 1 ? 'middle' : 'start'}>{text}</Label>
    </g>)}
    <g transform={second}>
      <Path points={[...tri, tri[0]]} color={COLOR.amber} width={2.2} />
      <Path points={[[262, 170], [262, 158], [250, 158]]} color={COLOR.neutral} width={1.2} />
      <Label x={250} y={170} dy={1.4} size={11} color={COLOR.neutral}>legs 0.2 rad</Label>
      <Label x={250} y={170} dy={2.65} size={11} color={COLOR.neutral}>(enlarged)</Label>
      <Label x={250} y={72} size={11}>sum {deg(smallTriangle.angleSum * 180 / Math.PI)}</Label>
    </g>
  </Figure>;
}

// DG33: the curvature operator as the failure of two transport orders to agree across a small cell.
// Chart picture of the cell θ ∈ [50°, 80°], φ ∈ [0°, 40°] (3.25 drawing units per degree, θ increasing
// downward so that e_θ points down and e_φ right); every arrow is drawn in its corner's unit frame.
export function CurvatureOperatorDrawing() {
  const model = cellTransport(50, 30, 40, 60);
  const left = 40, right = 170, top = 50, bottom = 147.5;
  const p = [left, top], q = [right, bottom], pX = [left, bottom], pY = [right, top];
  const dir = angle => [Math.sin(angle), Math.cos(angle)]; // angle from e_θ (down) toward e_φ (right)
  const tip = (from, angle, length) => [from[0] + length * dir(angle)[0], from[1] + length * dir(angle)[1]];
  const long = 90, short = 40;
  const aTip = tip(q, model.xThenY, long), bTip = tip(q, model.yThenX, long);
  const zTip = tip(p, model.start, 60);
  return <Figure id="DG33" label="A small coordinate cell on the sphere: an arrow carried along X then Y and along Y then X arrives in two different directions" width={360} height={276}
    caption={<>A coordinate cell of the unit sphere, polar angle θ from 50° to 80° (downward) and longitude φ from 0° to 40° (rightward), drawn in the chart; each arrow is drawn in the unit frame of its corner. The pale arrow Z starts at p at 60° from e<sub>θ</sub>. Along X then Y (amber: down the meridian, then along the latitude circle θ = 80°) it arrives at {num((model.xThenY * 180) / Math.PI, 4)}°; along Y then X (cyan dashed: the latitude circle θ = 50° first) at {num((model.yThenX * 180) / Math.PI, 4)}°. The arrows at the other two corners show each route halfway: the meridian leg leaves the angle unchanged, and only the latitude legs turn it. The arrivals differ by {num(Math.abs(model.turn) * 180 / Math.PI, 4)}°, which is the cell's area {num(model.area, 6)} in radians, because K = 1. The dotted gap between the two tips has length {num(model.gapLength, 6)}; its leading-order estimate Rm(X, Y)Z has length ‖X‖‖Y‖ = {num(model.rmLength, 6)} here, and the ratio of the two tends to 1 as the cell shrinks (1.10 at half the side lengths, 1.05 at a quarter).</>}>
    <Path points={[p, pX, q]} color={COLOR.amber} width={2.4} />
    <Path points={[p, pY, q]} color={COLOR.cyan} width={2.2} dashed />
    <Arrow from={p} to={zTip} color={COLOR.neutral} width={2} />
    <Arrow from={pX} to={tip(pX, model.start, short)} color={COLOR.amber} width={1.8} head={7} />
    <Arrow from={pY} to={tip(pY, model.yThenX, short)} color={COLOR.cyan} width={1.8} head={7} dashed />
    <Arrow from={q} to={aTip} color={COLOR.amber} width={2.2} />
    <Arrow from={q} to={bTip} color={COLOR.cyan} width={2.2} dashed />
    <Line from={aTip} to={bTip} color={COLOR.text} width={1.4} dotted />
    {[p, q, pX, pY].map((corner, i) => <Dot key={i} at={corner} color={COLOR.neutral} r={3.2} />)}
    <Label x={p[0] - 6} y={p[1] - 8} anchor="end">p</Label>
    <Label x={q[0] - 8} y={q[1] - 8} anchor="end">q</Label>
    <Label x={left - 8} y={(top + bottom) / 2 + 4} anchor="end" color={COLOR.amber}>X</Label>
    <Label x={(left + right) / 2} y={top - 10} anchor="middle" color={COLOR.cyan}>Y</Label>
    <Label x={zTip[0] + 6} y={zTip[1] + 4} color={COLOR.neutral}>Z</Label>
    <Label x={aTip[0] + 8} y={aTip[1] + 2} color={COLOR.amber} size={11.5}>X then Y</Label>
    <Label x={bTip[0] + 8} y={bTip[1] + 8} color={COLOR.cyan} size={11.5}>Y then X</Label>
    <Label x={230} y={258} anchor="middle" color={COLOR.neutral} size={11.5}>gap ≈ Rm(X, Y)Z</Label>
  </Figure>;
}

// DG22: a cylinder unrolls without stretching; a sphere cap cannot be flattened without stretching.
export function FlatteningDrawing() {
  const s = 1;
  const capRim = 2 * Math.PI * Math.sin(s), flatRim = 2 * Math.PI * s;
  return <Figure id="DG22" label="A cylinder patch unrolls flat with its triangle unchanged; a sphere cap's rim must stretch to lie flat" width={360} height={230}
    caption={<>Left: a triangle drawn on a cylinder (pale outline) unrolls onto the plane with the same side lengths and angles, so the cylinder's intrinsic curvature is 0 although it bends in space. Right: a sphere cap of geodesic radius 1 has rim length 2π sin 1 = {num(capRim, 6)}; a flat disk of radius 1 has rim {num(flatRim, 6)}. Pressing the cap flat would stretch its rim by {num(flatRim / capRim, 6)}. Gauss's Theorema Egregium: K depends only on lengths measured within the surface.</>}>
    <ellipse cx={60} cy={60} rx={36} ry={10} fill="none" stroke={COLOR.neutral} strokeWidth="1.3" />
    <Line from={[24, 60]} to={[24, 170]} color={COLOR.neutral} />
    <Line from={[96, 60]} to={[96, 170]} color={COLOR.neutral} />
    <path d="M 24 170 A 36 10 0 0 0 96 170" fill="none" stroke={COLOR.neutral} strokeWidth="1.3" />
    <Path points={[[38, 150], [80, 140], [52, 90], [38, 150]]} color={COLOR.amber} width={2} />
    <Arrow from={[104, 115]} to={[132, 115]} color={COLOR.neutral} width={1.4} />
    <Label x={118} y={106} anchor="middle" size={10.5} color={COLOR.neutral}>unroll</Label>
    <Path points={[[140, 60], [200, 60], [200, 170], [140, 170], [140, 60]]} color={COLOR.neutral} width={1.3} />
    <Path points={[[150, 150], [196, 140], [166, 90], [150, 150]]} color={COLOR.amber} width={2} />
    {/* Side view of the cap of geodesic radius 1 on a unit sphere (60 px per unit): base half-width sin 1, height 1 − cos 1. */}
    <Path points={Array.from({ length: 41 }, (_, i) => {
      const a = -s + (2 * s * i) / 40;
      return [276 + 60 * Math.sin(a), 150 - 60 * (Math.cos(a) - Math.cos(s))];
    })} color={COLOR.neutral} width={1.6} fill="rgba(222,213,191,0.06)" />
    <Line from={[276 - 60 * Math.sin(s), 150]} to={[276 + 60 * Math.sin(s), 150]} color={COLOR.neutral} dashed />
    <Label x={276} y={108} anchor="middle" size={11}>cap: rim {num(capRim, 4)}</Label>
    <ellipse cx={276} cy={196} rx={60} ry={12} fill="none" stroke={COLOR.cyan} strokeWidth="1.6" strokeDasharray="6 4" />
    <Label x={276} y={224} anchor="middle" size={11} color={COLOR.cyan}>flat disk: rim {num(flatRim, 4)}</Label>
  </Figure>;
}

// DG23: Gauss–Bonnet on the octahedral triangulation of the sphere and on a torus.
export function GaussBonnetDrawing() {
  const fit = useFigureFit();
  // Compact: the torus moves below the sphere (panel shift −162, +232) and the drawing narrows to 200.
  const torusShift = fit.compact ? 'translate(-162 232)' : undefined, sphereShift = fit.compact ? 'translate(8 0)' : undefined;
  const view = sphereView({ cx: 92, cy: 120, radius: 72, azimuth: 35, elevation: 25 });
  const faceExcess = sphericalTriangle([1, 0, 0], [0, 1, 0], [0, 0, 1]).excess;
  const big = 2, tube = 1;
  const tilt = radians(62);
  const torusPoint = (u, v) => {
    const x = (big + tube * Math.cos(v)) * Math.cos(u), y = (big + tube * Math.cos(v)) * Math.sin(u), z = tube * Math.sin(v);
    return [262 + 26 * x, 122 - 26 * (y * Math.cos(tilt) + z * Math.sin(tilt))];
  };
  const tubeCurves = Array.from({ length: 16 }, (_, i) => (2 * Math.PI * i) / 16);
  const rings = Array.from({ length: 8 }, (_, j) => -Math.PI + (2 * Math.PI * j) / 8);
  return <Figure id="DG23" label="The sphere cut into eight octant triangles, and a torus whose outer part has positive and inner part negative curvature" width={fit.compact ? 200 : 360} height={fit.compact ? 470 : 250} wide fit={fit}
    caption={<>Sphere: the three coordinate great circles cut the unit sphere into 8 octant triangles, with V − E + F = 6 − 12 + 8 = 2 (the Euler characteristic χ from Topology). Each triangle has angle excess {num(faceExcess, 6)} = ∫K dA over it, so the total is 8 × π/2 = 4π = 2π·χ. Torus: radii 2 and 1. Its outer half has K &gt; 0, up to 1/3 (solid rings); its inner half has K &lt; 0, down to −1 (dotted rings). They cancel: ∫K dA = 0 = 2π·χ with χ = 1 − 2 + 1 = 0.</>}>
    <g transform={sphereShift}>
      <SphereOutline view={view} meridians={[0, 90]} />
      {[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(p => view.depth(p) > 0).map((p, i) => <Dot key={i} at={view.project(p)} color={COLOR.amber} r={3.5} />)}
      <Label x={92} y={218} anchor="middle" size={11} color={COLOR.neutral}>V − E + F = 2</Label>
    </g>
    <g transform={torusShift}>
    {tubeCurves.map(u => <Path key={`u${u}`} points={Array.from({ length: 49 }, (_, i) => torusPoint(u, -Math.PI + (2 * Math.PI * i) / 48))} color={COLOR.grid} width={0.9} />)}
    {rings.map(v => <Path key={`v${v}`} points={Array.from({ length: 97 }, (_, i) => torusPoint((2 * Math.PI * i) / 96, v))}
      color={COLOR.neutral} width={Math.cos(v) > 0 ? 1.5 : 1.3} dotted={Math.cos(v) <= 0} />)}
    <Label x={262} y={36} anchor="middle" size={11} color={COLOR.neutral}>outer (solid): K up to 1/3</Label>
    <Label x={262} y={218} anchor="middle" size={11} color={COLOR.neutral}>inner (dotted): K down to −1</Label>
    </g>
  </Figure>;
}

// DG24: the mean of directions depends on the loss.
export function CircleMeansDrawing() {
  const centres = [[90, 120], [270, 120]], r = 66;
  const ray = (c, angleDeg, length = r + 14) => [c[0] + length * Math.cos(radians(angleDeg)), c[1] - length * Math.sin(radians(angleDeg))];
  const chord = Math.atan2(1, 2) * 180 / Math.PI;
  return <Figure id="DG24" label="Two circle-mean examples: data at 0, 0 and 90 degrees, and data at 0 and 180 degrees" width={360} height={240}
    caption={<>Left: data at 0°, 0° and 90° (pale dots). Averaging the unit vectors and normalizing gives the chord mean {num(chord, 6)}° (cyan dashed); minimizing squared arc distance gives the intrinsic mean 30° (amber). Right: data at 0° and 180°. The vector average is zero and has no direction; squared arc distance has two minimizers, +90° and −90° (amber). A mean is defined by its loss.</>}>
    {centres.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={r} fill="none" stroke={COLOR.grid} strokeWidth="1.2" />)}
    {[0, 0, 90].map((a, i) => <Dot key={i} at={ray(centres[0], a, r)} color={COLOR.neutral} r={i === 1 ? 7 : 4} open={i === 1} />)}
    <Arrow from={centres[0]} to={ray(centres[0], chord)} color={COLOR.cyan} dashed />
    <Arrow from={centres[0]} to={ray(centres[0], 30)} />
    <Label x={ray(centres[0], 30)[0] + 4} y={ray(centres[0], 30)[1] - 8} color={COLOR.amber} size={11}>30°</Label>
    <Label x={ray(centres[0], chord)[0] + 4} y={ray(centres[0], chord)[1] + 4} dy={1.1} color={COLOR.cyan} size={11}>{num(chord, 3)}°</Label>
    {[0, 180].map(a => <Dot key={a} at={ray(centres[1], a, r)} color={COLOR.neutral} />)}
    <Arrow from={centres[1]} to={ray(centres[1], 90)} />
    <Arrow from={centres[1]} to={ray(centres[1], -90)} />
    <Label x={ray(centres[1], 90)[0] + 6} y={ray(centres[1], 90)[1] + 4} color={COLOR.amber} size={11}>+90°</Label>
    <Label x={ray(centres[1], -90)[0] + 6} y={ray(centres[1], -90)[1]} color={COLOR.amber} size={11}>−90°</Label>
    <Label x={centres[1][0]} y={centres[1][1] + r + 14} dy={1.6} anchor="middle" size={10.5} color={COLOR.cyan}>average = 0</Label>
  </Figure>;
}

// 2×2 symmetric positive-definite helpers for DG25.
function eig2(M) {
  const [[a, b], [, d]] = M;
  const mean = (a + d) / 2, radius = Math.hypot((a - d) / 2, b);
  const l1 = mean + radius, l2 = mean - radius;
  const angle = 0.5 * Math.atan2(2 * b, a - d);
  return { values: [l1, l2], vectors: [[Math.cos(angle), Math.sin(angle)], [-Math.sin(angle), Math.cos(angle)]] };
}
function spdFun(M, fn) {
  const { values, vectors } = eig2(M);
  const out = [[0, 0], [0, 0]];
  values.forEach((value, k) => {
    const v = vectors[k], w = fn(value);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) out[i][j] += w * v[i] * v[j];
  });
  return out;
}
const mm = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
const lin = (A, B, t) => A.map((row, i) => row.map((value, j) => (1 - t) * value + t * B[i][j]));
const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
export function covariancePaths(t) {
  const c = Math.cos(radians(60)), s = Math.sin(radians(60));
  const T1 = [[2, 0], [0, 0.5]];
  const Rm = [[c, -s], [s, c]], RmT = [[c, s], [-s, c]];
  const T2 = mm(mm(Rm, T1), RmT);
  const arithmetic = lin(T1, T2, t);
  const logEuclid = spdFun(lin(spdFun(T1, Math.log), spdFun(T2, Math.log), t), Math.exp);
  const root = spdFun(T1, Math.sqrt), inverseRoot = spdFun(T1, v => 1 / Math.sqrt(v));
  const affine = mm(mm(root, spdFun(mm(mm(inverseRoot, T2), inverseRoot), v => v ** t)), root);
  return { T1, T2, arithmetic, logEuclid, affine, dets: [det2(arithmetic), det2(logEuclid), det2(affine)] };
}

// DG25: covariance ellipses along three interpolation paths; the arithmetic path swells.
export function CovariancePathsDrawing() {
  const ts = [0, 0.25, 0.5, 0.75, 1];
  const rows = [['arithmetic', 'arithmetic', COLOR.cyan, true], ['log-Euclidean', 'logEuclid', COLOR.neutral, false], ['affine-invariant', 'affine', COLOR.amber, false]];
  const ellipse = (M, cx, cy, k = 17) => {
    const { values, vectors } = eig2(M);
    return Array.from({ length: 61 }, (_, i) => {
      const a = (2 * Math.PI * i) / 60;
      const p = add(scale(vectors[0], Math.sqrt(values[0]) * Math.cos(a)), scale(vectors[1], Math.sqrt(values[1]) * Math.sin(a)));
      return [cx + k * p[0], cy - k * p[1]];
    });
  };
  const middle = covariancePaths(0.5);
  return <Figure id="DG25" label="Covariance ellipses along the arithmetic, log-Euclidean and affine-invariant paths between two rotated covariances" width={360} height={260}
    caption={<>Each ellipse is the unit contour of a 2×2 covariance at path fraction t = 0, 0.25, 0.5, 0.75, 1, from diag(2, 0.5) to the same matrix rotated by 60°. Both endpoints have determinant 1. The arithmetic path (cyan dashed) swells to determinant {num(middle.dets[0], 6)} at t = 0.5; the log-Euclidean (pale) and affine-invariant (amber) midpoints keep determinant {num(middle.dets[1], 6)} and {num(middle.dets[2], 6)}, and differ from each other by a Frobenius distance of {num(Math.hypot(...middle.logEuclid.flat().map((v, i) => v - middle.affine.flat()[i])), 6)}.</>}>
    {rows.map(([name, key, color, dashed], row) => <g key={key}>
      <Label x={6} y={50 + row * 80 - 26} size={11} color={color}>{name}</Label>
      {ts.map((t, i) => <Path key={t} points={ellipse(covariancePaths(t)[key], 44 + i * 70, 56 + row * 80)} color={color} width={1.7} dashed={dashed} />)}
      <Label x={330} y={50 + row * 80 - 26} anchor="end" size={10.5} color={COLOR.neutral}>det at t = 0.5: {num(covariancePaths(0.5).dets[row], 4)}</Label>
    </g>)}
  </Figure>;
}

// DG26: Bernoulli Fisher coordinate u = 2 arcsin √p crowds equal-distance ticks toward the ends.
export function FisherCoordinateDrawing() {
  const left = 30, right = 330, top = 60, bottom = 150;
  const X = p => left + p * (right - left);
  const U = u => left + (u / Math.PI) * (right - left);
  const ticks = Array.from({ length: 7 }, (_, k) => (k + 1) * Math.PI / 8);
  return <Figure id="DG26" label="Equally spaced Fisher-distance ticks on the u axis connect to probabilities crowded toward 0 and 1" width={360} height={200}
    caption={<>Top: the coordinate u = 2 arcsin √p, in which the Bernoulli Fisher metric is du², with ticks every π/8 of statistical distance. Bottom: the same ticks on the probability axis land at p = {ticks.map(u => num(Math.sin(u / 2) ** 2, 6)).join(', ')}, crowding toward 0 and 1. The whole axis has finite length π, so the missing endpoints p = 0 and p = 1 are a finite distance away: this manifold is not complete.</>}>
    <Line from={[left, top]} to={[right, top]} color={COLOR.amber} width={2} />
    <Line from={[left, bottom]} to={[right, bottom]} color={COLOR.neutral} width={2} />
    <Label x={left} y={top - 14} size={11} color={COLOR.amber}>u = 2 arcsin √p (distance), length π</Label>
    <Label x={left + 22} y={bottom + 4} dy={2.2} size={11} color={COLOR.neutral}>probability p</Label>
    {ticks.map(u => <Line key={u} from={[U(u), top]} to={[X(Math.sin(u / 2) ** 2), bottom]} color={COLOR.grid} width={1} />)}
    {ticks.map(u => <g key={`t${u}`}><Dot at={[U(u), top]} r={3} /><Dot at={[X(Math.sin(u / 2) ** 2), bottom]} color={COLOR.neutral} r={3} /></g>)}
    {[0, 1].map(p => <g key={p}><Dot at={[X(p), bottom]} color={COLOR.neutral} open r={4.5} /><Label x={X(p)} y={bottom + 4} dy={1} anchor="middle" size={11}>{p}</Label></g>)}
    {[0, Math.PI].map((u, i) => <Dot key={i} at={[U(u), top]} color={COLOR.amber} open r={4.5} />)}
  </Figure>;
}

// Hyperbolic geodesic through two points of the Poincaré disk: an arc of the circle orthogonal to the rim.
function diskGeodesic(p, q, n = 40) {
  const cr = (a, b) => a[0] * b[1] - a[1] * b[0];
  if (Math.abs(cr(p, q)) < 1e-9) return Array.from({ length: n + 1 }, (_, i) => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]);
  const pStar = scale(p, 1 / dot(p, p));
  // circumcentre of p, q, p*
  const [ax, ay] = p, [bx, by] = q, [cx, cy] = pStar;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
  const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
  const radius = Math.hypot(ax - ux, ay - uy);
  let a0 = Math.atan2(ay - uy, ax - ux), a1 = Math.atan2(by - uy, bx - ux);
  let delta = a1 - a0;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i) => [ux + radius * Math.cos(a0 + delta * i / n), uy + radius * Math.sin(a0 + delta * i / n)]);
}

// DG27: a binary tree with equal hyperbolic edge lengths fits in the Poincaré disk.
export function PoincareDiskDrawing() {
  const cx = 180, cy = 132, R = 112;
  const S = ([x, y]) => [cx + R * x, cy - R * y];
  const depths = [1.5, 3, 4.5].map(diskRadiusForDistance);
  const nodes = [[[0, 0]]];
  [2, 4, 8].forEach((count, level) => {
    nodes.push(Array.from({ length: count }, (_, i) => {
      const angle = (2 * Math.PI * (i + 0.5)) / count + radians(45);
      return [depths[level] * Math.cos(angle), depths[level] * Math.sin(angle)];
    }));
  });
  const a = [0.5, 0], b = [0, 0.5];
  return <Figure id="DG27" label="Poincaré disk with a depth-three binary tree whose levels sit at hyperbolic distance 1.5, 3 and 4.5 from the centre, and one geodesic arc" width={360} height={264}
    caption={<>The Poincaré disk, with metric 4|dx|²/(1 − |x|²)². Geodesics are diameters and arcs that meet the rim at right angles. The tree's levels sit at hyperbolic distance 1.5, 3 and 4.5 from the centre, which is Euclidean radius {depths.map(r => num(r, 6)).join(', ')}: they crowd toward the rim, yet each level is 1.5 farther out. A circle of hyperbolic radius ρ has length 2π sinh ρ ({num(2 * Math.PI * Math.sinh(1.5), 6)}, {num(2 * Math.PI * Math.sinh(3), 6)}, {num(2 * Math.PI * Math.sinh(4.5), 6)}), so each level has room for twice as many nodes. The cyan dashed arc joins (0.5, 0) and (0, 0.5) at distance {num(poincareDistance(a, b), 6)}.</>}>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.neutral} strokeWidth="1.6" />
    {depths.map(r => <circle key={r} cx={cx} cy={cy} r={R * r} fill="none" stroke={COLOR.grid} strokeWidth="0.9" strokeDasharray="2 4" />)}
    {nodes.slice(1).map((level, depth) => level.map((node, i) => {
      const parent = nodes[depth][Math.floor(i / 2)];
      return <Path key={`${depth}-${i}`} points={diskGeodesic(parent, node).map(S)} color={COLOR.amber} width={1.8} />;
    }))}
    {nodes.flat().map((node, i) => <Dot key={i} at={S(node)} r={i === 0 ? 4.5 : 3} />)}
    <Path points={diskGeodesic(a, b).map(S)} color={COLOR.cyan} width={2} dashed />
    <Dot at={S(a)} color={COLOR.cyan} r={3.5} /><Dot at={S(b)} color={COLOR.cyan} r={3.5} />
    <Label x={S(a)[0] + 6} y={S(a)[1] + 14} size={10.5} color={COLOR.cyan}>(0.5, 0)</Label>
    <Label x={S(b)[0] + 6} y={S(b)[1] - 6} size={10.5} color={COLOR.cyan}>(0, 0.5)</Label>
  </Figure>;
}

// DG29: fixed-step descent on the sphere: step 0.1 settles, step 0.4 overshoots into a 2-cycle.
export function StepSizeDrawing() {
  const runs = [rayleighFixedStep(0.1, 66), rayleighFixedStep(0.4, 200)];
  const views = [sphereView({ cx: 90, cy: 92, radius: 68, azimuth: 20, elevation: 20 }), sphereView({ cx: 270, cy: 92, radius: 68, azimuth: 20, elevation: 20 })];
  const f = plotFrame({ x0: 0, x1: 12, y0: -0.6, y1: 0.6, left: 46, right: 330, top: 214, bottom: 304 });
  const marks = [[[1, 0, 0], 'min'], [[0, 1, 0], 'saddle'], [[0, 0, 1], 'max']];
  return <Figure id="DG29" label="Two descent traces on the sphere and their z coordinates: step 0.1 settles at the minimum, step 0.4 alternates" width={360} height={360}
    caption={<>Minimizing xᵀHx with H = diag(1, 2, 4) from (1, 1, 1)/√3, each step moves against the tangent gradient and normalizes. With fixed step 0.1 (amber) the z-coordinates {runs[0].trace.slice(0, 4).map(x => num(x[2], 6)).join(', ')}, … shrink and the run reaches the minimum, value {num(runs[0].value, 6)}. With fixed step 0.4 (cyan dashed) they read {runs[1].trace.slice(0, 5).map(x => num(x[2], 6)).join(', ')}, …: they alternate in sign and grow, then lock into a 2-cycle with |z| = {num(Math.abs(runs[1].trace[200][2]), 6)} and value {num(runs[1].value, 6)}. At the minimum the objective's curvature along z is 6 (along y, 2), so a step of 0.4 multiplies the z-error by 1 − 6·0.4 = −1.4 and overshoots. Backtracking, section 9's algorithm, shortens such steps automatically: from this start, with first step 1 and tolerance 10⁻⁶, it is stationary after 23 iterations.</>}>
    {views.map((view, panel) => <g key={panel}>
      <SphereOutline view={view} meridians={[]} />
      <Path points={runs[panel].trace.slice(0, panel === 0 ? 20 : 13).map(view.project)} color={panel === 0 ? COLOR.amber : COLOR.cyan} width={1.8} dashed={panel === 1} />
      {runs[panel].trace.slice(0, panel === 0 ? 20 : 13).map((p, i) => <circle key={i} cx={view.project(p)[0]} cy={view.project(p)[1]} r="2.2" fill={panel === 0 ? COLOR.amber : COLOR.cyan} />)}
      {/* Reference points and their labels are painted after the trace so the path never covers them;
          labels sit below their point, away from the trace that arrives from above. */}
      {marks.map(([p, name]) => view.depth(p) > 0 && <g key={name}>
        <Dot at={view.project(p)} color={COLOR.neutral} r={3} />
        <Label x={view.project(p)[0] + (view.project(p)[0] > view.cx + 20 ? -6 : 5)} y={view.project(p)[1] + (name === 'min' ? 18 : -8)} size={10}
          anchor={view.project(p)[0] > view.cx + 20 ? 'end' : 'start'}>{name}</Label>
      </g>)}
      <Label x={view.cx} y={view.cy + view.radius + 18} anchor="middle" size={11} color={panel === 0 ? COLOR.amber : COLOR.cyan}>step {runs[panel].step}</Label>
    </g>)}
    <Axes frame={f} xLabel="iteration k" yLabel="z coordinate" xTicks={[0, 4, 8, 12]} yTicks={[-0.5, 0, 0.5]} xFormat={v => String(v)} yFormat={v => num(v, 1)} />
    <Path points={runs[0].trace.slice(0, 13).map((p, k) => [f.X(k), f.Y(p[2])])} color={COLOR.amber} width={1.8} />
    <Path points={runs[1].trace.slice(0, 13).map((p, k) => [f.X(k), f.Y(p[2])])} color={COLOR.cyan} width={1.8} dashed />
  </Figure>;
}

// DG30: the central-difference gradient check falls with slope 2 until rounding takes over.
export function GradientCheckDrawing() {
  const H = [1, 2, 4];
  const value = x => x.reduce((sum, xi, i) => sum + H[i] * xi * xi, 0);
  const x0 = unit([1, 1, 1]);
  const gradient = x0.map((xi, i) => 2 * (H[i] * xi - value(x0) * xi));
  const tangent = unit(cross(x0, [0, 0, 1]));
  const exact = dot(gradient, tangent);
  const steps = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7];
  const errors = steps.map(e => Math.abs((value(sphereExp(x0, scale(tangent, e))) - value(sphereExp(x0, scale(tangent, -e)))) / (2 * e) - exact));
  const f = plotFrame({ x0: 1e-7, x1: 1e-1, y0: 1e-12, y1: 1e-1, left: 58, right: 330, top: 28, bottom: 200, logX: true, logY: true });
  return <Figure id="DG30" label="Log-log plot of gradient-check error against step size: slope 2, then a rounding floor" width={360} height={252}
    caption={<>Compare [f(Exp(εv)) − f(Exp(−εv))]/(2ε) with ⟨grad f, v⟩ for one tangent v. The error falls by 100 per factor 10 in ε, slope 2 (from {errors[0].toExponential(2)} at ε = 10⁻¹ to {errors[3].toExponential(2)} at 10⁻⁴), until floating-point cancellation sets a floor near 10⁻¹⁰ for smaller ε. A gradient that passes this pattern is checked; one agreement at one ε would be weak evidence.</>}>
    <Axes frame={f} xLabel="step ε" yLabel="error" xTicks={[1e-7, 1e-5, 1e-3, 1e-1]} yTicks={[1e-9, 1e-6, 1e-3]} xFormat={v => v.toExponential(0).replace('-', '−')} yFormat={v => v.toExponential(0).replace('-', '−')} />
    <Path points={steps.map((e, i) => [f.X(e), f.Y(errors[i])])} color={COLOR.amber} width={1.8} />
    {steps.map((e, i) => <Dot key={e} at={[f.X(e), f.Y(errors[i])]} r={3.5} />)}
  </Figure>;
}

// DG31: projection transport shortens an arrow; parallel transport keeps its length.
export function VectorTransportDrawing() {
  const x = [1, 0, 0], v = [0, 1, 0];
  const y = sphereExp(x, v);
  const projected = subtract(v, scale(y, dot(y, v)));
  const parallel = sphereTransport(x, y, v);
  const cx = 150, cy = 140, r = 96, k = 60;
  const S = p => [cx + r * p[0], cy - r * p[1]];
  const at = (p, w) => [cx + r * p[0] + k * w[0], cy - r * p[1] - k * w[1]];
  return <Figure id="DG31" label="An arrow moved from x to y by projection becomes shorter; moved by parallel transport it keeps length one" width={360} height={260}
    caption={<>A great-circle cross-section. The arrow (0, 1, 0) at x = (1, 0, 0) moves to y = Exp(x, (0, 1, 0)) = ({y.map(value => num(value, 6)).join(', ')}). Parallel transport (amber) gives ({parallel.map(value => num(value, 6)).join(', ')}), length {num(norm(parallel), 6)}. Projecting onto y's tangent line (cyan dashed) gives ({projected.map(value => num(value, 6)).join(', ')}), length cos 1 = {num(norm(projected), 6)}. Both are vector transports; only the first preserves length.</>}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.grid} strokeWidth="1.2" />
    <Arrow from={S(x)} to={at(x, v)} color={COLOR.neutral} />
    <Arrow from={S(y)} to={at(y, parallel)} />
    <Arrow from={S(y)} to={at(y, projected)} color={COLOR.cyan} dashed />
    <Dot at={S(x)} color={COLOR.neutral} r={3.5} /><Dot at={S(y)} color={COLOR.neutral} r={3.5} />
    <Label x={S(x)[0] + 8} y={S(x)[1] + 16}>x</Label>
    <Label x={S(y)[0] + 10} y={S(y)[1] + 14}>y</Label>
    <Label x={at(y, parallel)[0] - 6} y={at(y, parallel)[1] - 6} anchor="end" color={COLOR.amber} size={11}>parallel</Label>
    <Label x={at(y, projected)[0] - 30} y={at(y, projected)[1] + 30} anchor="end" color={COLOR.cyan} size={11}>projection</Label>
  </Figure>;
}

// DG32: a point on the Stiefel manifold St(3, 2) and its Riemannian gradient as cell grids.
export function stiefelExample() {
  const a = [1, 1, 1].map(v => v / Math.sqrt(3));
  const raw = [0, 1, 0];
  const proj = subtract(raw, scale(a, dot(a, raw)));
  const b = unit(proj);
  const X = [[a[0], b[0]], [a[1], b[1]], [a[2], b[2]]];
  const H = [1, 2, 4];
  const Z = X.map((row, i) => row.map(value => 2 * H[i] * value));
  const XtZ = [0, 1].map(i => [0, 1].map(j => X.reduce((sum, row, k) => sum + row[i] * Z[k][j], 0)));
  const sym = [0, 1].map(i => [0, 1].map(j => (XtZ[i][j] + XtZ[j][i]) / 2));
  const G = X.map((row, k) => [0, 1].map(j => Z[k][j] - (row[0] * sym[0][j] + row[1] * sym[1][j])));
  const value = X.reduce((sum, row, k) => sum + H[k] * (row[0] ** 2 + row[1] ** 2), 0);
  return { X, G, value };
}
export function StiefelDrawing() {
  const { X, G, value } = stiefelExample();
  const fit = useFigureFit();
  // Compact: the two grids stack (the second moves to x0 = 34, 160 lower) so each value keeps room in its cell.
  const grid = (M, x0, title, color, y0 = 0) => <g transform={y0 ? `translate(0 ${y0})` : undefined}>
    <Label x={x0 + 66} y={34} anchor="middle" size={11.5} color={color}>{title}</Label>
    {M.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}>
      <rect x={x0 + j * 66} y={44 + i * 34} width={64} height={32} fill="none" stroke={COLOR.grid} />
      <Label x={x0 + j * 66 + 32} y={44 + i * 34 + 21} anchor="middle" size={11.5} color={color}>{num(v, 4)}</Label>
    </g>))}
    {['col 1', 'col 2'].map((t, j) => <Label key={t} x={x0 + j * 66 + 32} y={162} anchor="middle" size={10} color={COLOR.neutral}>{t}</Label>)}
  </g>;
  return <Figure id="DG32" label="Cell grids of a point X on St(3, 2) and its Riemannian gradient" width={fit.compact ? 200 : 360} height={fit.compact ? 340 : 180} fit={fit}
    caption={<>First grid: X, the orthonormal 3×2 matrix from the QR factorization of [[1, 0], [1, 1], [1, 0]]: its columns are unit and perpendicular, so XᵀX = I, and f(X) = tr(XᵀHX) = {num(value, 6)}. Second grid: the Riemannian gradient Z − X sym(XᵀZ) with Z = 2HX. Call this gradient V. Its middle row is 0, and XᵀV + VᵀX = 0 makes it tangent: moving along −V keeps the columns orthonormal to first order.</>}>
    {grid(X, fit.compact ? 34 : 24, 'X', COLOR.neutral)}
    {fit.compact ? grid(G, 34, 'Riemannian gradient', COLOR.amber, 160) : grid(G, 200, 'Riemannian gradient', COLOR.amber)}
  </Figure>;
}

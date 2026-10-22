// Sections 1–5 drawings for Differential Geometry: charts, velocities, covectors, metrics,
// lengths, areas, and the exponential/logarithm/retraction maps. Values come from the model.
import { add, cross, dot, metricGradient, norm, radians, retractionGap, scale, sphereExp, sphereLog, sphereBandFraction, unit } from '../../data/differential-geometry-reading-models.js';
import { Arrow, Axes, COLOR, Dot, Figure, Label, Line, Path, SphereCurve, SphereOutline, greatArc, num, plotFrame, sphereView } from './DifferentialGeometryReadingPrimitives.jsx';

const circlePath = (cx, cy, r, from = 0, to = 2 * Math.PI, n = 96) => Array.from({ length: n + 1 }, (_, i) => {
  const t = from + ((to - from) * i) / n;
  return [cx + r * Math.cos(t), cy - r * Math.sin(t)];
});

// DG01: an ambient step leaves the sphere; a valid next state stays on it.
export function ValidStateDrawing() {
  const view = sphereView({ cx: 165, cy: 128, radius: 92, azimuth: 35, elevation: 24 });
  // x faces the viewer; the step mostly runs across the screen (screen-right is (−sin 35°, cos 35°, 0)) and a little outward.
  const x = unit([0.62, 0.28, 0.73]);
  const ambient = [-0.33, 0.55, 0.25];
  const off = add(x, ambient);
  const tangent = add(ambient, scale(x, -dot(x, ambient)));
  const valid = unit(add(x, tangent));
  const offScreen = view.project(off);
  return <Figure id="DG01" label="A unit sphere with a point x, an ambient step that leaves the surface, and a valid next point on the sphere" width={360} height={250}
    caption={<>The unit sphere holds the valid directions. Adding the ambient step v = (−0.33, 0.55, 0.25) to x lands at length {num(norm(off), 4)} (cyan dashed), off the surface. Keeping only the tangent part of v and returning to the sphere gives the amber point, whose length is 1.</>}>
    <SphereOutline view={view} meridians={[35]} />
    <Arrow from={view.project(x)} to={offScreen} color={COLOR.cyan} dashed />
    <Dot at={offScreen} color={COLOR.cyan} open />
    <Label x={offScreen[0] + 8} y={offScreen[1] - 6} color={COLOR.cyan}>x + v</Label>
    <Dot at={view.project(x)} color={COLOR.neutral} />
    <Label x={view.project(x)[0] - 14} y={view.project(x)[1] + 4} anchor="end">x</Label>
    <Dot at={view.project(valid)} />
    <Label x={view.project(valid)[0] + 9} y={view.project(valid)[1] + 16} color={COLOR.amber}>valid next point</Label>
  </Figure>;
}

// DG02: removing a point from an interval leaves two pieces; from an X-crossing, four.
export function NeighbourhoodDrawing() {
  return <Figure id="DG02" label="An interval with one point removed leaves two pieces; an X crossing with its centre removed leaves four arms" width={360} height={196}
    caption="Left: a small piece of a curve with one point removed falls into 2 pieces, as an open interval does. Right: the centre of an X has no such neighbourhood; removing it leaves 4 arms, so the X is not a one-dimensional manifold at that point.">
    <Line from={[24, 92]} to={[78, 92]} color={COLOR.neutral} width={3} />
    <Line from={[94, 92]} to={[148, 92]} color={COLOR.neutral} width={3} />
    <Dot at={[86, 92]} color={COLOR.amber} open r={6} />
    <Label x={51} y={80} anchor="middle">1</Label><Label x={121} y={80} anchor="middle">2</Label>
    <Label x={86} y={128} anchor="middle" size={11.5} color={COLOR.neutral}>interval: 2 pieces</Label>
    {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => <g key={i}>
      <Line from={[262 + sx * 10, 88 + sy * 10]} to={[262 + sx * 52, 88 + sy * 52]} color={COLOR.neutral} width={3} />
      <Label x={262 + sx * 62} y={92 + sy * 62} anchor="middle">{i + 1}</Label>
    </g>)}
    <Dot at={[262, 88]} color={COLOR.amber} open r={6} />
    <Label x={262} y={186} anchor="middle" size={11.5} color={COLOR.neutral}>X crossing: 4 arms</Label>
  </Figure>;
}

// DG03: the transition map φ₊(φ₋) on the overlap of the two circle charts.
export function TransitionMapDrawing() {
  const f = plotFrame({ x0: -180, x1: 180, y0: 0, y1: 360, left: 52, right: 330, top: 22, bottom: 196 });
  return <Figure id="DG03" label="Transition map from the φ-minus chart to the φ-plus chart: two straight pieces" width={360} height={250}
    caption={<>Where both charts apply, φ₊ is a smooth function of φ₋ on each connected piece of the overlap: φ₊ = φ₋ for φ₋ in (0°, 180°), and φ₊ = φ₋ + 360° for φ₋ in (−180°, 0°). The point at 225° has labels (−135°, 225°), on the second piece. Open circles mark the excluded endpoints.</>}>
    <Axes frame={f} xLabel="φ₋ (degrees)" yLabel="φ₊ (degrees)" xTicks={[-180, -90, 0, 90, 180]} yTicks={[180, 360]} xFormat={v => num(v, 0)} yFormat={v => num(v, 0)} />
    <Line from={[f.X(0), f.Y(0)]} to={[f.X(180), f.Y(180)]} color={COLOR.rose} width={2.6} />
    <Line from={[f.X(-180), f.Y(180)]} to={[f.X(0), f.Y(360)]} color={COLOR.rose} width={2.6} />
    {[[0, 0], [180, 180], [-180, 180], [0, 360]].map(([a, b]) => <Dot key={`${a},${b}`} at={[f.X(a), f.Y(b)]} color={COLOR.rose} open r={4} />)}
    <Dot at={[f.X(-135), f.Y(225)]} />
    <Label x={f.X(-135) + 8} y={f.Y(225) + 15} color={COLOR.amber}>(−135°, 225°)</Label>
    <Label x={f.X(100)} y={f.Y(80)} color={COLOR.neutral} size={11.5}>φ₊ = φ₋</Label>
    <Label x={f.X(-160)} y={f.Y(300)} color={COLOR.neutral} size={11.5}>φ₊ = φ₋ + 360°</Label>
  </Figure>;
}

// DG04: every longitude names the north pole.
export function PoleSeamDrawing() {
  const view = sphereView({ cx: 180, cy: 140, radius: 96, azimuth: 20, elevation: 38 });
  const longitudes = [0, 60, 120, 180, 240, 300];
  const north = [0, 0, 1];
  return <Figure id="DG04" label="Meridians at six longitudes converging at the north pole" width={360} height={260}
    caption="Six meridians (lavender: along them only the polar angle θ changes) carry longitudes 0° to 300°. They all reach the north pole, so every longitude names that one point. The sphere is smooth there; only the longitude label stops distinguishing directions.">
    <SphereOutline view={view} meridians={[]} />
    {longitudes.map(longitude => {
      const lon = radians(longitude);
      const points = Array.from({ length: 61 }, (_, i) => {
        const theta = (Math.PI / 2) * (i / 60);
        return [Math.sin(theta) * Math.cos(lon), Math.sin(theta) * Math.sin(lon), Math.cos(theta)];
      });
      const end = view.project([Math.cos(lon), Math.sin(lon), 0]);
      const front = view.depth([Math.cos(lon), Math.sin(lon), 0]) >= 0;
      return <g key={longitude}>
        <SphereCurve view={view} points={points} color={COLOR.lavender} width={1.8} />
        {front && <Label x={end[0]} y={end[1] + 16} anchor="middle" color={COLOR.lavender} size={11.5}>φ = {longitude}°</Label>}
      </g>;
    })}
    <Dot at={view.project(north)} />
    <Label x={view.project(north)[0] + 10} y={view.project(north)[1] - 8} color={COLOR.amber}>pole: every φ</Label>
  </Figure>;
}

// DG05: a tangent vector is the velocity of a curve; it is perpendicular to the radius.
export function VelocityDrawing() {
  const view = sphereView({ cx: 175, cy: 130, radius: 96, azimuth: 30, elevation: 20 });
  // x faces the viewer and sits a little above centre; the curve runs across the screen so c′(0) is not foreshortened.
  const toward = [Math.cos(radians(20)) * Math.cos(radians(30)), Math.cos(radians(20)) * Math.sin(radians(30)), Math.sin(radians(20))];
  const up = [-Math.sin(radians(20)) * Math.cos(radians(30)), -Math.sin(radians(20)) * Math.sin(radians(30)), Math.cos(radians(20))];
  const p = unit(add(toward, scale(up, 0.45)));
  const direction = unit(cross(up, p));
  const curve = Array.from({ length: 61 }, (_, i) => sphereExp(p, scale(direction, -0.9 + 1.8 * (i / 60))));
  const ticks = [-0.6, -0.3, 0, 0.3, 0.6].map(t => sphereExp(p, scale(direction, t)));
  const other = unit(cross(p, direction));
  const corner = (a, b) => view.vector(p, add(scale(direction, a), scale(other, b)), 70);
  const plane = [corner(-0.55, -0.4), corner(0.55, -0.4), corner(0.55, 0.4), corner(-0.55, 0.4), corner(-0.55, -0.4)];
  return <Figure id="DG05" label="A curve on the sphere, its velocity at one point drawn in the tangent plane, and the radius perpendicular to it" width={360} height={260}
    caption={<>A curve c(t) on the unit sphere passes x at t = 0 (time ticks every 0.3). Its velocity c′(0) (amber) lies in the tangent plane TₓS², drawn touching x. Differentiating c·c = 1 gives x·c′(0) = 0: every allowed velocity is perpendicular to the radius (pale line). Here x·c′(0) = {num(dot(p, direction), 6)}.</>}>
    <SphereOutline view={view} meridians={[]} />
    <Path points={plane} color={COLOR.neutral} width={1} fill="rgba(222,213,191,0.06)" />
    <Line from={[view.cx, view.cy]} to={view.project(p)} color={COLOR.neutral} width={1.4} />
    <SphereCurve view={view} points={curve} color={COLOR.neutral} width={2} />
    {ticks.map((t, i) => <Dot key={i} at={view.project(t)} color={COLOR.neutral} r={3} />)}
    <Arrow from={view.project(p)} to={view.vector(p, direction, 62)} />
    <Label x={view.vector(p, direction, 62)[0] + 2} y={view.vector(p, direction, 62)[1] - 10} color={COLOR.amber}>c′(0)</Label>
    <Label x={view.project(p)[0] - 40} y={view.project(p)[1] + 52} anchor="end">x = c(0)</Label>
    <Line from={[view.project(p)[0] - 38, view.project(p)[1] + 46]} to={view.project(p)} color={COLOR.faint} width={1} dotted />
    <Label x={plane[3][0] - 4} y={plane[3][1] + 4} anchor="end" color={COLOR.neutral} size={11.5}>TₓS²</Label>
  </Figure>;
}

// DG06: coordinate basis vectors on a radius-2 sphere at θ = 60°.
export function CoordinateBasisDrawing() {
  const R = 2, theta = radians(60), phi = radians(30);
  const view = sphereView({ cx: 175, cy: 135, radius: 90, azimuth: 40, elevation: 25 });
  const p = [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
  const eTheta = [Math.cos(theta) * Math.cos(phi), Math.cos(theta) * Math.sin(phi), -Math.sin(theta)];
  const ePhi = [-Math.sin(phi), Math.cos(phi), 0];
  const pxPerUnit = 32;
  const latitude = Array.from({ length: 41 }, (_, i) => {
    const f = phi - 0.6 + 1.2 * (i / 40);
    return [Math.sin(theta) * Math.cos(f), Math.sin(theta) * Math.sin(f), Math.cos(theta)];
  });
  const meridian = Array.from({ length: 41 }, (_, i) => {
    const t = theta - 0.6 + 1.2 * (i / 40);
    return [Math.sin(t) * Math.cos(phi), Math.sin(t) * Math.sin(phi), Math.cos(t)];
  });
  return <Figure id="DG06" label="Coordinate basis vectors at polar angle 60 degrees on a radius-2 sphere: the theta vector has length 2, the phi vector length 1.732" width={360} height={260}
    caption={<>At polar angle θ = 60° on a sphere of radius R = 2, the coordinate curves through the point are a meridian (lavender, θ changes) and a latitude circle (rose, φ changes). Their velocity vectors are the basis ∂<sub>θ</sub>F, of length R = 2, and ∂<sub>φ</sub>F, of length R sin θ = {num(R * Math.sin(theta), 6)}. Equal coordinate changes do not give equal physical travel.</>}>
    <SphereOutline view={view} meridians={[]} />
    <SphereCurve view={view} points={meridian} color={COLOR.lavender} width={1.6} />
    <SphereCurve view={view} points={latitude} color={COLOR.rose} width={1.6} />
    <Arrow from={view.project(p)} to={view.vector(p, eTheta, pxPerUnit * R)} color={COLOR.lavender} />
    <Arrow from={view.project(p)} to={view.vector(p, ePhi, pxPerUnit * R * Math.sin(theta))} color={COLOR.rose} />
    <Label x={view.vector(p, eTheta, pxPerUnit * R)[0] + 6} y={view.vector(p, eTheta, pxPerUnit * R)[1] + 12} color={COLOR.lavender}>∂<tspan baselineShift="sub" fontSize="75%">θ</tspan>F</Label>
    <Label x={view.vector(p, ePhi, pxPerUnit * R * Math.sin(theta))[0] + 6} y={view.vector(p, ePhi, pxPerUnit * R * Math.sin(theta))[1] - 6} color={COLOR.rose}>∂<tspan baselineShift="sub" fontSize="75%">φ</tspan>F</Label>
    <Dot at={view.project(p)} color={COLOR.neutral} />
  </Figure>;
}

// DG08: a differential drawn as level lines; df(v) counts the lines a velocity crosses.
export function LevelLinesDrawing() {
  const f = plotFrame({ x0: -0.5, x1: 4.5, y0: -0.5, y1: 3.5, left: 30, right: 330, top: 26, bottom: 266 });
  const start = [0.5, 0.5], end = [3.5, 2.5];
  const levels = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  return <Figure id="DG08" label="Level lines of f equals 2x minus y at unit spacing, with the velocity (3, 2) crossing four of them" width={360} height={280}
    caption={<>The level lines of f = 2x − y at unit spacing (pale). The velocity v = (3, 2) (amber) starts where f = 0.5 and ends where f = 4.5, so it crosses 4 lines: df(v) = 2·3 − 1·2 = 4. A differential is a way of counting lines crossed per unit of motion, not an arrow.</>}>
    {levels.map(c => {
      // The line 2x − y = c, clipped to the plotted box x ∈ [−0.5, 4.5], y ∈ [−0.5, 3.5].
      const yLow = Math.max(-0.5, -1 - c), yHigh = Math.min(3.5, 9 - c);
      if (yLow >= yHigh) return null;
      const from = [(c + yLow) / 2, yLow], to = [(c + yHigh) / 2, yHigh];
      return <g key={c}>
        <Line from={[f.X(from[0]), f.Y(from[1])]} to={[f.X(to[0]), f.Y(to[1])]} color={COLOR.neutral} width={1} />
        {c >= 0 && c <= 5 && <Label x={f.X(to[0])} y={f.Y(to[1]) - 4} anchor="middle" size={11} color={COLOR.neutral}>{c}</Label>}
      </g>;
    })}
    <Label x={f.X((-1 + 3.5) / 2) - 6} y={f.Y(3.5) - 4} anchor="end" size={11} color={COLOR.neutral}>f =</Label>
    <Arrow from={[f.X(start[0]), f.Y(start[1])]} to={[f.X(end[0]), f.Y(end[1])]} />
    <Label x={f.X(2.35)} y={f.Y(1.3) + 24} color={COLOR.amber}>v = (3, 2)</Label>
  </Figure>;
}

// DG07: unit-metric ellipses on the (θ, φ) coordinate rectangle of the unit sphere.
export function MetricEllipsesDrawing() {
  const S = 96, left = 30, axisY = 214, cy = 112, length = 0.16;
  const thetas = [15, 45, 90, 135, 165];
  const ellipse = (cx, cyy, rx, ry) => Array.from({ length: 73 }, (_, i) => {
    const t = (2 * Math.PI * i) / 72;
    return [cx + rx * Math.cos(t), cyy + ry * Math.sin(t)];
  });
  return <Figure id="DG07" label="Ellipses showing which coordinate steps have the same physical length at several polar angles" width={360} height={266}
    caption={<>Each ellipse contains the coordinate steps (dθ, dφ) of physical length 0.16 on the unit sphere, where ds² = dθ² + sin²θ dφ². Its θ semi-axis (lavender) is always 0.16; its φ semi-axis (rose) is 0.16 / sin θ, longer by the factor {thetas.map(t => num(1 / Math.sin(radians(t)), 6)).join(', ')} at θ = {thetas.join('°, ')}°. Near a pole a large φ change is a short trip.</>}>
    <Line from={[left, axisY]} to={[left + Math.PI * S, axisY]} color={COLOR.grid} width={1.2} />
    <Line from={[left, axisY]} to={[left, 30]} color={COLOR.grid} width={1.2} />
    <Label x={left + (Math.PI * S) / 2} y={axisY + 4} dy={2.15} anchor="middle" color={COLOR.lavender} size={11.5}>polar angle θ</Label>
    <Label x={left + 6} y={30} color={COLOR.rose} size={11.5}>φ</Label>
    {thetas.map(t => {
      const cx = left + radians(t) * S;
      const ry = (length / Math.sin(radians(t))) * S;
      return <g key={t}>
        <Label x={cx} y={axisY + 4} dy={1} anchor="middle" size={10.5}>{t}°</Label>
        <Path points={ellipse(cx, cy, length * S, ry)} color={COLOR.neutral} width={1.3} />
        <Line from={[cx, cy]} to={[cx + length * S, cy]} color={COLOR.lavender} width={1.8} />
        <Line from={[cx, cy]} to={[cx, cy - ry]} color={COLOR.rose} width={1.8} />
      </g>;
    })}
  </Figure>;
}

// DG09: the shear example: differential components, metric gradient and the invariant pairing.
export function PairingDrawing() {
  const model = metricGradient(1, 1);
  const f = plotFrame({ x0: -1, x1: 4, y0: -1.5, y1: 3, left: 30, right: 330, top: 16, bottom: 262 });
  const P = ([x, y]) => [f.X(x), f.Y(y)];
  const origin = [0, 0];
  return <Figure id="DG09" label="Sheared coordinate grid, level lines of f, the gradient vector and the velocity whose pairing equals four" width={360} height={290}
    caption={<>The same plane in coordinates x = u + v, y = v: lines of constant u slant (pale grid). The differential components are ω = ({model.omega.join(', ')}); solving Gξ = ω with G = [[1, 1], [1, 2]] gives ξ = ({model.xi.map(v => num(v, 6)).join(', ')}), which is the physical gradient ({model.world.map(v => num(v, 6)).join(', ')}) (amber). The velocity with coordinates (1, 2) is the physical (3, 2) (cyan dashed): df(v) = ⟨ξ, v⟩<sub>G</sub> = {num(model.differential, 6)}.</>}>
    {[-2, -1, 0, 1, 2, 3, 4].map(u => <Line key={`u${u}`} from={P([u - 1.5, -1.5])} to={P([u + 3, 3])} color={COLOR.grid} width={1} />)}
    {[-1, 0, 1, 2, 3].map(v => <Line key={`v${v}`} from={P([-1, v])} to={P([4, v])} color={COLOR.grid} width={1} />)}
    {[0, 2, 4, 6].map(c => <Line key={`f${c}`} from={P([(c - 1.5) / 2, -1.5])} to={P([(c + 3) / 2, 3])} color={COLOR.neutral} width={1} dashed />)}
    <Arrow from={P(origin)} to={P(model.world)} />
    <Label x={P(model.world)[0] - 8} y={P(model.world)[1] + 18} anchor="end" color={COLOR.amber}>gradient (2, −1)</Label>
    <Arrow from={P(origin)} to={P([3, 2])} color={COLOR.cyan} dashed />
    <Label x={P([3, 2])[0] - 4} y={P([3, 2])[1] - 8} anchor="end" color={COLOR.cyan}>v = (3, 2)</Label>
    <Label x={P([-0.9, 2.8])[0]} y={P([-0.9, 2.8])[1]} size={10.5} color={COLOR.neutral}>dashed: f = 0, 2, 4, 6</Label>
  </Figure>;
}

// DG10: on the unit sphere, the ambient gradient splits into radial and tangent parts.
export function ProjectionDrawing() {
  const f = plotFrame({ x0: -1.4, x1: 2.6, y0: -1.4, y1: 2.6, left: 40, right: 320, top: 10, bottom: 290 });
  const P = ([x, y]) => [f.X(x), f.Y(y)];
  return <Figure id="DG10" label="At the point (1, 0, 0) the ambient gradient (1, 2, 0) splits into a radial part (1, 0, 0) and a tangent part (0, 2, 0)" width={360} height={300}
    caption="A cross-section through the unit sphere at x = (1, 0, 0). The ambient gradient (1, 2, 0) (cyan dashed) splits into its radial part (x·∇f̄)x = (1, 0, 0) (pale dotted), which changes nothing along the sphere, and the tangent part (0, 2, 0) (amber), the sphere gradient for the induced metric.">
    <Path points={circlePath(f.X(0), f.Y(0), f.X(1) - f.X(0))} color={COLOR.grid} width={1.3} />
    <Arrow from={P([1, 0])} to={P([2, 2])} color={COLOR.cyan} dashed />
    <Label x={P([1.75, 1.5])[0] + 12} y={P([1.75, 1.5])[1] + 4} color={COLOR.cyan}>ambient</Label>
    <Line from={P([1, 0])} to={P([2, 0])} color={COLOR.neutral} dotted width={2} />
    <Label x={P([2, 0])[0] + 4} y={P([2, 0])[1] + 16} color={COLOR.neutral}>radial</Label>
    <Arrow from={P([1, 0])} to={P([1, 2])} />
    <Label x={P([1, 2])[0] - 6} y={P([1, 2])[1] - 6} anchor="end" color={COLOR.amber}>tangent (0, 2, 0)</Label>
    <Dot at={P([1, 0])} color={COLOR.neutral} />
    <Label x={P([1, 0])[0] - 8} y={P([1, 0])[1] + 18} anchor="end">x = (1, 0, 0)</Label>
  </Figure>;
}

// DG12: a coordinate cell and the physical patch it covers.
export function AreaCellDrawing() {
  const R = 2, theta = radians(60);
  const a = 56 * 1, b = 56 * Math.sin(theta);
  return <Figure id="DG12" label="A coordinate rectangle d-theta by d-phi and the physical patch with sides R d-theta and R sin theta d-phi" width={360} height={200}
    caption={<>Left: a coordinate cell dθ × dφ. Right: the patch it covers on a sphere of radius R, a rectangle because the two basis directions are perpendicular, with sides R dθ (lavender) and R sin θ dφ (rose), drawn in the ratio 1 : sin 60° for equal dθ and dφ. For R = 2 at θ = 60°, the area multiplier is √det G = R² sin θ = {num(R * R * Math.sin(theta), 6)}.</>}>
    <Path points={[[44, 140], [114, 140], [114, 70], [44, 70], [44, 140]]} color={COLOR.neutral} width={1.6} />
    <Label x={79} y={140} dy={1.35} anchor="middle" color={COLOR.lavender}>dθ</Label>
    <Label x={38} y={108} anchor="end" color={COLOR.rose}>dφ</Label>
    <Arrow from={[128, 105]} to={[190, 105]} color={COLOR.neutral} width={1.6} />
    <Label x={159} y={96} anchor="middle" size={11} color={COLOR.neutral}>F</Label>
    <Path points={[[205, 150], [205 + a * 2, 150], [205 + a * 2, 150 - b * 2], [205, 150 - b * 2], [205, 150]]} color={COLOR.neutral} width={1.6} fill="rgba(222,213,191,0.07)" />
    <Line from={[205, 150]} to={[205 + a * 2, 150]} color={COLOR.lavender} width={2.6} />
    <Line from={[205, 150]} to={[205, 150 - b * 2]} color={COLOR.rose} width={2.6} />
    <Label x={205 + a} y={150} dy={1.35} anchor="middle" color={COLOR.lavender}>R dθ</Label>
    <Label x={222} y={150 - b} color={COLOR.rose}>R sin θ dφ</Label>
  </Figure>;
}

// Deterministic generator for the sampling picture (a small linear congruential sequence).
function samples(count, seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: count }, () => [next(), next()]);
}

// DG13: equal-θ bands have unequal areas; uniform θ is not uniform on the surface.
export function BandsSamplingDrawing() {
  const bands = Array.from({ length: 10 }, (_, k) => [18 * k, 18 * (k + 1)]);
  const fractions = bands.map(([lo, hi]) => sphereBandFraction(lo, hi));
  const count = 600, cap = radians(30);
  const raw = samples(count, 20261017);
  const thetaUniform = raw.map(([a, b]) => [Math.PI * a, 2 * Math.PI * b]);
  const zUniform = raw.map(([a, b]) => [Math.acos(1 - 2 * a), 2 * Math.PI * b]);
  const inCap = list => list.filter(([t]) => t < cap).length;
  const cx = [80, 270], cy = 118, r = 72;
  const side = (theta, phi) => [Math.sin(theta) * Math.cos(phi), Math.cos(theta)];
  return <Figure id="DG13" label="Two side views of the sphere with 600 sample points each: uniform polar angle crowds the poles, uniform height spreads evenly" width={360} height={250}
    caption={<>Ten bands of equal polar-angle width 18° have area fractions from {num(fractions[0], 6)} near a pole to {num(fractions[4], 6)} at the equator. Left: 600 points with θ uniform crowd the poles; {inCap(thetaUniform)} of them fall within 30° of the north pole. Right: 600 points with height z = cos θ uniform; {inCap(zUniform)} fall there. A uniform surface sample puts the fraction (1 − cos 30°)/2 = {num((1 - Math.cos(cap)) / 2, 6)} in that cap, while uniform θ expects 30/180 = {num(30 / 180, 6)}.</>}>
    {[thetaUniform, zUniform].map((list, panel) => <g key={panel}>
      <circle cx={cx[panel]} cy={cy} r={r} fill="none" stroke={COLOR.grid} strokeWidth="1.2" />
      <Line from={[cx[panel] - r, cy - r * Math.cos(cap)]} to={[cx[panel] + r, cy - r * Math.cos(cap)]} color={COLOR.amber} width={1.2} dashed />
      {list.map(([theta, phi], i) => {
        const [x, y] = side(theta, phi);
        return <circle key={i} cx={cx[panel] + r * x} cy={cy - r * y} r="1.4" fill={theta < cap ? COLOR.amber : COLOR.neutral} opacity={0.75} />;
      })}
      <Label x={cx[panel]} y={cy + r + 22} anchor="middle" size={11.5} color={COLOR.neutral}>{panel === 0 ? 'θ uniform' : 'z uniform'}</Label>
      <Label x={cx[panel]} y={cy + r + 22} dy={1.25} anchor="middle" size={11.5} color={COLOR.neutral}>{inCap(list)} in cap</Label>
    </g>)}
  </Figure>;
}

// DG14: the exponential map sends tangent-plane circles to latitude circles; radius π reaches the antipode.
export function ExpMapDrawing() {
  const radii = [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];
  const tangentScale = 20;
  const view = sphereView({ cx: 262, cy: 130, radius: 82, azimuth: 30, elevation: 18 });
  const north = [0, 0, 1];
  // The ray runs 70° away from the view azimuth so its great circle draws as a visible arc, not an edge-on chord.
  const rayLongitude = 100;
  const v = [Math.cos(radians(rayLongitude)), Math.sin(radians(rayLongitude)), 0];
  const ray = Array.from({ length: 61 }, (_, i) => sphereExp(north, scale(v, (Math.PI * i) / 60)));
  return <Figure id="DG14" label="Tangent plane circles of radius pi over 4, pi over 2 and 3 pi over 4 map to latitude circles; the radius pi circle maps to the antipode" width={360} height={250} wide
    caption="Left: the tangent plane at the north pole x, with circles of length π/4, π/2 and 3π/4 and one direction v (amber). Right: Exp sends each tangent ray along a great circle and each circle to a latitude circle at that distance. Every vector of length π lands on one point, the south pole, so on the unit sphere Log is defined everywhere except at the antipode: the injectivity radius is π.">
    <circle cx={92} cy={125} r={Math.PI * tangentScale + 2} fill="none" stroke={COLOR.grid} strokeWidth="1" />
    {radii.map(rr => <circle key={rr} cx={92} cy={125} r={rr * tangentScale} fill="none" stroke={COLOR.neutral} strokeWidth="1.2" />)}
    {/* Seen from above x, the ray points toward screen-right, the side its geodesic leaves on in the sphere view. */}
    <Arrow from={[92, 125]} to={[92 + Math.PI * tangentScale, 125]} />
    <Label x={92} y={125 + Math.PI * tangentScale + 20} anchor="middle" size={11} color={COLOR.neutral}>TₓS²</Label>
    <Label x={92} y={125 + Math.PI * tangentScale + 20} dy={1.25} anchor="middle" size={11} color={COLOR.neutral}>outer |v| = π</Label>
    <Dot at={[92, 125]} color={COLOR.neutral} r={3} />
    <SphereOutline view={view} meridians={[]} equator={false} />
    {radii.map(rr => <SphereCurve key={rr} view={view} color={COLOR.neutral} width={1.2}
      points={Array.from({ length: 97 }, (_, i) => {
        const t = (2 * Math.PI * i) / 96;
        return [Math.sin(rr) * Math.cos(t), Math.sin(rr) * Math.sin(t), Math.cos(rr)];
      })} />)}
    <SphereCurve view={view} points={ray} color={COLOR.amber} width={2.2} />
    <Dot at={view.project(north)} color={COLOR.neutral} />
    <Label x={view.project(north)[0] + 8} y={view.project(north)[1] - 6}>x</Label>
    <Dot at={view.project([0, 0, -1])} r={5} />
    <Label x={view.project([0, 0, -1])[0] + 8} y={view.project([0, 0, -1])[1] + 14} color={COLOR.amber}>antipode</Label>
    <Arrow from={[160, 70]} to={[190, 70]} color={COLOR.neutral} width={1.5} />
    <Label x={175} y={62} anchor="middle" size={11} color={COLOR.neutral}>Exp</Label>
  </Figure>;
}

// DG15: Exp of a long vector, and the shorter Log back.
export function LogDomainDrawing() {
  const x = [1, 0, 0];
  const y = sphereExp(x, [0, 4, 0]);
  const log = sphereLog(x, y);
  const cx = 180, cy = 128, r = 90;
  const angleOf = point => Math.atan2(point[1], point[0]);
  const long = Array.from({ length: 81 }, (_, i) => [cx + r * Math.cos((4 * i) / 80), cy - r * Math.sin((4 * i) / 80)]);
  const shortEnd = angleOf(y);
  const short = Array.from({ length: 41 }, (_, i) => [cx + (r - 10) * Math.cos((shortEnd * i) / 40), cy - (r - 10) * Math.sin((shortEnd * i) / 40)]);
  const yScreen = [cx + r * Math.cos(shortEnd), cy - r * Math.sin(shortEnd)];
  return <Figure id="DG15" label="A geodesic of length 4 radians around a great circle and the shorter return of length 2 pi minus 4" width={360} height={256}
    caption={<>On a great circle through x = (1, 0, 0), Exp follows v = (0, 4, 0) for 4 radians (amber) to y = ({y.map(v => num(v, 6)).join(', ')}). The shortest Log of y goes the other way: ({log.map(v => num(v, 6)).join(', ')}), of length 2π − 4 = {num(norm(log), 6)} (cyan dashed). Log inverts Exp only for tangent lengths below π.</>}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.grid} strokeWidth="1.2" />
    <Path points={long} color={COLOR.amber} width={2.6} />
    <Path points={short} color={COLOR.cyan} width={2.2} dashed />
    <Dot at={[cx + r, cy]} color={COLOR.neutral} />
    <Label x={cx + r + 8} y={cy + 4}>x</Label>
    <Dot at={yScreen} />
    <Label x={yScreen[0] - 8} y={yScreen[1] + 18} anchor="end" color={COLOR.amber}>y = Exp(v)</Label>
    <Label x={cx} y={cy - r - 10} anchor="middle" color={COLOR.amber} size={11.5}>Exp: 4 rad this way</Label>
    <Label x={cx - 20} y={cy + 6} anchor="middle" color={COLOR.cyan} size={11.5}>Log: {num(norm(log), 4)} rad back</Label>
  </Figure>;
}

// DG16: the gap between Exp and the normalizing retraction shrinks like t³/3.
export function RetractionOrderDrawing() {
  const steps = [1, 0.3, 0.1, 0.03, 0.01];
  const f = plotFrame({ x0: 0.01, x1: 1, y0: 1e-7, y1: 1, left: 58, right: 330, top: 28, bottom: 200, logX: true, logY: true });
  const ref = Array.from({ length: 41 }, (_, i) => {
    const t = 10 ** (-2 + (2 * i) / 40);
    return [f.X(t), f.Y(t ** 3 / 3)];
  });
  return <Figure id="DG16" label="Log-log plot of the angle gap t minus arctan t against step length t, following t cubed over 3" width={360} height={252}
    caption={<>For a tangent step of length t, Exp travels angle t and the normalizing retraction travels arctan t. Their gap t − arctan t (amber points: {steps.map(t => num(retractionGap(t), 6)).join(', ')} at t = {steps.join(', ')}) follows t³/3 (cyan dashed) with slope 3 on these logarithmic axes. A gap of order t³ means the retraction agrees with Exp to second order.</>}>
    <Axes frame={f} xLabel="step length t" yLabel="angle gap" xTicks={[0.01, 0.1, 1]} yTicks={[1e-6, 1e-4, 1e-2, 1]} xFormat={v => String(v)} yFormat={v => (v === 1 ? '1' : v.toExponential(0).replace('-', '−'))} />
    <Path points={ref} color={COLOR.cyan} dashed width={1.6} />
    {steps.map(t => <Dot key={t} at={[f.X(t), f.Y(retractionGap(t))]} r={4} />)}
    <Label x={f.X(0.03) + 8} y={f.Y(retractionGap(0.03)) + 18} color={COLOR.cyan} size={11}>t³/3</Label>
  </Figure>;
}

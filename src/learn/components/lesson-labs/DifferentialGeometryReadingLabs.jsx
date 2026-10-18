// Live investigations for the Differential Geometry reading flow. Each lab has at most two
// controls, sits directly under its drawing, shows its current result and can be reset.
import { useState } from 'react';
import { circleCharts, degrees, diskDistanceFromCentre, geodesicRings, metricGradient, polarConnection, radians, sphereArc, sphereStep, wedgeLoop } from '../../data/differential-geometry-reading-models.js';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Arrow, COLOR, Dot, Label, Line, Path, SphereCurve, SphereOutline, greatArc, num, sphereView } from './DifferentialGeometryReadingPrimitives.jsx';


function LabDrawing({ id, label, width = 360, height = 240, children }) {
  return <figure className="dgr-figure" data-mechanism={id}>
    <svg className="dgr-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}><title>{label}</title>{children}</svg>
  </figure>;
}

function Reset({ onClick }) {
  return <button type="button" onClick={onClick}>Reset</button>;
}

// A label placed along the ray from the circle's centre through a point, anchored on the outer side.
function RadialLabel({ point, radius, cx, cy, color = COLOR.text, inward = false, turn = 0, children }) {
  const angle = Math.atan2(point[1], point[0]) + radians(turn);
  const ux = Math.cos(angle), uy = Math.sin(angle);
  const x = cx + radius * ux, y = cy - radius * uy + 4;
  const outward = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle';
  const anchor = !inward ? outward : outward === 'start' ? 'end' : outward === 'end' ? 'start' : 'middle';
  return <Label x={x} y={y} anchor={anchor} color={color} size={11}>{children}</Label>;
}

const angleText = value => value === null ? 'not available here' : `${num(value, 2)}°`;

// L1: two angle charts on the circle.
export function CircleChartsLab() {
  const initial = 225;
  const [position, setPosition] = useState(initial);
  const model = circleCharts(position);
  const cx = 180, cy = 125, r = 70;
  const S = ([x, y], radius = r) => [cx + radius * x, cy - radius * y];
  const arc = (radius, from, to) => Array.from({ length: 121 }, (_, i) => {
    const t = radians(from + ((to - from) * i) / 120);
    return S([Math.cos(t), Math.sin(t)], radius);
  });
  return <FlowLab id="lab-circle-charts" label="Two angle charts on the circle">
    <LabDrawing id="L1" label={`Circle position ${position} degrees with its two chart labels`} height={262}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.neutral} strokeWidth="1.6" />
      <Path points={arc(r - 16, -179.5, 179.5)} color={COLOR.rose} width={2.2} />
      <Path points={arc(r + 16, 0.5, 359.5)} color={COLOR.rose} width={2.2} dashed />
      <Dot at={S([-1, 0], r - 16)} color={COLOR.rose} open r={4} />
      <Dot at={S([1, 0], r + 16)} color={COLOR.rose} open r={4} />
      <Label x={cx - r - 28} y={cy + 4} anchor="end" size={10.5} color={COLOR.rose}>φ₋ gap</Label>
      <Label x={cx + r + 26} y={cy + 4} size={10.5} color={COLOR.rose}>φ₊ gap</Label>
      <Label x={cx} y={238} anchor="middle" size={10.5} color={COLOR.rose}>inner ring (solid): chart φ₋</Label>
      <Label x={cx} y={254} anchor="middle" size={10.5} color={COLOR.rose}>outer ring (dashed): chart φ₊</Label>
      <Arrow from={S(model.point)} to={[S(model.point)[0] + 34 * model.tangent[0], S(model.point)[1] - 34 * model.tangent[1]]} color={COLOR.amber} width={2} />
      <Dot at={S(model.point)} />
      <Label x={S(model.point, r - 34)[0]} y={S(model.point, r - 34)[1] + 4} anchor="middle" color={COLOR.amber} size={11}>{position}°</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Circle position (degrees)" value={position} min={0} max={360} step={15} onChange={setPosition} format={v => num(v, 0)} />
      <Reset onClick={() => setPosition(initial)} />
    </FlowControls>
    <FlowReadout>φ₋ = <strong>{angleText(model.phiMinus)}</strong>, φ₊ = <strong>{angleText(model.phiPlus)}</strong>{model.difference !== null && <>; they differ by <strong>{num(model.difference, 0)}°</strong></>}. The point ({num(model.point[0], 4)}, {num(model.point[1], 4)}) is valid either way; at most one label is missing.</FlowReadout>
  </FlowLab>;
}

// L2: coordinate change versus metric change, with a fixed physical velocity.
export function MetricLab() {
  const [shear, setShear] = useState(1);
  const [cost, setCost] = useState(1);
  const model = metricGradient(shear, cost);
  // Fixed domain x ∈ [−0.6, 4.8], y ∈ [−4.3, 2.4] covers the largest gradient (2, −4) at k = 0.5,
  // so no control value moves a mark outside the drawing.
  const X0 = -0.6, X1 = 4.8, Y0 = -4.3, Y1 = 2.4, unitPx = 46, left = 52, top = 14;
  const sx = x => left + unitPx * (x - X0), sy = y => top + unitPx * (Y1 - y);
  const P = ([x, y]) => [sx(x), sy(y)];
  const ellipse = Array.from({ length: 73 }, (_, i) => {
    const t = (2 * Math.PI * i) / 72;
    return P([0.6 * Math.cos(t), (0.6 / cost) * Math.sin(t)]);
  });
  const uLines = Array.from({ length: 16 }, (_, i) => i - 8).map(u => [P([u + shear * Y0, Y0]), P([u + shear * Y1, Y1])]);
  const box = { x: sx(X0), y: sy(Y1), width: unitPx * (X1 - X0), height: unitPx * (Y1 - Y0) };
  const gradientTip = P(model.world);
  return <FlowLab id="lab-metric-gradient" label="Coordinate shear and physical y-cost">
    <LabDrawing id="L2" label="Sheared coordinate grid, metric unit ellipse, gradient and fixed velocity" height={340}>
      <defs><clipPath id="dgr-l2-clip"><rect {...box} /></clipPath></defs>
      <g clipPath="url(#dgr-l2-clip)">
        {uLines.map(([a, b], i) => <Line key={i} from={a} to={b} color={COLOR.grid} width={1} />)}
        {[-4, -3, -2, -1, 0, 1, 2].map(v => <Line key={`v${v}`} from={P([X0, v])} to={P([X1, v])} color={COLOR.grid} width={1} />)}
        {[-4, -2, 0, 2, 4, 6, 8, 10, 12].map(c => <Line key={`f${c}`} from={P([(c + Y0) / 2, Y0])} to={P([(c + Y1) / 2, Y1])} color={COLOR.neutral} width={1} dashed />)}
        <Path points={ellipse} color={COLOR.neutral} width={1.5} />
        <Arrow from={P([0, 0])} to={gradientTip} />
        <Arrow from={P([0, 0])} to={P([3, 2])} color={COLOR.cyan} dashed />
      </g>
      <Label x={gradientTip[0] + 8} y={gradientTip[1] + 4} color={COLOR.amber} size={11}>gradient</Label>
      <Label x={P([3, 2])[0] - 10} y={P([3, 2])[1] + 2} anchor="end" color={COLOR.cyan} size={11}>velocity (3, 2)</Label>
      <Label x={P([0, 0])[0] - 8} y={P([0, 0])[1] - 32} anchor="end" color={COLOR.neutral} size={10.5}>unit ellipse</Label>
      <Label x={box.x} y={334} size={10.5} color={COLOR.neutral}>dashed: level lines of f, fixed</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Coordinate shear" value={shear} min={-1.5} max={1.5} step={0.1} onChange={setShear} format={v => num(v, 1)} />
      <FlowSlider name="y-motion cost k" value={cost} min={0.5} max={2.5} step={0.1} onChange={setCost} format={v => num(v, 1)} />
      <Reset onClick={() => { setShear(1); setCost(1); }} />
    </FlowControls>
    <FlowReadout>G = [[{num(model.G[0][0], 4)}, {num(model.G[0][1], 4)}], [{num(model.G[1][0], 4)}, {num(model.G[1][1], 4)}]], differential ω = (<strong>{num(model.omega[0], 4)}, {num(model.omega[1], 4)}</strong>), gradient components ξ = ({num(model.xi[0], 4)}, {num(model.xi[1], 4)}), physical gradient (<strong>{num(model.world[0], 4)}, {num(model.world[1], 4)}</strong>). The velocity (3, 2) has coordinates ({num(model.velocityCoords[0], 4)}, {num(model.velocityCoords[1], 4)}); df(v) = <strong>{num(model.differential, 6)}</strong> and ⟨ξ, v⟩<sub>G</sub> = <strong>{num(model.pairing, 6)}</strong>.</FlowReadout>
  </FlowLab>;
}

// L3: arc length versus chord on a unit great circle; at 180° every meridian is shortest.
export function ArcChordLab() {
  const [separation, setSeparation] = useState(90);
  const model = sphereArc(separation);
  const view = sphereView({ cx: 180, cy: 128, radius: 96, azimuth: 70, elevation: 15 });
  const first = [0, 0, 1];
  const second = [Math.sin(model.angle), 0, Math.cos(model.angle)];
  const arc = Array.from({ length: 61 }, (_, i) => {
    const t = (model.angle * i) / 60;
    return [Math.sin(t), 0, Math.cos(t)];
  });
  const family = model.antipodal ? [30, 60, 90, 120, 150] : [];
  return <FlowLab id="lab-arc-chord" label="Arc length and chord between two sphere points">
    <LabDrawing id="L3" label={`Two points ${separation} degrees apart on a unit sphere with their arc and chord`} height={256}>
      <SphereOutline view={view} meridians={[]} equator={false} />
      {family.map(longitude => <SphereCurve key={longitude} view={view} color={COLOR.amber} width={1.4}
        points={Array.from({ length: 61 }, (_, i) => {
          const t = (Math.PI * i) / 60;
          return [Math.sin(t) * Math.cos(radians(longitude)), Math.sin(t) * Math.sin(radians(longitude)), Math.cos(t)];
        })} />)}
      <SphereCurve view={view} points={arc} color={COLOR.amber} width={2.6} />
      <Line from={view.project(first)} to={view.project(second)} color={COLOR.cyan} width={2} dashed />
      <Dot at={view.project(first)} color={COLOR.neutral} />
      <Dot at={view.project(second)} color={COLOR.neutral} />
      <Label x={view.project(first)[0] + 8} y={view.project(first)[1] - 6}>x</Label>
      <Label x={view.project(second)[0] + 8} y={view.project(second)[1] + 16}>y</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Separation (degrees)" value={separation} min={0} max={180} step={5} onChange={setSeparation} format={v => num(v, 0)} />
      <Reset onClick={() => setSeparation(90)} />
    </FlowControls>
    <FlowReadout>Arc length <strong>{num(model.arc, 6)}</strong> (amber), chord <strong>{num(model.chord, 6)}</strong> (cyan dashed). {model.antipodal ? 'At 180° the points are antipodal: every half great circle through both is shortest, so the distance π is definite but the shortest direction is not.' : model.angleDegrees === 0 ? 'The points coincide.' : 'The shorter great-circle arc is the unique shortest path.'} On a sphere of radius R both lengths scale by R.</FlowReadout>
  </FlowLab>;
}

// L4: Exp versus normalization for one gradient step on the equator.
export function StepLab() {
  const [start, setStart] = useState(0);
  const [step, setStep] = useState(0.4);
  const model = sphereStep(start, step);
  const cx = 180, cy = 128, r = 92;
  const S = p => [cx + r * p[0], cy - r * p[1]];
  const rose = model.costs.exponential > model.costs.start || model.costs.retracted > model.costs.start;
  // The tangent step is drawn at the circle's scale but capped at 100 px so it never leaves the drawing;
  // when capped, its label says so.
  const stepPx = model.stepLength * r, drawnPx = Math.min(stepPx, 100);
  const expNearStart = Math.hypot(model.exponential[0] - model.point[0], model.exponential[1] - model.point[1]) * r < 30;
  const stepDirection = model.stepLength > 0 ? [model.tangentStep[0] / model.stepLength, model.tangentStep[1] / model.stepLength] : [0, 0];
  const stepTip = [S(model.point)[0] + drawnPx * stepDirection[0], S(model.point)[1] - drawnPx * stepDirection[1]];
  return <FlowLab id="lab-sphere-step" label="Exponential map and retraction for one step">
    <LabDrawing id="L4" label="A point on a circle, its tangent step, the exponential endpoint and the normalized endpoint" height={304}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.grid} strokeWidth="1.3" />
      <Arrow from={S(model.point)} to={stepTip} color={COLOR.neutral} width={1.8} />
      <Line from={[cx, cy]} to={S(model.retracted)} color={COLOR.cyan} width={1} dashed />
      <Dot at={S(model.point)} color={COLOR.neutral} />
      <Dot at={S(model.exponential)} />
      <Dot at={S(model.retracted)} color={COLOR.cyan} open r={5.5} />
      <RadialLabel point={model.point} radius={r + 16} cx={cx} cy={cy} turn={expNearStart ? -14 : 0}>start</RadialLabel>
      <RadialLabel point={model.exponential} radius={r + 16} cx={cx} cy={cy} turn={expNearStart ? 14 : 0} color={COLOR.amber}>Exp</RadialLabel>
      <RadialLabel point={model.retracted} radius={r - 22} cx={cx} cy={cy} color={COLOR.cyan} inward>normalized</RadialLabel>
      <Label x={cx} y={282} anchor="middle" size={10.5} color={COLOR.neutral}>objective f(x) = (1, 2, 0)·x on the equator</Label>
      <Label x={cx} y={298} anchor="middle" size={10.5} color={COLOR.neutral}>{stepPx > drawnPx ? `tangent step (pale, drawn shortened; true length ${num(model.stepLength, 3)})` : 'tangent step: pale arrow, to scale'}</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Starting direction (degrees)" value={start} min={-180} max={180} step={15} onChange={setStart} format={v => num(v, 0)} />
      <FlowSlider name="Step size" value={step} min={0} max={1.5} step={0.05} onChange={setStep} format={v => num(v, 2)} />
      <Reset onClick={() => { setStart(0); setStep(0.4); }} />
    </FlowControls>
    <FlowReadout>Tangent step length <strong>{num(model.stepLength, 6)}</strong>. Exp travels angle <strong>{num(model.expAngle, 6)}</strong>; normalization travels <strong>{num(model.retractionAngle, 6)}</strong>. Objective: start {num(model.costs.start, 6)}, after Exp {num(model.costs.exponential, 6)}, after normalization {num(model.costs.retracted, 6)}.{rose ? ' Both endpoints are valid unit points, yet the objective went up: the step was too large.' : ''}</FlowReadout>
  </FlowLab>;
}

// L5: coordinate accelerations of a straight line in polar coordinates cancel the connection terms.
export function PolarLab() {
  const [time, setTime] = useState(0);
  const [height, setHeight] = useState(1);
  const model = polarConnection(time, height);
  const sx = x => 180 + 62 * x, sy = y => 200 - 62 * y;
  const P = ([x, y]) => [sx(x), sy(y)];
  const point = [time, height];
  return <FlowLab id="lab-polar-connection" label="A straight line in polar coordinates">
    <LabDrawing id="L5" label="The straight line y equals b with the polar basis at the current point" height={268}>
      <Line from={P([-2.6, height])} to={P([2.6, height])} color={COLOR.amber} width={2} />
      <Line from={P([-2.6, 0])} to={P([2.6, 0])} color={COLOR.grid} width={1} />
      <Line from={P([0, 0])} to={P(point)} color={COLOR.faint} dotted />
      <Dot at={P([0, 0])} color={COLOR.neutral} r={3} />
      <Arrow from={P(point)} to={P([time + 0.7 * model.radialBasis[0], height + 0.7 * model.radialBasis[1]])} color={COLOR.neutral} width={1.8} />
      <Arrow from={P(point)} to={P([time + 0.45 * model.angularBasis[0], height + 0.45 * model.angularBasis[1]])} color={COLOR.neutral} width={1.8} dashed />
      <Dot at={P(point)} />
      <Label x={P(point)[0] + 8} y={P(point)[1] + 18} size={11} color={COLOR.amber}>(t, b)</Label>
      <Label x={12} y={262} size={10.5} color={COLOR.neutral}>basis at the point: ∂r solid, ∂ψ dashed</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Position along the line t" value={time} min={-2} max={2} step={0.1} onChange={setTime} format={v => num(v, 1)} />
      <FlowSlider name="Line height b" value={height} min={0.25} max={1.75} step={0.25} onChange={setHeight} format={v => num(v, 2)} />
      <Reset onClick={() => { setTime(0); setHeight(1); }} />
    </FlowControls>
    <FlowReadout>r = {num(model.r, 4)}. Radial: r″ = <strong>{num(model.rDDot, 6)}</strong> and −r(ψ′)² = <strong>{num(model.rCorrection, 6)}</strong>, total {num(model.rResidual, 9)}. Angular: ψ″ = {num(model.psiDDot, 6)} and 2r′ψ′/r = {num(model.psiCorrection, 6)}, total {num(model.psiResidual, 9)}. The coordinates accelerate; the motion does not.</FlowReadout>
  </FlowLab>;
}

// L6: transport an arrow around the wedge loop N → P → Q → N.
export function TransportLab() {
  const [wedge, setWedge] = useState(90);
  const [progress, setProgress] = useState(3);
  const model = wedgeLoop(wedge, progress);
  const view = sphereView({ cx: 180, cy: 138, radius: 100, azimuth: 55, elevation: 30 });
  const legs = [0, 1, 2].map(k => greatArc(model.vertices[k], model.vertices[k + 1]));
  const done = progress === 3;
  return <FlowLab id="lab-wedge-transport" label="Parallel transport around a wedge loop">
    <LabDrawing id="L6" label={`Arrow transported around a ${wedge} degree wedge loop`} height={270}>
      <SphereOutline view={view} meridians={[]} equator={false} />
      {legs.map((leg, k) => <SphereCurve key={k} view={view} points={leg} color={COLOR.neutral} width={1.8} />)}
      <Arrow from={view.project(model.vertices[0])} to={view.vector(model.vertices[0], model.vectors[0], 44)} color={COLOR.neutral} width={1.6} />
      <Arrow from={view.project(model.current)} to={view.vector(model.current, model.currentArrow, 44)} />
      <Dot at={view.project(model.current)} />
      {[['N', model.vertices[0], -14, -8], ['P', model.vertices[1], -12, 20], ['Q', model.vertices[2], 10, 18]].map(([name, p, dx, dy]) => view.depth(p) > -0.2 &&
        <Label key={name} x={view.project(p)[0] + dx} y={view.project(p)[1] + dy}>{name}</Label>)}
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Wedge longitude (degrees)" value={wedge} min={15} max={150} step={15} onChange={setWedge} format={v => num(v, 0)} />
      <FlowSlider name="Progress around the loop" value={progress} min={0} max={3} step={0.05} onChange={setProgress} format={v => num(v, 2)} />
      <Reset onClick={() => { setWedge(90); setProgress(3); }} />
    </FlowControls>
    <FlowReadout>Arrow length <strong>{num(model.arrowLength, 6)}</strong> throughout.{done ? <> Back at N the arrow has turned <strong>{num(degrees(model.turn), 4)}°</strong>; the triangle's angle excess is <strong>{num(degrees(model.excess), 4)}°</strong> and K × area is <strong>{num(degrees(model.area), 4)}°</strong>.</> : ' Move the progress to 3 to close the loop and compare the arrow with its start (pale).'}</FlowReadout>
  </FlowLab>;
}

// L7: circles of geodesic radius s drawn with the circumference they actually have.
export function RingsLab() {
  const [radius, setRadius] = useState(1);
  const model = geodesicRings(radius);
  const k = 30; // hyperbolic ring at s = 1.5 has drawn radius 2.129 × 30 = 64 px
  const panels = [['flat', model.flat], ['sphere', model.sphere], ['hyperbolic', model.hyperbolic]];
  const color = COLOR.neutral;
  return <FlowLab id="lab-geodesic-rings" label="Circles of the same geodesic radius on three surfaces">
    <LabDrawing id="L7" label={`Rings of geodesic radius ${radius} on flat, spherical and hyperbolic surfaces`} height={220}>
      {panels.map(([name, length], i) => {
        const cx = [60, 170, 290][i], cy = 96;
        const drawn = (length / (2 * Math.PI)) * k;
        return <g key={name}>
          <circle cx={cx} cy={cy} r={drawn} fill="none" stroke={color} strokeWidth="2" />
          {i > 0 && <circle cx={cx} cy={cy} r={radius * k} fill="none" stroke={COLOR.cyan} strokeWidth="1.2" strokeDasharray="5 4" />}
          <Line from={[cx, cy]} to={[cx + radius * k, cy]} color={COLOR.neutral} width={1.4} />
          <Dot at={[cx, cy]} color={COLOR.neutral} r={2.5} />
          <Label x={cx} y={190} anchor="middle" size={11} color={color}>{name}</Label>
          <Label x={cx} y={206} anchor="middle" size={10.5}>length {num(length, 4)}</Label>
        </g>;
      })}
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Geodesic radius s (curvature length ℓ = 1)" value={radius} min={0.1} max={1.5} step={0.05} onChange={setRadius} format={v => num(v, 2)} />
      <Reset onClick={() => setRadius(1)} />
    </FlowControls>
    <FlowReadout>Each ring is drawn with the circumference it really has; the pale spoke is the geodesic radius s = {num(radius, 2)}, and the cyan dashed ring is the flat comparison. Lengths: flat 2πs = <strong>{num(model.flat, 6)}</strong>, sphere 2π sin s = <strong>{num(model.sphere, 6)}</strong>, hyperbolic 2π sinh s = <strong>{num(model.hyperbolic, 6)}</strong>.</FlowReadout>
  </FlowLab>;
}

// L8: Euclidean and hyperbolic distance from the centre of the Poincaré disk.
export function DiskLab() {
  const [r, setR] = useState(0.5);
  const cx = 180, cy = 120, R = 100;
  const distance = diskDistanceFromCentre(r);
  const ticks = [1, 2, 3, 4, 5].map(rho => Math.tanh(rho / 2));
  return <FlowLab id="lab-poincare-radius" label="Distance from the centre of the Poincaré disk">
    <LabDrawing id="L8" label="A point on a diameter of the Poincaré disk with ticks at hyperbolic distances one to five" height={240}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.neutral} strokeWidth="1.6" />
      <Line from={[cx - R, cy]} to={[cx + R, cy]} color={COLOR.grid} width={1} />
      {ticks.map((t, i) => <g key={i}>
        <Line from={[cx + R * t, cy - 7]} to={[cx + R * t, cy + 7]} color={COLOR.neutral} width={1.4} />
        {i < 3 && <Label x={cx + R * t} y={cy + 22} anchor="middle" size={10}>{i + 1}</Label>}
      </g>)}
      <Line from={[cx, cy]} to={[cx + R * r, cy]} color={COLOR.amber} width={3} />
      <Dot at={[cx, cy]} color={COLOR.neutral} r={3} />
      <Dot at={[cx + R * r, cy]} />
      <Label x={cx} y={cy - R - 8} anchor="middle" size={10.5} color={COLOR.neutral}>ticks: hyperbolic distance 1, 2, 3, 4, 5 from the centre</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Euclidean radius r" value={r} min={0} max={0.99} step={0.01} onChange={setR} format={v => num(v, 2)} />
      <Reset onClick={() => setR(0.5)} />
    </FlowControls>
    <FlowReadout>Euclidean radius <strong>{num(r, 2)}</strong>, hyperbolic distance 2 artanh r = <strong>{num(distance, 6)}</strong>.{r <= 0.98 && <> One more step of 0.01 outward adds <strong>{num(diskDistanceFromCentre(r + 0.01) - distance, 6)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

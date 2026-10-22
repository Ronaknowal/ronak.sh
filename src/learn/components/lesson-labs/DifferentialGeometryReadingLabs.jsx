// Live investigations for the Differential Geometry reading flow. Each lab has at most two
// controls, sits directly under its drawing, shows its current result and can be reset.
import { useLayoutEffect, useRef, useState } from 'react';
import { circleCharts, degrees, diskDistanceFromCentre, geodesicRings, metricGradient, polarConnection, radians, sphereArc, sphereStep, wedgeLoop } from '../../data/differential-geometry-reading-models.js';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import { Arrow, COLOR, Dot, DrawingSvg, Label, Line, Path, SphereCurve, SphereOutline, greatArc, labelScale, num, sphereView, useFigureFit } from './DifferentialGeometryReadingPrimitives.jsx';

// A lab's drawing. `keyText` is a short wrapping key under the drawing (sentence-length notes do not
// belong inside the SVG, where they cannot grow with the reader's text size). Pass `fit` when the
// drawing recomposes in compact layouts.
function LabDrawing({ id, label, width = 360, height = 240, keyText, fit, children }) {
  const own = useFigureFit();
  const active = fit || own;
  return <figure className="dgr-figure" data-mechanism={id} ref={active.ref}>
    <span className="dgr-rem-probe" aria-hidden="true" />
    <DrawingSvg fit={active} width={width} height={height} label={label}>{children}</DrawingSvg>
    {keyText && <figcaption className="dgr-lab-key">{keyText}</figcaption>}
  </figure>;
}

function Reset({ onClick }) {
  return <button type="button" onClick={onClick}>Reset</button>;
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
    <LabDrawing id="L1" label={`Circle position ${position} degrees with its two chart labels`} height={226}
      keyText={<>Inner ring (solid): chart φ₋, which leaves out 180°. Outer ring (dashed): chart φ₊, which leaves out 0°. Open circles mark the gaps.</>}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.neutral} strokeWidth="1.6" />
      <Path points={arc(r - 16, -179.5, 179.5)} color={COLOR.rose} width={2.2} />
      <Path points={arc(r + 16, 0.5, 359.5)} color={COLOR.rose} width={2.2} dashed />
      <Dot at={S([-1, 0], r - 16)} color={COLOR.rose} open r={4} />
      <Dot at={S([1, 0], r + 16)} color={COLOR.rose} open r={4} />
      <Label x={cx - r - 28} y={cy + 4} anchor="end" size={10.5} color={COLOR.rose}>φ₋ gap</Label>
      <Label x={cx + r + 26} y={cy + 4} size={10.5} color={COLOR.rose}>φ₊ gap</Label>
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
    <LabDrawing id="L2" label="Sheared coordinate grid, metric unit ellipse, gradient and fixed velocity" height={326}
      keyText={<>Pale grid: the sheared coordinate lines. Dashed pale lines: level lines of f, which do not move. Amber: the metric gradient. Cyan dashed: the fixed velocity (3, 2).</>}>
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
      {/* Above the ellipse's top, starting at the drawing's left edge, so it stays inside at every cost. */}
      <Label x={box.x + 4} y={P([0, 0.6 / cost])[1] - 6} color={COLOR.neutral} size={10.5}>unit ellipse</Label>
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

// L4 label placement. The three labels are placed from their measured boxes, at the drawing's current
// label scale, so they never cover a dot, the step arrow, the dashed radius, the circle or each other.
// Each label tries positions around its preferred direction (outward for "start" and "Exp", inward for
// "normalized") at growing distances, and keeps the cheapest: any contact costs far more than distance.
const L4_WIDTH = 360, L4_HEIGHT = 280, L4_PAD = 3;

function segmentPoints(a, b, spacing = 2) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing));
  return Array.from({ length: n + 1 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
}

function boxDistance(box, [x, y]) {
  const dx = Math.max(box.l - x, 0, x - box.r), dy = Math.max(box.t - y, 0, y - box.b);
  return Math.hypot(dx, dy);
}

function placeLabels(labels, obstacles) {
  const placed = {};
  for (const label of labels) {
    const { key, at, direction, size } = label;
    const base = Math.atan2(direction[1], direction[0]);
    let best = null;
    for (const turn of [0, 12, -12, 24, -24, 36, -36, 50, -50, 65, -65, 80, -80, 100, -100, 120, -120, 150, -150, 180]) {
      const angle = base + (turn * Math.PI) / 180, ux = Math.cos(angle), uy = Math.sin(angle);
      for (let gap = 4; gap <= 64; gap += 3) {
        // Box centre at distance `gap` from the dot, measured from the box edge along the direction.
        const half = Math.abs(ux) * size.w / 2 + Math.abs(uy) * size.h / 2;
        const centre = [at[0] + (gap + label.clear + half) * ux, at[1] + (gap + label.clear + half) * uy];
        const box = { l: centre[0] - size.w / 2, r: centre[0] + size.w / 2, t: centre[1] - size.h / 2, b: centre[1] + size.h / 2 };
        let hits = 0;
        if (box.l < 2 || box.r > L4_WIDTH - 2 || box.t < 2 || box.b > L4_HEIGHT - 2) hits += 1;
        for (const dot of obstacles.dots) if (boxDistance(box, dot.at) < dot.r + L4_PAD) hits += 1;
        for (const line of obstacles.lines) {
          if (line.except === key) continue;
          if (line.points.some(point => boxDistance(box, point) < line.width + L4_PAD)) hits += 1;
        }
        for (const other of Object.values(placed)) {
          if (box.l < other.r + L4_PAD && box.r > other.l - L4_PAD && box.t < other.b + L4_PAD && box.b > other.t - L4_PAD) hits += 1;
        }
        const cost = hits * 1000 + gap + Math.abs(turn) * 0.35;
        if (!best || cost < best.cost) best = { cost, box };
        if (!hits) break;
      }
    }
    placed[key] = best.box;
  }
  return placed;
}

// A label whose box (width, and top and height about its baseline) is measured after each render.
function MeasuredLabel({ box, size, color = COLOR.text, onRef, children }) {
  return <text ref={onRef} x={box.l} y={box.t - size.top} fill={color} textAnchor="start" fontSize={LABEL_BASE_L4}
    style={{ fontSize: `calc(${LABEL_BASE_L4}px * var(--dgr-ls, 1))` }} className="dgr-label">{children}</text>;
}
const LABEL_BASE_L4 = 11;

// L4: Exp versus normalization for one gradient step on the equator.
export function StepLab() {
  const [start, setStart] = useState(0);
  const [step, setStep] = useState(0.4);
  const model = sphereStep(start, step);
  const fit = useFigureFit();
  const scale = labelScale(fit.measure, L4_WIDTH);
  const cx = 180, cy = 128, r = 92;
  const S = p => [cx + r * p[0], cy - r * p[1]];
  const rose = model.costs.exponential > model.costs.start || model.costs.retracted > model.costs.start;
  // The tangent step is drawn at the circle's scale but capped at 100 px so it never leaves the drawing;
  // when capped, the key says so.
  const stepPx = model.stepLength * r, drawnPx = Math.min(stepPx, 100);
  const stepDirection = model.stepLength > 0 ? [model.tangentStep[0] / model.stepLength, model.tangentStep[1] / model.stepLength] : [0, 0];
  const startAt = S(model.point), expAt = S(model.exponential), normalAt = S(model.retracted);
  const stepTip = [startAt[0] + drawnPx * stepDirection[0], startAt[1] - drawnPx * stepDirection[1]];
  // Measured label boxes (drawing units); before the first measurement, estimates from the label size.
  const font = LABEL_BASE_L4 * scale;
  const estimate = text => ({ w: text.length * 0.58 * font, top: -0.95 * font, h: 1.25 * font });
  const refs = useRef({});
  const [sizes, setSizes] = useState({});
  const sizeOf = (key, text) => sizes[key] && Math.abs(sizes[key].font - font) < 0.01 ? sizes[key] : estimate(text);
  useLayoutEffect(() => {
    const next = {};
    let changed = false;
    for (const [key, element] of Object.entries(refs.current)) {
      if (!element?.getBBox) continue;
      const bbox = element.getBBox();
      if (!bbox.width) continue;
      const measured = { w: bbox.width, top: bbox.y - Number(element.getAttribute('y')), h: bbox.height, font };
      next[key] = measured;
      const before = sizes[key];
      if (!before || Math.abs(before.w - measured.w) > 0.3 || Math.abs(before.h - measured.h) > 0.3 || Math.abs(before.font - font) > 0.01) changed = true;
    }
    if (changed) setSizes(next);
  });
  const outward = point => [point[0], -point[1]];
  const labels = [
    { key: 'exp', text: 'Exp', at: expAt, direction: outward(model.exponential), clear: 4.5 },
    { key: 'start', text: 'start', at: startAt, direction: outward(model.point), clear: 4.5 },
    { key: 'normalized', text: 'normalized', at: normalAt, direction: [-model.retracted[0], model.retracted[1]], clear: 6.5 },
  ].map(label => ({ ...label, size: sizeOf(label.key, label.text) }));
  const circlePoints = Array.from({ length: 121 }, (_, k) => [cx + r * Math.cos((k * Math.PI) / 60), cy + r * Math.sin((k * Math.PI) / 60)]);
  const obstacles = {
    dots: [{ at: startAt, r: 4.5 }, { at: expAt, r: 4.5 }, { at: normalAt, r: 6.5 }],
    lines: [
      { points: circlePoints, width: 1 },
      { points: drawnPx > 0 ? segmentPoints(startAt, stepTip) : [], width: 4 },
      // The dashed radius runs to the normalized point; its own label may sit across it (the halo erases it).
      { points: segmentPoints([cx, cy], normalAt), width: 1, except: 'normalized' },
    ],
  };
  const boxes = placeLabels(labels, obstacles);
  const colors = { exp: COLOR.amber, start: COLOR.text, normalized: COLOR.cyan };
  return <FlowLab id="lab-sphere-step" label="Exponential map and retraction for one step">
    <LabDrawing id="L4" label="A point on a circle, its tangent step, the exponential endpoint and the normalized endpoint" height={L4_HEIGHT} fit={fit}
      keyText={<>Objective f(x) = (1, 2, 0)·x on the equator. Pale arrow: the tangent step, {stepPx > drawnPx ? <>drawn shortened (true length {num(model.stepLength, 3)})</> : 'to scale'}. Amber: the Exp endpoint; cyan open circle: the normalized endpoint.</>}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.grid} strokeWidth="1.3" />
      <Arrow from={startAt} to={stepTip} color={COLOR.neutral} width={1.8} />
      <Line from={[cx, cy]} to={normalAt} color={COLOR.cyan} width={1} dashed />
      <Dot at={startAt} color={COLOR.neutral} />
      <Dot at={expAt} />
      <Dot at={normalAt} color={COLOR.cyan} open r={5.5} />
      {labels.map(label => <MeasuredLabel key={label.key} box={boxes[label.key]} size={label.size} color={colors[label.key]}
        onRef={element => { refs.current[label.key] = element; }}>{label.text}</MeasuredLabel>)}
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Starting direction (degrees)" value={start} min={-180} max={180} step={15} onChange={setStart} format={v => num(v, 0)} />
      <FlowSlider name="Step size" value={step} min={0} max={1.5} step={0.05} onChange={setStep} format={v => num(v, 2)} />
      <Reset onClick={() => { setStart(0); setStep(0.4); }} />
    </FlowControls>
    <FlowReadout>Tangent step length <strong>{num(model.stepLength, 6)}</strong>. Exp travels angle <strong>{num(model.expAngle, 6)}</strong>; normalization travels <strong>{num(model.retractionAngle, 6)}</strong>. Objective: start {num(model.costs.start, 6)}, after Exp {num(model.costs.exponential, 6)}, after normalization {num(model.costs.retracted, 6)}.{rose ? ' Both endpoints are valid unit points, yet the objective went up: the step was too large.' : ''}</FlowReadout>
  </FlowLab>;
}

// L5: the radial coordinate acceleration of a straight line in polar coordinates, and the connection
// term that cancels it. Both arrows lie along ∂r (a unit vector, since G_rr = 1) on one shared scale:
// the pale arrow is r″∂r from the point; the cyan dashed arrow is −r(ψ′)²∂r drawn back from its tip,
// offset sideways so both stay visible. They close at the point: the radial covariant acceleration is 0.
export function PolarLab() {
  const [time, setTime] = useState(0);
  const [height, setHeight] = useState(1);
  const model = polarConnection(time, height);
  // Drawing: 62 units per unit of length. r″ ranges over a factor of about 500 across the controls
  // (1/b = 4 at t = 0, b = 0.25 down to 0.0077 at t = ±2), so no linear scale keeps both ends visible.
  // Both arrows share one length per state, 20 to 60 units and growing with r″; the readout gives the size.
  const unit = 62, arrowPx = 20 + (40 * model.rDDot) / (model.rDDot + 0.25), accelPx = arrowPx / model.rDDot;
  const sx = x => 180 + unit * x, sy = y => 200 - unit * y;
  const P = ([x, y]) => [sx(x), sy(y)];
  const point = P([time, height]);
  const [ux, uy] = model.radialBasis; // ∂r in the plane; screen y points down
  const screenUnit = [ux, -uy], side = [uy, ux]; // `side` is perpendicular to ∂r on screen
  const tip = [point[0] + accelPx * model.rDDot * screenUnit[0], point[1] + accelPx * model.rDDot * screenUnit[1]];
  const offset = 5;
  const back = [tip[0] + offset * side[0], tip[1] + offset * side[1]];
  const backEnd = [back[0] + accelPx * model.rCorrection * screenUnit[0], back[1] + accelPx * model.rCorrection * screenUnit[1]];
  const rayEnd = P([time + 0.55 * ux, height + 0.55 * uy]);
  return <FlowLab id="lab-polar-connection" label="A straight line in polar coordinates">
    <LabDrawing id="L5" label="The straight line y equals b, the radial coordinate acceleration at the current point and the equal and opposite connection term" height={268}
      keyText={<>Pale arrow: the coordinate acceleration r″ along ∂<sub>r</sub>, which points away from the origin (dotted). Cyan dashed arrow, drawn back from its tip: the connection term −r(ψ′)² along ∂<sub>r</sub>. The two arrows always have equal length (longer for larger r″, not to scale; the readout gives the values) and end where they began, so the radial covariant acceleration is 0.</>}>
      <Line from={P([-2.6, height])} to={P([2.6, height])} color={COLOR.amber} width={2} />
      <Line from={P([-2.6, 0])} to={P([2.6, 0])} color={COLOR.grid} width={1} />
      <Line from={P([0, 0])} to={rayEnd} color={COLOR.faint} width={1.2} dotted />
      <Dot at={P([0, 0])} color={COLOR.neutral} r={3} />
      <Label x={P([0, 0])[0]} y={P([0, 0])[1] + 18} anchor="middle" size={11} color={COLOR.neutral}>origin</Label>
      <Arrow from={point} to={tip} color={COLOR.neutral} width={2} />
      <Arrow from={back} to={backEnd} color={COLOR.cyan} width={2} dashed />
      <Dot at={point} />
      {/* The label sits beside the point on the side away from the arrows. */}
      <Label x={point[0] + (ux >= 0 ? -10 : 10)} y={point[1] - 8} anchor={ux >= 0 ? 'end' : 'start'} size={11} color={COLOR.amber}>(t, b)</Label>
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Position along the line t" value={time} min={-2} max={2} step={0.1} onChange={setTime} format={v => num(v, 1)} />
      <FlowSlider name="Line height b" value={height} min={0.25} max={1.75} step={0.25} onChange={setHeight} format={v => num(v, 2)} />
      <Reset onClick={() => { setTime(0); setHeight(1); }} />
    </FlowControls>
    <FlowReadout>r = {num(model.r, 4)}. Radial: r″ = <strong>{num(model.rDDot, 6)}</strong> (pale arrow) and −r(ψ′)² = <strong>{num(model.rCorrection, 6)}</strong> (cyan dashed), total {num(model.rResidual, 9)}. Angular: ψ″ = {num(model.psiDDot, 6)} and 2r′ψ′/r = {num(model.psiCorrection, 6)}, total {num(model.psiResidual, 9)}. The coordinates accelerate; the motion does not.</FlowReadout>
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
    <LabDrawing id="L7" label={`Rings of geodesic radius ${radius} on flat, spherical and hyperbolic surfaces`} height={220}
      keyText="Under each ring: its surface and its circumference.">
      {panels.map(([name, length], i) => {
        const cx = [60, 170, 290][i], cy = 96;
        const drawn = (length / (2 * Math.PI)) * k;
        return <g key={name}>
          <circle cx={cx} cy={cy} r={drawn} fill="none" stroke={color} strokeWidth="2" />
          {i > 0 && <circle cx={cx} cy={cy} r={radius * k} fill="none" stroke={COLOR.cyan} strokeWidth="1.2" strokeDasharray="5 4" />}
          <Line from={[cx, cy]} to={[cx + radius * k, cy]} color={COLOR.neutral} width={1.4} />
          <Dot at={[cx, cy]} color={COLOR.neutral} r={2.5} />
          <Label x={cx} y={190} anchor="middle" size={11} color={color}>{name}</Label>
          <Label x={cx} y={190} dy={1.3} anchor="middle" size={10.5}>{num(length, 4)}</Label>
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
  const cx = 180, cy = 116, R = 100;
  const distance = diskDistanceFromCentre(r);
  const ticks = [1, 2, 3, 4, 5].map(rho => Math.tanh(rho / 2));
  return <FlowLab id="lab-poincare-radius" label="Distance from the centre of the Poincaré disk">
    <LabDrawing id="L8" label="A point on a diameter of the Poincaré disk with ticks at hyperbolic distances one to five" height={232}
      keyText="Ticks mark hyperbolic distance 1, 2, 3, 4 and 5 from the centre; the first three are numbered.">
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.neutral} strokeWidth="1.6" />
      <Line from={[cx - R, cy]} to={[cx + R, cy]} color={COLOR.grid} width={1} />
      {ticks.map((t, i) => <g key={i}>
        <Line from={[cx + R * t, cy - 7]} to={[cx + R * t, cy + 7]} color={COLOR.neutral} width={1.4} />
        {i < 3 && <Label x={cx + R * t} y={cy + 22} anchor="middle" size={10}>{i + 1}</Label>}
      </g>)}
      <Line from={[cx, cy]} to={[cx + R * r, cy]} color={COLOR.amber} width={3} />
      <Dot at={[cx, cy]} color={COLOR.neutral} r={3} />
      <Dot at={[cx + R * r, cy]} />
    </LabDrawing>
    <FlowControls>
      <FlowSlider name="Euclidean radius r" value={r} min={0} max={0.99} step={0.01} onChange={setR} format={v => num(v, 2)} />
      <Reset onClick={() => setR(0.5)} />
    </FlowControls>
    <FlowReadout>Euclidean radius <strong>{num(r, 2)}</strong>, hyperbolic distance 2 artanh r = <strong>{num(distance, 6)}</strong>.{r <= 0.98 && <> One more step of 0.01 outward adds <strong>{num(diskDistanceFromCentre(r + 0.01) - distance, 6)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

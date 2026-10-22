// Deterministic geometry used by the Differential Geometry reading-flow drawings and labs.
// Coordinates are dimensionless unless a radius is stated. Each function validates its
// inputs and returns plain numbers so the drawings, readouts and checks share one model.
export const TAU = 2 * Math.PI;
export const radians = degrees => degrees * Math.PI / 180;
export const degrees = angle => angle * 180 / Math.PI;
export const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
export const norm = vector => Math.hypot(...vector);
export const scale = (vector, amount) => vector.map(value => amount * value);
export const add = (a, b) => a.map((value, i) => value + b[i]);
export const subtract = (a, b) => a.map((value, i) => value - b[i]);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = vector => scale(vector, 1 / norm(vector));

function bounded(value, lower, upper, label) {
  if (!Number.isFinite(value) || value < lower || value > upper) {
    throw new RangeError(`${label} must be finite and between ${lower} and ${upper}.`);
  }
  return value;
}

function sinc(value) {
  if (Math.abs(value) < 1e-4) {
    const square = value * value;
    return 1 - square / 6 + square * square / 120;
  }
  return Math.sin(value) / value;
}

// Section 1: two angle charts on the circle. phiMinus lives in (−180°, 180°), phiPlus in (0°, 360°).
export function circleCharts(angleDegrees) {
  bounded(angleDegrees, 0, 360, 'Circle position');
  const angle = radians(angleDegrees);
  const phiMinus = angleDegrees === 180 ? null : ((angleDegrees + 180) % 360) - 180;
  const phiPlus = angleDegrees === 0 || angleDegrees === 360 ? null : angleDegrees;
  return {
    angleDegrees,
    point: [Math.cos(angle), Math.sin(angle)],
    tangent: [-Math.sin(angle), Math.cos(angle)],
    phiMinus,
    phiPlus,
    difference: phiMinus === null || phiPlus === null ? null : phiPlus - phiMinus,
  };
}

// Section 3: f = 2x − y in physical coordinates, coordinates (u, v) with x = u + shear·v, y = v,
// and the physical metric dx² + k²dy². The physical velocity (3, 2) is held fixed.
export function metricGradient(shear, cost) {
  bounded(shear, -2, 2, 'Coordinate shear');
  bounded(cost, 0.25, 4, 'y-motion cost');
  const J = [[1, shear], [0, 1]];
  const B = [[1, 0], [0, cost * cost]];
  // G = Jᵀ B J
  const G = [
    [1, shear],
    [shear, shear * shear + cost * cost],
  ];
  const omega = [2, 2 * shear - 1];
  const det = G[0][0] * G[1][1] - G[0][1] * G[1][0];
  const xi = [(G[1][1] * omega[0] - G[0][1] * omega[1]) / det, (-G[1][0] * omega[0] + G[0][0] * omega[1]) / det];
  const world = [xi[0] + shear * xi[1], xi[1]];
  const velocityWorld = [3, 2];
  const velocityCoords = [velocityWorld[0] - shear * velocityWorld[1], velocityWorld[1]];
  const differential = dot(omega, velocityCoords);
  const Gv = [G[0][0] * velocityCoords[0] + G[0][1] * velocityCoords[1], G[1][0] * velocityCoords[0] + G[1][1] * velocityCoords[1]];
  return { shear, cost, J, B, G, omega, xi, world, velocityWorld, velocityCoords, differential, pairing: dot(xi, Gv) };
}

// Section 4: two points on a unit great circle.
export function sphereArc(angleDegrees) {
  bounded(angleDegrees, 0, 180, 'Separation');
  const angle = radians(angleDegrees);
  return { angleDegrees, angle, arc: angle, chord: 2 * Math.sin(angle / 2), antipodal: angleDegrees === 180 };
}

export function sphereBandFraction(lowerDegrees, upperDegrees) {
  return (Math.cos(radians(lowerDegrees)) - Math.cos(radians(upperDegrees))) / 2;
}

// Section 5: exponential, logarithm, retraction and transport on the unit sphere.
export function sphereExp(point, tangent) {
  const length = norm(tangent);
  return add(scale(point, Math.cos(length)), scale(tangent, sinc(length)));
}
export function sphereLog(first, second) {
  const sine = norm(cross(first, second));
  const cosine = dot(first, second);
  if (cosine < 0 && sine < 1e-8) throw new RangeError('The shortest logarithm is nonunique at the antipode.');
  if (sine === 0) return [0, 0, 0];
  return scale(cross(cross(first, second), first), Math.atan2(sine, cosine) / sine);
}
export function sphereRetract(point, tangent) {
  return unit(add(point, tangent));
}
export function sphereTransport(first, second, tangent) {
  const denominator = 1 + dot(first, second);
  if (denominator < 1e-6) throw new RangeError('Choose a route away from antipodal endpoints.');
  return subtract(tangent, scale(add(first, second), dot(tangent, second) / denominator));
}

// L4: the objective f(x) = (1, 2, 0)·x on the equator circle, stepped by Exp and by normalization.
export function sphereStep(startDegrees, step) {
  bounded(startDegrees, -180, 180, 'Starting direction');
  bounded(step, 0, 1.5, 'Step size');
  const angle = radians(startDegrees);
  const point = [Math.cos(angle), Math.sin(angle), 0];
  const ambient = [1, 2, 0];
  const gradient = subtract(ambient, scale(point, dot(point, ambient)));
  const tangentStep = scale(gradient, -step);
  const exponential = sphereExp(point, tangentStep);
  const retracted = sphereRetract(point, tangentStep);
  const cost = position => dot(ambient, position);
  return {
    startDegrees, step, point, gradient, tangentStep, exponential, retracted,
    stepLength: norm(tangentStep),
    expAngle: norm(tangentStep),
    retractionAngle: Math.atan(norm(tangentStep)),
    costs: { start: cost(point), exponential: cost(exponential), retracted: cost(retracted) },
  };
}

// DG16: the angle gap between Exp and the normalizing retraction.
export const retractionGap = t => t - Math.atan(t);

// Section 6: the straight line (t, b) in plane polar coordinates (r, ψ).
export function polarConnection(time, height) {
  bounded(time, -2, 2, 'Position along the line');
  bounded(height, 0.25, 1.75, 'Line height b');
  const r = Math.hypot(time, height);
  const psi = Math.atan2(height, time);
  const rDot = time / r;
  const psiDot = -height / (r * r);
  const rDDot = (height * height) / r ** 3;
  const psiDDot = (2 * height * time) / r ** 4;
  const rCorrection = -r * psiDot * psiDot;
  const psiCorrection = (2 * rDot * psiDot) / r;
  return {
    time, height, r, psi, rDot, psiDot, rDDot, psiDDot, rCorrection, psiCorrection,
    rResidual: rDDot + rCorrection,
    psiResidual: psiDDot + psiCorrection,
    radialBasis: [Math.cos(psi), Math.sin(psi)],
    angularBasis: [-r * Math.sin(psi), r * Math.cos(psi)],
  };
}

// Section 6 (DG19): a unit-speed circle at polar angle θ on the unit sphere, at longitude a.
// Its acceleration has magnitude 1/sin θ; the normal part has length 1 and the tangent part cot θ.
export function latitudeAcceleration(thetaDegrees, longitudeDegrees) {
  const theta = radians(thetaDegrees), a = radians(longitudeDegrees);
  const s = Math.sin(theta);
  const point = [s * Math.cos(a), s * Math.sin(a), Math.cos(theta)];
  const acceleration = [-Math.cos(a) / s, -Math.sin(a) / s, 0];
  const normal = scale(point, dot(acceleration, point));
  const tangent = subtract(acceleration, normal);
  return { point, acceleration, normal, tangent, normalLength: norm(normal), tangentLength: norm(tangent) };
}

// Section 7: angles of a geodesic triangle on the unit sphere, and its area by van Oosterom–Strackee.
export function sphericalTriangle(first, second, third) {
  const angleAt = (u, v, w) => {
    const t1 = subtract(v, scale(u, dot(u, v)));
    const t2 = subtract(w, scale(u, dot(u, w)));
    return Math.acos(Math.max(-1, Math.min(1, dot(t1, t2) / (norm(t1) * norm(t2)))));
  };
  const angles = [angleAt(first, second, third), angleAt(second, third, first), angleAt(third, first, second)];
  const numerator = Math.abs(dot(first, cross(second, third)));
  const denominator = 1 + dot(first, second) + dot(second, third) + dot(third, first);
  return { angles, angleSum: angles[0] + angles[1] + angles[2], excess: angles[0] + angles[1] + angles[2] - Math.PI, area: 2 * Math.atan2(numerator, denominator) };
}

// L6: carry the arrow (1, 0, 0) around N → P → Q → N, where Q sits at longitude `wedge`.
export function wedgeLoop(wedgeDegrees, progress) {
  bounded(wedgeDegrees, 15, 150, 'Wedge longitude');
  bounded(progress, 0, 3, 'Progress around the loop');
  const wedge = radians(wedgeDegrees);
  const north = [0, 0, 1];
  const vertices = [north, [1, 0, 0], [Math.cos(wedge), Math.sin(wedge), 0], north];
  const vectors = [[1, 0, 0]];
  for (let leg = 0; leg < 3; leg++) vectors.push(sphereTransport(vertices[leg], vertices[leg + 1], vectors[leg]));
  const leg = Math.min(2, Math.floor(progress));
  const fraction = progress === 3 ? 1 : progress - leg;
  const velocity = sphereLog(vertices[leg], vertices[leg + 1]);
  const current = sphereExp(vertices[leg], scale(velocity, fraction));
  const currentArrow = sphereTransport(vertices[leg], current, vectors[leg]);
  const final = vectors[3];
  const turn = Math.atan2(dot(north, cross(vectors[0], final)), dot(vectors[0], final));
  const triangle = sphericalTriangle(vertices[0], vertices[1], vertices[2]);
  return { wedgeDegrees, progress, vertices, vectors, current, currentArrow, turn, excess: triangle.excess, area: triangle.area, arrowLength: norm(currentArrow) };
}

// Section 7 (DG33): transport a unit arrow across the coordinate cell θ ∈ [θ₀, θ₀ + h], φ ∈ [φ₀, φ₀ + k]
// of the unit sphere, from p = (θ₀, φ₀) to q = (θ₀ + h, φ₀ + k), along X = h∂θ then Y = k∂φ, and in the
// other order. Angles are measured from e_θ toward e_φ in the unit frame. Along a meridian that frame is
// parallel, so the angle is fixed; along a latitude circle at polar angle θ it falls by cos θ · Δφ.
export function cellTransport(theta0Degrees, hDegrees, kDegrees, zDegrees) {
  const theta0 = radians(theta0Degrees), h = radians(hDegrees), k = radians(kDegrees), z = radians(zDegrees);
  const xThenY = z - Math.cos(theta0 + h) * k; // meridian first, then the latitude at θ₀ + h
  const yThenX = z - Math.cos(theta0) * k; // latitude at θ₀ first, then the meridian
  const frame = angle => [Math.cos(angle), Math.sin(angle)];
  const a = frame(xThenY), b = frame(yThenX);
  const gap = [b[0] - a[0], b[1] - a[1]]; // (Y then X) − (X then Y), in q's unit frame
  const area = (Math.cos(theta0) - Math.cos(theta0 + h)) * k;
  // Leading order at p: Rm(X, Y)Z = ⟨Y, Z⟩X − ⟨X, Z⟩Y on the unit sphere, with |X| = h and |Y| = k sin θ₀.
  const X = [h, 0], Y = [0, k * Math.sin(theta0)], Z = frame(z);
  const rm = [dot(Y, Z) * X[0] - dot(X, Z) * Y[0], dot(Y, Z) * X[1] - dot(X, Z) * Y[1]];
  return { start: z, xThenY, yThenX, turn: yThenX - xThenY, area, gap, gapLength: norm(gap), rm, rmLength: norm(rm) };
}

// L7: circles of geodesic radius s (curvature length ℓ = 1) on flat, sphere and hyperbolic surfaces.
export function geodesicRings(radius) {
  bounded(radius, 0.1, 1.6, 'Geodesic radius');
  return {
    radius,
    flat: TAU * radius,
    sphere: TAU * Math.sin(radius),
    hyperbolic: TAU * Math.sinh(radius),
  };
}

// Section 8: the Poincaré disk.
export const diskDistanceFromCentre = r => 2 * Math.atanh(r);
export const diskRadiusForDistance = rho => Math.tanh(rho / 2);
export function poincareDistance(first, second) {
  const difference = subtract(first, second);
  return Math.acosh(1 + (2 * dot(difference, difference)) / ((1 - dot(first, first)) * (1 - dot(second, second))));
}

// Section 9: fixed-step Riemannian descent on f(x) = xᵀHx, H = diag(1, 2, 4), from (1, 1, 1)/√3.
export function rayleighFixedStep(step, iterations) {
  const H = [1, 2, 4];
  let x = unit([1, 1, 1]);
  const trace = [x];
  for (let k = 0; k < iterations; k++) {
    const value = x.reduce((sum, xi, i) => sum + H[i] * xi * xi, 0);
    const gradient = x.map((xi, i) => 2 * (H[i] * xi - value * xi));
    x = unit(subtract(x, scale(gradient, step)));
    trace.push(x);
  }
  const value = x.reduce((sum, xi, i) => sum + H[i] * xi * xi, 0);
  return { step, trace, value };
}

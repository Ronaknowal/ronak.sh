/* The made floor plan of public/learn-code/nerf/floor_plan.py, computed in the browser.
 * X points right, Z up the page. Pictures are one row of 64 pixels. */

export const W = 64, F = 64, C = 31.5, BACK = [0.92, 0.92, 0.92], HALF = 1.5, DRUM = 1.28;
const DIRECTION = 0.3;
export const SHAPES = [
  { kind: 'disc', at: [-0.55, 0.35], size: 0.42, base: [0.85, 0.25, 0.2], stripes: 7 },
  { kind: 'box', at: [0.6, 0.45], size: [0.32, 0.32], turn: 0.5, base: [0.2, 0.45, 0.8], stripes: 4 },
  { kind: 'disc', at: [0.35, -0.6], size: 0.16, base: [0.95, 0.7, 0.15], stripes: 2 },
  { kind: 'box', at: [-0.45, -0.6], size: [0.45, 0.07], turn: -0.3, base: [0.45, 0.25, 0.6], stripes: 3 },
];
const rad = degrees => degrees * Math.PI / 180;

/** Paint at an angle round the middle of a shape. */
export const paint = (shape, angle) => shape.base.map(v => v * (Math.sin(shape.stripes * angle) > 0 ? 1 : 0.55));

/** A camera on the circle that looks at the middle; the angle is in degrees. */
export function camera(angle, radius = 3) {
  const place = [radius * Math.cos(rad(angle)), radius * Math.sin(rad(angle))], ahead = place.map(v => -v / radius);
  return { place, right: [ahead[1], -ahead[0]], ahead };
}
export function ray(cam, u) {
  const x = (u - C) / F, d = [0, 1].map(i => x * cam.right[i] + cam.ahead[i]), n = Math.hypot(...d);
  return d.map(v => v / n);
}

/** Distance and colour of the first real shape on a ray. */
export function look(o, d) {
  let best = Infinity, colour = BACK;
  for (const shape of SHAPES) {
    const q = [o[0] - shape.at[0], o[1] - shape.at[1]];
    let r = Infinity;
    if (shape.kind === 'disc') {
      const along = q[0] * d[0] + q[1] * d[1], inside = along ** 2 - q[0] ** 2 - q[1] ** 2 + shape.size ** 2;
      if (inside > 0) r = -along - Math.sqrt(inside);
    } else {
      const c = Math.cos(shape.turn), s = Math.sin(shape.turn), turn = v => [c * v[0] + s * v[1], -s * v[0] + c * v[1]];
      const p = turn(q), e = turn(d), a = [0, 1].map(i => (-shape.size[i] - p[i]) / e[i]), b = [0, 1].map(i => (shape.size[i] - p[i]) / e[i]);
      const enter = Math.max(Math.min(a[0], b[0]), Math.min(a[1], b[1])), leave = Math.min(Math.max(a[0], b[0]), Math.max(a[1], b[1]));
      if (enter < leave && enter > 0) r = enter;
    }
    if (r < best) { best = r; colour = paint(shape, Math.atan2(q[1] + r * d[1], q[0] + r * d[0])); }
  }
  return { r: best, colour };
}
const drum = (o, d) => {
  const along = o[0] * d[0] + o[1] * d[1], inside = along ** 2 - o[0] ** 2 - o[1] ** 2 + DRUM ** 2;
  return inside > 0 ? -along - Math.sqrt(inside) : Infinity;
};
export const pixels = Array.from({ length: W }, (_, u) => u);
export function picture(angle) { const cam = camera(angle); return pixels.map(u => look(cam.place, ray(cam, u)).colour); }

/** Outline of a shape: points with the paint that starts there. */
export function outline(shape, n = 168) {
  return Array.from({ length: n }, (_, i) => {
    const a = 2 * Math.PI * i / n, d = [Math.cos(a), Math.sin(a)];
    let r = shape.size;
    if (shape.kind === 'box') { const c = Math.cos(shape.turn), s = Math.sin(shape.turn); r = Math.min(shape.size[0] / Math.abs(c * d[0] + s * d[1]), shape.size[1] / Math.abs(-s * d[0] + c * d[1])); }
    return { at: [shape.at[0] + r * d[0], shape.at[1] + r * d[1]], colour: paint(shape, a + Math.PI / n) };
  });
}

/* ---------------------------------------------------------------- two shapes, one album */

export const places = views => Array.from({ length: views }, (_, i) => 360 * i / views);
export function nearestPlace(views, angle) { const step = 360 / views; return step * (Math.round(angle / step) % views); }
const tables = new Map();
/** One surface: where a ray first meets it. `shape` is 'true' or 'drum'. */
export const meet = (shape, o, d) => (shape === 'drum' ? drum(o, d) : look(o, d).r);
const entry = (o, d, r) => [o[0] + r * d[0], o[1] + r * d[1], DIRECTION * d[0], DIRECTION * d[1]];
function table(shape, views) {
  const key = `${shape}${views}`;
  if (!tables.has(key)) tables.set(key, places(views).flatMap(angle => { const cam = camera(angle); return pixels.flatMap(u => { const d = ray(cam, u), r = meet(shape, cam.place, d); return Number.isFinite(r) ? [{ e: entry(cam.place, d, r), colour: look(cam.place, d).colour }] : []; }); }));
  return tables.get(key);
}
/** The new picture: every ray takes the paint of the closest entry of the table. */
export function repaint(shape, views, angle) {
  const rows = table(shape, views), cam = camera(angle);
  return pixels.map(u => {
    const d = ray(cam, u), r = meet(shape, cam.place, d);
    if (!Number.isFinite(r)) return BACK;
    const e = entry(cam.place, d, r);
    let best = Infinity, colour = BACK;
    for (const row of rows) { const q = row.e, n = (q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2 + (q[2] - e[2]) ** 2 + (q[3] - e[3]) ** 2; if (n < best) { best = n; colour = row.colour; } }
    return colour;
  });
}
/** PSNR in decibels for colours from 0 to 1; Infinity when nothing differs. */
export function decibels(a, b) {
  let sum = 0; a.forEach((p, i) => p.forEach((v, j) => { sum += (v - b[i][j]) ** 2; }));
  const mean = sum / (3 * a.length); return mean < 1e-12 ? Infinity : -10 * Math.log10(mean);
}

/* ---------------------------------------------------------------- one ray */

export const PIECES = [['mist', 1, 0.2, 0.9], ['gap', 0.5, 0, 0], ['post', 0.5, 2, 0.8], ['wall', 1, 6, 0.2]];
export function oneRay(mist = 0.2, post = 2) {
  const density = [mist, 0, post, 6];
  let arrives = 1, start = 1, pixel = 0;
  const pieces = PIECES.map(([name, length, , grey], i) => {
    const stops = 1 - Math.exp(-density[i] * length), weight = arrives * stops, row = { name, length, start, density: density[i], grey, stops, arrives, weight };
    arrives *= 1 - stops; start += length; pixel += weight * grey; return row;
  });
  const total = pieces.reduce((s, p) => s + p.weight, 0);
  /* exact mean and median of the distance at which the stopped light stopped */
  let half = total / 2, median = 1, mean = 0;
  for (const p of pieces) {
    if (p.density > 0) mean += p.arrives * (p.start + 1 / p.density - Math.exp(-p.density * p.length) * (p.start + p.length + 1 / p.density));
    if (half > 0 && p.weight >= half) median = p.start - Math.log(1 - half / p.arrives) / p.density;
    half -= p.weight;
  }
  return { pieces, left: arrives, pixel: pixel + arrives * 0.92, mean: mean / total, median };
}
export const thinPost = r => 8 * Math.exp(-(((r - 2.6) / 0.08) ** 2));
export function askInSteps(steps) {
  const step = 3 / steps, at = Array.from({ length: steps }, (_, i) => 1 + (i + 0.5) * step);
  return { at, stopped: 1 - Math.exp(-at.reduce((s, r) => s + thinPost(r) * step, 0)) };
}

/* ---------------------------------------------------------------- splats */

/** Middle and width of a splat's bell in the row of pixels. Centre and turn are given on the plan. */
export function shadow(splat, cam) {
  const off = [splat.at[0] - cam.place[0], splat.at[1] - cam.place[1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const X = dot(off, cam.right), Z = dot(off, cam.ahead), J = [0, 1].map(i => F / Z * cam.right[i] - F * X / Z ** 2 * cam.ahead[i]);
  const c = Math.cos(splat.turn), s = Math.sin(splat.turn);
  return { u: F * X / Z + C, Z, width: Math.hypot(dot(J, [c, s]) * splat.widths[0], dot(J, [-s, c]) * splat.widths[1]) };
}
/** Five fixed splats of the last lab. */
export const SPLATS = [
  { name: 'A', at: [-0.95, 0.15], widths: [0.22, 0.07], turn: 1.4, peak: 0.9, colour: [0.85, 0.25, 0.2] },
  { name: 'B', at: [-0.4, 0.3], widths: [0.2, 0.08], turn: 1.75, peak: 0.85, colour: [0.35, 0.6, 0.95] },
  { name: 'C', at: [0.1, -0.1], widths: [0.24, 0.07], turn: 1.45, peak: 0.9, colour: [0.95, 0.7, 0.15] },
  { name: 'D', at: [0.55, 0.25], widths: [0.2, 0.08], turn: 1.8, peak: 0.85, colour: [0.65, 0.4, 0.85] },
  { name: 'E', at: [1.05, 0], widths: [0.22, 0.07], turn: 1.5, peak: 0.9, colour: [0.3, 0.3, 0.35] },
];
/** One row of pixels; `reverse` blends the far splats first, as if they were in front. */
export function drawSplats(splats, angle, reverse = false) {
  const cam = camera(angle), seen = splats.map(s => ({ ...s, ...shadow(s, cam) })).sort((a, b) => (reverse ? b.Z - a.Z : a.Z - b.Z));
  const row = pixels.map(u => {
    let arrives = 1; const out = [0, 0, 0];
    for (const s of seen) { const stops = s.peak * Math.exp(-0.5 * ((u - s.u) / s.width) ** 2); s.colour.forEach((v, i) => { out[i] += arrives * stops * v; }); arrives *= 1 - stops; }
    return out.map((v, i) => v + arrives * BACK[i]);
  });
  return { row, order: seen.map(s => s.name) };
}
/** How many pixels a wrong order changes by more than one grey step of 255, and the largest change. */
export function orderDamage(splats, angle) {
  const a = drawSplats(splats, angle).row, b = drawSplats(splats, angle, true).row, change = a.map((p, i) => Math.max(...p.map((v, j) => Math.abs(v - b[i][j]))));
  return { count: change.filter(v => v > 1 / 255).length, largest: Math.max(...change) };
}

// Label placement for the vector planes: every label finds a spot clear of lines, marks and other labels.
export const labelWidth = text => 7.6 * text.length + 4;
const labelHeight = 15;

// Liang–Barsky: does segment p–q touch the box [x0, y0, x1, y1]?
export function segmentHitsBox([p, q], [x0, y0, x1, y1]) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  let from = 0, to = 1;
  for (const [step, room] of [[-dx, p[0] - x0], [dx, x1 - p[0]], [-dy, p[1] - y0], [dy, y1 - p[1]]]) {
    if (step === 0) { if (room < 0) return false; continue; }
    const t = room / step;
    if (step < 0) from = Math.max(from, t); else to = Math.min(to, t);
    if (from > to) return false;
  }
  return true;
}
const boxesMeet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const discMeets = ([cx, cy, radius], [x0, y0, x1, y1]) => Math.hypot(cx - Math.min(Math.max(cx, x0), x1), cy - Math.min(Math.max(cy, y0), y1)) < radius;

const radii = [15, 18, 22, 27, 33, 40, 48, 58, 70, 84];
// labels: [{ text, at: [x, y] }]; segments: [[p, q], ...]; discs: [[x, y, radius], ...]; bounds: [x0, y0, x1, y1]
export function placeLabels(labels, segments, discs, bounds) {
  const placed = [], leaders = [];
  for (const { text, at } of labels) {
    const halfWidth = labelWidth(text) / 2, halfHeight = labelHeight / 2;
    let best = null;
    search: for (const radius of radii) for (let turn = 0; turn < 24; turn++) {
      const angle = -Math.PI / 2 + (turn % 2 ? -1 : 1) * Math.ceil(turn / 2) * Math.PI / 12;
      const center = [at[0] + (radius + halfWidth - 6) * Math.cos(angle), at[1] + radius * Math.sin(angle)];
      const box = [center[0] - halfWidth, center[1] - halfHeight, center[0] + halfWidth, center[1] + halfHeight];
      const needsLeader = radius > 24;
      const end = [Math.min(Math.max(at[0], box[0]), box[2]), Math.min(Math.max(at[1], box[1]), box[3])];
      const leader = needsLeader ? [at, end] : null;
      const faults = (box[0] < bounds[0] || box[1] < bounds[1] || box[2] > bounds[2] || box[3] > bounds[3] ? 4 : 0)
        + segments.filter(segment => segmentHitsBox(segment, box)).length
        + leaders.filter(segment => segmentHitsBox(segment, box)).length
        + 2 * discs.filter(disc => discMeets(disc, box)).length
        + 3 * placed.filter(other => boxesMeet(other.box, box)).length
        + (leader ? 2 * placed.filter(other => segmentHitsBox(leader, other.box)).length : 0);
      if (!best || faults < best.faults) best = { text, x: center[0], y: center[1], box, leader, faults };
      if (faults === 0) break search;
    }
    if (best.leader) leaders.push(best.leader);
    placed.push(best);
  }
  return placed;
}

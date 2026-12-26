/** Where the three slip labels of lab 1 go, so that no line, axis, mark or other label runs through them.
 *  All lengths in drawing units; a letter is about 6.2 wide. */
const WIDE = 38, UP = 9.5, DOWN = 3;

/** Does a segment stay out of a box that is `gap` larger on every side? */
function clearOf([[ax, ay], [bx, by]], [l, t, r, b], gap) {
  let from = 0, to = 1;
  for (const [start, step, low, high] of [[ax, bx - ax, l - gap, r + gap], [ay, by - ay, t - gap, b + gap]]) {
    if (Math.abs(step) < 1e-9) { if (start <= low || start >= high) return true; continue; }
    const p = (low - start) / step, q = (high - start) / step;
    from = Math.max(from, Math.min(p, q)); to = Math.min(to, Math.max(p, q));
  }
  return from >= to;
}
const apart = (a, b, gap) => a[2] + gap <= b[0] || b[2] + gap <= a[0] || a[3] + gap <= b[1] || b[3] + gap <= a[1];

/** Distance from the edge of a mark to a box. */
const reach = ([x, y, r], [l, t, right, b]) => Math.hypot(Math.max(l - x, 0, x - right), Math.max(t - y, 0, y - b)) - r;

/** A thin pointer from a label to its mark, when the two are not side by side, or when slip 1 could be taken for the checked hen. */
function pointer([x, y, r], [l, t, right, b], others) {
  const px = Math.max(l, Math.min(right, x)), py = Math.max(t, Math.min(b, y)), far = Math.hypot(px - x, py - y);
  return far - r < 9 && others.every(o => reach(o, [l, t, right, b]) > far - r + 1) ? null : [[px + (x - px) * 2 / far, py + (y - py) * 2 / far], [x + (px - x) * (r + 1) / far, y + (py - y) * (r + 1) / far]];
}

/** marks: [x, y, radius] of slips 1 to 3, then the checked hen. lines: segments. floor: the x axis; numbers stand below it.
 *  Returns [left, baseline] and a pointer for each slip. */
export function placeLabels(marks, lines, width, floor, gap = 3) {
  const boxes = marks.map(([x, y, r]) => [x - r, y - r, x + r, y + r]);
  const options = marks.slice(0, 3).map(([x, y, r], i) => {
    const out = [], up = y - r - 5, low = y + r + 12, d = r + 4;
    const add = (cost, left, base) => { const box = [left, base - UP, left + WIDE, base + DOWN], to = pointer(marks[i], box, i === 0 ? marks.slice(3) : []); out.push({ cost: cost + (to ? 2 : 0), at: [left, base], box, to }); };
    for (let k = 0; k <= 9; k += 1) {
      const far = 5 * k;
      add(k + (i === 2 ? 0 : 1), x - WIDE / 2, up - far); add(k + 0.4 + (i === 2 ? 0 : 1), x - WIDE - 2, up - far); add(k + 0.4 + (i === 2 ? 0 : 1), x + 2, up - far);
      for (const side of [-75, -60, 20, 35]) add(k + 1.5 + Math.abs(side + WIDE / 2) / 15, x + side, up - far);
      for (const side of [-75, -60, 20, 35]) add(k + 3 + Math.abs(side + WIDE / 2) / 15, x + side, low + far);
      add(k + (i === 0 ? 0 : 2), x - d - WIDE - far, y + 3.5); add(k + (i === 1 ? 0 : 2), x + d + far, y + 3.5);
      add(k + 2.5, x - WIDE - 2, low + far); add(k + 2.5, x + 2, low + far); add(k + 2.5, x - WIDE / 2, low + far);
    }
    return out.filter(({ box, to }) => (!to || Math.hypot(to[0][0] - to[1][0], to[0][1] - to[1][1]) > 3 && boxes.every((b, j) => j === i || (i + j === 2 && !apart(b, boxes[i], 0)) || clearOf(to, b, 1))) && box[0] >= 1 && box[2] <= width - 1 && box[1] >= 1 && box[3] <= floor - gap && lines.every(s => clearOf(s, box, gap)) && boxes.every(b => apart(b, box, 1.5))).sort((a, b) => a.cost - b.cost);
  });
  const clear = (a, b) => apart(a.box, b.box, 2) && (!a.to || clearOf(a.to, b.box, 2)) && (!b.to || clearOf(b.to, a.box, 2));
  let best = null, least = Infinity;
  for (const a of options[0]) for (const b of options[1]) {
    if (a.cost + b.cost >= least) break;
    if (!clear(a, b)) continue;
    for (const c of options[2]) {
      if (a.cost + b.cost + c.cost >= least) break;
      if (clear(a, c) && clear(b, c)) { least = a.cost + b.cost + c.cost; best = [a, b, c]; break; }
    }
  }
  if (!best) return gap > 0 ? placeLabels(marks, lines, width, floor, gap - 1.5) : { at: marks.slice(0, 3).map(([x, y, r]) => [x + r + 4, y + 3.5]), to: [null, null, null], cost: Infinity, gap };
  return { at: best.map(v => v.at), to: best.map(v => v.to), cost: least, gap };
}

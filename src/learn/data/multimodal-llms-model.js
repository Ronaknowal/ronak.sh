// Arithmetic behind the drawings and labs of "Multimodal LLMs". The programs page_to_rows.py and
// read_a_score.py do the same sums; check-model.mjs in the topic's record folder compares them.

export const PAGE = [1654, 2339];
/** Cuts from the original page: left, top, width, height. */
export const CUTS = { page: [0, 0, 1654, 2339], half: [0, 1169, 1654, 1170], part: [100, 2020, 560, 280] };

/** Python's round: a half goes to the even number. */
const round = x => { const f = Math.floor(x), d = x - f; return d > 0.5 || (d === 0.5 && f % 2) ? f + 1 : f; };

function oneSquare(w, h) {
  const s = 336 / Math.max(w, h);
  return { s, size: [round(w * s), round(h * s)], count: 576, unit: 'rows' };
}
const GRIDS = [[2, 1], [1, 2], [2, 2], [1, 3], [3, 1], [1, 4], [4, 1]];
/** Python's int(round(x, 7)). */
const whole = x => Math.trunc(Number(x.toFixed(7)));
function tilesAndOverview(w, h) {
  let best = null;
  for (const [a, b] of GRIDS) {
    const s = Math.min(336 * a / w, 336 * b / h), kept = Math.min(Math.trunc(w * s) * Math.trunc(h * s), w * h), empty = 336 * 336 * a * b - kept;
    if (!best || kept > best.kept || (kept === best.kept && empty < best.empty)) best = { kept, empty, s, grid: [a, b] };
  }
  const { s, grid } = best;
  // One row for every patch that is not empty border, one more at the end of every line of patches, 576 for the overview.
  let across = 24 * grid[0], down = 24 * grid[1];
  if (w / h > across / down) down -= Math.floor((down - whole(h * (across / w))) / 2) * 2;
  else across -= Math.floor((across - whole(w * (down / h))) / 2) * 2;
  return { s, grid, tile: 336, size: [round(w * s), round(h * s)], count: 576 + across * down + down, unit: 'rows' };
}
function billedTiles(w, h) {
  let s = Math.min(1, 2048 / Math.max(w, h));
  s *= Math.min(1, 768 / (Math.min(w, h) * s));
  const size = [Math.floor(w * s + 1e-6), Math.floor(h * s + 1e-6)], grid = size.map(v => Math.ceil(v / 512));
  return { s, size, grid, tile: 512, count: 85 + 170 * grid[0] * grid[1], unit: 'billed tokens' };
}
function ownSize(w, h) {
  const size = [round(w / 32) * 32, round(h / 32) * 32];
  return { s: size[1] / h, size, count: size[0] * size[1] / 1024, unit: 'rows' };
}
export const RULES = {
  square: { name: 'one square', of: 'LLaVA-1.5', rule: oneSquare },
  tiles: { name: 'tiles and overview', of: 'LLaVA-NeXT', rule: tilesAndOverview },
  billed: { name: 'billed tiles', of: 'GPT-4o, high', rule: billedTiles },
  own: { name: 'own size', of: 'Qwen3-VL', rule: ownSize },
};

export const onePass = (v, c, k = 4) => v + c + (1 - v - c) / k;
export const noPicture = (v, c, k = 4) => c + (1 - c) / k;
export const allOrders = (v, c, k = 4) => v + c + (1 - v - c) / k ** k;

export const SHAPES = ['circle', 'square', 'triangle', 'star', 'cross', 'heart'];
export const COLORS = ['red', 'blue', 'yellow', 'white', 'black', 'purple'];

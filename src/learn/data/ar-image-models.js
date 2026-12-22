/* Exact arithmetic behind the labs of the autoregressive image models lesson. */

/** What the pixel at the centre can read after `layers` masked layers, for a pixel `up` rows above and
 *  `right` columns to the right (negative: to the left). Same rules as the lesson's two programs:
 *  one stack of masked 3 x 3 convolutions, or a vertical stack that feeds a horizontal one.
 *  Returns 'later', 'self', 'seen', 'far' (more layers would reach it) or 'blind' (no number of layers does). */
export function view(kind, layers, up, right) {
  if (up === 0 && right === 0) return 'self';
  if (up < 0 || (up === 0 && right > 0)) return 'later';
  if (kind === 'one') {
    if (right > up) return 'blind';
    return up <= layers && -right <= layers ? 'seen' : 'far';
  }
  if (up === 0) return -right <= layers + 1 ? 'seen' : 'far';
  return up <= layers + 1 && Math.abs(right) <= layers ? 'seen' : 'far';
}

const LEVEL = '0123456789abcdefg';
/** Pictures are stored one character per pixel. */
export const pixels = text => [...text].map(c => LEVEL.indexOf(c));

/** Maps of size 1, 2, 4, 8 added up as far as `count`; every map is a flat list. */
export function sumMaps(maps, count, side = 8) {
  return Array.from({ length: side * side }, (_, i) => {
    const r = Math.floor(i / side), c = i % side;
    return maps.slice(0, count).reduce((total, map) => {
      const n = Math.sqrt(map.length), step = side / n;
      return total + map[Math.floor(r / step) * n + Math.floor(c / step)];
    }, 0);
  });
}

export const log2 = v => Math.log(v) / Math.LN2;

/** Rank tables on a 4 x 4 picture: when each pixel is written. */
export const ORDERS = {
  raster: Array.from({ length: 16 }, (_, i) => i),
  spread: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
};

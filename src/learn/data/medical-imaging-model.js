/** Pure models for the Medical Imaging lesson: the window, ball and tube in slices, and counting marks at a score limit. */

export const AIR = -1000, LUNG = -850, FAT = -100, WATER = 0, NODULE = 40, MUSCLE = 45, BONE = 700;
/** Tissue values of the drawn slice. */
export const TISSUES = [['air', AIR], ['lung', LUNG], ['fat', FAT], ['nodule', NODULE], ['muscle', MUSCLE], ['bone', BONE]];

/** Grey value 0 to 255 of a number in HU. */
export const grey = (hu, centre, width) => Math.round(Math.min(1, Math.max(0, (hu - centre) / width + 0.5)) * 255);

/** Neighbouring tissues whose grey values differ by at most `step`. */
export const alike = (centre, width, step = 4) => TISSUES.slice(1).map(([name, hu], i) => [TISSUES[i][0], name, Math.abs(grey(hu, centre, width) - grey(TISSUES[i][1], centre, width))]).filter(row => row[2] <= step);

/* ---- a ball, a slanted tube and a small ball, cut into slices */

export const SIDE = 33, PIXEL = 0.7;
export const THINGS = [{ name: 'ball', wide: 8 }, { name: 'tube', wide: 8, slope: 0.5 }, { name: 'small ball', wide: 3 }];
const SUB = 5;

/** Length (mm) of the vertical line at (x, y) that lies in the thing and between z0 and z1. */
function chord({ wide, slope }, x, y, z0, z1) {
  const r = wide / 2; let low, high;
  if (slope === undefined) {
    const h = r * r - x * x - y * y; if (h <= 0) return 0;
    low = -Math.sqrt(h); high = Math.sqrt(h);
  } else {                                    // tube around the line x = slope * z
    const h = (r * r - y * y) * (1 + slope * slope); if (h <= 0) return 0;
    low = (x - Math.sqrt(h)) / slope; high = (x + Math.sqrt(h)) / slope;
  }
  return Math.max(0, Math.min(high, z1) - Math.max(low, z0));
}

/** One slice of `thick` mm centred at height z: SIDE x SIDE values in HU, row by row. */
export function slice(thing, z, thick) {
  const out = new Float32Array(SIDE * SIDE);
  for (let i = 0; i < SIDE; i++) for (let j = 0; j < SIDE; j++) {
    let sum = 0;
    for (let a = 0; a < SUB; a++) for (let b = 0; b < SUB; b++) {
      const x = (j + (b + 0.5) / SUB - SIDE / 2) * PIXEL, y = (i + (a + 0.5) / SUB - SIDE / 2) * PIXEL;
      sum += chord(thing, x, y, z - thick / 2, z + thick / 2);
    }
    out[i * SIDE + j] = LUNG + (NODULE - LUNG) * sum / (SUB * SUB * thick);
  }
  return out;
}
export const middle = values => values[(SIDE * SIDE - 1) / 2];

/** Voxels above -300 HU in all slices of a ball. */
export function voxels(thing, thick) {
  let n = 0;
  for (let k = -4; k <= 4; k++) for (const v of slice(thing, k * thick, thick)) n += v > -300;
  return n;
}
export const millilitres = (count, pixel, distance) => count * pixel * pixel * distance / 1000;
export const ball = wide => Math.PI / 6 * wide ** 3 / 1000;

/** A grey picture as an address an image element can show (an uncompressed bitmap). */
export function bitmap(values, side, centre, width) {
  const row = Math.ceil(side * 3 / 4) * 4, size = 54 + row * side, bytes = new Uint8Array(size), view = new DataView(bytes.buffer);
  bytes[0] = 66; bytes[1] = 77; view.setUint32(2, size, true); view.setUint32(10, 54, true); view.setUint32(14, 40, true);
  view.setInt32(18, side, true); view.setInt32(22, -side, true); view.setUint16(26, 1, true); view.setUint16(28, 24, true);
  for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) bytes.fill(grey(values[i * side + j], centre, width), 54 + i * row + 3 * j, 57 + i * row + 3 * j);
  let text = ''; for (const b of bytes) text += String.fromCharCode(b);
  return `data:image/bmp;base64,${btoa(text)}`;
}

/* ---- marks at a score limit (the same counting as marks.py) */

/** scans: one list of [score, hits a nodule] per patient; counts: nodules per patient. */
export function atLimit(scans, counts, limit) {
  const r = { found: 0, nodules: 0, wrong: 0, hit: 0, onlyWrong: 0, notCalled: 0, called: 0, clear: 0 };
  scans.forEach((marks, i) => {
    const now = marks.filter(m => m[0] >= limit), hits = now.filter(m => m[1]).length, wrong = now.length - hits;
    r.found += hits; r.wrong += wrong; r.nodules += counts[i];
    if (counts[i]) r[hits ? 'hit' : wrong ? 'onlyWrong' : 'notCalled'] += 1;
    else r[wrong ? 'called' : 'clear'] += 1;
  });
  return { ...r, perScan: r.wrong / scans.length };
}

/** Of 1,000 people with this share of nodules: how many are called, with and without a nodule. */
export function called(result, share) {
  const yes = result.hit + result.onlyWrong + result.notCalled, no = result.called + result.clear;
  const right = 1000 * share * (result.hit + result.onlyWrong) / yes, wrong = 1000 * (1 - share) * result.called / no;
  return { right, wrong, value: right + wrong ? right / (right + wrong) : null };
}

// Values computed by docs/teaching/math-foundations-reading-flow/topology-topological-data-analysis-tda/
// design-fixtures-r2.py (own F2 cubical reducer) and re-checked by public/learn-assets/topology-tda/
// digits_cubical.py against GUDHI 3.13.0. The images are rows of scikit-learn's bundled digits
// (UCI optical recognition of handwritten digits, 8 x 8, ink 0-16).

// Long H1 bars use the superlevel filtration of ink: a pixel enters when the threshold falls to its
// ink value. Bars are written as [ink at birth, ink at death); lifetime = birth ink - death ink.
export const DIGIT_EXAMPLES = [
  {
    index: 0, label: 0, description: 'a 0 with one loop',
    rows: [[0, 0, 5, 13, 9, 1, 0, 0], [0, 0, 13, 15, 10, 15, 5, 0], [0, 3, 15, 2, 0, 11, 8, 0], [0, 4, 12, 0, 0, 8, 8, 0], [0, 5, 8, 0, 0, 9, 8, 0], [0, 4, 11, 0, 1, 12, 7, 0], [0, 2, 14, 5, 10, 12, 0, 0], [0, 0, 6, 13, 10, 0, 0, 0]],
    loops: [[8, 0]]
  },
  {
    index: 1, label: 1, description: 'a 1 with no loop',
    rows: [[0, 0, 0, 12, 13, 5, 0, 0], [0, 0, 0, 11, 16, 9, 0, 0], [0, 0, 3, 15, 16, 6, 0, 0], [0, 7, 15, 16, 16, 2, 0, 0], [0, 0, 1, 16, 16, 3, 0, 0], [0, 0, 1, 16, 16, 6, 0, 0], [0, 0, 1, 16, 16, 6, 0, 0], [0, 0, 0, 11, 16, 10, 0, 0]],
    loops: []
  },
  {
    index: 8, label: 8, description: 'an 8 with two loops',
    rows: [[0, 0, 9, 14, 8, 1, 0, 0], [0, 0, 12, 14, 14, 12, 0, 0], [0, 0, 9, 10, 0, 15, 4, 0], [0, 0, 3, 16, 12, 14, 2, 0], [0, 0, 4, 16, 16, 2, 0, 0], [0, 3, 16, 8, 10, 13, 2, 0], [0, 1, 15, 1, 3, 16, 8, 0], [0, 0, 11, 16, 15, 11, 1, 0]],
    loops: [[13, 1], [10, 0]]
  },
  {
    // Its one long bar is killed by the pixel at row 5, column 3: the lower loop. The upper loop's
    // interior pixels carry ink 10-12, so at 8 x 8 it is a filled blob with no hole.
    index: 18, label: 8, description: 'an 8 whose upper loop is filled in',
    rows: [[0, 0, 10, 7, 13, 9, 0, 0], [0, 0, 9, 10, 12, 15, 2, 0], [0, 0, 4, 11, 10, 11, 0, 0], [0, 0, 1, 16, 10, 1, 0, 0], [0, 0, 12, 13, 4, 0, 0, 0], [0, 0, 12, 1, 12, 0, 0, 0], [0, 1, 10, 2, 14, 0, 0, 0], [0, 0, 11, 14, 5, 0, 0, 0]],
    loops: [[10, 1]]
  }
];

// Share of each class's images with 0, 1 or 2 H1 bars of lifetime at least 4 ink units.
export const DIGIT_LOOP_SHARES = [
  { label: 0, count: 178, shares: [0.006, 0.978, 0.017] },
  { label: 1, count: 182, shares: [1.0, 0.0, 0.0] },
  { label: 2, count: 177, shares: [0.819, 0.158, 0.023] },
  { label: 3, count: 183, shares: [0.765, 0.197, 0.038] },
  { label: 4, count: 181, shares: [0.42, 0.492, 0.088] },
  { label: 5, count: 182, shares: [0.929, 0.06, 0.005] },
  { label: 6, count: 181, shares: [0.077, 0.901, 0.022] },
  { label: 7, count: 179, shares: [0.749, 0.223, 0.028] },
  { label: 8, count: 174, shares: [0.046, 0.362, 0.557] },
  { label: 9, count: 180, shares: [0.183, 0.767, 0.05] }
];

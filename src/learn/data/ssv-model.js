// What two views of a picture still share, for the lab of the self-supervised vision overview.
// A property is yes (+1) or no (-1), each half the time. Each view redraws ripeness with chance q
// and mirrors the picture with chance f. The values are correlations between two views.
export const shared = (q, f) => ({ ripe: (1 - q) ** 2, kind: 1, side: (1 - 2 * f) ** 2 });

// With room for `room` numbers, each a weighted sum of the three properties, training rewards the
// properties that two views share most. 'tie': more properties are equally good than places are left.
export function survive(q, f, room) {
  const value = shared(q, f), names = Object.keys(value), near = (a, b) => Math.abs(a - b) < 1e-9;
  return Object.fromEntries(names.map(name => {
    const v = value[name], above = names.filter(n => value[n] > v && !near(value[n], v)).length, equal = names.filter(n => near(value[n], v)).length;
    const state = v < 1e-9 ? 'none' : above >= room ? 'out' : above + equal <= room ? 'kept' : 'tie';
    return [name, { value: v, state }];
  }));
}

// Four fixed pairs of views for the drawing: [is ripeness redrawn?, its fresh value, is it mirrored?] as chances.
export const PAIRS = [
  { long: false, ripe: true, right: true, views: [[0.62, 0.3, 0.71], [0.12, 0.8, 0.34]] },
  { long: true, ripe: false, right: false, views: [[0.31, 0.2, 0.08], [0.93, 0.1, 0.57]] },
  { long: false, ripe: false, right: true, views: [[0.48, 0.9, 0.93], [0.77, 0.4, 0.46]] },
  { long: true, ripe: true, right: false, views: [[0.05, 0.7, 0.22], [0.86, 0.6, 0.83]] },
];
export const look = (pair, [redraw, fresh, mirror], q, f) => ({
  long: pair.long, ripe: redraw < q ? fresh < 0.5 : pair.ripe, right: mirror < f ? !pair.right : pair.right,
});

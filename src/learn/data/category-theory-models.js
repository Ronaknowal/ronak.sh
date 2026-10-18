// Exact finite models behind the Category Theory drawings and labs.
// Finite sets use integer indices; the probability and derivative views are bounded
// calculations over the displayed ranges, never an arbitrary-code interpreter.
function integer(value, minimum, maximum, name) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new RangeError(name + ' is outside the stated finite model.');
  }
}
function finiteNumber(value, minimum, maximum, name) {
  if (!Number.isFinite(value) || value < minimum || value > maximum) {
    throw new RangeError(name + ' must be finite and within the displayed range.');
  }
}
export function validateFiniteMap(mapping, sourceSize, targetSize) {
  integer(sourceSize, 0, 16, 'Source size');
  integer(targetSize, 0, 16, 'Target size');
  if (!Array.isArray(mapping) || mapping.length !== sourceSize) {
    throw new TypeError('Every source element needs exactly one image.');
  }
  for (const value of mapping) integer(value, 0, targetSize - 1, 'Image');
  return mapping.slice();
}
// after ∘ before, both stored as arrays of indices.
export function composeFiniteMaps(after, before, targetSize) {
  validateFiniteMap(after, after.length, targetSize);
  validateFiniteMap(before, before.length, after.length);
  return before.map(value => after[value]);
}

// §1: three fixed functions on three-element sets.
export const compositionMaps = Object.freeze({
  f: Object.freeze([1, 2, 0]),   // cycle
  g: Object.freeze([0, 0, 2]),   // merge 0 and 1
  h: Object.freeze([2, 1, 0])    // flip
});
export function compositionSnapshot(input = 0) {
  integer(input, 0, 2, 'Input');
  const { f, g, h } = compositionMaps;
  const gf = composeFiniteMaps(g, f, 3);
  const hg = composeFiniteMaps(h, g, 3);
  const left = composeFiniteMaps(h, gf, 3);
  const right = composeFiniteMaps(hg, f, 3);
  return {
    maps: [f.slice(), g.slice(), h.slice()],
    path: [input, f[input], g[f[input]], h[g[f[input]]]],
    left,
    right,
    associative: left.every((value, index) => value === right[index]),
    gf,
    fg: composeFiniteMaps(f, g, 3)
  };
}

// §3: the sensor schema instance (matches public/learn-assets/category-theory/schema.py).
export const schemaData = Object.freeze({
  sensors: Object.freeze(['s0', 's1', 's2']),
  devices: Object.freeze(['d0', 'd1']),
  sites: Object.freeze(['North', 'South']),
  deviceOf: Object.freeze([0, 0, 1]),
  siteOf: Object.freeze([0, 1]),
  storedDefault: Object.freeze([0, 1, 1])
});
export function schemaSnapshot(sensor = 1, directSite = schemaData.storedDefault) {
  integer(sensor, 0, 2, 'Sensor');
  validateFiniteMap(directSite, 3, 2);
  const { deviceOf, siteOf } = schemaData;
  const composed = composeFiniteMaps(siteOf, deviceOf, 2);
  return {
    ...schemaData,
    directSite: directSite.slice(),
    composed,
    sensor,
    violations: composed.flatMap((site, index) => site === directSite[index] ? [] : [index])
  };
}

// §4: list transformations against the element map flip = (2, 1, 0).
export const flipMap = Object.freeze([2, 1, 0]);
export const naturalityLists = Object.freeze({
  distinct: Object.freeze([2, 0, 1]),
  repeated: Object.freeze([2, 0, 2, 1]),
  constant: Object.freeze([1, 1]),
  empty: Object.freeze([])
});
const listOperations = {
  reverse: list => list.slice().reverse(),
  sort: list => list.slice().sort((a, b) => a - b),
  length: list => [list.length]
};
export function naturalitySnapshot(listKey = 'distinct', operation = 'reverse') {
  if (!Object.hasOwn(naturalityLists, listKey)) throw new RangeError('Unknown input list.');
  if (!Object.hasOwn(listOperations, operation)) throw new RangeError('Unknown list operation.');
  const values = naturalityLists[listKey].slice();
  const transform = listOperations[operation];
  const mapEntries = list => list.map(value => flipMap[value]);
  const transformed = transform(values);
  const mapped = mapEntries(values);
  // Length lands in a constant functor: its "translation" is the identity on numbers.
  const convertThenTranslate = operation === 'length' ? transformed : mapEntries(transformed);
  const translateThenConvert = transform(mapped);
  return {
    values,
    transformed,
    mapped,
    convertThenTranslate,
    translateThenConvert,
    agree: convertThenTranslate.length === translateThenConvert.length &&
      convertThenTranslate.every((value, index) => value === translateThenConvert[index])
  };
}

// §5: product candidates over A = B = {0, 1}.
export function productSnapshot(mode = 'complete', row = 0, column = 0) {
  if (!['complete', 'missing', 'duplicate'].includes(mode)) throw new RangeError('Unknown candidate product.');
  integer(row, 0, 1, 'Row');
  integer(column, 0, 1, 'Column');
  const points = [
    { id: 'p00', row: 0, column: 0 }, { id: 'p01', row: 0, column: 1 },
    { id: 'p10', row: 1, column: 0 }, { id: 'p11', row: 1, column: 1 }
  ].filter(point => mode !== 'missing' || point.id !== 'p00');
  if (mode === 'duplicate') points.push({ id: 'q00', row: 0, column: 0 });
  const counts = [0, 1].map(r => [0, 1].map(c => points.filter(p => p.row === r && p.column === c).length));
  return {
    points,
    row,
    column,
    mediators: points.filter(p => p.row === row && p.column === column),
    counts,
    universal: counts.flat().every(count => count === 1)
  };
}
export function pullbackPairs(leftMap, rightMap, targetSize) {
  validateFiniteMap(leftMap, leftMap.length, targetSize);
  validateFiniteMap(rightMap, rightMap.length, targetSize);
  return leftMap.flatMap((image, left) => rightMap.flatMap((other, right) => image === other ? [[left, right]] : []));
}

// §7: copying one draw versus two independent draws. The slider moves in 5 % steps.
export function stochasticCopySnapshot(percent = 50) {
  integer(percent, 0, 100, 'Probability percentage');
  if (percent % 5 !== 0) throw new RangeError('The chance moves in steps of 5 %.');
  const p = percent / 100;
  const marginal = [1 - p, p];
  return {
    p,
    marginal,
    copied: [[1 - p, 0], [0, p]],
    independent: marginal.map(first => marginal.map(second => first * second)),
    independentDisagreement: 2 * p * (1 - p),
    deterministic: percent === 0 || percent === 100
  };
}

// §8: f(x) = x + 1, then g(y) = y², at a chosen input x.
export function tangentSnapshot(input = 0) {
  finiteNumber(input, -3, 3, 'Input');
  const intermediate = input + 1;
  return {
    input,
    intermediate,
    output: intermediate ** 2,
    firstDerivative: 1,
    secondDerivative: 2 * intermediate,
    composedDerivative: 2 * intermediate,
    wrongDerivative: 2 * input,
    tangentAfterF: 1,
    tangentAfterG: 2 * intermediate
  };
}

// §9: f: {a, b, c, d} → {0, 1, 2, 3} with b, c ↦ 1 and nothing reaching 3.
export const adjunctionMap = Object.freeze([0, 1, 1, 2]);
export const adjunctionSources = Object.freeze(['a', 'b', 'c', 'd']);
function indices(mask, size) {
  return Array.from({ length: size }, (_, index) => index).filter(index => (mask & 1 << index) !== 0);
}
export function adjunctionSnapshot(sourceMask = 2, targetMask = 10) {
  integer(sourceMask, 0, 15, 'Source selection');
  integer(targetMask, 0, 15, 'Target selection');
  const mapping = adjunctionMap;
  const source = indices(sourceMask, 4);
  const target = indices(targetMask, 4);
  const image = [...new Set(source.map(point => mapping[point]))].sort((a, b) => a - b);
  const preimage = mapping.flatMap((imagePoint, point) => target.includes(imagePoint) ? [point] : []);
  const saturation = mapping.flatMap((imagePoint, point) => image.includes(imagePoint) ? [point] : []);
  const imageOfPreimage = [...new Set(preimage.map(point => mapping[point]))].sort((a, b) => a - b);
  const sourceFailures = source.filter(point => !preimage.includes(point));
  return {
    mapping: mapping.slice(),
    source,
    target,
    image,
    preimage,
    saturation,
    imageOfPreimage,
    sourceFailures,
    imageContained: image.every(point => target.includes(point)),
    sourceContained: sourceFailures.length === 0
  };
}

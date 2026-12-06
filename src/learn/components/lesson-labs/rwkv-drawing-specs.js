/* The computation drawings of the RWKV lesson as data: rows of nodes and the wires between them.
 * RwkvFlowDrawings.jsx paints them; rwkv-schematic.js lays them out at the measured width.
 * Every number is computed here from the case it shows. */

const sum = values => values.reduce((a, b) => a + b, 0);
const dot = (a, b) => sum(a.map((v, i) => v * b[i]));
/** Up to three decimals with a typographic minus; a nonzero value that would print as 0 prints ≈0. */
export const num = value => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (Math.abs(value) < 1e-9) return '0';
  if (Math.abs(value) < 0.0005) return '≈0';
  return Number(value.toFixed(3)).toString().replace(/-/g, '−');
};
const cells = (id, rows, role, title, extra = {}) => ({ id, role, title, cells: rows.map(row => row.map(value => (typeof value === 'number' ? num(value) : value))), steady: rows.flat().some(value => typeof value === 'number'), ...extra });
const column = values => values.map(value => [value]);
const op = (id, label, extra = {}) => ({ id, op: label, ...extra });
const text = (id, value, role, extra = {}) => ({ id, text: value, role, ...extra });
/** 'a b > c' draws wires a → c and b → c; '~' in place of '>' marks a backward (gradient) wire. */
const wires = (...lines) => lines.flatMap(line => {
  const back = line.includes('~');
  const [from, to] = line.split(back ? '~' : '>').map(side => side.trim().split(/\s+/));
  return from.flatMap(a => to.map(b => ({ from: a, to: b, back })));
});

export const inputSpec = () => {
  const jobs = [['q', 'query'], ['k', 'key'], ['v', 'value']];
  return {
    label: 'One input vector x multiplies three different learned matrices, giving a query, a key and a value',
    rows: [
      [cells('x', [['x_1', 'x_2']], 'input', 'input x')],
      jobs.map(([s]) => cells(`W${s}`, [['·', '·'], ['·', '·']], 'param', `W_${s}`)),
      jobs.map(([s]) => op(`m${s}`, '×')),
      jobs.map(([s, name]) => cells(s, [[`${s}_1`, `${s}_2`]], 'computed', `${name} ${s}`)),
    ],
    edges: wires('x > mq mk mv', 'Wq > mq', 'Wk > mk', 'Wv > mv', 'mq > q', 'mk > k', 'mv > v'),
  };
};

export function transcriptSpec({ scores = [0, Math.log(2), 0], values = [2, 8, -1] } = {}) {
  const top = Math.max(...scores);
  const mass = scores.map(score => Math.exp(score - top));
  const total = sum(mass);
  const weights = mass.map(m => m / total);
  const three = make => scores.map((_, i) => make(i));
  return {
    label: 'Each score becomes a positive mass; dividing by the shared total gives a weight; each weight multiplies its own value and the products add to the answer',
    rows: [
      three(i => cells(`s${i}`, [[scores[i]]], 'input', `score ${i + 1}`)),
      three(i => op(`e${i}`, 'exp(s−m)')),
      three(i => cells(`m${i}`, [[mass[i]]], 'computed', 'mass')),
      [op('total', `total = ${num(total)}`)],
      three(i => op(`d${i}`, '÷ total')),
      three(i => cells(`v${i}`, [[values[i]]], 'input', `value ${i + 1}`)),
      three(i => cells(`w${i}`, [[weights[i]]], 'computed', 'weight')),
      three(i => op(`x${i}`, '×')),
      [op('add', 'add')],
      [cells('y', [[dot(weights, values)]], 'computed', 'answer')],
    ],
    edges: three(i => wires(`s${i} > e${i}`, `e${i} > m${i}`, `m${i} > total d${i}`, `total > d${i}`, `d${i} > w${i}`, `w${i} v${i} > x${i}`, `x${i} > add`)).flat().concat(wires('add > y')),
  };
}

export function summarySpec({ keyVector = [0, 1], value = 8, query = [2, 1], before = [2, 0], priorNormalizer = [1, 0] } = {}) {
  const write = keyVector.map(k => k * value);
  const state = before.map((v, i) => v + write[i]);
  const normalizer = priorNormalizer.map((v, i) => v + keyVector[i]);
  const numerator = dot(query, state);
  const denominator = dot(query, normalizer);
  return {
    label: 'A key times a value is added to the memory S; the key itself is added to the totals z; the query reads both and divides',
    rows: [
      [cells('v', [[value]], 'input', 'value v'), cells('k', column(keyVector), 'input', 'key')],
      [op('outer', 'key × value')],
      [cells('S', column(before), 'state', 'old S'), cells('w', column(write), 'computed', 'write'), cells('z', column(priorNormalizer), 'state', 'old z')],
      [op('addS', '+'), op('addz', '+')],
      [cells('S2', column(state), 'computed', 'new S'), cells('q', [query], 'input', 'query'), cells('z2', column(normalizer), 'computed', 'new z')],
      [op('rS', 'query · S'), op('rz', 'query · z')],
      [cells('n', [[numerator]], 'computed', 'numerator'), cells('d', [[denominator]], 'computed', 'total weight')],
      [op('div', '÷')],
      [denominator > 0 ? cells('y', [[numerator / denominator]], 'computed', 'answer') : text('y', 'no answer: the total weight is 0', 'computed')],
    ],
    edges: wires('v k > outer', 'outer > w', 'S w > addS', 'k z > addz', 'addS > S2', 'addz > z2', 'S2 q > rS', 'q z2 > rz', 'rS > n', 'rz > d', 'n d > div', 'div > y'),
  };
}

/** One position of a chunk: what earlier chunks saved, plus the permitted positions inside this chunk. */
export function chunkSpec({ queries, keys, values, start, position, stop, state, normalizer }) {
  const local = keys.slice(start, stop);
  const scores = t => local.map((key, j) => (start + j <= t ? dot(queries[t], key) : null));
  const allowed = scores(position).filter(v => v !== null);
  const carried = [dot(queries[position], state), dot(queries[position], normalizer)];
  const inside = [dot(allowed, values.slice(start, start + allowed.length)), sum(allowed)];
  const total = [carried[0] + inside[0], carried[1] + inside[1]];
  return {
    label: 'The query reads the saved S and z of earlier chunks, and separately the permitted positions of its own chunk; the two pairs add before the division',
    rows: [
      [cells('S', column(state), 'state', 'saved S'), cells('z', column(normalizer), 'state', 'saved z'), cells('q', [queries[position]], 'input', 'query')],
      [op('earlier', 'query · S, query · z')],
      [cells('grid', Array.from({ length: stop - start }, (_, i) => scores(start + i).map(v => (v === null ? '×' : num(v)))), 'computed', 'scores inside this chunk', { highlight: position - start, note: '× = later position, no access', steady: false, titleWidth: 24 })],
      [cells('v', [values.slice(start, stop)], 'input', 'values inside this chunk', { titleWidth: 24 })],
      [op('local', 'outlined row × values')],
      [cells('a', [carried], 'computed', 'earlier chunks'), cells('b', [inside], 'computed', 'this chunk')],
      [op('add', '+')],
      [cells('t', [total], 'computed', 'numerator, total weight', { titleWidth: 24 })],
      [op('div', 'first ÷ second')],
      [total[1] > 0 ? cells('y', [[total[0] / total[1]]], 'computed', 'answer') : text('y', 'no answer: the total weight is 0', 'computed')],
    ],
    edges: wires('q S z > earlier', 'q > grid', 'grid v > local', 'earlier > a', 'local > b', 'a b > add', 'add > t', 't > div', 'div > y'),
  };
}

export function weightedSpec({ value = 8, keyWeight = 2, bonusWeight = 2, retention = 0.5, oldA = 2, oldB = 1 } = {}) {
  const weight = keyWeight * bonusWeight;
  const read = [oldA + weight * value, oldB + weight];
  return {
    label: 'The old pair A, B and the current value feed two branches: one answers now with the extra current weight, the other saves decayed history plus the ordinary weight',
    rows: [
      [cells('now', [[value, 1]], 'input', 'current v, 1'), cells('old', [[oldA, oldB]], 'state', 'old A, B')],
      [op('wr', `× ${num(weight)}`, { note: 'e^{u+k}: read' }), op('wk', `× ${num(keyWeight)}`, { note: 'e^k: save' }), op('wd', `× ${num(retention)}`, { note: 'λ: keep' })],
      [op('addR', '+'), op('addS', '+')],
      [cells('r', [read], 'computed', 'answer pair'), cells('s', [[retention * oldA + keyWeight * value, retention * oldB + keyWeight]], 'computed', 'saved A, B')],
      [op('div', 'first ÷ second', { at: 0.25 })],
      [cells('y', [[read[0] / read[1]]], 'computed', 'answer now', { at: 0.25 })],
    ],
    edges: wires('now > wr wk', 'old > addR wd', 'wr > addR', 'wd wk > addS', 'addR > r', 'addS > s', 'r > div', 'div > y'),
  };
}

export function deltaSpec({ before = [2, 7], keyVector = [1, 0], target = 5, rate = 1 } = {}) {
  const read = dot(before, keyVector);
  const error = target - read;
  const correction = keyVector.map(k => rate * error * k);
  return {
    label: 'The memory is read at one address; the difference from the target, times the rate and the address, is added back to the memory',
    rows: [
      [cells('k', [keyVector], 'input', 'address k'), cells('M', [before], 'state', 'old memory M')],
      [op('dot', 'M · k')],
      [cells('read', [[read]], 'computed', 'current read'), cells('t', [[target]], 'input', 'target')],
      [op('minus', 'target − read')],
      [cells('e', [[error]], 'computed', 'error'), cells('b', [[rate]], 'param', 'rate β')],
      [op('outer', 'β × error × address')],
      [cells('c', [correction], 'computed', 'correction')],
      [op('add', '+')],
      [cells('M2', [before.map((v, i) => v + correction[i])], 'computed', 'new memory')],
    ],
    edges: wires('M k > dot', 'dot > read', 'read t > minus', 'minus > e', 'e b k > outer', 'outer > c', 'c M > add', 'add > M2'),
  };
}

export function gooseSpec({ result, removal }) {
  const erase = [0.6, 0.2];
  return {
    label: 'The old matrix is scaled column by column; a removal matrix built from what it returns at the removal address is subtracted; a new value is written at the write address',
    rows: [
      [cells('w', [[0.8, 0.9]], 'computed', 'keep w'), cells('M', result.initial, 'state', 'old M'), cells('kh', [removal], 'computed', 'removal address', { titleWidth: 9 })],
      [op('decay', 'scale columns'), op('read', 'M × address'), op('strength', `× [${erase.join(', ')}]`, { note: 'erase strength a', titleWidth: 11 })],
      [cells('D', result.decayed, 'computed', 'decayed M'), cells('mk', column(result.initial.map(row => dot(row, removal))), 'computed', 'content there', { titleWidth: 8 }), cells('a', [removal.map((v, i) => v * erase[i])], 'computed', 'erase row')],
      [op('outer', 'column × row')],
      [cells('R', result.erased, 'computed', 'removal')],
      [op('minus', '−')],
      [cells('v', [[5], [2]], 'computed', 'new value'), cells('kt', [[1, 0]], 'computed', 'write address')],
      [op('outer2', 'column × row')],
      [cells('F', result.written, 'computed', 'fresh write')],
      [op('add', '+')],
      [cells('M2', result.next, 'computed', 'new M')],
    ],
    edges: wires('w M > decay', 'M kh > read', 'decay > D', 'read > mk', 'kh > strength', 'strength > a', 'mk a > outer', 'outer > R', 'D R > minus', 'v kt > outer2', 'outer2 > F', 'minus F > add', 'add > M2'),
  };
}

const strip = (id, count, role, title) => cells(id, [Array(count).fill('')], role, title, { titleWidth: 24, small: true });
export const timeMixSpec = () => ({
  label: 'Time mixing: the normalized input mixes with the previous one into r, k and v; the weighted memory turns k and v into a read; r gates it; the result joins the residual',
  rows: [
    [strip('x', 8, 'input', '16 features')],
    [op('ln', 'LayerNorm')],
    [cells('p', [['previous input']], 'state', 'saved: time shift', { titleWidth: 20 })],
    [op('mr', 'mix, W_r'), op('mk', 'mix, W_k'), op('mv', 'mix, W_v')],
    [cells('r', [['r']], 'computed'), cells('k', [['k']], 'computed'), cells('v', [['v']], 'computed')],
    [cells('abp', [['a', 'b', 'p']], 'state', 'saved: weighted memory', { titleWidth: 24 })],
    [op('s', 'σ'), op('wkv', 'weighted read')],
    [op('gate', '×')],
    [op('wo', 'W_o')],
    [op('add', '+')],
    [strip('y', 8, 'computed', '16 features')],
  ],
  edges: wires('x > ln add', 'ln p > mr mk mv', 'mr > r', 'mk > k', 'mv > v', 'r > s', 'k v abp > wkv', 's wkv > gate', 'gate > wo', 'wo > add', 'add > y'),
});
export const channelMixSpec = () => ({
  label: 'Channel mixing: the normalized features mix with their own previous value, expand from 16 to 32, pass squared ReLU, contract to 16, are gated and join the residual',
  rows: [
    [strip('h', 8, 'computed', '16 features')],
    [op('ln', 'LayerNorm')],
    [cells('p', [['previous input']], 'state', 'saved: channel shift', { titleWidth: 20 })],
    [op('mk', 'mix, expand W′_k'), op('mr', 'mix, W′_r')],
    [strip('e', 16, 'computed', '32 features')],
    [op('relu', 'ReLU, square'), op('s', 'σ')],
    [op('wv', 'contract W′_v')],
    [strip('c', 8, 'computed', '16 features')],
    [op('gate', '×')],
    [op('add', '+')],
    [strip('y', 8, 'computed', '16 output features')],
  ],
  edges: wires('h > ln add', 'ln p > mk mr', 'mk > e', 'e > relu', 'mr > s', 'relu > wv', 'wv > c', 'c s > gate', 'gate > add', 'add > y'),
});

export const creditForwardSpec = () => ({
  label: 'Forward: the query reads S and z, the two reads divide to the answer 4, and the target 6 gives loss 2',
  rows: [
    [cells('S', [[2, 8]], 'state', 'S'), cells('q', [[2, 1]], 'input', 'query'), cells('z', [[1, 1]], 'state', 'z')],
    [op('a', 'query · S'), op('b', 'query · z')],
    [cells('n', [[12]], 'computed', 'numerator'), cells('d', [[3]], 'computed', 'total weight')],
    [op('div', '÷')],
    [cells('y', [[4]], 'computed', 'answer'), cells('t', [[6]], 'input', 'target')],
    [op('loss', 'half the squared error')],
    [cells('L', [[2]], 'computed', 'loss')],
  ],
  edges: wires('S q > a', 'q z > b', 'a > n', 'b > d', 'n d > div', 'div > y', 'y t > loss', 'loss > L'),
});
export const creditBackwardSpec = () => ({
  label: 'Backward: the multiplier −2 at the answer reaches the numerator and the total weight, then S, the query and z',
  rows: [
    [cells('y', [['−2']], 'credit', 'at the answer')],
    [op('div', 'back through ÷')],
    [cells('n', [['−2/3']], 'credit', 'at the numerator', { titleWidth: 8 }), cells('d', [['8/3']], 'credit', 'at the total weight', { titleWidth: 8 })],
    [op('a', 'through query · S'), op('b', 'through query · z')],
    [cells('S', [['−4/3', '−2/3']], 'credit', 'at S'), cells('q', [['4/3', '−8/3']], 'credit', 'at the query'), cells('z', [['16/3', '8/3']], 'credit', 'at z')],
  ],
  edges: wires('y ~ div', 'div ~ n d', 'n ~ a', 'd ~ b', 'a ~ S q', 'b ~ q z'),
});

export const scaleSpec = () => ({
  label: 'The larger of the two log scales is subtracted from both before exponentiating, so neither factor exceeds one',
  rows: [
    [cells('p', [['p']], 'state', 'saved log scale', { titleWidth: 8 }), cells('u', [['u + k']], 'input', 'current log weight', { titleWidth: 8 })],
    [op('max', 'larger one: q')],
    [op('a', 'exp(p − q)'), op('b', 'exp(u + k − q)')],
    [text('fa', 'history factor, at most 1', 'computed', { narrow: 11 }), text('fb', 'current factor, at most 1', 'computed', { narrow: 11 })],
  ],
  edges: wires('p u > max', 'max > a b', 'p > a', 'u > b', 'a > fa', 'b > fb'),
});

export const featureSpec = () => ({
  label: 'The query and the keys pass through the same feature map before their products become weights',
  rows: [
    [cells('q', [[2]], 'input', 'query'), cells('k', [[0, 1]], 'input', 'two keys')],
    [op('a', 'ELU + 1'), op('b', 'ELU + 1')],
    [cells('fq', [[3]], 'computed', 'query feature', { titleWidth: 8 }), cells('fk', [[1, 2]], 'computed', 'key features')],
    [op('dot', 'multiply')],
    [cells('w', [[3, 6]], 'computed', 'weights'), cells('v', [[0, 10]], 'input', 'values')],
    [op('avg', 'weighted average')],
    [cells('y', [['20/3']], 'computed', 'answer')],
  ],
  edges: wires('q > a', 'k > b', 'a > fq', 'b > fk', 'fq fk > dot', 'dot > w', 'w v > avg', 'avg > y'),
});
export const randomFeatureSpec = () => ({
  label: 'Random directions turn the query and the key into feature vectors; the average of matching products estimates the exponential score',
  rows: [
    [cells('x', [['x']], 'input', 'scaled query', { titleWidth: 7 }), cells('w', [['ω_1', 'ω_2', '…', 'ω_m']], 'param', 'random directions', { titleWidth: 20 }), cells('y', [['y']], 'input', 'scaled key', { titleWidth: 7 })],
    [op('a', 'm features'), op('b', 'm features')],
    [cells('fx', [['·', '·', '…', '·']], 'computed', 'features of x', { titleWidth: 20 }), cells('fy', [['·', '·', '…', '·']], 'computed', 'features of y', { titleWidth: 20 })],
    [op('dot', 'average the matching products')],
    [text('k', 'estimate of exp(x · y)', 'computed')],
  ],
  edges: wires('x w > a', 'w y > b', 'a > fx', 'b > fy', 'fx fy > dot', 'dot > k'),
});

export function rowGateSpec({ gates, state, query, keyVector, value }) {
  const write = keyVector.map(k => k * value);
  const kept = state.map((v, i) => v * gates[i]);
  const next = kept.map((v, i) => v + write[i]);
  return {
    label: 'Each row of S is multiplied by its own gate before the new write is added; the query then reads the rows',
    rows: [
      [cells('S', column(state), 'state', 'old S'), cells('g', column(gates), 'computed', 'row gates')],
      [op('mul', '× row by row')],
      [cells('kept', column(kept), 'computed', 'what stays'), cells('w', column(write), 'computed', 'new write')],
      [op('add', '+')],
      [cells('S2', column(next), 'computed', 'new S'), cells('q', [query], 'input', 'query')],
      [op('dot', 'query · S')],
      [cells('y', [[dot(query, next)]], 'computed', 'answer, not divided', { titleWidth: 20 })],
    ],
    edges: wires('S g > mul', 'mul > kept', 'kept w > add', 'add > S2', 'S2 q > dot', 'dot > y'),
  };
}

const grid = (letter, rows = 2, columns = 2) => Array.from({ length: rows }, (_, i) => Array.from({ length: columns }, (_, j) => `${letter}_{${i + 1}${j + 1}}`));
export const matrixBlockSpec = () => ({
  label: 'One key times value write feeds a read branch with the current bonus u and a storage branch without it; the receptance r then reads rows, followed by normalization, an output gate and the residual',
  rows: [
    [cells('k', [['k_1'], ['k_2']], 'computed', 'key k'), cells('v', [['v_1', 'v_2']], 'computed', 'value v')],
    [op('outer', 'key × value')],
    [cells('u', [['u_1'], ['u_2']], 'param', 'bonus u'), cells('W', [['k_1v_1', 'k_1v_2'], ['k_2v_1', 'k_2v_2']], 'computed', 'one write')],
    [cells('S', grid('S'), 'state', 'old S'), cells('w', [['w_1'], ['w_2']], 'computed', 'keep w')],
    [op('bu', '× u by row'), op('dw', '× w by row')],
    [op('aR', '+'), op('aS', '+')],
    [cells('R', grid('R'), 'computed', 'R: read now'), cells('S2', grid('S′'), 'computed', 'S′: saved')],
    [cells('r', [['r_1', 'r_2']], 'computed', 'receptance r', { titleWidth: 20, at: 0.1 })],
    [op('rr', 'r reads rows of R', { at: 0.3 })],
    [op('gn', 'GroupNorm', { at: 0.3 }), op('silu', 'SiLU(g)', { at: 0.75 })],
    [op('gate', '×')],
    [op('wo', 'W_o'), text('x', 'residual input', 'input')],
    [op('add', '+')],
  ],
  edges: wires('k v > outer', 'outer > W', 'u W > bu', 'S w > dw', 'bu S > aR', 'W dw > aS', 'aR > R', 'aS > S2', 'R r > rr', 'rr > gn', 'gn silu > gate', 'gate > wo', 'wo x > add'),
});

export const gooseBlockSpec = () => ({
  label: 'Six generated vectors drive one matrix update; the updated matrix is read by r, normalized, joined by a bonus, gated by g, projected and added to the residual',
  rows: [
    [cells('x', [['now', 'previous']], 'input', 'normalized input', { titleWidth: 20 })],
    [op('gen', 'six shifted maps')],
    [cells('gv', [['v']], 'computed', 'value'), cells('gk', [['k']], 'computed', 'key'), cells('gw', [['w']], 'computed', 'keep'), cells('ga', [['a']], 'computed', 'erase'), cells('gr', [['r']], 'computed', 'read'), cells('gg', [['g']], 'computed', 'gate')],
    [cells('v1', [['v_0']], 'computed', 'first layer’s value', { titleWidth: 20 })],
    [op('mix', 'blend values')],
    [cells('M', [['·', '·'], ['·', '·']], 'state', 'old M')],
    [op('upd', 'decay, remove, write')],
    [cells('M2', [['·', '·'], ['·', '·']], 'computed', 'new M, saved', { titleWidth: 20 })],
    [op('read', 'M × r')],
    [op('gn', 'GroupNorm'), op('bonus', 'bonus: r, k, v')],
    [op('add', '+')],
    [op('gate', '× g')],
    [op('wo', 'W_o')],
    [text('res', 'residual input', 'input')],
    [op('out', '+')],
  ],
  edges: wires('x > gen', 'gen > gv gk gw ga gr gg', 'gv v1 > mix', 'mix gk gw ga M > upd', 'upd > M2', 'M2 gr > read', 'read > gn', 'mix gk gr > bonus', 'gn bonus > add', 'add gg > gate', 'gate > wo', 'wo res > out'),
});
export const gooseChannelSpec = () => ({
  label: 'The channel branch expands two features to eight, squares the positive parts, contracts to two and joins the residual, with no gate',
  rows: [
    [strip('x', 2, 'computed', '2 features')],
    [op('ln', 'normalize')],
    [cells('p', [['previous']], 'state', 'saved: channel shift', { titleWidth: 20 })],
    [op('mix', 'mix, expand W_k')],
    [strip('e', 8, 'computed', '8 features')],
    [op('relu', 'ReLU, square')],
    [op('wv', 'contract W_v')],
    [strip('c', 2, 'computed', '2 features')],
    [op('add', '+')],
  ],
  edges: wires('x > ln add', 'ln p > mix', 'mix > e', 'e > relu', 'relu > wv', 'wv > c', 'c > add'),
});

export const objectiveSpec = () => ({
  label: 'The current token and the saved state make a new state and next-token scores; the real next token reaches only the loss, whose gradient adjusts the learned weights',
  rows: [
    [cells('t', [['sensor']], 'input', 'current token'), cells('h', [['·', '·', '·']], 'state', 'saved state')],
    [op('upd', 'update the memory')],
    [cells('s', [['reads', 'is', '…']], 'computed', 'next-token scores', { titleWidth: 20 })],
    [text('y', 'real next token: reads', 'input')],
    [op('loss', 'loss')],
    [text('g', 'gradient adjusts the learned weights', 'credit')],
  ],
  edges: wires('t h > upd', 'upd > s', 's y > loss', 'loss ~ g'),
});

export const collapsedSpec = () => {
  const a = [2, 8], b = [4, 6];
  return {
    label: 'Two different pairs of values written at the same address leave the same S and z, so no later query can tell them apart',
    rows: [
      [cells('a', [a], 'input', 'history one'), cells('b', [b], 'input', 'history two')],
      [op('pa', 'two writes'), op('pb', 'two writes')],
      [cells('sa', [[sum(a), 0], [2, 0]], 'computed', 'S, then z'), cells('sb', [[sum(b), 0], [2, 0]], 'computed', 'S, then z')],
      [op('eq', 'identical')],
      [text('y', `every read of the first address returns ${sum(a) / 2}`, 'computed')],
    ],
    edges: wires('a > pa', 'b > pb', 'pa > sa', 'pb > sb', 'sa sb > eq', 'eq > y'),
  };
};

export const compressionSpec = () => ({
  label: 'A learned two by four matrix combines four key rows into two, leaving the feature width alone',
  rows: [
    [cells('E', grid('E', 2, 4), 'param', 'E: 2 slots from 4 positions', { titleWidth: 24 })],
    [cells('K', grid('K', 4, 2), 'computed', 'K: 4 positions, 2 features', { titleWidth: 24 })],
    [op('mul', 'E × K')],
    [cells('C', grid('C', 2, 2), 'computed', '2 slots, 2 features', { titleWidth: 24 })],
  ],
  edges: wires('E K > mul', 'mul > C'),
});

const field = (id, rows, columns, role, title) => cells(id, Array.from({ length: rows }, () => Array(columns).fill('')), role, title, { titleWidth: 24, small: true });
export const classifierSpec = () => ({
  label: 'Forty-five coordinate pairs become forty-five rows of sixteen features, pass two memory blocks, average to sixteen features and become fifteen class scores for the loss',
  rows: [
    [cells('x', [['x_1', 'y_1'], ['x_2', 'y_2'], ['⋮', '⋮'], ['x_{45}', 'y_{45}']], 'input', '45 points, 2 coordinates', { titleWidth: 24 })],
    [op('in', 'W_{in}')],
    [field('f', 5, 8, 'computed', '45 points, 16 features')],
    [op('b1', 'memory block 1')],
    [op('b2', 'memory block 2')],
    [op('mean', 'average over 45 points')],
    [strip('h', 8, 'computed', '16 features')],
    [field('W', 5, 8, 'param', 'W: 15 classes, 16 features')],
    [op('out', '× W, + b')],
    [strip('l', 15, 'computed', '15 class scores')],
    [text('c', 'true class', 'input')],
    [op('loss', 'loss')],
  ],
  edges: wires('x > in', 'in > f', 'f > b1', 'b1 > b2', 'b2 > mean', 'mean > h', 'h W > out', 'out > l', 'l c > loss'),
});

/** A stream cut after two inputs: the four-write example with values made from a one-step shift. */
export const boundarySpec = () => {
  const x = [4, 12, 4, 0], queries = [[1, 1], [2, 1], [1, 2], [3, 1]], keys = [[1, 0], [0, 1], [1, 1], [2, 1]];
  const run = (from, to, start) => {
    let { S, z, previous } = start;
    const outputs = [];
    for (let t = from; t < to; t++) {
      const value = (x[t] + previous) / 2;
      S = S.map((s, i) => s + keys[t][i] * value);
      z = z.map((s, i) => s + keys[t][i]);
      previous = x[t];
      outputs.push(dot(queries[t], S) / dot(queries[t], z));
    }
    return { S, z, previous, outputs };
  };
  const fresh = { S: [0, 0], z: [0, 0], previous: 0 };
  const first = run(0, 2, fresh);
  const carried = run(2, 4, first);
  const reset = run(2, 4, fresh);
  const mean = later => sum([...first.outputs, ...later.outputs]) / 4;
  return {
    label: 'Two inputs leave S, z, the previous input and a running sum and count; the next two inputs give different outputs when S, z and the previous input start again from zero',
    rows: [
      [cells('c1', [x.slice(0, 2)], 'input', 'first chunk')],
      [op('r1', 'run the block')],
      [cells('S', column(first.S), 'state', 'S'), cells('z', column(first.z), 'state', 'z'), cells('p', [[first.previous]], 'state', 'last input'), cells('n', [[sum(first.outputs), 2]], 'state', 'sum, count')],
      [text('cut', 'cut', 'op', { at: 0, rule: true })],
      [cells('c2', [x.slice(2)], 'input', 'second chunk'), cells('zero', [[0, 0, 0]], 'state', 'fresh S, z, last input', { small: false, titleWidth: 12 })],
      [op('go', 'continue'), op('over', 'start over')],
      [cells('a', [carried.outputs], 'computed', 'outputs'), cells('b', [reset.outputs], 'computed', 'outputs')],
      [op('ma', 'mean of 4'), op('mb', 'mean of 4')],
      [cells('ya', [[mean(carried)]], 'computed', 'carried'), cells('yb', [[mean(reset)]], 'computed', 'reset')],
    ],
    edges: wires('c1 > r1', 'r1 > S z p n', 'S z p c2 > go', 'c2 zero > over', 'go > a', 'over > b', 'a n > ma', 'n b > mb', 'ma > ya', 'mb > yb'),
  };
};

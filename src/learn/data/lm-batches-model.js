// Batch construction used by the lesson's drawings and labs. It mirrors
// public/learn-code/lm-batches/batch_builder.py; the NLL values come from
// gpt2_batch_check.py (pretrained GPT-2, printed to four decimals).

export const IGNORE = -100;
export const EOS = 50256;
export const PAD = EOS;

export const DOCS = [
  { name: 'A', text: 'Oh dear!', ids: [5812, 13674, 0, EOS], pieces: ['Oh', ' dear', '!', 'EOS'] },
  { name: 'B', text: 'Dinah my dear!', ids: [35, 259, 993, 616, 13674, 0, EOS], pieces: ['D', 'in', 'ah', ' my', ' dear', '!', 'EOS'] },
];

export const WIDTH = Math.max(...DOCS.map(d => d.ids.length));

// One padded row per document. Padding is chosen by position, never by ID.
export function padRow(doc, side = 'right', width = WIDTH) {
  const gap = width - doc.ids.length;
  const cells = [];
  for (let col = 0; col < width; col += 1) {
    const k = side === 'right' ? col : col - gap;            // index inside the document
    const real = k >= 0 && k < doc.ids.length;
    cells.push({ col, real, k: real ? k : null, id: real ? doc.ids[k] : PAD, piece: real ? doc.pieces[k] : 'PAD' });
  }
  let seen = 0;
  for (const cell of cells) {
    if (cell.real) seen += 1;
    cell.mask = cell.real ? 1 : 0;
    cell.position = Math.max(seen - 1, 0);
    // A document's first token has no context: it is never a target.
    cell.label = cell.real && cell.k > 0 ? cell.id : IGNORE;
  }
  return cells;
}

export function padBatch(side = 'right') {
  return DOCS.map(doc => padRow(doc, side));
}

// Prediction slot i reads positions <= i and is scored against label i + 1.
export function slots(cells) {
  return cells.slice(0, -1).map((cell, i) => ({ i, query: cell, target: cells[i + 1], counted: cells[i + 1].label !== IGNORE }));
}

// allowed[i][j]: may query i read key j?
export function allowedMatrix(cells, sameDocument = false) {
  return cells.map((q, i) => cells.map((k, j) => j <= i && k.mask === 1 && (!sameDocument || q.doc === k.doc)));
}

// One packed row: 'stream' (continuous) or 'separate' (documents isolated).
export function packRow(policy) {
  const cells = [];
  DOCS.forEach((doc, d) => doc.ids.forEach((id, k) => cells.push({
    col: cells.length, doc: d, k, id, piece: doc.pieces[k], real: true, mask: 1,
  })));
  cells.forEach((cell, col) => {
    cell.position = policy === 'stream' ? col : cell.k;
    cell.label = policy === 'stream' ? (col === 0 ? IGNORE : cell.id) : (cell.k === 0 ? IGNORE : cell.id);
  });
  return cells;
}

export const CU_SEQLENS = DOCS.reduce((acc, doc) => [...acc, acc.at(-1) + doc.ids.length], [0]);

// Slot NLLs (nats) from gpt2_batch_check.py: document alone, and the packed row.
export const NLL = {
  A: [10.4586, 3.1259, 6.3405],
  B: [6.7114, 3.8688, 9.9351, 4.7762, 3.1900, 5.5132],
  streamB: [6.3696, 2.0640, 10.1755, 3.8434, 1.4837, 6.5252],
};

// The same run's slot losses rounded to three decimals, as the loss lab displays them;
// the lab's arithmetic uses exactly these numbers so a reader can reproduce it by hand.
export const NLL3 = { A: [10.459, 3.126, 6.341], B: [6.711, 3.869, 9.935, 4.776, 3.190, 5.513] };

const sum = values => values.reduce((a, b) => a + b, 0);

// Mean loss under four counting rules for the right-padded batch.
export function lossRule(rule) {
  const a = NLL3.A, b = NLL3.B;
  if (rule === 'tokens') return { numerator: sum(a) + sum(b), denominator: a.length + b.length };
  if (rule === 'slots') return { numerator: sum(a) + sum(b), denominator: 2 * (WIDTH - 1) };
  if (rule === 'eos') {                                   // pad == EOS and padding removed by ID
    const kept = [...a.slice(0, -1), ...b.slice(0, -1)];
    return { numerator: sum(kept), denominator: kept.length };
  }
  const rowMeans = [sum(a) / a.length, sum(b) / b.length]; // average of row means
  return { numerator: sum(rowMeans), denominator: 2, rowMeans };
}

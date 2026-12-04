/* Models for the Data Processing & Loading lesson.
 *
 * ROW_PATH and SHUFFLE_TRACE are the real values of data_pipeline.py's run on the
 * lesson's iris.csv: the training mean and population scale, row ID 1 after scaling,
 * the seed-7 order of the first training batch, and shuffle_buffer(range(13), 4, seed 5)
 * step by step. docs/teaching/skill-conformance-review/data-processing-loading/
 * numbers-check.py recomputes every constant here from the CSV and Python's random. */

export const ROW_PATH = {
  id: 1,
  raw: [5.1, 3.5, 1.4, 0.2],
  target: 0,
  trainRows: 120,
  validRows: 30,
  mean: ['5.866', '3.055', '3.770', '1.205'],
  scale: ['0.848', '0.438', '1.780', '0.756'],
  scaled: [-0.9027, 1.0165, -1.3318, -1.3302],
  seed: 7,
  order: [19, 114, 1, 74, 134, 66],
  position: 3,
  batchSize: 17,
  batchSizes: [17, 17, 17, 17, 17, 17, 17, 1],
};

export const SHUFFLE_TRACE = {
  seed: 5,
  size: 4,
  steps: [
    { incoming: 4, before: [0, 1, 2, 3], slot: 2, emitted: 2 },
    { incoming: 5, before: [0, 1, 4, 3], slot: 2, emitted: 4 },
    { incoming: 6, before: [0, 1, 5, 3], slot: 0, emitted: 0 },
    { incoming: 7, before: [6, 1, 5, 3], slot: 3, emitted: 3 },
    { incoming: 8, before: [6, 1, 5, 7], slot: 1, emitted: 1 },
    { incoming: 9, before: [6, 8, 5, 7], slot: 0, emitted: 6 },
    { incoming: 10, before: [9, 8, 5, 7], slot: 1, emitted: 8 },
    { incoming: 11, before: [9, 10, 5, 7], slot: 0, emitted: 9 },
    { incoming: 12, before: [11, 10, 5, 7], slot: 2, emitted: 5 },
  ],
  drain: [12, 10, 11, 7],
  output: [2, 4, 0, 3, 1, 6, 8, 9, 5, 12, 10, 11, 7],
};

export function paddingPlan(lengths, grouped) {
  const records = lengths.map((length, index) => ({ id: index + 1, length }));
  if (grouped) records.sort((a, b) => a.length - b.length || a.id - b.id);
  const batches = [];
  for (let start = 0; start < records.length; start += 2) {
    const rows = records.slice(start, start + 2);
    batches.push({ rows, width: Math.max(...rows.map(row => row.length)) });
  }
  const valid = lengths.reduce((a, b) => a + b, 0);
  const allocated = batches.reduce((sum, batch) => sum + batch.width * batch.rows.length, 0);
  return { batches, valid, allocated, padding: allocated - valid };
}

export function dataOwnership(count, ranks, workers, replicated) {
  const ownerCount = ranks * workers;
  const owners = Array.from({ length: ownerCount }, (_, owner) => ({ owner, rank: Math.floor(owner / workers), worker: owner % workers, ids: Array.from({ length: count }, (_, index) => index).filter(index => replicated || index % ownerCount === owner) }));
  const yielded = owners.reduce((sum, owner) => sum + owner.ids.length, 0);
  return { owners, ownerCount, yielded, unique: count, duplicates: yielded - count };
}

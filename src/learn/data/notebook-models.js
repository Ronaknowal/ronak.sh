/* Models behind the notebook lesson's labs. The kernel model executes three fixed cells:
 *   inputs:    values = [10, 20, 30]; offset = <source offset>
 *   calculate: mean = sum(values) / len(values) - offset
 *   display:   print(mean)
 * `rate` is the kernel's offset (null when the name is not defined), `mean` the kernel's mean and
 * `output` the saved display output ('NameError' when the display failed). Error wording is
 * Python 3.12's own NameError text. */

const CELLS = ['inputs', 'calculate', 'display'];
const MEAN_OF_VALUES = 20; // (10 + 20 + 30) / 3

export function initialNotebook() {
  return { sourceOffset: 2, rate: null, mean: null, output: null, counter: 0, counts: [null, null, null], calcError: false, note: 'A fresh kernel has no names yet, and nothing has been displayed.' };
}

export function notebookAction(state, action, value) {
  let s = { ...state, counts: [...state.counts] };
  if (action === 'edit') {
    s.sourceOffset = value;
    s.note = `The input cell now says offset = ${value}. Editing changed only the document: the kernel and the saved output have not run.`;
    return s;
  }
  if (action === 'restart') {
    return { ...s, rate: null, mean: null, counter: 0, calcError: false, note: 'Restart cleared the kernel: values, offset and mean are not defined. The document still shows its old execution counts and saved output.' };
  }
  if (action === 'all') {
    for (const a of CELLS) s = notebookAction(s, a);
    return { ...s, note: 'All three cells ran top to bottom with the current source.' };
  }
  s.counter++;
  s.counts[CELLS.indexOf(action)] = s.counter;
  if (action === 'inputs') {
    s.rate = s.sourceOffset;
    s.note = `The kernel's offset is now ${s.rate}. The mean and the saved output did not change: no formula links them to offset.`;
  }
  if (action === 'calculate') {
    if (s.rate === null) {
      s.calcError = true;
      s.note = "NameError: name 'values' is not defined. No cell has written values in this kernel yet.";
    } else {
      s.calcError = false;
      s.mean = MEAN_OF_VALUES - s.rate;
      s.note = `mean = (10 + 20 + 30) / 3 − ${s.rate} = ${s.mean.toFixed(1)}, read from the kernel's offset.`;
    }
  }
  if (action === 'display') {
    if (s.mean === null) {
      s.output = 'NameError';
      s.note = "NameError: name 'mean' is not defined. The display reads mean from the kernel, and this kernel has none.";
    } else {
      s.output = s.mean;
      s.note = `The display printed ${s.mean.toFixed(1)}, the kernel's stored mean. Saving the notebook keeps that text.`;
    }
  }
  return s;
}

/** The lab's opening state: all three cells ran with offset 2, then the input cell was edited to 5. */
export function staleNotebook() {
  const ran = notebookAction(initialNotebook(), 'all');
  const edited = notebookAction(ran, 'edit', 5);
  return { ...edited, note: 'The input cell now says offset = 5, but the kernel still holds offset 2 and mean 18.0, and the saved output still shows 18.0.' };
}

/** Per-cell status relative to the current source, plus the kernel names, for the drawing. */
export function notebookView(state) {
  const target = MEAN_OF_VALUES - state.sourceOffset;
  const inputs = state.rate === null ? 'not run in this kernel' : state.rate === state.sourceOffset ? 'current' : 'edited, not run';
  const calculate = state.calcError ? 'error' : state.mean === null ? 'not run in this kernel' : state.mean === target ? 'current' : 'stale';
  const display = state.output === null ? 'not run' : state.output === 'NameError' ? 'error' : state.mean === null ? 'from an earlier kernel' : state.output === target ? 'current' : 'stale';
  const fmt = v => v === null ? 'not defined yet' : typeof v === 'number' ? v.toFixed(1) : v;
  return {
    status: { inputs, calculate, display },
    kernel: {
      values: state.rate === null ? 'not defined yet' : '[10, 20, 30]',
      offset: state.rate === null ? 'not defined yet' : String(state.rate),
      mean: fmt(state.mean),
    },
    output: state.output === null ? null : state.output === 'NameError' ? "NameError: name 'mean' is not defined" : state.output.toFixed(1),
    target,
  };
}

export function randomConsumers(separate = false, extra = false) {
  const splitTape = [4, 8, 1, 6], modelTape = separate ? [7, 2, 9, 3] : splitTape;
  const split = [splitTape[0], ...(extra ? [splitTape[1]] : [])];
  const modelIndex = separate ? 0 : split.length;
  return { split, model: modelTape[modelIndex], splitTape, modelTape, modelIndex, separate, extra };
}

/* First eight hex digits of sha256 over the exact data bytes shown (checked in the topic's
 * check script with Python's hashlib). */
export const DATA_SHA256 = { '[10,20,30]': '7784d2c7', '[9,20,31]': '5df413db', '[10,20,60]': '703331bb' };

export function provenanceModel(change = 'none', complete = true) {
  const saved = { file: 'readings.json', data: '[10,20,30]', offset: 2, code: 'v1' };
  const current = { ...saved };
  if (change === 'sameMean') current.data = '[9,20,31]';
  if (change === 'offset') current.offset = 5;
  if (change === 'data') current.data = '[10,20,60]';
  if (change === 'code') current.code = 'v2';
  const result = JSON.parse(current.data).reduce((a, b) => a + b, 0) / 3 - current.offset;
  const key = v => complete ? JSON.stringify([v.file, v.data, v.offset, v.code, 'fixed environment']) : v.file;
  const keyed = complete ? ['file', 'data', 'offset', 'code', 'environment'] : ['file'];
  const differs = ['file', 'data', 'offset', 'code'].filter(k => saved[k] !== current[k]);
  return { saved, current, result, cached: 18, hit: key(saved) === key(current), sameBytes: current.data === saved.data, keyed, differs };
}

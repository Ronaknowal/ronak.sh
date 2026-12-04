// Fixed models behind the iterators lesson's drawings. Each trace is a list of states;
// scripts/verify-iteration-decorators.py and the topic's check_fixes.py replay them in Python.

export function cursorTrace(shared = false, empty = false) {
  const values = empty ? [] : [18, 21, 24], positions = [0, 0], output = [], states = [];
  const save = (note, call = null) => states.push({ values, positions: [...positions], output: [...output], calls: output.map((_, i) => ['a', 'b'][i % 2]), call, note });
  save(shared ? 'b = a gives the same cursor a second name. Its next index starts at 0.' : 'iter(values) ran twice, so a and b are two cursors over the same unchanged list.');
  for (const name of ['a', 'b', 'a', 'b', 'a', 'b', 'a', 'b']) {
    const c = shared ? 0 : name === 'a' ? 0 : 1, p = positions[c];
    const value = p < values.length ? values[p] : 'END';
    if (p < values.length) positions[c] += 1;
    if (shared) positions[1] = positions[0];
    output.push(`${name}: ${value}`);
    save(value === 'END'
      ? `next(${name}, "END") finds nothing left and returns the default END. Asking again does not rewind the cursor.`
      : `next(${name}) returns ${value} from index ${p}. ${shared ? 'There is only one cursor, so a and b both see it advance.' : `Only cursor ${name === 'a' ? 'A' : 'B'} advances; the other keeps its own index.`}`, name);
  }
  return states;
}

// The countdown generator from the lesson, line by line (1-based line numbers).
export const countdownCode = [
  'def countdown(start):',
  '    remaining = start',
  '    try:',
  '        while remaining > 0:',
  '            yield remaining',
  '            remaining -= 1',
  '    finally:',
  '        print("cleanup")',
];

export function generatorTrace(action = 'exhaust') {
  const states = [], output = [], returned = [], printed = [];
  const save = (status, remaining, position, note, frame) => states.push({ status, remaining, position, output: [...output], returned: [...returned], printed: [...printed], note, ...frame });
  save('CREATED', null, 'Body has not started', 'countdown(2) builds a generator object. start is already bound to 2, but no line of the body has run, so remaining does not exist yet.',
    { call: 'stream = countdown(2)', request: null, reply: 'generator object', line: null, locals: { start: 2 } });
  if (action === 'close-created') {
    save('CLOSED', null, 'Body never started', 'close() on an unstarted generator just marks it closed. The marker never entered the try, so finally does not run and nothing is printed.',
      { call: 'stream.close()', request: 'close()', reply: 'returns None', line: null, locals: null, skipped: true });
    return states;
  }
  output.push(2);
  save('SUSPENDED', 2, 'Paused at yield remaining', 'The first next runs lines 2 to 5 and stops at yield. The caller receives 2; remaining = 2 waits inside the frame.',
    { call: 'next(stream)', request: 'next()', reply: 'yields 2', line: 5, locals: { start: 2, remaining: 2 } });
  if (action === 'close-started') {
    printed.push('cleanup');
    save('CLOSED', null, 'finally runs during close()', 'close() raises GeneratorExit at the paused yield. It leaves the loop, finally prints cleanup, and the frame is discarded without yielding again.',
      { call: 'stream.close()', request: 'close()', reply: 'returns None', line: 8, locals: null, injected: true, ranFinally: true });
    return states;
  }
  output.push(1);
  save('SUSPENDED', 1, 'Paused at yield remaining', 'The second next resumes after the yield: remaining -= 1, the loop test passes, and yield hands over 1. The last item has arrived, but cleanup has not run.',
    { call: 'next(stream)', request: 'next()', reply: 'yields 1', line: 5, locals: { start: 2, remaining: 1 } });
  returned.push('END'); printed.push('cleanup');
  save('CLOSED', null, 'Loop ends; finally runs', 'A third request resumes again: remaining becomes 0, the loop ends, finally prints cleanup, and StopIteration reaches next, which returns the default END.',
    { call: 'next(stream, "END")', request: 'next()', reply: 'StopIteration', line: 8, locals: null, ranFinally: true });
  returned.push('END');
  save('CLOSED', null, 'Already exhausted', 'A closed generator has no frame left. Another request runs no line and gets StopIteration again.',
    { call: 'next(stream, "END")', request: 'next()', reply: 'StopIteration', line: null, locals: null });
  return states;
}

export function pipelineTrace(limit = 2, bad = false) {
  const lines = ['18', '', bad ? 'bad' : '24', '30'], states = [], received = [];
  let read = 0, active = 'consumer', item = '', error = null;
  const save = note => states.push({ lines, read, active, item, received: [...received], error, note });
  save('The three stages exist, but nothing has been requested, so no line has been read.');
  while (received.length < limit && read < lines.length) {
    active = 'request'; item = ''; save(`The consumer asks for result ${received.length + 1}. The request travels up to the source.`);
    do {
      active = 'source'; item = lines[read++]; save(`The source reads line ${read}: ${item === '' ? 'a blank line' : `"${item}"`}.`);
      active = 'filter'; save(item === '' ? 'The blank line is dropped. The same request goes back up for another line.' : `"${item}" is not blank, so it passes to the conversion stage.`);
    } while (item === '' && read < lines.length);
    active = 'parse';
    if (!Number.isFinite(Number(item))) { error = 'ValueError'; save('float("bad") raises ValueError. The error reaches the consumer only now, while it is asking for this result.'); break; }
    item = Number(item); save(`float("${item}") gives ${item.toFixed(1)}.`);
    received.push(item); active = 'consumer'; save(`The consumer receives ${item.toFixed(1)}: ${received.length} of the ${limit} it wants.`);
  }
  if (!error) { active = 'stopped'; save(`The consumer stops after ${limit} result${limit === 1 ? '' : 's'}. ${lines.length - read} line${lines.length - read === 1 ? ' was' : 's were'} never read.`); }
  return states;
}

// tee over a source of eight readings 18, 21, ..., 39. moves is a string of "a"/"b" requests.
export const teeSource = Array.from({ length: 8 }, (_, i) => 18 + 3 * i);
export function teeState(moves = '') {
  const pos = { a: 0, b: 0 };
  let produced = 0, last = null;
  for (const name of moves) {
    if (pos[name] >= teeSource.length) continue;
    const fromSource = pos[name] === produced;
    if (fromSource) produced += 1;
    last = { name, value: teeSource[pos[name]], fromSource };
    pos[name] += 1;
  }
  const low = Math.min(pos.a, pos.b);
  return { pos, produced, held: teeSource.slice(low, produced), heldFrom: low, last };
}

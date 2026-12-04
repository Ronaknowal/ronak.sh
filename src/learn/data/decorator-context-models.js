// Fixed traces for the Decorators & Context Managers figures and labs.
// Each trace replays one of the lesson's displayed programs; none is an interpreter.

const apply = (name, value) => (name === 'cap' ? Math.min(value, 10) : value * 2);
const ruleText = name => (name === 'cap' ? 'limits the returned value to at most 10' : 'multiplies the returned value by 2');

// cap(double(reading)) or double(cap(reading)), called with one reading.
// depth: how many call arrows have been followed (caller → outer → inner → body).
// returns: values already handed back outward, innermost first.
export function decoratorOrderTrace(outer = 'cap', value = 8) {
  const inner = outer === 'cap' ? 'double' : 'cap', order = [outer, inner], states = [];
  const save = (active, depth, returns, result, note) => states.push({ order, active, depth, returns: [...returns], result, note });
  const innerResult = apply(inner, value), outerResult = apply(outer, innerResult);
  save('caller', 0, [], null, `The name ${outer}_outside refers to the ${outer} wrapper, which wraps the ${inner} wrapper around reading. Each wrapper changes the returned result, not the argument.`);
  save(outer, 1, [], null, `Enter the outer ${outer} wrapper. It must call its retained function to obtain a result.`);
  save(inner, 2, [], null, `Enter the inner ${inner} wrapper. It calls the original reading(${value}).`);
  save('body', 3, [value], value, `The original body returns ${value}. The value now travels outward through the wrappers.`);
  save(inner, 3, [value, innerResult], innerResult, `The inner ${inner} ${ruleText(inner)}: ${value} becomes ${innerResult}.`);
  save(outer, 3, [value, innerResult, outerResult], outerResult, `The outer ${outer} ${ruleText(outer)}: ${innerResult} becomes ${outerResult}.`);
  save('caller', 3, [value, innerResult, outerResult], outerResult, `The caller receives ${outerResult}.`);
  return states;
}

// TextResource around a body; path is success, body-fails or enter-fails.
export function contextTrace(path = 'success', suppress = false) {
  const states = [], events = [];
  const save = (phase, resource, error, note) => states.push({ phase, resource, error, events: [...events], note });
  save('before', 'not acquired', null, 'The manager object exists; the with statement has not entered it yet.');
  events.push('enter');
  if (path === 'enter-fails') {
    save('enter', 'not acquired', 'ValueError', '__enter__ raises before acquiring anything, so the as target is never assigned.');
    events.push('caught');
    save('outside', 'not acquired', 'caught ValueError', 'This manager never entered, so its __exit__ is not called and the body never runs.');
    return states;
  }
  save('enter', 'open', null, '__enter__ returns the file; as file binds that returned object, which is not the manager.');
  events.push('body');
  save('body', 'open', path === 'body-fails' ? 'ValueError' : null, path === 'body-fails' ? 'The body reads one line, then raises ValueError. Its remaining statements are skipped.' : 'The body reads its input and reaches its end.');
  events.push('exit');
  save('exit', 'closed', path === 'body-fails' ? 'ValueError' : null, `__exit__ closes the file. It receives ${path === 'body-fails' ? 'ValueError and its details' : 'three None values'} and returns ${suppress ? 'True' : 'False'}.`);
  const propagates = path === 'body-fails' && !suppress;
  events.push(propagates ? 'caught' : 'after');
  save('outside', 'closed', propagates ? 'caught ValueError' : null, propagates ? 'A false result leaves the exception active, so the outer handler catches it.' : path === 'body-fails' ? 'A true result suppresses the error: execution continues after the with statement, not inside the interrupted body.' : path === 'success' && suppress ? 'No exception reached __exit__, so its True result has nothing to suppress. Execution continues after the with statement.' : 'Execution continues after the with statement with the file closed.');
  return states;
}

// ExitStack entering resources A, B and C; fail names the acquisition that raises.
export function exitStackTrace(fail = 'C') {
  const stack = [], events = [], released = [], states = [];
  let failed = null;
  const save = (active, note) => states.push({ stack: [...stack], events: [...events], released: [...released], failed, active, note });
  save(null, 'The ExitStack is empty. Only a successful entry registers an exit action.');
  for (const name of ['A', 'B', 'C']) {
    if (name === fail) { failed = name; events.push(`acquire ${name} fails`); save(name, `Acquiring ${name} raises. Nothing is registered for ${name}; resources already entered still need their exits.`); break; }
    events.push(`acquire ${name}`); stack.push(name); save(name, `${name} entered successfully; its exit action is registered on top of the stack.`);
  }
  if (fail === 'none') { events.push('body'); save(null, 'All three entered and the body runs. Leaving the block runs the registered exits.'); }
  while (stack.length) { const name = stack.pop(); released.push(name); events.push(`release ${name}`); save(name, `Release ${name}, the most recently entered resource still registered.`); }
  events.push(fail === 'none' ? 'after' : 'caught');
  save(null, fail === 'A' ? 'Nothing was registered, so nothing is released; the acquisition error reaches the outer handler.' : fail === 'none' ? 'Every exit ran in reverse order of entry; execution continues after the block.' : 'Every registered exit ran, newest first, and the original acquisition error reaches the outer handler.');
  return states;
}

// @contextmanager text_resource: the generator is suspended at yield while the body runs.
// body: 'succeeds', 'raises' or 'second-yield' (a generator that yields twice).
export const generatorLines = {
  normal: ['file = StringIO(text)', 'print("acquire")', 'try:', '    yield file', 'finally:', '    file.close()', '    print("release")'],
  twice: ['file = StringIO(text)', 'print("acquire")', 'yield file', 'yield file', 'file.close()'],
};

export function generatorManagerTrace(body = 'succeeds') {
  const twice = body === 'second-yield', yieldAt = twice ? 2 : 3, states = [], output = [];
  const save = (s) => states.push({ ...s, output: [...output] });
  output.push('acquire');
  save({ lane: 'enter', lines: [0, 1], gen: 'running setup', arrow: 'next', note: '__enter__ calls next() on the generator. It starts at its first line and runs the setup.' });
  save({ lane: 'enter', lines: [yieldAt], gen: 'suspended at yield', arrow: 'yield', note: 'yield file hands the file back. __enter__ returns it, so it becomes the as target, and the generator stops at that line.' });
  if (body === 'raises') save({ lane: 'body', lines: [yieldAt], gen: 'suspended at yield', arrow: null, error: 'ValueError', note: 'The body runs while the generator waits at yield. Here the body raises ValueError.' });
  else { output.push('[18.0, 24.0]'); save({ lane: 'body', lines: [yieldAt], gen: 'suspended at yield', arrow: null, note: 'The body runs while the generator waits at yield; none of the generator code runs now.' }); }
  if (body === 'raises') {
    output.push('release');
    save({ lane: 'exit', lines: [4, 5, 6], gen: 'resumed by throw()', arrow: 'throw', error: 'ValueError', note: '__exit__ calls throw() with the ValueError. It is raised at the yield line, so finally closes the file and prints release.' });
    save({ lane: 'handler', lines: [], gen: 'finished by the exception', arrow: null, error: 'ValueError', note: 'The same ValueError leaves the generator, so __exit__ lets it propagate to the outer handler. The file is closed.' });
  } else if (twice) {
    save({ lane: 'exit', lines: [3], gen: 'suspended at a second yield', arrow: 'next', note: '__exit__ calls next() expecting the generator to finish. It stops at a second yield instead.' });
    save({ lane: 'handler', lines: [], gen: 'still suspended', arrow: null, error: 'RuntimeError', note: 'contextmanager raises RuntimeError with the message “generator didn\'t stop”. file.close() never ran, so the file is still open.' });
  } else {
    output.push('release');
    save({ lane: 'exit', lines: [4, 5, 6], gen: 'resumed by next()', arrow: 'next', note: '__exit__ calls next(). The generator continues after yield, so finally closes the file and prints release.' });
    save({ lane: 'after', lines: [], gen: 'finished', arrow: null, note: 'The generator ran off its end, which is what __exit__ expects. Execution continues after the with statement.' });
  }
  return states;
}

// functools.lru_cache(maxsize=4) on fahrenheit, newest entry first.
export const cacheStates = [
  { id: 'miss', call: 'fahrenheit(20)', hit: false, printed: 'compute 20', slots: [[20, '68.0']], evicted: null, info: { hits: 0, misses: 1, currsize: 1 } },
  { id: 'hit', call: 'fahrenheit(20)', hit: true, printed: 'nothing', slots: [[20, '68.0']], evicted: null, info: { hits: 1, misses: 1, currsize: 1 } },
  { id: 'fill', call: 'fahrenheit(0), (10), (30)', hit: false, printed: 'compute 0, 10, 30', slots: [[30, '86.0'], [10, '50.0'], [0, '32.0'], [20, '68.0']], evicted: null, info: { hits: 1, misses: 4, currsize: 4 } },
  { id: 'evict', call: 'fahrenheit(40)', hit: false, printed: 'compute 40', slots: [[40, '104.0'], [30, '86.0'], [10, '50.0'], [0, '32.0']], evicted: [20, '68.0'], info: { hits: 1, misses: 5, currsize: 4 } },
];

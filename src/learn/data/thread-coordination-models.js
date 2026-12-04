export function initialRace(locked = false) {
  return { value: 0, locked, owner: null, workers: { A: { phase: 0, local: null }, B: { phase: 0, local: null } }, log: [], events: [] };
}

export function raceStep(input, id) {
  if (!['A', 'B'].includes(id)) throw new Error('Unknown worker');
  const state = structuredClone(input), worker = state.workers[id];
  if (worker.phase === 3) return state;
  if (state.locked && state.owner && state.owner !== id) {
    state.log.push(`${id} waits for the lock held by ${state.owner}; no read occurs.`); return state;
  }
  const before = state.value;
  if (worker.phase === 0) { if (state.locked) state.owner = id; worker.local = state.value; state.log.push(`${id} reads shared ${state.value} into its local snapshot${state.locked ? ' while holding the lock' : ''}.`); }
  if (worker.phase === 1) { worker.local += 1; state.log.push(`${id} computes local ${worker.local}; shared value is still ${state.value}.`); }
  if (worker.phase === 2) { state.value = worker.local; state.log.push(`${id} writes shared ${state.value}${state.locked ? ' and releases the lock' : ''}.`); if (state.locked) state.owner = null; }
  state.events = [...(state.events || []), { id, kind: ['read', 'add', 'write'][worker.phase], local: worker.local, before, shared: state.value, lost: worker.phase === 2 && state.value <= before }];
  worker.phase += 1;
  return state;
}

/** Apply a sequence of worker choices, skipping a choice the lock would block. */
export function raceSchedule(order, locked = false) {
  return order.split('').reduce((state, id) => (state.locked && state.owner && state.owner !== id) || state.workers[id].phase === 3 ? state : raceStep(state, id), initialRace(locked));
}

/** True when this worker would wait for the lock if it tried to advance now. */
export function raceBlocked(state, id) {
  return Boolean(state.locked && state.owner && state.owner !== id && state.workers[id].phase < 3);
}

export function initialLocks(ordered = false) {
  return { owners: { L1: null, L2: null }, workers: { A: { pc: 0, needs: ['L1', 'L2'], waiting: null }, B: { pc: 0, needs: ordered ? ['L1', 'L2'] : ['L2', 'L1'], waiting: null } }, log: [] };
}

export function lockStep(input, id) {
  if (!['A', 'B'].includes(id)) throw new Error('Unknown worker');
  const state = structuredClone(input), worker = state.workers[id];
  if (worker.pc === 3) return state;
  if (worker.pc === 2) {
    for (const name of worker.needs) state.owners[name] = null;
    worker.pc = 3; worker.waiting = null; state.log.push(`${id} finishes the protected operation and releases both locks.`); return state;
  }
  const name = worker.needs[worker.pc];
  if (state.owners[name]) { worker.waiting = name; state.log.push(`${id} waits for ${name}, held by ${state.owners[name]}.`); }
  else { state.owners[name] = id; worker.pc += 1; worker.waiting = null; state.log.push(`${id} acquires ${name}.`); }
  return state;
}

export function waitEdges(state) {
  return Object.entries(state.workers).flatMap(([id, worker]) => worker.waiting && state.owners[worker.waiting] ? [[id, state.owners[worker.waiting], worker.waiting]] : []);
}

export function deadlocked(state) {
  const edges = waitEdges(state);
  return edges.some(([a,b]) => edges.some(([c,d]) => a === d && b === c));
}

/* Each stage also records where every participant is: `owner` (holds the condition lock),
 * `waitset` (asleep inside wait(), lock released), `lockq` (runnable, waiting to acquire the
 * lock) or `elsewhere` (running code outside the condition block). `notify` marks the stage in
 * which a notification moves a waiter from the wait set to the lock queue. */
export function conditionTrace(scenario = 'empty') {
  if (!['empty', 'item', 'stolen'].includes(scenario)) throw new Error('Unknown condition scenario');
  const two = scenario === 'stolen';
  const at = (places) => two ? places : Object.fromEntries(Object.entries(places).filter(([who]) => who !== 'C2'));
  const stages = [{ action: 'C1 holds the condition lock and checks the queue: it is empty, so the predicate is false.', queue: [], owner: 'consumer', consumer: 'predicate false', places: at({ C1: 'owner', C2: 'elsewhere', P: 'elsewhere' }) },
    { action: 'C1 calls wait(): it releases the lock and sleeps in the wait set in one atomic step.', queue: [], owner: 'none', consumer: 'waiting', places: at({ C1: 'waitset', C2: 'elsewhere', P: 'elsewhere' }) }];
  if (scenario === 'empty') stages.push(
    { action: 'The producer takes the lock and calls notify() without adding an item. C1 leaves the wait set but cannot run until the lock is free.', queue: [], owner: 'producer', consumer: 'notified; cannot reacquire yet', notify: true, places: { C1: 'lockq', P: 'owner' } },
    { action: 'The producer releases the lock. C1 reacquires it, checks again, finds the queue still empty and waits again.', queue: [], owner: 'consumer', consumer: 'still false → wait again', places: { C1: 'owner', P: 'elsewhere' } });
  else if (scenario === 'item') stages.push(
    { action: 'The producer takes the lock, appends 7 and calls notify(). C1 leaves the wait set but cannot run until the lock is free.', queue: [7], owner: 'producer', consumer: 'notified; cannot reacquire yet', notify: true, places: { C1: 'lockq', P: 'owner' } },
    { action: 'The producer releases the lock. C1 reacquires it and checks again: the queue holds 7, so the predicate is true.', queue: [7], owner: 'consumer', consumer: 'predicate true', places: { C1: 'owner', P: 'elsewhere' } },
    { action: 'C1 takes 7 while it still holds the lock, then releases the lock.', queue: [], owner: 'consumer', consumer: 'consumed 7, then releases', took: 'C1', places: { C1: 'owner', P: 'elsewhere' } });
  else stages.push(
    { action: 'The producer takes the lock, appends 7 and calls notify(). C1 leaves the wait set; C2 has also arrived and is waiting for the same lock.', queue: [7], owner: 'producer', consumer: 'notified', notify: true, places: { C1: 'lockq', C2: 'lockq', P: 'owner' } },
    { action: 'The producer releases the lock. C2 acquires it first, finds 7 and takes it. C1 is still waiting for the lock.', queue: [], owner: 'other consumer', consumer: 'waiting to reacquire', took: 'C2', places: { C1: 'lockq', C2: 'owner', P: 'elsewhere' } },
    { action: 'C2 releases the lock. C1 reacquires it, checks again, finds the queue empty and waits again.', queue: [], owner: 'consumer', consumer: 'false again → wait again', places: { C1: 'owner', C2: 'elsewhere', P: 'elsewhere' } });
  return stages;
}

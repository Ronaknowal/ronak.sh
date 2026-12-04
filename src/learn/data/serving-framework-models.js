export function scheduleRequests(prompt = 6, arrival = 1, tokenBudget = 4, continuous = true) {
  const pending = [{
    name: 'A',
    arrival: 0,
    prompt,
    output: 3
  }, {
    name: 'B',
    arrival,
    prompt: 2,
    output: 2
  }, {
    name: 'C',
    arrival: 2,
    prompt: 1,
    output: 2
  }].sort((a, b) => a.arrival - b.arrival || a.name.localeCompare(b.name));
  let active = [],
    tick = 0;
  const events = [],
    completed = {};
  while (pending.length || active.length) {
    if (continuous || !active.length) while (pending.length && pending[0].arrival <= tick && active.length < 2) active.push({
      ...pending.shift(),
      prefilled: 0,
      generated: 0,
      first: null
    });
    let budget = tokenBudget;
    const actions = {};
    for (const state of active) if (state.prefilled === state.prompt && budget) {
      state.generated++;
      budget--;
      actions[state.name] = 'D1';
    }
    for (const state of active) if (state.prefilled < state.prompt && budget) {
      const amount = Math.min(state.prompt - state.prefilled, budget);
      state.prefilled += amount;
      budget -= amount;
      actions[state.name] = `P${amount}`;
      if (state.prefilled === state.prompt) {
        state.generated = 1;
        state.first = tick + 1;
      }
    }
    events.push({
      tick,
      actions,
      used: tokenBudget - budget
    });
    active = active.filter(state => {
      if (state.generated < state.output) return true;
      completed[state.name] = {
        first: state.first,
        finish: tick + 1,
        ttft: state.first - state.arrival
      };
      return false;
    });
    tick++;
  }
  return {
    events,
    completed
  };
}
export function cachePages(first, second, block, prefix) {
  const effectivePrefix = Math.min(first, second, prefix),
    shared = Math.floor(effectivePrefix / block);
  const counts = [first, second].map(n => Math.ceil(n / block));
  const maps = [Array.from({
    length: counts[0]
  }, (_, i) => i), Array.from({
    length: counts[1]
  }, (_, i) => i < shared ? i : counts[0] + i - shared)];
  const physical = counts[0] + counts[1] - shared,
    useful = first + second - shared * block;
  return {
    maps,
    shared,
    effectivePrefix,
    physical,
    useful,
    capacity: physical * block,
    slack: physical * block - useful
  };
}

/* Page pool of the section 3 drawings: a fixed number of slots cut into pages of the
 * chosen size. Free pages are handed out in a scattered but fixed order, so a request's
 * consecutive blocks visibly land on non-adjacent pages. */
export const POOL_SLOTS = 32;
/** Order in which a pool of `frames` pages hands out free pages (5k + 3 mod frames; 5 is
 * coprime with 4, 8 and 16, so every page appears exactly once). */
export const freeOrder = frames => Array.from({ length: frames }, (_, k) => (5 * k + 3) % frames);

/** Block tables of two requests with no shared prefix: A's blocks take the first free
 * pages, B's the next ones. Counts agree with cachePages(first, second, block, 0). */
export function pageTables(first, second, block, poolSlots = POOL_SLOTS) {
  const frames = poolSlots / block;
  const order = freeOrder(frames);
  const counts = [first, second].map(n => Math.ceil(n / block));
  const tables = [order.slice(0, counts[0]), order.slice(counts[0], counts[0] + counts[1])];
  const totals = cachePages(first, second, block, 0);
  return { frames, tables, counts, ...totals, free: frames - totals.physical };
}

/* Section 3 sharing example: page size 4, A has 10 positions, B has 9, and their first 6
 * tokens are identical. Block 0 (positions 0-3) is complete and identical, so both block
 * tables point at one page. Block 1 holds the identical positions 4-5 but then diverges,
 * so B gets its own page for it. */
export const SHARED_EXAMPLE = (() => {
  const block = 4, frames = 8, lengths = [10, 9], common = 6;
  const order = freeOrder(frames);
  const counts = lengths.map(n => Math.ceil(n / block));
  const shared = Math.floor(common / block);
  const a = order.slice(0, counts[0]);
  const b = [...a.slice(0, shared), ...order.slice(counts[0], counts[0] + counts[1] - shared)];
  const totals = cachePages(lengths[0], lengths[1], block, common);
  return { block, frames, lengths, common, shared, tables: [a, b], ...totals };
})();

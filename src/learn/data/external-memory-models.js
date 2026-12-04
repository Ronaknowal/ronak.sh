function boundedInteger(value, low, high, label) {
  if (!Number.isInteger(value) || value < low || value > high) throw new RangeError(`${label}: use an integer from ${low} through ${high}.`);
}
export function bufferTrace(pageSize = 4, capacity = 2, pattern = 'sequential') {
  boundedInteger(pageSize, 1, 8, 'Records per page');
  boundedInteger(capacity, 1, 6, 'Buffer frames');
  const patterns = {
    sequential: Array.from({
      length: 16
    }, (_, address) => [address, 'read']),
    strided: Array.from({
      length: 16
    }, (_, index) => [index % 4 * 4 + Math.floor(index / 4), 'read']),
    reuse: [0, 4, 0, 8, 4, 0, 12, 1, 4].map(address => [address, 'read']),
    writes: [[0, 'write'], [1, 'write'], [4, 'read'], [0, 'write'], [8, 'write'], [12, 'read'], [0, 'read']]
  };
  if (!(pattern in patterns)) throw new RangeError('Choose a known request pattern.');
  const requests = patterns[pattern];
  const resident = new Map();
  let reads = 0,
    writes = 0,
    hits = 0;
  const frames = [];
  const record = (action, address = null, page = null, evicted = null) => frames.push({
    action,
    address,
    page,
    evicted,
    reads,
    writes,
    hits,
    resident: [...resident].map(([id, dirty]) => ({
      id,
      dirty
    }))
  });
  record('Cold buffer: no pages resident');
  for (const [address, operation] of requests) {
    const page = Math.floor(address / pageSize);
    const hit = resident.has(page);
    let dirty = resident.get(page) || false;
    let evicted = null;
    if (hit) {
      hits++;
      resident.delete(page);
    } else {
      reads++;
      if (resident.size === capacity) {
        const [id, wasDirty] = resident.entries().next().value;
        evicted = {
          id,
          dirty: wasDirty
        };
        if (wasDirty) writes++;
        resident.delete(id);
      }
    }
    dirty ||= operation === 'write';
    resident.set(page, dirty);
    record(`${operation} record ${address}: ${hit ? 'hit' : 'load page'}${evicted ? `; evict ${evicted.dirty ? 'dirty' : 'clean'} P${evicted.id}` : ''}`, address, page, evicted);
  }
  for (const [id, dirty] of resident) {
    if (!dirty) continue;
    writes++;
    resident.set(id, false);
    record(`Final flush of dirty P${id}`, null, id);
  }
  return {
    pageSize,
    capacity,
    requests,
    frames
  };
}

/* Pages are described by their keys in learner text ("[5, 10, 20]"); ids only track identity for highlighting. */
export const showKeys = keys => keys.length ? `[${keys.join(', ')}]` : 'an empty page';
const gapWords = (keys, index, target) => {
  if (!keys.length) return `${target}: one child`;
  if (index === 0) return `${target} < ${keys[0]}`;
  if (index === keys.length) return `${target} > ${keys.at(-1)}`;
  return `${keys[index - 1]} < ${target} < ${keys[index]}`;
};
class BTree {
  constructor(degree) {
    this.degree = degree;
    this.nextId = 0;
    this.root = this.node();
    this.events = [];
  }
  node(keys = [], children = []) {
    return {
      id: `P${this.nextId++}`,
      keys,
      children
    };
  }
  snapshot(action, pages = [], kind = 'repair') {
    this.events.push({
      action,
      pages,
      kind,
      root: structuredClone(this.root)
    });
  }
  search(key) {
    const visited = [],
      steps = [];
    let node = this.root;
    while (true) {
      visited.push(node.id);
      let index = 0;
      while (index < node.keys.length && node.keys[index] < key) index++;
      if (node.keys[index] === key) {
        steps.push(`${showKeys(node.keys)}: found ${key}`);
        return {
          found: true,
          visited,
          steps
        };
      }
      if (!node.children.length) {
        steps.push(`leaf ${showKeys(node.keys)}: no ${key}`);
        return {
          found: false,
          visited,
          steps
        };
      }
      steps.push(`${showKeys(node.keys)}: ${gapWords(node.keys, index, key)}, child ${index + 1}`);
      node = node.children[index];
    }
  }
  split(parent, index) {
    const child = parent.children[index];
    const full = [...child.keys];
    const middle = this.degree - 1;
    const separator = child.keys[middle];
    const right = this.node(child.keys.slice(middle + 1), child.children.length ? child.children.slice(this.degree) : []);
    child.keys = child.keys.slice(0, middle);
    if (child.children.length) child.children = child.children.slice(0, this.degree);
    parent.keys.splice(index, 0, separator);
    parent.children.splice(index + 1, 0, right);
    this.snapshot(`Split the full page ${showKeys(full)}: ${separator} moves up into the parent ${showKeys(parent.keys)}, leaving ${showKeys(child.keys)} and ${showKeys(right.keys)}`, [parent.id, child.id, right.id]);
  }
  insert(key) {
    if (this.search(key).found) {
      this.snapshot(`${key} is already present: the set is unchanged`);
      return false;
    }
    if (this.root.keys.length === 2 * this.degree - 1) {
      this.root = this.node([], [this.root]);
      this.split(this.root, 0);
    }
    let node = this.root;
    while (node.children.length) {
      let index = 0;
      while (index < node.keys.length && key > node.keys[index]) index++;
      if (node.children[index].keys.length === 2 * this.degree - 1) {
        this.split(node, index);
        if (key > node.keys[index]) index++;
      }
      node = node.children[index];
    }
    const index = node.keys.findIndex(value => value > key);
    node.keys.splice(index < 0 ? node.keys.length : index, 0, key);
    this.snapshot(`Insert ${key}: the leaf becomes ${showKeys(node.keys)}`, [node.id]);
    return true;
  }
  merge(parent, index) {
    const left = parent.children[index],
      right = parent.children[index + 1];
    const before = [showKeys(left.keys), showKeys(right.keys)];
    const separator = parent.keys.splice(index, 1)[0];
    left.keys.push(separator, ...right.keys);
    left.children.push(...right.children);
    parent.children.splice(index + 1, 1);
    this.snapshot(`Merge ${before[0]}, separator ${separator} and ${before[1]} into ${showKeys(left.keys)}; the parent loses ${separator} and one child pointer`, [parent.id, left.id]);
    return left;
  }
  remove(key) {
    if (!this.search(key).found) {
      this.snapshot(`${key} is absent: the set is unchanged`);
      return false;
    }
    const visit = (node, target) => {
      let index = 0;
      while (index < node.keys.length && target > node.keys[index]) index++;
      if (node.keys[index] === target) {
        if (!node.children.length) {
          node.keys.splice(index, 1);
          this.snapshot(`Remove ${target}: the leaf becomes ${showKeys(node.keys)}`, [node.id]);
        } else if (node.children[index].keys.length >= this.degree) {
          let predecessor = node.children[index];
          while (predecessor.children.length) predecessor = predecessor.children.at(-1);
          const replacement = predecessor.keys.at(-1);
          node.keys[index] = replacement;
          this.snapshot(`Replace internal ${target} by its predecessor ${replacement}; the leaf copy of ${replacement} is removed next`, [node.id, predecessor.id]);
          visit(node.children[index], replacement);
        } else if (node.children[index + 1].keys.length >= this.degree) {
          let successor = node.children[index + 1];
          while (successor.children.length) successor = successor.children[0];
          const replacement = successor.keys[0];
          node.keys[index] = replacement;
          this.snapshot(`Replace internal ${target} by its successor ${replacement}; the leaf copy of ${replacement} is removed next`, [node.id, successor.id]);
          visit(node.children[index + 1], replacement);
        } else visit(this.merge(node, index), target);
        return;
      }
      let child = node.children[index];
      if (child.keys.length === this.degree - 1) {
        const left = node.children[index - 1],
          right = node.children[index + 1];
        if (left && left.keys.length >= this.degree) {
          const down = node.keys[index - 1];
          child.keys.unshift(down);
          node.keys[index - 1] = left.keys.pop();
          if (left.children.length) child.children.unshift(left.children.pop());
          this.snapshot(`Borrow through the parent: separator ${down} moves down into ${showKeys(child.keys)} and ${node.keys[index - 1]} moves up from its left sibling`, [node.id, left.id, child.id]);
        } else if (right && right.keys.length >= this.degree) {
          const down = node.keys[index];
          child.keys.push(down);
          node.keys[index] = right.keys.shift();
          if (right.children.length) child.children.push(right.children.shift());
          this.snapshot(`Borrow through the parent: separator ${down} moves down into ${showKeys(child.keys)} and ${node.keys[index]} moves up from its right sibling`, [node.id, right.id, child.id]);
        } else {
          if (!right) index--;
          child = this.merge(node, index);
        }
      }
      visit(child, target);
    };
    visit(this.root, key);
    if (this.root.keys.length === 0 && this.root.children.length) {
      this.root = this.root.children[0];
      this.snapshot(`The root is empty: its only child ${showKeys(this.root.keys)} becomes the root, and every leaf moves up one level`, [this.root.id]);
    }
    return true;
  }
}
export const btreePresets = {
  insert: {
    initial: [],
    operations: [10, 20, 5, 6, 12, 30, 7, 17].map(key => ['insert', key])
  },
  delete: {
    initial: Array.from({
      length: 16
    }, (_, index) => index + 1),
    operations: [6, 13, 7, 4, 2, 16, 15, 14, 12, 11, 10, 9, 8, 5, 3, 1].map(key => ['delete', key])
  },
  duplicates: {
    initial: [10, 5, 20],
    operations: [['insert', 10], ['delete', 99], ['delete', 10], ['insert', 12]]
  }
};
export function btreeTrace(degree = 2, preset = 'insert', extra = []) {
  boundedInteger(degree, 2, 4, 'Minimum degree');
  if (!(preset in btreePresets) || !Array.isArray(extra) || extra.length > 12) throw new RangeError('Choose a known tree scenario and at most 12 added operations.');
  const tree = new BTree(degree);
  const {
    initial,
    operations
  } = btreePresets[preset];
  for (const key of initial) tree.insert(key);
  tree.events = [];
  tree.snapshot(initial.length ? `Starting tree: ${initial.length} keys, every leaf at the same depth` : 'Empty set: one empty leaf root', [], 'initial');
  const completed = [];
  for (const [operation, key] of [...operations, ...extra]) {
    boundedInteger(key, 0, 99, 'Key');
    if (!['insert', 'delete'].includes(operation)) throw new RangeError('Choose insert or delete.');
    const before = tree.search(key);
    const verb = operation === 'insert' ? 'Insert' : 'Delete';
    tree.snapshot(`${verb} ${key}: search ${before.steps.join(' → ')}`, before.visited, 'lookup');
    if (operation === 'insert') tree.insert(key);else tree.remove(key);
    tree.snapshot(`${verb} ${key} complete: every page is back within its occupancy range and the set is restored`, [], 'complete');
    completed.push({
      operation,
      key,
      root: structuredClone(tree.root)
    });
  }
  return {
    degree,
    frames: tree.events,
    completed,
    root: structuredClone(tree.root),
    search: key => tree.search(key)
  };
}
/* Run operations on a given starting tree (used by the lesson's checks of its drawn examples). */
export function btreeRun(degree, operations, root = null) {
  boundedInteger(degree, 2, 4, 'Minimum degree');
  const tree = new BTree(degree);
  if (root) {
    tree.root = structuredClone(root);
    tree.nextId = 1000;
  }
  for (const [operation, key] of operations) {
    if (operation === 'insert') tree.insert(key);else tree.remove(key);
  }
  return {
    frames: tree.events,
    root: structuredClone(tree.root),
    search: key => tree.search(key)
  };
}
export function treeKeys(root) {
  if (!root.children.length) return [...root.keys];
  return root.children.flatMap((child, index) => [...treeKeys(child), ...(index < root.keys.length ? [root.keys[index]] : [])]);
}
function balancedGroups(values, capacity) {
  const count = Math.ceil(values.length / capacity);
  const small = Math.floor(values.length / count);
  let offset = 0;
  return Array.from({
    length: count
  }, (_, index) => {
    const size = small + (index < values.length % count ? 1 : 0);
    const group = values.slice(offset, offset + size);
    offset += size;
    return group;
  });
}
export const bplusRecords = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35];
export function bplusRange(low = 10, high = 27, leafCapacity = 3, fanout = 3, records = bplusRecords) {
  boundedInteger(low, 0, 40, 'Range start');
  boundedInteger(high, 0, 40, 'Range end');
  boundedInteger(leafCapacity, 2, 4, 'Leaf capacity');
  boundedInteger(fanout, 2, 4, 'Fanout');
  let nextId = 0;
  const leaves = balancedGroups(records, leafCapacity).map(keys => ({
    id: `L${nextId++}`,
    keys,
    children: []
  }));
  leaves.forEach((leaf, index) => {
    leaf.next = leaves[index + 1]?.id || null;
  });
  let level = leaves;
  const firstKey = node => node.children.length ? firstKey(node.children[0]) : node.keys[0];
  while (level.length > 1) {
    level = balancedGroups(level, fanout).map(children => ({
      id: `I${nextId++}`,
      keys: children.slice(1).map(firstKey),
      children
    }));
  }
  const root = level[0];
  const visited = [],
    result = [],
    frames = [],
    edges = [];
  if (low > high) return {
    root,
    leaves,
    visited,
    result,
    edges,
    frames: [{
      action: `Start ${low} is above end ${high}: the range is empty, so no page is read`,
      page: null,
      read: 0,
      result: []
    }]
  };
  let node = root;
  while (node.children.length) {
    visited.push(node.id);
    let index = 0;
    while (index < node.keys.length && low >= node.keys[index]) index++;
    const words = !node.keys.length ? 'this guide has a single child' : index === 0 ? `${low} < ${node.keys[0]}` : index === node.keys.length ? `${low} ≥ ${node.keys.at(-1)}` : `${node.keys[index - 1]} ≤ ${low} < ${node.keys[index]}`;
    frames.push({
      action: `Read guide ${showKeys(node.keys)}: ${words}, so follow child ${index + 1} of ${node.children.length}`,
      page: node.id,
      read: visited.length,
      result: []
    });
    edges.push([node.id, index]);
    node = node.children[index];
  }
  let index = leaves.findIndex(leaf => leaf.id === node.id);
  while (index < leaves.length) {
    const leaf = leaves[index++];
    visited.push(leaf.id);
    const kept = leaf.keys.filter(key => key >= low && key <= high);
    result.push(...kept);
    const stop = leaf.keys.at(-1) > high;
    frames.push({
      action: `Read leaf ${showKeys(leaf.keys)}: ${kept.length ? `keep ${kept.join(', ')}` : 'nothing in range'}; ${stop ? `${leaf.keys.at(-1)} > ${high}, so stop` : leaf.next ? 'follow the next‑leaf link' : 'no next leaf, so stop'}`,
      page: leaf.id,
      read: visited.length,
      result: [...result]
    });
    if (stop) break;
  }
  return {
    root,
    leaves,
    visited,
    result,
    edges,
    frames
  };
}
export function mergePlan(recordCount = 32, pageSize = 4, memoryPages = 3) {
  boundedInteger(recordCount, 0, 96, 'Record count');
  boundedInteger(pageSize, 1, 8, 'Records per page');
  boundedInteger(memoryPages, 3, 8, 'Memory pages');
  const memoryRecords = pageSize * memoryPages,
    fanIn = memoryPages - 1;
  // A fixed permutation of 0..N−1; data ordering is deterministic, not a random benchmark.
  const input = Array.from({
    length: recordCount
  }, (_, index) => recordCount - 1 - index);
  let runs = [];
  for (let offset = 0; offset < input.length; offset += memoryRecords) runs.push(input.slice(offset, offset + memoryRecords).sort((a, b) => a - b));
  const pages = values => Math.ceil(values.length / pageSize);
  const stages = [];
  if (!input.length) return {
    recordCount,
    pageSize,
    memoryPages,
    memoryRecords,
    fanIn,
    input,
    stages,
    totalReads: 0,
    totalWrites: 0,
    result: []
  };
  stages.push({
    name: 'Form sorted runs',
    inputRuns: [input],
    runs,
    groups: [],
    reads: pages(input),
    writes: runs.reduce((sum, run) => sum + pages(run), 0)
  });
  while (runs.length > 1) {
    const groups = [],
      outputRuns = [];
    for (let start = 0; start < runs.length; start += fanIn) {
      const group = runs.slice(start, start + fanIn);
      const positions = group.map(() => 0),
        output = [];
      while (true) {
        let selected = -1;
        for (let index = 0; index < group.length; index++) {
          if (positions[index] >= group[index].length) continue;
          if (selected < 0 || group[index][positions[index]] < group[selected][positions[selected]]) selected = index;
        }
        if (selected < 0) break;
        output.push(group[selected][positions[selected]++]);
      }
      groups.push({
        inputIndices: group.map((_, index) => start + index),
        output
      });
      outputRuns.push(output);
    }
    stages.push({
      name: `Merge pass ${stages.length}`,
      inputRuns: runs,
      runs: outputRuns,
      groups,
      reads: runs.reduce((sum, run) => sum + pages(run), 0),
      writes: outputRuns.reduce((sum, run) => sum + pages(run), 0)
    });
    runs = outputRuns;
  }
  return {
    recordCount,
    pageSize,
    memoryPages,
    memoryRecords,
    fanIn,
    input,
    stages,
    totalReads: stages.reduce((sum, stage) => sum + stage.reads, 0),
    totalWrites: stages.reduce((sum, stage) => sum + stage.writes, 0),
    result: runs[0]
  };
}
/* Shadow-page update: the old and new roots share one unchanged leaf. Only the leaf holding 5 is copied (as 9). */
export function shadowCommitTrace(earlyRoot = false) {
  const pages = {
    oldRoot: {
      children: ['oldLeaf', 'shared']
    },
    oldLeaf: {
      value: 5
    },
    shared: {
      value: 7
    },
    newRoot: {
      children: ['newLeaf', 'shared']
    },
    newLeaf: {
      value: 9
    }
  };
  const durable = new Set(['oldRoot', 'oldLeaf', 'shared']),
    pending = new Set();
  let committedRoot = 'oldRoot',
    previousRoot = null;
  const frames = [];
  const record = action => {
    const missing = [];
    const inspect = id => {
      if (!durable.has(id)) {
        missing.push(id);
        return;
      }
      for (const child of pages[id].children || []) inspect(child);
    };
    inspect(committedRoot);
    frames.push({
      action,
      durable: [...durable],
      pending: [...pending],
      committedRoot,
      previousRoot,
      missing,
      recoveredValue: missing.length ? null : pages[pages[committedRoot].children[0]].value
    });
  };
  record('The durable metadata points at the old root, which reaches 5 and the shared leaf 7');
  pending.add('newLeaf');
  pending.add('newRoot');
  record('Prepare a new leaf holding 9 and a new root in volatile memory; the new root points at the new leaf and at the shared leaf');
  if (earlyRoot) {
    previousRoot = committedRoot;
    committedRoot = 'newRoot';
    record('Wrong order: switch the metadata to the new root before its pages are durable');
  }
  for (const id of ['newLeaf', 'newRoot']) {
    pending.delete(id);
    durable.add(id);
    record(`The write of the ${id === 'newLeaf' ? 'new leaf' : 'new root'} completes: that page is now durable`);
  }
  if (!earlyRoot) {
    previousRoot = committedRoot;
    committedRoot = 'newRoot';
    record('Atomically switch the durable metadata to the new root, after both new pages are durable');
  }
  record('Acknowledge the commit to the client; the old root and old leaf are still retained');
  return {
    pages,
    earlyRoot,
    frames
  };
}

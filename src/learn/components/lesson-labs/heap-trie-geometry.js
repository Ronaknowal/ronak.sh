// Drawing geometry for the heap and trie figures. Coordinates are SVG user units; each drawing is
// sized so that, scaled into a 352 px narrow column, its smallest label still renders at 12 px or more.

export const HEAP_DRAW_LIMIT = 7; // three full levels: the heap drawings hold at most seven positions
export const HEAP_BOX = { width: 58, height: 54 };
const HEAP_SLOT = 78,
  HEAP_ROW = 96,
  HEAP_TOP = 34;

// Complete-tree positions for up to seven values. The index (or occurrence) label sits inside each box,
// so no edge can pass through it: edges run from the bottom of a parent box to the top of a child box.
export function heapTreeGeometry(values) {
  const width = 4 * HEAP_SLOT,
    deepest = values.length ? Math.floor(Math.log2(values.length)) : 0;
  const nodes = values.map((value, index) => {
    const depth = Math.floor(Math.log2(index + 1)),
      rank = index - (2 ** depth - 1);
    return { index, value, depth, x: (rank + .5) * width / 2 ** depth, y: HEAP_TOP + depth * HEAP_ROW };
  });
  const edges = nodes.slice(1).map(node => {
    const parent = nodes[Math.floor((node.index - 1) / 2)];
    return { parent: parent.index, child: node.index, x1: parent.x, y1: parent.y + HEAP_BOX.height / 2, x2: node.x, y2: node.y - HEAP_BOX.height / 2 };
  });
  return { width, height: values.length ? HEAP_TOP + deepest * HEAP_ROW + HEAP_TOP : 80, nodes, edges };
}

// The 15-position tree used to show bottom-up construction budgets.
export function buildTreeGeometry(size = 15) {
  const width = 352,
    row = 66,
    top = 26,
    deepest = Math.floor(Math.log2(size));
  const nodes = Array.from({ length: size }, (_, index) => {
    const depth = Math.floor(Math.log2(index + 1)),
      rank = index - (2 ** depth - 1);
    return { index, depth, x: (rank + .5) * width / 2 ** depth, y: top + depth * row };
  });
  return { width, height: top + deepest * row + 30, nodes, radius: 16 };
}

// Top-down trie: depth grows downward and width follows the number of word branches (leaves).
export const TRIE_SLOT = 58;
const TRIE_ROW = 62,
  TRIE_TOP = 30,
  NODE_R = 15,
  TERMINAL_R = 20,
  LABEL_FONT = 15,
  CHAR_WIDTH = .6 * LABEL_FONT;

const radiusOf = node => node.terminal ? TERMINAL_R : NODE_R;
const boxesOverlap = (a, b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
function segmentHitsBox(edge, box) {
  for (let t = 0; t <= 1; t += 1 / 40) {
    const x = edge.x1 + (edge.x2 - edge.x1) * t,
      y = edge.y1 + (edge.y2 - edge.y1) * t;
    if (x > box.x1 && x < box.x2 && y > box.y1 && y < box.y2) return true;
  }
  return false;
}

export function trieTreeGeometry(trie, label = word => word === '' ? 'ε' : word) {
  const byId = Object.fromEntries(trie.nodes.map(node => [node.id, node])),
    nodes = [],
    links = [];
  let leaves = 0,
    deepest = 0;
  function visit(id, depth, character) {
    const node = byId[id],
      children = Object.entries(node.children).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0),
      xs = [];
    for (const [letter, childId] of children) {
      xs.push(visit(childId, depth + 1, letter));
      links.push({ fromId: id, toId: childId, character: letter });
    }
    const x = xs.length ? (xs[0] + xs.at(-1)) / 2 : TRIE_SLOT / 2 + leaves++ * TRIE_SLOT;
    deepest = Math.max(deepest, depth);
    nodes.push({ ...node, depth, character, x, y: TRIE_TOP + depth * TRIE_ROW });
    return x;
  }
  visit(trie.rootId, 0, null);
  const slots = Math.max(4, leaves),
    width = slots * TRIE_SLOT,
    shift = (slots - Math.max(leaves, 1)) * TRIE_SLOT / 2;
  for (const node of nodes) node.x += shift;
  const position = Object.fromEntries(nodes.map(node => [node.id, node]));
  const edges = links.map(link => {
    const from = position[link.fromId],
      to = position[link.toId],
      dx = to.x - from.x,
      dy = to.y - from.y,
      length = Math.hypot(dx, dy);
    return { ...link, x1: from.x + dx / length * radiusOf(from), y1: from.y + dy / length * radiusOf(from), x2: to.x - dx / length * radiusOf(to), y2: to.y - dy / length * radiusOf(to) };
  });
  const height = TRIE_TOP + deepest * TRIE_ROW + TERMINAL_R + 30;
  // Place each stored-word label below a leaf, else beside the node on whichever side is clear of
  // every node, edge and earlier label. A label that fits nowhere is left to the word list beside the drawing.
  const obstacles = nodes.map(node => ({ x1: node.x - radiusOf(node) - 2, x2: node.x + radiusOf(node) + 2, y1: node.y - radiusOf(node) - 2, y2: node.y + radiusOf(node) + 2 })),
    placed = [];
  const ordered = [...nodes].sort((a, b) => a.depth - b.depth || a.x - b.x);
  for (const node of ordered) {
    if (!node.terminal) continue;
    const text = label(node.prefix),
      w = text.length * CHAR_WIDTH + 4,
      r = radiusOf(node),
      hasChildren = Object.keys(node.children).length > 0;
    const candidates = [];
    if (!hasChildren) candidates.push({ anchor: 'middle', x: node.x, y: node.y + r + 17, box: { x1: node.x - w / 2, x2: node.x + w / 2, y1: node.y + r + 3, y2: node.y + r + 21 } });
    candidates.push({ anchor: 'end', x: node.x - r - 5, y: node.y + 5, box: { x1: node.x - r - 5 - w, x2: node.x - r - 3, y1: node.y - 10, y2: node.y + 9 } });
    candidates.push({ anchor: 'start', x: node.x + r + 5, y: node.y + 5, box: { x1: node.x + r + 3, x2: node.x + r + 5 + w, y1: node.y - 10, y2: node.y + 9 } });
    const fit = candidates.find(candidate => candidate.box.x1 >= 0 && candidate.box.x2 <= width && candidate.box.y2 <= height && !obstacles.some(box => boxesOverlap(box, candidate.box)) && !placed.some(box => boxesOverlap(box, candidate.box)) && !edges.some(edge => segmentHitsBox(edge, candidate.box)));
    if (fit) {
      node.label = { text, x: fit.x, y: fit.y, anchor: fit.anchor };
      placed.push(fit.box);
    }
  }
  return { width, height, nodes, edges, leaves, nodeRadius: NODE_R, terminalRadius: TERMINAL_R };
}

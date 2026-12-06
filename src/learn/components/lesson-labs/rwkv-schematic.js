/* Layout for the RWKV lesson's computation drawings, in CSS pixels.
 *
 * A drawing is a list of rows of nodes plus the wires between them; data flows downwards.
 * Every node owns a rectangle that holds all of its text. Wires run only in the channels
 * between rows and in passages that miss every rectangle, so no wire crosses a label. A row
 * that does not fit its column continues on the next line instead of shrinking or scrolling. */

const MONO = 0.612; // advance of the monospace labels, slightly generous
export const subSize = fs => Math.max(12, 0.8 * fs);

/** "S_{t−1}" and "e^{u+k}" become runs of {text, shift}. */
export function runs(value) {
  const text = String(value);
  const out = [];
  const pattern = /([_^])(\{[^}]*\}|.)/g;
  let last = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > last) out.push({ text: text.slice(last, match.index), shift: 0 });
    out.push({ text: match[2].replace(/[{}]/g, ''), shift: match[1] === '_' ? 1 : -1 });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), shift: 0 });
  return out;
}
export const textWidth = (value, fs) => runs(value).reduce((sum, run) => sum + run.text.length * MONO * (run.shift ? subSize(fs) : fs), 2);

export function wrapText(text, fs, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, fs) > maxWidth) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

const lineHeight = fs => 1.3 * fs;

/** Size of one node. kinds: cells (a grid of values), op (an operation), text. */
function measure(node, fs, maxWidth, inputs) {
  const title = node.title ? wrapText(node.title, fs, Math.min(maxWidth, (node.titleWidth || 16) * fs)) : [];
  const note = node.note ? wrapText(node.note, fs, Math.min(maxWidth, (node.titleWidth || 16) * fs)) : [];
  const size = { title, note, lines: [], cellW: 0, cellH: 0 };
  let bodyW;
  let bodyH;
  if (node.cells) {
    const columns = Math.max(...node.cells.map(row => row.length));
    const content = Math.max(...node.cells.flat().map(value => textWidth(value, fs)));
    const least = node.small ? 1 : node.steady ? 5 * MONO * fs : 1.6 * fs;
    size.cellW = Math.max(content, least) + 0.7 * fs;
    if (size.cellW * columns > maxWidth) size.cellW = Math.max(content + 6, maxWidth / columns);
    size.cellH = node.small ? 1.1 * fs : 1.75 * fs;
    bodyW = size.cellW * columns;
    bodyH = size.cellH * node.cells.length;
  } else {
    size.lines = (node.op || node.text).split('\n').flatMap(line => wrapText(line, fs, Math.min(maxWidth - 1.2 * fs, (node.narrow || 99) * fs)));
    const pad = node.op ? 1.3 * fs : 0.2 * fs;
    bodyW = Math.max(...size.lines.map(line => textWidth(line, fs))) + pad;
    bodyH = size.lines.length * lineHeight(fs) + (node.op ? 0.6 * fs : 0.1 * fs);
    if (node.op) bodyW = Math.max(bodyW, 2.4 * fs);
  }
  bodyW = Math.max(bodyW, inputs * 15 + 4);
  const labelW = Math.max(0, ...[...title, ...note].map(line => textWidth(line, fs)));
  size.bodyW = bodyW;
  size.bodyH = bodyH;
  size.titleH = title.length ? title.length * lineHeight(fs) + 0.25 * fs : 0;
  size.noteH = note.length ? note.length * lineHeight(fs) + 0.25 * fs : 0;
  size.w = Math.max(bodyW, labelW);
  size.h = bodyH + size.titleH + size.noteH;
  return size;
}

const CLEAR = 9; // free space between a wire and any node rectangle
const PITCH = 9; // distance between parallel wires
const BREAK = 5.5; // half of the opening a horizontal wire leaves for a wire it crosses

function attempt(spec, width, fs, margin, shrink, side) {
  const problems = [];
  const left = margin;
  const right = width - margin;
  const inner = right - left;
  const gap = spec.gap || Math.max(20, 1.5 * fs);
  const incoming = {};
  for (const edge of spec.edges) (incoming[edge.to] ||= []).push(edge);

  /* rows: continue on a new line when the nodes do not fit */
  const rows = [];
  const placed = {};
  for (const logical of spec.rows) {
    let row = [];
    let used = 0;
    for (const node of logical) {
      const size = measure(node, fs, inner, (incoming[node.id] || []).length);
      if (row.length && used + gap + size.w > inner) { rows.push(row); row = []; used = 0; }
      used += (row.length ? gap : 0) + size.w;
      row.push({ node, size });
      if (size.w > inner + 0.5) problems.push(`node ${node.id} is wider (${size.w.toFixed(0)}) than ${inner.toFixed(0)}`);
    }
    rows.push(row);
  }
  const reach = Math.min(inner, (spec.spread || 44) * fs) * shrink;
  const start = (width - reach) / 2;
  rows.forEach((row, r) => {
    row.forEach((item, i) => { item.x = start + reach * (item.node.at !== undefined && row.length <= (item.node.with || 9) ? item.node.at : (i + 0.5) / row.length); });
    for (let i = 0; i < row.length; i++) {
      const low = i ? row[i - 1].x + row[i - 1].size.w / 2 + gap + row[i].size.w / 2 : left + row[i].size.w / 2;
      row[i].x = Math.max(row[i].x, low);
    }
    for (let i = row.length - 1; i >= 0; i--) {
      const high = i < row.length - 1 ? row[i + 1].x - row[i + 1].size.w / 2 - gap - row[i].size.w / 2 : right - row[i].size.w / 2;
      row[i].x = Math.min(row[i].x, high);
    }
    row.forEach(item => { item.row = r; item.l = item.x - item.size.w / 2; item.r = item.x + item.size.w / 2; placed[item.node.id] = item; });
  });

  /* nets: one source may feed several targets through a shared wire */
  const nets = [];
  const byKey = {};
  for (const edge of spec.edges) {
    const key = `${edge.from}|${edge.back ? 'b' : ''}|${edge.port ?? ''}`;
    if (!byKey[key]) nets.push(byKey[key] = { from: edge.from, back: edge.back, port: edge.port, targets: [], pass: {} });
    byKey[key].targets.push(edge);
  }
  const taken = rows.map(() => []);
  const freeAt = (row, x) => x >= 3 && x <= width - 3
    && rows[row].every(item => x < item.l - CLEAR || x > item.r + CLEAR)
    && taken[row].every(other => Math.abs(other - x) >= PITCH);
  const order = nets.map(net => {
    const last = Math.max(...net.targets.map(edge => placed[edge.to].row));
    return { net, span: last - placed[net.from].row };
  }).sort((a, b) => a.span - b.span);
  const lanes = Array.from({ length: Math.floor((width - 6) / 1.5) }, (_, i) => 3 + 1.5 * i);
  for (const { net } of order) {
    const source = placed[net.from];
    net.sx = net.port === undefined ? source.x : source.x - source.size.bodyW / 2 + net.port * source.size.bodyW;
    const far = [...net.targets].sort((a, b) => placed[b.to].row - placed[a.to].row)[0];
    const end = placed[far.to].row;
    if (end <= source.row) { problems.push(`${net.from} → ${far.to} does not flow downwards`); continue; }
    if (end === source.row + 1) continue;
    const between = Array.from({ length: end - source.row - 1 }, (_, i) => source.row + 1 + i);
    const tx = placed[far.to].x;
    let best = null;
    for (const x of [net.sx, tx, ...lanes]) {
      if (!between.every(row => freeAt(row, x))) continue;
      const cost = Math.abs(x - net.sx) + Math.abs(x - tx) + 0.01 * Math.abs(x - net.sx);
      if (!best || cost < best.cost) best = { x, cost };
    }
    if (best) between.forEach(row => { net.pass[row] = best.x; taken[row].push(best.x); });
    else {
      let previous = net.sx;
      for (const row of between) {
        let local = null;
        for (let x = 3; x <= width - 3; x += 1.5) {
          if (freeAt(row, x) && (!local || Math.abs(x - previous) < Math.abs(local - previous))) local = x;
        }
        if (local === null) { problems.push(`no way past row ${row} for ${net.from}`); local = 3; }
        net.pass[row] = local; taken[row].push(local); previous = local;
      }
      net.jogs = true;
    }
  }

  /* input ports, ordered by where each wire arrives from */
  for (const [id, edges] of Object.entries(incoming)) {
    const target = placed[id];
    const arrivals = edges.map(edge => {
      const net = byKey[`${edge.from}|${edge.back ? 'b' : ''}|${edge.port ?? ''}`];
      return { edge, x: target.row - 1 === placed[edge.from].row ? net.sx : net.pass[target.row - 1] ?? net.sx };
    }).sort((a, b) => a.x - b.x);
    const half = target.size.bodyW / 2 - 8;
    const spread = Math.min((2 * half) / Math.max(1, arrivals.length - 1), Math.max(15, 2.6 * fs));
    // a single wire ends above its target's title, not beside it
    const reach = target.size.titleH ? Math.min(half, Math.max(...target.size.title.map(words => textWidth(words, fs))) / 2) : half;
    if (arrivals.length === 1 && !side) arrivals[0].x = arrivals[0].x < target.x - reach || arrivals[0].x > target.x + reach ? target.x : arrivals[0].x;
    const want = arrivals.map(({ x }) => Math.min(target.x + half, Math.max(target.x - half, x)));
    if (arrivals.length === 1) arrivals[0].edge.portX = side || Math.abs(want[0] - arrivals[0].x) < 0.5 ? want[0] : target.x;
    else arrivals.forEach((arrival, i) => {
      arrival.edge.portX = target.x + (i - (arrivals.length - 1) / 2) * spread;
    });
    // keep an already straight wire straight when its neighbours leave room
    if (arrivals.length > 1) arrivals.forEach((arrival, i) => {
      const others = arrivals.filter((_, j) => j !== i).map(other => other.edge.portX);
      if (Math.abs(arrival.x - target.x) <= half && others.every((x, j) => Math.abs(x - arrival.x) >= 15 && (j < i ? x < arrival.x : x > arrival.x))) arrival.edge.portX = arrival.x;
    });
  }

  /* channels: one horizontal track per wire, ordered so verticals never overlap */
  const channels = rows.slice(0, -1).map((_, r) => {
    const links = [];
    for (const net of nets) {
      const source = placed[net.from].row;
      const top = source === r ? net.sx : net.pass[r];
      if (top === undefined) continue;
      const bottoms = net.targets.filter(edge => placed[edge.to].row === r + 1).map(edge => ({ x: edge.portX, arrow: true }));
      if (net.pass[r + 1] !== undefined) bottoms.push({ x: net.pass[r + 1], arrow: false });
      if (!bottoms.length) continue;
      const xs = [top, ...bottoms.map(b => b.x)];
      links.push({ net, top, bottoms, flat: bottoms.every(b => Math.abs(b.x - top) < 0.6), lo: Math.min(...xs), hi: Math.max(...xs) });
    }
    const bent = links.filter(link => !link.flat);
    const after = new Map(bent.map(link => [link, new Set()]));
    for (const a of bent) for (const b of bent) {
      if (a !== b && b.bottoms.some(bottom => Math.abs(bottom.x - a.top) < 7)) after.get(b).add(a); // a's track is above b's
    }
    const tracks = [];
    const done = new Map();
    const waiting = [...bent].sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo));
    while (waiting.length) {
      let index = waiting.findIndex(link => [...after.get(link)].every(other => done.has(other)));
      if (index < 0) { problems.push(`wire order cycle below row ${r}`); index = 0; }
      const [link] = waiting.splice(index, 1);
      let track = Math.max(0, ...[...after.get(link)].filter(other => done.has(other)).map(other => done.get(other) + 1));
      while ((tracks[track] || []).some(other => link.lo < other.hi + 8 && link.hi > other.lo - 8)) track += 1;
      (tracks[track] ||= []).push(link);
      done.set(link, track);
      link.track = track;
    }
    return { links, count: tracks.length };
  });

  /* heights */
  let y = 4;
  rows.forEach((row, r) => {
    const tallest = Math.max(...row.map(item => item.size.h));
    row.forEach(item => {
      // a row's bodies share a centre line, so short operations sit beside tall grids
      item.y = y + (tallest - item.size.h) / 2;
      item.bodyY = item.y + item.size.titleH;
      item.bottom = item.y + item.size.h;
    });
    const top = y;
    y += tallest;
    const channel = channels[r];
    if (channel) {
      channel.top = y;
      channel.y = track => y + 9 + track * PITCH;
      const base = y;
      channel.y = track => base + 9 + track * PITCH;
      y += (channel.links.length ? 26 : 12) + Math.max(0, channel.count - 1) * PITCH;
      channel.bottom = y;
    }
    row.top = top;
    row.bottom = top + tallest;
  });

  /* wires */
  const wires = [];
  channels.forEach((channel, r) => {
    for (const link of channel.links) {
      const source = placed[link.net.from];
      const from = source.row === r ? source.bottom + 1 : channel.top;
      const paths = [];
      const heads = [];
      const ends = link.bottoms.map(bottom => {
        const target = bottom.arrow ? rows[r + 1].find(item => incoming[item.node.id]?.some(edge => edge.portX === bottom.x)) : null;
        return { x: bottom.x, y: target ? target.y - 4 : channel.bottom, arrow: bottom.arrow };
      });
      const tops = [];
      for (const end of ends) {
        if (end.arrow) heads.push([end.x, end.y]);
        const stop = end.arrow ? end.y - 5 : end.y;
        if (Math.abs(end.x - link.top) < 0.6) paths.push([[link.top, from], [link.top, stop]]);
        else { const t = channel.y(link.track); paths.push([[link.top, from], [link.top, t], [end.x, t], [end.x, stop]]); tops.push(end.x); }
      }
      const dots = [];
      if (ends.length > 1 && tops.length) {
        const t = channel.y(link.track);
        const all = [link.top, ...tops];
        const lo = Math.min(...all);
        const hi = Math.max(...all);
        for (const x of all) if (x > lo + 1 && x < hi - 1) dots.push([x, t]);
        if (ends.length > tops.length && !dots.some(dot => Math.abs(dot[0] - link.top) < 1)) dots.push([link.top, t]);
      }
      wires.push({ net: link.net, back: link.net.back, paths, heads, dots });
    }
    for (const net of nets) {
      if (net.pass[r + 1] !== undefined) wires.push({ net, back: net.back, paths: [[[net.pass[r + 1], channel.bottom], [net.pass[r + 1], rows[r + 1].bottom]]], heads: [], dots: [] });
    }
  });
  /* where two wires cross, the vertical one stays whole down to its arrowhead and the horizontal one is broken */
  const segments = wire => wire.paths.flatMap(path => path.slice(1).map((end, i) => [path[i], end]));
  const upright = wires.flatMap(wire => segments(wire).filter(([a, b]) => a[0] === b[0]).map(([a, b]) => ({ net: wire.net, x: a[0], y1: a[1], y2: b[1] })));
  for (const wire of wires) {
    const own = segments(wire);
    const strokes = own.filter(([a, b]) => a[0] === b[0]);
    const flat = own.filter(([a, b]) => a[0] !== b[0]);
    if (flat.length) {
      const t = flat[0][0][1];
      const xs = flat.flat().map(point => point[0]);
      const end = Math.max(...xs);
      let from = Math.min(...xs);
      const joins = strokes.map(([a]) => a[0]);
      const crossed = upright.filter(other => other.net !== wire.net && other.x > from && other.x < end && other.y1 < t && other.y2 > t).sort((a, b) => a.x - b.x);
      for (const { x } of crossed) {
        const half = Math.min(BREAK, ...joins.map(join => Math.abs(join - x) - 2));
        if (x - half > from) strokes.push([[from, t], [x - half, t]]);
        from = x + half;
      }
      if (end > from) strokes.push([[from, t], [end, t]]);
    }
    wire.strokes = strokes;
  }
  return { nodes: rows.flat(), wires, height: y + 4, problems, jogs: nets.some(net => net.jogs) };
}

/** The first arrangement that leaves every wire a straight passage; the drawing never exceeds `width`. */
export function layoutSchematic(spec, width, fs) {
  let best = null;
  for (const margin of [4, 14, 24, 34, 44, 54, 64]) {
    for (const [shrink, side] of [[1, false], [0.93, false], [1, true]]) {
      const result = attempt(spec, width, fs, margin, shrink, side);
      const score = result.problems.length * 100 + (result.jogs ? 1 : 0);
      if (!best || score < best.score) best = { result, score };
      if (best.score === 0) return best.result;
    }
  }
  return best.result;
}

// The arithmetic of the three labs of the lesson Siamese Networks. No drawing here, so that a script can check it.

/** Which strangers push in a table of distances, and with what share of the whole force. Rows are photos. */
export function pushes(table, newt, strangers, margin = 1) {
  const n = newt.length, used = table.map(() => Array(n).fill(false));
  if (strangers === 'separate') { // photo 0 of each newt with photo 1 of the next one
    const newts = [...new Set(newt)];
    newts.forEach((w, i) => { const a = newt.indexOf(w), b = newt.indexOf(newts[(i + 1) % newts.length]) + 1; used[a][b] = true; });
  } else for (let i = 0; i < n; i += 1) {
    const others = newt.map((w, j) => j).filter(j => newt[j] !== newt[i]);
    if (strangers === 'all') others.forEach(j => { used[i][j] = true; });
    else used[i][others.reduce((a, b) => (table[i][b] < table[i][a] ? b : a))] = true;
  }
  const size = used.flat().filter(Boolean).length;
  // force of max(0, m - d)^2 on a distance: 2 (m - d); the mean divides it by the number of strangers used
  const force = table.map((row, i) => row.map((d, j) => (used[i][j] ? 2 * Math.max(0, margin - d) / size : 0)));
  const flat = force.flat().filter(v => v > 0).sort((a, b) => b - a), total = flat.reduce((s, v) => s + v, 0);
  return { used, size, force, pushing: flat.length, total, strongest: flat[0] ?? 0, mean: total };
}

/** Chapman's estimate. */
export const pondSize = (cards, second, matches) => (cards + 1) * (second + 1) / (matches + 1) - 1;

/** rows: second-visit photos, each { own: column or -1, d: distances to the cards }. */
export function countPond(rows, cut, cards) {
  const out = rows.map(({ own, d }) => {
    const best = d.reduce((a, _, j) => (d[j] < d[a] ? j : a), 0), matched = d[best] <= cut;
    return { best, matched, kind: matched ? (best === own ? 'right' : 'false') : own >= 0 ? 'missed' : 'new' };
  });
  const n = kind => out.filter(o => o.kind === kind).length, matches = n('right') + n('false');
  // a newt that has a card and is given another card is a false match, and its own card is missed as well
  const missed = out.filter((o, i) => rows[i].own >= 0 && o.kind !== 'right').length;
  return { out, matches, right: n('right'), wrong: n('false'), missed, estimate: pondSize(cards, rows.length, matches) };
}

/** n cards of the box, the own card among them only if `has`. */
export function pick(d, own, n, has, cut) {
  const others = d.map((_, j) => j).filter(j => j !== own), cards = (has ? [own, ...others] : others).slice(0, n);
  const order = [...cards].sort((a, b) => d[a] - d[b]);
  return { order, forced: order[0], open: d[order[0]] <= cut ? order[0] : null };
}

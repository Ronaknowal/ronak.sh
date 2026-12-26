/* Small calculations behind the labs of the lesson AutoML as Meta-Learning. */
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const column = (table, j) => table.map(row => row[j]);
const columns = table => table[0].map((_, j) => j);

/** Three averages of a table with one row per dataset (no ties within a row). */
export function averages(table) {
  const rank = table.map(row => row.map(v => 1 + row.filter(u => u < v).length));
  const regret = table.map(row => { const low = Math.min(...row), high = Math.max(...row); return row.map(v => (v - low) / (high - low)); });
  return Object.fromEntries(Object.entries({ mean: table, rank, regret }).map(([name, t]) => [name, columns(table).map(j => mean(column(t, j)))]));
}

/** Greedy list: always add the setting that lowers the mean of the row minima most. */
export function coveringList(table, size) {
  const chosen = [], best = table.map(() => Infinity);
  while (chosen.length < size) {
    const value = columns(table).map(j => (chosen.includes(j) ? Infinity : mean(table.map((row, i) => Math.min(best[i], row[j])))));
    const pick = value.indexOf(Math.min(...value));
    chosen.push(pick);
    table.forEach((row, i) => { best[i] = Math.min(best[i], row[pick]); });
  }
  return chosen;
}

export function singlesInOrder(table, size) {
  const value = columns(table).map(j => mean(column(table, j)));
  return columns(table).sort((a, b) => value[a] - value[b]).slice(0, size);
}

const C = ['0.1', '0.32', '1', '3.2', '10', '32', '100', '316', '1000'], GAMMA = ['0.003', '0.01', '0.03', '0.1', '0.32', '1', '3.2', '10'];
/** Setting number 0 to 71: C and gamma, gamma as a multiple of the library's scale. */
export const settingName = j => `C ${C[Math.floor(j / 8)]}, gamma ${GAMMA[j % 8]}`;

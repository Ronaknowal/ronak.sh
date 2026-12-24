/** The harbour of public/learn-code/any-to-any/harbour.py, with fixed places instead of drawn ones.
 * A notice is [gate, state, ships, level], each counted from 0. */
export const GATES = ['north', 'east', 'south', 'west'];
export const STATES = ['open', 'closed', 'wait'];
export const SHIPS = ['one', 'two', 'three', 'four'];
const MARK = [[1, 1, 1, 1], [1, 2, 2, 1], [2, 2, 1, 1]];
const OPENING = [[0, 2], [2, 0], [0, 0], [0, 1]];
const MIDDLE = [[0, 1, 2], [2, 1, 0], [1, 1, 1]];
const LAST = [2, 4, 3, 1];
const DOTS = [[4, 2], [5, 4], [4, 5], [5, 1]];

export const sayWords = ([g, s, c, l]) => `${GATES[g]} gate ${STATES[s]} ${SHIPS[c]} ships water ${l < 2 ? 'low' : 'high'}`;

export function drawBoard([g, s, c, l], shift = 1) {
  const board = Array(48).fill(0), y = g < 2 ? 0 : 2, x = (g === 0 || g === 3 ? 0 : 3) + shift;
  MARK[s].forEach((v, i) => { board[(y + (i >> 1)) * 8 + x + (i % 2)] = v; });
  DOTS.slice(0, c + 1).forEach(([row, col]) => { board[row * 8 + col] = 1; });
  for (let row = 5 - l; row < 6; row += 1) board[row * 8 + 7] = 3;
  return board;
}

export function playHorn([g, s, c, l], start = 0) {
  const up = list => list.map(p => p + start);
  return [...up(OPENING[g]), 7, ...up(MIDDLE[s]), 7, ...Array(c + 1).fill([start + 3, 7]).flat(), ...Array(LAST[l]).fill(start + 4)];
}

/** kinds: list of [examples, codes per example, weight]. Shares of the examples, the codes and the loss, 0 to 1. */
export function threeShares(kinds) {
  const parts = [kinds.map(([n]) => n), kinds.map(([n, k]) => n * k), kinds.map(([n, k, w]) => n * k * w)];
  return parts.map(row => { const sum = row.reduce((a, b) => a + b, 0); return row.map(v => v / sum); });
}

/** Three checks on a board and a horn call. asked: gate and low (0) or high (1). */
export function threeChecks(asked, board, horn) {
  const inWords = n => sayWords(n), fits = n => n[0] === asked[0] && (n[3] < 2 ? 0 : 1) === asked[1];
  return { each: board.every((v, i) => v === horn[i]), words: inWords(board) === inWords(horn), request: [fits(board), fits(horn)] };
}

"""The slot board: rules, exact answers, the hunch, and a tree search. Needs NumPy only.

Four slots hold 2, 4, 2 and 4 discs. Players take turns; three in a line wins; a full board is a draw,
and a draw is an ending. Every position that can occur gets a number, so a hunch or a network is a table:
prior[s, a] is the chance of move a in position s, and value[s] is a guess for the PLAYER TO MOVE.
"""
import numpy as np

TIE = 1e-9            # scores closer than this count as equal; then the lowest slot is taken


def first_best(score):
    """Index of the highest score in each row; the lowest index among equal ones."""
    return (score >= score.max(axis=-1, keepdims=True) - TIE).argmax(axis=-1)


class Board:
    def __init__(self, heights=(2, 4, 2, 4)):
        self.heights, slots, tall = heights, len(heights), max(heights)
        self.slots, self.tall = slots, tall
        self.lines = []
        for x in range(slots):
            for y in range(tall):
                for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
                    cells = [(x + i * dx, y + i * dy) for i in range(3)]
                    if all(0 <= cx < slots and 0 <= cy < heights[cx] for cx, cy in cells):
                        self.lines.append([cx * tall + cy for cx, cy in cells])
        masks = [sum(1 << cell for cell in line) for line in self.lines]
        # A position is a pair (discs of the player to move, discs of the other), each a set of bits.
        self.position, number = [(0, 0)], {(0, 0): 0}
        child, result = [], []
        for mine, other in self.position:                     # the list grows while we walk along it
            to, end = [-1] * slots, [np.nan] * slots
            for a in range(slots):
                filled = ((mine | other) >> (a * tall)) & ((1 << tall) - 1)
                y = bin(filled).count('1')
                if y == heights[a]:
                    continue
                after = mine | (1 << (a * tall + y))
                if any(after & m == m for m in masks):
                    end[a] = 1.0                              # the player who moved has three
                elif bin(after | other).count('1') == sum(heights):
                    end[a] = 0.0                              # full board: a draw
                else:
                    key = (other, after)                      # now the other player is to move
                    if key not in number:
                        number[key] = len(self.position)
                        self.position.append(key)
                    to[a] = number[key]
            child.append(to)
            result.append(end)
        self.number, self.size = number, len(self.position)
        self.child, self.result = np.array(child), np.array(result)
        self.ends = ~np.isnan(self.result)
        self.legal = self.ends | (self.child >= 0)
        self.discs = np.array([bin(m | o).count('1') for m, o in self.position])
        self._solve()

    def _solve(self):
        """Backwards from the full board: q[s, a] is the true result of a move, v[s] of the position."""
        self.q, self.v = np.full((self.size, self.slots), -np.inf), np.zeros(self.size)
        for n in range(self.discs.max(), -1, -1):
            s = np.where(self.discs == n)[0]
            self.q[s] = np.where(self.ends[s], self.result[s], np.where(self.child[s] >= 0, -self.v[self.child[s]], -np.inf))
            self.v[s] = self.q[s].max(axis=1)
        self.best = self.legal & (self.q == self.v[:, None])
        self.decisions = np.where((self.legal & ~self.best).any(axis=1))[0]   # some move is worse than the best

    def discs_of(self, which):
        """One row per position, one column per place: 1 where that player has a disc (0 = to move, 1 = other)."""
        return np.array([[(p[which] >> c) & 1 for c in range(self.slots * self.tall)] for p in self.position], dtype=float)

    def after(self, *moves):
        """The position reached from the empty board by these slots, counted from 1."""
        s = 0
        for a in moves:
            s = self.child[s, a - 1]
        return int(s)

    def draw(self, s):
        mine, other = self.position[s]
        alma, bruno = (mine, other) if self.discs[s] % 2 == 0 else (other, mine)
        def cell(x, y):
            bit = 1 << (x * self.tall + y)
            return 'A' if alma & bit else 'B' if bruno & bit else '.' if y < self.heights[x] else ' '
        return '\n'.join(' '.join(cell(x, y) for x in range(self.slots)).rstrip() for y in reversed(range(self.tall)))


def hunch(board):
    """Chance of a move: lines through the place where the disc lands. Value: open lines of mine minus the other's, over 10."""
    line = np.zeros((len(board.lines), board.slots * board.tall))
    for i, cells in enumerate(board.lines):
        line[i, cells] = 1
    mine, other = board.discs_of(0), board.discs_of(1)
    mine_open = ((mine @ line.T > 0) & (other @ line.T == 0)).sum(axis=1)
    other_open = ((other @ line.T > 0) & (mine @ line.T == 0)).sum(axis=1)
    value = (mine_open - other_open) / 10
    height = (mine + other).reshape(board.size, board.slots, board.tall).sum(axis=2).astype(int)
    place = np.minimum(np.arange(board.slots) * board.tall + height, board.slots * board.tall - 1)
    lines_through = np.where(board.legal, line.sum(axis=0)[place], 0.0)
    return lines_through / lines_through.sum(axis=1, keepdims=True), value


def even(board):
    return board.legal / board.legal.sum(axis=1, keepdims=True), np.zeros(board.size)


def search(board, roots, prior, value, n_sim, c_puct=1.25, root_prior=None, log=None, bill=None, pick=first_best):
    """n_sim simulations from every root, side by side. Returns the visits N(s, a) of the roots and the sums W(s, a).

    `value` is a table, or a function that is given position numbers (used for random playouts).
    `pick` chooses among the scores; `ties.py` tries other rules for equal ones.
    """
    many, slots = len(roots), board.slots
    rows = np.arange(many)
    at = np.zeros((many, n_sim + 1), dtype=int)               # position kept in each place of the tree
    N, W = np.zeros((many, n_sim + 1, slots)), np.zeros((many, n_sim + 1, slots))
    kid = np.full((many, n_sim + 1, slots), -1)
    P = np.zeros((many, n_sim + 1, slots))
    at[:, 0], P[:, 0] = roots, prior[roots] if root_prior is None else root_prior
    used = np.ones(many, dtype=int)
    for sim in range(n_sim):
        here, going, path, reached = np.zeros(many, dtype=int), rows, [], np.zeros(many)
        while len(going):
            # 1. Select: the highest score.
            k = here[going]
            s, n = at[going, k], N[going, k]
            Q = W[going, k] / np.maximum(n, 1)                # an untried move counts as 0
            bonus = c_puct * P[going, k] * np.sqrt(1 + n.sum(axis=1))[:, None] / (1 + n)
            a = pick(np.where(board.legal[s], Q + bonus, -np.inf))
            path.append((going, k, a))
            end, next_k = board.ends[s, a], kid[going, k, a]
            # 2. An end of the game: its true result, for the player who moved.
            reached[going[end]] = board.result[s[end], a[end]]
            # 3. A new place: add it, ask for its value, and turn the sign, because the OTHER player is to move there.
            new = ~end & (next_k < 0)
            if new.any():
                g, child = going[new], board.child[s[new], a[new]]
                j = used[g]
                at[g, j], P[g, j], kid[g, k[new], a[new]] = child, prior[child], j
                used[g] += 1
                reached[g] = -(value(child) if callable(value) else value[child])
            on = ~end & (next_k >= 0)
            here[going[on]] = next_k[on]
            going = going[on]
        # 4. Back up: one step up the path, one change of sign.
        length = np.zeros(many, dtype=int)
        for g, _, _ in path:
            length[g] += 1
        for depth, (g, k, a) in enumerate(path):
            N[g, k, a] += 1
            W[g, k, a] += np.where((length[g] - 1 - depth) % 2 == 0, 1, -1) * reached[g]
        if log is not None:
            log.append(([int(a[0]) + 1 for _, _, a in path], float(reached[0] * (1 if len(path) % 2 else -1)), N[0, 0].copy(), W[0, 0].copy()))
    if bill is not None:
        bill['simulations'] += n_sim * many
        bill['answers'] += int(used.sum())                    # places judged, the root included; ends cost nothing
    return N[:, 0], W[:, 0]


def share_best(board, move):
    """Share of decision positions in which the chosen move is one of the best."""
    return float(board.best[board.decisions, move[board.decisions]].mean())


def lost_result(board, move, start=0):
    """Result given away from `start` by a player who always plays move[s], against the best answer.
    Returns (when that player moves first from there, when the other one does)."""
    fixed, answer = np.zeros(board.size), np.zeros(board.size)     # both for the player to move
    for n in range(board.discs.max(), -1, -1):
        s = np.where(board.discs == n)[0]
        a = move[s]
        fixed[s] = np.where(board.ends[s, a], board.result[s, a], -answer[board.child[s, a]])
        answer[s] = np.where(board.ends[s], board.result[s], np.where(board.child[s] >= 0, -fixed[board.child[s]], -np.inf)).max(axis=1)
    return board.v[start] - fixed[start], answer[start] - board.v[start]


def scores(board, move):
    """share_best; lost from the empty board as first player; lost after two discs, mean of 16 openings and both roles."""
    openings = np.where(board.discs == 2)[0]
    first, second = lost_result(board, move, openings)
    return share_best(board, move), float(lost_result(board, move)[0]), float((first.mean() + second.mean()) / 2)

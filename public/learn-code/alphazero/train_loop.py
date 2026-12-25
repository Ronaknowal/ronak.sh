"""Section 9: the loop with a network, and the arms it is compared with.

    python train_loop.py A 1000                     one arm, one seed, about half a minute
    python train_loop.py A 1000 --step 0.001 --out runs

A      16 simulations a move, 32 games a round, 0 to 6 random moves first, the last 10 rounds kept
B      as A with 4 simulations
D      no search: a policy gradient, 320 games a round, random moves first
E      as A, but every game starts from the empty board
Eall   as E, but every round is kept
"""
import argparse
import json
import os
import time

for name in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'):
    os.environ.setdefault(name, '1')
import numpy as np
from slot_board import Board, first_best, scores, search, share_best

ARMS = {
    'A': dict(n_sim=16, games=32, random_moves=6, keep=10),
    'B': dict(n_sim=4, games=32, random_moves=6, keep=10),
    'D': dict(n_sim=0, games=320, random_moves=6, keep=0),
    'E': dict(n_sim=16, games=32, random_moves=0, keep=10),
    'Eall': dict(n_sim=16, games=32, random_moves=0, keep=10**9),
}
STEP = {'A': 0.003, 'B': 0.001, 'D': 0.01, 'E': 0.001, 'Eall': 0.001}      # chosen on seeds 200 and 201
WIDTH, ROUNDS, UPDATES, BATCH = 128, 150, 20, 128
MIX_NOISE, CONC, ENTROPY = 0.25, 1.0, 0.02


class Network:
    """Two hidden layers. Input: my discs, then the other's. Output: a chance for each legal move, and a value in (-1, 1)."""

    def __init__(self, board, seed, step):
        rng, places = np.random.default_rng([seed, 0]), 2 * board.slots * board.tall
        self.board, self.step_size, self.count = board, step, 0
        self.x = np.hstack([board.discs_of(0), board.discs_of(1)])
        self.w = [rng.normal(0, np.sqrt(2 / places), (places, WIDTH)), np.zeros(WIDTH),
                  rng.normal(0, np.sqrt(2 / WIDTH), (WIDTH, WIDTH)), np.zeros(WIDTH),
                  rng.normal(0, 0.01, (WIDTH, board.slots + 1)), np.zeros(board.slots + 1)]
        self.mean, self.square = [np.zeros_like(w) for w in self.w], [np.zeros_like(w) for w in self.w]

    def answer(self, s):
        """Chances and value for positions s."""
        w1, b1, w2, b2, w3, b3 = self.w
        self.x_in = self.x[s]
        self.h1 = np.maximum(self.x_in @ w1 + b1, 0)
        self.h2 = np.maximum(self.h1 @ w2 + b2, 0)
        out = self.h2 @ w3 + b3
        score = np.where(self.board.legal[s], out[:, :-1], -np.inf)
        prior = np.exp(score - score.max(axis=1, keepdims=True))
        self.prior, self.value = prior / prior.sum(axis=1, keepdims=True), np.tanh(out[:, -1])
        return self.prior, self.value

    def update(self, slope_score, slope_value):
        """One Adam step for the positions of the last answer. Slopes: of the loss by move score and by value."""
        w1, b1, w2, b2, w3, b3 = self.w
        d3 = np.column_stack([slope_score, slope_value * (1 - self.value**2)]) / len(slope_value)
        d2 = (d3 @ w3.T) * (self.h2 > 0)
        d1 = (d2 @ w2.T) * (self.h1 > 0)
        slopes = [self.x_in.T @ d1, d1.sum(0), self.h1.T @ d2, d2.sum(0), self.h2.T @ d3, d3.sum(0)]
        self.count += 1
        for i, slope in enumerate(slopes):
            if i % 2 == 0:
                slope = slope + 1e-4 * self.w[i]              # a small pull of the weights towards 0
            self.mean[i] = 0.9 * self.mean[i] + 0.1 * slope
            self.square[i] = 0.999 * self.square[i] + 0.001 * slope**2
            step = self.mean[i] / (1 - 0.9**self.count) / (np.sqrt(self.square[i] / (1 - 0.999**self.count)) + 1e-8)
            self.w[i] = self.w[i] - self.step_size * step


def play(board, prior, value, arm, rng, bill):
    """One round of games against the present self. Returns position, policy target, move and result of every move."""
    games, n_sim = arm['games'], arm['n_sim']
    s = np.zeros(games, dtype=int)
    opening = rng.integers(0, arm['random_moves'] + 1, size=games)
    for t in range(arm['random_moves']):                       # these moves are not stored; one that would end the game is not made
        a = ((board.child[s] >= 0) * rng.random((games, board.slots))).argmax(axis=1)
        s = np.where((t < opening) & (board.child[s, a] >= 0), board.child[s, a], s)
    game, rows, final = np.arange(games), [], np.zeros(games)
    while len(game):
        if n_sim:
            noise = rng.gamma(CONC, size=(len(game), board.slots)) * board.legal[s]
            root = (1 - MIX_NOISE) * prior[s] + MIX_NOISE * noise / noise.sum(axis=1, keepdims=True)
            N, _ = search(board, s, prior, value, n_sim, root_prior=root, bill=bill)
            target = N / n_sim                                 # pi_search with tau_visit = 1
        else:
            target = prior[s]
            bill['answers'] += len(game)
        a = (target.cumsum(axis=1) > rng.random((len(game), 1))).argmax(axis=1)
        rows.append((s, target, a, game, board.discs[s] % 2))
        end = board.ends[s, a]                                 # a win or a draw: the result, and nothing after it
        final[game[end]] = np.where(board.discs[s[end]] % 2 == 0, 1, -1) * board.result[s[end], a[end]]   # seen by the first player
        s, game = board.child[s[~end], a[~end]], game[~end]
    bill['games'] += games
    s, target, a, game, second = (np.concatenate(part) for part in zip(*rows))
    return s, target, a, np.where(second == 0, 1, -1) * final[game]


def train(board, arm, seed, step, rounds=ROUNDS, check_every=10, last_look=True):
    net, rng = Network(board, seed, step), np.random.default_rng([seed, 1])
    everywhere, decisions = np.arange(board.size), board.decisions
    store, kept, checks, bill = [], {}, [], dict(simulations=0, answers=0, games=0)
    met, once_right = np.zeros(board.size, dtype=bool), np.zeros(board.size, dtype=bool)
    start = time.process_time()
    for r in range(rounds + 1):
        prior, value = net.answer(everywhere)
        if r % check_every == 0:
            move = first_best(np.where(board.legal, prior, -1))
            right = board.best[everywhere, move]
            once_right |= right & met
            checks.append([r, *scores(board, move)])
        if r == rounds:
            break
        s, target, a, result = play(board, prior, value, arm, rng, bill)
        met[s] = True
        if arm['n_sim']:
            store = (store + [(s, target, result)])[-arm['keep']:]
            if r in (0, 4):
                kept[r + 1] = (s, target)
            all_s, all_target, all_result = (np.concatenate(part) for part in zip(*store))
            for _ in range(UPDATES):
                i = rng.integers(len(all_s), size=BATCH)
                p, v = net.answer(all_s[i])
                net.update(p - all_target[i], 2 * (v - all_result[i]))
        else:
            for i in np.array_split(rng.permutation(len(s)), 2):
                p, v = net.answer(s[i])
                log_p = np.log(p + 1e-12)
                entropy = -(p * log_p).sum(axis=1, keepdims=True)
                advantage = (result[i] - v)[:, None]
                net.update(-advantage * (np.eye(board.slots)[a[i]] - p) + ENTROPY * p * (log_p + entropy), 2 * (v - result[i]))
    seconds = time.process_time() - start
    d = decisions
    row = dict(seed=seed, step=step, checks=checks, bill={**bill, 'seconds': round(seconds, 1)},
               met=float(met[d].mean()), right_met=float(right[d][met[d]].mean()), right_never_met=float(right[d][~met[d]].mean()) if (~met[d]).any() else None,
               lost_again=float((once_right & ~right)[d][met[d]].mean()))
    if last_look:
        row['search'] = {n: list(scores(board, first_best(search(board, everywhere, prior, value, n)[0]))) for n in (4, 16, 64)}
        first_prior, first_value = Network(board, seed, step).answer(everywhere)
        row['untrained'] = {0: list(scores(board, first_best(np.where(board.legal, first_prior, -1)))),
                            **{n: list(scores(board, first_best(search(board, everywhere, first_prior, first_value, n)[0]))) for n in (4, 16, 64)}}
        for r, (s, target) in kept.items():                    # reanalysis: the same positions, searched with the last network
            mask = np.isin(s, d)
            fresh = search(board, s, prior, value, arm['n_sim'])[0] / arm['n_sim']
            row[f'reanalysis_{r}'] = [float((x[mask] * board.best[s[mask]]).sum(axis=1).mean()) for x in (target, fresh)]
    return row


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('arm', choices=ARMS)
    parser.add_argument('seeds', type=int, nargs='+')
    parser.add_argument('--step', type=float)
    parser.add_argument('--rounds', type=int, default=ROUNDS)
    parser.add_argument('--out', help='folder for one JSON file per run')
    parser.add_argument('--short', action='store_true', help='skip the searches with the finished network')
    args = parser.parse_args()
    board = Board()
    for seed in args.seeds:
        row = dict(arm=args.arm, **train(board, ARMS[args.arm], seed, args.step or STEP[args.arm], args.rounds, last_look=not args.short))
        last = row['checks'][-1]
        print(f"{args.arm} seed {seed}, step {row['step']}: share_best {last[1]:.3f}, lost from the empty board {last[2]:.0f}, after two discs {last[3]:.3f}")
        print(f"   met {row['met']:.1%} of the decision positions; right in {row['right_met']:.1%} of those; right once and now wrong {row['lost_again']:.1%}")
        print(f"   {row['bill']['games']:,} games, {row['bill']['simulations']:,} simulations, {row['bill']['answers']:,} network answers")
        if args.out:
            os.makedirs(args.out, exist_ok=True)
            with open(os.path.join(args.out, f"{args.arm}_{seed}_{row['step']}.json"), 'w') as f:
                json.dump(row, f)

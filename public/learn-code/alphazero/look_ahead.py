"""Sections 1 to 5: the board, eight simulations by hand, visits as a policy, and three ways to fail."""
import numpy as np
from slot_board import Board, even, first_best, hunch, lost_result, scores, search, share_best

board = Board()
prior, value = hunch(board)
even_prior, zero = even(board)
d, everywhere = board.decisions, np.arange(board.size)
true = np.where(board.legal, board.q, 0)
print(f'{board.size} positions: {(board.v == 1).sum()} won, {(board.v == 0).sum()} drawn, {(board.v == -1).sum()} lost for the player to move')
print(f'{len(d)} decision positions; an even draw is right in {(board.best[d].sum(1) / board.legal[d].sum(1)).mean():.3f} of them')
print('true results of the four first moves:', board.q[0].astype(int))
alone = first_best(np.where(board.legal, prior, -1))
print('hunch alone: share_best %.3f, lost from the empty board %d, lost after two discs %.3f' % scores(board, alone))
print('hunch on the empty board:', prior[0].round(3))

print('\nPosition P (Alma to move)')
P = board.after(1, 3, 3, 2)
print(board.draw(P))
print('true results:', board.q[P], ' chances:', prior[P].round(3))
log = []
search(board, np.array([P]), prior, value, 10, log=log)
for i, (path, back, N, W) in enumerate(log, 1):
    print(f'{i:2d}  path {str(path):12s} value for Alma {back:+.1f}  visits {N.astype(int)}  means {(W / np.maximum(N, 1)).round(3)}  average true result {(N * true[P]).sum() / N.sum():+.2f}')


def table(name, prior, value, counts):
    before = (prior[d] * true[d]).sum(1)
    print(f'\n{name}: before the search, average true result {before.mean():.3f}')
    for n in counts:
        N, _ = search(board, everywhere, prior, value, n)
        after = (N[d] / n * true[d]).sum(1)
        s, lost, lost2 = scores(board, first_best(N))
        print(f'{n:4d} simulations: share_best {s:.3f}  average {after.mean():.3f}  better {np.mean(after > before + 1e-9):.1%}  worse {np.mean(after < before - 1e-9):.1%}  lost from the empty board {lost:.0f}, after two discs {lost2:.3f}')


table('Hunch', prior, value, (1, 2, 4, 8, 16, 32, 64, 128))
table('Even chances, value 0 (only rules and ends)', even_prior, zero, (16, 64))
table('Even chances, value of the hunch', even_prior, value, (16, 64))
table('Chances of the hunch, value 0', prior, zero, (16, 64))

print("\nAlma's third move, after slots 2, 4, 2, 2")
T = board.after(2, 4, 2, 2)
print(board.draw(T))
print('true results:', board.q[T], ' chances:', prior[T].round(3), ' value', value[T])
wrong = 0
log = []
search(board, np.array([T]), prior, value, 1024, log=log)
for i, (_, _, N, _) in enumerate(log, 1):
    if not board.best[T, first_best(N)]:
        wrong = i
    if i in (16, 64, 128, 256, 1024):
        print(f'{i:5d} simulations: visits {N.astype(int)}')
print('most visited is slot 1 for good from simulation', wrong + 1)

print('\nChecks: empty board, value 0')
for n in (4, 8, 16, 32, 256):
    N, _ = search(board, np.array([0]), prior, zero, n)
    print(f'{n:4d} simulations: visits / simulations {(N[0] / n).round(3)}')


def first_try(q, prior, c_puct=1.25, most=20000):
    """One place with known values. The last move is the good one: at which simulation is it tried?"""
    q, prior, N = np.array(q, float), np.array(prior), np.zeros(len(q))
    for i in range(1, most):
        a = first_best(np.where(N > 0, q, 0) + c_puct * prior * np.sqrt(1 + N.sum()) / (1 + N))
        N[a] += 1
        if a == len(q) - 1:
            return i


print('\nA good move worth 1 with chance 0.01, three others with 0.33 each. First tried at simulation')
for others in (-0.5, 0, 0.25, 0.5):
    print(f'   others worth {others}: {first_try([others] * 3 + [1], [0.33] * 3 + [0.01])}')
print('values 0, 0, 1 and chances 0.5, 0.3, 0.2: third move first tried at simulation', first_try([0, 0, 1], [0.5, 0.3, 0.2]))

rng = np.random.default_rng(0)
hidden = prior.copy()
hidden[P] = [0.198, 0.792, 0, 0.01]
noise = rng.gamma(0.3, size=(1000, 4)) * board.legal[P]
mixed = 0.75 * hidden[P] + 0.25 * noise / noise.sum(1, keepdims=True)
for n in (8, 16):
    N, _ = search(board, np.full(1000, P), hidden, value, n, root_prior=mixed)
    print(f'position P, saving move at 0.01, noise at the root, {n} simulations: tried in {np.mean(N[:, 3] > 0):.1%}, most visited in {np.mean(first_best(N) == 3):.1%} of 1,000 searches')

print('\nA value with a blind spot: 0.6 x the truth, but +0.6 where the player to move already faces two threats')
threats = np.array([bool(board.legal[s].any()) and all(not board.ends[s, a] and (board.result[board.child[s, a]] == 1).any() for a in np.where(board.legal[s])[0]) for s in everywhere])
fair = 0.6 * board.v
blind = np.where(threats, 0.6, fair)
print('positions with the fault:', threats.sum())
B = board.after(3, 3)
print(board.draw(B), '\ntrue results:', board.q[B])
for n in (4, 16, 64, 256):
    row = []
    for v in (blind, fair):
        N, _ = search(board, everywhere, even_prior, v, n)
        row.append((share_best(board, first_best(N)), N[B].astype(int)))
    print(f'{n:4d} simulations: blind {row[0][0]:.3f} {row[0][1]}   without the fault {row[1][0]:.3f} {row[1][1]}')
side = np.where(board.discs % 2 == 0, 1, -1)
for name, v in (('+0.3 for whoever moves', fair + 0.3), ('+0.3 for the first player', fair + 0.3 * side)):
    N, _ = search(board, everywhere, even_prior, v, 4)
    print(f'{name}, 4 simulations: {share_best(board, first_best(N)):.3f}')


def playouts(rng):
    """The value of a position: the result of one game played with random moves."""
    def play(s):
        s, out, mover, going = np.array(s), np.zeros(len(s)), np.ones(len(s)), np.arange(len(s))
        while len(going):
            a = (board.legal[s[going]] * rng.random((len(going), 4))).argmax(1)
            end = board.ends[s[going], a]
            out[going[end]] = mover[going[end]] * board.result[s[going[end]], a[end]]
            going, a = going[~end], a[~end]
            s[going] = board.child[s[going], a]
            mover[going] *= -1
        return out
    return play


print('\nNo learning: even chances, each new place judged by one random playout (10 repeats)')
for n in (16, 64):
    got = [scores(board, first_best(search(board, everywhere, even_prior, playouts(np.random.default_rng(seed)), n)[0])) for seed in range(10)]
    print(f'{n:4d} simulations: share_best {min(g[0] for g in got):.3f} to {max(g[0] for g in got):.3f}; lost from the empty board', [int(g[1]) for g in got], '; after two discs', f'{min(g[2] for g in got):.3f} to {max(g[2] for g in got):.3f}')

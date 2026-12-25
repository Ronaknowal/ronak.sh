"""Which results depend on the rule for equal scores? Lowest slot (the rule of the lesson), highest slot, random (ten repeats)."""
import numpy as np
from slot_board import TIE, Board, even, first_best, hunch, scores, search

board = Board()
everywhere, third = np.arange(board.size), board.after(2, 4, 2, 2)


def highest(score):
    return score.shape[-1] - 1 - (score >= score.max(axis=-1, keepdims=True) - TIE)[..., ::-1].argmax(axis=-1)


def at_random(seed):
    rng = np.random.default_rng(seed)
    return lambda score: ((score >= score.max(axis=-1, keepdims=True) - TIE) * rng.random(score.shape)).argmax(axis=-1)


def repeat(start, n_sim, rounds, pick, chances=True, values=True):
    prior, value = start
    for _ in range(rounds):
        N, W = search(board, everywhere, prior, value, n_sim, pick=pick)
        prior, value = N / n_sim if chances else prior, W.sum(axis=1) / n_sim if values else value
    return scores(board, pick(N))


def leads_from(pick):
    """Alma's third move: the first simulation from which slot 1 has the most visits for good (up to 1,000)."""
    log = []
    search(board, np.array([third]), *hunch(board), 1000, log=log, pick=pick)
    return 1 + max(i for i, (_, _, N, _) in enumerate(log, 1) if pick(N[None])[0] != 0)


def first_try(others, pick):
    prior, N = np.array([0.33, 0.33, 0.33, 0.01]), np.zeros(4)
    for i in range(1, 20000):
        a = int(pick((np.where(N > 0, [others] * 3 + [1], 0) + 1.25 * prior * np.sqrt(1 + N.sum()) / (1 + N))[None])[0])
        N[a] += 1
        if a == 3:
            return i


start, flat = hunch(board), even(board)
cases = [('hunch, 16 simulations, 4 rounds', lambda p: repeat(start, 16, 4, p)),
         ('hunch, 16 simulations, 5 rounds', lambda p: repeat(start, 16, 5, p)),
         ('hunch, one search of 64', lambda p: repeat(start, 64, 1, p)),
         ('hunch, one search of 256', lambda p: repeat(start, 256, 1, p)),
         ('hunch, 4 simulations, 20 rounds', lambda p: repeat(start, 4, 20, p)),
         ('even chances, 4 simulations, 20 rounds', lambda p: repeat(flat, 4, 20, p)),
         ('only the chances, 16 simulations, 4 rounds', lambda p: repeat(start, 16, 4, p, values=False)),
         ('only the value, 16 simulations, 4 rounds', lambda p: repeat(start, 16, 4, p, chances=False)),
         ('only the chances, 4 simulations, 20 rounds', lambda p: repeat(start, 4, 20, p, values=False)),
         ('only the value, 4 simulations, 20 rounds', lambda p: repeat(start, 4, 20, p, chances=False))]
print('share_best / lost from the empty board as first player')
for name, run in cases:
    low, high, rand = run(first_best), run(highest), [run(at_random(seed)) for seed in range(10)]
    print(f'{name}\n   lowest {low[0]:.4f} / {low[1]:.0f}   highest {high[0]:.4f} / {high[1]:.0f}   random {min(r[0] for r in rand):.4f} to {max(r[0] for r in rand):.4f} /', *(f'{r[1]:.0f}' for r in rand))
print("\nAlma's third move: slot 1 leads for good from simulation\n   lowest", leads_from(first_best), '  highest', leads_from(highest), '  random', *(leads_from(at_random(seed)) for seed in range(10)))
print('\nA good move with chance 0.01, first tried at simulation')
for others in (-0.5, 0, 0.5):
    print(f'   others worth {others}: lowest {first_try(others, first_best)}, highest {first_try(others, highest)}, random', *(first_try(others, at_random(seed)) for seed in range(5)))

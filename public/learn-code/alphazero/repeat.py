"""Section 6: search every position, make the visits the next chances and the search mean the next value, and repeat."""
import numpy as np
from slot_board import Board, even, first_best, hunch, scores, search

board = Board()
everywhere = np.arange(board.size)


def repeat(start, n_sim, rounds, chances=True, values=True):
    """The table loop. Returns the scores after each round and the moves chosen."""
    prior, value = start
    out = [(scores(board, first_best(np.where(board.legal, prior, -1))), None)]
    for _ in range(rounds):
        N, W = search(board, everywhere, prior, value, n_sim)
        move = first_best(N)
        out.append((scores(board, move), move))
        if chances:
            prior = N / n_sim
        if values:
            value = W.sum(axis=1) / n_sim
    return out


def show(name, rounds, keep=(0, 1, 2, 3, 4, 6, 8, 12, 20)):
    print(name)
    for i, (s, _) in enumerate(rounds):
        if i in keep or i == len(rounds) - 1:
            print(f'   round {i:2d}: share_best {s[0]:.3f}, lost from the empty board {s[1]:.0f}, after two discs {s[2]:.3f}')


if __name__ == '__main__':
    start = hunch(board)
    for n in (1, 2, 4):
        show(f'From the hunch, {n} simulations a round', repeat(start, n, 20))
    loop = repeat(start, 16, 4)
    show('From the hunch, 16 simulations a round', loop)
    third, second = board.after(2, 4, 2, 2), board.after(2, 4)
    for i, (_, move) in enumerate(loop[1:], 1):
        wrong = [s for s in board.decisions if not board.best[s, move[s]]]
        by_discs = np.bincount(board.discs[wrong], minlength=12) if wrong else np.zeros(12, int)
        print(f"   round {i}: {len(wrong)} wrong positions, by discs on the board {by_discs[:12]}; Alma's third move {'right' if board.best[third, move[third]] else 'wrong'}, her second {'right' if board.best[second, move[second]] else 'wrong'}")
    print('One long search, from the hunch (simulations for each position)')
    for n in (48, 64, 128, 256):
        s = repeat(start, n, 1)[1][0]
        print(f'   {n:4d}: share_best {s[0]:.3f}, lost from the empty board {s[1]:.0f}, after two discs {s[2]:.3f}; {n * board.size:,} simulations in all')
    print(f'Four rounds of 16: {64 * board.size:,} simulations in all')
    for n, rounds in ((4, 20), (16, 4)):
        show(f'Only the chances replaced, {n} simulations', repeat(start, n, rounds, values=False))
        show(f'Only the value replaced, {n} simulations', repeat(start, n, rounds, chances=False))
    for n, rounds in ((2, 20), (4, 20), (16, 4)):
        show(f'From even chances and value 0, {n} simulations a round', repeat(even(board), n, rounds))

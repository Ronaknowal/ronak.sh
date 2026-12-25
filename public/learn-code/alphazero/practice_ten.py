"""Practice 10: the same questions on a board whose first slot is three discs high."""
import numpy as np
from slot_board import Board, first_best, hunch, scores, search

board = Board(heights=(3, 4, 2, 4))
print(f'{board.size} positions, {len(board.decisions)} decision positions; true results of the first moves', board.q[0].astype(int))
for n_sim in (4, 16):
    prior, value = hunch(board)
    print(f'{n_sim} simulations a round')
    for r in range(9):
        move = first_best(np.where(board.legal, prior, -1))
        s = scores(board, move)
        print(f'   round {r}: share_best {s[0]:.3f}, lost from the empty board {s[1]:.0f}, after two discs {s[2]:.3f}')
        N, W = search(board, np.arange(board.size), prior, value, n_sim)
        prior, value = N / n_sim, W.sum(axis=1) / n_sim

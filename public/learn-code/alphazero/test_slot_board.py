"""Small checks with known answers. Run: python test_slot_board.py"""
import numpy as np
from slot_board import Board, even, first_best, hunch, scores, search

board = Board()


def test_a_win_on_the_board_gets_the_visits():
    """The first test for any new search: one move from winning, the winning move must collect them."""
    wins = [s for s in range(board.size) if (board.result[s] == 1).any()]
    N, _ = search(board, np.array(wins), *even(board), 64)
    assert (board.result[wins, first_best(N)] == 1).all()


def test_the_sign_turns():
    """The mean of a move that ends in a win is +1 for the player who makes it, whoever that is."""
    s = np.array([s for s in range(board.size) if (board.result[s] == 1).any()])
    N, W = search(board, s, *even(board), 32)
    a = first_best(np.where(board.result[s] == 1, N, -1))
    assert np.allclose(W[np.arange(len(s)), a], N[np.arange(len(s)), a])


def test_counts_add_up():
    N, _ = search(board, np.arange(board.size), *hunch(board), 16)
    assert (N.sum(axis=1) == 16).all() and (N[~board.legal] == 0).all()


def test_true_values_give_true_moves():
    share, lost, lost_two = scores(board, first_best(np.where(board.legal, board.q, -np.inf)))
    assert (share, lost, lost_two) == (1, 0, 0)


def test_draws_end_the_game():
    full = board.ends & (board.result == 0)
    assert full.any() and (board.discs[np.where(full)[0]] == board.discs.max()).all() and (board.child[full] == -1).all()


for name, test in list(globals().items()):
    if name.startswith('test_'):
        test()
        print('passed:', name)

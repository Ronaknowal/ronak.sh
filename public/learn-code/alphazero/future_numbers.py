"""Section 7: give boards with the same future one number, throw the boards away, and search in the numbers."""
import numpy as np
from types import SimpleNamespace
from slot_board import Board, even, first_best, hunch, scores, search


def number_futures(board):
    """future_id[s]: two positions share a number if the same slots are open, the same moves end the game
    with the same result, and every other move leads to the same number. Worked out from the full board backwards."""
    future_id, known = np.zeros(board.size, dtype=int), {}
    for n in range(board.discs.max(), -1, -1):
        for s in np.where(board.discs == n)[0]:
            future = tuple('shut' if not board.legal[s, a] else ('end', board.result[s, a]) if board.ends[s, a] else int(future_id[board.child[s, a]]) for a in range(board.slots))
            future_id[s] = known.setdefault(future, len(known))
    return future_id


def table_of(board, future_id):
    """What is left without the boards: number + slot gives the next number, or an end with its result."""
    one = np.unique(future_id, return_index=True)[1]
    child = np.where(board.child[one] >= 0, future_id[board.child[one]], -1)
    return SimpleNamespace(size=len(one), slots=board.slots, child=child, ends=board.ends[one], result=board.result[one], legal=board.legal[one], discs=board.discs[one])


def with_wrong_arrows(table, share, seed):
    """Our own faults: this share of the arrows leads to another number with as many discs and the same open slots, if there is one."""
    rng, child = np.random.default_rng(seed), table.child.copy()
    s, a = np.where(table.child >= 0)
    for i in np.flatnonzero(rng.random(len(s)) < share):
        to = table.child[s[i], a[i]]
        others = np.flatnonzero((table.discs == table.discs[to]) & (table.legal == table.legal[to]).all(axis=1))
        others = others[others != to]
        if len(others):
            child[s[i], a[i]] = rng.choice(others)
    return SimpleNamespace(**{**vars(table), 'child': child})


if __name__ == '__main__':
    board = Board()
    future_id = number_futures(board)
    table, size = table_of(board, future_id), np.bincount(future_id)
    print(f'{board.size} boards, {table.size} future numbers; the largest group holds {size.max()} boards; {(size > 1).sum()} groups hold more than one')
    prior, value = hunch(board)
    shared = [np.flatnonzero(future_id == i) for i in np.flatnonzero(size > 1)]
    print('groups in which the hunch differs between boards:', sum(len({(tuple(prior[s].round(9)), round(value[s], 9)) for s in g}) > 1 for g in shared))
    flat = even(table)
    for n in (8, 32):
        on_boards = search(board, np.arange(board.size), *even(board), n)[0]
        in_numbers = search(table, future_id, *flat, n)[0]
        print(f'{n} simulations, even chances and value 0: positions with other visits than on the board: {(on_boards != in_numbers).any(axis=1).sum()}')
    group = next(g for g in shared if len(g) == 3 and all(board.discs[s] == 7 for s in g))
    print(f'\nThree boards with future number {future_id[group[0]]}:')
    for s in group:
        print(board.draw(s))
        print()
    print('Arrows out of it:', ['shut' if not table.legal[i, a] else f'end {table.result[i, a]:+.0f}' if table.ends[i, a] else int(table.child[i, a]) for i in [future_id[group[0]]] for a in range(4)])
    print('\nSearch with wrong arrows, chosen moves judged on the true board (five draws each)')
    for share in (0, 0.05, 0.2):
        for n in (16, 64):
            got, moved = [], []
            for seed in range(5 if share else 1):
                wrong = with_wrong_arrows(table, share, seed)
                moved.append((wrong.child != table.child).sum() / (table.child >= 0).sum())
                got.append(scores(board, first_best(search(wrong, np.arange(table.size), *flat, n)[0])[future_id]))
            print(f'   {share:4.0%} asked, {np.mean(moved):5.1%} moved, {n:3d} simulations: share_best', ' '.join(f'{x[0]:.3f}' for x in got), '; lost after two discs', ' '.join(f'{x[2]:.3f}' for x in got))

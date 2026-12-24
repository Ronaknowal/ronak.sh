"""Find the best one-root tree from a table of arc scores (Chu-Liu/Edmonds).

score[h][d] is the score of the arc from head h to dependent d. Row and column 0 are ROOT.
"""
import random
from itertools import product

from trees import is_one_root_tree, reaches_root

NO = -1e9


def best_heads(score):
    """Each word takes its best head. The result may contain a loop."""
    n = len(score)
    return [None] + [max((h for h in range(n) if h != d), key=lambda h: score[h][d]) for d in range(1, n)]


def find_loop(head):
    for start in range(1, len(head)):
        path, word = [], start
        while word and word not in path:
            path.append(word)
            word = head[word]
        if word:
            return path[path.index(word):]
    return None


def best_tree(score):
    """Best tree; ROOT may have several dependents. Returns heads, with heads[0] = None."""
    n, head = len(score), best_heads(score)
    loop = find_loop(head)
    if loop is None:
        return head
    # Squeeze the loop into one node, numbered last.
    outside = [v for v in range(n) if v not in loop]
    m, node = len(outside), {v: i for i, v in enumerate(outside)}
    small = [[NO] * (m + 1) for _ in range(m + 1)]
    enter, leave = {}, {}
    for a in outside:
        for b in outside:
            if a != b:
                small[node[a]][node[b]] = score[a][b]
        # Entering at v means giving up the loop arc into v.
        enter[a] = max(loop, key=lambda v: score[a][v] - score[head[v]][v])
        small[node[a]][m] = score[a][enter[a]] - score[head[enter[a]]][enter[a]]
        leave[a] = max(loop, key=lambda v: score[v][a])
        small[m][node[a]] = score[leave[a]][a]
    solved, result = best_tree(small), [None] * n
    for v in loop:
        result[v] = head[v]
    for v in outside[1:]:
        result[v] = leave[v] if solved[node[v]] == m else outside[solved[node[v]]]
    outer = outside[solved[m]]
    result[enter[outer]] = outer
    return result


def total(score, head):
    return sum(score[head[d]][d] for d in range(1, len(score)))


def best_one_root_tree(score):
    head = best_tree(score)
    if head[1:].count(0) == 1:
        return head
    candidates = []
    for root in range(1, len(score)):        # allow one possible root at a time
        limited = [row[:] for row in score]
        limited[0] = [s if d == root else NO for d, s in enumerate(score[0])]
        candidates.append(best_tree(limited))
    return max(candidates, key=lambda h: total(score, h))


if __name__ == "__main__":
    names = ["ROOT", "Mia", "spotted", "otters"]
    table = [[NO, 3, 6, 2], [NO, NO, 7, 1], [NO, 9, NO, 8], [NO, 4, 2, NO]]
    greedy, tree = best_heads(table), best_one_root_tree(table)
    print("best head for each word:", ", ".join(f"{names[d]} <- {names[greedy[d]]}" for d in (1, 2, 3)))
    print("loop:", [names[v] for v in find_loop(greedy)])
    print("best one-root tree:     ", ", ".join(f"{names[d]} <- {names[tree[d]]}" for d in (1, 2, 3)), " total", total(table, tree))
    ranked = sorted((total(table, (None,) + h) for h in product(range(4), repeat=3) if reaches_root(list(h))), reverse=True)
    print("all trees checked:", len(ranked), " best totals:", ranked[:3])

    rng = random.Random(0)
    wrong_free = wrong_one = several = loops = 0
    for _ in range(600):
        n = rng.randint(1, 5)
        s = [[rng.gauss(0, 1) for _ in range(n + 1)] for _ in range(n + 1)]
        trees = [(None,) + h for h in product(range(n + 1), repeat=n) if reaches_root(list(h))]
        free = max(trees, key=lambda h: total(s, h))
        one = max((h for h in trees if is_one_root_tree(list(h[1:]))), key=lambda h: total(s, h))
        wrong_free += tuple(best_tree(s)) != free
        wrong_one += tuple(best_one_root_tree(s)) != one
        several += free.count(0) > 1
        loops += find_loop(best_heads(s)) is not None
    print(f"600 random tables: {loops} had a loop, {several} had a best tree with more than one root")
    print(f"disagreements with trying every tree: {wrong_free} (any number of roots), {wrong_one} (one root)")

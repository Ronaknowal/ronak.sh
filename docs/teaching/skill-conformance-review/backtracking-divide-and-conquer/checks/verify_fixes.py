"""Recompute every number added by the 2026-11-27 correction round.

Run: python -B verify_fixes.py   (prints JSON; exits non-zero on any mismatch)
"""
import itertools
import json
import sys

out = {}
fail = []


def check(name, got, want):
    out[name] = got
    if got != want:
        fail.append(f"{name}: got {got!r}, want {want!r}")


# --- Crossing-merge figure: halves [2, 6, 8] | [1, 5, 7] ---
left, right = [2, 6, 8], [1, 5, 7]
i = j = 0
events, merged = [], []
while i < len(left) and j < len(right):
    if left[i] <= right[j]:
        merged.append(left[i]); i += 1
    else:
        events.append({"emit": right[j], "i": i, "add": len(left) - i, "partners": left[i:]})
        merged.append(right[j]); j += 1
merged += left[i:] + right[j:]
check("merge_events", events, [
    {"emit": 1, "i": 0, "add": 3, "partners": [2, 6, 8]},
    {"emit": 5, "i": 1, "add": 2, "partners": [6, 8]},
    {"emit": 7, "i": 2, "add": 1, "partners": [8]},
])
check("merge_output", merged, [1, 2, 5, 6, 7, 8])
check("merge_crossing_bruteforce", sum(a > b for a in left for b in right), 6)


# --- Recursion tree of [3, 1, 2, 1]: (sorted, count) per node and left+right+crossing ---
def solve(values):
    if len(values) <= 1:
        return list(values), 0, []
    mid = len(values) // 2
    ls, lc, lt = solve(values[:mid])
    rs, rc, rt = solve(values[mid:])
    cross = sum(a > b for a in ls for b in rs)
    node = {"input": values, "sorted": sorted(values), "left": lc, "right": rc, "crossing": cross, "count": lc + rc + cross}
    return sorted(values), lc + rc + cross, lt + rt + [node]


_, total, nodes = solve([3, 1, 2, 1])
check("inversion_tree", [(n["input"], n["sorted"], n["left"], n["right"], n["crossing"], n["count"]) for n in nodes], [
    ([3, 1], [1, 3], 0, 0, 1, 1),
    ([2, 1], [1, 2], 0, 0, 1, 1),
    ([3, 1, 2, 1], [1, 1, 2, 3], 1, 1, 2, 4),
])
check("inversions_3121", total, 4)

# --- Permutation figure: [1, 1, 2] position tree versus frequency tree ---
labels = ["1a", "1b", "2"]
value = {"1a": 1, "1b": 1, "2": 2}
leaves = list(itertools.permutations(labels))
spelled = ["".join(str(value[x]) for x in p) for p in leaves]
check("position_tree_leaves", len(leaves), 6)
check("position_tree_spelled", spelled, ["112", "121", "112", "121", "211", "211"])
check("frequency_tree_leaves", sorted(set(spelled)), ["112", "121", "211"])

# --- Word-path figure 1: board [[A, B], [C, A]] ---


def can_finish(grid, cell, idx, used, word):
    if idx == len(word):
        return True
    r, c = cell
    for dr, dc in ((-1, 0), (0, -1), (0, 1), (1, 0)):
        n = (r + dr, c + dc)
        if 0 <= n[0] < len(grid) and 0 <= n[1] < len(grid[0]) and n not in used and grid[n[0]][n[1]] == word[idx]:
            if can_finish(grid, n, idx + 1, used | {n}, word):
                return True
    return False


board = ["AB", "CA"]
check("aba_witness_valid", [board[r][c] for r, c in [(0, 0), (0, 1), (1, 1)]], ["A", "B", "A"])
check("abab_extension_possible", can_finish(board, (1, 1), 3, frozenset({(0, 0), (0, 1), (1, 1)}), "ABAB"), False)

# --- Word-path figure 2 (body): rows [A, B, X], [B, A, Y], word ABABX ---
g2 = ["ABX", "BAY"]
p1 = [(0, 0), (0, 1), (1, 1)]
p2 = [(0, 0), (1, 0), (1, 1)]
check("ababx_prefix_through_01_finishes", can_finish(g2, (1, 1), 3, frozenset(p1), "ABABX"), False)
check("ababx_prefix_through_10_finishes", can_finish(g2, (1, 1), 3, frozenset(p2), "ABABX"), True)

# --- Exercise D (new): rows [C, A, T], [A, T, A], [T, O, D], word CATATO ---
g3 = ["CAT", "ATA", "TOD"]
w3 = "CATATO"
reached = {}


def walk(path):
    idx = len(path)
    reached.setdefault((path[-1], idx), []).append((tuple(path), can_finish(g3, path[-1], idx, frozenset(path), w3)))
    if idx == len(w3):
        return
    r, c = path[-1]
    for dr, dc in ((-1, 0), (0, -1), (0, 1), (1, 0)):
        n = (r + dr, c + dc)
        if 0 <= n[0] < 3 and 0 <= n[1] < 3 and n not in path and g3[n[0]][n[1]] == w3[idx]:
            walk(path + [n])


for r in range(3):
    for c in range(3):
        if g3[r][c] == w3[0]:
            walk([(r, c)])
conflicts = {f"{k[0]}|{k[1]}": [[list(p), f] for p, f in v] for k, v in reached.items() if len({f for _, f in v}) > 1}
check("exercise_d_conflicting_states", sorted(conflicts), ["(1, 1)|3", "(1, 2)|4"])
out["exercise_d_detail"] = conflicts
check("exercise_d_witness", can_finish(g3, (0, 0), 1, frozenset({(0, 0)}), w3), True)


# --- Exercise B (new): ties -> longest interval, then earliest start ---
def brute(values):
    best = None
    for s in range(len(values)):
        for e in range(s + 1, len(values) + 1):
            key = (sum(values[s:e]), e - s, -s)
            if best is None or key > best[0]:
                best = (key, (sum(values[s:e]), s, e))
    return best[1]


def better(a, b):  # (sum, start, end)
    ka = (a[0], a[2] - a[1], -a[1])
    kb = (b[0], b[2] - b[1], -b[1])
    return a if ka >= kb else b


def summary(values, lo, hi):
    if hi - lo == 1:
        r = (values[lo], lo, hi)
        return values[lo], r, r, r
    mid = (lo + hi) // 2
    lt, lp, ls, lb = summary(values, lo, mid)
    rt, rp, rs, rb = summary(values, mid, hi)
    prefix = better(lp, (lt + rp[0], lo, rp[2]))
    suffix = better(rs, (ls[0] + rt, ls[1], hi))
    cross = (ls[0] + rp[0], ls[1], rp[2])
    return lt + rt, prefix, suffix, better(better(lb, rb), cross)


def lab_policy(values):  # earliest start, then earliest end (the lab's rule)
    best = None
    for s in range(len(values)):
        for e in range(s + 1, len(values) + 1):
            key = (sum(values[s:e]), -s, -e)
            if best is None or key > best[0]:
                best = (key, (sum(values[s:e]), s, e))
    return best[1]


tests = {"[10, 0, -10, 10]": [10, 0, -10, 10], "[-12, -7, -7, -15]": [-12, -7, -7, -15], "[0, -11, 0, 0]": [0, -11, 0, 0]}
want = {"[10, 0, -10, 10]": (10, 0, 4), "[-12, -7, -7, -15]": (-7, 1, 2), "[0, -11, 0, 0]": (0, 2, 4)}
for name, vals in tests.items():
    check(f"exB_brute {name}", brute(vals), want[name])
    check(f"exB_summary {name}", summary(vals, 0, len(vals))[3], want[name])
    out[f"exB_lab_rule_would_give {name}"] = lab_policy(vals)
    out[f"exB_outside_lab_range {name}"] = any(abs(v) > 9 for v in vals)
    if not any(abs(v) > 9 for v in vals):
        fail.append(f"{name} is typable in the summary lab")

# random cross-check of the four-field combine under the new tie rule
import random
rng = random.Random(7)
for _ in range(3000):
    n = rng.randint(1, 9)
    vals = [rng.randint(-4, 4) for _ in range(n)]
    if summary(vals, 0, n)[3] != brute(vals):
        fail.append(f"combine disagrees with brute force on {vals}")
        break
out["exB_random_crosscheck_cases"] = 3000

print(json.dumps(out, indent=1, default=str))
if fail:
    print("\n".join(fail), file=sys.stderr)
    sys.exit(1)
print("all checks passed", file=sys.stderr)

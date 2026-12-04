"""Recompute every number added or changed by the 2026-11-27 conformance fix.

Run: python -B check_fix_numbers.py   (prints JSON; exits non-zero on a mismatch)
"""
import heapq
import json
import sys
from itertools import count

results = {}
failures = []


def check(name, actual, expected):
    results[name] = actual
    if actual != expected:
        failures.append(f"{name}: {actual!r} != {expected!r}")


# Section 4 figure: physical heap and live map after the put/cancel sequence.
heap, live, tickets = [], {}, count()
for job, priority in [("report", 4), ("paint", 1), ("save", 1), ("report", 0)]:
    entry = (priority, next(tickets), job)
    live[job] = entry
    heapq.heappush(heap, entry)
live.pop("paint")
check("stale_heap_array", heap, [(0, 3, "report"), (1, 1, "paint"), (1, 2, "save"), (4, 0, "report")])
check("stale_live_map", sorted(live.items()), [("report", (0, 3, "report")), ("save", (1, 2, "save"))])
pops = []
for _ in range(2):
    while True:
        entry = heapq.heappop(heap)
        if live.get(entry[2]) is entry:
            del live[entry[2]]
            pops.append(("return", entry))
            break
        pops.append(("skip", entry))
check("stale_pops", pops, [("return", (0, 3, "report")), ("skip", (1, 1, "paint")), ("return", (1, 2, "save"))])
check("stale_left_after_pops", heap, [(4, 0, "report")])

# Section 5 figure: frontier after the first output of merge_sorted.
sources = [[1, 4, 9], [], [1, 3, 10], [2, 8]]
iterators = [iter(s) for s in sources]
frontier = []
for sid, it in enumerate(iterators):
    try:
        frontier.append((next(it), sid))
    except StopIteration:
        pass
heapq.heapify(frontier)
check("merge_initial_frontier", list(frontier), [(1, 0), (1, 2), (2, 3)])
value, sid = heapq.heappop(frontier)
heapq.heappush(frontier, (next(iterators[sid]), sid))
check("merge_first_output", (value, sid), (1, 0))
check("merge_frontier_after_one", list(frontier), [(1, 2), (2, 3), (4, 0)])
merged = list(heapq.merge(*sources))
check("merge_full_output", merged, [1, 1, 2, 3, 4, 8, 9, 10])

# Section 3 figure: sink budgets of a 15-node complete tree and processing order.
size = 15
heights = [0] * size
for i in range(size - 1, -1, -1):
    left = 2 * i + 1
    heights[i] = 1 + max(heights[left], heights[left + 1] if left + 1 < size else -1) if left < size else 0
check("build_heights", heights, [3, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0])
check("build_budget_total", sum(heights), 11)
check("build_order", list(range(size // 2 - 1, -1, -1)), [6, 5, 4, 3, 2, 1, 0])

# Practice A (new latencies).
def smallest_k(values, k):
    if k == 0:
        return []
    neg = []
    for v in values:
        if len(neg) < k:
            heapq.heappush(neg, -v)
        else:
            heapq.heappushpop(neg, -v)
    return sorted(-v for v in neg)

check("practice_a", smallest_k([420, 170, 580, 170, 330, 610, 250], 3), [170, 170, 250])
check("practice_a_short", smallest_k([800, 800, 95], 4), [95, 800, 800])
check("practice_a_zero", smallest_k([420, 170], 0), [])

# Practice B (max-heap sift-up that stops after one swap).
def push_faulty(items, value):
    items = items + [value]
    child = len(items) - 1
    if child > 0:
        parent = (child - 1) // 2
        if items[child] > items[parent]:
            items[child], items[parent] = items[parent], items[child]
    return items

def push_fixed(items, value):
    items = items + [value]
    child = len(items) - 1
    while child > 0:
        parent = (child - 1) // 2
        if items[child] <= items[parent]:
            break
        items[child], items[parent] = items[parent], items[child]
        child = parent
    return items

def is_max_heap(items):
    return all(items[(i - 1) // 2] >= items[i] for i in range(1, len(items)))

check("practice_b_faulty", push_faulty([90, 50, 70], 100), [90, 100, 70, 50])
check("practice_b_faulty_valid", is_max_heap(push_faulty([90, 50, 70], 100)), False)
check("practice_b_fixed", push_fixed([90, 50, 70], 100), [100, 90, 70, 50])
# No counterexample with fewer than three stored items: indices 1 and 2 have the root as parent.
small_ok = all(
    push_faulty(h, v) == push_fixed(h, v)
    for h in ([], [5], [5, 3], [5, 5])
    for v in range(-2, 9)
    if is_max_heap(h)
)
check("practice_b_no_smaller_counterexample", small_ok, True)
check("practice_b_equal_no_swap", push_fixed([90, 50, 70], 50), [90, 50, 70, 50])

# Practice C (counted trie).
class Node:
    def __init__(self):
        self.children = {}
        self.count = 0

class CountedTrie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, Node())
        node.count += 1

    def count_of(self, word):
        node = self.root
        for ch in word:
            node = node.children.get(ch)
            if node is None:
                return 0
        return node.count

    def has_prefix(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.children.get(ch)
            if node is None:
                return False
        return True

    def delete_one(self, word):
        node, path = self.root, []
        for ch in word:
            child = node.children.get(ch)
            if child is None:
                return False, []
            path.append((node, ch, child))
            node = child
        if node.count == 0:
            return False, []
        node.count -= 1
        pruned = []
        for parent, ch, child in reversed(path):
            if child.count or child.children:
                break
            del parent.children[ch]
            pruned.append(ch)
        return True, pruned

    def suggestions(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.children.get(ch)
            if node is None:
                return []
        out = []
        def visit(n, path):
            if n.count:
                out.append((path, n.count))
            for ch in sorted(n.children):
                visit(n.children[ch], path + ch)
        visit(node, prefix)
        return out

t = CountedTrie()
for w in ["tracker", "tracker", "trackers", "tracked"]:
    t.insert(w)
check("practice_c_delete_tracker", t.delete_one("tracker"), (True, []))
check("practice_c_count_after_first", t.count_of("tracker"), 1)
check("practice_c_delete_trackers", t.delete_one("trackers"), (True, ["s"]))
check("practice_c_exact_tracker", t.count_of("tracker") > 0, True)
check("practice_c_prefix_track", t.has_prefix("track"), True)
check("practice_c_suggestions", t.suggestions("track"), [("tracked", 1), ("tracker", 1)])
check("practice_c_missing", t.delete_one("tracking"), (False, []))
check("practice_c_empty_not_stored", t.delete_one(""), (False, []))

# Set-trie contrast in the solution: the same two deletions prune s, r ("tracker" gone after the first).
s = CountedTrie()
for w in ["tracker", "trackers", "tracked"]:
    s.insert(w)
s.delete_one("tracker")
check("practice_c_set_contrast", s.delete_one("trackers"), (True, ["s", "r"]))
check("practice_c_set_suggestions", s.suggestions("track"), [("tracked", 1)])

# Section 7 figure: shortest and longest stored prefixes of applesauce.
keys = {"a", "app", "apple", "map"}
terminals_on_path = [len(p) for p in range(0)]
hits = [i for i in range(1, len("applesauce") + 1) if "applesauce"[:i] in keys]
check("prefix_terminals_on_path", ["applesauce"[:i] for i in hits], ["a", "app", "apple"])
# The walk stops when the next character has no edge: after "apple", no stored key continues with "s".
check("prefix_walk_stops_at", max(i for i in range(len("applesauce") + 1) if any(k.startswith("applesauce"[:i]) for k in keys)), 5)

print(json.dumps({"results": {k: repr(v) for k, v in results.items()}, "failures": failures}, indent=1))
sys.exit(1 if failures else 0)

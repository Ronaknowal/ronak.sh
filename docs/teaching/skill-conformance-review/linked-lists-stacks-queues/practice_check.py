"""Recompute the changed practice answers and the section 5 checkpoint, and check lab reach.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/linked-lists-stacks-queues/practice_check.py
Optional: pass a file holding the rendered page text (innerText of <main>) to scan it for answer phrases
outside the practice section.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]


class Node:
    def __init__(self, label):
        self.label = label
        self.next = None


def chain(labels, entry=-1):
    nodes = [Node(x) for x in labels]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if nodes and entry >= 0:
        nodes[-1].next = nodes[entry]
    return nodes


# A. Thirteen songs s0..s12, s12.next = s3.
songs = chain([f"s{i}" for i in range(13)], 3)
slow = fast = songs[0]
t = 0
while True:
    slow = slow.next
    fast = fast.next.next
    t += 1
    if slow is fast:
        break
meeting = slow.label
pairs = []
slow = songs[0]
pairs.append((slow.label, fast.label))
while slow is not fast:
    slow, fast = slow.next, fast.next
    pairs.append((slow.label, fast.label))
mu = len(pairs) - 1
lam, cur = 1, slow.next
while cur is not slow:
    lam, cur = lam + 1, cur.next
A = {"mu": mu, "lambda": lam, "t": t, "meeting": meeting, "reset_pairs": pairs, "entry": slow.label}


# B. Right-heavy split: the rear part gets the extra node.
def right_heavy(n):
    nodes = chain([f"c{i}" for i in range(n)])
    if n == 0:
        return None, None, None, 0, 0
    if n == 1:
        return None, None, "c0", 0, 1
    slow, fast = nodes[0], nodes[0].next
    while fast.next is not None and fast.next.next is not None:
        slow, fast = slow.next, fast.next.next
    right = slow.next
    slow.next = None
    def walk(h):
        out = []
        while h is not None:
            out.append(h.label)
            h = h.next
        return out
    alias4 = walk(nodes[4]) if n > 4 else None
    return slow.label, nodes[0].label, right.label, len(walk(nodes[0])), len(walk(right)), alias4


B = {n: right_heavy(n) for n in (10, 11, 2, 3, 1)}
for n in range(2, 40):
    boundary = right_heavy(n)[0]
    assert boundary == f"c{n // 2 - 1}", (n, boundary)


# C. Previous strictly greater (and greater-or-equal) distances, with push/pop counts.
def previous_greater(values, inclusive=False):
    answer, stack, pushes, pops, most = [0] * len(values), [], 0, 0, (0, None)
    for i, v in enumerate(values):
        here = 0
        while stack and (values[stack[-1]] < v if inclusive else values[stack[-1]] <= v):
            stack.pop()
            pops += 1
            here += 1
        if stack:
            answer[i] = i - stack[-1]
        if here > most[0]:
            most = (here, i)
        stack.append(i)
        pushes += 1
    return answer, pushes, pops, most


def brute_previous(values, inclusive=False):
    out = []
    for i, v in enumerate(values):
        d = 0
        for j in range(i - 1, -1, -1):
            if values[j] > v or (inclusive and values[j] == v):
                d = i - j
                break
        out.append(d)
    return out


levels = [62, 18, 18, 47, 30, 75, 40]
strict = previous_greater(levels)
inclusive = previous_greater(levels, True)
assert strict[0] == brute_previous(levels) and inclusive[0] == brute_previous(levels, True)
C = {"strict": strict[0], "inclusive": inclusive[0], "pushes": strict[1], "pops": strict[2], "busiest_arrival": strict[3]}


# D. Building heights: strictly smaller boundaries and maximum rectangles.
def boundaries(h, block_equal=False):
    n = len(h)
    L, R = [-1] * n, [n] * n
    for i in range(n):
        j = i - 1
        while j >= 0 and (h[j] > h[i] if block_equal else h[j] >= h[i]):
            j -= 1
        L[i] = j
        j = i + 1
        while j < n and (h[j] > h[i] if block_equal else h[j] >= h[i]):
            j += 1
        R[i] = j
    return L, R


def best(h, block_equal=False):
    L, R = boundaries(h, block_equal)
    cands = {(L[i] + 1, R[i] - 1, h[i], h[i] * (R[i] - L[i] - 1)) for i in range(len(h))}
    top = max(c[3] for c in cands)
    brute = max(min(h[a:b + 1]) * (b - a + 1) for a in range(len(h)) for b in range(a, len(h)))
    if not block_equal:
        assert top == brute
    return L, R, top, sorted(c for c in cands if c[3] == top)


heights = [50, 35, 24, 54, 45, 45, 42]
D = {"boundaries": boundaries(heights), "best": best(heights)[2:], "plateau": best([45, 45, 45])[2], "equal_blocks": best([45, 45, 45], True)[2]}


# Section 5 checkpoint: capacity 5, head 3, size 4.
cap, head, size = 5, 3, 4
ring = {"live_slots": [(head + i) % cap for i in range(size)], "next_slot": (head + size) % cap}

answers = {"A": A, "B": B, "C": C, "D": D, "ring": ring}
print(json.dumps(answers, indent=1))

# Lab reach: the labs' fixed values and full control ranges.
traversal = (ROOT / "src/learn/components/lesson-labs/LinkedTraversalLabs.jsx").read_text(encoding="utf-8")
monotonic = (ROOT / "src/learn/data/monotonic-stack-models.js").read_text(encoding="utf-8")
foundations = (ROOT / "src/learn/components/lesson-labs/LinkedFoundationsLabs.jsx").read_text(encoding="utf-8")
max_nodes = max(int(m) for m in re.findall(r'max="(\d+)"', traversal))
assert max_nodes < 10, "cycle/middle labs must stop below the practice lengths 10, 11 and 13"
assert "values.length > 12" in monotonic and "value > 20" in monotonic, "stack labs accept at most 12 values up to 20"
assert max(levels) > 20 and max(levels) - min(levels) > 40, "C readings are outside the lab's typed range and cannot be shifted into it"
assert max(heights) > 20, "D heights are outside the lab's typed range"
assert "previous" not in monotonic.lower() or "previous greater" not in monotonic.lower(), "no lab computes previous-greater distances"
capacities = set(re.findall(r'<option value="(\d)">\d jobs', foundations))
assert "5" not in capacities, ("ring lab must not offer capacity 5", capacities)

# Programme outputs must not print any practice input or answer.
programme_text = "".join((ROOT / f"src/learn/data/{name}").read_text(encoding="utf-8") for name in
                         ("linked-foundations-examples.js", "linked-traversal-examples.js", "monotonic-stack-examples.js"))
for phrase in ["62, 18, 18", "50, 35, 24", "45, 45, 45", "[0, 1, 1, 3", "[0, 1, 2, 3", "s12", "c10"]:
    assert phrase not in programme_text, phrase
print("lab reach and programme output: no practice input or answer reachable")

if len(sys.argv) > 1:
    text = Path(sys.argv[1]).read_text(encoding="utf-8")
    body = text.split("13. Rebuild the reasoning on changed inputs")[0]
    phrases = ["62, 18", "62,18", "50, 35, 24", "50,35,24", "45, 45, 45", "45,45,45", "μ=3", "λ=10", "s12", "c10",
               "[0,1,2,3,1,0,1]", "[0, 1, 2, 3, 1, 0, 1]", "[0,1,1,3,1,0,1]", "168", "135"]
    hits = [p for p in phrases if p in body]
    print("body hits:", hits or "none")

"""An invented harbour: every notice exists as words, as a flag board and as a horn call.

python -B harbour.py     (about 3 seconds; needs NumPy)

None of this is a real sea signal. A notice has four details: gate, state, ships, water level.
The board and the horn give the level, 1 to 4. The words say only "low" (1, 2) or "high" (3, 4).
"""
import itertools
import math
import numpy as np

GATE = ["north", "east", "south", "west"]
STATE = [["open", "free"], ["closed", "shut"], ["wait", "hold"]]      # two words each
SHIPS = ["one", "two", "three", "four"]
WATER = {2: ["low", "high"], 4: ["lowest", "low", "high", "highest"]}
WORDS = sorted({*GATE, *sum(STATE, []), *SHIPS, *WATER[4], "gate", "ships", "water"})
MARK = [[1, 1, 1, 1], [1, 2, 2, 1], [2, 2, 1, 1]]       # state: colours of a 2 x 2 mark
OPENING = [(0, 2), (2, 0), (0, 0), (0, 1)]              # gate: the first two notes
MIDDLE = [(0, 1, 2), (2, 1, 0), (1, 1, 1)]              # state: the next three notes
LAST = [2, 4, 3, 1]                                     # level 1 to 4: length of the last note
REST = 7


# --- one notice (gate, state, ships, level), counted from 0, in three kinds
def write_words(notice, rng, water=2, plain=False):
    g, s, c, l = notice
    parts = [[GATE[g], "gate", STATE[s][0 if plain else rng.integers(2)]],
             [SHIPS[c], "ships"], ["water", WATER[water][l * water // 4]]]
    order = range(3) if plain else rng.permutation(3)
    return [word for i in order for word in parts[i]]


def draw_board(notice, rng):
    g, s, c, l = notice
    board = np.zeros((6, 8), int)
    y, x = (0 if g < 2 else 2), (0 if g in (0, 3) else 3) + rng.integers(2)
    board[y:y + 2, x:x + 2] = np.reshape(MARK[s], (2, 2))
    for place in rng.choice(12, c + 1, replace=False):
        board[4 + place // 6, place % 6] = 1
    board[5 - l:, 7] = 3
    return board.ravel().tolist()


def play_horn(notice, rng, start=None):
    g, s, c, l = notice
    k = rng.integers(3) if start is None else start      # the whole call may start higher
    return [int(p) for p in [*(p + k for p in OPENING[g]), REST, *(p + k for p in MIDDLE[s]), REST,
                             *[k + 3, REST] * (c + 1), *[k + 4] * LAST[l]]]


# --- the reader: from any kind back to the details; None when it is no proper notice
def read_words(line, water=2):
    line = list(line)
    found = [[i for word in line for i, names in enumerate(group) if word in names]
             for group in ([[w] for w in GATE], STATE, [[w] for w in SHIPS], [[w] for w in WATER[water]])]
    fixed = all(line.count(word) == 1 for word in ("gate", "ships", "water"))
    return tuple(f[0] for f in found) if len(line) == 7 and fixed and all(len(f) == 1 for f in found) else None


BOARD_MARKS = {}
for g, s, shift in itertools.product(range(4), range(3), range(2)):
    empty = np.zeros((4, 8), int)
    empty[(0 if g < 2 else 2):, (0 if g in (0, 3) else 3) + shift:][:2, :2] = np.reshape(MARK[s], (2, 2))
    BOARD_MARKS[tuple(empty[:, :7].ravel())] = (g, s)


def read_board(codes):
    if len(codes) != 48:
        return None
    board = np.reshape(codes, (6, 8))
    mark, water = BOARD_MARKS.get(tuple(board[:4, :7].ravel())), int((board[:, 7] == 3).sum())
    dots, column = int((board[4:, :6] == 1).sum()), [0] * (6 - water) + [3] * water
    clean = set(board[4:, :6].ravel()) <= {0, 1} and not board[4:, 6].any() and board[:, 7].tolist() == column
    return (*mark, dots - 1, water - 1) if mark and clean and 1 <= dots <= 4 and 1 <= water <= 4 else None


NOTICES = list(itertools.product(range(4), range(3), range(4), range(4)))
CALLS = {tuple(play_horn(n, None, k)): n for n in NOTICES for k in range(3)}
read_horn = lambda codes: CALLS.get(tuple(codes))

# --- the split goes by gate + state + ships, always with all four levels
TRIPLES = list(itertools.product(range(4), range(3), range(4)))
TEST = [t for t in TRIPLES if sum(t) % 4 == 0]


def pick(pool, size, seed, fits):
    """First balanced draw. `fits` sees the counts of each value and the triples left over."""
    rng = np.random.default_rng(seed)
    while True:
        chosen = [pool[i] for i in sorted(rng.choice(len(pool), size, replace=False))]
        counts = [[sum(t[d] == v for t in chosen) for v in range(k)] for d, k in enumerate((4, 3, 4))]
        if fits(counts, [t for t in pool if t not in chosen]):
            return chosen


all_pairs = lambda left: all(len({(t[a], t[b]) for t in left}) == n for a, b, n in ((0, 1, 12), (0, 2, 16), (1, 2, 12)))
REST_OF = [t for t in TRIPLES if t not in TEST]
CHECK = pick(REST_OF, 6, 1, lambda n, left: max(n[0] + n[2]) == 2 and min(n[0] + n[2]) == 1 and n[1] == [2, 2, 2] and all_pairs(left))
TRAIN = [t for t in REST_OF if t not in CHECK]
DIRECT = pick(TRAIN, 8, 2, lambda n, left: n[0] == n[2] == [2] * 4 and min(n[1]) == 2)
notices = lambda triples: [(*t, level) for t in triples for level in range(4)]


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    assert not set(TEST) & set(CHECK) and not (set(TEST) | set(CHECK)) & (set(TRAIN) | set(DIRECT)) and set(DIRECT) <= set(TRAIN)
    lines = {read_words(write_words(n, rng)) for n in NOTICES}
    print(f"{len(NOTICES)} notices, {len(lines)} different meanings in words: "
          f"{math.log2(len(NOTICES)):.2f} bits against {math.log2(len(lines)):.2f}")
    wrong = sum(read_words(write_words(n, rng)) != (*n[:3], n[3] // 2) or read_words(write_words(n, rng, 4), 4) != n
                or read_board(draw_board(n, rng)) != n or read_horn(play_horn(n, rng)) != n
                for n in NOTICES for _ in range(10))
    print(f"reader: {wrong} wrong in {len(NOTICES) * 10} rounds; {len(CALLS)} horn calls, each with one meaning")
    size = [np.mean([len(make(n, rng)) for n in NOTICES for _ in range(10)]) for make in (write_words, draw_board, play_horn)]
    print("codes per form, mean: words %.0f, board %.0f, horn %.1f" % tuple(size))
    print("share of all codes, equal numbers of each: " + ", ".join(f"{100 * s / sum(size):.1f}%" for s in size))
    for name, part in (("training", TRAIN), ("of these with direct pairs", DIRECT), ("checking", CHECK), ("test", TEST)):
        counts = [[sum(t[d] == v for t in part) for v in range(k)] for d, k in enumerate((4, 3, 4))]
        print(f"{name}: {len(part)} triples, {4 * len(part)} notices; gates {counts[0]}, states {counts[1]}, ships {counts[2]}")
    example = (0, 0, 1, 2)
    print("\nnorth gate, open, two ships, water level 3")
    print("words:", " ".join(write_words(example, rng)))
    print("horn: ", " ".join("-" if p == REST else str(p) for p in play_horn(example, rng)))
    print("board:")
    for row in np.reshape(draw_board(example, rng), (6, 8)):
        print("  " + " ".join(".o#~"[v] for v in row))

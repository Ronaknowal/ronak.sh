"""Drawings of 16 x 16 cells with invented notes, and tests for giveaways. Everything is made by this file."""
import itertools
import numpy as np

SHAPES = {
    "tree":   ["..#..", ".###.", "#####", "#####", "..#..", "..#.."],
    "waves":  [".##..##", "#..##..", ".#...#.", "", ".##..##", "#..##.."],
    "flower": ["#.#.#", ".###.", "#####", ".###.", "..#..", "..#.."],
    "crate":  ["#####", "#...#", "#...#", "#...#", "#####"],
    "hammer": ["#####", "#####", "..#..", "..#..", "..#..", "..#..", ".##.."],
    "gear":   ["#.#.#", ".###.", "##.##", ".###.", "#.#.#"],
}
SIGNS = list(SHAPES)                                 # 0-2 outdoors, 3-5 workshop
PLACES = ["outdoors", "workshop"]
NOUNS = ["bat", "crane", "mouse", "seal"]            # each is an animal and a made thing
CLAIMS = ["is asleep", "is hungry", "is breathing", "was built", "was repaired", "was manufactured"]
CORNERS = ["top left", "top right", "bottom left", "bottom right"]
KINDS = ["Same", "Add up", "Flip", "Look up"]
ANSWERS = [["alive", "made"], [f"{n}, {s}" for n in NOUNS for s in ("animal", "made thing")],
           ["fits", "does not fit"], SIGNS]
OFFSET = [0, 2, 10, 12]                              # where each kind's answers start among 18 scores
WORDS = NOUNS + CLAIMS + CORNERS + ["a", "corner", ".", "?"]
NEW_PAIRS = [(0, 0), (1, 1), (2, 2), (3, 0), (0, 4), (1, 5), (2, 3), (3, 4)]   # noun, claim: only in the test
KNOWN_PAIRS = [p for p in itertools.product(range(4), range(6)) if p not in NEW_PAIRS]


def bitmap(rows):
    width = max(map(len, rows))
    return np.array([[c == "#" for c in row.ljust(width, ".")] for row in rows], float)


SHAPES = {name: bitmap(rows) for name, rows in SHAPES.items()}


def split_layouts():
    """162 layouts: a place and one of its three signs in each corner. Whole groups of nine go to one part."""
    groups = {}
    for place, signs in itertools.product((0, 1), itertools.product(range(3), repeat=4)):
        a, b, c, d = signs
        groups.setdefault((place, (a + b + c) % 3, (b + 2 * c + d) % 3), []).append((place, *signs))
    rng, parts = np.random.default_rng(900), {"train": [], "validation": [], "test": []}
    for place in (0, 1):
        keys = [k for k in groups if k[0] == place]
        for i, j in enumerate(rng.permutation(9)):
            parts["train" if i < 6 else "validation" if i < 7 else "test"] += groups[keys[j]]
    return {name: np.array(rows) for name, rows in parts.items()}


def draw(layout, rng):
    """One drawing. Position, background, contrast and noise are drawn apart from the place."""
    place, *signs = layout
    clean = np.zeros((16, 16))
    for corner, sign in enumerate(signs):
        shape = SHAPES[SIGNS[3 * place + sign]]
        h, w = shape.shape
        top = 8 * (corner // 2) + rng.integers(0, 9 - h)
        left = 8 * (corner % 2) + rng.integers(0, 9 - w)
        clean[top:top + h, left:left + w] = shape
    background, contrast, noise = rng.uniform(0, .2), rng.uniform(.6, 1), rng.uniform(.05, .15)
    return background + contrast * clean + rng.normal(0, noise, (16, 16)), clean


def make(part, per_layout, seed):
    """All four kinds. Inside every layout the answers, corners and nouns are balanced."""
    rng, layouts, rows = np.random.default_rng(seed), split_layouts()[part], []
    word = WORDS.index
    for kind in range(4):
        for index, layout in enumerate(layouts):
            place = layout[0]
            for i in range(per_layout):
                pairs = NEW_PAIRS if part == "test" and i % 4 >= 2 else KNOWN_PAIRS
                pair, new = (-1, -1), False
                if kind in (0, 2):
                    made = place if kind == 0 else i % 2          # Same always agrees; Flip agrees half the time
                    choices = [p for p in pairs if (p[1] >= 3) == made]
                    pair = choices[rng.integers(len(choices))]
                    new = pairs is NEW_PAIRS
                    note = [word(NOUNS[pair[0]]), word(CLAIMS[pair[1]]), word(".")]
                    answer = made if kind == 0 else int(made != place)
                elif kind == 1:
                    noun = i % 4
                    note, answer = [word("a"), word(NOUNS[noun]), word(".")], 2 * noun + place
                    pair = (noun, -1)
                else:
                    corner = i % 4
                    note, answer = [word(CORNERS[corner]), word("corner"), word("?")], 3 * place + layout[1 + corner]
                    pair = (-1, corner)
                rows.append((kind, index, place, *layout[1:], *note, *pair, new, answer, draw(layout, rng)[0]))
    order = rng.permutation(len(rows))
    rows = [rows[i] for i in order]
    return {"kind": np.array([r[0] for r in rows]), "layout": np.array([r[1] for r in rows]),
            "place": np.array([r[2] for r in rows]), "signs": np.array([r[3:7] for r in rows]),
            "note": np.array([r[7:10] for r in rows]), "noun": np.array([r[10] for r in rows]),
            "claim": np.array([r[11] for r in rows]), "new": np.array([r[12] for r in rows], bool),
            "answer": np.array([r[13] for r in rows]), "drawing": np.stack([r[14] for r in rows]).astype(np.float32)}


def simple_quantities(drawings):
    """Measurements that should not tell the place, and some that belong to the look of the signs."""
    y, x = np.mgrid[:16, :16]
    dark = drawings > np.median(drawings, (1, 2), keepdims=True) + .3
    ink = np.maximum(dark.sum((1, 2)), 1)
    return {"mean brightness": drawings.mean((1, 2)), "spread": drawings.std((1, 2)),
            "brightest cell": drawings.max((1, 2)), "darkest cell": drawings.min((1, 2)),
            "cells well above the middle": ink,
            "height of their centre": (dark * y).sum((1, 2)) / ink, "side of their centre": (dark * x).sum((1, 2)) / ink,
            "changes up and down": np.abs(np.diff(drawings, axis=1)).mean((1, 2)),
            "changes sideways": np.abs(np.diff(drawings, axis=2)).mean((1, 2))}


def best_cut(value, truth, new_value, new_truth):
    best = (0, 0, 1)
    for cut in np.quantile(value, np.linspace(0, 1, 41)):
        for side in (1, -1):
            best = max(best, (((side * value > side * cut) == truth).mean(), cut, side))
    return ((best[2] * new_value > best[2] * best[1]) == new_truth).mean()


if __name__ == "__main__":
    parts = split_layouts()
    print("cells per sign:", {name: int(s.sum()) for name, s in SHAPES.items()})
    for name, rows in parts.items():
        even = {tuple(np.bincount(rows[rows[:, 0] == p][:, 1 + c], minlength=3)) for p in (0, 1) for c in range(4)}
        print(f"{name}: {len(rows)} layouts; every sign stands in every corner equally often: {len(even) == 1 and len(set(next(iter(even)))) == 1}")
    shared = {tuple(r) for r in parts["train"]} & {tuple(r) for r in parts["test"]}
    print("layouts in both training and test:", len(shared))
    train, test = make("train", 72, 11), make("test", 56, 13)
    print("examples per kind:", np.bincount(train["kind"]).tolist(), np.bincount(test["kind"]).tolist())
    print("\ncan one simple measurement tell the place? right answers in the test, guessing gives 50.0")
    a, b = simple_quantities(train["drawing"]), simple_quantities(test["drawing"])
    for name in a:
        print(f"  {name:28s}{100 * best_cut(a[name], train['place'] == 1, b[name], test['place'] == 1):5.1f}")
    means = np.stack([train["drawing"][train["place"] == p].mean(0) for p in (0, 1)])
    near = ((test["drawing"][:, None] - means) ** 2).sum((2, 3)).argmin(1)
    print(f"  {'nearer mean drawing':28s}{100 * (near == test['place']).mean():5.1f}")
    flip = test["kind"] == 2
    print("\nFlip: share of 'fits' for every claim and place, and the smallest and largest for a noun")
    print("  ", sorted({round(float((test["answer"][flip & (test["claim"] == c)] == 0).mean()), 2) for c in range(6)}),
          sorted({round(float((test["answer"][flip & (test["place"] == p)] == 0).mean()), 2) for p in (0, 1)}),
          [round(float(f((test["answer"][flip & (test["noun"] == n)] == 0).mean() for n in range(4))), 2) for f in (min, max)])

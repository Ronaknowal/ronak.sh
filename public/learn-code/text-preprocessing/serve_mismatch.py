"""Train with one recipe, serve with another. What does the model lose?

Four recipes, five separate draws of 20,000 pool rows, scored on the 15,001 comparison rows.
C is 10 everywhere: one model per recipe and draw, used unchanged for every serving recipe.
"""
import time

import numpy as np

from agnews import N_TRAIN, WORK, group_ids, interval, load_rows, split_rows
from cleaning_ablation import count_words, right, train
from text_rules import RECIPES

NAMES = ("words, case kept", "lower-case words", "repair", "all steps")
DRAWS, SIZE = 5, 20_000

if __name__ == "__main__":
    started = time.time()
    text, label = load_rows()
    text, label = text[:N_TRAIN], label[:N_TRAIN]      # the test rows are not used here
    group = group_ids()
    side = split_rows(group)
    rows = side["compare"]
    order = np.random.default_rng(0).permutation(side["pool"])

    # One shared table of counts: a block of rows for each recipe, then the same with capitals.
    blocks = [(name, form) for form in ("as is", "UPPER") for name in NAMES]
    scored = set(rows.tolist())

    def token_lists():
        for name, form in blocks:
            for r, t in enumerate(text):
                if form == "as is":
                    yield RECIPES[name](t)
                else:
                    yield RECIPES[name](t.upper()) if r in scored else []

    counts = count_words(token_lists())
    at = {block: counts[i * len(text):(i + 1) * len(text)] for i, block in enumerate(blocks)}

    correct = {}
    for name in NAMES:
        models = [train(at[name, "as is"], label, order[d * SIZE:(d + 1) * SIZE], 10) for d in range(DRAWS)]
        for served in NAMES:
            correct[name, served] = np.stack([right(m, at[served, "as is"], label, rows) for m in models])
        correct[name, "UPPER"] = np.stack([right(m, at[name, "UPPER"], label, rows) for m in models])

    print("accuracy; rows = recipe used in training, columns = recipe used when serving")
    print(f"{'':20s}" + "".join(f"{s:>19s}" for s in NAMES))
    for name in NAMES:
        print(f"{name:20s}" + "".join(f"{100 * correct[name, s].mean():19.2f}" for s in NAMES))
    print("\nchange from the matched cell of the same row, in points [95% interval]")
    for name in NAMES:
        for served in (*NAMES, "UPPER"):
            if served != name:
                gain = correct[name, served].astype(float) - correct[name, name]
                m, low, high = interval(gain, group[rows])
                what = "same code, input typed in capitals" if served == "UPPER" else f"served with {served}"
                print(f"  trained {name:18s} {what:36s} {m:+6.2f} [{low:+.2f}, {high:+.2f}]")
    np.savez(WORK / "mismatch.npz", **{f"{a}|{b}": v for (a, b), v in correct.items()})
    print(f"seconds: {time.time() - started:.0f}")

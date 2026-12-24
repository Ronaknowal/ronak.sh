"""Ask the cue-word list the test questions and save its answers (cues.npz). It checks itself on the training wordings first."""
import re
import sys

import numpy as np

import cue_words as C
import questions as Q
import worlds as W


def answer(row):
    """Seven answers, 0 or 1, for one question: does the first span stand in this relation to the second?"""
    swapped, names = row.get("swapped", False), dict(row["extra"])
    names["{A}"], names["{B}"] = (row["first"], row["second"])
    text, at = "", {}
    for piece in re.split(r"(\{\w\})", row["wording"]["text"]):
        if piece in ("{A}", "{B}"):
            at[piece] = (len(text), len(text) + len(names[piece]))
        text += names.get(piece, piece)
    a, b, types = at["{A}"], at["{B}"], row["wording"]["types"]
    if swapped:
        a, b, types = b, a, types[::-1]
    found = C.relation(text, a, b, *types)
    return [float(r == found) for r in W.RELATIONS]


def check(part):
    """Each wording once, with one pair of names."""
    rows = [dict(first="Mira Holt" if w["types"][0] == "person" else "Veldora", second="Ostrel" if w["types"][1] == "city" else "Brimstead", extra=Q.PAIRS["extra"], wording=w)
            for w in W.load_wordings() if w["part"] == part]
    p = np.array([answer(r) for r in rows])
    y = np.array([[r in x["wording"]["labels"] for r in W.RELATIONS] for x in rows])
    right, given, stated = Q.count(p, y, 0.5).sum(0)
    print(f"{part}: {len(rows)} wordings, right {right:.0f}, given {given:.0f}, stated {stated:.0f}, F1 {2 * right / (given + stated):.3f}")


if __name__ == "__main__":
    check("train")
    check("dev")
    if "test" in sys.argv:
        np.savez_compressed(Q.RUNS / "cues.npz", test=np.array([answer(r) for r in Q.test_questions()]))
        print("saved", Q.RUNS / "cues.npz")

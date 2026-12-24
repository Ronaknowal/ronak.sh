"""Who spoke when: diarization error rate (DER) and Jaccard error rate (JER) from exact times.

score(truth, output, tolerance=0, count_overlap=True)
truth and output are lists of (start, end, name) in seconds. Names are matched one to one,
once for the whole recording, on the time that is left after the tolerance is cut out.
"""
import math
import numpy as np
from scipy.optimize import linear_sum_assignment


def check(rows, what):
    good = []
    for row in rows:
        try:
            a, b, name = row
            a, b = float(a), float(b)
        except (TypeError, ValueError):
            raise ValueError(f"{what}: each row must be (start, end, name), not {row!r}") from None
        if not (math.isfinite(a) and math.isfinite(b)) or a < 0 or b <= a:
            raise ValueError(f"{what}: a stretch must have 0 <= start < end, not {row!r}")
        if name is None or isinstance(name, float) or str(name).strip() == "":
            raise ValueError(f"{what}: a stretch needs a name, not {row!r}")
        good.append((a, b, str(name)))
    return good


def activity(rows, names, middle):
    """Yes or no for every small interval and every name."""
    on = np.zeros((len(middle), len(names)), bool)
    for a, b, name in rows:
        on[(middle > a) & (middle < b), names.index(name)] = True
    return on


def score(truth, output, tolerance=0., count_overlap=True):
    truth, output = check(truth, "truth"), check(output, "output")
    if not truth:
        raise ValueError("truth is empty: without true speech there is nothing to divide by")
    if not math.isfinite(tolerance) or tolerance < 0:
        raise ValueError("tolerance must be a number of seconds, 0 or more")
    edges = {t for a, b, _ in truth + output for t in (a, b)}
    borders = {t for a, b, _ in truth for t in (a, b)}
    if tolerance:
        edges |= {t + s for t in borders for s in (-tolerance, tolerance)}
    edges = np.array(sorted({round(t, 6) for t in edges}))         # microseconds: no slivers from rounding
    length, middle = np.diff(edges), (edges[1:] + edges[:-1]) / 2
    true_names, out_names = sorted({n for *_, n in truth}), sorted({n for *_, n in output})
    t, o = activity(truth, true_names, middle), activity(output, out_names, middle)
    keep = np.ones(len(length), bool)
    if tolerance:
        for x in borders:
            keep &= ~((middle > x - tolerance) & (middle < x + tolerance))
    if not count_overlap:
        keep &= t.sum(1) < 2
    length = length * keep
    shared = (t * length[:, None]).T @ o                       # seconds each pair of names shares
    rows, columns = linear_sum_assignment(-shared) if out_names else ([], [])
    pairs = {i: j for i, j in zip(rows, columns) if shared[i, j] > 0}
    right = sum((t[:, i] & o[:, j]).astype(int) for i, j in pairs.items()) if pairs else 0
    nt, no = t.sum(1), o.sum(1)
    speech = float(nt @ length)
    if speech < 1e-6:
        raise ValueError("no true speech is left after the tolerance and overlap rules")
    parts = dict(missed=np.maximum(nt - no, 0) @ length, false=np.maximum(no - nt, 0) @ length,
                 confused=(np.minimum(nt, no) - right) @ length)
    parts = {k: float(v) for k, v in parts.items()}
    each = {}
    for i, name in enumerate(true_names):
        either = t[:, i] | o[:, pairs[i]] if i in pairs else t[:, i]
        if either @ length > 0:
            each[name] = 1 - (float(shared[i, pairs[i]] / (either @ length)) if i in pairs else 0.)
    return dict(parts, speech=speech, der=sum(parts.values()) / speech, jer=float(np.mean(list(each.values()))),
                each=each, names={true_names[i]: out_names[j] for i, j in pairs.items()})


TEN_SECONDS = ([(0, 4, "A"), (3.5, 7, "B"), (8, 10, "A")],
               [(0, 3.5, 1), (3.5, 6, 2), (6, 7, 1), (8, 10.5, 1)])

HAND_CASES = [
    ("only the names are exchanged", [(0, 4, "A"), (4, 8, "B")], [(0, 4, "B"), (4, 8, "A")], 0),
    ("the longest match first would fail", [(0, 4, "A"), (4, 13, "B")], [(0, 9, 1), (9, 13, 2)], 5 / 13),
    ("a second output voice over one speaker", [(0, 4, "A")], [(0, 4, 1), (1, 3, 2)], .5),
    ("touching stretches of one speaker", [(0, 2, "A"), (2, 4, "A"), (5, 6, "B")], [(0, 4, 1), (5, 6, 2)], 0),
    ("three speakers, two output voices", [(0, 2, "A"), (1, 4, "B"), (3, 6, "C")], [(0, 2, 1), (2, 6, 2)], 3 / 8),
    ("no output at all", [(0, 4, "A")], [], 1),
]


def percent(x):
    return f"{100 * x:5.1f}%"


if __name__ == "__main__":
    print("Hand cases                                  DER   expected")
    for title, truth, output, expected in HAND_CASES:
        got = score(truth, output)["der"]
        assert abs(got - expected) < 1e-9, title
        print(f"{title:40s} {percent(got)}   {percent(expected)}")
    print("\nTen seconds, one output, three rules     missed  false  confused  speaker time   DER    JER")
    for title, tolerance, overlap in (("everything counts", 0, True), ("overlap left out", 0, False),
                                      ("0.25 s around each true edge left out", .25, True)):
        s = score(*TEN_SECONDS, tolerance, overlap)
        print(f"{title:40s} {s['missed']:5.2f}  {s['false']:5.2f}  {s['confused']:7.2f}  {s['speech']:10.1f} s  {percent(s['der'])} {percent(s['jer'])}")
    quiet = [(0, 50, "A"), (50, 95, "B"), (95, 100, "C")]
    s = score(quiet, [(0, 50, 1), (50, 100, 2)])
    print("\nThe quiet member is merged into B: DER", percent(s["der"]), " JER", percent(s["jer"]))
    print("Error by member:", {k: round(v, 3) for k, v in s["each"].items()})
    for bad in ([], [(3, 2, "A")], [(0, float("nan"), "A")], [(0, 1, None)], ["A"]):
        try:
            score(bad, [(0, 1, 1)])
            print("accepted a bad input!")
        except ValueError as problem:
            print("refused:", problem)

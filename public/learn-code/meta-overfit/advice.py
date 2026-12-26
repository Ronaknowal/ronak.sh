"""See it beforehand: hold whole past scales out, fit a start and a trust, read the trust.

Everything here uses past scales only. The last column of the printout, the miss
on new scales, is known only because the world is invented.
python -B advice.py"""
import numpy as np
from scales import LEFTOVER, RIDGE, make_world, noise_of_line, own_line, squares, trust, typical_miss


def beforehand(look, photos):
    """look: scales x numbers. photos: scales x packets x repeats, in grams of error.
    Returns {rule: (held-out miss, ridge strength, leftover variance)}."""
    line = own_line(photos.mean(2))                       # every scale's line from all its photos
    example, judge = own_line(photos[:, :, 0]), own_line(photos[:, :, 1:].mean(2))
    v = noise_of_line(photos)                             # how unsure a line from three photos is
    fold = np.arange(len(look)) % 5                       # whole scales, never single photos
    score = {}
    for ridge in RIDGE + [np.inf]:
        start = np.zeros_like(line)
        for k in range(5):
            known, held = fold != k, fold == k            # the start never sees the scales it is judged on
            mean, centre = line[known].mean(0), look[known].mean(0)
            start[held] = mean
            if np.isfinite(ridge):
                c = look[known] - centre
                weights = np.linalg.solve(c.T @ c + ridge * np.eye(c.shape[1]), c.T @ (line[known] - mean))
                start[held] += (look[held] - centre) @ weights
        for left in LEFTOVER:
            score[ridge, left] = typical_miss(start + trust(left, v) * (example - start), judge)
    pick = lambda keys: min((score[k], *k) for k in keys)
    plain, free = [np.inf], RIDGE
    return {"average": pick([(np.inf, 0)]), "examples alone": pick([(np.inf, np.inf)]),
            "pull": pick([(r, t) for r in plain for t in LEFTOVER]),
            "look alone": pick([(r, 0) for r in free]),
            "look + trust": pick([(r, t) for r in free for t in LEFTOVER])}, v


def new_miss(w, look, new_look, ridge, left, v):
    """Fit on all past scales with the chosen settings, then answer the new scales."""
    line = own_line(w["photos"].mean(2))
    mean, centre = line.mean(0), look.mean(0)
    start = np.repeat(mean[None], len(new_look), 0)
    if np.isfinite(ridge):
        c = look - centre
        start = start + (new_look - centre) @ np.linalg.solve(c.T @ c + ridge * np.eye(c.shape[1]), c.T @ (line - mean))
    return typical_miss(start + trust(left, v) * (own_line(w["new_examples"]) - start), w["new_line"])


if __name__ == "__main__":
    for name, share, past, curved in (("look tells nothing, 10 past scales", 0, 10, False), ("look tells nothing, 200", 0, 200, False),
                                      ("look tells everything, 10", 1, 10, False), ("look tells everything, 200", 1, 200, False),
                                      ("look tells everything along a curve, 200", 1, 200, True)):
        w = make_world(601, past, share, curved=curved)
        print(f"\n{name}\n  rule            held-out miss   on new scales")
        forms = {"": (w["look"], w["new_look"]), ", squares": (squares(w["look"]), squares(w["new_look"]))}
        results = {}
        for form, (look, new_look) in forms.items():
            rules, v = beforehand(look, w["photos"])
            for rule, (held, ridge, left) in rules.items():
                if form and "look" not in rule:
                    continue
                results[rule + form] = held, trust(left, v)
                print(f"  {rule + form:24s} {held:5.1f}        {new_miss(w, look, new_look, ridge, left, v):5.1f}")
        if past < 20:
            t = results["pull"][1]
            print(f"  fewer than 20 past scales: take the pull to the average; its trust is {t[0]:.2f} (zero), {t[1]:.2f} (stretch)")
            print("  -> use the examples; what the look tells cannot be judged yet")
            continue
        form = min(forms, key=lambda f: (round(results["look + trust" + f][0], 9), f))   # a tie goes to the straight form
        t = results["look + trust" + form][1]
        print(f"  take look + trust{form}; its trust is {t[0]:.2f} (zero), {t[1]:.2f} (stretch)")
        print("  ->", "a plain model is enough" if t[0] < 0.2 else "use the examples")

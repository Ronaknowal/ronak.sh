"""One input is gone, late or broken; or the two disagree."""
from math import exp, isfinite, log

import numpy as np
from sklearn.linear_model import LogisticRegression

from kitchen import BAD, GOOD, HERE, SEEDS, Model, commonest, line, make_clips


def state_of(samples, expected, age_seconds, oldest=1.0):
    """What arrived? 'fine', 'missing', 'late' or 'broken'. Decide this before any model runs."""
    if samples is None:
        return "missing"
    try:
        x = np.asarray(samples, dtype=float)
    except (TypeError, ValueError):
        return "broken"
    if x.size == 0:
        return "missing"
    if x.ndim != 1 or len(x) != expected or not np.isfinite(x).all() or x.min() == x.max():
        return "broken"  # wrong length, not a number, or one value repeated
    if isinstance(age_seconds, bool) or not isinstance(age_seconds, (int, float, np.integer, np.floating)) or not isfinite(age_seconds):
        return "broken"
    return "fine" if 0 <= age_seconds <= oldest else "late"


def evidence(reading, noise):
    """Log-odds that the reading came from 1 and not from 0."""
    return (reading - 0.5) / noise ** 2


def chance(total):
    return 1 / (1 + exp(-total))


def four_states(picture, sound, picture_noise, sound_noise, faults=0.02):
    """Chance of each (handle, water), when faults have a known share."""
    weight = {}
    for handle in (0, 1):
        for water in (0, 1):
            usual = (faults if handle != water else 1 - faults) / 2
            far = ((picture - handle) / picture_noise) ** 2 + ((sound - water) / sound_noise) ** 2
            weight[handle, water] = usual * exp(-far / 2)
    total = sum(weight.values())
    return {state: w / total for state, w in weight.items()}


if __name__ == "__main__":
    print("Checks before the model:")
    good = np.sin(np.arange(100))
    broken = good.copy()
    broken[3] = np.nan
    for name, samples, age in [("a normal clip", good, 0.1), ("nothing arrived", None, 0.1), ("an empty list", [], 0.1), ("only zeros", np.zeros(100), 0.1),
                               ("half the samples", good[:50], 0.1), ("one value is not a number", broken, 0.1), ("text", "loud", 0.1),
                               ("a clip from 4 seconds ago", good, 4), ("a clip from the future", good, -2), ("age given as a NumPy number", good, np.int64(1))]:
        print(f"  {name:28s} {state_of(samples, 100, age)}")

    # ------------------------------------------------ the sound is missing
    fill, saved = {}, {}
    for seed in SEEDS:
        rng = np.random.default_rng([seed, 8])
        train, test = make_clips(rng, 2000, 0.02), make_clips(rng, 1000, 0.02)
        v, a, y = test["picture"], test["sound"], test["water"]
        both, alone = Model("both, added", train, "water"), Model("picture only", train, "water")
        # Trained for missing sound: half of the training sounds are removed and a flag says so.
        gone = rng.random(2000) < 0.5
        columns = lambda v, a, gone: np.c_[v, np.where(gone, 0, a), gone, gone * v]
        flagged = LogisticRegression(C=100, max_iter=2000).fit(columns(train["picture"], train["sound"], gone), train["water"])
        no, yes = np.zeros(1000, bool), np.ones(1000, bool)
        said = {"commonest answer": commonest(train["water"], 1000), "sound present": both.answer(v, a)}
        for value in (0, 0.25, 0.5, 0.75, 1):
            said[f"missing, {value} in its place"] = both.answer(v, np.full(1000, value))
        said["missing, training mean"] = both.answer(v, np.full(1000, train["sound"].mean()))
        said["missing, sound of another clip"] = both.answer(v, rng.permutation(a))
        said["missing, picture model"] = alone.answer(v, a)
        said["missing, trained with a flag"] = flagged.predict(columns(v, a, yes))
        said["present, trained with a flag"] = flagged.predict(columns(v, a, no))
        for name, answers in said.items():
            fill.setdefault(name, []).append((answers == y).mean())
            saved.setdefault("fill " + name, []).append(answers.astype(np.uint8))
        saved.setdefault("fill truth", []).append(y.astype(np.uint8))
        zero = said["missing, 0 in its place"]
        fill.setdefault("  0: running water noticed", []).append(zero[y == 1].mean())
    print("\nIs the water running? Share of right answers, 20 draws")
    for name, rows in fill.items():
        print(line(name, rows))

    # ------------------------------------------------ the two disagree
    print("\nBy hand: picture 0.8, sound 0.1")
    for name, noise in [("light", GOOD), ("dark", BAD)]:
        p, s = evidence(0.8, noise), evidence(0.1, GOOD)
        print(f"  {name:5s} evidence {p:+.2f} and {s:+.2f}, sum {p + s:+.2f}, chance that water runs {100 * chance(p + s):.0f}%")
    states = four_states(0.8, 0.1, GOOD, GOOD)
    print("  with 2% faults:", ", ".join(f"handle {h} water {w} {100 * c:.2f}%" for (h, w), c in states.items()))
    print(f"  a power cut: both read 0, sum {2 * evidence(0, GOOD):+.2f}, chance {100 * chance(2 * evidence(0, GOOD)):.2f}%")

    print("\nNo faults here, so the two should agree. Noise estimated from 50 checked clips in each condition.")
    limit, results = log(9), {}
    names = {"light, quiet": (GOOD, GOOD), "dark, quiet": (BAD, GOOD), "light, fan": (GOOD, BAD), "dark, fan": (BAD, BAD)}
    for number, (name, (pn, sn)) in enumerate(names.items()):
        for seed in SEEDS:
            rng = np.random.default_rng([seed, 9, number])
            checked, test = make_clips(rng, 50, 0, pn, sn), make_clips(rng, 1000, 0, pn, sn)
            est_p = np.sqrt(np.mean((checked["picture"] - checked["handle"]) ** 2))
            est_s = np.sqrt(np.mean((checked["sound"] - checked["water"]) ** 2))
            v, a, y = test["picture"], test["sound"], test["water"]
            fixed = evidence(v, GOOD) + evidence(a, GOOD)
            learned = evidence(v, est_p) + evidence(a, est_s)
            known = evidence(v, pn) + evidence(a, sn)
            ok = lambda s: ((s > 0) == y).mean()
            sure = np.abs(learned) > limit
            clash = (v > 0.5) != (a > 0.5)
            row = {"commonest answer": (commonest(checked["water"], 1000) == y).mean(), "picture alone": ok(evidence(v, 1)), "sound alone": ok(evidence(a, 1)), "same trust everywhere": ok(fixed),
                   "trust from checked clips": ok(learned), "trust from the true noise": ok(known), "the two disagree": clash.mean(),
                   "passed to a person": 1 - sure.mean(), "right when it answers": ((learned > 0) == y)[sure].mean(),
                   "gain of learned trust": ok(learned) - ok(fixed)}
            # With the same 50 clips: keep only the input that looked less noisy.
            single = ok(evidence(v, 1)) if est_p < est_s else ok(evidence(a, 1))
            row["better single input"] = single
            row["trust minus single input"] = ok(learned) - single
            for key, value in row.items():
                results.setdefault((name, key), []).append(value)
            for key, values in [("picture", v), ("sound", a)]:
                saved.setdefault(f"{name} {key}", []).append(values.astype(np.float32))
            saved.setdefault(f"{name} truth", []).append(y.astype(np.uint8))
            saved.setdefault(f"{name} estimated noise", []).append(np.array([est_p, est_s]))
        print(name)
        for key in row:
            print(line("  " + key, results[name, key]))
        print(f"  trust ahead of the single input in {(np.array(results[name, 'trust minus single input']) > 0).sum()} of 20 draws")
    parts = [(0.85, "light, quiet"), (0.05, "dark, quiet"), (0.05, "light, fan"), (0.05, "dark, fan")]
    for rule in ("same trust everywhere", "trust from checked clips"):
        print(line(f"85, 5, 5, 5 mixed: {rule[:14]}", sum(w * np.array(results[name, rule]) for w, name in parts)))
    np.savez_compressed(HERE / "missing_answers.npz", **{k.replace(" ", "_").replace(",", ""): np.array(v) for k, v in saved.items()})

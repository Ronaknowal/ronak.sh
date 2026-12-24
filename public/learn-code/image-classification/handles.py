"""Validation mugs whose handle does not stick out of the outline: can it still be seen, and what do the models say?

Each picture is drawn twice with the same random numbers, with and without its handle, and the changed pixels are
counted. This check was made after the test set had been scored, to understand its errors."""
import numpy as np

import choices
from features import load_features
from probe import probe
from shelf import WORK, draw, load, new_object, new_session


def handle_pixels(v, row):
    """How many pixels change when the handle of this mug is left out."""
    code = v["object"][row]
    g = np.random.default_rng([201, 0, code])                       # the seed of this validation mug (kind 0)
    mug, session = new_object("mug", g), new_session(g, "validation")
    for _ in range(np.flatnonzero(v["object"] == code).tolist().index(row) + 1):
        twin = np.random.default_rng()
        twin.bit_generator.state = g.bit_generator.state
        with_handle, _ = draw(mug, session, g)
        without, _ = draw(dict(mug, kind="tumbler"), session, twin)
    assert (with_handle == v["x"][row]).all()
    return int((np.abs(with_handle.astype(int) - without).max(2) > 12).sum())


if __name__ == "__main__":
    v, t, f = load("validation"), load("train-A"), np.load(WORK / "final.npz")
    says = {"probe": [probe(load_features("train-A"), t["y"], choices.C).predict(load_features("validation"))],
            "small network, seeds 0-4": [f[f"A|{s}|{choices.POLICY}|validation"].argmax(1) for s in range(5)]}
    flat = np.flatnonzero((v["y"] == 0) & (v["handle"] < 1))
    pixels = np.array([handle_pixels(v, r) for r in flat])
    out = np.flatnonzero((v["y"] == 0) & (v["handle"] >= 1))
    print("validation pictures, training set A: share called 'mug'")
    print(f"  {'':46} pictures   " + "   ".join(says))
    for name, rows in [("handle sticks out by 1 pixel or more", out), ("does not, but shows in front of the body", flat[pixels > 5]),
                       ("does not, and at most 5 pixels show it", flat[pixels <= 5]), ("tumblers", np.flatnonzero(v["y"] == 1))]:
        print(f"  {name:46} {len(rows):5d}      " + "   ".join(" ".join(f"{(a[rows] == 0).mean():.2f}" for a in s) for s in says.values()))

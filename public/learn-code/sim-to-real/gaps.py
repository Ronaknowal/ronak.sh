"""Change one thing at a time and see which hand rule notices. No sensor noise unless stated."""
import numpy as np

from slide import draw_starts, good_trays, play, step_rule

STARTS = np.concatenate([np.linspace(8, 30, 100), -np.linspace(8, 30, 100)])
DRAWING = dict(strength=1.0, delay=0, lag=0.05, stick=0.0)
CHANGES = [
    ("nothing changed", {}), ("mass x 2", dict(lag=0.1)), ("mass x 4", dict(lag=0.2)),
    ("motor x 2", dict(strength=2.0)), ("motor x 0.5", dict(strength=0.5)),
    ("grease x 2", dict(strength=0.5, lag=0.025)),
    ("one step late", dict(delay=1)), ("two steps late", dict(delay=2)), ("three steps late", dict(delay=3)),
    ("sensor noise 0.5 cm", dict(noise=0.5)), ("push limit at half", dict(push_limit=0.5)),
    ("sticking, 5% of full force", dict(stick=0.05)),
    ("two steps late and motor x 2", dict(delay=2, strength=2.0)),
    ("one step late and mass x 4", dict(delay=1, lag=0.2)),
]


def try_rule(step_share, change):
    change = dict(change)
    noise, push_limit = change.pop("noise", 0.0), change.pop("push_limit", 1.0)
    machine = {k: np.full(len(STARTS), v) for k, v in {**DRAWING, **change}.items()}
    rule = step_rule(step_share)
    # pushes above the push limit have no extra effect
    path, _ = play(lambda t, look: np.clip(rule(t, look), -push_limit, push_limit), machine, STARTS,
                   np.random.default_rng(7), noise=noise)
    return good_trays(path).mean(), np.abs(path).mean(), path


if __name__ == "__main__":
    print("good trays / mean distance in cm          fast rule 0.8    middle 0.4       slow 0.15")
    for name, change in CHANGES:
        cells = [try_rule(k, change)[:2] for k in (0.8, 0.4, 0.15)]
        print(f"{name:38s}" + "".join(f"  {g:5.0%} /{d:6.2f}  " for g, d in cells))

    print("\nThe opening: fast rule, one step late, one tray that starts 20 cm away")
    one = {k: np.array([v]) for k, v in {**DRAWING, "delay": 1}.items()}
    path, _ = play(step_rule(0.8), one, np.array([20.0]), np.random.default_rng(0), noise=0.0, steps=200)
    print("  distance every 0.1 s:", " ".join(f"{x:.1f}" for x in path[:41, 0]))
    settled = np.flatnonzero(np.abs(path[:, 0]) >= 1).max() + 1
    print(f"  inside 1 cm for good after {settled / 10:.1f} s; the icing comes after 4 s")
    print(f"  still within 1 cm at the moment of the icing: {(np.abs(try_rule(0.8, dict(delay=1))[2][-1]) < 1).mean():.0%} of 200 trays, "
          "but none stood still for the last second")
    print(f"  the same rule and delay without lag time: {try_rule(0.8, dict(delay=1, lag=1e-6))[0]:.0%} good trays")

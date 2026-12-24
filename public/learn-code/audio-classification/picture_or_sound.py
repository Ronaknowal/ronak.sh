"""Move the picture and ask the trained network again. Which moves keep the sound's name?"""
import numpy as np

import sets
from network import listen, standardise, trained
from sounds import KINDS, SECONDS, log_mel, make_home, record

SEEDS = (0, 1, 2)


def one_sound(kind, home_number, onset=3.0):
    rng = np.random.default_rng([sets.SEED["A"], home_number])
    home = make_home(rng)
    begin = 400                                             # a stretch of background used nowhere else
    return log_mel(record(home, [(kind, begin + onset, begin + onset + 1.6, 5.0)], np.random.default_rng([home_number, 5]), begin, begin + SECONDS))


def move_rows(mel, up):
    """Move the picture up by `up` rows; the rows left empty repeat the edge row."""
    return mel[:, np.clip(np.arange(mel.shape[1]) - up, 0, mel.shape[1] - 1)]


moves = {"as it is": lambda m: m, "backwards in time": lambda m: m[::-1], "4 rows up": lambda m: move_rows(m, 4), "4 rows down": lambda m: move_rows(m, -4),
         "13 rows up": lambda m: move_rows(m, 13), "13 rows down": lambda m: move_rows(m, -13)}
homes = range(60, 90)
nets = [trained("A", "timed labels", seed) for seed in SEEDS]


def answers(tables):
    """The kind with the highest score, for every home and network."""
    out = []
    for net, mean, spread in nets:
        x = np.ascontiguousarray(standardise(np.stack(tables), mean, spread)[0])
        out += [KINDS[k] for k in listen(net, x, "timed labels")[1].argmax(1)]
    return out


print(f"One clear sound per clip, {len(homes)} test homes, {len(SEEDS)} networks. Share of answers, largest two.")
for kind in KINDS:
    clips = [one_sound(kind, h) for h in homes]
    rows = {name: answers([move(m) for m in clips]) for name, move in moves.items()}
    rows["3 seconds later"] = answers([one_sound(kind, h, 6.0) for h in homes])
    print(f"\n{kind}")
    for name, got in rows.items():
        share = sorted(((got.count(k) / len(got), k) for k in set(got)), reverse=True)[:2]
        print(f"  {name:18s} " + ", ".join(f"{k} {v:.2f}" for v, k in share))

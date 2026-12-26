"""All trainings behind the page, one call for each part. The settings of every arm were chosen by `choose` on the
tuning seeds and stand in chosen.json. A call that runs out of `minutes` saves its state; the same call goes on.

    python runs.py <part> <out folder> [minutes]        parts: tune-pixels-words, tune-copy, choose, half, half-words, copy, quarter, three-quarters, longer
"""
import json, sys
from pathlib import Path

import numpy as np
import torch

from study import arm, train

TUNING, FINAL = [100, 101, 102], list(range(1000, 1010))
RATES, WORDS, MOMENTA = (5e-4, 1e-3, 2e-3), (32, 64, 128), (0.99, 0.996, 0.998)
TUNE_STEPS, FINAL_STEPS, READ_AT = 2000, 4000, (500, 1000, 2000, 3000, 4000)
HERE = Path(__file__).parent


def spread_out(target, second=None, name=None, pictures="mats"):
    """Three rates, or three rates times three values of a second setting, on the three tuning seeds."""
    lanes = [(s, r, q) for r in RATES for q in (second or [None]) for s in TUNING]
    more = {name: [q for _, _, q in lanes]} if name else {}
    return arm(target, [s for s, _, _ in lanes], [r for _, r, _ in lanes], pictures=pictures, **more)


def choose(folder):
    """Mean score on validation mats over steps 1,000 and 2,000 and the three seeds. If all settings of an arm lie
    within .02 of each other, the middle rate 0.001 (and the middle second setting) is taken."""
    chosen, table = {}, {}
    for path in sorted(Path(folder).glob("*s100-101-102_t*.json")):
        q = json.loads(path.read_text()); a = q["settings"]
        if q["step"] < 1000:
            continue
        for r in q["rows"]:
            key = f"{a['target']} {a['pictures']}", (r["rate"], r["words"] if "words" in a["target"] else None, r["momentum"] if a["target"] == "copy" else None)
            table.setdefault(key[0], {}).setdefault(key[1], []).append(r["weave"])
    for name, t in table.items():
        score = {k: float(np.mean(v)) for k, v in t.items()}
        best = max(score, key=score.get)
        if max(score.values()) - min(score.values()) <= 0.02:
            best = min(score, key=lambda k: (k[0] != 1e-3, k[1] not in (None, 64), k[2] not in (None, 0.996)))
        chosen[name] = dict(rate=best[0], words=best[1], momentum=best[2])
        print(name, "->", best)
        for k, v in sorted(score.items(), key=lambda q: -q[1]):
            print("   ", k, f"{v:.3f}", "seeds", [round(float(np.mean(t[k][i::3])), 3) for i in range(3)])
    (HERE / "chosen.json").write_text(json.dumps(chosen, indent=1))


def final(target, pictures="mats"):
    c = json.loads((HERE / "chosen.json").read_text())[f"{target} {pictures if target != 'copy' else 'mats'}"]
    more = dict(words=[c["words"]]) if c["words"] else dict(momenta=[c["momentum"]]) if c["momentum"] else {}
    return arm(target, FINAL, [c["rate"]], pictures=pictures, **more)


if __name__ == "__main__":
    part, out, *minutes = sys.argv[1:]
    if part != "choose" and not torch.cuda.is_available():
        sys.exit("no graphics card in sight: nothing started")
    go = lambda arms, share, **more: train(arms, share, TUNE_STEPS if part[:4] == "tune" else FINAL_STEPS, read_at=READ_AT, out=out, folder=out, minutes=float(minutes[0]) if minutes else None, **more)
    if part == "tune-pixels-words":
        go([spread_out("raw"), spread_out("evened"), spread_out("words-raw", WORDS, "words"), spread_out("words-evened", WORDS, "words")], 0.5)
    if part == "tune-copy":
        go([spread_out("copy", MOMENTA, "momenta"), spread_out("copy", MOMENTA, "momenta", "no-lamp")], 0.5)
    if part == "choose":
        choose(out)
    if part == "half":
        go([final(t) for t in ("raw", "evened")], 0.5, end=Path(out) / "end_of_half.pt")
    if part == "half-words":
        go([final(t) for t in ("words-raw", "words-evened")], 0.5)
    if part == "longer":                                 # the first three seeds of two arms go on from 4,000 to 8,000 steps
        three = [final(t) for t in ("raw", "evened")]
        for a in three:
            a.update({k: a[k][:3] for k in ("seeds", "rates", "words", "momenta")})
        train(three, 0.5, 8000, read_at=(6000, 8000), out=out, folder=out, minutes=float(minutes[0]) if minutes else None,
              go_on=(Path(out) / "end_of_half.pt", [0, 1, 2, 10, 11, 12]))
    if part == "copy":
        go([final("copy", p) for p in ("mats", "no-lamp", "evened")], 0.5)
    if part == "quarter":
        go([final("evened")], 0.25)
    if part == "three-quarters":
        go([final("raw"), final("evened")], 0.75)

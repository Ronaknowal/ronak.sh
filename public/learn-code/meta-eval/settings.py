"""Choose every method's settings on tuning worlds 1 to 3. No final world is touched.

Every method gets the same number of settings: five widths times 30 dial values.
They are chosen three times: on park kiosks, on a drill, on a drill that never touches cold days."""
import json
import time
from pathlib import Path
import numpy as np
from kiosks import METHODS, Kiosks, learn_habit, new_kiosks, past_notes, typical_miss

HERE = Path(__file__).parent
WIDTHS = [0.1, 0.15, 0.2, 0.35, 0.5]
STEPS = [1, 1.5, 2, 3, 5, 7]                 # six values for every factor of ten
DIALS = {
    "average kiosk": [0] * 30,
    "busy factor": [round(v * t, 6) for t in (1, 10, 100, 1000, 10000) for v in STEPS],
    "own notes alone": [round(v * t, 6) for t in (0.1, 1, 10, 100, 1000) for v in STEPS],
    "fine-tuned average": [int(v * t) for t in (1, 10, 100, 1000, 10000) for v in STEPS],
    "pull to the average": [round(v * t, 6) for t in (0.01, 0.1, 1, 10, 100) for v in STEPS],
    "learned habit": [0] + [round(v * t, 6) for t in (0.001, 0.01, 0.1, 1, 10) for v in STEPS][1:],
    "two beliefs weighed": [[f, q] for f in (0.3, 1, 3, 10, 30) for q in (0.002, 0.01, 0.05, 0.2, 0.5, 0.9)],
}
CHOSEN_ON = {"parks": ("parks", 0), "drill": ("drill", 2), "warm drill": ("warm drill", 2)}


def at_edge(name, d):
    if name == "two beliefs weighed":         # five kinds of freedom, six first weights
        return d // 6 in (0, 4) or d % 6 in (0, 5)
    return d in (0, 29)


def main():
    start, table = time.process_time(), {}
    for world in (1, 2, 3):
        x, y = past_notes(world)
        past = {w: learn_habit(x, y, w) for w in WIDTHS}
        kiosks, xs, chance = new_kiosks(world)
        for chosen_on, (kind, size) in CHOSEN_ON.items():
            these = kiosks.changed(kind, size)
            ys = these.boxes(xs) + chance
            for k in (5, 10):
                for name, method in METHODS.items():
                    for width in WIDTHS:
                        for d, dial in enumerate(DIALS[name]):
                            miss = typical_miss(method(xs[:, :k], ys[:, :k], width, dial, past), width, these).mean()
                            table.setdefault(f"{chosen_on}|{k}|{name}", {}).setdefault(f"{width}|{d}", []).append(float(miss))
    chosen = {}
    for key, scores in table.items():
        name = key.split("|")[2]
        width, d = min(scores, key=lambda s: np.mean(scores[s])).split("|")
        dial = DIALS[name][int(d)]
        chosen[key] = [float(width), dial]
        ends = [] if name == "average kiosk" else [t for t, at_end in (
            ("width", float(width) in (WIDTHS[0], WIDTHS[-1])),
            ("dial", at_edge(name, int(d)))) if at_end]
        print(f"{key:42s} width {width:5s} dial {str(dial):12s} miss {np.mean(scores[f'{width}|{d}']):.3f} {'END OF LIST: ' + ', '.join(ends) if ends else ''}")
    (HERE / "runs/settings_scores.json").write_text(json.dumps(table))
    (HERE / "runs/settings.json").write_text(json.dumps(chosen, indent=1))
    seconds = time.process_time() - start
    with open(HERE / "runs/seconds.txt", "a") as f:
        f.write(f"settings {seconds:.1f}\n")


if __name__ == "__main__":
    main()

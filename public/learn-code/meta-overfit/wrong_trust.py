"""Practice: this program sets a start and a trust for ten past scales and is then
badly wrong on new scales. One line is at fault. Find it, repair it, run again.
python -B wrong_trust.py"""
import numpy as np
from scales import LEFTOVER, RIDGE, make_world, noise_of_line, own_line, trust, typical_miss
from advice import new_miss


def settings(look, photos):
    line = own_line(photos.mean(2))
    example, judge = own_line(photos[:, :, 0]), own_line(photos[:, :, 1:].mean(2))
    v = noise_of_line(photos)
    fold = np.arange(len(look)) % 5
    best = (np.inf, None, None)
    for ridge in RIDGE:
        start = np.zeros_like(line)
        for k in range(5):
            known, held = fold >= 0, fold == k
            mean, centre = line[known].mean(0), look[known].mean(0)
            c = look[known] - centre
            weights = np.linalg.solve(c.T @ c + ridge * np.eye(c.shape[1]), c.T @ (line[known] - mean))
            start[held] = mean + (look[held] - centre) @ weights
        for left in LEFTOVER:
            best = min(best, (typical_miss(start + trust(left, v) * (example - start), judge), ridge, left))
    return best[1], best[2], v


if __name__ == "__main__":
    misses, trusts = [], []
    for seed in range(601, 613):
        w = make_world(seed, 10, 0)
        ridge, left, v = settings(w["look"], w["photos"])
        misses.append(new_miss(w, w["look"], w["new_look"], ridge, left, v))
        trusts.append(trust(left, v)[0])
    print(f"typical miss on new scales, mean of 12 worlds: {np.mean(misses):.1f} g")
    print(f"chosen trust in the zero, middle world: {np.median(trusts):.2f}")

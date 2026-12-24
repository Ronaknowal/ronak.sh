"""Choose DIS's settings for the made pairs with the care a network gets: on the training photographs only.

Grid, measure and rule were written down before the first run. The test photographs are not opened here.
"""
import itertools
import json

import cv2
import numpy as np

from small_raft import TRAIN_PHOTOS, as_bytes, load_photos, make_pairs

GRID = dict(finest=(0, 1, 2), double=(False, True), stretch=(False, True), steps=(25, 50, 100), smooth=(0, 5, 10))


def tuned_dis(I1, I2, finest=0, double=False, stretch=False, steps=25, smooth=5):
    """I1, I2: arrays of whole numbers from 0 to 255."""
    I1, I2 = I1.astype(np.float32), I2.astype(np.float32)
    if stretch:                                         # one straight line for both frames, so brightness still agrees
        low, high = min(I1.min(), I2.min()), max(I1.max(), I2.max())
        I1, I2 = ((I - low) * 255 / max(high - low, 1) for I in (I1, I2))
    if double:
        I1, I2 = (cv2.resize(I, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC) for I in (I1, I2))
    I1, I2 = (np.round(np.clip(I, 0, 255)).astype(np.uint8) for I in (I1, I2))
    method = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    method.setFinestScale(finest)
    method.setGradientDescentIterations(steps)
    method.setVariationalRefinementIterations(smooth)
    D = method.calc(I1, I2, None)
    return cv2.resize(D, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA) / 2 if double else D


if __name__ == "__main__":
    I1, I2, D, seen = make_pairs(300, load_photos(TRAIN_PHOTOS), np.random.default_rng(7))
    A, B = (as_bytes(I)[:, 0].numpy() for I in (I1, I2))
    D, seen = D.permute(0, 2, 3, 1).numpy(), seen.numpy()
    rows = []
    for values in itertools.product(*GRID.values()):
        setting = dict(zip(GRID, values))
        flow = np.stack([tuned_dis(a, b, **setting) for a, b in zip(A, B)])
        e = np.linalg.norm(flow - D, axis=-1)[seen]
        rows.append((round(float(e.mean()), 2), round(float(np.median(e)), 3), len(rows), setting))
    say = lambda s: ", ".join(f"{k} {v}" for k, v in s.items())
    print(f"300 pairs from {', '.join(TRAIN_PHOTOS)}; {len(rows)} settings; error of visible pixels")
    print("mean  median  setting")
    for mean, median, _, setting in sorted(rows, key=lambda r: r[:3])[:10]:
        print(f"{mean:.2f}  {median:.3f}   {say(setting)}")
    start = next(r for r in rows if r[3] == dict(finest=0, double=False, stretch=False, steps=25, smooth=5))
    print(f"for comparison, the setting of the other programs: {start[0]:.2f}  {start[1]:.3f}")
    best = min(rows, key=lambda r: r[:3])
    print("chosen:", say(best[3]))
    json.dump(dict(chosen=best[3], rows=[dict(mean=m, median=d, **s) for m, d, _, s in rows]), open("dis-settings.json", "w"), separators=(",", ":"))

"""The strongest rival: a rule written by hand, by somebody who knows how the photos were made.

Clean the photo (subtract a blurred copy, keep only what is darker). Then try the card in thousands of poses
and keep the best correlation with the new photo. `sways` lists the S-bends that the rule knows about.
"""
import itertools
import numpy as np
from scipy.ndimage import gaussian_filter
from newts import H, W, XX, YY, s_bend

LOOK = (np.abs(XX) < 14) & (np.abs(YY) < 8)          # compare the middle of the photo


def only_spots(pictures, blur):
    out = []
    for p in np.asarray(pictures, dtype=np.float64).reshape(-1, H, W):
        d = gaussian_filter(p, 0.6) - gaussian_filter(p, blur)
        out.append(np.clip(d / d.std(), -3, 0))
    return np.stack(out)


def poses(sway):
    """For each pose: which four pixels of the card to read for each pixel in LOOK, and their weights."""
    grid = np.array(list(itertools.product(np.linspace(-.36, .36, 7), np.linspace(-.02, .02, 5), (.9, 1., 1.1),
                                           np.arange(-4., 5), np.arange(-3., 4))))
    turn, bend, zoom, dx, dy = (g[:, None] for g in grid.T)
    x = np.broadcast_to(XX[LOOK][None], (len(grid), LOOK.sum()))
    y = YY[LOOK][None] + bend * (x ** 2 - 80) + sway * s_bend(x)
    c = np.clip(zoom * (np.cos(turn) * x - np.sin(turn) * y) + dx + (W - 1) / 2, 0, W - 1.001)
    r = np.clip(zoom * (np.sin(turn) * x + np.cos(turn) * y) + dy + (H - 1) / 2, 0, H - 1.001)
    c0, r0 = c.astype(int), r.astype(int)
    fc, fr = c - c0, r - r0
    at = (r0 * W + c0).astype(np.int16)
    return at, [w.astype(np.float32) for w in ((1 - fr) * (1 - fc), (1 - fr) * fc, fr * (1 - fc), fr * fc)]


def unit(v):
    v = v - v.mean(1, keepdims=True)
    return (v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-9)).astype(np.float32)


def rule_table(new_photos, cards, blur=1.0, sways=(0.0,)):
    """1 minus the best correlation over all poses: one row for each new photo, one column for each card.
    `blur` was chosen among 0.8, 1, 1.5 and 2 on development newts."""
    q = unit(only_spots(new_photos, blur)[:, LOOK])
    c = only_spots(cards, blur).reshape(-1, H * W).astype(np.float32)
    best = np.full((len(q), len(c)), -1.0, dtype=np.float32)
    for sway in sways:
        at, w = poses(sway)
        for j, card in enumerate(c):
            posed = sum(card[at + step] * weight for step, weight in zip((0, 1, W, W + 1), w))
            best[:, j] = np.maximum(best[:, j], (q @ unit(posed).T).max(1))
    return 1 - best.astype(np.float64)


def dark_spots(pictures):
    """A cheap floor without any search: the cleaned photo, blurred, as a vector of length 1."""
    v = np.stack([gaussian_filter(p, 1.4) for p in only_spots(pictures, 2.0)]).reshape(-1, H * W)
    return v / np.linalg.norm(v, axis=1, keepdims=True)


def main():
    """Test newts, 400 questions: one card (photo 0) and two new photos (1 and 2) of each. Writes runs/rule.*"""
    import json, os
    from newts import album
    from twin import error_rates, split_pairs, table
    out, tables = {}, {}
    who = np.repeat(np.arange(200), 2); own = who[:, None] == np.arange(200)[None]

    def note(name, d):
        out[name] = dict(asked=float(error_rates(d[own], d[~own])[1]), nearest=float((d.argmin(1) == who).mean()))
        print("%-22s equal error rate %.1f%%, right card nearest of 200: %.1f%%" % (name, 100 * out[name]["asked"], 100 * out[name]["nearest"]), flush=True)

    for bend in (0.0, 1.6, 3.2):
        x, _ = album(200, 6, 8899, bend)
        new, cards = x[:, 1:3].reshape(-1, H, W), x[:, 0]
        for name, v in (("pixels", unit(x.reshape(1200, -1))), ("spots", dark_spots(x))):
            v = v.astype(np.float64); z = v.reshape(200, 6, -1)
            note(f"{name} {bend}", table(z[:, 1:3].reshape(400, -1), z[:, 0]))
            out[f"{name} {bend}"]["eer"] = float(error_rates(*split_pairs(table(v, v), np.repeat(np.arange(200), 6)))[1])
        d = rule_table(new, cards); note(str(bend), d); tables[str(bend)] = d.astype(np.float32)
    note("taught 3.2", rule_table(new, cards, sways=np.linspace(-6.4, 6.4, 9)))      # both photos bend: they can be 6.4 apart
    os.makedirs("runs", exist_ok=True); json.dump(out, open("runs/rule.json", "w"), indent=0); np.savez_compressed("runs/rule.npz", **tables)


if __name__ == "__main__":
    main()

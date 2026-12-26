"""What the other pictures of a film give away about a hidden place.

Mended after an earlier draft mixed them up: the three ways of being copyable are told apart and
labelled — the same place visible ONE PICTURE EARLIER, SOMEWHERE EARLIER, and at
ANY OTHER TIME (which is what a model that may look both ways can use).

Share filled = 1 - (squared miss of the rule) / (squared miss of one grey tone),
on the hidden places only, as in Masked Autoencoders.
"""
import os, sys, time
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import films as W
import holes as H

F, PLACES = H.F, H.PLACES


def nearest_earlier(p, mask):
    """The patch at the same place in the nearest visible picture earlier."""
    out = np.zeros_like(p); have = np.zeros(mask.shape, bool)
    for t in range(1, F):
        take = ~mask[:, t - 1]
        out[:, t] = np.where(take[..., None], p[:, t - 1], out[:, t - 1])
        have[:, t] = take | have[:, t - 1]
    return out, have


def just_before(p, mask):
    out = np.zeros_like(p)
    out[:, 1:] = p[:, :-1]
    have = np.zeros(mask.shape, bool)
    have[:, 1:] = ~mask[:, :-1]
    return out, have


def sideways(p, mask):
    """The mean of the visible patches beside it in the same picture."""
    n = len(p)
    grid = p.reshape(n, F, H.GY, H.GX, -1)
    seen = (~mask).reshape(n, F, H.GY, H.GX)[..., None].astype(float)
    tot = np.zeros_like(grid); cnt = np.zeros_like(seen)
    for ax, sh in ((2, 1), (2, -1), (3, 1), (3, -1)):
        tot += np.roll(grid * seen, sh, axis=ax); cnt += np.roll(seen, sh, axis=ax)
    out = np.where(cnt > 0, tot / np.maximum(cnt, 1e-9), 0.0)
    return out.reshape(p.shape), (cnt > 0).reshape(n, F, PLACES)


def main():
    t0 = time.process_time()
    pics, clean, _, _, _ = W.make(301, 60, 5)
    p, c = W.patches(pics), W.patches(clean)
    grey = p.reshape(len(p), -1).mean(1)[:, None, None, None]
    pure = np.abs(np.diff(clean, axis=1)) > 1e-9
    print(f"world 301, {len(pics)} films, {F} pictures of {W.WIDE}x{W.HIGH}, "
          f"{PLACES} places of {W.PATCH}x{W.PATCH}, dust {W.DUST}, grain {W.GRAIN}")
    print(f"pixels that really change between two pictures: {pure.mean():.4f} "
          f"(the engine's move alone); the engine covers "
          f"{W.ENGINE_W * W.ENGINE_H / (W.WIDE * W.HIGH):.4f} of a picture")
    print()
    print(f"{'way of hiding':19s} {'asked':>6s} {'hidden':>7s} | share of holes with the "
          f"same place visible: {'1 earlier':>10s} {'any earlier':>12s} {'any time':>9s} "
          f"{'coins':>7s} | fills: {'1 earlier':>10s} {'nearest earlier':>16s} "
          f"{'sideways':>9s} {'no grain':>9s}")
    cell = lambda v, w: f"{v:{w}.3f}" if np.isfinite(v) else f"{'-':>{w}s}"
    rng = np.random.default_rng(301)
    for way in H.WAYS:
        for share in (0.25, 0.5, 0.75, 0.9, 0.95):
            m = H.draw(way, len(p), share, rng)
            flat = m[..., None] & np.ones_like(p, bool)
            base = ((p - grey) ** 2)[flat].mean()
            just, earlier, anyt = H.visible_copy(m)
            fills = {}
            for name, (guess, have) in (("just", just_before(p, m)),
                                        ("near", nearest_earlier(p, m))):
                sel = (m & have)[..., None] & np.ones_like(p, bool)
                fills[name] = (1 - ((p - guess) ** 2)[sel].mean()
                               / ((p - grey) ** 2)[sel].mean()) if sel.any() else np.nan
            side, haveside = sideways(p, m)
            fills["side"] = 1 - ((p - np.where(haveside[..., None], side,
                                               np.broadcast_to(grey, p.shape))) ** 2
                                 )[flat].mean() / base
            fills["clean"] = 1 - ((p - c) ** 2)[flat].mean() / base
            coins = 1 - share ** (F - 1) if way == "place by place" else np.nan
            print(f"{way:19s} {share:6.2f} {m.mean():7.3f} | {'':38s} {just[m].mean():10.3f} "
                  f"{earlier[m].mean():12.3f} {anyt[m].mean():9.3f} "
                  f"{cell(coins, 7)} | {'':7s} {cell(fills['just'], 10)} "
                  f"{cell(fills['near'], 16)} {fills['side']:9.3f} {fills['clean']:9.3f}")
        print()
    print("A tube hides a place in every picture, so the same place is visible at no "
          "other time: 0 at every share, by construction.")
    print("asked, hidden: a tube hides whole places and a hidden picture hides 12 places "
          "at once, so the share really hidden is the nearest whole number of them. "
          "Whole pictures: at most five of the six, so 0.90 and 0.95 both hide five.")
    print("coins: 1 - share^(F-1), the chance of a copy at some other time when every "
          "place of every picture is hidden by its own coin. It belongs to place by "
          "place only.")
    print("-: no hole of that row has such a copy, or the formula does not apply, so "
          "there is nothing to score. Sideways 0.000 under whole pictures: a hidden "
          "picture has no visible place beside any hole, so that rule paints one grey "
          "tone.")
    print(f"processor {time.process_time() - t0:.1f}s")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()

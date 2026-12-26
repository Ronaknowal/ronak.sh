"""Learning without a network: a linear map from the album.   python linear_rival.py search | final

Clean each photo as the floor `dark_spots` does. Then find the few directions in which photos of different newts
differ most, compared with how much photos of one newt differ (linear discriminant analysis).
"""
import json, os, sys
import numpy as np
from scipy.linalg import eigh
from compare import BENDS, HERE, stored
from pose_rule import dark_spots
from twin import error_rates, split_pairs, table
from verify import questions, right_card


def learn_map(album, ridge=0.03):
    n, r = album.shape[:2]
    v = dark_spots(album).reshape(n, r, -1); centre = v.mean((0, 1)); own = v.mean(1)
    inside = (v - own[:, None]).reshape(n * r, -1); inside = inside.T @ inside / (n * (r - 1))
    between = (own - centre).T @ (own - centre) / (n - 1) - inside / r
    size = len(centre)
    _, directions = eigh(between, inside + ridge * np.trace(inside) / size * np.eye(size))
    return centre, directions[:, ::-1]               # most telling direction first


def apply_map(centre, directions, pictures, outputs):
    z = (dark_spots(pictures) - centre) @ directions[:, :outputs]
    return (z / np.linalg.norm(z, axis=1, keepdims=True)).reshape(*pictures.shape[:2], outputs)


def eer(z):
    flat = z.reshape(-1, z.shape[2]); return float(error_rates(*split_pairs(table(flat, flat), np.repeat(np.arange(len(z)), z.shape[1])))[1])


OUTPUTS = 12
if __name__ == "__main__":
    if sys.argv[1] == "search":                      # development newts; ridge and blur were searched the same way
        m = learn_map(stored(1600, 8, 1))
        for k in (8, 12, 16, 24, 32, 48): print(k, "numbers: equal error rate %.1f%%" % (100 * eer(apply_map(*m, stored(200, 6, 2), k))), flush=True)
    else:
        out = []
        for k in range(6):
            row = {}
            for bend in BENDS:
                z = apply_map(*learn_map(stored(1600, 8, 8800 + k, bend)), stored(200, 6, 8899, bend), OUTPUTS)
                d, _, who = questions(z); own = who[:, None] == np.arange(200)[None]
                row[str(bend)] = dict(eer=eer(z), asked=float(error_rates(d[own], d[~own])[1]), cards20=float(right_card(d, who, 20)), nearest=float((d.argmin(1) == who).mean()))
            out.append(row); print(k, " ".join("S-bend %s: %.1f%% (same questions %.1f%%)" % (b, 100 * v["eer"], 100 * v["asked"]) for b, v in row.items()), "| 20 cards %.1f%%" % (100 * row["0.0"]["cards20"]), flush=True)
            json.dump(out, open(os.path.join(HERE, "runs", "linear.json"), "w"), indent=0)

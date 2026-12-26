"""The same ruler on real handwriting (UCI Optical Recognition of Handwritten Digits, CC BY 4.0, Alpaydin and Kaynak).
python digits.py <folder with optdigits.tra and optdigits.tes>

First file, 30 writers: 3,823 digits without labels for pretraining; the first 3,000 are also the labelled rows, the
other 823 choose the penalty. The file does not name its writers, so these three groups share writers. The second file,
1,797 digits of 13 other people, is only used for the scores.
"""
import json
import pathlib
import sys

import numpy as np
import torch
import torch.nn.functional as F

from ssl_eval import blank_columns, few_label_draws, few_label_probe, interval, knn_probe, linear_probe

torch.set_num_threads(1)
SEEDS, STEPS = range(10), 1500


def read(folder, name):
    A = np.loadtxt(pathlib.Path(folder) / name, delimiter=",", dtype=np.float32)
    return A[:, :64] / 16, A[:, 64].astype(int)


def network(seed):
    torch.manual_seed(seed)
    return torch.nn.Sequential(torch.nn.Linear(64, 128), torch.nn.ReLU(), torch.nn.Linear(128, 32))


def change(x, half_turn, rng):
    """Moved by up to one pixel, a little noise, and, if asked, turned upside down half of the time."""
    n = len(x)
    dx, dy = (torch.randint(-1, 2, (n,), generator=rng) for _ in "xy")
    big, i = F.pad(x.view(n, 8, 8), (1, 1, 1, 1)), torch.arange(8)
    y = big[torch.arange(n)[:, None, None], i[None, :, None] + 1 + dy[:, None, None], i[None, None] + 1 + dx[:, None, None]]
    if half_turn:
        y = torch.where((torch.rand(n, generator=rng) < .5)[:, None, None], y.flip(1, 2), y)
    return y.reshape(n, 64) + .05 * torch.randn(n, 64, generator=rng)


def pretrain(pool, seed, half_turn):
    f = network(seed)
    g = torch.nn.Sequential(torch.nn.ReLU(), torch.nn.Linear(32, 32))
    rng, rule = torch.Generator().manual_seed(seed), torch.optim.AdamW([*f.parameters(), *g.parameters()], 2e-3)
    for _ in range(STEPS):
        x = pool[torch.randperm(len(pool), generator=rng)[:128]]
        z = F.normalize(g(f(torch.cat([change(x, half_turn, rng), change(x, half_turn, rng)]))), dim=1)
        sim = (z @ z.T / .2).fill_diagonal_(-1e9)
        loss = F.cross_entropy(sim, (torch.arange(256) + 128) % 256)
        rule.zero_grad(); loss.backward(); rule.step()
    return f


def measure(f, train, y, test, y_test, seed):
    a, v, b = f(train[:3000]), f(train[3000:]), f(test)
    draws = few_label_draws(y[:3000], np.arange(3000), 4, 20, seed)
    row = {"all": np.mean(linear_probe(a, y[:3000], b, v, y[3000:]) == y_test),
           "near": np.mean(knn_probe(a, y[:3000], b) == y_test),
           "few": np.mean(few_label_probe(a, y[:3000], b, draws) == y_test)}
    pair, asked = [d[np.isin(y[d], [6, 9])] for d in draws], np.isin(y_test, [6, 9])
    row["6 or 9"] = np.mean(few_label_probe(a, y[:3000], b[asked], pair) == y_test[asked])
    row["dropped"] = blank_columns(a).sum()
    lost = [blank_columns(a[d]).sum() for d in draws]
    row["dropped few, least"], row["dropped few, most"] = min(lost), max(lost)
    return {k: float(v) for k, v in row.items()}


if __name__ == "__main__":
    train, y = read(sys.argv[1], "optdigits.tra")
    test, y_test = read(sys.argv[1], "optdigits.tes")
    as_function = lambda net: lambda x: net(torch.tensor(x)).detach().numpy()
    rows = {}
    for seed in SEEDS:
        nets = {"pixels": lambda x: x, "untrained": as_function(network(seed)),
                "views: moved": as_function(pretrain(torch.tensor(train), seed, False)),
                "views: moved, half turn": as_function(pretrain(torch.tensor(train), seed, True))}
        for name, f in nets.items():
            rows.setdefault(name, []).append(measure(f, train, y, test, y_test, seed))
    pathlib.Path(__file__).with_name("digits.json").write_text(json.dumps(rows), encoding="utf8")
    col = lambda name, k: np.array([r[k] for r in rows[name]])
    print(f"{'means over 10 trainings':26s}{'3,000 labels':>14s}{'11 nearest':>12s}{'4 a digit':>11s}{'6 or 9, 4 each':>16s}")
    for name in rows:
        print(f"{name:26s}{col(name, 'all').mean():14.3f}{col(name, 'near').mean():12.3f}{col(name, 'few').mean():11.3f}{col(name, '6 or 9').mean():16.3f}")
    print("\nlowest and highest of the 10 trainings, and dropped features (all labels; the draws of 4 a digit)")
    for name in rows:
        c = {k: col(name, k) for k in rows[name][0]}
        print(f"{name:26s}" + "  ".join(f"{c[k].min():.3f} to {c[k].max():.3f}" for k in ("all", "near", "few", "6 or 9"))
              + f"   dropped {c['dropped'].min():.0f} to {c['dropped'].max():.0f}; {c['dropped few, least'].min():.0f} to {c['dropped few, most'].max():.0f}")
    print("\npaired differences, 95% t intervals over the 10 trainings (the test digits stay the same)")
    for a, b, k in (("views: moved", "pixels", "all"), ("views: moved", "pixels", "few"), ("views: moved", "untrained", "few"),
                    ("views: moved, half turn", "views: moved", "few"), ("views: moved, half turn", "views: moved", "6 or 9")):
        print(f"{a} minus {b}, {k}: " + "%+.3f [%+.3f, %+.3f]" % interval(col(a, k) - col(b, k)))

"""What the digit flow can and cannot do: numerical checks, samples, and scores for images that are not digits.
    python use_digits.py WEIGHTS_FOLDER          (the folder train_digits.py wrote to)
"""
import json
import math
import sys

import numpy as np
import torch
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.svm import SVC

import train_digits as td
from flow_common import RealNVP, add_noise, bits_per_pixel, digit_masks, load_digit_splits

torch.set_num_threads(1)
folder = sys.argv[1]
(train, train_y), (valid, _), (test, test_y) = load_digit_splits()


def load_flow(seed):
    flow = RealNVP(digit_masks(8, seed), 128, 0.2)
    flow.load_state_dict(torch.load(f"{folder}/flow_{seed}.pt"))
    return flow.double().eval()


flow = load_flow(0)
y = add_noise(test, np.random.default_rng(500))
with torch.no_grad():
    h, first = td.pixel.forward(y)
    z, rest = flow(h)
    back = td.pixel.inverse(flow.inverse(z))
print("checks on the digit flow, double precision")
print(f"  y -> z -> y on 271 test digits: largest error {(back - y).abs().max():.1e}, whole-number pixels recovered {(torch.floor(back * 17).numpy() == test).mean():.4%}")
single = load_flow(0).float()
with torch.no_grad():
    print(f"  the coupling layers alone in single precision: largest error {(single.inverse(single(h.float())[0]) - h.float()).abs().max():.1e}")
J = torch.autograd.functional.jacobian(lambda v: flow(v[None])[0][0], h[0])
print(f"  log|det| of the coupling layers on one digit: sum of s {rest[0]:.6f}, 64 x 64 autograd Jacobian {torch.linalg.slogdet(J)[1]:.6f}")
print(f"  codes of the test digits: mean squared length {(z ** 2).sum(1).mean():.1f} (a 64-number standard normal has 64)")

print("\nsamples: 813 from each model, compared with 271 held-out digits")
rng = torch.Generator().manual_seed(11)
N = 813
round_down = lambda y: np.clip(np.floor(y.numpy() * 17), 0, 16).astype(int)


def vae_samples(code, hidden, bounded):
    m = td.VAE(code, hidden, bounded)
    m.load_state_dict(torch.load(f"{folder}/vae{code}_0.pt"))
    x = m.dec(torch.randn(N, code, generator=rng)) + m.log_s.exp() * torch.randn(N, 64, generator=rng)
    return x.double() if bounded else td.pixel.inverse(x.double())


with torch.no_grad():
    noise = torch.randn(N, 64, dtype=torch.float64, generator=rng)
    H = torch.cat([td.pixel.forward(add_noise(train, np.random.default_rng(300 + i)))[0] for i in range(20)])
    chol, mean = torch.linalg.cholesky(torch.cov(H.T)), H.mean(0)
    sets = {"each pixel alone": td.pixel.inverse(noise), "pixel layer + linear layer": td.pixel.inverse(noise @ chol.T + mean),
            "VAE lesson's network": vae_samples(2, 32, True), "wider VAE": vae_samples(16, 128, False),
            "RealNVP": td.pixel.inverse(flow.inverse(noise)), "RealNVP, noise x 0.7": td.pixel.inverse(flow.inverse(0.7 * noise))}
sets = {k: round_down(v) for k, v in sets.items()}
judge = LogisticRegression(C=0.01, max_iter=5000).fit(train, train_y)
nearest = lambda A: np.sqrt((((A[:, None] - train[None]) / 16.0) ** 2).mean(-1)).min(1)
near = lambda A: np.median(np.concatenate([nearest(a) for a in np.array_split(A, 20)]))


def told_apart(A):
    """Five-fold accuracy of a classifier asked: real (held-out) or not? 0.5 means it cannot tell."""
    scores = []
    for part in np.array_split(A, max(1, len(A) // len(test))):
        X = np.concatenate([test[: len(part)], part]) / 16.0
        scores.append(cross_val_score(SVC(C=10), X, np.repeat([0, 1], [len(X) - len(part), len(part)]), cv=5).mean())
    return np.mean(scores)


print(f"  {'':28s} told apart from   median distance to    classifier at least")
print(f"  {'':28s} held-out digits   the nearest training  90% sure of a digit")
print(f"  {'validation digits (real)':28s} {told_apart(valid):15.3f} {near(valid):18.3f} {(judge.predict_proba(valid).max(1) > 0.9).mean():20.2f}")
for name, A in sets.items():
    print(f"  {name:28s} {told_apart(A):15.3f} {near(A):18.3f} {(judge.predict_proba(A).max(1) > 0.9).mean():20.2f}", flush=True)

print("\nscores for images the flow never saw anything like (bits per pixel, mean of the three flows)")
flows = [load_flow(s) for s in (0, 1, 2)]


def cost(values):
    with torch.no_grad():
        y = [add_noise(values, np.random.default_rng(600 + i)) for i in range(4)]
        warped = [td.pixel.forward(q) for q in y]
        f = np.mean([bits_per_pixel(l + m.log_prob(h)).numpy() for m in flows for h, l in warped], axis=0)
        p = np.mean([bits_per_pixel(l - 0.5 * (h ** 2).sum(1) - 32 * td.LOG2PI).numpy() for h, l in warped], axis=0)
    return f, p


grid = test.reshape(-1, 8, 8)
padded = np.pad(grid, ((0, 0), (1, 1), (1, 1)))
smooth = np.rint(sum(padded[:, 1 + a: 9 + a, 1 + b: 9 + b] for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9).astype(int)
r = np.random.default_rng(12)
strange = {"held-out digits": test, "blank image": np.zeros((1, 64), int), "all pixels 8": np.full((1, 64), 8), "digits at half contrast": test // 2,
           "digits blurred 3 x 3": smooth.reshape(-1, 64), "digits moved one pixel": np.pad(grid, ((0, 0), (0, 0), (1, 0)))[:, :, :8].reshape(-1, 64),
           "digits upside down": grid[:, ::-1].reshape(-1, 64), "digits with pixels shuffled": test[:, r.permutation(64)],
           "digits inverted": 16 - test, "random pixels": r.integers(0, 17, (271, 64))}
real = cost(test)
scores, pictures = {}, {}
print(f"  {'':28s} flow   cheaper than the median digit   each pixel alone")
for name, A in strange.items():
    f, p = cost(A)
    scores[name] = np.round(f, 3).tolist()
    pictures[name] = A[0].tolist()
    print(f"  {name:28s} {f.mean():5.2f}  {(f < np.median(real[0])).mean():20.2f} {p.mean():26.2f}")
with torch.no_grad():
    middle = round_down(td.pixel.inverse(flow.inverse(torch.zeros(1, 64, dtype=torch.float64))))
print(f"  image at the middle of the noise, z = 0: {cost(middle)[0][0]:.2f}; cheapest held-out digit {real[0].min():.2f}")
pictures["z = 0"] = middle[0].tolist()

print("\nVAE bounds with more codes per image (seed 0, first noise draw of the test digits, bits per pixel)")
for name, code, hidden, bounded in (("VAE lesson's network", 2, 32, True), ("wider VAE", 16, 128, False)):
    m = td.VAE(code, hidden, bounded)
    m.load_state_dict(torch.load(f"{folder}/vae{code}_0.pt"))
    torch.manual_seed(7)
    bound = lambda x, n: m.many(x.float(), n).double()
    values = [td.score((lambda x: bound(x, n)) if bounded else td.through_pixels(lambda h: bound(h, n)), td.TEST[:1]).mean() for n in (100, 1000, 10000)]
    print(f"  {name:28s} 100 codes {values[0]:.3f}, 1,000 codes {values[1]:.3f}, 10,000 codes {values[2]:.3f}", flush=True)
json.dump({"samples": {k: v[:12].tolist() for k, v in sets.items()}, "real": test[:12].tolist(), "scores": scores, "pictures": pictures},
          open("digit_pictures.json", "w"), separators=(",", ":"))

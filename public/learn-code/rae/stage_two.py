"""Score every stage-two network of train_runs.py on the digits it draws.

540 samples per network, asked for the held-out images' own labels, 50 Euler steps, no guidance;
decoded to pixels and compared with the 540 held-out images:
  reader Frechet   distance in the features of a small digit classifier (ldm_core.Judge)
  pixel Frechet    the same distance on raw pixels, which knows nothing about classes
  right digit      share that a second classifier reads as the digit asked for
  nearest          median distance per pixel from a sample to its closest training image
Each number is the mean of three training seeds, with the lowest and highest seed in brackets.
Needs latents.pt, stage-one.pt and runs/; writes stage-two.json."""
import json

import numpy as np
import torch
from scipy.linalg import sqrtm

from ldm_core import Judge, as_pixels, load_digit_splits
from rae_core import Decoder, sample
from train_runs import RUNS, SEEDS, build, cost

torch.set_num_threads(1)
pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])
judge, models = Judge(pixels, labels, train), torch.load("stage-one.pt")
asked = torch.tensor(labels[held])


def gauss(a, b):
    ca, cb = (np.cov(z, rowvar=False) + 1e-6 * np.eye(z.shape[1]) for z in (a, b))
    return float(((a.mean(0) - b.mean(0)) ** 2).sum() + np.trace(ca + cb - 2 * sqrtm(ca @ cb).real))


def decoder(latent, key="decoder"):
    n = 4 if latent == "narrow" else 64
    net = Decoder(n)
    net.load_state_dict(models[latent][key])
    return net.eval()


@torch.no_grad()
def decode(net, z):
    return as_pixels(net(z))


def draw(name, seed, noise_seed=10):
    net = build(name)
    net.load_state_dict(torch.load(f"runs/{name}-{seed}.pt"))
    n = 4 if RUNS[name]["latent"] == "narrow" else 64
    return sample(net.eval(), asked, n, alpha=RUNS[name].get("alpha", 1.0), seed=noise_seed)


def score(images):
    near = np.sqrt(((images[:, None] - pixels[train][None]) ** 2).mean(-1)).min(1)
    return {"reader": judge.frechet(images, pixels[held]), "pixel": gauss(images, pixels[held]),
            "right": float((judge.digits(images) == labels[held]).mean()), "near": float(np.median(near))}


def cell(rows, key, digits=2):
    v = [r[key] for r in rows]
    return f"{np.mean(v):.{digits}f} ({min(v):.{digits}f}-{max(v):.{digits}f})"


if __name__ == "__main__":
    out = {"runs": {}, "pictures": {}, "ceiling": {}}
    saved = torch.load("latents.pt")
    print("held-out images encoded and decoded: no generation error, only the decoder's")
    for latent in ("narrow", "wide", "features"):
        s = score(decode(decoder(latent), saved[latent]["held"]))
        out["ceiling"][latent] = {k: round(v, 4) for k, v in s.items()}
        print(f"  {latent:<10} reader Frechet {s['reader']:.2f}   pixel Frechet {s['pixel']:.3f}   right digit {s['right']:.3f}")
    print("\nnetwork                   mult-adds   reader Frechet      pixel Frechet         right digit         nearest")
    for name in RUNS:
        dec, rows = decoder(RUNS[name]["latent"]), []
        for seed in SEEDS:
            images = decode(dec, draw(name, seed))
            rows.append(score(images))
            if seed == SEEDS[0]:
                out["pictures"][name] = np.round(images[:10], 2).tolist()
        out["runs"][name] = {"cost": cost(name), **{k: [round(r[k], 4) for r in rows] for k in rows[0]}}
        print(f"{name:<24}{cost(name):>10,}   {cell(rows, 'reader'):<19}{cell(rows, 'pixel', 3):<22}{cell(rows, 'right', 3):<20}{cell(rows, 'near', 3)}", flush=True)
    out["asked"] = labels[held][:10].tolist()
    with open("stage-two.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("saved stage-two.json")

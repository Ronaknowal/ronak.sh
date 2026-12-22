"""Stage one: three encoders for the same digits, and a decoder for each.

  narrow    trained to reconstruct, 4 tokens of 4 numbers (16 per image), with a slight KL penalty
  wide      the same training with 4 tokens of 64 numbers (256 per image)
  features  never asked to reconstruct: trained without labels to tell images apart under small
            distortions, then frozen; only a decoder is trained on its 4 tokens of 64 numbers

All three share one encoder body. Writes latents.pt (standardised latents and the statistics),
stage-one.pt (encoders and decoders) and encoders.json (the numbers and pictures of the lesson)."""
import json
import math

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

from ldm_core import Judge, as_images, as_pixels, load_digit_splits
from rae_core import Decoder, Encoder, standardise

torch.set_num_threads(1)
pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])
images, x = as_images(pixels), as_images(pixels[train])
STEPS, BATCH = 3000, 128


def schedule(opt, k, lr=2e-3):
    for group in opt.param_groups:
        group["lr"] = lr * 0.5 * (1 + math.cos(math.pi * k / STEPS))


def reconstruct(n, seed=0, kl_weight=1e-4):
    """Encoder and decoder trained together. The encoder returns a mean and a log-variance per
    number; the decoder is thrown away, so that all three latents get the same decoder training."""
    torch.manual_seed(seed)
    g = torch.Generator().manual_seed(seed)
    enc, dec = Encoder(2 * n), Decoder(n)
    opt = torch.optim.Adam([*enc.parameters(), *dec.parameters()], lr=2e-3)
    for k in range(STEPS):
        schedule(opt, k)
        batch = x[torch.randint(0, len(x), (BATCH,), generator=g)]
        mean, log_var = enc(batch).chunk(2, -1)
        log_var = log_var.clamp(-20, 10)
        z = mean + torch.exp(0.5 * log_var) * torch.randn(mean.shape, generator=g)
        kl = 0.5 * (mean ** 2 + log_var.exp() - 1 - log_var).sum((1, 2)).mean()
        loss = ((dec(z) - batch) ** 2).sum((1, 2, 3)).mean() + kl_weight * kl
        opt.zero_grad()
        loss.backward()
        opt.step()
    return enc.eval()


def distort(batch, g):
    """A small random turn, stretch, slant, move and brightness change, and pixel noise."""
    b = len(batch)
    pick = lambda size: (2 * torch.rand(b, generator=g) - 1) * size
    turn, sx, sy = pick(0.35), 1 + pick(0.2), 1 + pick(0.2)
    grid = torch.stack([torch.stack([sx * turn.cos(), pick(0.3) - turn.sin(), pick(0.25)], 1),
                        torch.stack([turn.sin(), sy * turn.cos(), pick(0.25)], 1)], 1)
    moved = F.grid_sample(batch + 1, F.affine_grid(grid, batch.shape, align_corners=False), align_corners=False)
    return moved * (1 + pick(0.3))[:, None, None, None] - 1 + 0.1 * torch.randn(batch.shape, generator=g)


def tell_apart(seed=0, temperature=0.2):
    """Two distorted copies of each image must find each other among the 256 copies of a batch."""
    torch.manual_seed(seed)
    g = torch.Generator().manual_seed(seed)
    enc, head = Encoder(), nn.Sequential(nn.Linear(64, 64), nn.GELU(), nn.Linear(64, 32))
    opt = torch.optim.AdamW([*enc.parameters(), *head.parameters()], lr=1e-3, weight_decay=0.04)
    for _ in range(STEPS):
        batch = x[torch.randperm(len(x), generator=g)[:BATCH]]
        views = torch.cat([distort(batch, g), distort(batch, g)])
        code = F.normalize(head(enc(views).mean(1)), dim=1)
        scores = (code @ code.T / temperature).fill_diagonal_(-1e9)
        loss = F.cross_entropy(scores, torch.arange(2 * BATCH).roll(BATCH))
        opt.zero_grad()
        loss.backward()
        opt.step()
    return enc.eval()


def train_decoder(z, tau=0.0, seed=0):
    """A decoder for frozen latents z of the training images. With tau > 0 it sees noisy latents:
    one noise size per image, |N(0, tau^2)|, as in the RAE paper."""
    torch.manual_seed(seed)
    g = torch.Generator().manual_seed(seed)
    dec = Decoder(z.shape[-1])
    opt = torch.optim.Adam(dec.parameters(), lr=2e-3)
    for k in range(STEPS):
        schedule(opt, k)
        i = torch.randint(0, len(z), (BATCH,), generator=g)
        size = tau * torch.randn((BATCH, 1, 1), generator=g).abs()
        noisy = z[i] + size * torch.randn(z[i].shape, generator=g)
        loss = ((dec(noisy) - x[i]) ** 2).sum((1, 2, 3)).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
    return dec.eval()


def probe(z, shots, draws=20):
    """Accuracy on the test digits of a linear classifier fitted to `shots` labelled images per digit."""
    from sklearn.linear_model import LogisticRegression

    z = z.reshape(len(z), -1)
    z, rng, scores = (z - z[train].mean(0)) / (z[train].std(0) + 1e-6), np.random.default_rng(0), []
    for _ in range(draws if shots else 1):
        i = (np.concatenate([rng.choice(train[labels[train] == c], shots, replace=False) for c in range(10)])
             if shots else train)
        scores.append(LogisticRegression(C=0.1, max_iter=3000).fit(z[i], labels[i]).score(z[test], labels[test]))
    return float(np.mean(scores)), float(np.std(scores))


if __name__ == "__main__":
    judge = Judge(pixels, labels, train)
    models, saved = {}, {"y_train": torch.tensor(labels[train]), "y_held": torch.tensor(labels[held])}
    grey = lambda p: np.round(p * 16, 1).tolist()
    out, nearest, rebuilt = {"rows": {}, "pictures": {}}, {}, {}
    print("latent     numbers    test    Frechet of     same digit    linear probe, test accuracy")
    print("           per image  RMSE    decoded held    nearby *     1 label       5 labels      all 1,257")
    raw = pixels.astype(np.float32)
    for name in ("pixels", "narrow", "wide", "features"):
        if name == "pixels":
            z_all, decoded = raw, None
        else:
            enc = tell_apart() if name == "features" else reconstruct(4 if name == "narrow" else 64)
            with torch.no_grad():
                z = enc(images) if name == "features" else enc(images).chunk(2, -1)[0]
            mean, sd = standardise(z[train])
            z = (z - mean) / sd
            dec = train_decoder(z[train])
            with torch.no_grad():
                decoded = as_pixels(dec(z))
            models[name] = {"encoder": enc.state_dict(), "decoder": dec.state_dict(), "mean": mean, "sd": sd}
            saved[name] = {"train": z[train], "held": z[held]}
            z_all = z.numpy().reshape(len(z), -1)
        d = ((z_all[test][:, None] - z_all[train][None]) ** 2).sum(-1)
        near = np.argsort(d, axis=1)[:, :10]
        same = float((labels[train][near] == labels[test][:, None]).mean())
        rmse = float(np.sqrt(((decoded[test] - pixels[test]) ** 2).mean())) if decoded is not None else 0.0
        fd = judge.frechet(decoded[held], pixels[held]) if decoded is not None else 0.0
        one, five, full = probe(z_all, 1), probe(z_all, 5), probe(z_all, 0)
        print(f"{name:<11}{z_all.shape[1]:6d}    {rmse:6.4f}    {fd:6.2f}         {same:.3f}      "
              f"{one[0]:.3f} ({one[1]:.3f}) {five[0]:.3f} ({five[1]:.3f})   {full[0]:.3f}", flush=True)
        out["rows"][name] = {"numbers": z_all.shape[1], "rmse": round(rmse, 4), "fd": round(fd, 2), "same": round(same, 3),
                             "one": round(one[0], 3), "five": round(five[0], 3), "all": round(full[0], 3)}
        nearest[name], rebuilt[name] = train[near[:, :4]], decoded
    print("* share of the 10 nearest training latents that show the same digit as the test image")
    torch.save(models, "stage-one.pt")
    torch.save(saved, "latents.pt")
    # pictures for the lesson: the first 8 test digits with a different digit among the 4 nearest in any space
    mixed = np.any([(labels[n] != labels[test][:, None]).any(1) for n in nearest.values()], axis=0)
    shown = np.flatnonzero(mixed)[:8]
    print(f"{mixed.sum()} of {len(test)} test digits have a different digit among their 4 nearest in some space;", end=" ")
    print(", ".join(f"{name} {int((labels[n] != labels[test][:, None]).any(1).sum())}" for name, n in nearest.items()))
    out["pictures"] = {"image": grey(pixels[test[shown]]), "digit": labels[test[shown]].tolist(),
                       "near": {k: grey(pixels[n[shown]]) for k, n in nearest.items()},
                       "label": {k: labels[n[shown]].tolist() for k, n in nearest.items()},
                       "opening": {"image": grey(pixels[test[1]]), **{k: grey(rebuilt[k][test[1]]) for k in ("narrow", "features")}}}
    with open("encoders.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("saved stage-one.pt, latents.pt and encoders.json")

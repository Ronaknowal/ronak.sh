"""A plain VAE and two conditional VAEs on the 8 x 8 digits, each trained from three seeds.

    vae          q(z | x),     p(x | z),     prior N(0, I)           (the VAE lesson's beta = 1 model)
    cvae         q(z | x, y),  p(x | z, y),  prior N(0, I)
    cvae-prior   q(z | x, y),  p(x | z, y),  prior p(z | y) = N(m_y, s_y^2), learned per digit

y is the digit label, given to the networks as ten numbers with a 1 in place y (one-hot).
Every model has a two-number code, 32 tanh units in each network, a sigmoid output for the 64
pixel means and one learned noise scale s_x, and is trained exactly like the VAE lesson's
models: Adam, minibatches of 100, 30,000 steps, keeping the weights with the best validation
bound. The conditional bound is

    log p(x | y) >= E_q[log p(x | z, y)] - KL( q(z | x, y) || p(z | y) ),

and since p(x) >= p(x, y) = p(y) p(x | y), adding log p(y) gives a bound on log p(x) that can be
set beside the plain VAE's ELBO. p(y) is the share of each digit among the training images.
Writes cvae-models.json for the lesson's drawings and labs.
"""
import json
import math

import numpy as np
import torch
from torch import nn
from torch.distributions import Normal, kl_divergence

from hvae_common import HERE, code_classifier_accuracy, load_digit_splits, rounded

torch.set_num_threads(1)
KINDS = ["vae", "cvae", "cvae-prior"]
SEEDS = [0, 1, 2]


class DigitVAE(nn.Module):
    """kind 'vae' is layer for layer the VAE lesson's DigitVAE; the others add the label."""

    def __init__(self, kind, hidden=32, code=2, start_sx=0.1):
        super().__init__()
        extra = 0 if kind == "vae" else 10
        self.kind = kind
        self.encoder = nn.Sequential(nn.Linear(64 + extra, hidden), nn.Tanh(), nn.Linear(hidden, 2 * code))
        self.decoder = nn.Sequential(nn.Linear(code + extra, hidden), nn.Tanh(), nn.Linear(hidden, 64), nn.Sigmoid())
        self.log_sx = nn.Parameter(torch.tensor(math.log(start_sx)))
        if kind == "cvae-prior":
            self.prior_mean = nn.Parameter(torch.zeros(10, code))
            self.prior_log_var = nn.Parameter(torch.zeros(10, code))

    def with_label(self, v, y):
        return v if self.kind == "vae" else torch.cat([v, nn.functional.one_hot(y, 10).float()], dim=1)

    def q(self, x, y):
        mu, log_var = self.encoder(self.with_label(x, y)).chunk(2, dim=1)
        return Normal(mu, torch.exp(0.5 * log_var))

    def prior(self, y):
        if self.kind == "cvae-prior":
            return Normal(self.prior_mean[y], torch.exp(0.5 * self.prior_log_var[y]))
        return Normal(torch.zeros(len(y), 2), torch.ones(len(y), 2))

    def terms(self, x, y, eps=None):
        """Per image: the reconstruction term (one reparameterised draw) and the KL of each code number."""
        q = self.q(x, y)
        z = q.rsample() if eps is None else q.mean + q.stddev * eps
        r = self.decoder(self.with_label(z, y))
        log_lik = Normal(r, torch.exp(self.log_sx)).log_prob(x).sum(dim=1)
        return log_lik, kl_divergence(q, self.prior(y))              # shapes (n,) and (n, 2)


def train(kind, x_train, y_train, x_val, y_val, seed, steps=30000):
    """The VAE lesson's loop: Adam on minibatches of 100; keep the weights with the best validation
    bound, checked every 500 steps with one fixed set of noise draws."""
    torch.manual_seed(seed)
    model = DigitVAE(kind)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    val_eps = torch.randn(len(x_val), 2, generator=torch.Generator().manual_seed(99))
    best, best_state = -math.inf, None
    for step in range(1, steps + 1):
        rows = torch.randint(0, len(x_train), (100,))
        log_lik, kl = model.terms(x_train[rows], y_train[rows])
        loss = (-log_lik + kl.sum(dim=1)).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        if step % 500 == 0:
            with torch.no_grad():
                v_lik, v_kl = model.terms(x_val, y_val, val_eps)
                score = (v_lik - v_kl.sum(dim=1)).mean().item()
            if score > best:
                best, best_state = score, {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(best_state)
    return model


def per_image(model, x, y, draws=50):
    """Each image's reconstruction term (averaged over draws) and KL per code number."""
    with torch.no_grad():
        liks = torch.stack([model.terms(x, y)[0] for _ in range(draws)]).mean(dim=0)
        _, kl = model.terms(x, y)
    return liks.numpy(), kl.numpy()


pixels, labels, train_idx, val_idx, test_idx = load_digit_splits()
x_train, x_val, x_test = (torch.tensor(pixels[i], dtype=torch.float32) for i in (train_idx, val_idx, test_idx))
y_train, y_val, y_test = (torch.tensor(labels[i]) for i in (train_idx, val_idx, test_idx))
log_py = np.log(np.bincount(labels[train_idx], minlength=10) / len(train_idx))
print(f"images: train {len(train_idx)}, validation {len(val_idx)}, test {len(test_idx)}")
print("log p(y) from the training shares: from " + f"{log_py.min():.3f} to {log_py.max():.3f}" + f" (log 1/10 = {math.log(0.1):.3f})")

results, bounds, saved = {k: [] for k in KINDS}, {}, {}
for kind in KINDS:
    for seed in SEEDS:
        model = train(kind, x_train, y_train, x_val, y_val, seed)
        torch.manual_seed(1)
        split = {}
        for name, x, y, idx in (("train", x_train, y_train, train_idx), ("validation", x_val, y_val, val_idx), ("test", x_test, y_test, test_idx)):
            rec, kl = per_image(model, x, y)
            split[name] = (rec, kl, idx)
        rec, kl, _ = split["test"]
        cond = rec - kl.sum(axis=1)                                   # per test image
        bound_x = cond if kind == "vae" else cond + log_py[labels[test_idx]]
        bounds[(kind, seed)] = bound_x
        with torch.no_grad():
            q_train, q_test = model.q(x_train, y_train), model.q(x_test, y_test)
            r_test = model.decoder(model.with_label(q_test.mean, y_test))
            activity = q_train.mean.var(dim=0)
        row = {
            "seed": seed,
            "train": float((split["train"][0] - split["train"][1].sum(1)).mean()),
            "test_cond": float(cond.mean()), "test_bound_x": float(bound_x.mean()),
            "reconstruction": float(rec.mean()), "kl": float(kl.sum(1).mean()), "kl_codes": kl.mean(0).tolist(),
            "active": int((activity > 0.01).sum()), "s_x": math.exp(model.log_sx.item()),
            "pixel_error": float(((r_test - x_test) ** 2).mean()),
            "label_from_code": code_classifier_accuracy(q_train.mean.numpy(), labels[train_idx], q_test.mean.numpy(), labels[test_idx]),
        }
        results[kind].append(row)
        if seed == 0:
            layer = lambda seq, i: [rounded(seq[i].weight.detach().numpy().T, 5), rounded(seq[i].bias.detach().numpy(), 5)]
            saved[kind] = {
                "encoder": layer(model.encoder, 0) + layer(model.encoder, 2),
                "decoder": layer(model.decoder, 0) + layer(model.decoder, 2),
                "log_sx": round(model.log_sx.item(), 5),
                "train_mu": rounded(q_train.mean.numpy(), 3), "train_sigma": rounded(q_train.stddev.numpy(), 4),
                "test_mu": rounded(q_test.mean.numpy(), 3),
            }
            if kind == "cvae-prior":
                saved[kind]["prior_mean"] = rounded(model.prior_mean.detach().numpy(), 4)
                saved[kind]["prior_sd"] = rounded(torch.exp(0.5 * model.prior_log_var).detach().numpy(), 4)

names = {"vae": "VAE", "cvae": "CVAE, N(0, I) prior", "cvae-prior": "CVAE, learned p(z | y)"}
print("\nTest images, nats per image, three seeds each (seed 0 / 1 / 2).")
print("bound on log p(x): the ELBO for the VAE; the conditional bound plus log p(y) for the CVAEs")
for kind in KINDS:
    print(f"\n{names[kind]}")
    print("  seed   bound on log p(x)   bound on log p(x|y)   reconstruction    KL     active   s_x    pixel error   digit read off code")
    for r in results[kind]:
        cond = f"{r['test_cond']:10.2f}" if kind != "vae" else "         -"
        print(f"   {r['seed']}         {r['test_bound_x']:7.2f}           {cond}          {r['reconstruction']:8.2f}     {r['kl']:6.2f}   {r['active']} of 2  {r['s_x']:.3f}    {r['pixel_error']:.4f}        {r['label_from_code']:.3f}")

print("\nHow big a difference has to be before it means anything: the spread over seeds, and the standard")
print("error of the per-image difference between two models trained from the same seed (271 test images).")
spread = {k: max(r["test_bound_x"] for r in results[k]) - min(r["test_bound_x"] for r in results[k]) for k in KINDS}
for k in KINDS:
    mean = np.mean([r["test_bound_x"] for r in results[k]])
    print(f"  {names[k]:26s} mean {mean:6.2f}, range over seeds {spread[k]:.2f}")
for a, b in (("cvae", "vae"), ("cvae-prior", "vae"), ("cvae-prior", "cvae")):
    diffs = [bounds[(a, s)] - bounds[(b, s)] for s in SEEDS]
    print(f"  {names[a]} minus {names[b]}: " + ", ".join(f"{d.mean():+.2f} (se {d.std(ddof=1) / math.sqrt(len(d)):.2f})" for d in diffs))

with open(HERE / "cvae-models.json", "w", encoding="utf-8") as f:
    json.dump({"train_labels": labels[train_idx].tolist(), "test_labels": labels[test_idx].tolist(),
               "models": saved, "results": results}, f)
print("saved cvae-models.json")

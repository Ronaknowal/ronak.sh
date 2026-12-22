"""Two-layer hierarchical VAEs on the 8 x 8 digits: bottom-up against top-down (ladder) inference,
each with and without a KL warm-up, each trained from three seeds.

Numbering used throughout (generation order): z1 is the TOP code, drawn first from N(0, I);
z2 is the BOTTOM code, drawn from p(z2 | z1); the decoder reads only z2.  (The ladder VAE paper
and Burda et al. number the other way, from the data upwards.)

    generative model   p(z1) = N(0, I),  p(z2 | z1) = N(mu_p(z1), s_p(z1)^2),  p(x | z2) = N(r(z2), s_x^2 I)

    bottom-up          q(z2 | x) from the pixels, then q(z1 | z2) from the drawn z2
    top-down (ladder)  a deterministic pass d = h(x) gives q(z1 | x) and a bottom estimate (m_hat, s_hat);
                       after z1 is drawn, q(z2 | z1, x) merges that estimate with the prior p(z2 | z1)
                       by precision weighting (Sonderby et al., 2016, equations 17-18):
                           1/s_q^2 = 1/s_hat^2 + 1/s_p^2,   m_q = s_q^2 (m_hat/s_hat^2 + mu_p/s_p^2)

Both codes have two numbers; every network has 32 tanh units, as in the VAE lesson.  Training is
the VAE lesson's loop (Adam, minibatches of 100, 30,000 steps, best validation bound kept).
Warm-up multiplies both KL terms by a weight rising from 0 to 1 over the first 6,000 steps.
Writes hvae-models.json for the lesson's drawings and labs, and hvae-weights.json with the
weights of all twelve models.
"""
import json
import math

import numpy as np
import torch
from torch import nn
from torch.distributions import Normal, kl_divergence

from hvae_common import HERE, code_classifier_accuracy, load_digit_splits, logmeanexp, nearest, rounded

torch.set_num_threads(1)
SEEDS = [0, 1, 2]
KINDS = [("bottom-up", False), ("bottom-up", True), ("top-down", False), ("top-down", True)]
H = 32


def mlp(n_in, n_out):
    return nn.Sequential(nn.Linear(n_in, H), nn.Tanh(), nn.Linear(H, n_out))


def gaussian(params):
    mean, log_var = params.chunk(2, dim=-1)
    return Normal(mean, torch.exp(0.5 * log_var))


class TwoLayerVAE(nn.Module):
    def __init__(self, inference):
        super().__init__()
        self.inference = inference
        self.prior2 = mlp(2, 4)                                         # z1 -> (mu_p, log s_p^2) of z2
        self.decoder = nn.Sequential(nn.Linear(2, H), nn.Tanh(), nn.Linear(H, 64), nn.Sigmoid())
        self.log_sx = nn.Parameter(torch.tensor(math.log(0.1)))
        if inference == "bottom-up":
            self.q2 = mlp(64, 4)                                        # x -> q(z2 | x)
            self.q1 = mlp(2, 4)                                         # z2 -> q(z1 | z2)
        else:
            self.up = nn.Sequential(nn.Linear(64, H), nn.Tanh())        # d = h(x)
            self.hat2 = nn.Linear(H, 4)                                 # bottom estimate (m_hat, log s_hat^2)
            self.q1 = nn.Sequential(nn.Linear(H, H), nn.Tanh(), nn.Linear(H, 4))   # q(z1 | x)

    def p2(self, z1):
        return gaussian(self.prior2(z1))

    def posterior(self, x, eps1=None, eps2=None):
        """Draws z1 and z2 from q; returns them with the distributions the bound needs."""
        draw = lambda dist, eps: dist.rsample() if eps is None else dist.mean + dist.stddev * eps
        if self.inference == "bottom-up":
            q2 = gaussian(self.q2(x))
            z2 = draw(q2, eps2)
            q1 = gaussian(self.q1(z2))
            z1 = draw(q1, eps1)
            p2 = self.p2(z1)
        else:
            d = self.up(x)
            q1 = gaussian(self.q1(d))
            z1 = draw(q1, eps1)
            p2 = self.p2(z1)
            hat = gaussian(self.hat2(d))
            prec = hat.stddev ** -2 + p2.stddev ** -2
            q2 = Normal((hat.mean * hat.stddev ** -2 + p2.mean * p2.stddev ** -2) / prec, prec ** -0.5)
            z2 = draw(q2, eps2)
        return z1, z2, q1, q2, p2

    def terms(self, x, eps1=None, eps2=None):
        """Per image: reconstruction, the top layer's KL and the bottom layer's KL (one draw)."""
        z1, z2, q1, q2, p2 = self.posterior(x, eps1, eps2)
        log_lik = Normal(self.decoder(z2), torch.exp(self.log_sx)).log_prob(x).sum(dim=1)
        kl1 = kl_divergence(q1, Normal(0.0, 1.0)).sum(dim=1)
        if self.inference == "bottom-up":                               # z1 is drawn after z2: a one-draw estimate
            kl2 = (q2.log_prob(z2) - p2.log_prob(z2)).sum(dim=1)
        else:                                                           # z2's prior is known once z1 is drawn
            kl2 = kl_divergence(q2, p2).sum(dim=1)
        return log_lik, kl1, kl2

    def log_weights(self, x, k):
        """log p(x, z1, z2) - log q(z1, z2 | x) for k draws per image, shape (k, images)."""
        rows = []
        for _ in range(k):
            z1, z2, q1, q2, p2 = self.posterior(x)
            lp = (Normal(self.decoder(z2), torch.exp(self.log_sx)).log_prob(x).sum(1)
                  + Normal(0.0, 1.0).log_prob(z1).sum(1) + p2.log_prob(z2).sum(1))
            rows.append(lp - q1.log_prob(z1).sum(1) - q2.log_prob(z2).sum(1))
        return torch.stack(rows)


def train(inference, warm, x_train, x_val, seed, steps=30000, warm_steps=6000):
    torch.manual_seed(seed)
    model = TwoLayerVAE(inference)
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    g = torch.Generator().manual_seed(99)
    val_eps = (torch.randn(len(x_val), 2, generator=g), torch.randn(len(x_val), 2, generator=g))
    best, best_state = -math.inf, None
    for step in range(1, steps + 1):
        rows = torch.randint(0, len(x_train), (100,))
        log_lik, kl1, kl2 = model.terms(x_train[rows])
        weight = min(1.0, step / warm_steps) if warm else 1.0
        loss = (-log_lik + weight * (kl1 + kl2)).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        if step % 500 == 0:
            with torch.no_grad():
                v = model.terms(x_val, *val_eps)
                score = (v[0] - v[1] - v[2]).mean().item()
            if score > best:
                best, best_state = score, {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(best_state)
    return model


pixels, labels, train_idx, val_idx, test_idx = load_digit_splits()
x_train, x_val, x_test = (torch.tensor(pixels[i], dtype=torch.float32) for i in (train_idx, val_idx, test_idx))
print(f"images: train {len(train_idx)}, validation {len(val_idx)}, test {len(test_idx)}")


def evaluate(model, seed):
    """Bound and its parts on the test images, activity of each code, importance-weighted estimate,
    and an audit of 1,000 ancestral samples."""
    torch.manual_seed(1)
    with torch.no_grad():
        parts = [torch.stack(t) for t in zip(*[model.terms(x_test) for _ in range(50)])]
        rec, kl1, kl2 = (p.mean(dim=0).numpy() for p in parts)
        lw = model.log_weights(x_test, 1000).numpy()
        l1000 = logmeanexp(lw, axis=0)
        # activity: how much each posterior mean moves with the image (Burda et al.); z1 and z2 at q's means
        z1, z2, q1, q2, _ = model.posterior(x_train, torch.zeros(len(x_train), 2), torch.zeros(len(x_train), 2))
        act1, act2 = q1.mean.var(dim=0), q2.mean.var(dim=0)
        tz1, tz2, tq1, tq2, _ = model.posterior(x_test, torch.zeros(len(x_test), 2), torch.zeros(len(x_test), 2))
        # yardstick of the VAE lesson: 95th percentile of decoded test images' distance to the nearest training image
        threshold = float(np.quantile(nearest(model.decoder(tq2.mean).numpy(), pixels[train_idx])[0], 0.95))
        g = torch.Generator().manual_seed(42)
        s1 = torch.randn(1000, 2, generator=g)
        p2 = model.p2(s1)
        s2 = p2.mean + p2.stddev * torch.randn(1000, 2, generator=g)
        dist, idx = nearest(model.decoder(s2).numpy(), pixels[train_idx])
        off = dist > threshold
    counts = np.bincount(labels[train_idx][idx[~off]], minlength=10)
    return {
        "seed": seed, "elbo": float((rec - kl1 - kl2).mean()), "reconstruction": float(rec.mean()),
        "kl_top": float(kl1.mean()), "kl_bottom": float(kl2.mean()), "l1000": float(l1000.mean()),
        "active_top": int((act1 > 0.01).sum()), "active_bottom": int((act2 > 0.01).sum()),
        "s_x": math.exp(model.log_sx.item()),
        "digit_from_top": code_classifier_accuracy(q1.mean.numpy(), labels[train_idx], tq1.mean.numpy(), labels[test_idx]),
        "off": float(off.mean()), "counts": counts.tolist(),
        "per_image_elbo": (rec - kl1 - kl2).tolist(), "per_image_l1000": l1000.tolist(),
    }, (q1.mean.numpy(), q2.mean.numpy())


results, saved, weights = {}, {}, {}
for inference, warm in KINDS:
    name = inference + (" + warm-up" if warm else "")
    results[name] = []
    for seed in SEEDS:
        model = train(inference, warm, x_train, x_val, seed)
        row, (m1, m2) = evaluate(model, seed)
        results[name].append(row)
        weights[f"{name}, seed {seed}"] = {k: rounded(v.detach().numpy(), 6) for k, v in model.state_dict().items()}
        if seed == 0:
            layer = lambda lin: [rounded(lin.weight.detach().numpy().T, 5), rounded(lin.bias.detach().numpy(), 5)]
            saved[name] = {"prior2": layer(model.prior2[0]) + layer(model.prior2[2]),
                           "decoder": layer(model.decoder[0]) + layer(model.decoder[2]),
                           "log_sx": round(model.log_sx.item(), 5),
                           "train_top": rounded(m1, 3), "train_bottom": rounded(m2, 3)}
            if inference == "top-down":
                saved[name]["up"] = layer(model.up[0]); saved[name]["hat2"] = layer(model.hat2)
                saved[name]["q1"] = layer(model.q1[0]) + layer(model.q1[2])

print("\nTest images, nats per image; one row per seed (0, 1, 2)")
print("ELBO = reconstruction - KL top - KL bottom; L1000: importance-weighted bound with 1,000 draws")
print("KL bottom: the closed-form KL(q(z2 | z1, x) || p(z2 | z1)) for top-down inference; for bottom-up")
print("inference, where z1 is drawn after z2, the one-draw average of log q(z2 | x) - log p(z2 | z1)")
for name, rows in results.items():
    print(f"\n{name}")
    print("  seed    ELBO    L1000   recon   KL top  KL bottom  active top  active bottom  digit from top   s_x")
    for r in rows:
        print(f"   {r['seed']}   {r['elbo']:6.2f}  {r['l1000']:6.2f}  {r['reconstruction']:6.2f}   {r['kl_top']:5.2f}    {r['kl_bottom']:5.2f}      {r['active_top']} of 2       {r['active_bottom']} of 2          {r['digit_from_top']:.3f}       {r['s_x']:.3f}")

print("\n1,000 samples drawn top to bottom from each model: off the data, and digits among on-data images")
for name, rows in results.items():
    for r in rows:
        print(f"  {name:22s} seed {r['seed']}:  off {r['off']:.3f}   {r['counts']}")

print("\nSpread over seeds of the mean test ELBO and L1000, and the standard error of the per-image")
print("ELBO and L1000 differences between two kinds trained from the same seed")
for name, rows in results.items():
    e = [r["elbo"] for r in rows]; l = [r["l1000"] for r in rows]
    print(f"  {name:22s} ELBO mean {np.mean(e):6.2f} range {max(e) - min(e):.2f};  L1000 mean {np.mean(l):6.2f} range {max(l) - min(l):.2f}")
for a, b in (("top-down", "bottom-up"), ("top-down + warm-up", "bottom-up + warm-up"), ("bottom-up + warm-up", "bottom-up"), ("top-down + warm-up", "top-down")):
    d = [np.array(results[a][s]["per_image_elbo"]) - np.array(results[b][s]["per_image_elbo"]) for s in range(3)]
    print(f"  {a} minus {b}: " + ", ".join(f"{x.mean():+.2f} (se {x.std(ddof=1) / math.sqrt(len(x)):.2f})" for x in d))
    d = [np.array(results[a][s]["per_image_l1000"]) - np.array(results[b][s]["per_image_l1000"]) for s in range(3)]
    print(f"  {'':{len(a) + len(b) + 7}s} L1000: " + ", ".join(f"{x.mean():+.2f} (se {x.std(ddof=1) / math.sqrt(len(x)):.2f})" for x in d))

for rows in results.values():
    for r in rows:
        del r["per_image_elbo"], r["per_image_l1000"]
with open(HERE / "hvae-models.json", "w", encoding="utf-8") as f:
    json.dump({"train_labels": labels[train_idx].tolist(), "models": saved, "results": results}, f)
with open(HERE / "hvae-weights.json", "w", encoding="utf-8") as f:
    json.dump(weights, f)
print("saved hvae-models.json and hvae-weights.json (every model's weights)")

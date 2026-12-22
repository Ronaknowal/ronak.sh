"""Variational autoencoders on the 8 x 8 digits, with a two-number code as in the autoencoder
lesson, trained at several values of beta:

    loss = -E_q[log p(x | z)] + beta * KL( q(z | x) || N(0, I) )

Encoder: 64 pixels -> 32 tanh -> (mu, log sigma^2), two of each.
Decoder: 2 -> 32 tanh -> 64 sigmoid means r;  p(x | z) = N(r, s_x^2 I) with one learned s_x.
beta = 1 is the ELBO itself.  Writes digits-models.json for the lesson's drawings.
"""
import json
import math

import numpy as np
import torch
from torch import nn
from torch.distributions import Normal, kl_divergence

from vae_common import HERE, load_digit_splits, rounded

torch.set_num_threads(4)


class DigitVAE(nn.Module):
    def __init__(self, hidden=32, code=2, start_sx=0.1):
        super().__init__()
        self.encoder = nn.Sequential(nn.Linear(64, hidden), nn.Tanh(), nn.Linear(hidden, 2 * code))
        self.decoder = nn.Sequential(nn.Linear(code, hidden), nn.Tanh(), nn.Linear(hidden, 64), nn.Sigmoid())
        self.log_sx = nn.Parameter(torch.tensor(math.log(start_sx)))

    def q(self, x):
        mu, log_var = self.encoder(x).chunk(2, dim=1)
        return Normal(mu, torch.exp(0.5 * log_var))

    def terms(self, x, eps=None):
        """Per image: the reconstruction term (one reparameterised draw) and the KL of each code number."""
        q = self.q(x)
        z = q.rsample() if eps is None else q.mean + q.stddev * eps
        r = self.decoder(z)
        log_lik = Normal(r, torch.exp(self.log_sx)).log_prob(x).sum(dim=1)
        return log_lik, kl_divergence(q, Normal(0.0, 1.0))           # shapes (n,) and (n, 2)


def train(x_train, x_val, beta, seed, steps=30000):
    """Adam on minibatches of 100; keep the weights with the best validation objective,
    checked every 500 steps with one fixed set of noise draws."""
    torch.manual_seed(seed)
    model = DigitVAE()
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    val_eps = torch.randn(len(x_val), model.decoder[0].in_features, generator=torch.Generator().manual_seed(99))
    best, best_state, best_step = -math.inf, None, 0
    for step in range(1, steps + 1):
        rows = torch.randint(0, len(x_train), (100,))
        log_lik, kl = model.terms(x_train[rows])
        loss = (-log_lik + beta * kl.sum(dim=1)).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        if step % 500 == 0:
            with torch.no_grad():
                v_lik, v_kl = model.terms(x_val, val_eps)
                score = (v_lik - beta * v_kl.sum(dim=1)).mean().item()
            if score > best:
                best, best_step = score, step
                best_state = {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(best_state)
    return model, best_step


pixels, labels, train_idx, val_idx, test_idx = load_digit_splits()
x_train, x_val, x_test = (torch.tensor(pixels[i], dtype=torch.float32) for i in (train_idx, val_idx, test_idx))
print(f"images: train {len(train_idx)}, validation {len(val_idx)}, test {len(test_idx)}")


def evaluate(model, x, draws=50):
    """Mean reconstruction term (averaged over draws) and mean KL of each code number, per image."""
    with torch.no_grad():
        liks = torch.stack([model.terms(x)[0] for _ in range(draws)]).mean(dim=0)
        _, kl = model.terms(x)
    return liks.mean().item(), kl.mean(dim=0).numpy()


betas = [0.25, 1.0, 4.0, 8.0, 16.0]
out = {"betas": betas, "train": {"labels": labels[train_idx].tolist()}, "models": {}}
rows = []
for beta in betas:
    model, best_step = train(x_train, x_val, beta, seed=0)
    torch.manual_seed(1)
    split_elbo = {}
    for name, x in (("train", x_train), ("validation", x_val), ("test", x_test)):
        rec, per_code = evaluate(model, x)
        split_elbo[name] = float(rec - per_code.sum())
    with torch.no_grad():
        q_test, q_train = model.q(x_test), model.q(x_train)
        mean_error = ((model.decoder(q_test.mean) - x_test) ** 2).mean().item()
        activity = q_train.mean.var(dim=0)                           # A_u: how much each mean moves with x
    rows.append((beta, split_elbo, rec, per_code, int((activity > 0.01).sum()), math.exp(model.log_sx.item()), mean_error, best_step))
    weights = [model.decoder[0].weight.detach().numpy().T, model.decoder[0].bias.detach().numpy(),
               model.decoder[2].weight.detach().numpy().T, model.decoder[2].bias.detach().numpy()]
    enc = [model.encoder[0].weight.detach().numpy().T, model.encoder[0].bias.detach().numpy(),
           model.encoder[2].weight.detach().numpy().T, model.encoder[2].bias.detach().numpy()]
    out["models"][str(beta)] = {
        "decoder": [rounded(w, 5) for w in weights], "encoder": [rounded(w, 5) for w in enc],
        "log_sx": round(model.log_sx.item(), 5),
        "train_mu": rounded(q_train.mean.numpy(), 3), "train_sigma": rounded(q_train.stddev.numpy(), 4),
        "elbo": split_elbo, "test": {"reconstruction": rec, "kl": per_code.tolist(), "mean_error": mean_error}}

print("\nELBO (beta = 1 bound) in nats per image; reconstruction averaged over 50 draws")
print("  beta     train   validation    test")
for beta, e, *_ in rows:
    print(f"{beta:6.2f}  {e['train']:8.2f}   {e['validation']:8.2f}   {e['test']:8.2f}")
print("\ntest images: the two terms, and what the code does")
print("  beta   reconstruction    KL    KL code 1  KL code 2   active   s_x    pixel error of mean   kept step")
for beta, e, rec, per_code, active, sx, err, step in rows:
    print(f"{beta:6.2f}   {rec:10.2f}   {per_code.sum():7.2f}   {per_code[0]:7.2f}   {per_code[1]:8.2f}     {active} of 2  {sx:.3f}     {err:.4f}         {step}")

with open(HERE / "digits-models.json", "w", encoding="utf-8") as f:
    json.dump(out, f)
print("saved digits-models.json")

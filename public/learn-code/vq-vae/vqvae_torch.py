"""The digits VQ-VAE in PyTorch: checked against vqvae_numpy.py on one state, then trained with
several codebook sizes, three ways of keeping rows in use, and a fixed grid instead of a codebook
(about 5 minutes on one CPU thread, longer on a busy machine). Writes vq-models.json for the lesson's drawings."""
import json
import math

import numpy as np
import torch
import torch.nn as nn

import vqvae_numpy as ref
from vq_common import HERE, init_params, load_digit_splits, perplexity, rounded

torch.set_num_threads(1)
BETA = 0.25


def to_quarters(x):
    g = x.reshape(-1, 8, 8)
    return torch.stack([g[:, :4, :4], g[:, :4, 4:], g[:, 4:, :4], g[:, 4:, 4:]], 1).reshape(-1, 4, 16)


class VQVAE(nn.Module):
    def __init__(self, K, init=None, width=2, fsq_levels=None):
        super().__init__()
        self.encoder = nn.Sequential(nn.Linear(16, 32), nn.Tanh(), nn.Linear(32, width))
        self.decoder = nn.Sequential(nn.Linear(4 * width, 32), nn.Tanh(), nn.Linear(32, 64), nn.Sigmoid())
        self.codebook = nn.Parameter(torch.empty(K, width).uniform_(-1 / K, 1 / K))
        self.fsq_levels = fsq_levels
        if init is not None:
            self.load_numpy(init)

    def load_numpy(self, init):
        """Copy NumPy weights; nn.Linear stores (outputs, inputs), the transpose."""
        with torch.no_grad():
            for layer, (w, b) in zip([self.encoder[0], self.encoder[2], self.decoder[0], self.decoder[2]],
                                     [("W1", "b1"), ("W2", "b2"), ("V1", "c1"), ("V2", "c2")]):
                layer.weight.copy_(torch.tensor(init[w].T))
                layer.bias.copy_(torch.tensor(init[b]))
            self.codebook.copy_(torch.tensor(init["E"]))

    def quantise(self, z_e):
        if self.fsq_levels:    # finite scalar quantisation: bound each number, round it to a level
            half = (self.fsq_levels - 1) / 2
            bounded = torch.tanh(z_e) * half
            z_q = torch.round(bounded)
            index = ((z_q[..., 0] + half) * self.fsq_levels + (z_q[..., 1] + half)).long()
            return bounded + (z_q - bounded).detach(), z_q, index, bounded
        index = torch.cdist(z_e.reshape(-1, z_e.shape[-1]), self.codebook).argmin(1).reshape(z_e.shape[:-1])
        z_q = self.codebook[index]
        return z_e + (z_q - z_e).detach(), z_q, index, z_e

    def forward(self, x):
        z_e = self.encoder(to_quarters(x))
        z_st, z_q, index, z_b = self.quantise(z_e)
        return z_e, z_q, index, self.decoder(z_st.reshape(len(x), -1))

    def losses(self, x):
        z_e, z_q, index, r = self(x)
        rec = ((x - r) ** 2).sum(1).mean()
        if self.fsq_levels:
            return rec, rec, index, z_e
        codebook = ((z_e.detach() - z_q) ** 2).sum(-1).sum(-1).mean()
        commitment = ((z_e - z_q.detach()) ** 2).sum(-1).sum(-1).mean()
        return rec + codebook + BETA * commitment, rec, index, z_e


def train(model, X, V, seed, steps=6000, ema=False, restarts=False):
    """Adam on minibatches of 100; returns the weights with the best validation loss (every 500)."""
    params = [p for name, p in model.named_parameters() if not (ema and name == "codebook")]
    opt = torch.optim.Adam(params, lr=2e-3)
    gen = torch.Generator().manual_seed(seed)
    K = model.codebook.shape[0]
    count, total = torch.ones(K), model.codebook.detach().clone()
    used = torch.zeros(K)
    best, state = math.inf, None
    for t in range(1, steps + 1):
        x = X[torch.randint(len(X), (100,), generator=gen)]
        if ema:   # the codebook term is replaced by moving averages of the assigned outputs
            z_e, z_q, index, r = model(x)
            loss = ((x - r) ** 2).sum(1).mean() + BETA * ((z_e - z_q.detach()) ** 2).sum(-1).sum(-1).mean()
            with torch.no_grad():
                onehot = nn.functional.one_hot(index.flatten(), K).double()
                count = 0.99 * count + 0.01 * onehot.sum(0)
                total = 0.99 * total + 0.01 * onehot.T @ z_e.detach().reshape(-1, z_e.shape[-1]).double()
                model.codebook.copy_((total / count[:, None]).float())
        else:
            loss, _, index, z_e = model.losses(x)
        opt.zero_grad()
        loss.backward()
        opt.step()
        used += torch.bincount(index.flatten(), minlength=K)
        if restarts and t % 200 == 0:   # rows unused for 200 steps jump to a random encoder output
            with torch.no_grad():
                flat = z_e.detach().reshape(-1, z_e.shape[-1])
                for k in torch.nonzero(used == 0).flatten():
                    model.codebook[k] = flat[torch.randint(len(flat), (1,), generator=gen)][0]
            used.zero_()
        if t % 500 == 0:
            with torch.no_grad():
                score = model.losses(V)[0].item()
            if score < best:
                best, state = score, {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(state)
    return model


def report(model, data):
    with torch.no_grad():
        out = {}
        for name, x in data.items():
            z_e, z_q, index, r = model(x)
            out[name] = {"pixel_error": ((x - r) ** 2).mean().item(), "index": index.numpy()}
        out["z_e_train"] = model.encoder(to_quarters(data["train"])).numpy()
    return out


if __name__ == "__main__":
    pixels, labels, tr, va, te = load_digit_splits()
    data = {k: torch.tensor(pixels[v], dtype=torch.float32) for k, v in [("train", tr), ("val", va), ("test", te)]}

    # 1. Same weights, same 8 images: PyTorch against the NumPy programme.
    init = init_params(16, seed=1)
    x8 = pixels[tr[:8]]
    loss_np, cache = ref.forward(init, x8)
    grads_np, _ = ref.backward(init, x8, cache)
    m64 = VQVAE(16).double()
    m64.load_numpy(init)
    loss_t = m64.losses(torch.tensor(x8))[0]
    loss_t.backward()
    print("one state, 8 images, NumPy against PyTorch")
    print(f"  loss  NumPy {loss_np:.10f}   PyTorch {loss_t.item():.10f}")
    pairs = [("encoder W1", grads_np["W1"], m64.encoder[0].weight.grad.T), ("encoder W2", grads_np["W2"], m64.encoder[2].weight.grad.T),
             ("decoder V1", grads_np["V1"], m64.decoder[0].weight.grad.T), ("codebook", grads_np["E"], m64.codebook.grad)]
    for name, a, b in pairs:
        print(f"  {name:10s} largest gradient difference {np.abs(a - b.numpy()).max():.1e}")

    # 2. Training runs.
    runs, saved = {}, {}
    plan = [("K=4", dict(K=4)), ("K=16", dict(K=16, init=init)), ("K=64", dict(K=64)), ("K=256", dict(K=256)),
            ("far start", dict(K=64, far=True)), ("far start + restarts", dict(K=64, far=True, restarts=True)),
            ("far start + EMA", dict(K=64, far=True, ema=True)), ("grid 5 x 5", dict(K=25, fsq=5))]
    print("\nrun                    bits   test pixel error   rows used   perplexity")
    for name, cfg in plan:
        torch.manual_seed(3)
        model = VQVAE(cfg["K"], cfg.get("init"), fsq_levels=cfg.get("fsq"))
        if cfg.get("far"):
            with torch.no_grad():
                model.codebook.normal_(0.0, 2.0)
        start = model.codebook.detach().clone().numpy()
        train(model, data["train"], data["val"], seed=4, ema=cfg.get("ema", False), restarts=cfg.get("restarts", False))
        res = report(model, data)
        K = cfg["K"]
        idx = res["train"]["index"]
        used = int((np.bincount(idx.ravel(), minlength=K) > 0).sum())
        runs[name] = {"K": K, "bits": 4 * math.log2(K), "test_pixel_error": res["test"]["pixel_error"],
                      "train_pixel_error": res["train"]["pixel_error"], "rows_used": used,
                      "perplexity": perplexity(idx, K), "usage": np.bincount(idx.ravel(), minlength=K).tolist()}
        print(f"{name:22s} {4 * math.log2(K):5.1f}   {res['test']['pixel_error']:.4f}            "
              f"{used:3d} of {K:<3d}  {perplexity(idx, K):6.2f}")
        saved[name] = (model, res, start)

    # 3. Saved results for the drawings.
    main, res, _ = saved["K=16"]
    sd = {k: v.numpy() for k, v in main.state_dict().items()}
    far, far_res, far_start = saved["far start"]
    grid, grid_res, _ = saved["grid 5 x 5"]
    with torch.no_grad():
        grid_points = grid.quantise(grid.encoder(to_quarters(data["train"])))[3].numpy()
    out = {
        "quarters": ["top-left", "top-right", "bottom-left", "bottom-right"],
        "main": {"K": 16, "codebook": rounded(sd["codebook"]),
                 "encoder": {"W1": rounded(sd["encoder.0.weight"].T), "b1": rounded(sd["encoder.0.bias"]),
                             "W2": rounded(sd["encoder.2.weight"].T), "b2": rounded(sd["encoder.2.bias"])},
                 "decoder": {"V1": rounded(sd["decoder.0.weight"].T), "c1": rounded(sd["decoder.0.bias"]),
                             "V2": rounded(sd["decoder.2.weight"].T), "c2": rounded(sd["decoder.2.bias"])},
                 "z_e_train": rounded(res["z_e_train"], 4),
                 "codes": {k: res[k]["index"].tolist() for k in ["train", "val", "test"]}},
        "far": {"start": rounded(far_start, 4), "codebook": rounded(far.codebook.detach().numpy(), 4),
                "z_e_train": rounded(far_res["z_e_train"], 4)},
        "grid": {"levels": 5, "points": rounded(grid_points[::4], 4)},
        "labels": {"train": labels[tr].tolist(), "val": labels[va].tolist(), "test": labels[te].tolist()},
        "runs": runs,
    }
    (HERE / "vq-models.json").write_text(json.dumps(out, separators=(",", ":")))
    print("\nwrote vq-models.json")

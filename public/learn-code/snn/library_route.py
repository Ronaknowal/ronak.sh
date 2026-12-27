"""The library route: the same network in PyTorch, with autograd and a custom spike function whose
backward pass is the surrogate. On one batch of 64 trials from each final world (untrained
network, the SNN's chosen settings) it compares the loss and both weight gradients with the
hand-written backpropagation through time of snnlib.py, in float64.

This checks that snnlib implements its own surrogate definition correctly; it says nothing about
whether a surrogate is a good idea."""
import json, os, sys
import numpy as np
import torch
import snnlib as L, plan as P

sys.stdout.reconfigure(encoding="utf-8")
torch.set_num_threads(1)
L.DTYPE = np.float64


class Spike(torch.autograd.Function):
    @staticmethod
    def forward(ctx, v_minus_theta, k_psi):
        ctx.save_for_backward(v_minus_theta)
        ctx.k_psi = k_psi
        return (v_minus_theta > 0).to(v_minus_theta.dtype)

    @staticmethod
    def backward(ctx, grad):
        (u,) = ctx.saved_tensors
        return grad / (ctx.k_psi * u.abs() + 1.0) ** 2, None


def torch_loss(x, y, W_in, W_out, c, dt=1.0):
    a, b, bo = np.exp(-dt / c["tau_syn"]), np.exp(-dt / c["tau_m"]), np.exp(-dt / L.TAU_OUT)
    gain, gain_out = c["tau_m"] * (1 - b), L.TAU_OUT * (1 - bo)
    B, steps, _ = x.shape
    I = torch.zeros(B, P.HIDDEN, dtype=torch.float64); V = torch.zeros_like(I)
    Io = torch.zeros(B, L.N_CLASS, dtype=torch.float64); Vo = torch.zeros_like(Io)
    hx = x @ W_in
    kept = []
    for t in range(steps):
        S = Spike.apply(V - L.THETA, c["k_psi"])
        kept.append(Vo)
        Io, Vo, I, V = (a * Io + S @ W_out, bo * Vo + gain_out * Io,
                        a * I + hx[:, t], (b * V + gain * I) * (1.0 - S.detach()))   # detached reset
    scores = torch.stack(kept).max(0).values
    return torch.nn.functional.cross_entropy(scores, y)


chosen = json.load(open(os.path.join(P.RUNS, "chosen.json")))
c = chosen["SNN (surrogate)"]["settings"]
rows = []
for w in P.FINAL_WORLDS:
    times, y, _ = L.make_world(w, 64)
    x = L.raster(times).astype(np.float64)
    S = L.Stack([c], hidden=P.HIDDEN, seed=w)
    loss, gi, go, _ = S.loss_and_grads(x, y)
    Wi = torch.tensor(S.W_in[0], requires_grad=True); Wo = torch.tensor(S.W_out[0], requires_grad=True)
    tl = torch_loss(torch.tensor(x), torch.tensor(y), Wi, Wo, c)
    tl.backward()
    rel = lambda a, b: float(np.abs(a - b).max() / np.abs(b).max())
    r = dict(world=int(w), loss_numpy=float(loss[0]), loss_torch=float(tl), rel_W_in=rel(gi[0], Wi.grad.numpy()), rel_W_out=rel(go[0], Wo.grad.numpy()))
    rows.append(r)
    print(f"world {w}: loss {r['loss_numpy']:.12f} (NumPy) {r['loss_torch']:.12f} (PyTorch); largest gradient difference, "
          f"relative to the largest gradient: W_in {r['rel_W_in']:.1e}, W_out {r['rel_W_out']:.1e}")
print("torch", torch.__version__, "numpy", np.__version__)
json.dump(rows, open(os.path.join(P.RUNS, "library-route.json"), "w"))

"""Library route check: the same network in PyTorch with autograd and a custom spike function.
Compares loss and gradients with snnlib.loss_grad (hand-written BPTT)."""
import numpy as np, torch
import snnlib as L

torch.set_num_threads(1)


class Spike(torch.autograd.Function):
    @staticmethod
    def forward(ctx, u, beta_s):
        ctx.save_for_backward(u); ctx.beta_s = beta_s
        return (u > 0).to(u.dtype)

    @staticmethod
    def backward(ctx, g):
        (u,) = ctx.saved_tensors
        return g / (ctx.beta_s * u.abs() + 1.0) ** 2, None


def torch_loss(x, y, W1, W2, beta_s, dt=L.DT):
    a, b, bo = np.exp(-dt / L.TAU_SYN), np.exp(-dt / L.TAU_MEM), np.exp(-dt / L.TAU_OUT)
    n, steps, C = x.shape
    H, K = W2.shape
    I = torch.zeros(n, H, dtype=torch.float64); V = torch.zeros(n, H, dtype=torch.float64)
    F = torch.zeros(n, K, dtype=torch.float64); O = torch.zeros(n, K, dtype=torch.float64)
    hx = x @ W1
    rec = []
    for t in range(steps):
        S = Spike.apply(V - L.THETA, beta_s)
        rec.append(O)
        Fn = a * F + S @ W2
        On = bo * O + F
        In = a * I + hx[:, t]
        Vn = (b * V + I) * (1.0 - S.detach())
        I, V, F, O = In, Vn, Fn, On
    logit = torch.stack(rec).max(0).values
    return torch.nn.functional.cross_entropy(logit, y)


tm, y, _ = L.make_world(5, 64, V_SIZE=3, JIT_MS=1.0)
x = L.raster(tm).astype(np.float64)
W1, W2 = L.init(3, 16, 16, 2)
loss, dW1, dW2, _ = L.loss_grad(x, y, W1, W2, 5.0)
tW1 = torch.tensor(W1, requires_grad=True); tW2 = torch.tensor(W2, requires_grad=True)
tl = torch_loss(torch.tensor(x), torch.tensor(y), tW1, tW2, 5.0)
tl.backward()
print("loss numpy", loss, "torch", tl.item())
print("dW1 max abs diff", np.abs(dW1 - tW1.grad.numpy()).max(), "max abs", np.abs(dW1).max())
print("dW2 max abs diff", np.abs(dW2 - tW2.grad.numpy()).max(), "max abs", np.abs(dW2).max())

import sys, math
sys.path.insert(0, r"C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/vae")
import numpy as np, torch
from torch.distributions import Normal
src = open(r"C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/vae/vae_torch.py", encoding="utf-8").read()
src = src[:src.index("runs = {")].replace('HERE, make_ring', 'HERE, make_ring')
exec(compile(src, "vt", "exec"))
torch.set_num_threads(2)
def fit_iw(k=5, steps=20000, seed=5):
    torch.manual_seed(seed)
    net = RingVAE(); start = scratch.init_params(seed=0); copy_weights(net, start)
    opt = torch.optim.Adam(net.parameters(), lr=0.002); data = torch.tensor(x_train)
    for _ in range(steps):
        x = data[torch.randperm(len(data))[:100]]
        mu, lv = net.encoder(x).unbind(dim=1); s = torch.exp(0.5 * lv)
        eps = torch.randn(100, k); z = mu[:, None] + s[:, None] * eps
        r = net.decoder(z.reshape(-1, 1)).reshape(100, k, 2)
        lw = Normal(r, torch.exp(net.log_sx)).log_prob(x[:, None, :]).sum(-1) + Normal(0., 1.).log_prob(z) - Normal(mu[:, None], s[:, None]).log_prob(z)
        loss = -(torch.logsumexp(lw, dim=1) - math.log(k)).mean()
        opt.zero_grad(); loss.backward(); opt.step()
    return net
rng = np.random.default_rng(3)
net = fit_iw(); q = as_numpy(net)
elbo = np.mean([scratch.iwae_bound(q, x_test, 1, rng) for _ in range(100)])
print("IWAE k=5 trained: ELBO", round(elbo, 3), "L1000", round(scratch.iwae_bound(q, x_test, 1000, rng).mean(), 3), "exact", round(scratch.exact_log_px(q, x_test).mean(), 3))

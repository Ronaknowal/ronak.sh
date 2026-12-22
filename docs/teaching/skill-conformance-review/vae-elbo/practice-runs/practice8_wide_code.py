import sys, math, json
sys.path.insert(0, r"C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/vae")
src = open(r"C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/vae/vae_digits.py", encoding="utf-8").read()
src = src[:src.index("betas = [0.25")].replace("def __init__(self, hidden=32, code=2, start_sx=0.1)", "def __init__(self, hidden=32, code=8, start_sx=0.1)")
exec(compile(src, "vd", "exec"))
import numpy as np
for beta in (1.0, 4.0):
    model, step = train(x_train, x_val, beta, seed=0)
    torch.manual_seed(1)
    rec, kl = evaluate(model, x_test)
    with torch.no_grad():
        qtr = model.q(x_train); act = qtr.mean.var(dim=0)
        mu, sg = qtr.mean.numpy().astype(float), qtr.stddev.numpy().astype(float)
    rng = np.random.default_rng(42); z = rng.standard_normal((1000, 8))
    lp = -4 * math.log(2 * math.pi) - 0.5 * (z ** 2).sum(1)
    a = (z[:, None, :] - mu[None]) / sg[None]
    lq = np.log(np.mean(np.exp(-0.5 * (a ** 2).sum(2) - np.log(sg).sum(1)[None] - 4 * math.log(2 * math.pi)), axis=1) + 1e-300)
    print(beta, "ELBO", round(rec - kl.sum(), 2), "KL", np.round(kl, 2).tolist(), "active", int((act > 0.01).sum()), "holes", round(float(np.mean(lq < lp + math.log(0.1))), 3))

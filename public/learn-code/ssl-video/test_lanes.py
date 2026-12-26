"""A lane must take exactly the step the readable one-network code takes."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import sys, numpy as np, torch
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import films as W, holes as H, filler as P, lanes as L

torch.set_num_threads(1)
dev = "cpu"
pre_raw, _, _, _ = P.films(301, 40, 4)
mu, sd = P.scaler(pre_raw)
pre = P.as_tensor(pre_raw, mu, sd, dev)

spec = [dict(seed=211, way="place by place", rate=4e-3, share=0.75)]
bundle, _ = L.train(spec, pre, 5, dev)

# the same five steps, written out one network at a time
torch.manual_seed(211)
net = P.Net().to(dev)
opt = torch.optim.AdamW(net.parameters(), lr=4e-3, weight_decay=L.DECAY)
br = np.random.default_rng(10 ** 6 + 211)
hr = np.random.default_rng([2, 211, H.WAYS.index("place by place")])
for step in range(1, 6):
    for g in opt.param_groups:
        g["lr"] = L.schedule(step, 5, 4e-3)
    idx = br.integers(0, len(pre), L.BATCH)
    m = H.draw("place by place", L.BATCH, 0.75, hr)
    keep = torch.from_numpy(H.keep_indices(m)).to(dev)
    hid = torch.from_numpy(m.reshape(L.BATCH, -1)).to(dev)
    pred = net.fill(pre[idx], keep)
    loss = ((pred - pre[idx]) ** 2).mean(-1)[hid].mean()
    opt.zero_grad(); loss.backward(); opt.step()

worst = 0.0
lane = bundle.net(0).state_dict()
for k, v in net.state_dict().items():
    worst = max(worst, float((lane[k] - v).abs().max()))
print(f"largest difference between a lane and the readable network: {worst:.3e}")
print("PASS" if worst < 2e-6 else "FAIL")

"""One line, one small network, five ways to write down the position. The curve waves slowly, then in fine stripes."""
import json
import numpy as np
import torch

torch.set_num_threads(1)


def curve(x):
    return .5 + .25 * np.sin(2 * np.pi * x) + .2 * np.sign(np.sin(14 * np.pi * x)) * (x > .5)


def encode(x, L):
    """The position itself, then L pairs of a sine and a cosine, each pair twice as fast as the last."""
    p = 2 * x - 1
    columns = [p] + [wave(2 ** k * np.pi * p) for k in range(L) for wave in (np.sin, np.cos)]
    return torch.tensor(np.stack(columns, 1), dtype=torch.float32)


samples = (np.arange(64) + .5) / 64
between = np.linspace(0, 1, 1001)[5:-5]
rms = lambda e: float(np.sqrt(np.mean(e ** 2)))
saved = {}
print("RMS error  L  seed   at the samples: stripes   everywhere: slow half   stripes")
for L in (0, 2, 4, 6, 10):
    for seed in (0, 1):
        torch.manual_seed(seed)
        net = torch.nn.Sequential(torch.nn.Linear(1 + 2 * L, 64), torch.nn.ReLU(), torch.nn.Linear(64, 64), torch.nn.ReLU(), torch.nn.Linear(64, 1))
        optimiser = torch.optim.Adam(net.parameters(), lr=2e-3)
        x, y = encode(samples, L), torch.tensor(curve(samples), dtype=torch.float32)[:, None]
        for _ in range(1000):
            loss = ((net(x) - y) ** 2).mean()
            optimiser.zero_grad(); loss.backward(); optimiser.step()
        with torch.no_grad():
            line, dots = net(encode(between, L))[:, 0].numpy(), net(x)[:, 0].numpy()
        e, right = line - curve(between), between > .5
        errors = [rms((dots - curve(samples))[samples > .5]), rms(e[~right]), rms(e[right])]
        print(f"         {L:3d}  {seed:4d} {errors[0]:25.3f} {errors[1]:24.3f} {errors[2]:9.3f}", flush=True)
        saved[f"{L}-{seed}"] = dict(errors=errors, line=line[::3].round(3).astype(float).tolist())
json.dump(dict(x=between[::3].round(4).tolist(), curves=saved), open("encode-line.json", "w"), separators=(",", ":"))

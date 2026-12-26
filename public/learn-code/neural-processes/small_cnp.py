"""A conditional neural process in full. One network, steady nights, about a minute on one processor thread."""
import numpy as np
import torch
from torch import nn
from van import T, exact, hidden, log_bell, nights, one_bell, pick_readings


class CNP(nn.Module):
    def __init__(self, d=64):
        super().__init__()
        net = lambda i, o: nn.Sequential(nn.Linear(i, 64), nn.ReLU(), nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, o))
        self.read, self.answer = net(2, d), net(d + 1, 2)

    def forward(self, x, y, asked):                 # x, y: (nights, k, 1)   asked: (nights, m, 1)
        r_j = self.read(torch.cat([x, y], -1))      # every reading alone:    (nights, k, d)
        r = r_j.mean(1, keepdim=True)               # one average per night:  (nights, 1, d)
        r = r.expand(-1, asked.shape[1], -1)        # the same r for every place
        out = self.answer(torch.cat([r, asked], -1))
        return torch.distributions.Normal(out[..., 0], 0.05 + 0.95 * nn.functional.softplus(out[..., 1]))


torch.manual_seed(0)
torch.set_num_threads(1)
rng = np.random.default_rng(0)
past = nights(rng, 1000, 'steady')
place = torch.tensor((T - 5) / 5, dtype=torch.float32)[:, None]
numbers = lambda a: torch.tensor(a, dtype=torch.float32)[..., None]
model = CNP()
steps = 3000
adam = torch.optim.Adam(model.parameters(), 1e-3)
fade = torch.optim.lr_scheduler.CosineAnnealingLR(adam, steps)
for step in range(steps):
    Y = past[rng.integers(0, 1000, 32)]                      # 32 past nights
    idx = pick_readings(rng, 32, rng.integers(1, 21))        # show a few readings, ask for all places
    shown = numbers(np.take_along_axis(Y, idx, 1))
    bell = model(place[idx], shown, place.expand(32, -1, -1))
    loss = -bell.log_prob(numbers(Y)[..., 0]).mean()
    adam.zero_grad(); loss.backward(); adam.step(); fade.step()

for k in (3, 10):
    Y = nights(rng, 500, 'steady')
    idx = pick_readings(rng, 500, k)
    y, H = np.take_along_axis(Y, idx, 1), hidden(idx)
    with torch.no_grad():
        bell = model(place[idx], numbers(y), place.expand(500, -1, -1))
    m, s = bell.mean.numpy(), bell.stddev.numpy()
    print(f'{k} readings: log score of the CNP {log_bell(Y, m, s)[H].mean():.2f}, exact {log_bell(Y, *one_bell(exact(idx, y, "steady")))[H].mean():.2f};'
          f' miss at the readings themselves {((m - Y)[~H] ** 2).mean() ** .5:.2f} degrees')

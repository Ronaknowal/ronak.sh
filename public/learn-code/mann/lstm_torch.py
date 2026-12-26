"""The LSTM arm once more in PyTorch, because its built-in LSTM takes half the time on one processor thread.

It starts from the same weights as networks.py and follows the same updates; test_laundry.py compares the two.
"""
import numpy as np
import torch
from jax import random

from networks import BASKETS, LSTM_UNITS, NUMBERS, start

torch.set_num_threads(1)


class TorchLSTM:
    def __init__(self, seed, rate, steps):
        p = start("lstm", random.PRNGKey(seed))
        t = lambda x: torch.tensor(np.asarray(x))
        self.cell, self.out = torch.nn.LSTM(NUMBERS + BASKETS, LSTM_UNITS, batch_first=True), torch.nn.Linear(LSTM_UNITS, BASKETS)
        turn = lambda x: torch.cat([x.chunk(4)[k] for k in (0, 1, 3, 2)])     # PyTorch keeps its gates in another order
        with torch.no_grad():
            both = turn(t(p["cell"]["W"]).T)
            self.cell.weight_ih_l0[:], self.cell.weight_hh_l0[:] = both[:, :-LSTM_UNITS], both[:, -LSTM_UNITS:]
            self.cell.bias_ih_l0[:], self.cell.bias_hh_l0[:] = turn(t(p["cell"]["b"])), 0
            self.out.weight[:], self.out.bias[:] = t(p["out"]["W"]).T, t(p["out"]["b"])
        self.cell.bias_hh_l0.requires_grad_(False)                             # one bias is enough
        self.weights = [w for w in (*self.cell.parameters(), *self.out.parameters()) if w.requires_grad]
        self.adam = torch.optim.Adam(self.weights, betas=(0.9, 0.99), eps=1e-8)
        self.rate, self.steps, self.i = rate, steps, 0
        self.size = sum(w.numel() for w in self.weights)

    def _scores(self, drawing, called):
        return self.out(self.cell(torch.as_tensor(np.concatenate([drawing, 2 * called], 2), dtype=torch.float32))[0])

    def scores(self, drawing, called):
        with torch.no_grad():
            return self._scores(drawing, called).numpy()

    def step(self, drawing, called, basket):
        self.i += 1
        for group in self.adam.param_groups:
            group["lr"] = self.rate * min(1, self.i / 100) * min(1, max(0.05, (self.steps - self.i) / (0.3 * self.steps)))
        loss = torch.nn.functional.cross_entropy(self._scores(drawing, called).flatten(0, 1), torch.as_tensor(basket).long().flatten())
        self.adam.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(self.weights, 5)
        self.adam.step()
        return loss.item()

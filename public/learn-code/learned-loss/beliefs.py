"""Best possible advice, and the belief counted from past commuters. Both know HOW trips arise: bell-shaped days, exponential hold-ups, the lists of spreads and chances."""
import numpy as np
from commuters import *

GRID = np.arange(-22, 22.01, .25)                       # usual times
ADVICE = np.arange(-20, 32, .25)
KINDS = [(s, c) for s in SPREADS for c in CHANCES]      # 20 kinds of commuter
_x = np.arange(-70, 110, .02)

def tables(hold=HOLD):
    """log-density of a trip, and expected cost of every advice, for each of the 20 kinds"""
    log = [np.log(density(_x, s, c, hold) + 1e-300) for s, c in KINDS]
    cost = np.stack([expected_cost(ADVICE[:, None] - GRID, s, c, hold) for s, c in KINDS], -1).reshape(len(ADVICE), -1).astype(np.float32)
    return log, cost
_log, _cost = tables()

def likelihood(y, log=_log):
    """log-likelihood of each commuter's trips for every usual time and kind"""
    L = np.empty((len(y), len(GRID), len(KINDS)), np.float32)
    for j, table in enumerate(log):
        L[:, :, j] = sum(np.interp(y[:, k, None] - GRID, _x, table) for k in range(y.shape[1]))
    return L - L.max((1, 2), keepdims=True)

def best_advice(L, average=0., spread=USUAL, share=np.full(20, .05), cost=_cost):
    """Least expected cost under the belief. The defaults are the true numbers of the world."""
    out = []
    for i in range(0, len(L), 500):
        P = np.exp(L[i:i+500] - (.5 * ((GRID - average) / spread) ** 2)[:, None] + np.log(share)).astype(np.float32)
        P /= P.sum((1, 2), keepdims=True)
        out.append(ADVICE[(P.reshape(len(P), -1) @ cost.T).argmin(1)])
    return np.concatenate(out)

def count_belief(y, rounds=60):
    """Average and spread of the usual times and the shares of the 20 kinds, fitted to all trips of the past commuters."""
    L = np.exp(likelihood(y)); average, spread, share = 0., 6., np.full(20, .05)
    for _ in range(rounds):
        g = np.exp(-.5 * ((GRID - average) / spread) ** 2)
        P = L * (g / g.sum())[:, None] * share; P /= P.sum((1, 2), keepdims=True)
        share = P.sum((0, 1)) + .2; share /= share.sum()
        m = P.sum((0, 2)); m /= m.sum(); average = m @ GRID; spread = max(np.sqrt(m @ (GRID - average) ** 2), .5)
    return average, spread, share

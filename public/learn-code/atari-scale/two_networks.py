"""Can one network hold two kinds of pay? A test on exact values, without any learning from play.

    python two_networks.py                          the small comparison printed on the page (minutes)
    python two_networks.py one 0.3 0.01 0 20        one arm, bonus size, step size, first run, runs

A room of 7 by 7 squares has a coin in the middle. Taking the coin pays 1 and ends the night.
Every other step pays a bonus. Four policies weigh the bonus by 0, 0.1, 0.3 and 1.
We compute the exact values of all four and ask networks to copy them.
"""
import json
import sys
import time

import numpy as np
import torch

torch.set_num_threads(1)

SIDE, COIN, GAMMA = 7, 24, 0.97
WEIGHTS = (0.0, 0.1, 0.3, 1.0)        # c_j, the bonus weight of policy j
FITS = 2000                           # gradient steps
FLAT = 1e-6                           # a policy whose values spread less than this is left undivided
ARMS = ("one", "one_scaled", "two")


def neighbour(square, move):
    row, col = divmod(square, SIDE)
    row += (-1, 1, 0, 0)[move]
    col += (0, 0, -1, 1)[move]
    return row * SIDE + col if 0 <= row < SIDE and 0 <= col < SIDE else square


NEXT = np.array([[neighbour(s, a) for a in range(4)] for s in range(SIDE ** 2)])
TERMINATED = NEXT == COIN
SQUARES = [s for s in range(SIDE ** 2) if s != COIN]


def exact_values(c, bonus):
    """Q_ext and Q_int of the best policy for reward + c * bonus. Both use the same next action."""
    q_ext, q_int = np.zeros((SIDE ** 2, 4)), np.zeros((SIDE ** 2, 4))
    for _ in range(3000):
        a = (q_ext + c * q_int)[NEXT].argmax(-1)[..., None]
        next_ext = np.take_along_axis(q_ext[NEXT], a, -1)[..., 0]
        next_int = np.take_along_axis(q_int[NEXT], a, -1)[..., 0]
        q_ext = TERMINATED * 1.0 + GAMMA * ~TERMINATED * next_ext
        q_int = ~TERMINATED * bonus + GAMMA * ~TERMINATED * next_int
    return q_ext, q_int


def fit(arm, bonus, step_size, first_run, runs):
    gen = torch.Generator().manual_seed(first_run)
    pairs = [exact_values(c, bonus) for c in WEIGHTS]
    q_ext = np.stack([e for e, _ in pairs])[:, SQUARES]                  # (policy, square, move)
    q_int = np.stack([i for _, i in pairs])[:, SQUARES]
    q_sum = q_ext + np.array(WEIGHTS)[:, None, None] * q_int

    x = torch.zeros(4, 48, 52)                                           # which square, which policy
    for j in range(4):
        x[j, range(48), range(48)] = 1
        x[j, :, 48 + j] = 1
    x = x.reshape(-1, 52)

    spread = np.ones((4, 1, 1))
    if arm == "one_scaled":
        spread = q_sum.std((1, 2), keepdims=True)
        spread[spread < FLAT] = 1.0                                      # all values equal: nothing to divide by
    goals = [q_ext, q_int] if arm == "two" else [q_sum / spread]
    goals = [torch.tensor(g, dtype=torch.float).reshape(-1, 4) for g in goals]
    units = 16 if arm == "two" else 32

    def network():
        sizes = ((52, units, 2), (units, units, 1), (units, 4, 0.3))
        return ([(torch.randn(runs, a, b, generator=gen) * (1.4 / np.sqrt(a) * k)).requires_grad_()
                 for a, b, k in sizes] + [torch.zeros(runs, 1, b, requires_grad=True) for b in (units, units, 4)])

    def output(w):
        return torch.relu(torch.relu(x @ w[0] + w[3]) @ w[1] + w[4]) @ w[2] + w[5]

    networks = [network() for _ in goals]
    for w, goal in zip(networks, goals):
        adam = torch.optim.Adam(w, lr=step_size)
        for _ in range(FITS):
            loss = ((output(w) - goal) ** 2).mean((1, 2)).sum()          # runs do not touch each other
            adam.zero_grad()
            loss.backward()
            adam.step()

    with torch.no_grad():
        # policy 0 gives the bonus no weight, so its values are Q_ext alone
        q0 = output(networks[0])[:, :48] * float(spread[0, 0, 0])
        best = torch.tensor(q_ext[0])
        move = q0.argmax(-1)
        value = torch.gather(best[None].expand(runs, -1, -1), 2, move[..., None])[..., 0]
        share = (value > best.max(-1).values - 1e-6).float().mean(1)
        error = (q0 - best).abs().mean((1, 2))
    weights = sum(v[0].numel() for w in networks for v in w)
    return {"arm": arm, "bonus": bonus, "step_size": step_size, "first_run": first_run, "weights": weights,
            "best_moves": share.tolist(), "error": error.tolist()}


def report(r):
    share = np.array(r["best_moves"])
    print(f"bonus {r['bonus']:<5} {r['arm']:11s} step size {r['step_size']:<6} best moves of policy 0: "
          f"mean {share.mean():.2f}, runs {share.min():.2f} to {share.max():.2f}", flush=True)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        clock = time.process_time()
        r = fit(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]))
        r["cpu_seconds"] = time.process_time() - clock
        report(r)
        if len(sys.argv) > 6:
            json.dump(r, open(sys.argv[6], "w"))
    else:
        for bonus in (0.03, 0.3):
            for c in WEIGHTS:
                q_ext, q_int = exact_values(c, bonus)
                print(f"bonus {bonus}, c_j {c}: best value in the corner {(q_ext + c * q_int)[0].max():6.2f},"
                      f" {'takes the coin' if (q_ext.max(-1)[SQUARES] > 1e-6).all() else 'never takes the coin'}")
            for arm in ARMS:
                report(fit(arm, bonus, 0.01, 5000, 3))

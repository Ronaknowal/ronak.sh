"""Luck is not a choice: one lopsided fit for everything, against V lopsided and Q straight."""
import numpy as np
from barrel import ACTIONS, GAMMA, MONTHS, PRICE, PRIZE, SPOIL, STORE, WIN, WRITERS, value_of, world
from expectile import expectile
from table_iql import two_fits


def one_fit(tau, sweeps=60):
    """Every Q is the tau-expectile of payout + gamma Q(next month, the writer's next action).
    Luck and choice lie in the same pile of numbers. Exact chances."""
    Q = np.zeros((MONTHS, ACTIONS))
    Q[:, 0], Q[:, 2:] = PRICE, expectile([PRIZE, 0], [WIN, 1 - WIN], tau)
    for _ in range(sweeps):
        for month in range(MONTHS - 1):
            targets = np.append(GAMMA * Q[month + 1], 0.0)            # sound, then one of five actions; or spoiled
            Q[month, STORE] = expectile(targets, np.append((1 - SPOIL) * WRITERS, SPOIL), tau)
    return Q


if __name__ == "__main__":
    P, R = world()
    beta = np.tile(WRITERS, (MONTHS, 1))
    print("choices for months 0 to 7: S sells, > stores, F goes to a fair")
    print("tau      one fit: choices, claim, truth in month 0     two fits: choices, claim, truth in month 0")
    for tau in (0.5, 0.6, 0.7, 0.8, 0.9, 0.99):
        row = f"{tau:<5}"
        for Q in (one_fit(tau), two_fits(beta, R, P, tau)[0]):
            choice = Q.argmax(1)
            truth = value_of(np.eye(ACTIONS)[choice])[0]
            row += f"{''.join('S>FFF'[a] for a in choice):>18} {Q[0].max():8.2f} {truth:7.2f}        "
        print(row.rstrip())

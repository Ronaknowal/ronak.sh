"""IQL on a table: two fits, then weighted cloning. No maximum over actions anywhere."""
import numpy as np
from barrel import ACTIONS, FAIRS, GAMMA, MONTHS, STORE, WRITERS, best_values, value_of, world


def expectile_rows(Q, beta, tau):
    """The tau-expectile of each row of Q under the shares beta. Pairs with share 0 are never read."""
    Q = np.where(beta > 0, Q, 0.0)
    V = (beta * Q).sum(1)
    for _ in range(200):
        w = beta * np.where(Q > V[:, None], tau, 1 - tau)
        total = w.sum(1)
        new = np.divide((w * Q).sum(1), total, out=np.zeros_like(V), where=total > 0)
        if np.abs(new - V).max() < 1e-13:
            break
        V = new
    return new


def two_fits(beta, r, T, tau_V, gamma=GAMMA, sweeps=2000):
    """beta: logged shares. r, T: mean reward and next-state shares of each logged pair;
    a line that ended adds nothing to T, a line that was cut does."""
    V = np.zeros(len(beta))
    for _ in range(sweeps):
        Q = np.where(beta > 0, r + gamma * T @ V, np.nan)      # an untried pair has no value at all
        new = expectile_rows(Q, beta, tau_V)
        change, V = np.abs(new - V).max(), new
        if change < 1e-12:
            break
    return Q, V


def weighted_clone(Q, V, beta, sharpness, u_max=100.0):
    """The policy step: logged shares times u = min(exp(sharpness (Q - V)), u_max)."""
    advantage = np.where(beta > 0, Q, 0.0) - V[:, None]
    u = np.exp(np.minimum(sharpness * advantage, np.log(u_max)))
    pi = beta * u
    return pi / np.maximum(pi.sum(1, keepdims=True), 1e-300)


def implied_policy(Q, V, beta, tau_V):
    """The policy whose value V is: weight tau_V above V, 1 - tau_V below. It is not the one sent out."""
    pi = beta * np.where(np.where(beta > 0, Q, 0.0) > V[:, None], tau_V, 1 - tau_V)
    return pi / pi.sum(1, keepdims=True)


if __name__ == "__main__":
    P, R = world()
    beta = np.tile(WRITERS, (MONTHS, 1))
    print("exact shares of the writers. Choices for months 0 to 7: S sells, > stores")
    print("tau_V   V(0)   implied policy   greedy on Q   its value from month 0")
    for tau_V in (0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99):
        Q, V = two_fits(beta, R, P, tau_V)
        choice = Q.argmax(1)
        print(f"{tau_V:<6} {V[0]:6.3f} {value_of(implied_policy(Q, V, beta, tau_V))[0]:12.3f}"
              f"{''.join('S>FFF'[a] for a in choice):>17} {value_of(np.eye(ACTIONS)[choice])[0]:12.3f}")
    print(f"best value from month 0: {best_values()[0]:.3f}")
    print("smallest tau_V at which the greedy choice stores, from month 6 down to 0:")
    found = []
    for month in range(MONTHS - 2, -1, -1):
        low, high = 0.01, 0.9999
        for _ in range(40):
            middle = (low + high) / 2
            stores = two_fits(beta, R, P, middle)[0][month].argmax() == STORE
            low, high = (low, middle) if stores else (middle, high)
        found.append(f"{high:.3f}")
    print("  ".join(found))

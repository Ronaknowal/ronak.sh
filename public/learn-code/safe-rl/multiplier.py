"""Why the multiplier swings: one lift, limit 0.2 knocks. Slow brings 1 pallet, fast brings 3 and 0.5 knocks."""
import numpy as np

LIMIT = 0.2


def exact_answers(alpha_nu, rounds=4000):
    """The crane answers each price with its best choice: fast below 4, slow from 4 on."""
    nu, fast = 0.0, []
    for _ in range(rounds):
        fast.append(int(nu < 4))
        nu = max(0.0, nu + alpha_nu * (0.5 * fast[-1] - LIMIT))
    return np.array(fast)


def slow_learner(alpha_nu, k_P, rounds=400):
    """One adjustable number theta, chance of fast = 1 / (1 + exp(-theta)); exact gradient, actor step 1."""
    theta, nu_sum, costs, prices = 0.0, 0.0, [], []
    for _ in range(rounds):
        share = 1 / (1 + np.exp(-theta))
        J_cost = 0.5 * share
        nu_sum = max(0.0, nu_sum + alpha_nu * (J_cost - LIMIT))
        nu = max(0.0, nu_sum + k_P * (J_cost - LIMIT))
        theta += share * (1 - share) * (2 - 0.5 * nu)
        costs.append(J_cost)
        prices.append(nu)
    return np.array(costs), np.array(prices)


if __name__ == "__main__":
    for alpha_nu in (1.0, 0.25):
        fast = exact_answers(alpha_nu)
        first = int(np.argmin(fast))
        print(f"exact answers, alpha_nu {alpha_nu}: first slow after {first} rounds, then", "".join("SF"[i] for i in fast[first:first + 15]), f" share of fast from there {fast[first:].mean():.3f}")
    print("\nslow learner\nalpha_nu  k_P   cost in the last 100 rounds   excess over 400 rounds   rounds above the limit")
    for alpha_nu, k_P in [(0.5, 0), (2, 0), (8, 0), (0.5, 8), (2, 8), (0.5, 20)]:
        J_cost, nu = slow_learner(alpha_nu, k_P)
        print(f"{alpha_nu:7} {k_P:5}   {J_cost[-100:].min():9.3f} to {J_cost[-100:].max():.3f} {np.clip(J_cost - LIMIT, 0, None).sum():22.1f} {np.mean(J_cost > LIMIT + 1e-9):24.0%}")

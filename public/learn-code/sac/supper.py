"""Soft values, computed exactly. A world is {state: [(reward, next state or None), ...]}.

Next state None: the evening has ended (terminated), and nothing is worth anything after it.
soft_q[s][a] leaves out the entropy of the choice in s and counts that of all later choices.
"""
import numpy as np

GAMMA = 0.9


def supper(taste_souffle=10.0, taste_stew=9.0, ways=4):
    """`ways`: how many moves are fine in each stew step."""
    return {"menu": [(-1, "souffle 1"), (-1, "stew 1")],
            "souffle 1": [(-1, "souffle 2")] + [(-1, None)] * 3,
            "souffle 2": [(taste_souffle - 1, None)] + [(-1, None)] * 3,
            "stew 1": [(-1, "stew 2")] * ways,
            "stew 2": [(taste_stew - 1, None)] * ways}


POT = {"pot": [(1, None)] + [(-0.2, "pot")] * 3}


def soft_max(q, tau):
    """tau log sum e^(q / tau); the plain maximum at temperature 0."""
    return q.max() if tau == 0 else q.max() + tau * np.log(np.exp((q - q.max()) / tau).sum())


def softmax_policy(q, tau):
    return (q == q.max()) / (q == q.max()).sum() if tau == 0 else np.exp((q - soft_max(q, tau)) / tau)


def backup(world, v, gamma):
    return {s: np.array([r + gamma * (v[n] if n else 0.0) for r, n in acts]) for s, acts in world.items()}


def best(world, tau, gamma=GAMMA):
    """Best (soft) values and policy: repeat the soft backup until nothing moves."""
    v = dict.fromkeys(world, 0.0)
    for _ in range(100_000):
        q = backup(world, v, gamma)
        new = {s: soft_max(q[s], tau) for s in world}
        moved, v = max(abs(new[s] - v[s]) for s in world), new
        if moved < 1e-13:
            break
    return v, q, {s: softmax_policy(q[s], tau) for s in world}


def value(world, policy, tau=0.0, gamma=GAMMA):
    """Value of a given policy, solved as linear equations. tau > 0 counts its entropy."""
    names = list(world)
    a, b = np.eye(len(names)), np.zeros(len(names))
    for i, s in enumerate(names):
        for p, (r, n) in zip(policy[s], world[s]):
            b[i] += p * (r - (tau * np.log(p) if p > 0 else 0.0))
            if n:
                a[i, names.index(n)] -= gamma * p
    return dict(zip(names, np.linalg.solve(a, b)))


def main():
    world = supper()
    v0, q0, _ = best(world, 0)
    print("best ordinary values:", ", ".join(f"{s} {v:.2f}" for s, v in v0.items()))

    q = np.array([3.0, 2.0, 0.0])
    p, other, v = softmax_policy(q, 1), np.array([0.5, 0.3, 0.2]), soft_max(q, 1)
    print(f"\none state, q = 3, 2, 0, temperature 1: soft maximum {v:.3f}, chances {p.round(3)}")
    print(f"policy 0.5, 0.3, 0.2: q plus entropy {(other * (q - np.log(other))).sum():.3f}; "
          f"soft maximum minus KL {v - (other * np.log(other / p)).sum():.3f}")

    print("\ntemperature  cook       souffle  ordinary   soft    loss   bound")
    for tau in (0.1, 0.2, 0.5, 1, 2):
        now = {s: softmax_policy(q0[s], tau) for s in world}
        for name, policy in (("now only", now), ("best soft", best(world, tau)[2])):
            plain = value(world, policy)["menu"]
            print(f"{tau:11g}  {name:9s}  {policy['menu'][0]:7.3f}  {plain:8.3f}  {value(world, policy, tau)['menu']:6.3f}"
                  f"  {v0['menu'] - plain:6.3f}  {tau * np.log(4) / (1 - GAMMA):6.2f}")
    print(f"the best soft cook changes sides at temperature {0.9 / (1.9 * np.log(4)):.4f}")

    v, q, policy = best(world, 0.5)
    print("\ntemperature 0.5, soft values:", ", ".join(f"{s} {x:.3f}" for s, x in v.items()))
    print("q^soft at the menu:", q["menu"].round(3), " chances:", policy["menu"].round(3))
    print("\nsoft policy iteration from an even policy, temperature 0.5")
    policy = {s: np.full(len(a), 1 / len(a)) for s, a in world.items()}
    for k in range(5):
        v = value(world, policy, 0.5)
        print(f"  round {k}: souffle {policy['menu'][0]:.3f}  soft value {v['menu']:.3f}  ordinary {value(world, policy)['menu']:.3f}")
        policy = {s: softmax_policy(x, 0.5) for s, x in backup(world, v, GAMMA).items()}

    print("\nnames for the same stew move, temperature 0.5: chance of the souffle")
    print("  " + ",  ".join(f"{n}: {best(supper(ways=n), 0.5)[2]['menu'][0]:.3f}" for n in (1, 2, 4, 8)))

    print("\nthe pot      serve now   moves on average   ordinary return")
    for gamma, taus in ((0.9, (0, 0.1, 0.2, 0.3, 0.5)), (0.99, (0.2, 0.3))):
        for tau in taus:
            policy = best(POT, tau, gamma)[2]
            p = policy["pot"][0]
            print(f"gamma {gamma:<4} temperature {tau:<4g} {p:9.3g} {1 / p:12.3g} {value(POT, policy, 0, gamma)['pot']:14.3f}")


if __name__ == "__main__":
    main()

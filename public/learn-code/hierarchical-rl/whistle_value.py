"""The value of a choice that takes a random number of steps, and the two rules for a walk that is cut inside it."""
gamma = 0.9


def parts(k, cost=1.0):
    """Discounted reward of k steps that each cost 1, and the discount on what follows."""
    return -sum(cost * gamma ** i for i in range(k)), gamma ** k


durations, gate = [3, 5], 10.0                            # each with chance 1/2; the gate is worth 10
rows = [parts(k) for k in durations]
reward, discount = (sum(x) / len(rows) for x in zip(*rows))
for k, (r, m) in zip(durations, rows):
    print(f"{k} steps: reward {r:.5f}, discount on the gate {m:.6f}")
print(f"mean:    reward {reward:.5f}, discount on the gate {discount:.6f}")
print(f"value of the whistle: {reward + discount * gate:.4f}")
print(f"with one gamma for the whole whistle: {-sum(durations) / 2 + gamma * gate:.4f}")
print(f"gamma to the mean time: {gamma ** (sum(durations) / 2):.4f}, not {discount:.4f}")

# An option that needs 10 steps to reach a reward of 0.2. In every cell on the way a free move is worth 0.5.
gamma, steps, prize, free = 0.95, 10, 0.2, 0.5
q = [gamma ** (steps - i - 1) * prize for i in range(steps)]    # value of the running option after i steps
cut = 3
print(f"\nnever cut:                       {q[0]:.4f}")
print(f"cut after {cut} steps, same option:  {gamma ** cut * q[cut]:.4f}")
print(f"cut after {cut} steps, best choice:  {gamma ** cut * max(q[cut], free):.4f}")

"""The smallest GAN: why alternating gradient steps circle the equilibrium.

Every real visit is 0 (a single point) and the generator puts every sample at
theta. The discriminator is D(x) = sigmoid(psi * x). Its value function is
  V(theta, psi) = log D(0) + log(1 - D(theta)) = -log 2 + log sigmoid(-psi * theta).
D raises V by changing psi; G lowers V by changing theta. The only equilibrium is
theta = psi = 0 (Mescheder, Geiger and Nowozin, 2018, the "Dirac-GAN").
"""
import numpy as np


def sigmoid(t):
    return 0.5 * (1.0 + np.tanh(0.5 * t))


def grad_psi(theta, psi):          # dV/dpsi
    return -theta * sigmoid(psi * theta)


def grad_theta(theta, psi):        # dV/dtheta
    return -psi * sigmoid(psi * theta)


def play(rule, lr, steps, theta=1.0, psi=0.0, k=1):
    path = [(theta, psi)]
    for _ in range(steps):
        if rule == "simultaneous":            # both players use the old values
            theta, psi = theta - lr * grad_theta(theta, psi), psi + lr * grad_psi(theta, psi)
        else:                                 # alternating: k discriminator steps, then the generator sees the new psi
            for _ in range(k):
                psi = psi + lr * grad_psi(theta, psi)
            theta = theta - lr * grad_theta(theta, psi)
        path.append((theta, psi))
    return np.array(path)


print("distance from the equilibrium sqrt(theta^2 + psi^2), starting at theta = 1, psi = 0")
print("rule           lr    after 10   after 100  after 1000")
for rule in ["simultaneous", "alternating"]:
    for lr in [0.1, 0.5]:
        r = np.hypot(*play(rule, lr, 1000).T)
        print(f"{rule:13s}  {lr:3.1f}   {r[10]:8.4f}   {r[100]:8.4f}   {r[1000]:9.4f}")

path = play("alternating", 0.5, 1000)
print(f"\nalternating, lr 0.5: theta ranges over [{path[:, 0].min():.3f}, {path[:, 0].max():.3f}], "
      f"psi over [{path[:, 1].min():.3f}, {path[:, 1].max():.3f}]")
crossings = np.sum(np.diff(np.sign(path[:, 0])) != 0)
print(f"theta changes sign {crossings} times in 1000 steps: the generator overshoots the data again and again")

print("\nalternating with k discriminator steps per generator step, lr 0.5, after 1000 steps")
for k in [1, 3, 5]:
    r = np.hypot(*play("alternating", 0.5, 1000, k=k).T)
    print(f"k = {k}: distance {r[-1]:.4f}, largest distance on the way {r.max():.4f}")

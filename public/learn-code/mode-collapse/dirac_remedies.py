"""The Dirac game again, with each remedy switched on in turn.

This is the two-number game of the GAN fundamentals lesson. Every real point is 0, the
generator puts every sample at theta, and the discriminator is D(x) = sigmoid(psi * x):
  V(theta, psi) = log D(0) + log(1 - D(theta)) = -log 2 + log sigmoid(-psi * theta).
The discriminator raises V by changing psi; the generator lowers V by changing theta.
Each remedy below changes one thing about how the two players move:
  R1          the discriminator pays gamma/2 * (slope of its logit at the data)^2 = gamma/2 * psi^2
  two rates   the discriminator's learning rate is ratio times the generator's
  unrolled    the generator differentiates through K future discriminator steps
"""
import numpy as np


def sigmoid(t):
    return 0.5 * (1.0 + np.tanh(0.5 * t))


def d_step(theta, psi, lr, gamma):
    """One discriminator ascent step on V - gamma/2 * psi^2."""
    return psi + lr * (-theta * sigmoid(psi * theta) - gamma * psi)


def g_grad(theta, psi, lr, unroll):
    """dV/dtheta for the generator, optionally through `unroll` discriminator steps.

    The look-ahead psi_K depends on theta, so the chain rule adds a second term:
    dV/dtheta = dV/dtheta|psi fixed + dV/dpsi_K * dpsi_K/dtheta. The derivative of
    psi_K is carried forward step by step (forward-mode differentiation)."""
    psi_k, dpsi = psi, 0.0
    for _ in range(unroll):
        s = sigmoid(psi_k * theta)
        ds = s * (1 - s)                       # derivative of sigmoid at psi_k * theta
        # psi_{k+1} = psi_k - lr * theta * s(psi_k * theta); differentiate in theta
        dpsi = dpsi - lr * (s + theta * ds * (dpsi * theta + psi_k))
        psi_k = psi_k - lr * theta * s
    s = sigmoid(psi_k * theta)
    return -s * (psi_k + theta * dpsi)          # d/dtheta of log sigmoid(-psi_K * theta)


def play(steps=1000, lr=0.5, gamma=0.0, ratio=1.0, unroll=0, theta=1.0, psi=0.0):
    """Alternating play: one discriminator step, then one generator step against the new psi."""
    path = [(theta, psi)]
    for _ in range(steps):
        psi = d_step(theta, psi, lr * ratio, gamma)
        theta = theta - lr * g_grad(theta, psi, lr * ratio, unroll)
        path.append((theta, psi))
    return np.array(path)


def size(path, end):
    """Largest distance from the equilibrium over the 10 steps before `end` (a cycle is not a circle)."""
    r = np.hypot(path[end - 9:end + 1, 0], path[end - 9:end + 1, 1])
    return "diverged" if not np.all(np.isfinite(r)) else f"{r.max():.3g}"


def report(name, path):
    print(f"{name:24s} {size(path, 10):>9s} {size(path, 100):>9s} {size(path, 1000):>10s}")


np.seterr(all="ignore")   # a diverging run overflows; it is reported as "diverged"
print("largest distance from the equilibrium in the 10 steps up to step 10, 100 and 1000")
print("alternating steps from theta = 1, psi = 0, learning rate 0.5")
print("setting                   step 10  step 100  step 1000")
report("no remedy", play())
for gamma in [0.1, 0.3, 1.0, 3.0]:
    report(f"R1, gamma = {gamma}", play(gamma=gamma))
for ratio in [0.25, 4.0]:
    report(f"two rates, D/G = {ratio}", play(ratio=ratio))
for unroll in [1, 5, 10]:
    report(f"unrolled, K = {unroll}", play(unroll=unroll))

print("\nnear the equilibrium sigmoid is 1/2, so the moves are linear: theta' = psi/2, psi' = -theta/2 - gamma*psi")
for gamma in [0.0, 0.3, 1.0, 3.0]:
    jac = np.array([[0.0, 0.5], [-0.5, -gamma]])
    ev = np.linalg.eigvals(jac)
    shown = ", ".join(f"{round(e.real, 3) + 0.0:+.3f}{e.imag:+.3f}i" for e in ev)   # + 0.0 turns -0.0 into 0.0
    print(f"gamma = {gamma}: eigenvalues {shown}")

print("\nR1 with gamma = 1 at several learning rates, largest distance in the 10 steps up to step 1000")
for lr in [0.1, 0.5, 1.0, 1.5, 2.0]:
    print(f"lr = {lr}: {size(play(lr=lr, gamma=1.0), 1000)}")

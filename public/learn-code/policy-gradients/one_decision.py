"""The gradient of one decision: exact, sampled, by finite differences and by torch."""
import numpy as np
import torch
from torch.distributions import Categorical, Normal


def softmax(theta):
    e = np.exp(theta - np.max(theta))
    return e / e.sum()


def score_softmax(theta, a):
    """Slope of log pi(a) for every logit: 1 at the drawn action, minus pi."""
    return np.eye(len(theta))[a] - softmax(theta)


def score_gaussian(mu, log_sigma, a):
    """Slopes of log pi(a) for the mean and for the log of the spread."""
    sigma = np.exp(log_sigma)
    return np.array([(a - mu) / sigma**2, ((a - mu) / sigma) ** 2 - 1])


def slope(f, theta, h=1e-5):
    """Central differences, one number at a time."""
    theta = np.asarray(theta, float)
    return np.array([(f(theta + h * e) - f(theta - h * e)) / (2 * h) for e in np.eye(len(theta))])


if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True)
    rng = np.random.default_rng(0)

    print("three sweeping patterns, chances 0.6 0.3 0.1, rewards 1 2 6")
    theta, reward = np.log([0.6, 0.3, 0.1]), np.array([1.0, 2.0, 6.0])
    pi, J = softmax(theta), lambda t: softmax(t) @ reward
    for a in range(3):
        s = score_softmax(theta, a)
        print(f"  drawn {a + 1}: score {s}   reward x score {reward[a] * s}")
    print("  exact slope of J     ", pi * (reward - J(theta)))
    print("  finite differences   ", slope(J, theta))
    a = rng.choice(3, size=100_000, p=pi)
    estimates = reward[a][:, None] * (np.eye(3)[a] - pi)
    print("  100,000 draws        ", estimates.mean(0))
    print("  spread of one draw   ", estimates.std(0))

    print("\na dose of soap, mean 1, spread 0.5, reward 4 - (a - 3)^2")
    gauss = np.array([1.0, np.log(0.5)])
    J = lambda t: 4 - (t[0] - 3) ** 2 - np.exp(2 * t[1])
    print("  one draw a = 1.6: reward 2.04, score", score_gaussian(*gauss, 1.6),
          "  reward x score", 2.04 * score_gaussian(*gauss, 1.6))
    print("  finite differences   ", slope(J, gauss))
    a = rng.normal(1.0, 0.5, size=4_000_000)
    estimates = (4 - (a - 3) ** 2) * score_gaussian(*gauss, a)
    print("  4,000,000 draws      ", estimates.mean(1))

    print("\nthe same two scores from torch.distributions")
    t = torch.tensor(theta, requires_grad=True)
    Categorical(logits=t).log_prob(torch.tensor(2)).backward()
    print("  softmax, drawn 3     ", t.grad.numpy())
    g = torch.tensor(gauss, requires_grad=True)
    Normal(g[0], g[1].exp()).log_prob(torch.tensor(1.6)).backward()
    print("  Gaussian, a = 1.6    ", g.grad.numpy())

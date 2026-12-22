"""The two-dimensional labelled data of the lesson and everything that can be
computed about it exactly: three classes, each a round normal blob with
standard deviation 0.55, centred on the corners of a triangle, one third of
the data in each.

Every noisy version x_t = sqrt(ab) x_0 + sqrt(1 - ab) eps of these data is
again a mixture of round normals, so the class posterior q_t(c | x), the
conditional and unconditional scores and the best possible noise predictions
all have closed forms. Here ab is alpha_bar_t, the share of the signal's
variance left at step t.
"""
import numpy as np

CENTRES = np.array([[0.0, 1.0], [-0.866, -0.5], [0.866, -0.5]])  # class 0, 1, 2
SD = 0.55
PRIOR = np.array([1 / 3, 1 / 3, 1 / 3])
NAMES = ["top", "left", "right"]


def draw(n, rng):
    """n labelled data points: (x_0 of shape (n, 2), class labels of shape (n,))."""
    c = rng.choice(3, size=n, p=PRIOR)
    return CENTRES[c] + SD * rng.standard_normal((n, 2)), c


def parts(ab):
    """Centres and the common variance of the three blobs of x_t."""
    return np.sqrt(ab) * CENTRES, ab * SD**2 + 1 - ab


def posterior(x, ab):
    """q_t(c | x) for every class: a softmax of log prior - |x - centre|^2 / (2 v).

    The squared term |x|^2 is the same for every class, so the log posterior is
    linear in x: a logistic regression with three classes."""
    m, v = parts(ab)
    x = np.asarray(x, dtype=float)
    logit = np.log(PRIOR) - ((x[..., None, :] - m) ** 2).sum(-1) / (2 * v)
    logit -= logit.max(-1, keepdims=True)
    p = np.exp(logit)
    return p / p.sum(-1, keepdims=True)


def score(x, ab, c=None):
    """grad_x log q_t(x | c), or grad_x log q_t(x) when c is None.

    Conditional: the blob of class c pulls x towards its centre.
    Unconditional: each blob pulls in proportion to the posterior of its class."""
    m, v = parts(ab)
    x = np.asarray(x, dtype=float)
    if c is None:
        target = (posterior(x, ab)[..., :, None] * m).sum(-2)
    else:
        target = m[c]
    return (target - x) / v


def classifier_grad(x, ab, c):
    """grad_x log q_t(c | x) = score(x | c) - score(x): Bayes' rule in score form."""
    return score(x, ab, c) - score(x, ab)


def best_eps(x, ab, c=None):
    """E[eps | x_t = x] (and c): the noise prediction no network can beat."""
    return -np.sqrt(1 - ab) * score(x, ab, c)


def guided_eps(x, ab, c, s):
    """Classifier-free guidance with exact predictions: eps_null + s (eps_c - eps_null)."""
    e0 = best_eps(x, ab)
    return e0 + s * (best_eps(x, ab, c) - e0)


def tilted_density(grid, c, s):
    """p(x) p(c | x)^s on the clean data, normalised over the grid points (a list of
    equal-area cells): the distribution guidance with scale s is often said to sample."""
    dens = np.exp(-((grid[:, None, :] - CENTRES) ** 2).sum(-1) / (2 * SD**2)) @ PRIOR
    w = dens * posterior(grid, 1.0)[:, c] ** s
    return w / w.sum()

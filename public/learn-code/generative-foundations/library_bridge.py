"""The same three operations with SciPy and scikit-learn, compared with the scratch code."""
import numpy as np
import scipy
import sklearn
from scipy.stats import norm
from sklearn.mixture import GaussianMixture
from sklearn.neighbors import KernelDensity

from commute_common import (fit_mixture_em, kde_logpdf, load_commutes, mixture_logpdf,
                            normal_logpdf, route_posterior)

print(f"SciPy {scipy.__version__}, scikit-learn {sklearn.__version__}, NumPy {np.__version__}")
data = load_commutes()
train, held = np.array(data["train"]), np.array(data["held_out"])

# 1. Evaluate: a normal log density.
x = np.array([15.8, 30.0, 52.0])
print("\nnormal log density, scratch vs scipy.stats.norm.logpdf:",
      np.max(np.abs(normal_logpdf(x, 28.29, 12.72) - norm.logpdf(x, loc=28.29, scale=12.72))))

# 2. Fit and score a three-component mixture. scikit-learn wants a column of shape (n, 1).
gm = GaussianMixture(n_components=3, random_state=0).fit(train.reshape(-1, 1))
order = np.argsort(gm.means_.ravel())
w, m = gm.weights_[order], gm.means_.ravel()[order]
s = np.sqrt(gm.covariances_.ravel()[order])           # covariances_ has shape (3, 1, 1)
print("\nGaussianMixture:", ", ".join(f"w {a:.3f} mean {b:.2f} sd {c:.2f}" for a, b, c in zip(w, m, s)))
w2, m2, s2 = fit_mixture_em(train, means=[15, 35, 55], sds=[5, 5, 5], weights=[1 / 3] * 3)
print("scratch EM:     ", ", ".join(f"w {a:.3f} mean {b:.2f} sd {c:.2f}" for a, b, c in zip(w2, m2, s2)))
print(f"held-out score(): {gm.score(held.reshape(-1, 1)):.3f}   "
      f"scratch mean log density: {np.mean(mixture_logpdf(held, w, m, s)):.3f}")
print("score_samples matches the scratch log density:",
      np.allclose(gm.score_samples(held.reshape(-1, 1)), mixture_logpdf(held, w, m, s), atol=1e-6))

# 3. Infer the hidden component for a 30-minute and a 41.2-minute commute.
proba = gm.predict_proba(np.array([[30.0], [41.2]]))[:, order]
print("\npredict_proba:   ", np.round(proba, 3).tolist())
print("scratch posterior:", np.round(route_posterior([30.0, 41.2], w, m, s), 3).tolist())

# 4. Sample. The labels come back grouped by component, not in random order.
xs, labels = gm.sample(8)
print("\nsample(8) labels:", labels.tolist())
print("sample(8) times: ", np.round(xs.ravel(), 1).tolist())

# 5. Kernel density: score_samples is a log density, score() is a total, not a mean.
kde = KernelDensity(bandwidth=3.0).fit(train.reshape(-1, 1))
print("\nKernelDensity score_samples matches scratch:",
      np.allclose(kde.score_samples(held.reshape(-1, 1)), kde_logpdf(held, train, 3.0)))
print(f"KernelDensity score() = {kde.score(held.reshape(-1, 1)):.2f} (sum over 80 times); "
      f"mean = {kde.score(held.reshape(-1, 1)) / len(held):.3f}")

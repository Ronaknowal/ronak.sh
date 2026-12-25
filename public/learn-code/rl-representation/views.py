"""What does averaging over views repair? Four buttons are equally good; every estimate has a random error."""
import numpy as np

DRAWS = 40_000


def two_orders(views, correlation, rng, buttons=4):
    """Errors of spread 1. Between two views of one picture they are correlated."""
    shared = rng.standard_normal((DRAWS, 1, buttons))
    own = rng.standard_normal((DRAWS, views, buttons))
    q = np.sqrt(correlation) * shared + np.sqrt(1 - correlation) * own      # the true value is 0
    max_then_mean = q.max(2).mean(1)                                        # DrQ
    mean_then_max = q.mean(1).max(1)
    return max_then_mean, mean_then_max


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    print("correlation  views   max, then mean: too high by / spread   mean, then max: too high by / spread")
    for correlation in (0, 0.5, 1):
        for views in (1, 2, 4, 8):
            a, b = two_orders(views, correlation, rng)
            print(f"{correlation:11}{views:7d}{a.mean():24.2f} / {a.std():.2f}{b.mean():32.2f} / {b.std():.2f}")

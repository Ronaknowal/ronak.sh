"""Two past clients, one new one: what a single answer loses, and how far one mark should be trusted. NumPy only."""
import numpy as np

WARMTH, NOISE = np.array([-1.0, 0.5, 2.0]), 0.5       # the patches of the past clients; spread of a client's marks


def best_single(likes):
    """The one like that forecasts all clients best, and the share of their liking it leaves unexplained."""
    liking = np.outer(likes, WARMTH)
    single = float((liking @ WARMTH).sum() / (len(likes) * WARMTH @ WARMTH))
    return single, float(((liking - single * WARMTH) ** 2).sum() / (liking ** 2).sum())


def after_one_mark(likes, warmth, mark):
    """Usual like of the past, corrected by one mark. The pull is strong when past clients were alike."""
    usual, spread = np.mean(likes), np.std(likes)
    pull = (NOISE / spread) ** 2
    return pull, float(usual + warmth * (mark - usual * warmth) / (warmth ** 2 + pull))


if __name__ == "__main__":
    for name, likes in (("contradict", [1.0, -1.0]), ("agree", [1.1, 0.9])):
        single, left = best_single(likes)
        pull, like = after_one_mark(likes, 2.0, 1.6)
        print(f"past clients {name}: likes {likes}")
        print(f"   best single like {single:.2f}, leaves {left:.2f}")
        print(f"   one mark of 1.6 at warmth 2: pull {pull:.2f}, new like {like:.3f}")

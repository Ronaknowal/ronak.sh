"""One shared reward: whose act earned it? And what does an all-seeing critic change?"""
import numpy as np
from games import DARK_CHANGE

NAMES = ("own value", "own value minus its average", "joint value", "joint value minus counterfactual average")


def signals(mira, joss, table=DARK_CHANGE):
    """The number that multiplies Mira's score, for every pair of acts. All critics are exact."""
    own = table @ joss                                          # q^Mira: averaged over Joss
    return {NAMES[0]: np.repeat(own[:, None], 3, 1), NAMES[1]: np.repeat((own - mira @ own)[:, None], 3, 1),
            NAMES[2]: table, NAMES[3]: table - (mira @ table)[None]}


def push(signal, mira, joss):
    """Exact mean and total variance of signal * d log pi / d logits."""
    score = np.eye(3) - mira
    chance = np.outer(mira, joss)
    mean = np.einsum("ij,ij,ik->k", chance, signal, score)
    square = np.einsum("ij,ij,ik,ik->", chance, signal ** 2, score, score)
    return mean, square - mean @ mean


def correlation(n_ag):
    """n_ag hands, each right with chance 1/2, team reward = number right: own act against the reward."""
    return 1 / np.sqrt(n_ag)


if __name__ == "__main__":
    print("own act against the shared reward, correlation:", {n: round(float(correlation(n)), 2) for n in (1, 2, 5, 10, 50)})
    even, wagon = np.ones(3) / 3, np.array([0.05, 0.9, 0.05])
    credit = signals(even, even)[NAMES[3]]
    print("counterfactual credit, Joss at the wagon, even habits: backdrop {:.2f}, wagon {:.2f}, stool {:.2f}".format(*credit[:, 1]))
    for name, habit in (("both even", even), ("both 0.9 at the wagon", wagon)):
        print(f"\n{name:<42} mean push on (backdrop, wagon, stool)   total variance")
        for signal_name, signal in signals(habit, habit).items():
            mean, variance = push(signal, habit, habit)
            print(f"{signal_name:<42} {mean[0]:8.3f} {mean[1]:8.3f} {mean[2]:8.3f} {variance:22.1f}")

"""Who pulls on a pinch of cumin? The hand example of section 4. Needs only NumPy."""
import numpy as np

JARS = {"cumin": (1, 2), "mustard": (4, 2), "vanilla": (1, 5), "far jar": (9, 9), "caraway": (2.5, 3)}


def card(names, pinch, true):
    """Chances of the jars, the loss, and each rival's pull on the pinch (minus the slope)."""
    jars = np.array([JARS[n] for n in names], float)
    distance = ((pinch - jars) ** 2).sum(1)
    chance = np.exp(-distance) / np.exp(-distance).sum()
    own = names.index(true)
    # slope of the loss = sum over the jars on the card of 2 p_n (c_n - c_own); the pull is its opposite
    pull = -2 * chance[:, None] * (jars - jars[own])
    return distance, chance, -np.log(chance[own]), pull


if __name__ == "__main__":
    pinch = np.array([2.0, 2.0])
    for names in (["cumin", "mustard", "vanilla"], ["cumin", "mustard", "vanilla", "far jar"],
                  ["cumin", "mustard", "vanilla", "caraway"], ["cumin", "caraway", "vanilla"]):
        distance, chance, loss, pull = card(names, pinch, "cumin")
        print("on the card:", ", ".join(names))
        for n, d, p, v in zip(names, distance, chance, pull):
            print(f"  {n:8} squared distance {d:6.2f}  chance {p:.4f}  pull {np.hypot(*v):.4f}")
        print(f"  loss {loss:.4f}, total pull {np.hypot(*pull.sum(0)):.4f}")

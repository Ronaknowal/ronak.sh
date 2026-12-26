"""The pencil under the desk, by hand. Needs only NumPy.  python by_hand.py"""
import numpy as np

NAMES = ["Ada", "Bela", "Cleo"]
morning = np.array([[10.0, 5.0], [15.0, 5.0], [12.0, 9.0]])      # length in cm, darkness
found = np.array([11.0, 5.0])


def squared_distance(q, e):
    return ((q - e) ** 2).sum(-1)


def ruler(q, e):
    """Four units look at both pencils; one sum; one squeeze into 0 to 1."""
    grown, worn = np.maximum(0, q[..., 0] - e[..., 0]), np.maximum(0, e[..., 0] - q[..., 0])
    darker, paler = np.maximum(0, q[..., 1] - e[..., 1]), np.maximum(0, e[..., 1] - q[..., 1])
    s = 4 - 5 * grown - 0.5 * worn - 1 * darker - 1 * paler
    return s, 1 / (1 + np.exp(-s))


if __name__ == "__main__":
    s, r = ruler(found, morning)
    print("child   distance^2   after +2 cm   score s   r")
    for row in zip(NAMES, squared_distance(found, morning), squared_distance(found + [2, 0], morning), s, r):
        print("{:6s}  {:8.0f}  {:11.0f}  {:9.1f}   {:.3f}".format(*row))
    print("sum of the three r:", round(r.sum(), 2))
    print("squared errors if it is Bela's:", ((r - [0, 1, 0]) ** 2).round(3), "together", round(((r - [0, 1, 0]) ** 2).sum(), 3))
    print("places changed, found 15 and morning 11: s =", ruler(np.array([15.0, 5.0]), found)[0])
    print("a pencil held against itself: r =", ruler(found, found)[1].round(3))

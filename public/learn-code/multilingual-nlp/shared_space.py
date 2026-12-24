"""Eight texts as points: a boundary learned in language A, tried in language B, and two repairs."""
import numpy as np

topic = np.array(["sport", "sport", "business", "business"])
a = np.array([[2, 1], [2, -1], [-2, 1], [-2, -1]], float)
shifted = a + [3, 0]                       # B, first case: the same picture, moved to the right
turned = a @ np.array([[-1, 0], [0, -1]])  # B, second case: the same picture, turned by half a circle


def right(points):
    """The boundary learned from A: sport if the first number is above 0."""
    said = np.where(points[:, 0] > 0, "sport", "business")
    return f"{(said == topic).sum()} of 4"


def centre(points):
    return points - points.mean(0)


def turn_from_pairs(b_points, a_points):
    """The turn that brings a few known B points closest to their partners in A."""
    u, _, vt = np.linalg.svd(b_points.T @ a_points)
    return u @ vt


print("A itself           ", right(a))
print("B shifted          ", right(shifted))
print("B shifted, centred ", right(centre(shifted)))
print("B turned           ", right(turned))
print("B turned, centred  ", right(centre(turned)))
known = [0, 1]                             # two texts whose partners in A are known
w = turn_from_pairs(turned[known], a[known])
print("sum of products\n", turned[known].T @ a[known])
print("learned turn\n", w.round(3) + 0.0)
print("B turned, repaired ", right(turned @ w))
only_sport = shifted[topic == "sport"]
print("mean of a sample that is all sport", only_sport.mean(0), "->", (shifted - only_sport.mean(0))[:, 0])

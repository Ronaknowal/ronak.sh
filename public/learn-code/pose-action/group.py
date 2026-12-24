"""Joints first: whose elbow is it? Pairs of drawn figures; shoulders are matched with elbows."""
import numpy as np

from figures import body, proportions


def score_line(shoulder, elbow, limbs, width, samples=10):
    """Walk from shoulder to elbow; at each stop, how well does the drawn limb there point our way?
    `limbs` are the true upper arms, so this is a perfect direction field: an upper limit, not a trained one."""
    way = elbow - shoulder
    way = way / np.linalg.norm(way)
    total = 0.0
    for t in np.linspace(0, 1, samples):
        q, field = shoulder + t * (elbow - shoulder), []
        for a, b in limbs:
            d = (b - a) / np.linalg.norm(b - a)
            along, across = (q - a) @ d, abs((q - a) @ [-d[1], d[0]])
            if -width <= along <= np.linalg.norm(b - a) + width and across <= width:
                field.append(d)
        total += np.mean(field, 0) @ way if field else 0.0
    return total / samples


def two(rng, gap):
    """two figures side by side, hips `gap` torso lengths apart; elbows raised anywhere"""
    people = []
    for k in range(2):
        arms = [(rng.uniform(-np.pi, np.pi), 0) for _ in range(2)]
        people.append(body(arms, [(.1, .1)] * 2, proportions(rng)) + [k * gap, rng.uniform(-.2, .2)])
    return people


if __name__ == "__main__":
    print("1000 pairs of figures per row; right = both left elbows go to their own shoulders")
    print("nearest: each shoulder takes the elbow nearest to it; total: of the two ways to pair, the one with the smaller sum of distances\n")
    print(f"{'hips apart':>12s}{'nearest':>10s}{'total':>8s}{'limb direction':>16s}")
    for gap in (2.0, 1.5, 1.0, .75, .5, .25):
        rng, right = np.random.default_rng(int(gap * 100)), np.zeros(3)
        for _ in range(1000):
            p, q = two(rng, gap)
            s, e = [p[1], q[1]], [p[3], q[3]]
            near = np.array([[np.linalg.norm(a - b) for b in e] for a in s])
            line = np.array([[score_line(a, b, list(zip(s, e)), .08) for b in e] for a in s])
            right += [near[0, 0] < near[0, 1] and near[1, 1] < near[1, 0], near[0, 0] + near[1, 1] < near[0, 1] + near[1, 0], line[0, 0] + line[1, 1] > line[0, 1] + line[1, 0]]
        print(f"{gap:12.2f}{right[0]:10.0f}{right[1]:8.0f}{right[2]:16.0f}")

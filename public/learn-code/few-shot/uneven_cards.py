"""Practice 7: cards on which each sign has its own number of examples. Run: python -B uneven_cards.py"""
import numpy as np
from glyphs import make_glyphs, split_signs


def deal_uneven(rng, signs, way=5, most=10, query=10, writers=20):
    """One card: signs, a list of example rows (1 to `most` for each sign), query rows [N, Q]."""
    if most + query > writers:
        raise ValueError("not enough writers")
    chosen = rng.choice(signs, way, replace=False)
    shots = rng.integers(1, most + 1, size=way)
    order = [sign * writers + rng.permutation(writers) for sign in chosen]
    return chosen, [row[:k] for row, k in zip(order, shots)], np.array([row[-query:] for row in order])


def label_scores(features, support, query, rule):
    """Which queries are right? [N, Q]. A tie counts as wrong."""
    asked = features[query]
    distance = []
    for rows in support:
        examples = features[rows]
        if rule == "mean":
            examples = examples.mean(0, keepdims=True)
        distance.append(((asked[:, :, None] - examples) ** 2).sum(-1).min(-1))
    distance = np.stack(distance, -1)                              # [N, Q, N]
    way = len(support)
    own = distance[np.arange(way), :, np.arange(way)].copy()
    distance[np.arange(way), :, np.arange(way)] = np.inf
    return own < distance.min(-1)


if __name__ == "__main__":
    world, rng = make_glyphs(203), np.random.default_rng(7)
    features, signs = world.flat(), split_signs(world)["test"]
    right = {rule: [[] for _ in range(11)] for rule in ("mean", "nearest")}
    for _ in range(1000):
        chosen, support, query = deal_uneven(rng, signs)
        assert len(set(np.concatenate([*support, query.ravel()]))) == sum(map(len, support)) + query.size
        assert all((rows // 20 == sign).all() for rows, sign in zip(support, chosen))
        for rule in right:
            for rows, hits in zip(support, label_scores(features, support, query, rule)):
                right[rule][len(rows)].append(hits.mean())
    dealt = [len(right["mean"][k]) for k in range(1, 11)]
    assert sum(dealt) == 5000 and all(abs(n - 500) < 90 for n in dealt)   # 500 expected, give or take 21
    print("shots  signs   mean  nearest")
    for k in range(1, 11):
        print(f"{k:5d}  {dealt[k - 1]:5d}  {np.mean(right['mean'][k]):5.2f}  {np.mean(right['nearest'][k]):7.2f}")
    print(f"  all  {sum(dealt):5d}  {np.mean(np.concatenate(right['mean'][1:])):.3f}  {np.mean(np.concatenate(right['nearest'][1:])):7.3f}")

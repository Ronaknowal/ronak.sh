"""Position vectors, rotary turns, ALiBi slopes and a checked cache in NumPy.

Run: python positions-and-cache.py
"""
import math
import numpy as np


def sinusoidal(positions, width, base=10000.0):
    if width < 2 or width % 2:
        raise ValueError("Use an even encoding width of at least two.")
    positions = np.asarray(positions, dtype=np.float64)
    frequencies = base ** (-np.arange(0, width, 2) / width)
    angles = positions[..., None] * frequencies
    return np.stack((np.sin(angles), np.cos(angles)), -1).reshape(
        *positions.shape, width)


def learned_positions(table, positions):
    positions = np.asarray(positions)
    if not np.issubdtype(positions.dtype, np.integer):
        raise ValueError("Table positions must be integers.")
    if np.any(positions < 0) or np.any(positions >= len(table)):
        raise ValueError("Position is outside the learned table.")
    return table[positions]


def rotate(values, positions, base=10000.0):
    values = np.asarray(values, dtype=np.float64)
    width = values.shape[-1]
    if width < 2 or width % 2:
        raise ValueError("Use an even rotary width of at least two.")
    angles = np.asarray(positions)[..., None] * base ** (
        -np.arange(0, width, 2) / width)
    even, odd = values[..., 0::2], values[..., 1::2]
    return np.stack((even * np.cos(angles) - odd * np.sin(angles),
                     even * np.sin(angles) + odd * np.cos(angles)),
                    -1).reshape(values.shape)


def slopes(head_count):
    if head_count < 1:
        raise ValueError("A head count must be positive.")
    def powers(count):
        start = 2 ** (-2 ** -(math.log2(count) - 3))
        return [start ** (index + 1) for index in range(count)]
    lower = 2 ** int(math.floor(math.log2(head_count)))
    if lower == head_count:
        return np.array(powers(lower))
    return np.array(powers(lower) + powers(2 * lower)[::2][:head_count-lower])


def mix(query, keys, values, query_ids, key_ids, mode, slope=.5):
    query_ids, key_ids = np.asarray(query_ids), np.asarray(key_ids)
    scores = query @ keys.T / math.sqrt(query.shape[-1])
    if mode == "alibi":
        scores -= slope * (query_ids[:, None] - key_ids[None, :])
    legal = key_ids[None, :] <= query_ids[:, None]
    if np.any(~legal.any(axis=-1)):
        raise ValueError("Every query needs at least one legal key.")
    scores = np.where(legal, scores, -np.inf)
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights /= weights.sum(axis=-1, keepdims=True)
    return weights @ values


q = np.array([[1, 0, .5, -1], [.5, 1, -1, .25], [2, -.5, .25, 1]])
k = np.array([[.5, 1, 1, 0], [1, -.5, .5, 1], [-.5, .75, 1, -1]])
v = np.array([[2, 0], [0, 3], [1, -1]])
positions = np.array([7, 8, 9])

print("position 1:", np.round(sinusoidal([1], 8)[0], 3))
print("three-head slopes:", slopes(3))
table = np.array([[.2, 0], [0, .3], [-.1, .1]])
print("learned slots 2,0:", learned_positions(table, [2, 0]))

for mode in ("rope", "alibi"):
    q_used = rotate(q, positions) if mode == "rope" else q
    k_used = rotate(k, positions) if mode == "rope" else k
    full = mix(q_used, k_used, v, positions, positions, mode)

    # Prefill positions 7 and 8, then append a correctly positioned new key.
    cached_keys, cached_values = k_used[:2].copy(), v[:2].copy()
    cached_keys = np.concatenate((cached_keys, k_used[2:]), axis=0)
    cached_values = np.concatenate((cached_values, v[2:]), axis=0)
    last = mix(q_used[2:], cached_keys, cached_values,
               positions[2:], positions, mode)
    print(mode, "last:", np.round(last[0], 6),
          "matches full:", np.allclose(last, full[2:], atol=1e-12))

# Keep the legal cache entries fixed, but give the query the wrong RoPE angle.
wrong = mix(rotate(q[2:], [0]), rotate(k, positions), v,
            [9], positions, "rope")
print("wrong query angle:", np.round(wrong[0], 6))

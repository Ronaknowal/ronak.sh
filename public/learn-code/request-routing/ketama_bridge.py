"""The same ring idea with Python's standard library: hashlib for points, bisect for lookup.

Run:  python ketama_bridge.py
Each instance gets 160 points, four from each of 40 MD5 digests (160 points per unit of
weight is also what NGINX's `hash ... consistent` method uses). Compare the moved share
and the spread with hash_ring.py, which uses a different hash and point count.
"""

import bisect
import hashlib


def build_ring(instances, digests=40):
    ring = []
    for name in instances:
        for i in range(digests):
            digest = hashlib.md5(f"{name}-{i}".encode()).digest()
            for part in range(4):
                point = int.from_bytes(digest[4 * part: 4 * part + 4], "little")
                ring.append((point, name))
    ring.sort()
    return [p for p, _ in ring], [n for _, n in ring]


def lookup(ring, key):
    points, names = ring
    point = int.from_bytes(hashlib.md5(key.encode()).digest()[:4], "little")
    return names[bisect.bisect_left(points, point) % len(points)]


def main():
    keys = [f"prefix-{i:05d}" for i in range(10_000)]
    four, five = build_ring("ABCD"), build_ring("ABCDE")
    before = {k: lookup(four, k) for k in keys}
    after = {k: lookup(five, k) for k in keys}
    moved = sum(before[k] != after[k] for k in keys) / len(keys)
    counts = {name: list(before.values()).count(name) for name in "ABCD"}
    print(f"points per instance: {len(four[0]) // 4}")
    print(f"keys moved when E joins: {moved:.1%}; all moved keys go to E: "
          f"{all(after[k] == 'E' for k in keys if before[k] != after[k])}")
    print("keys per instance before:", counts,
          f"peak/mean {max(counts.values()) / (len(keys) / 4):.3f}")


if __name__ == "__main__":
    main()

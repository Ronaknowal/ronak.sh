"""Place prefix keys on instances by modulo hashing and by a consistent-hash ring.

Run:  python hash_ring.py
Prints how many keys move when a fifth instance joins four, and how evenly the
ring spreads keys as the number of virtual nodes per instance grows.
"""

from bisect import bisect_left
from math import ceil

from routing_common import hash32

KEYS = [f"prefix-{i:05d}" for i in range(10_000)]


def modulo_owner(key, instances):
    return instances[hash32(key) % len(instances)]


class Ring:
    """Each instance owns `vnodes` points; a key belongs to the first point clockwise."""

    def __init__(self, instances, vnodes):
        points = sorted((hash32(f"{name}#{v}"), name) for name in instances for v in range(vnodes))
        self.positions = [p for p, _ in points]
        self.names = [n for _, n in points]
        self.instances = list(instances)

    def walk(self, key):
        """Instances in the order met when walking clockwise from the key (each once)."""
        start = bisect_left(self.positions, hash32(key)) % len(self.positions)
        seen = []
        for step in range(len(self.positions)):
            name = self.names[(start + step) % len(self.positions)]
            if name not in seen:
                seen.append(name)
                if len(seen) == len(self.instances):
                    break
        return seen

    def owner(self, key):
        return self.walk(key)[0]


def bounded_assign(ring, keys, c):
    """Mirrokni-Thorup-Zadimoghaddam placement: capacity ceil(c * keys / instances),
    keys placed in order, each taking the first instance with room on its clockwise walk."""
    capacity = ceil(round(c * 100) * len(keys) / (100 * len(ring.instances)))  # c to 2 decimals, no float round-up
    load = {name: 0 for name in ring.instances}
    owner = {}
    for key in keys:
        for name in ring.walk(key):
            if load[name] < capacity:
                load[name] += 1
                owner[key] = name
                break
    return owner


def moved(before, after, keys):
    return sum(before[k] != after[k] for k in keys) / len(keys)


def peak_to_mean(owner, instances):
    counts = {name: 0 for name in instances}
    for name in owner.values():
        counts[name] += 1
    return max(counts.values()) / (len(owner) / len(instances))


def main():
    four, five = ["A", "B", "C", "D"], ["A", "B", "C", "D", "E"]
    print(f"{len(KEYS)} prefix keys; instance E joins A-D")
    mod4 = {k: modulo_owner(k, four) for k in KEYS}
    mod5 = {k: modulo_owner(k, five) for k in KEYS}
    print(f"modulo hashing: {moved(mod4, mod5, KEYS):.1%} of keys move")
    print()
    print("vnodes  moved  E's share  peak/mean (4 instances)")
    for v in [1, 4, 16, 64, 256]:
        r4, r5 = Ring(four, v), Ring(five, v)
        o4 = {k: r4.owner(k) for k in KEYS}
        o5 = {k: r5.owner(k) for k in KEYS}
        share = sum(o == "E" for o in o5.values()) / len(KEYS)
        print(f"{v:6d}  {moved(o4, o5, KEYS):5.1%}  {share:9.1%}  {peak_to_mean(o4, four):9.3f}")
    print()
    print("bounded loads, 16 vnodes, c = 1.25")
    r4, r5 = Ring(four, 16), Ring(five, 16)
    b4, b5 = bounded_assign(r4, KEYS, 1.25), bounded_assign(r5, KEYS, 1.25)
    print(f"peak/mean before {peak_to_mean(b4, four):.3f}, after {peak_to_mean(b5, five):.3f}; "
          f"{moved(b4, b5, KEYS):.1%} of keys move")


if __name__ == "__main__":
    main()

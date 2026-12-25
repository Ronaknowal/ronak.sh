"""What relabelling does when luck decides. The dog stands at a stream: a plank, or a bridge."""
import json
import random
import sys
import numpy as np

GAMMA, P = 0.95, 0.5                    # the plank holds with chance P
BANK, FAR, POND = 0, 5, 6               # cells 1 to 4 are on the bridge
BRIDGE, PLANK = 0, 1
TRUE = {"plank": P, "bridge": GAMMA ** 4}


def estimate(m, p=P):
    """Where the value of the plank settles with m extra goals per step, taken from what was reached later."""
    return p * (1 + m) / (1 + m * p)


def run(seed, kind, m, walks=4_000, epsilon=0.2):
    rng = random.Random(seed)
    q, n = np.zeros((7, 5, 2)), np.zeros((7, 5, 2))                      # q[goal, cell, action], and counts
    for _ in range(walks):
        s, walk = BANK, []
        while s < 5:
            a = BRIDGE
            if s == BANK:
                values = q[FAR, BANK]
                explore = rng.random() < epsilon or values[0] == values[1]
                a = rng.randrange(2) if explore else int(values.argmax())
            z = (FAR if rng.random() < P else POND) if a == PLANK else s + 1
            walk.append((s, a, z))
            s = z
        for i in reversed(range(len(walk))):
            s, a, z = walk[i]
            extra = [walk[rng.randrange(i, len(walk))][2] if kind == "later" else rng.randrange(1, 7) for _ in range(m)]
            for g in [FAR] + extra:
                terminated = z == g or z >= 5                            # the far bank and the pond end every walk
                target = float(z == g) + (0.0 if terminated else GAMMA * q[g, z, BRIDGE])
                n[g, s, a] += 1
                q[g, s, a] += (target - q[g, s, a]) / n[g, s, a]
    return float(q[FAR, BANK, PLANK]), float(q[FAR, BANK, BRIDGE])


if __name__ == "__main__":
    seed, runs = (int(x) for x in sys.argv[1:3]) if len(sys.argv) > 2 else (9401, 100)
    print("true worth: plank", TRUE["plank"], " bridge", round(TRUE["bridge"], 4))
    print("the plank with m later goals, by the formula:", *(f"m={m}: {estimate(m):.3f}" for m in (0, 1, 2, 3, 4, 8)))
    saved = {}
    for kind, m in (("later", 0), ("later", 1), ("later", 3), ("later", 4), ("random", 4)):
        q = np.array([run(s, kind, m) for s in range(seed, seed + runs)])
        plank = q[:, 0] > q[:, 1]
        earned = np.where(plank, TRUE["plank"], TRUE["bridge"]).mean()
        saved[f"{kind} {m}"] = q.round(4).tolist()
        print(f"{m} {kind} goals: plank learned as {np.median(q[:, 0]):.3f} ({q[:, 0].min():.3f} to {q[:, 0].max():.3f}), "
              f"{plank.sum()} of {runs} dogs take it, they earn {earned:.3f} on average", flush=True)
    with open("results/plank.json", "w") as f:
        json.dump(saved, f, separators=(",", ":"))

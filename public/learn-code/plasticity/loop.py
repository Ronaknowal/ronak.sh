"""The toy loop of the lesson for ONE record, written out plainly.

    python loop.py

Every number is invented: lengths are key-widths, a letter is wrong beyond half
a key. The same loop for 200 records at once is in world.py; the last lines
check that the two programs give the same wrong letters on the same seed.
"""
import os
import sys

import numpy as np

SIGMA, TOLERANCE = 0.30, 0.5          # noise of one trial; half a key
TRIALS, SESSIONS = 200, 20            # letters a day; days
ETA_U, ALLOWANCE = 0.05, 2.0          # the user's rate; the most the user can carry
KEEP_SESSION, KEEP_NIGHT = 0.67, 0.85  # share of the correction kept across a day, overnight
DRIFT = 0.05                          # how far the offset walks in a day
BLOCK = 20                            # trials in a calibration block


def one_record(policy, offset, change, seed, eta_w=0.02):
    """Share of wrong letters on each day. policy: never, frozen, refit, topup, slow."""
    rng = np.random.default_rng(seed)
    rho = KEEP_SESSION ** (1 / TRIALS)
    p, u, w = offset, 0.0, 0.0
    wrong = []
    for day in range(SESSIONS):
        if day > 0:
            u *= KEEP_NIGHT                       # the user forgets a little overnight
        if day == 10:
            p += change                           # one change, at the start of day 11
        block_today = policy in ("refit", "topup") or (policy == "frozen" and day == 0)
        misses, total = 0, 0.0
        for t in range(TRIALS):
            p += DRIFT / np.sqrt(TRIALS) * rng.standard_normal()
            noise = SIGMA * rng.standard_normal()
            in_block = block_today and t < BLOCK
            device_off = in_block and policy in ("refit", "frozen")
            e = p - u - (0.0 if device_off else w) + noise     # the error of this trial
            misses += abs(e) > TOLERANCE
            if in_block:
                total += e
                if t == BLOCK - 1:                # the block ends: take its mean error
                    w = total / BLOCK if policy in ("refit", "frozen") else w + total / BLOCK
            else:
                u = float(np.clip(rho * u + ETA_U * e, -ALLOWANCE, ALLOWANCE))   # the user
                if policy == "slow":
                    w += eta_w * e                # the device, a little on every trial
        wrong.append(misses / TRIALS)
    return np.array(wrong)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print("One record, offset 0.8, a change of +1.5 at the start of day 11 (seed 5)")
    print(f"{'policy':>8} {'day 1':>7} {'days 2-10':>10} {'day 11':>7} {'days 11-20':>11}")
    rows = {}
    for policy in ("never", "frozen", "refit", "topup", "slow"):
        x = one_record(policy, 0.8, 1.5, seed=5)
        rows[policy] = x
        print(f"{policy:>8} {x[0]:7.3f} {x[1:10].mean():10.3f} {x[10]:7.3f} {x[10:].mean():11.3f}")

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import world
    cells = [dict(arm=policy, offset=0.8, change=1.5) for policy in rows]
    many, _ = world.run(cells, 1, 5)
    same = all(np.array_equal(rows[policy], many[i, 0]) for i, policy in enumerate(rows))
    print("the same days from world.py, one run, seed 5:", "identical" if same else "DIFFERENT")
    sys.exit(0 if same else 1)

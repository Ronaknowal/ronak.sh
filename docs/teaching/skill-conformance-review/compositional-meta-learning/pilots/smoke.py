"""Smoke test of run_finals.py on throw-away seeds and a few festivals, in a temporary folder. Tests that every job runs
and saves; its numbers mean nothing."""
import os, sys, tempfile, time
os.environ["OMP_NUM_THREADS"] = "1"
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../../public/learn-code/compose-meta"))
import numpy as np
import run_finals as J, festival as F, rivals as R, reader as N, plain_nets as P
J.RUNS = tempfile.mkdtemp(); J.PER, J.PER_OTHER = 48, 6
real = F.test_list; F.test_list = lambda seed, share, seen, n: real(999 if seed == 301 else 998, share, seen, n)
past = F.past; F.past = lambda seed, shares, n=2000: past(seed + 700, shares, 500)
fit = R.fit_bells; R.fit_bells = lambda rng, x, k, rounds=40: fit(rng, x, k, 2)
alone, pooled, small, told, look = P.alone, P.pooled, P.pooled_small, R.told_rules, R.look_up
P.alone = lambda y, m, seed, **k: alone(y, m, seed, steps=3, **k)
P.pooled = lambda y, m, seed: pooled(y, m, seed, steps=3)
P.pooled_small = lambda y, m, seed, size: small(y, m, seed, size, steps=3)
R.told_rules = lambda y, m, rng, shares: told(y, m, rng, shares, sweeps=4, burn=2, points=9)
R.look_up = lambda old, y, m, w: look(old, y[:3], m[:3], w).repeat(40, 1)[:, :len(y)]
for seed in J.SEEDS: N.save(J.reader_file("both", seed, 3000), N.practise(F.past(seed, J.PASTS["both"]), seed, 3))
for kind in ("sums", "spread"): N.save(J.reader_file(kind, 201, 3000), N.practise(F.past(201, J.PASTS[kind]), 201, 3))
for seed, kind in ((201, "both"), (202, "both"), (203, "both"), (201, "spread")):
    _, chosen, held, fits = R.bells(F.past(seed, J.PASTS[kind]), seed, (2, 3), held=100)
    np.savez(J.bells_file(kind, seed), sizes=np.array((2, 3)), held=np.array([held[k] for k in (2, 3)]), **{f"{n}{k}": np.array([b[i] for b in fits[k]]) for k in (2, 3) for i, n in enumerate("wmc")})
for job in (J.main, J.alone, J.pooled, J.lookup, J.between, J.odd): job()
print(sorted(os.listdir(J.RUNS))); print("smoke ok, processor s %.1f" % time.process_time())

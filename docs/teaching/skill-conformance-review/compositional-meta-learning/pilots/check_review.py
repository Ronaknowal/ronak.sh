"""Stage 2, before the finals: the design reviewer's numbers with the author's own programs, on used-up seeds
(past seed 1, lists 97 and 98). Also timings for the plan. Run from this folder:  python -B check_review.py <part>"""
import os, sys, time
os.environ["OMP_NUM_THREADS"] = "1"
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../../public/learn-code/compose-meta"))
import numpy as np
import festival as F, rivals as R
clock = time.process_time
part = sys.argv[1]
old = F.past(1, (1.0, 0.0))
cells = {(q, s): F.test_list(98, q, s, 200) for q in (1.0, 0.0) for s in F.SEENS}
def row(name, f, n=200):
    print(name.ljust(30), " | ".join(" ".join("%5.2f" % F.miss(f(y[:n], m[:n]), t[:n], m[:n]) for s in F.SEENS for t, y, m in [cells[q, s]]) for q in (1.0, 0.0)), flush=True)
print("miss on unseen squares, 200 festivals per cell (list 98): one crew 7 9 12 15 | two crews 7 9 12 15")
if part == "bells":
    row("always 10", R.always); row("nearest seen", R.nearest); row("told the sum", R.told_sum)
    row("one bell counted", lambda y, m: R.fill(R.one_bell(old), y, m)[0])
    t0 = clock(); mix, chosen, score, fits = R.bells(old, 1, sizes=(2, 3, 4, 6, 8, 12, 16, 24, 32)); print("  bells fitted in %.1f s; held-back log density by size:" % (clock() - t0), {k: round(v, 3) for k, v in score.items()}, "chosen", chosen)
    for k in fits: row("bells, %d" % k, lambda y, m, k=k: R.fill(fits[k], y, m)[0])
    w = R.fill(fits[2], *cells[1.0, 12][1:])[1]; print("  two bells, one crew, 12 seen: share of festivals given to the larger bell", round(float((w.max(1) > .5).mean()), 3), "mean weight of bell 0: %.3f" % w[:, 0].mean())
    w = R.fill(fits[2], *cells[0.0, 12][1:])[1]; print("  two bells, two crews, 12 seen: mean weight of bell 0: %.3f" % w[:, 0].mean())
if part == "lookup":
    widths = (.3, .45, .6, .8, 1.1, 1.5)
    for s in (7, 12):
        tune = [F.test_list(97, q, s, 20) for q in (1.0, 0.0)]; t, y, m = [np.concatenate(v) for v in zip(*tune)]
        t0 = clock(); scores = [F.miss(p, t, m) for p in R.look_up(old, y, m, widths)]; k = int(np.argmin(scores))
        print("seen %d: tuning on 40 festivals of list 97 (both rules mixed)" % s, np.round(scores, 3), "-> width", widths[k], " %.1f s" % (clock() - t0), flush=True)
        for q in (0.0, 1.0):
            t, y, m = [v[:100] for v in cells[q, s]]; t0 = clock(); p = R.look_up(old, y, m, (widths[k],))[0]
            print("   %s, %d seen, 100 festivals of list 98: look-up %.3f  (told sum %.3f, one bell %.3f)  %.1f s" % ("one crew" if q else "two crews", s, F.miss(p, t, m), F.miss(R.told_sum(y, m), t, m), F.miss(R.fill(R.one_bell(old), y, m)[0], t, m), clock() - t0), flush=True)
if part == "timing":
    import reader as N, plain_nets as P
    print("slope check", N.slope_check())
    t0 = clock(); net = N.practise(old, 1, 300); print("reader: %.2f ms a step, %d weights" % ((clock() - t0) / .3, N.count_weights(net)))
    t, y, m = cells[0.0, 12]; t0 = clock(); p = P.alone(y, m, 1); print("alone, 200 festivals, 400 steps: %.1f s, miss %.2f" % (clock() - t0, F.miss(p, t, m)))
    t0 = clock(); p = P.pooled(y, m, 1, steps=300); print("pooled 200, 300 steps: %.2f ms a step" % ((clock() - t0) / .3))
    rng = np.random.default_rng(5); t0 = clock(); p = R.told_rules(y, m, rng, (0.0, 1.0)); print("told both rules, 200 festivals: %.1f s, miss %.2f" % (clock() - t0, F.miss(p, t, m)))
print("processor s %.1f" % clock())

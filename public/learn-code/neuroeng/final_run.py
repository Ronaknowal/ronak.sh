"""The finals: 20 worlds, seeds 7680-7699, settings fixed beforehand.

Opened only after the clinic was rebuilt on raw times and the rivals added.  Pilot seeds (1-5 on the old
world, 101-105 on the rebuilt one) contribute no number here.

The headline record count is fixed beforehand at 400 past cases.  The three
success rules written down before the seeds were opened are judged at the bottom, on the numbers
this run prints and not on any other.
"""
import sys
import numpy as np
from clinic import ci95, T975
from clinic2 import run_world, PAST_SIZES

SEEDS = list(range(7680, 7700))
HEADLINE_PAST = 400


def stat(rows, key):
    v = np.array([r[key] for r in rows], float)
    return v.mean(), ci95(v), v


def line(rows, key, label):
    m, h, v = stat(rows, key)
    print(f"  {label:48s} {m:6.3f} +/-{h:5.3f}   [{v.min():.3f} .. {v.max():.3f}]")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    rows = [run_world(s) for s in SEEDS]
    n = len(rows)
    print(f"FINALS: {n} worlds, seeds {SEEDS[0]}-{SEEDS[-1]}, "
          f"direct-twitch share 0.35 (hand-picked, swept separately), speed spread 0")
    print(f"95% t half-widths, df={n-1}, t={T975[n-1]}\n")

    for tag, title in (("seen", "familiar kinds"),
                       ("unseen", "the place the records do NOT hold (link 4)")):
        print(f"-- {title} --")
        line(rows, f"no_model_{tag}", "no model: tap the muscle, stop")
        line(rows, f"most_common_{tag}", "always the commonest answer (the floor)")
        line(rows, f"rule_predicted_{tag}", "chain order + predicted times")
        line(rows, f"rival_cut_{tag}", "chain order + ONE learned cut")
        for p in PAST_SIZES:
            line(rows, f"chart_times_{tag}_{p}", f"look-up on times, {p} past")
        for p in PAST_SIZES:
            line(rows, f"chart_answered_{tag}_{p}", f"look-up on yes/no only, {p} past")
        for p in PAST_SIZES:
            line(rows, f"rival_line_{tag}_{p}", f"LINE fitted to records, {p} past")
        for p in [100, 400, 1600]:
            line(rows, f"refused_{tag}_{p}", f"share look-up refused, {p} past")
        print()

    # ---- the three success rules, judged ----
    print("SUCCESS RULES, judged on this run")

    d = np.array([r[f"rule_predicted_seen"] - r[f"chart_times_seen_{HEADLINE_PAST}"]
                  for r in rows], float)
    h = ci95(d)
    lo, hi = d.mean() - h, d.mean() + h
    ok1 = abs(lo) <= 0.01 and abs(hi) <= 0.01
    print(f"  1. paired (model - look-up on times, {HEADLINE_PAST} past), familiar cases:")
    print(f"     {d.mean():+.4f} +/-{h:.4f}  ->  [{lo:+.4f}, {hi:+.4f}]   "
          f"whole interval inside +/-1 point: {'YES' if ok1 else 'NO'}")

    look = {f"look-up times {p}": stat(rows, f"chart_times_unseen_{p}")[0] for p in PAST_SIZES}
    look.update({f"look-up yes/no {p}": stat(rows, f"chart_answered_unseen_{p}")[0]
                 for p in PAST_SIZES})
    worst = max(look.values())
    m_pred = stat(rows, "rule_predicted_unseen")[0]
    ok2 = worst <= 0.05 and m_pred >= 0.90
    print(f"  2. unseen place: every look-up arm at most .05 (worst {worst:.3f}) and the model "
          f"at least .90 ({m_pred:.3f}): {'YES' if ok2 else 'NO'}")
    m_line = stat(rows, f"rival_line_unseen_{HEADLINE_PAST}")[0]
    print(f"     (the fitted line is scored OUTSIDE this rule: {m_line:.3f})")

    a_when, h_when, _ = stat(rows, f"chart_times_seen_{HEADLINE_PAST}")
    a_did, h_did, _ = stat(rows, f"chart_answered_seen_{HEADLINE_PAST}")
    chart_gap = (a_when - h_when) > (a_did + h_did)
    print(f"  3. asking WHEN beats asking WHETHER, intervals apart:")
    print(f"     chart {a_when:.3f}+/-{h_when:.3f} vs {a_did:.3f}+/-{h_did:.3f}: "
          f"{'YES' if chart_gap else 'NO'}")
    print(f"\n  ALL THREE: {'YES' if (ok1 and ok2 and chart_gap) else 'NO'}")

"""Multiwindow, multi-burn-rate alerts on a latency SLO, minute by minute.

SLO: over 30 days, 99% of requests succeed with a first token within 1 s. The error budget
is the 1% of requests allowed to miss. The burn rate over a window is the bad share in that
window divided by 1%: at burn rate 1 the budget lasts exactly 30 days. Each alert needs a
long and a short window above the same burn rate (Google SRE Workbook, "Alerting on SLOs"):
  page   if burn(1 h) > 14.4 and burn(5 min) > 14.4   (2% of the budget in an hour)
  page   if burn(6 h) > 6    and burn(30 min) > 6     (5% of the budget in six hours)
  ticket if burn(3 d) > 1    and burn(6 h) > 1        (10% of the budget in three days)
Traffic is a steady 1,000 requests a minute with 0.2% bad, before and after one incident;
three days are simulated, and every window looks back into the same steady baseline.
"""
BUDGET = 0.01
PER_MIN = 1000
BASE_BAD = 0.002
DAY = 1440
RULES = (("page 1h/5m", 60, 5, 14.4), ("page 6h/30m", 360, 30, 6.0), ("ticket 3d/6h", 4320, 360, 1.0))


HORIZON = 3 * DAY  # three days are drawn; minutes before 0 are baseline


def bad_shares(start, length, share, horizon=HORIZON, history=3 * DAY):
    """Bad share for each minute from -history to horizon - 1."""
    return [share if start <= m < start + length else BASE_BAD for m in range(-history, horizon)]


def burn_series(start, length, share, window, horizon=HORIZON, history=3 * DAY):
    """Burn rate over the `window` minutes ending at each minute 0 .. horizon - 1."""
    xs = bad_shares(start, length, share, horizon, history)
    prefix = [0.0]
    for x in xs:
        prefix.append(prefix[-1] + x)
    return [(prefix[history + m + 1] - prefix[history + m + 1 - window]) / window / BUDGET for m in range(horizon)]


def alerts(start, length, share, horizon=HORIZON):
    out = {}
    for name, long_w, short_w, rate in RULES:
        lw, sw = burn_series(start, length, share, long_w, horizon), burn_series(start, length, share, short_w, horizon)
        firing = [m for m in range(horizon) if lw[m] > rate and sw[m] > rate]
        out[name] = (firing[0], firing[-1] + 1) if firing else None
    return out


def budget_used(length, share):
    return share * PER_MIN * length / (BUDGET * PER_MIN * 30 * DAY)


if __name__ == "__main__":
    print(f"budget: {BUDGET:.0%} of {PER_MIN * 30 * DAY:,} requests in 30 days = {BUDGET * PER_MIN * 30 * DAY:,.0f} bad requests")
    print(f"baseline burn rate: {BASE_BAD / BUDGET:.1f}")
    print()
    start = 600
    for share, length in ((1.0, 10), (0.30, 60), (0.10, 360), (0.025, 2880)):
        print(f"incident from minute {start}: {share:.1%} bad for {length} min, burn {share / BUDGET:.1f}, "
              f"uses {budget_used(length, share):.2%} of the budget")
        for name, span in alerts(start, length, share).items():
            if span:
                print(f"  {name:13s} fires at +{span[0] - start} min, clears at +{span[1] - start} min")
            else:
                print(f"  {name:13s} does not fire")

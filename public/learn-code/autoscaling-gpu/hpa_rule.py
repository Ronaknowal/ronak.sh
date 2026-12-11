"""The Kubernetes Horizontal Pod Autoscaler's replica rule, written out step by step.

Follows the documented algorithm (kubernetes.io, Horizontal Pod Autoscaling):
  recommendation = ceil(current * metric / target), skipped inside the tolerance;
  scale-up keeps the lowest recommendation of its stabilization window (0 s by default),
  scale-down keeps the highest of its window (300 s by default);
  then rate policies cap each change, and min/max replicas clamp the result.
The metric here is vllm:num_requests_waiting averaged over replicas, target 5.
Run: python hpa_rule.py
"""
import math


def recommend(current, metric, target, tolerance=0.1):
    ratio = metric / target
    if abs(ratio - 1) <= tolerance:
        return current                      # close enough: no change
    return math.ceil(current * ratio)


class HPA:
    def __init__(self, min_replicas=2, max_replicas=20, up_window=0, down_window=300,
                 up_limit=lambda n: max(2 * n, n + 4),   # default: +100% or +4 pods per 15 s
                 down_limit=lambda n: 0):               # default: may remove 100% per 15 s
        self.min, self.max = min_replicas, max_replicas
        self.up_window, self.down_window = up_window, down_window
        self.up_limit, self.down_limit = up_limit, down_limit
        self.history = []                               # (time, recommendation)

    def step(self, now, current, metric, target):
        raw = recommend(current, metric, target)
        self.history.append((now, raw))
        recent = lambda w: [r for t, r in self.history if t > now - w] or [raw]
        desired = current
        up = min(recent(self.up_window))                # must stay high for the whole window
        down = max(recent(self.down_window))            # must stay low for the whole window
        if up > current:
            desired = min(up, self.up_limit(current))
        elif down < current:
            desired = max(down, self.down_limit(current))
        return raw, max(self.min, min(self.max, desired))


if __name__ == "__main__":
    # Average waiting requests per replica, read every 15 s (the controller's default period).
    readings = [4.8, 5.3, 9.6, 14.0, 7.1, 5.2, 3.0, 2.1, 2.4, 1.0, 0.8, 0.9]
    hpa, replicas = HPA(down_window=60), 4
    print(f"{'time s':>6}{'replicas':>9}{'waiting/rep':>12}{'ratio':>7}{'raw':>5}{'desired':>8}")
    for i, metric in enumerate(readings):
        now = 15 * i
        raw, desired = hpa.step(now, replicas, metric, target=5)
        print(f"{now:>6}{replicas:>9}{metric:>12.1f}{metric / 5:>7.2f}{raw:>5}{desired:>8}")
        replicas = desired   # pods counted at once here; real new pods report no metric until ready

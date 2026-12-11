"""A minute-by-minute model of an autoscaled GPU fleet.

Demand is measured in thousands of tokens per second (k tok/s) for one
service's usual prompt/answer mix. One replica (one GPU pod running the model)
serves MU k tok/s of that mix at its latency target. Every replica that is
requested pays the same load time before it can serve, whichever policy asked
for it. All arithmetic uses plain floats in a fixed order, so the browser
version of this model reproduces these numbers exactly.
"""
import math

MU = 1.5          # k tok/s one ready replica can serve at its latency target
RHO = 0.75        # target utilisation: plan for 75% of MU, keep 25% headroom
MIN_REPLICAS, MAX_REPLICAS = 2, 40
DAY = 1440        # minutes per day; also the forecast's seasonal period

# Typical demand (k tok/s) at chosen minutes of the day; straight lines between.
# Users arrive together at 09:00, so demand doubles in twelve minutes.
KNOTS = [(0, 3.0), (240, 2.0), (420, 3.0), (530, 5.0), (540, 5.5), (552, 12.0),
         (660, 12.2), (720, 11.0), (780, 10.6), (840, 11.8), (960, 11.6),
         (1080, 8.0), (1200, 5.6), (1320, 4.0), (1440, 3.0)]
GROWTH = [1.0, 1.04, 1.08]          # each day a little busier than the last
BURST_START, BURST_END, BURST_SIZE = 860, 920, 9.0   # day 3 only, 14:20-15:20


def uniforms(seed):
    """mulberry32: a small 32-bit generator that JavaScript reproduces bit for bit."""
    a = seed & 0xFFFFFFFF
    while True:
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (a | 1)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        yield (t ^ (t >> 14)) / 4294967296


def demand_trace(days=3, seed=7):
    """Demand for every minute of `days` days: daily shape x growth x noise (+ burst)."""
    draw = uniforms(seed)
    trace = []
    for t in range(days * DAY):
        day, minute = divmod(t, DAY)
        k = 0
        while KNOTS[k + 1][0] <= minute:
            k += 1
        (m0, v0), (m1, v1) = KNOTS[k], KNOTS[k + 1]
        shape = v0 + (v1 - v0) * ((minute - m0) / (m1 - m0))
        noise = 1 + 0.06 * (next(draw) + next(draw) + next(draw) + next(draw) - 2)
        burst = 0.0
        if day == 2 and BURST_START <= minute < BURST_END:
            burst = BURST_SIZE * min(2, minute - BURST_START + 1) / 2
        trace.append(shape * GROWTH[day] * noise + burst)
    return trace


class HoltWinters:
    """Additive Holt-Winters with a daily season, started from one day of history."""

    def __init__(self, first_day, alpha=0.2, beta=0.001, gamma=0.25):
        self.alpha, self.beta, self.gamma = alpha, beta, gamma
        total = 0.0
        for y in first_day:            # plain running sum (Python's sum() compensates)
            total += y
        self.level = total / len(first_day)
        self.trend = 0.0
        self.season = [y - self.level for y in first_day]

    def update(self, t, y):
        """Absorb the observation y made at minute t."""
        s = self.season[t % DAY]
        level = self.alpha * (y - s) + (1 - self.alpha) * (self.level + self.trend)
        self.season[t % DAY] = self.gamma * (y - self.level - self.trend) + (1 - self.gamma) * s
        self.trend = self.beta * (level - self.level) + (1 - self.beta) * self.trend
        self.level = level

    def forecast(self, t, h):
        """Forecast for minute t + h, using observations up to minute t."""
        return self.level + h * self.trend + self.season[(t + h) % DAY]


def replicas_for(load):
    """Replicas that serve `load` k tok/s at the target utilisation."""
    return min(MAX_REPLICAS, max(MIN_REPLICAS, math.ceil(load / (MU * RHO))))


def simulate(trace, policy="reactive", load_minutes=5, window=30, initial=MIN_REPLICAS):
    """Run one policy over the trace. Returns per-minute ready, loading and desired counts.

    Each minute: replicas whose load finished become ready; the autoscaler reads
    last minute's demand (and, if predictive, a forecast for when a new replica
    would be ready); it requests the shortfall at once, and removes replicas only
    when the highest recommendation of the last `window` minutes is below the
    current count. Removals cancel loading replicas first.
    """
    model = HoltWinters(trace[:DAY]) if policy == "predictive" else None
    ready, loading = initial, []               # loading: minutes when each becomes ready
    history, out = [], {"ready": [], "loading": [], "desired": []}
    for t in range(len(trace)):
        ready += sum(1 for r in loading if r <= t)
        loading = [r for r in loading if r > t]
        observed = trace[t - 1] if t > 0 else trace[0]
        desired = replicas_for(observed)
        if model is not None and t > DAY:
            model.update(t - 1, observed)
            ahead = model.forecast(t - 1, load_minutes + 1)
            desired = max(desired, replicas_for(ahead))
        history.append(desired)
        total = ready + len(loading)
        if desired > total:
            loading += [t + load_minutes] * (desired - total)
        keep = max(history[max(0, len(history) - 1 - window):])
        while ready + len(loading) > keep:
            if loading:
                loading.pop()
            else:
                ready -= 1
        out["ready"].append(ready)
        out["loading"].append(len(loading))
        out["desired"].append(desired)
    return out


def summarise(trace, run, start, end):
    """GPU-hours rented, demand left unserved and replica starts between two minutes."""
    gpu_minutes = unserved = short = starts = 0
    previous = run["ready"][start - 1] + run["loading"][start - 1]
    for t in range(start, end):
        gpu_minutes += run["ready"][t] + run["loading"][t]
        gap = trace[t] - run["ready"][t] * MU
        if gap > 0:
            unserved += gap * 60 / 1000            # k tok/s for 60 s -> million tokens
            short += 1
        total = run["ready"][t] + run["loading"][t]
        starts += max(0, total - previous)
        previous = total
    return {"gpu_hours": gpu_minutes / 60, "unserved_million_tokens": unserved,
            "short_minutes": short, "replica_starts": starts}

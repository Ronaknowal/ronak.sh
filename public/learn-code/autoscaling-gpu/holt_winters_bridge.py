"""Check the hand-written Holt-Winters forecaster against statsmodels.

Both start from the same state (day 1's mean level, zero trend, day 1's minute-by-
minute deviations as the season), use the same fixed smoothing constants, and
read day 2 of the demand trace. If the update equations agree, their one-minute-
ahead forecasts and their forecasts past the end of day 2 must agree to rounding.
Needs numpy and statsmodels. Run: python holt_winters_bridge.py
"""
import numpy as np
import statsmodels
from statsmodels.tsa.holtwinters import ExponentialSmoothing

from fleet_model import DAY, HoltWinters, demand_trace

trace = demand_trace()
ours = HoltWinters(trace[:DAY])
start = HoltWinters(trace[:DAY])                    # an untouched copy of the start state
one_ahead = []
for t in range(DAY, 2 * DAY):
    one_ahead.append(ours.forecast(t - 1, 1))       # forecast for t made before seeing it
    ours.update(t, trace[t])

library = ExponentialSmoothing(
    np.array(trace[DAY:2 * DAY]), trend="add", seasonal="add", seasonal_periods=DAY,
    initialization_method="known", initial_level=start.level, initial_trend=0.0,
    initial_seasonal=np.array(start.season),
).fit(smoothing_level=ours.alpha, smoothing_trend=ours.beta,
      smoothing_seasonal=ours.gamma, optimized=False)

ahead = [ours.forecast(2 * DAY - 1, h) for h in range(1, 7)]
print(f"statsmodels {statsmodels.__version__}, numpy {np.__version__}")
print("largest gap, one-minute-ahead forecasts over day 2:",
      f"{np.max(np.abs(library.fittedvalues - np.array(one_ahead))):.1e} k tok/s")
print("forecasts for 00:00-00:05 on day 3 (k tok/s)")
print("  ours       ", " ".join(f"{v:.4f}" for v in ahead))
print("  statsmodels", " ".join(f"{v:.4f}" for v in library.forecast(6)))
print("  actual     ", " ".join(f"{v:.4f}" for v in trace[2 * DAY:2 * DAY + 6]))

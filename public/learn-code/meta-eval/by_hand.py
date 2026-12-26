"""Two beliefs about past kiosks, two notes from a new one.

Two numbers describe how a new kiosk differs from the average one:
  every_day  how many boxes more it uses on every day
  cold_day   how many boxes more it uses on a cold day, on top of that"""
import numpy as np

NOISE = 1.5                                   # chance of one day, in boxes
COLD, WARM = np.array([1.0, 1.0]), np.array([1.0, 0.0])
truth = np.array([6.0, 0.0])                  # cold day, warm day: this kiosk is new on cold days

BELIEFS = {"cold days never differed": [3, 0.1], "both may differ": [3, 3]}
NOTES = [(COLD, 6.0), (WARM, 0.0)]            # what was used above the average kiosk

print(f"without adapting: typical miss {np.sqrt((truth ** 2).mean()):.2f}")
for name, spreads in BELIEFS.items():
    S = np.diag(np.square(spreads))           # how much past kiosks varied
    print(name)
    for n in (1, 2):
        P = np.array([day for day, _ in NOTES[:n]])
        r = np.array([more for _, more in NOTES[:n]])
        C = P @ S @ P.T + NOISE ** 2 * np.eye(n)      # how much such notes should vary
        weights = S @ P.T @ np.linalg.solve(C, r)     # pull towards the past
        surprise = r @ np.linalg.solve(C, r)
        forecast = np.array([COLD, WARM]) @ weights
        miss = np.sqrt(((forecast - truth) ** 2).mean())
        print(f"  {n} note(s): cold day {forecast[0]:.2f}, warm day {forecast[1]:.2f}, "
              f"typical miss {miss:.2f}, surprise {surprise:.2f}")

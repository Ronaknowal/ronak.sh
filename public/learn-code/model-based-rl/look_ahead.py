"""How far ahead should a planner look, if its model is perfect? The true equations, 50 starts. Two minutes.

Printed: steps ahead, imagined moves for one decision, mean return and the return from the worst start.
"""
import numpy as np

from pendulum_model import TrueModel, draw_starts, episode

if __name__ == "__main__":
    starts = draw_starts(np.random.default_rng(999), 50)
    print("search                      ahead   imagined      mean   worst start")
    for name, search in (("CEM, 3 rounds of 50, best 8", dict(rounds=3, n_try=50, n_best=8)),
                         ("one round of 150, best 1", dict(rounds=1, n_try=150, n_best=1))):
        for h_plan in (10, 15, 20, 30):
            score, _ = episode(TrueModel(), starts, h_plan, np.random.default_rng(1), **search)
            print(f"{name:27s} {h_plan:5d}   {150 * h_plan:8,d}   {score.mean():7.1f}   {score.min():11.0f}", flush=True)

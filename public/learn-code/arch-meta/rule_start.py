"""What the learned start found, said as one rule and scored without any learning.

Written AFTER the final results were read. Averaged over the ten worlds, the learned start
made the column "length times width" strong (+3.6) and the columns built on "the larger"
and "the smaller" of length and width weak (about -3 to -5). The rule: strength +3.5 for the
times column, -3.5 for the six columns built on the larger or the smaller, 0 for the other
eleven, penalty 1. No record is needed to write it down; a person who has seen the record
could. One training on the new kind of job.

Run:  python -I -B rule_start.py <out-folder> <world> [<world> ...]     (likeness 0.5)
"""
import json
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # -I leaves the script folder out
import meta_arch as base  # noqa: E402
import soft_start as soft  # noqa: E402

RULE = np.zeros(soft.N_A)
RULE[0] = 3.5                                   # first term: times
RULE[[2, 3]] = -3.5                             # first term: the larger, the smaller
RULE[[8, 9, 10, 11]] = -3.5                     # larger x wear, larger x obstacles, smaller x wear, smaller x obstacles


def main():
    folder = sys.argv[1]
    for world in [int(v) for v in sys.argv[2:]]:
        begin = time.process_time()
        rng = np.random.default_rng(world)
        favourite = int(rng.choice(base.TRUE_SECONDS))
        [base.draw_task(rng, 0.5, favourite) for _ in range(24)]
        new = [base.draw_task(rng, 0.5, favourite) for _ in range(20)]
        lost = []
        for task in new:
            _, exam = base.score_task(task)
            best = float(exam.min())
            plain = float(np.sqrt(np.mean((task["exam_y"] - task["book_y"].mean()) ** 2)))
            lost.append((soft.exam_error(RULE, task) - best) / max(plain - best, 1e-9))
        out = {"likeness": 0.5, "world": world, "mean": {"rule + 0": float(np.mean(lost))},
               "median": {"rule + 0": float(np.median(lost))}, "processor_seconds": time.process_time() - begin}
        with open(os.path.join(folder, f"rule_likeness0.5_world{world}.json"), "w", encoding="utf-8") as handle:
            json.dump(out, handle)
        print(f"rule likeness 0.5 world {world}: {out['processor_seconds']:.1f} processor seconds", flush=True)


if __name__ == "__main__":
    main()

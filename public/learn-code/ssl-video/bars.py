"""The plain copying rule on the final world's test films: the bar every filler
must clear, and the positive control for the mended swap. Processor only.

    python bars.py 311
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import sys, time
import numpy as np, torch
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sm-shared"))
import films as W, holes as H, filler as P

torch.set_num_threads(1)
EXAM = int(sys.argv[1]) if len(sys.argv) > 1 else 311
ARMS = ("place by place", "tube", "blocks through time")
SHARE = 0.75

t0 = time.process_time()
pre_raw, _, _, _ = P.films(EXAM - 1, 1000, 4)
mu, sd = P.scaler(pre_raw)
exam_raw, engine, run, display = P.films(EXAM, 160, 20)
test_rows = np.flatnonzero(display >= 60)
test = P.as_tensor(exam_raw[test_rows], mu, sd, "cpu")
dt = display[test_rows]
grey = test.reshape(len(test), -1).mean(1)[:, None, None]
holes = {w: H.draw(w, len(test), SHARE, np.random.default_rng(912)) for w in ARMS}
print(f"world {EXAM}, {len(test)} test films; input centred by mean {mu:.4f} "
      f"spread {sd:.4f}")
for w, m in holes.items():
    guess, have = P.copy_rule(test, m)
    flat = torch.from_numpy(m.reshape(len(test), -1))
    print(f"  copy the nearest visible picture earlier, {w:20s}: relative miss "
          f"{P.relative(guess, test, grey, flat):.4f} (fills "
          f"{1 - P.relative(guess, test, grey, flat):.4f}); share of holes with a "
          f"copy {float(have[flat].float().mean()):.4f}")
grid = test.reshape(len(test), H.F, H.PLACES, P.DIM)
mid = np.zeros((len(test), H.F, H.PLACES), bool)
mid[:, H.F // 2] = holes["place by place"][:, H.F // 2]
mid_t = torch.from_numpy(mid.reshape(len(test), -1))
for name, roll in (("own film", 0), ("same display", 1), ("another display", 20)):
    z = grid.roll(roll, 0).clone(); z[:, H.F // 2] = grid[:, H.F // 2]
    guess, _ = P.copy_rule(z.reshape(len(test), H.TOK, P.DIM), holes["place by place"])
    print(f"  swap {name:16s}: partners sharing the display "
          f"{float((dt == np.roll(dt, roll)).mean()):.3f}; the copying rule fills "
          f"{1 - P.relative(guess, test, grey, mid_t):.4f}")
print(f"processor {time.process_time() - t0:.0f}s")

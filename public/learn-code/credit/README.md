# Programs: Biologically Plausible Learning Rules (feedback alignment, equilibrium propagation)

Python 3 with NumPy and scikit-learn. Every number on the lesson page comes from these programs and the
files they save. Run them from this folder.

| file | what it does |
|---|---|
| `creditlib.py` | the task (XOR of two hidden signs in 20 dimensions), the feed-forward network trained by backprop, feedback alignment, sign symmetry or Kolen–Pollack, the settling network trained by equilibrium propagation or by the guarded exact gradient, the rivals, and the one-threshold check |
| `settings.py` | chooses every arm's settings on the settings worlds 3191 and 3192 (`python settings.py cheap`, `ep1`, `ep2`, `exact`); writes `settings_*.json` and prints `settings_*.stdout.txt` |
| `finals.py` | one final world with every arm at its frozen setting (`python finals.py 3101` … `3110`); writes `runs/world_<w>.json` |
| `checks.py` | `basic` (one threshold along u1 + u2; the one-cell flow field), `estimator W` (EP against the exact gradient), `halfstep W`, `long W` |
| `judge.py` | applies the lines fixed before the finals and merges the summaries into `judge.json`; its output is `judge.stdout.txt` |

The per-world run files are kept with the lesson's record (docs/teaching/skill-conformance-review/
biologically-plausible-learning-rules-feedback-alignment-equilibrium-propagation/runs/); run
`python judge.py <that folder>` to reproduce `judge.stdout.txt`.

**Counting rule for operations** (judge.py): multiply-adds per training example for sizes 20–32–2.
Backprop and feedback alignment: forward (20·32 + 32·2), feedback (2·32), updates (20·32 + 32·2).
Kolen–Pollack adds the feedback update (32·2). Equilibrium propagation: the input drive once (20·32),
then 2·32·2 per settling step (activity up and down through W_out), 40 free steps and 10 nudged steps
(20 for the symmetric nudge), and two products per weight for the update. The exact gradient: the free
phase, the gradient's outer products, and one linear solve of up to 34 unknowns per example (not counted).
Counts are operations, never energy.

All runs used one processor thread (OMP_NUM_THREADS=1).

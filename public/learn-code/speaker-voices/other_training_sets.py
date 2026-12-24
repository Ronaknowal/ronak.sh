"""The LDA of the lesson, trained on each of five sets of 160 voices. Added after the main test."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")
import json
from pathlib import Path
import numpy as np
from der import score
from diarize import GRID, Talk, rate, true_speech
from vectors import LDA, clips, recording
from verify import equal_error, trials

chosen = json.loads((Path(__file__).parent / "settings.json").read_text())
test, _ = clips(7301, 60, 10, 6)
talks = {seed: [recording(seed, q) for q in range(n)] for seed, n in ((7401, 24), (7501, 36))}
print("Generated voices with fixed settings: these rates say nothing about real people.")
print("training voices   equal error rate, 60 test voices   cut from development   DER, 36 test conversations")
results = []
for seed in range(7101, 7106):
    method = LDA(clips(seed, 160, 12, 3)[0], chosen["directions"], chosen["shrinkage"])
    s, claimed, true = trials(method(test))
    error = 100 * equal_error(s, claimed == true)[0]
    ready = {k: [(Talk(method, x, true_speech(t, len(x))), t) for x, t in v] for k, v in talks.items()}
    cut = GRID[int(np.argmin([rate([score(t, k.output(height=c)) for k, t in ready[7401]]) for c in GRID]))]
    der = 100 * rate([score(t, k.output(height=cut)) for k, t in ready[7501]])
    results.append((error, der))
    print(f"{seed}{error:28.1f}%{cut:28.3f}{der:25.1f}%" + ("   the set used in the lesson" if seed == 7101 else ""), flush=True)
low, high = np.min(results, 0), np.max(results, 0)
print(f"range{low[0]:27.1f} to {high[0]:.1f}%{'':20s}{low[1]:26.1f} to {high[1]:.1f}%")

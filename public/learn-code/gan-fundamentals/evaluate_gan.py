"""Evaluate generators that give samples but no density.

Run gan_numpy.py twice first (with no option and with --optimizer momentum): this
programme reads the 400 samples each run saved at step 3000.
Four sample sets of 400 durations are compared with the 128 held-out visits:
  - the GAN trained with Adam (training.json)
  - the GAN trained with momentum SGD, which ended on one kind of visit (training_momentum.json)
  - one normal with the training visits' mean and standard deviation
  - 400 fresh draws from the visit process itself
Measures: a Parzen-window held-out score at several widths, the exact held-out
log-likelihood where a density exists, fidelity and coverage with k = 3, and the
Frechet distance between fitted normals (FID with the raw duration as the feature).
The last lines locate the Adam run's uncovered held-out visits and summarise the
momentum run from step 1000 on.
"""
import json

import numpy as np

from museum_common import (HERE, fidelity_coverage, frechet_1d, kth_radius, load_visits, normal_pdf,
                           parzen_score, sample_visits, visit_pdf)

data = load_visits()
train, held = np.array(data["train"]), np.array(data["held_out"])
last = lambda name: np.array(json.loads((HERE / name).read_text())["snapshots"][-1]["samples"])
rng = np.random.default_rng(5)
mu, sd = train.mean(), train.std()
sets = {
    "GAN, Adam": (last("training.json"), None),
    "GAN, momentum": (last("training_momentum.json"), None),
    "one normal": (rng.normal(mu, sd, 400), lambda x: normal_pdf(x, mu, sd)),
    "visit process": (sample_visits(rng, 400), visit_pdf),
}

print(f"the normal uses the training mean {mu:.3f} h and standard deviation {sd:.3f} h\n")
print("                 Parzen held-out score at width (h)         exact held-out")
print("model            0.02      0.05      0.1       0.2          log-likelihood")
for name, (x, pdf) in sets.items():
    scores = "  ".join(f"{parzen_score(x, held, w):8.3f}" for w in [0.02, 0.05, 0.1, 0.2])
    exact = f"{np.mean(np.log(pdf(held))):8.3f}" if pdf else "    none"
    print(f"{name:15s} {scores}     {exact}")

print("\nmodel            tours   fidelity  coverage  Frechet (x as feature)")
for name, (x, _) in sets.items():
    fid, cov = fidelity_coverage(held, x[:128])
    print(f"{name:15s} {np.mean(x > 1.3):5.2f}   {fid:7.3f}  {cov:8.3f}   {frechet_1d(x, held):9.4f}")
print(f"\nheld-out visits: tours {np.mean(held > 1.3):.2f}, mean {held.mean():.3f} h, standard deviation {held.std():.3f} h")

snaps = json.loads((HERE / "training.json").read_text())["snapshots"]
print("\nthe Adam run's coverage at every 500th step:",
      " ".join(f"{s['coverage']:.2f}" for s in snaps if s["step"] % 500 == 0))

# Where the Adam run's last 128 measured samples leave held-out visits uncovered.
x = last("training.json")[:128]
radius = kth_radius(x)
missed = np.array([v for v in held if not (np.abs(v - x) <= radius).any()])
print(f"\nAdam run, step 3000: samples span {x.min():.2f} to {x.max():.2f} h; "
      f"{len(missed)} held-out visits have no sample nearby: {np.sum(missed < 1.3)} quick visits "
      f"(the longest {missed[missed < 1.3].max():.3f} h) and {np.sum(missed > 1.3)} tours "
      f"(the shortest {missed[missed > 1.3].min():.3f} h)")

# The momentum run from step 1000, at every 100th step (the steps the lesson's lab shows).
later = [s for s in json.loads((HERE / "training_momentum.json").read_text())["snapshots"]
         if s["step"] >= 1000 and s["step"] % 100 == 0]
cov = np.array([s["coverage"] for s in later])
width = np.array([max(s["samples"]) - min(s["samples"]) for s in later])
top = later[int(np.argmax(cov))]["step"]
print(f"momentum run, steps 1000 to 3000: coverage at most {cov.max():.2f} (step {top}), "
      f"below 0.15 at {np.sum(cov < 0.15)} of {len(cov)} steps; "
      f"samples spread over {width.min():.2f} to {width.max():.2f} h, median {np.median(width):.2f} h")

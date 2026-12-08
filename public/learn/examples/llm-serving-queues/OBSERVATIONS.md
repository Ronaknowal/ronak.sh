# Observation archive guide

All clocks are simulated seconds. Arrival and service NPZ arrays are the realized
simulation inputs, not production observations. Every per-request outcome array is
stored losslessly. NumPy loads them without additional dependencies:

```python
import numpy as np
with np.load("inputs/seed-17-constant-rho-0.8.inputs.npz") as arrays:
    arrivals = arrays["arrival"]
    service = arrays["service"]
    print(len(arrivals), arrivals[:3], service[:3])
```

The archive is organized by what each file holds:

- `inputs/`: the arrival and service arrays for every seed, distribution and load,
  with a small JSON description of each.
- `fcfs/`: fifteen FCFS outcome arrays and their summaries. Exponential FCFS at
  rho .8 also serves as the M/G/1 exponential comparison, so it is not simulated twice.
- `processor-sharing/`: nine processor-sharing outcome arrays and summaries, run on
  the same saved inputs with the relative-event-coordinate loop described in the lesson.
  Each summary reports submitted, nominal and attained work and any completion roundoff.
- `trace-replay/`: replays of the 512 licensed requests with arrival stretches .5 and 2
  (stretch 1 is in the `trace_replay.py` program output).
- `program-outputs/`: the standard output of the small example programs, as JSON.
- `boundary-checks.json`: 33 deterministic boundary cases and their expected values.

Each summary names the SHA-256 of its outcome array, so you can confirm that the array
you load is the one the summary describes.

Stationary cases use N = 30,000 arrivals, exclude the first 5,000 arrivals as warmup,
use seeds 17, 29 and 43, and have mean isolated service 1 second. This warmup is a
heuristic; empirical tails can differ from a stationary reference. Summaries distinguish
the drained arrival cohort from a separately clipped time window; no equality is forced
between unlike samples. The 512-row replays use fictional alpha .0002 and beta .003
seconds per token. They do not measure Azure service, TTFT or GPU speed. Raw source
timestamps and fields, with their CC-BY 4.0 attribution, are in the program archive.

The compact `observations-summary.json` omits only detailed time-segment lists and
unfinished ID lists from the replay measurements; this archive keeps them.

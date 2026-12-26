# Where every number comes from

**No data set is used.** Every sensation, answer and count is drawn by NumPy's generator from the
model in `world.py`, with the seeds named in `README.md`.

## Settings chosen for teaching [choice]

- Blank spoons: sensation N(0, 1). Salted spoons: N(μ, σ_sig²), σ_sig = 1.00 (equal spreads) or 1.25.
- Pinch scale: μ(x) = (x / 1.0 g/L)^1.5, so 1.0 g/L is the pinch at d′ = 1.
- Experiment A: μ = 1.0 or 1.5; her line (height above the blank mean, c + μ/2) at 1.0, 0.5, 1.5 or 1.6;
  six sureness steps cut at her line and at 0.5 and 1 either side of it; lapse share 0 or 0.04;
  100 or 400 spoons a week, half salted; two-spoon trials at the same number of spoons and at the same
  number of answers; one-sided tests at 5 %.
- Experiment B: her line at 1.0 or 0.5; lapse share 0 or 0.05; budgets of 160 and 640 spoons (a
  two-spoon trial counts 2); staircases start at 2.0 g/L, steps of 0.05 in log10, mean of all reversals
  after the first four (an even number); method of limits from 0.2 g/L in steps of 0.1 g/L; constant
  levels 0.5, 0.71, 1.0, 1.41 and 2.0 g/L (yes/no fits get the blank spoons as a sixth equal share).
- Repeats: experiment A 20,000 pairs per cell and seed; experiment B 1,000 estimates per method,
  condition and seed, 300 for the three fitted methods.

## Changes made before the final runs, after earlier trial runs

- The staircase estimate first used only the last six reversals; it was changed to all reversals after
  the first four, because with the first rule a larger budget bought no precision.
- Two measures were added after the trial runs: the guess-corrected yes share (experiment A) and the
  yes/no levels with a guess-corrected fit (experiment B). The fitted rating area (experiment A) was
  added after the design was checked. All three were in place before seeds 1400 to 1413 were opened.

## Formulas named but not read

The variance of an area (Hanley and McNeil), the variance of d′ (Gourevitch and Galanter) and the
transformed up-down rules (Levitt) are written out in `world.py` and on the page from their standard
forms; the papers themselves were not read.

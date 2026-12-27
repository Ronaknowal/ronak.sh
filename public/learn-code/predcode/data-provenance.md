# Where the numbers of the predictive-coding lesson come from

Every number in these programs is made up for the lesson or computed by them. No data set and no model weights are
used. Nothing here describes a real ferry, harbour, animal or person.

## The ferry world (pclib.py, onecause.py, freeenergy.py, pc_by_hand.py, library_route.py)
Chosen for the lesson: distances in hundreds of metres; plan mean 4 (400 m), plan variance 1; loudness rule 16/χ² horn
units (1 horn unit at 400 m); gust (reading-noise) variances 0.05, 0.2 and 1; grid 0.3 to 12 (6,001 points; 100,001 in
freeenergy.py); true distances drawn from the plan, below 0.5 redrawn; 1,000 crossings per level and seed. The settle
starts at the plan, steps 0.01 cut to 0.5 / curvature where that is smaller, 3,000 steps; check run at half the step
(6,000 steps); fixed-step arm 0.005 without the cut, 3,000 steps. The single crossing: reading 16/9 (the loudness
predicted at 300 m).

## Residual coding (residual.py)
Chosen: loudness 3 + x horn units, x an AR(1) series with SD 1 and correlation 0.5 or 0.95 between successive readings;
gust SD 0, 0.5, 1 or 2; 20,000 readings; 3 or 5 bits per reading. Ranges searched on tuning seeds 101 to 110 for every
arm (R geometric from 0.05 to 10, 40 values; top of the raw window geometric from 1 to 25, 40 values; prediction weight
0 to 1 in steps of 0.02), then scored on seeds 3201 to 3220.

## Stacked levels (chain.py)
Chosen: plan mean 4; plan, distance and reading variances drawn log-uniform between 0.25 and 4; 2 to 8 readings; steps
0.5 and 0.25 of the stability bound (2 / largest curvature eigenvalue), and 1.2 of it to show divergence. Kalman step:
previous estimate N(0, 1), variances drawn log-uniform between e⁻¹ and e.

## Learning (learning.py)
Chosen: plan mean 4 known, call-noise variance 1 known, true plan variances 0.5, 1, 2, 3, 4, 8; starts 0.5, 1, 4;
rate 0.002 for 20,000 and 60,000 crossings, 0.0005 for 60,000; the floor at 1. Horn weight: χ ~ N(0, 1), noise
variance 1, true weight 2, starts 0.5, 2, 4. Data seeds: seed, seed + 10⁶ (call noise), seed + 2 × 10⁶ and 3 × 10⁶
(weight experiment).

## Backprop link (backprop_link.py)
Chosen: 4 inputs, 8 tanh hidden units, 2 outputs, weights N(0, 0.5²), target = output + offset × a random direction
(offsets 1, 0.1, 0.01), output variance 1 or 0.1; settle 4,000 steps of 0.05.

## Action (action.py)
Chosen: reading variance 1, helm gain 2, push 1 from t = 1, prior variances 0.1, 0.3, 1, 3, 10; runs of 100 time units with steps
0.01 and 0.005; reading noise SD 0.1 per step in the noisy runs.

## Sequences (sequences.py)
Chosen: ten pitches; oddball standard 0 (share .9) and deviant 5 (share .1); many-standards all ten equally often
(pitch 5 the control); alternation of 0 and 5 with repetition share .1; 20,000 blasts, the first 500 not scored.
Adaptation: share a blast uses .2, .4, .6; recovery time 1, 3, 10 blasts; cross share 0, .3, .6, .9 (uniform, or times
0.5^(distance − 1)). Counters: leak .8, .9, .95, .99, counts starting at 1. Sequence seeds: seed + k × 10⁵ for the
three designs.

## Seeds
Final runs: 3201 to 3220. Tuning (residual coding only): 101 to 110.

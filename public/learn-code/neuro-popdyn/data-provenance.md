# Where the numbers come from

**Simulated, ours.** Every number about the chair, the floorboards, the models' scores and eigenvalues
comes from the programs in this folder, run on one processor thread. The world's settings are choices,
not measurements: period 3.0 s, amplitude decay time 15 s, bins of 50 ms, 40 boards with log rates
b_i + c_i · state (c_i at a random angle, length 1.2·e^(0.3 z), b_i with SD 0.2), pushes of 0.4 and 0.8
(speed units) at 0.5 s, nudges of SD .003, .01 or .03 per bin, the walked chair's own step 0.85 per bin,
deep rocking with a pendulum's sine law, damping 2/15 per s coasting and −0.25 per s with the feet
pushing, feet on below 0.6 and off above 1.1.

**Scores.** U is the mean squared error of a prediction of the square-rooted count against its expected
value (computed from the true rate by summing the Poisson probabilities), divided by the same error of
each board's training mean. The expected value is read from the simulation for scoring only. The same
ratio against the observed counts is saved as `U_obs`.

**Settings chosen on training trials only.** Every smoothing width, factor count, dimension, switching
model size and stickiness and flow-network size was chosen on the first two thirds of the training
trials, judged on the last third, and refitted on all training trials. The lists searched are in the
programs and every inner score is saved in `runs.json` under `tuning`, `switch_inner` and `flow_inner`.

**Settings changed before the final runs, after program checks on seeds 1 and 2:** state-space
dimensions widened from 2–6 to 2–8; EM capped at 100 rounds, tolerance 1e-5; flow-network sizes 8 and 32
with 3 starts (instead of up to 128 with 10); the kick test with 200 trials (instead of 60). During the
runs the table of expected square-rooted counts was computed with log-gamma instead of SciPy's Poisson
probabilities, for speed; the two tables differ by at most 3.5e-13.

**Sourced.** One table is quoted on the page: Pei and colleagues (2021), Neural Latents Benchmark,
Table 1 (MC_Maze), checked on the rendered page image. All other source material is quoted text.

**Processor time.** The saved final runs report 62.6 processor minutes (`cpu_s` in `runs.json`), but the
work took about 113 minutes against an agreed cap of 68: when the runs were moved into batched jobs,
stopping the first job runner left two of its loops running unseen; they queued the same runs again, so
94 runs were computed twice (about 37 minutes; the runs are deterministic by seed and code, the second
result replaced the first and the two were not compared), program start-up of about 250 jobs cost about
10 minutes, checks on pilot seeds 3.4 minutes, and seeds 2504 to 2510 of experiment A's 40-trial world
ran after the budget guard had marked them "not run, budget". All 160 saved runs are used.

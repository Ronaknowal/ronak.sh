# Where the numbers come from

**The nights are invented.** 41 readings, one every quarter of an hour, stored as degrees minus 5. Steady nights: one Gaussian process with swing 1.5, length 1.5 hours, noise 0.2. Fault nights: -1 before a moment that is equally likely anywhere in ten hours (200 moments), +2 after it, a wobble of swing 1 and length 1.5 hours, noise 0.2. The rule about the flowers is invented too.

**Exact numbers.** The answers called exact use the recipe of the nights. Chances for the flowers come from drawn nights: 40,000 for the table and the curve from 4 to 7 degrees (`by_hand.py`), 400 for each of the 300 nights in the table of distances, 100 when guesses are fed back.

**What each method saw.** Five pasts of 1,000 nights (seeds 7 and the run). In every run all methods got the same past: 900 nights to learn from, 100 to choose settings or the moment to stop. Kernel, one kind and kinds were fitted on the 900. "One kernel, 10 nights" used ten of them.

**Settings chosen on the 100 nights.** Kinds: 5, 10, 20 or 40, with a pull of 20 or 80 extra nights towards the common way of varying. On fault nights 40 and 80 were chosen in all five runs, both the largest values offered; more were not tried, so the kinds may be stronger than shown. On steady nights 5 (four runs) or 10. Similar nights: two widths, chosen separately for few, some and many readings. Networks: the best of 16 looks.

**Networks.** Width 64, 8,000 steps, 32 nights a step, 1 to 40 readings, Adam with rate 0.001 falling to 0. The network with one draw for the night was trained with 8 draws and scored with 100. Width 16 and 256: three runs each, on the first three pasts.

**New nights.** Seeds 97 and the number of readings, 400 nights for every number, the same for all methods and runs. The first 300 also for the chance of loss, the first 200 of them for feeding back (three runs). `outside.py` uses its own 400 nights (seed 92), the same for its three methods.

**Intervals** are paired 95% t intervals over five runs. They cover the luck of the past and of the training, not the choice of the new nights, which are common to all runs.

**Pilots.** Settings of the networks and the worlds were found on other seeds (1 to 3; new nights 98). The first fault nights had a wobble of 0.3. That was changed to 1.0 before the final runs, after similar nights had come close to exact there. The page shows those pilot numbers (one run each), marked as such. Programs and outputs are in `pilot/`: similar nights at three readings in `base.stdout.txt` (`base.py`; there the world is called `switch`, and the two widths were the best of 16 pairs on the test nights themselves, which flatters them; 1,000 past nights), the networks in `small-wobble-one-draw.stdout.txt` and `small-wobble-attentive.stdout.txt` (`nets2.py lnp switch 1 16000 64 0` and `nets2.py acnp switch 1 16000 64 0`; fresh nights at every step).

**Waves of the MAML lesson.** One run for each network: width 128, 15,000 steps, 375,000 past tasks, validation tasks. No spread below 0.15. Program and output: `pilot/sine.py` (`sine.py cnp 1 15000 128` and `sine.py acnp 1 15000 128`) and `pilot/waves.stdout.txt`. The rows of MAML and of the shared curves are copied from that lesson. They were scored on other tasks (its test list). MAML also learned from 375,000 past tasks, the shared curves from 10,000.

**Changed after the plan was written, before the final scoring:** 400 new nights instead of 600, and 1, 2, 3, 10, 20 (steady: 1, 3, 10) readings instead of 1, 2, 3, 5, 10, 20, to save time. **Added after the plan:** `outside.py`.

**One expectation failed.** We expected the CNP to miss the given readings less with a longer column. It does not (0.63, 0.58, 0.61 degrees with 16, 64, 256 numbers).

**Added after the first review:** `tonight.py` (the night of the opening, 200,000 drawn nights for each number) and `same_nights.py` (place by place on the 200 nights of the feeding-back check). No network was trained again.

**The kernel's gift.** "One kernel" was given the formula by which the steady nights were made; only its four numbers were fitted. The joint bell ("one kind") was given nothing but the past nights.

**Computing.** One processor thread, no graphics card. Training 27.2 minutes, scoring 8.7, feeding back 2.9, `outside.py` about 0.5, earlier tests and the small listing about 3.5, the two later programs under 1: about 44 processor minutes in all, without the pilots.

**Published statements** were read in the papers on 25 December 2026. Nothing from the papers was rerun.

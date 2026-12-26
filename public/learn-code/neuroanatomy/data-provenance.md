# Where the numbers come from

No data set is used. Three kinds of number appear, and the page marks each.

## [source]: two papers, read on 26 December 2026
- Dziadkowiak and colleagues (2021), *Brain Sciences* 11(8):1057, Table 3, control group of
  50 healthy people: arrival times after electrical stimuli of the median nerve, 9.77 ms at
  the brachial plexus, 13.14 ms at the cervical cord, 19.27 ± 1.08 ms at the sensory cortex.
  The paper does not state the place of stimulation on the arm. It is a clinical paper; only
  its healthy controls are used.
- Cantone and colleagues (2023), *Frontiers in Human Neuroscience* 17:1152204, Table 1, 587
  people: regression coefficients (intercept, male, height in cm, age in years, SD) for the
  time from motor cortex to muscle, from the roots to muscle, and their difference, for a hand
  and a shin muscle. Checked on the page image, because a text copy of the table shifts one
  column.

## [choice]: picked by us, and said to be picked
- The muscle leg (muscle signal to force) is **not timed by any source we may use**. Its
  ranges (10 to 120, 10 to 60, 10 to 30 ms), its spread between people (15 %) and the example
  values 10, 20, 30, 60, 120 ms are ours.
- The simulated people: height 170 ± 10 cm (kept between 150 and 195), age 20 to 60, sex at
  random; the unaccounted part (log-normal, median 60, 100 or 150 ms, geometric SD 1.1, 1.25
  or 1.5); the wobble of one catch (15 ms from day to day, 10 ms of reading); the error of
  one reading of a leg (1, 2 or 5 ms); how wrong the map is made (−3 to 6 ms).
- The ribbon: 2.5 mm thick on average, a spread of 0.7 mm from site to site, kept between 1
  and 4.5 mm; a thick site 2.7 ± 0.3 mm and a thin one 2.2 ± 0.3 mm; reading error 0.31 mm;
  placement error 0.31 mm; shifts of 0 to 0.8 mm. **No figure is attributed to a paper.**
- The example catch of 175 mm. Nobody was timed by us.
- Nerve speeds of 50 to 70 m/s, for one comparison.

## [ours]: arithmetic and simulation
- Settings were looked at on seeds 0 and 1 (kept with the lesson's design record as
  `pilots/settings-run.pilot.json`). The six rules were written down
  before seeds 100, 101 and 102 were run (`finals.txt`, `results.json`). Nothing was changed
  after the final run.
- Every arm, with what it is told, is described at the top of its program. Settings tried for
  each arm: none were searched except the best single depth of the ribbon (0.80 to 1.70 mm in
  steps of 0.01 mm, on separate draws) and the pull strengths, which are fitted on the past
  group.
- One world change was made between the design pilots and the settings run, because a source
  was withdrawn: the muscle leg's spread became 15 % and its widest range 10 to 120 ms. The
  earlier values came from the withdrawn source and are not printed here; the lesson's design
  record holds them.

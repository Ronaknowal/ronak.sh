# Where the numbers come from

No data set is used. Three kinds of number appear, and the page marks each.

## [source]: papers read on 26 and 29 December 2026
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
- Dziadkowiak and colleagues (2020), *Neurological Sciences* 41(9):2495, the same laboratory's
  control group of 35 in a study of CIDP: arrival at the cortex 19.26 ± 1.09 ms. Read on 29
  December 2026; printed on the page beside the 2021 group, used by no program.
- Begovic and colleagues (2014), *Frontiers in Physiology* 5:494, Table 3: the delay from the
  electrical signal of the rectus femoris (a thigh muscle) to its force, 49.73 ± 6.99 ms, in 14
  young men; read on 29 December 2026. Printed on the page; no program uses it, and no hand
  muscle is timed in it.
- Fischl and Dale (2000), *PNAS* 97(20):11050: cortical thickness 2.5 ± 0.7 mm in 30 adults,
  over 99 % of measurements between 1 and 4.5 mm in one subject, gyri 2.7 ± 0.3 mm and sulci
  2.2 ± 0.3 mm; read on 29 December 2026. These are the ribbon values of `ribbon.py`.
- Gasser (1945), Nobel lecture, reporting Hursh: fastest speed about 6 times the diameter of
  the largest fibres (m/s per micrometre), 8 to 117 m/s; read on 29 December 2026. Printed on
  the page; no program uses it.

## [choice]: picked by us, and said to be picked
- The hand's muscle leg (muscle signal to force) is **not timed by any source we read**; a thigh
  muscle's is (Begovic and colleagues, above). Its
  ranges (10 to 120, 10 to 60, 10 to 30 ms), its spread between people (15 %) and the example
  values 10, 20, 30, 60, 120 ms are ours.
- The simulated people: height 170 ± 10 cm (kept between 150 and 195), age 20 to 60, sex at
  random; the unaccounted part (log-normal, median 60, 100 or 150 ms, geometric SD 1.1, 1.25
  or 1.5); the wobble of one catch (15 ms from day to day, 10 ms of reading); the error of
  one reading of a leg (1, 2 or 5 ms); how wrong the map is made (−3 to 6 ms).
- The ribbon: the values of Fischl and Dale (above), with the choice that the 0.7 mm spread is
  one between sites, kept between 1 and 4.5 mm; reading error 0.31 mm; placement error 0.31 mm;
  shifts of 0 to 0.8 mm.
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
  was withdrawn then: the muscle leg's spread became 15 % and its widest range 10 to 120 ms. The
  earlier values came from that source (Begovic and colleagues, since read again); the lesson's
  design record holds them. The final run was not repeated.

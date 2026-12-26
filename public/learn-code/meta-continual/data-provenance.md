# Where the data comes from, and what was tried

## Data

Nothing here is measured. `honey.py` invents a world from one seed: eight pigments with smooth absorption curves over 24 colour bands; a honey is a mixture of them (amounts from a gamma distribution); every jar has its own age (darkens the blue end), thickness (stretches the curve), cloudiness (mixes in white light) and a little noise. Readings are standardised with the past jars of the world. "Abroad" uses other pigments and ageing that darkens the red end.

One world: 100 past honeys (training of the networks, past averages and past spread table), 40 honeys for choosing settings, 80 honeys for the exam, 40 jars each; the same numbers of choosing and exam honeys abroad. A season is ten honeys drawn at random with five jars each (or 2 to 8 jars, 50 in all; or two honeys under one name with three and two jars) and ten exam jars for each name.

Worlds: 4190 for choosing settings. 4101 to 4108 for the results; their exam honeys were used once. Worlds 1, 2 and 3001 were used in earlier trials whose scores are not printed as results.

## What each learner was given

All networks: 24-64-64 with ReLU, the same start for each world, 1,200 Adam steps (step size .002 falling to .0002, slope clipped at 5) on the 100 past honeys. Ordinary: batches of 256 jars, names of the 100 honeys. For averages and OML: 8 past seasons a step, five jars a honey, three exam jars a honey. OML's inner step size: .03, not searched. No learner sees an exam honey before the exam.

| Learner | Told and stored | Settings searched (world 4190) | Slopes for a delivery |
|---|---|---|---|
| plain steps on the last layer | name at delivery; 10 rows of weights | 11 step sizes, .00003 to 3 | its jars, once |
| weighted steps | the same, and the number of jars in the delivery | the same list times 5, divided by that number | the same |
| centred steps (weighted or not) | the same, and the average of all past jars | the same lists | the same |
| replay on the last layer | 10 old jars, dealt evenly | 2 forms x 8 step sizes, 15 rounds | 150 |
| averages; two averages; every jar | sums or jars | 2 forms (as is, centred and scaled) | none |
| averages with spread | sums; the spread table of past jars | 2 forms x 8 ridges (.001 to 3) x 7 weights of the past table (0 to 10,000 jars) | none |
| everything together (reference) | all 50 jars, many passes | 2 forms x 4 step sizes | 6,000 in all |
| whole network: plain | nothing stored | rounds 1, 3, 15 x 6 step sizes | 5 x rounds |
| whole network: replay random, replay even (10 and 22 jars), last layer only | 10 or 22 jars | rounds 15, 40 x 4 step sizes (5 for the last layer) | 150 or 400 |
| single steps with pull back .3, without pull | 10 jars, dealt evenly | rounds 5, 15 x 5 step sizes | 50 or 150 |
| all at once (reference) | all 50 jars | 3 step sizes | 12,000 in all |

Settings were chosen as the best mean score on world 4190 (ties: first in the list), separately for every way of seeing, case and learner, and for part B separately at home (20 seasons) and abroad (10 seasons). `choose.py` prints every list.

## Forms that were changed after a score was seen (earlier trials, worlds 1 and 2)

- Replay with a purely random memory and random batches reached .72 at home in a trial; dealing jars evenly was added after that and reached .84. Both forms are in the final runs.
- Replay was first tried with 15 rounds, then also with 40. Plain steps were tried with 3 and 15 rounds in the trials; the final list has 1, 3 and 15.
- A look-ahead rule in the manner of La-MAML was tried in two forms and seven settings in the trials (best December score .83 with a nearly zero inner step, i.e. nearly replay). It got less care than replay and is not part of the final runs; the lesson prints no result for it.
- The inner step of OML was .01, .03 and .1 in trials on worlds 1 and 2; .03 was used for the finals without a search.
- Added after a check of the design, before the finals: weighted steps, two averages, every jar kept, the case with two looks, replay on the last layer only, the ridge values 1 and 3.

## Ends of lists

No list was widened after the tuning run (computing time). Best values at an end of a list, on world 4190:
- "everything together" at its largest step size in most cells, and "all at once" at home at its largest (.3): these references may be too low.
- the ridge at its largest value (3) for the raw bands evened out and for the network for averages: there the rule turns into plain averages.
- centred steps on raw bands at the smallest step size; replay on the raw bands and the untrained network at the largest (cells not printed as results for replay).
- averages with spread, ordinary network, two looks: ridge at the smallest value (.001). This cell is printed in section 6, with that remark.
- replay on the last layer only, abroad: largest step size (1).
- every whole-network replay learner (random and dealt evenly, 10 and 22 jars; last layer only abroad): 40 rounds, the larger of the two tried, at home and abroad; on world 4190 replay with 22 jars abroad rose from .683 with 15 rounds to .781 with 40.

## Cuts and cost

Processor time on one thread: 18.64 minutes of 19 allowed (first trials at most 7.5; check of earlier numbers .29; tests .03; networks 1.01 + 1.93; tuning 2.82 + .95 + .42; finals part A 1.63, part B 2.05).
Two parts cost more than planned: tuning of part A 2.82 minutes against 0.4, and the networks of the eight final worlds 1.93 against 1.0. Cut for that, before any final run: settings from one tuning world instead of two; no widening of lists; no run with three times as many training steps (3,600); tuning abroad on 10 seasons; replay on the last layer in part A only for the ordinary network and OML.

OML trained on unequal seasons (`omlu` in `runs/a_tune_4190.json`): unequal deliveries, plain steps .752 against .750 for OML trained on equal seasons; weighted .799 against .812. One world, honeys for choosing, no interval.

## Papers

Figures quoted from papers are named with their table in the lesson. Tables of La-MAML (Gupta and colleagues) could be read only as extracted text, so no figure from them is printed.

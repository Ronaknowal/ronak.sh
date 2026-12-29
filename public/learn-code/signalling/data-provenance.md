# Where the numbers come from

Every result of this lesson that is not quoted from a paper is a simulation. No recording, no downloaded data.

## Taken from papers
| Number | Source | Conditions |
| --- | --- | --- |
| 300,000 cells per mm³ | Henze et al. 2000 (read 29 December 2026), citing an earlier count; quoted by Pedreira et al. 2012 | cell layer of CA1, rat hippocampus |
| 60 µV at 50 µm | Henze et al. 2000: spikes above 60 µV only within about 50 µm, none told from noise beyond about 140 µm; taken as one point of the law by Pedreira et al. 2012 and by us | CA1, anaesthetised rats; the point itself is a choice |
| band 300 to 6,000 Hz | Buccino et al. 2020 | a default of the framework |
| threshold 6 × MAD | Yger et al. 2018 | "we set λ = 6" |
| about 100 mV, 1 to 2 ms; rest −65 mV; threshold 20 to 30 mV above rest; 1 mV; 20 to 50 inputs; conductance time courses | Gerstner et al., *Neuronal Dynamics* 1.1, 1.2, 3.1 | textbook values |
| release probability 0.14 ± 0.14, 0 to 0.53 | Holderith et al. 2012 | 43 spines, rat hippocampus, P14 to 17, slices, 24 °C |
| energy shares 21 / 20 / 50 / 5 / 4 % | Howarth, Gleeson & Attwell 2012 | neocortex, a calculated budget, 4 Hz assumed |

## Chosen by us
Exponent α = 2; the stop of the law at 15 µm; the sphere of 60 µm simulated cell by cell;
the hash's outer radius of 400 µm and its 0.6 ms waveform; lognormal rates with median 1 Hz
(mean 1.65 Hz); how strongly a cell follows the dial (0.3 to 1); waveform widths 0.35 to 0.9
(trough to peak 0.30 to 0.85 ms) and the waveform's shape, downward first; amplifier noise
3 µV; the detector's dead time of 1 ms; the cells' dead time of 2 ms; 200 trials of 1 s; 20
kHz; the threshold set afresh in each one-second trial; the three kinds of neighbourhood.

## Worked out by us
The hash level, 28.95 µV r.m.s. before the band (25.2 after it), from the law and the
choices above. With the 0.35 ms waveform's integral it would be 21.8 µV.

## Worlds
- Settings: spread worlds 3001 and 3002 (16 electrodes), aligned and opposed world 3001
  (8 electrodes). Files `runs/settings_*.json`; every score along every list in
  `settings.stdout.txt`; the result in `frozen.json`.
- Finals, opened once: spread worlds 3010 to 3017 (16 electrodes), aligned and opposed
  worlds 3010 to 3013 (8 electrodes, the same cells as electrodes 0 to 7 of the spread
  world). Files `runs/world_*.json`; `finals.txt`.
- Check of an independent recomputation's table in its own conditions (hash 21.8 µV; stop at 15 µm or
  at 2 µm): `runs/check_*.json`. Not part of any result; the page quotes one number from
  it (the largest "outside" spike without a stop, 18.5 mV).
- The owner window on a cell planted alone: `runs/planted.json`.

## What was tried for each reading (settings worlds only)
| Reading | Tried | Kept |
| --- | --- | --- |
| units | alignment on the crossing or the trough; 2, 3, 5, 8, 12 components; K = 4, 8, 16, 26, 40 | trough, 5 components; K = 16 (spread), 26 (aligned), 8 (opposed) |
| depth split | groups of equal size or k-means on depth; K as above | equal size; K = 8 (spread, aligned), 16 and 26 (opposed, 1 and 8 electrodes) |
| depth bands | 3, 4, 6, 8 bands; for aligned and opposed also 10 and 12 | 6 bands (spread, aligned); 10 and 12 (opposed, 1 and 8 electrodes) |
| crossing count | 4, 5, 6, 8, 10, 12, 16 × MAD; for aligned and opposed also 2 and 3 | 10, 10, 12, 10, 8 at 1, 2, 4, 8, 16 electrodes (spread); 3 (aligned); 4 and 12 (opposed) |
| level | r.m.s. or its square | r.m.s. |
| ridge strength | 0.01 to 10,000 in seven steps, chosen inside the fitting half | per fit |

One list was still improving at its end: the opposed world's depth bands at 8 electrodes
(12 bands .899, 10 bands .892). In the aligned world the crossing count at 2 × MAD, the lowest
we tried, scored .003 higher than the chosen 3 × MAD at one electrode (.8257 against .8225) and
.001 higher at eight (.9205 against .9191), within our tie width of .005; the tie rule prefers a
setting inside its list, and the list was not widened below 2. The random split is a control
and gets the units' K.

## Known limits
- The units' sorter is plain k-means on 5 components; a real sorter is better.
- The waveforms differ in width only.
- The hash is Gaussian noise with a spike's spectrum and does not follow the dial.
- Nothing below 300 Hz is simulated, so the band's lower corner costs nothing here.
- Intervals are over 8 worlds (4 for the aligned and opposed kinds), on 200 trials each;
  R² is printed with two decimals.

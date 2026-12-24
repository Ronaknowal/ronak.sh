# Music Information Retrieval: experiment plan

Written 24 December 2026, before any validation or test piece below was made.

**Already seen, so not blind.** The design pilot scored pieces from seeds 9100–9400 and the reviewer pieces from seeds 5100 and 5200, all from an earlier version of the generator. They suggested that a well-fitted rigid grid nearly equals the best path on steady music, that the path wins when the tempo moves, that slow chords gain from steadying and fast chords lose, and that artists leak. The page says that the directions had been seen in trials. No pilot number is printed.

**Common.** `make_music.py`, 16,000 samples per second. Every transform uses a Hann window. All answers saved per piece. Intervals: 95%, 10,000 bootstrap draws of whole pieces (paired) or whole worlds, seed 1. An interval that includes zero is written as "no clear difference", with the count of pieces that lean each way. Each test set is scored once. Whatever comes out is reported.

## Beats

| Item | Fixed value |
| --- | --- |
| Pieces | 32 beats. Tempo 60–180, even on a log scale |
| Validation | seeds [9500, 0–39]: 20 steady, then 20 with moving tempo |
| Test, steady | [9600, 0–99] |
| Test, moving tempo | [9601, 0–79]: even numbers slow down until steps are a third longer; odd numbers swing by 30% three times |
| Test, uneven beats | [9602, 0–39]: beats of 2, 2 and 3 equal pulses |
| Curve | 40 mel bands, window 64 ms, hop 10 ms, rises only, local average of 0.51 s removed, divided by its standard deviation |
| Tempo | average product at lags for 40–240 per minute, times a bell on a log2 axis around 120, width 1 octave |
| Path | `w` from 5, 20, 50, 100, 300: best mean F on all 40 validation pieces |
| Rigid grid | same estimated tempo; period searched within 1, 2 or 4% of it in steps of 0.02 frames, start in steps of 1 frame, by the mean of the curve on the grid. Percentage chosen on the same validation pieces |
| Ends | grid and click are cut to the stretch between the first and the last clear onset (curve above 1 standard deviation, 4 frames of slack), so that they lose nothing for the silence around a piece |
| Fixed click | 120 per minute, best of all starts **chosen with the true beats**: generous |
| Score | F with 70 ms. Also longest correct run, and its best over other levels |
| **Main** | path minus grid on steady pieces, and on moving pieces. Two comparisons |
| Also | tempo right, half, double by thirds of 60–180 (log scale), steady test pieces, with and without the preference |

## Chords

| Item | Fixed value |
| --- | --- |
| Pieces | 32 beats, six chords of one random key, drawn at random, never the same twice running |
| Validation | [9510, 0–29], a chord lasts 4 beats |
| Test | [9610, 0–59] 4 beats; [9611, 0–29] 2 beats; [9612, 0–29] 1 beat |
| Tuning | [9613, 0–29], 4 beats, the same notes at 0 and at 40 cents, each with and without correction |
| Chroma | window 256 ms, hop 100 ms, 60–2,000 Hz |
| Switch cost | 0.05, 0.1, 0.2, 0.4, 0.8, 1.6: best mean overlap on validation, then frozen for every set |
| Baselines | the validation pieces' commonest chord for every piece; the commonest chord inside each piece (uses the answer) |
| **Main** | steadied minus frame by frame on the 4-beat set, and on the 1-beat set. Two comparisons |
| Also | 2-beat set; at 40 cents, corrected minus uncorrected; share of wrong time by shared notes, next to the share if wrong names were drawn evenly from the other five chords of the key |

## Made-up genres

20 worlds, seeds [9620, 0–19]; 3 genres × 8 artists × 5 songs of 4 beats. Per song: mean and spread of 40 band levels, and tempo. Logistic regression with C = 0.1, never tuned. Four folds. Song split: each fold holds the same number of songs per genre. Artist split: each fold holds two whole artists per genre.

Three conditions: artists have a sound of their own; artists have none; artists have one but genres mean nothing. An artist's sound is a tilt of the overtones, a drum level and one smooth curve added per band, equal to a filter.

**Main:** song split minus artist split, artists with their own sound. Controls: the same gap in the other two conditions; meaningless genres under the artist split should be at one third. Also: tempo alone; naming the artist (chance 1/24).

Dropped from the design: the swap of artist sounds. The two control conditions answer the same question more directly.

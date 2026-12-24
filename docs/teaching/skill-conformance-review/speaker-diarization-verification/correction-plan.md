# Correction plan, fixed 24 December 2026 after closure round 1, before the new runs

Already seen: the first results (LDA with each band's mean removed, hard trials: 32.9% and 48.3%), and the reviewer's own numbers (20.0% and 51.1% with 20 directions; pitch alone 39.1% DER; four other LDA training sets, EER 7.4 to 8.8%, DER 30.5 to 32.6%). So nothing here is a first look at the test sets. Each program below runs once on them, and its numbers are printed whatever they are.

**1. `band_means.py`.** LDA in four arms: means and spreads (80 numbers) or spreads only (40 numbers), and training with a new microphone for each clip or one for each voice. One rule for all four arms: directions from 10, 20, 30, 40, 60, 80, as far as the input has that many, and shrinkage from 0.01, 0.05, 0.2; the pair with the lowest development equal error rate (voices 7201, the trials of verify.py), averaged over the five training sets 7101 to 7105; at a tie the first in that order. Then the microphone trials 7302, once, for all five training sets in each arm. The program also prints the first version (40 directions, shrinkage 0.01 in every arm).
Text: rates in both columns with the range over training sets. A difference counts as shown only if all five training sets agree in direction. No cause is given that was not tested. The page says that the table was corrected and gives 32.9% and 48.3%.

**2. `pitch_only.py`.** The pieces of diarize.py, true speech times. One number for each piece: `measure_pitch`, in semitones. Average linkage on the absolute difference. Cut from 0.5 to 12 semitones in steps of 0.5 by development DER (7401). Test 7501: number of voices unknown and given. Intervals over 1,000 draws of recordings within 2, 3 and 4 voices, seed 0: LDA minus pitch, network (mean of three) minus pitch, number of voices unknown, and plain minus pitch.
Text: the row stands with the simple rules and is marked as added after scoring. Whether LDA or the network leads it is said from the interval. The page says that pitch moves by 1 semitone inside a conversation and by 3 between clips.

**3. `other_training_sets.py`.** LDA (40 directions, 0.01) trained on each of 7101 to 7105: test equal error rate; test DER with a cut chosen for each on development, the grid of diarize.py. Range printed, with the place of the page's set in it.

`inside_the_vector.py` loses the four rows on removed means and is run again for its output; its other numbers must come out unchanged.

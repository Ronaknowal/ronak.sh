# Experiment plan, fixed 24 December 2026 before any final sound was made

What had been seen before: the author's pilot (seeds 9001, 9002, 9050) and the design reviewer's runs (seeds 9060 to 9081). Both used an older generator with two more fixed settings per voice. None of those sounds is used below.

**Generator change, decided by the design review:** the place of the hiss and the fourth resonance no longer belong to a voice; they are drawn anew for every short sound. A voice is: one throat scale, personal shifts of three formants and six vowels, bandwidth, slope, breath, usual pitch.

**Seeds.** Training voices 7101 (160 voices x 12 clips x 3 s); four more training sets 7102 to 7105 for LDA only; development 7201 (40 x 10 x 6 s); test 7301 (60 x 10 x 6 s); microphone test 7302 (40 voices x 8 microphones x 2 clips x 3 s); settings test 7303 (30 voices x 6 clips x 3 s); conversations 60 s, development 7401 (24), test 7501 (36), equal numbers with 2, 3, 4 voices.

**Preparation, the same for all methods.** 40 mel bands, 25 ms, 10 ms hop; after cutting, one number (the clip's overall mean) is subtracted. Every vector has the mean training vector subtracted before the cosine.

**Methods.** Plain: mean and spread of each band, each number standardised on training clips. LDA on the same numbers, 1.5 s halves of the training clips; 10, 20, 40, 80 directions x shrinkage 0.01, 0.05, 0.2, chosen by equal error rate on development. Network: 1,200 steps, batch 64, random 1.5 s cuts, AdamW, one-cycle rate to 0.004, weight decay 0.01, seeds 0, 1, 2; one setting, not tuned. A fourth training (seed 0) on the same voices with one microphone each. LDA has 12 settings tried, the network one.

**Verification.** Enrol: mean of the unit vectors of clips 0 to 2; test clips 3 to 9. Development gives two thresholds per method: equal error, and at most 1% false accepts. Test: both error rates at those thresholds, then the equal error rate read from the test scores. By voice. Clip lengths 0.5, 1.5, 3, 6 s for the test clip only.

**Giveaways, first:** level, measured pitch, noise floor, microphone settings. All clips have one length.

**Microphones.** Single clip against single clip. Both kinds of trial across microphones ("across"); same voice on another microphone against other voices on the same one ("hard"); same voice on the same microphone against other voices on others ("careless"). LDA: five sets of training voices, each once with a new microphone per clip and once with one per voice, settings from the main LDA. Network: seed 0 of each kind, no interval. Rows with each band's mean over the clip removed (which leaves only the spreads): plain and LDA.

**Settings test.** All settings differ; throat and pitch only; all but throat; pitch only; none.

**Conversations.** Pieces 1.5 s every 0.75 s, average linkage on 1 - cosine, cut from 0.05 to 1.20 in steps of 0.025 by development DER, for each vector and seed. If the best cut is at an end of the grid, the grid is extended before the test is opened. Arms: count unknown; count given; verification threshold reused as cut; own energy detector (two settings by development missed plus false time) with count unknown and given; limit: second-nearest voice added where the truth has two. Trivial rules: one voice; a new voice after every pause; two voices in turn. DER without tolerance, overlap counted; also tolerance 0.25 s; JER.

**Named comparisons.** (a) network (mean of three seeds) minus LDA, equal error rate on test; 1,000 draws of voices, trial weight w_i w_j. (b) the same difference in DER, count unknown, true speech times; 1,000 draws of recordings within 2, 3 and 4 voices, total error over total speaker time. Interval includes zero: "no difference found".

**What the page says.**
- Network ahead in (a) and (b): it is, in these generated voices, by so much; three seeds listed.
- LDA ahead or no difference: said first, with the recordings that decide it, and that ours had 160 training voices.
- One microphone per voice does no harm in hard trials: "in our sounds the voice settings were strong enough; this does not clear real data".
- Careless trials look best where hard ones are worst: that is the section's main table. If not, the table stays and the sentence goes.
- The reused verification threshold works as a cut: said so.
- One recording causes much of the DER: reported before the mean.

The test sets are scored once. Anything rerun is listed in review.md with the earlier numbers.

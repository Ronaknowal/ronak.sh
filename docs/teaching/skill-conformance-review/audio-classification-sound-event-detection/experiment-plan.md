# Audio classification: experiment plan

Written 23 December 2026, before any final sound was made. The pilot used other homes (seed 99) and is not quoted on the page.

**Unit.** The home. Intervals draw whole test homes again, 1,000 times.

| Item | Fixed value |
| --- | --- |
| Seeds | set A 2101, set B 2202; training seeds 0, 1, 2 |
| Homes | training 0–39, validation 40–59, test 60–89, 12 clips of 10 s each; new clips of the training homes: clips 12–17 of homes 0–39 |
| Sounds | 0 to 4 a clip; kind, length (0.4 to 7 s, even on a log scale), start and level (−15 to 10 dB over the background, whole band) drawn separately; same kind at least 0.5 s apart |
| Features | 16,000 Hz, window 1,024, hop 320, 64 HTK bands, dB; one mean and spread per band from the training set |
| Network | three small convolution layers, one score per kind every 0.1 s (`network.py`); Adam with weight decay, one-cycle rate up to 0.003, batch 16, on the processor |
| Training steps | the same for every rule; by a rule fixed before the pilot ran: the pilot trains every rule for 600 and for 1,500 steps (seed 99 homes). If the validation clip loss of any rule falls by more than 10% between the two, all rules get 1,500 steps, otherwise 600 |
| Thresholds | per kind, largest F1 on validation. Twice: from clip labels, and from timed labels |
| Events | majority of 3 steps, close gaps of up to 4 steps, drop events under 3 steps |
| Scoring | segments of 1 s; events with 0.2 s and half the length |

**Runs.**
1. Giveaways and averaged features: set A.
2. Pooling: 4 rules and timed labels × 3 seeds × 2 sets = 30 short trainings. Main comparison, named now: linear softmax minus max, event F1 with thresholds from clip labels, paired by seed, homes resampled, each set by itself. A claim needs the same sign in both sets and intervals without zero.
3. Moved pictures: no training. Timed-label network of set A, seeds 0 to 2.
4. Rooms: set A. New clips of known homes against new homes (no training). A new microphone, made by adding one smooth curve of up to 15 dB per home to the rows of the dB table (no training). Own median removed: timed labels, 3 seeds. Alarms tied to kitchens: linear softmax and timed labels, 3 seeds each. Together 9 more short trainings, 39 in all, on the processor
5. All day: 12 homes of 30 minutes (homes 100–111, seed 3303), network and thresholds of set A, seed 0, timed labels. Sounds that no label names are added. A second, stricter threshold is fixed now: a tenth of the distance from the validation threshold to 1. A false alarm is a found event that touches no true event of its kind; a true event counts as heard if one found event of its kind touches it. Alarms counted for every kind; exact Poisson intervals.

**Stopping.** Whatever comes out is reported. A comparison whose interval includes zero is written "no difference found". The test is opened once; a later change of model or data is disclosed on the page.

## Training length, fixed 23 December 2026, 22:47, before any network was scored on the test homes

Pilot on seed 99 homes, one seed, validation clip loss at 600 and at 1,500 steps: timed labels 0.199, 0.198; max 0.157, 0.194; average 0.521, 0.516; linear softmax 0.223, 0.235; attention 0.167, 0.199. No rule falls by more than 10%, so **all rules get 600 steps**.

Noted, not acted on: with timed labels the *step* AP still rose from 0.84 to 0.89 between the two lengths, so the page's timed-label network is not the best that this design can do. The rule was about the clip loss and stands.

Correction, 24 December 2026: the giveaway check and the averaging baseline had been scored on the test homes of set A at 21:42, before the length was fixed. No network was scored on test homes before 23:31.

Step AP in the same pilot (seed 99 homes, one run per rule), 600 then 1,500 steps: timed labels 0.837, 0.887; linear softmax 0.780, 0.762; average 0.703, 0.721; attention 0.534, 0.493; max 0.528, 0.499. The page prints these beside the comparison.

# Where the numbers come from

**Everything that is measured here is invented.** `tapes.py` makes a language (12 sounds, 60 words of 2 to 4 sounds, frequent and rare ones, said in independent order), speakers and recordings. Nobody was recorded and no recording was downloaded. Recordings last 2.4 seconds: 120 frames of 20 ms, 24 mel bands, 8,000 samples a second. Every band is evened out within its recording. Real speech has thousands of words, sentences, rooms, people talking at once, and sounds that are not a list.

**Speakers never met.** Tray A, the hour: 1,500 recordings of 40 speakers; the first 25, 100 and 400 are the written minutes (1, 4, 16). Tray V: 150 recordings of 10 other speakers, used to choose settings. Tray T: 300 recordings of 20 other speakers, opened once, for the finals.

**Worlds.** One seed is one language with its own people. 1 to 3: the first form of the language. 11 and 12: settings (13 was only looked at). 101 to 107: the results on the page (108 was prepared and not used, to save time on the card; this was decided before any final network was trained). 121 to 123: control worlds, in which speakers have no personal way of saying single sounds. `worlds.stdout.txt` has the numbers of section 3 for each world.

**The language was changed once.** The first form had 80 words, noise .12, glides of 25 ms and no personal ways. Edits per sound with a straight reader (tray V, worlds 1, 2, 3):

| | 1 written minute | 4 written minutes |
|---|---|---|
| spectra after the hand rule, nine frames | .198 .221 .217 | .146 .169 .098 |
| frozen listener (stretches of eight, 2,000 steps, last layer) | .246 .260 .396 | .189 .200 .279 |

The rule won. The present form has 60 words, noise .2, glides of 45 ms, and every speaker says every sound with an own deviation (.05 in log frequency). That weakens the rule. The control worlds take the deviations out again and keep everything else.

**The hand rule** sorts the frames of the first written minute into 50 heaps, shifts each recording by -3 to 3 bands in steps of a half until it lies closest to those heaps, and repeats this four times. It uses no writing and nothing from the rest of the hour. A reference built from more written minutes, or from the hour, was not tried in the runs on this page.

**Settings.** All were chosen on tray V of worlds 11 and 12 with four written minutes. Numbers are the mean edits per sound of the two worlds; `settings.stdout.txt` has every score.

Step size while learning to write (2,000 steps, batches of 16):

| | 5e-4 | 1e-3 | 2e-3 | 4e-3 | 8e-3 |
|---|---|---|---|---|---|
| written minutes only | .307 | .228 | **.187** | .189 | .219 |
| hand rule | .232 | .161 | **.133** | .136 | .211 |
| listener | .133 | .106 | **.096** | .101 | .127 |
| hand rule and listener | .092 | **.075** | .082 | .087 | .099 |

Longer training did not help: with 4,000 steps the best values are .185, .146, .109 and .077. With 8,000 steps written minutes only makes .182 and the listener .106. We had fixed beforehand that another length counts only if it is better by more than .01. The listener with stretches of eight took the step of the listener with single frames, 2e-3, without a list of its own.

Step size while listening. After a short run of 2,000 steps the listener with single frames made .154, .125, .110 for 1e-3, 2e-3, 4e-3, and the one with stretches .158, .129, .136. The best value of the first stood at the edge, so we checked at the real length of 6,000 steps: single frames .096, .102, .099 for 2e-3, 4e-3, 8e-3; stretches .118, .115 for 2e-3, 4e-3; hand rule and listener .075, .081. Nothing was better by .01, so all listeners use 2e-3. At equal steps single frames are ahead of stretches in both lists of 6,000.

Straight readers: penalty 0, .3, 3, 10, 30 with 400 and 1,200 steps, each kind its own best. We first tried 0 to 3; the best stood at the edge for most kinds, so we added 10 and 30 for all. That was after the tuned networks had been marked on tray T, but before any straight reader was marked there; it can only help the rivals and the two frozen listeners. Chosen: spectra 3 and 1,200; hand rule .3 and 400; names, names after the rule and untrained network 3 and 400; frozen listener 10 and 1,200; frozen hand rule and listener 10 and 400. One setting serves every number of minutes. Five kinds chose 400 steps, the shorter of the two; shorter runs were not tried. Every chosen penalty lies inside its list.

The settings were chosen at four minutes. At one and sixteen minutes other steps may be better, for every way alike.

**Lost sound.** One whole sound and two frames on each side are hidden, and the tape is evened out from the visible frames only. In the pilot no frame beside the sound was hidden, and the listeners named .585 and .658 rightly (world 11). With the margin it is .325 and .438 there: most of the first score came from the glide beside the hole. The table guess knows the two true neighbouring sounds.

**A run that stopped.** One call for the straight readers ran out of card memory after three kinds were saved. The missing kinds were run in smaller groups.

**Tried in pilots, not on the page** (worlds 11 and 12, two languages each, tray V):

- With only 600 steps of learning to write, the network without listening looked much worse (.464 .441 with one minute, .270 .246 with four), and listening seemed to save more. The longer training removed part of that.
- Worn tapes, with 12% of the time lost in stretches: long holes did not help there either (four minutes, holes of 1 / 4 / 8: .280 .253, .316 .252, .308 .270).
- A strange rattle that changes only every 60 to 160 ms was laid over the tapes. We had expected long holes to win there. They did not (four minutes, 2,000 listening steps, holes of 1 / 4 / 8: .480 .413, .513 .474, .546 .463).
- A network that picks its own codes from a line-up, names from a second round of sorting, and names from a random rule were each trained in two languages. Two languages are too few to print a comparison, so the page uses the papers for these.
- Three pilot programs stopped: one was too slow, one ran out of memory, one had a programming error. They gave no numbers.

**Not run:** copies of the written minutes shifted up and down as extra practice; a network that learns from its own writing of the hour; the second round of HuBERT, wav2vec 2.0's own codebook, data2vec or Audio-MAE in the final experiment.

**Machine.** NVIDIA GeForce RTX 2060, PyTorch 2.6, half precision, many networks side by side. `runs/card-time.txt` holds the time of every call. The step at which a network stops was fixed before; no run was dropped. Intervals are 95% t intervals over the languages.

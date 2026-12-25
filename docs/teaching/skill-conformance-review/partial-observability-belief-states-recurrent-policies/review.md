# Partial Observability, Belief States & Recurrent Policies: review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; this is not an independent review. The six required design points are resolved in `research.md`, section 14.

**Scope.** State, observation and history; the belief update by hand; why the belief is Markov; exact value over beliefs; windows, beliefs with and without the count of looks, and a recurrent policy, all compared with the exact best; wrong models; three ways to start a replayed piece; one training step on a batch of pieces, as an outline. R2D2 itself is left to its own lesson.

**Built.** 10 sections, 12 drawings, four labs, 7 practice tasks, 9 programs shown with their output (one is a practice solution), one helper (`histories.py`) and one test file. Files and hashes: `ledger-row-proposal.json`.

**Numbers.** `test_pomdp.py`: 21 checks passed. All returns are exact sums over 9,840 strings of readings; window values are certified by the solver's bound. The recurrent results are the 30 final runs with fresh seeds 2000 to 2009 and settings fixed before. The best fixed policy with one observation and the number of steps (6.67 at road 3) comes from trying every choice; an integer program agreed with it (found 6.66, bound 7.28), but did not prove it.

**What the final runs changed.** The pilots had no failure with the short road first; the final runs had two of ten, and two of ten at road 0. The page reports them, names the one-sided habit that all five such runs share, and says that ten runs do not settle whether this recipe beats the best window of 4.

**Labs.** 2,570 states were opened at 390 px, with a 16 px and with a real 32 px default font. Afterwards only the order of the piece lab's key and sentence, one plot margin and the length of a dashed line in a drawing changed; all six views were loaded again after the plot and line changes, and three of them (390/32, 1280/16, 768/16) after the last one. `check_models.py` compares the model code with a separate Python calculation, and the sentences shown by the belief, look and piece labs in all their states: no disagreement beyond rounding. For the window lab it checks all 14 pairs of histories (same view, same length, different best act); its returns are read from the saved output.

**Browser.** Loaded at 390, 768 and 1280 px, each with 16 px and 32 px default font: no console error, page overflow, cut or overlapping label, or text under 12 px. The script also reports value lines "through" axis labels: these are parts of lines that the plot clips. Programs and outputs on the page equal the files. The longest distance from a control to something it changes is under the 844 px screen at 390/32.

**Leaks.** Practice answers and settings were searched for in the body, the drawings, the labs and the outputs; none found.

**Limits.** No learner has used the lesson. The recurrent policies are trained on an exactly computed return, not from samples; the outline of training from stored pieces was not run as a learner, only its reset, mask and missing gradient were tested. Two old papers are cited from their abstracts and R2D2 from its anonymous review version; the page says so. Library code is marked as not run. The runs used two processor threads on a shared machine; other versions can end differently.

## Closure (round 1, 24 December 2026)

**Verdict: NOT ACCEPTED.** Five blocking defects, all in text, labels or one small extra measurement. The world, the exact values, the labs and the runs are sound. All topic sources are older than the build start (22:16:38); the 31 hashes agree.

### Blocking
1. **Section 6, "Why we hide the count": wrong description of the policy.** The page says that the flash is stored in the moment of leaving, "early for one bridge, late for the other". The best such policy (6.673) alternates: after looks 1, 3, 6 and 8 it goes one way, after looks 2, 4, 5 and 7 the other. The best policy that really is "early for one, late for the other" earns 4.573. Fix: say that some look numbers mean north and others south, in alternation.
2. **Section 8, read-off without its control.** "The sum explains 96 to 98%" of the belief for the eight good networks is offered as what a trained memory holds. The same fit on the *untrained* networks (step 0 of the saved runs) explains 97% in all ten seeds. The share is not a result of learning; training on road 3 directly lowers it to 65 to 92%. Beside it the page cites Lambrechts and others, whose networks gained information, so a reader will take our numbers as the same effect. Fix: print the untrained share in the program and the text, and say that a high share here is no sign of learning.
3. **Section 9, stored pieces: the last observation of a cut episode is missing.** The stored fields are observation, act, reward and two flags. The module's rule (rl-terms.md, Round 3) needs the value of the last observation of the OLD episode when a step is only truncated. In the outline the next entry after such a step is the first observation of the NEW episode, so a target built from these fields uses the wrong one, and nothing raises an error. The end of a piece has the same need. Fix: store that last observation (and one more at the end of the piece), run the memory over it before emptying, and say that a truncated step keeps its value and a terminated one does not.
4. **Axes and bars without a name.** Runs drawing (7.25 to 8.5: return), both ladder panels and the bars of the window lab (return), the value axis of the section 5 drawing and of the look lab, both axes of the belief lab, the vertical axis of the piece lab. The runs drawing also does not say which score it shows. Fix: name each; for the runs say "exact return when the network takes its likelier act" in the text too, because training uses the drawn acts.
5. **The opening question is not answered near the end.** It is answered in section 3 only. Fix: one plain sentence in the closing section on what the second courier knew.

### Minor
- "Three pages" for section 17.3 of Sutton and Barto: it runs from page 464 to 468.
- The same book gives two reasons against belief states, the needed model and the computing cost; the page names one as "the weak point".
- Pilot disclosure: a second remedy for direct training (starting with a leaning towards waiting) also stuck in six of six runs before the short road was tried. Name it on the page or in data-provenance.md.
- Outline: `sum(loss * real) / sum(real)` counts the lead-in steps; the program uses `real[lead_in:]`.
- "RL Environment Contracts ... (planned)": that lesson is in the manifest now.
- "Arm", "integer program" and "middle half" are not introduced; the module's name is interquartile mean, with a bootstrap interval.
- Zero start, -6.37 against -3 without a lamp: say that the difference is the price of the looks.
- gamma is not explained in the one sentence the module asks for.

### Checked
- **Design points.** 1 to 6 are all on the page; point 1 has the gap named in defect 3.
- **Own code.** Beliefs; best 17.0646 and 8.5001 with 4.54 and 4.41 looks; look values; last observation with the step number 14.427 and 6.673, by a backward method; windows 1 and 4 at road 0 and 4 at road 3 (8.2172, bound 8.2172) with another integer program; practice 6. Practice 1, 3 and 4 by hand. All agree.
- **Saved runs**, with an own network in NumPy: all 30 scores, middle-half means, intervals, failure counts and the difference (1.219, 0.912 to 1.225) agree. The five runs at 15.64 and 7.87 all leave at a first visible flash south and ask again after a first flash north; no other run does. The runs at 7.26 leave at the first visible flash.
- **Retrained: 4 of 30** (short road first 2000 and 2006, road 3 2003, road 0 2006): equal to four decimals. Eight programs rerun with equal output.
- **Claims.** The gain of the short road is limited to these settings, the untuned step size stands beside it, the cause is left open, and the exact training return is explained before the results.
- **Sources** in the local copies: Kaelbling, Sutton and Barto, R2D2 (review version), Ni (both), Lambrechts. Abstract-only and review-version readings are cited as such.
- **Practice.** No answer is given away; practice 7 (a) and (b) apply section 9's rule directly, which the design review allowed.
- **Browser.** Drawings at 390, 768 and 1280 px with 16 and 32 px: no overflow, overlap, label outside or console error. Labs at 768 and 1280 px, 16 and 32 px: 994 states in each view (all values of the window and piece labs; the look lab at six of its eleven prices; the belief lab at every pair of slider values and with readings tapped through), no layout fault, and every readout equals own arithmetic. Largest gap from a control to something it changes: 591 px at 768/32, screen 1,024 px.

### Not checked
Windows 1 to 3 and 5 to 7 at road 3 and 2, 3, 5 to 7 at road 0 with own code (the time limit stopped them; the author's bounds were read only); `memory_ladder.py` and `test_pomdp.py` were not rerun; 26 trainings not repeated; library documentation pages not reopened. Scripts and output: scratchpad/closure/rl-pomdp/.

## Corrections (24 December 2026, by the author, after closure round 1)

**Blocking**
1. Section 6 now says that leaving after look 1, 3, 6 or 8 means one bridge and after look 2, 4, 5 or 7 the other. `memory_ladder.py` prints this pattern from its winning policy; the whole program was rerun, and no other number changed.
2. `recurrent_policy.py` prints the read-off for the ten untrained networks (step 0 of the saved runs, the same ten in every arm): 0.97 in all ten, largest miss 0.19 to 0.31. Section 8 says that the high share is no sign of learning, that training on the long road directly lowered it to 65 to 92%, and that our numbers do not show the effect of Lambrechts and others. No other measure was tried.
3. Section 9 stores `last_obs` and `cut`. The old memory reads the last observation before it is emptied, and one observation more where a piece stops; the value is kept after a truncated step and zero after a terminated one, as in Round 3 of rl-terms.md. The outline, the batch drawing and `sequence_batch.py` follow this. The program compares each case with the episode run alone, and shows the wrong target (0.400 instead of 0.069 with a stand-in value).
4. Axes and bars are named in the section 5 drawing, both ladder panels, the runs drawing and all four labs. The runs drawing and the text say that the score is the exact return when the network takes its likelier act.
5. The closing section says what each courier knew.

**Minor**
- Section 17.3 is given as pages 464 to 468, and both reasons of Sutton and Barto are named.
- The remedy that got stuck in six of six trial runs is on the page and in `data-provenance.md`.
- The outline does not count lead-in steps in the average.
- "Arm", "integer program", "interquartile mean" and "95% bootstrap interval" are introduced; the program outputs use the same words.
- The zero start: the 3.4 below a courier without a lamp is explained as the price of looks that were then forgotten.
- gamma is explained at first use.
- The outline also says that the value of what follows is held fixed.
- "(planned)" labels are left to the coordinator.

**Checked again.** `test_pomdp.py`: 21 checks passed. No network was trained again. The addresses of all links were printed from the built page: every lesson id exists, every program file answers. External addresses were not reopened. The page was opened at 390 px (16 and 32 px text) and 1280 px (16 px text): no console errors, and every program output shown equals its file. 506 lab states were opened at 389 px with 16 px text and at 391 px with 32 px text: no label is covered. The full sweep of 2,570 lab states was made before these corrections and not repeated; only titles, axis names and spacing changed in the labs, not their calculations. `check:content` and `check:repository` pass. After the last page check at 32 px and at 1280 px, one comment was added to the outline in section 9 ("held fixed: no gradient"); the page was built and checked again at 390 px, 16 px text.

### Round 2 (25 December 2026)

**Verdict: ACCEPT.** All five blocking defects and all minors of round 1 are closed. No regression found.

1. **Exit pattern.** The winning policy, found by my own backward method in round 1 and printed again from the shipped function, gives one bridge after looks 1, 3, 6, 8 and the other after 2, 4, 5, 7 (6.6732). The page says this.
2. **Read-off.** The untrained networks explain 0.97 in all ten, largest miss 0.19 to 0.31 (program rerun, equal output; shares also with my own network code). The text says that the share is no sign of learning, that direct training on the long road lowered it, and that these numbers do not show the effect of Lambrechts and others, whose result is worded as in their abstract.
3. **Stored pieces.** Outline, prose, drawing and `sequence_batch.py` keep the last observation and follow Round 3 of rl-terms.md. Own GRU in NumPy on the same batch: truncated step 0.0693, with the new episode's first observation 0.3996; terminated step 1, the reward alone; end of the piece 0.0430, read from one observation more. All unpadded targets of both pieces agree.
4. **Names.** The section 5 drawing, both ladder panels, the runs drawing and the four labs name their axes and bars, looked at in 1280/16, 768/16 and 390/32. The score is named in the text and in the runs drawing.
5. **Closing answer.** Present, with 0.35 and 0.75, which are right.
6. **Minors.** All fixed. "(planned)" labels are left to integration.
7. **Labs.** 994 states in each of five views (1280/32, 768/16, 768/32, 390/16, 390/32): no layout fault, every readout equals own arithmetic, every control within one screen of what it changes (largest gap 654 px). All drawings in six views: no overflow, overlap or console error.
8. **Files.** 31 hashes agree; no source is newer than the build (00:16:08). `recurrent_policy.py`, `replayed_pieces.py` and `sequence_batch.py` rerun with equal output.

Not repeated: `memory_ladder.py` as a whole and `test_pomdp.py`, the trainings, the lab sweep at 1280/16 (drawings and start states only).

## Author record

New lesson, 24 December 2026. Nine sections and practice (seven tasks), 18 drawings, 2 labs, one 20-second generated song, 7 programmes on the page and two more linked.
Design decisions, claim ledger, the answer to every design-review change (section 15) and the results (section 16) are in `research.md`. The plan written before
scoring is `experiment-plan.md`; every single answer is in `runs/`.

**Checks run on the lesson's own production build (port 7346)**
- 390, 768 and 1280 px at a 16 px default font, 390 and 1280 px at a real 32 px default font: no page overflow, no scrolling equation, no KaTeX error, no console error, no
  overlapping or cut label, no word broken inside, no dead link to a lesson file, practice list numbers inside the page. Smallest label 14.4 px.
- Labs: all 112 settings of the beat lab, and 2,990 of the chord lab (every choice of 0 to 3 notes, three overtone strengths, 0, 25 and 50 cents; the octave button at one
  setting each), at 390/32 and at 1280/16: beats, names, ties and closeness shown equal the model's, no overlap, no NaN.
- `mir-model.js` against Python: 8,512 beat paths (the four lab curves and 300 random ones) with identical beats and tables; 5,364 foldings, largest difference 4e-16.
- Sound: with AudioContext missing, throwing, staying suspended and refusing to resume, both play buttons show the plain line; so does the song when its file is blocked. Buffers sent out: peak at
  most 0.15, first and last sample 0, built at the device's rate. The song plays (time advances). Nothing plays by itself.
- With reduced motion the marker does not run; the button steps from beat to beat.
- Every drawing and lab was looked at in screenshots, most at 390/16, 390/32 and 1280/16.
- Programmes were run again at the end: six outputs byte for byte the same. The three long runs were made once; the page's averages, intervals and counts were recomputed from their saved answers.
- The two snippets of practice 5 were run as printed. Practice answers were searched for in the body: none found.
- `scores.py`, `onset_tempo.py` and `beat_path.py` refuse empty, reversed, NaN, two-channel, silent and too short input.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Found and fixed while checking:** the librosa comparison (19 of 34 equal frames, explained by smoothing, 31 of 34 with it); the plain sound line came later than a short sound could end; the
dot plot that hid 61 equal pieces, now bars with counts; the demonstration used other settings than the chosen ones; two cut labels.

**Limits**
- All own numbers come from tidy generated music. They compare methods and say nothing about real songs. The page says so where the numbers stand.
- The runs were not blind: earlier trials had shown the likely directions. The page says so.
- The chosen w = 5 is the smallest value tried, the grid's 4% the largest tried. The page says the first.
- Grid and click were cut to the sounding part, the path was not. That explains the grid's small lead on steady pieces; found after scoring, said on the page, not rerun.
- Nobody has listened to the song or the lab sounds. They were measured only.
- mir_eval, madmom, Essentia and Beat This! were not run. Terms of tools and collections are as their pages stood on 23 and 24 December 2026.
- The studies behind McKay and Fujinaga's figure were not read. MARBLE is the only source for GTZAN's missing licence.

## Closure (round 1)

Independent closure reviewer, 24 December 2026, own production build (port 7353). Verdict: **NOT ACCEPTED**. Seven blocking defects, all small to repair. The teaching, the hand cases, the chord and genre results and the labs are sound.
Line numbers are those of `src/learn/data/topics/mir.jsx` unless another file is named.

### Blocking

1. **The steady-tempo comparison treats the path worse than its rival, and the page shows only the unfair numbers** (table line 166, bullet line 169, "0.99" line 173, `GapFigure`; `run_beats.py` lines 48 and 67).
   Cutting the path with the same `while_playing` rule changes this, from the saved answers and again from recomputed onset curves (300 of 300 paths equal the saved ones):

   | Pieces | Path as published | Path cut alike | Grid | Path minus grid, published | Path minus grid, cut alike |
   |---|---|---|---|---|---|
   | steady, 100 | 0.8903 | 0.8957 | 0.8967 | −0.0064 [−0.0083, −0.0046], 0 / 61 / 39 | −0.0009 [−0.0018, −0.0003], 0 / 94 / 6 |
   | moving, 80 | 0.7957 | 0.8008 | 0.3992 | +0.396, 80 / 0 / 0 | +0.401 [0.379, 0.424], 80 / 0 / 0 |
   | uneven, 40 | 0.8061 | 0.8105 | 0.4736 | +0.333, 34 / 2 / 4 | +0.337 [0.281, 0.390], 34 / 6 / 0 |

   "The path wins nothing on steady music" stands. About 85% of its deficit is the setup, not all of it: six pieces stay behind by one or two marks. Where the tempo is right (69 pieces) the path reaches 1.000, not 0.994. The cut raises 37 steady pieces and lowers none.
   A known unfairness with a cheap repair should be repaired, not only confessed. *Fix:* cut all three alike in `run_beats.py`, score again (the music need not change), replace table, figure, bullet, line 173, output, provenance and hashes, and say in one clause that the cut was made equal after the first scoring.

2. **`GapFigure` draws differences where they are not** (`MirFigures.jsx` line 161). `bin()` pushes every difference that is not zero to at least ±0.05. So 39 steady values between −0.007 and −0.030 stand as a bar at −0.05, while the average marker beside it is at −0.006; four uneven values of −0.011 likewise. *Fix:* after fix 1 draw small differences at their true place (finer bins near zero), or label the bar "less than 0.05 behind" at the axis and in the text alternative.

3. **Practice 3 has a second, equally good answer** (lines 305–308). The path 0, 4, 6, 9 (steps 4, 2, 3) ties exactly with the printed 0, 4, 7, 9 (steps 4, 3, 2): both 14.97 at w = 2 and equal at every weight, because From[9] may be 6 or 7. A reader who finds the first is told it is wrong. *Fix:* say that both are right and From[9] may be 6 or 7, or change the onsets so that only one path wins. The rest is right (Best as printed; change at w = 5.83).

4. **"Critics answered that a catch-all under a new name is still a catch-all"** (line 277) does not match the source used. The Recording Academy article quotes one critic, Ammar Kalia, from a Guardian column of 24 July 2019, sixteen months before the renaming; the musicians it quotes on the renaming welcome it. *Fix:* for example "A critic had written in 2019, before the change, that a new name alone would not answer the complaints about catch-all terms", or drop the sentence.

5. **Ellis's 58.8% carries a conclusion it cannot carry** (line 176: "a good reminder of how far tidy generated music is from the real thing"). It is an average over 40 listeners for each of 20 excerpts, and listeners tapped at different speeds (section 3 of the page says so), so no single answer could come near 100%. The weight behind 58.8% was the best on those same excerpts. In the 43% of cases where his tempo matched the listener's, the paper gives 86.6%. The low figure therefore shows disagreement about the level at least as much as difficult music. *Fix:* say what is averaged, give 86.6% beside it, and drop the inference.

6. **Lines run through labels in two drawings**, at 390/32, 768/32 and 1280/16. `FoldFigure` (`MirFigures.jsx` lines 208–212): fold lines cross the numbers 48 and 67 and the word "folded". `WorldsFigure` (line 297): the dashed chance line crosses "own sound, genre means nothing". *Fix:* start the fold lines below the numbers and move "folded" out of their way; break the chance line at each row title.

7. **Two sounds at once** (`MirLabs.jsx` lines 9–39). With the song playing, "Play as ticks" and "Play" both start over it; with ticks playing, starting the song does not stop them. Measured in the browser in all three orders. The comment in line 9 promises one sound on the whole page. *Fix:* let `Song` register its `<audio>` element: `onPlay` calls `stopSound()`, and `play()` pauses the element.

### Minor

- Line 130, librosa: the reason (smoothing) is real and the 19 and 31 of 34 are right. It can be exact: dividing by the spread changes nothing (it is already 1.000), the blur alone gives 31, and with our rule for the last beat 33 of 33 agree. So the remaining three come from librosa's own end rule.
- Uneven beats, line 171: "it keeps losing the thread" hides what happens. In most pieces the estimated tempo is about 7/6 of the true mean; the path finds 92% of the true beats but sets 1.32 times as many marks, and only 74% of its marks are on a true beat. "It sets extra marks between the beats" is truer.
- The grid's 4% stretch is the widest tried; only the records say so. It changes nothing (below), but the page says it for w and should say it for the rival too.
- `FoldFigure`: overtones 76, 79 and 82 have no number, and the small bars give each overtone whole to one class while the text and the lab share it.
- Practice 6: if r6 alone moves, the test side holds folk only. The solution could say so.
- Beat This!: "unbroken runs shorter" rests on 79.8 against 81.2. "Slightly" is missing.
- Chord lab: with a large dot at G♯ or A♯ the dot touches the sharp sign of its label (462 of 2,990 states each at 390/32, seen at 768/32 too). Still readable. Move these labels out by about 4 units.

### Checked and sound

- **Settings.** w = 5 and the grid's 4% are at the edge of the values tried; neither changes a conclusion. Own scoring on the 40 validation pieces with w = 0.5, 1, 2, 3, 5: 0.748, 0.758, 0.860, 0.863, 0.862 with the cut. On the test pieces w = 3 gives 0.893 steady, 0.802 moving, 0.837 uneven; w = 100 gives 0.897, 0.656, 0.475. No weight beats the grid (0.897) on steady music. Grid stretch 2, 4, 8, 16%: steady 0.897 each time, moving 0.357, 0.399, 0.407, 0.412, uneven 0.474 each time.
- **Beats.** Tempo table and 69 against 43 right; moving split: slowing +0.417, swinging +0.386, 40 of 40 ahead each.
- **Chords**, recomputed from the saved answers: 0.647 to 0.885, 60 of 60 ahead; 0.612 to 0.675, 22 ahead, 1 level, 7 behind; 0.586 to 0.488, 4 ahead, 26 behind. At four beats all six chord types gain. With one beat a chord the fast third of the pieces loses most (−0.197 against −0.013), which fits the page's reason: the cost is per change and the evidence is per second.
- **Genres**, recomputed: 0.661 / 0.451, 0.612 / 0.602, 0.552 / 0.340. Folds keep artists apart and are balanced. A gap must appear once artists have a sound of their own; the page says that its size follows from the strength we built in and that the worlds show only that a leak can arise. That is honest.
- **Hand cases**, all by own code: onset tables, autocorrelation, half and double tempo, Best and From, folding, 24 patterns, seven-frame trace, every F score and longest run. Seven practices solved; right except item 3. Practice 5's repaired function equals optimal matching on 3,000 random cases. No practice answer found in the body.
- **Labs** by own rules: at 390/32 all 112 beat states and 2,990 chord states, at 1280/16 all 112 beat states, and at 768/32 a sample of 178 states: 0 wrong readouts (beats optimal by brute force, totals, names, ties, closeness).
- **Control distances**, from a control to the nearest edge of what it changes: beat lab at most 554 px and chord lab 744 px at 390/32 (screen 844), 558 and 667 px at 768/32 (screen 1024), beat lab 156 px at 1280/16 (screen 900). All within one screen.
- **Layout** at 390/32, 768/32 (not run by the author) and 1280/16: no page overflow, no KaTeX or console error, no cut label except item 6. Smallest label 14.4 px. All drawings looked at at the three sizes. No green; hues have a second cue.
- **Sound.** With AudioContext missing, throwing, refusing and staying suspended, both buttons and the blocked song each show the plain line. Peaks 0.108 and 0.144, first and last sample 0. Reduced motion: the button steps beat by beat and no marker runs during sound. The page is complete without hearing and makes no claim about how anything sounds.
- **Programs.** Five quick ones run again: output, `song.wav` and labels identical. 30 ledger hashes right before this section was added.
- **Sources** read: Ellis 2007, SMC, Beat This!, Explore This!, Mehta, McKay and Fujinaga (rightly marked: the study behind the 76% not read), Sturm (50 exact repeats, nine blues artists, 7 to 25 points), Flexer (75.7 / 58.5, 69.0 / 61.2, significant only without the filter), Koops, MARBLE on GTZAN's licence, FMP on the waltz, mir_eval's 70 ms.
- **Overlap.** Audio Sampling, Hidden Markov Models, Dynamic Programming and Audio Classification are linked, not taught again; the targets exist. The shorter route leaves out only the librosa section, and nothing later needs it.

### Not checked

- Nobody listened to any sound. No screen reader was used.
- The chord lab's 2,990 states were not repeated at 1280/16 (one state was looked at there), and at 768/32 both labs were only sampled. 390/16 was not run.
- `run_beats.py`, `run_chords.py`, `genre_split.py` and `with_librosa.py` were not rerun as they stand; their results were recomputed as said above. librosa's tracker was rebuilt from its installed source, because it does not start here with NumPy 2.4.
- Of the EU directive only the recitals were read, not Articles 3 and 4.

## Corrections

Author, 24 December 2026, after closure round 1. The author record above describes the first version; where it differs, this section holds.

**Blocking**

1. **Equal cuts.** `run_beats.py` cuts the path with the same `while_playing` rule as grid and click, in validation and test, and was run again in full. Same music, grid, click and tempos
   in 220 of 220 pieces; validation chose w = 5 and 4% again. Steady 0.8957 against 0.8967, −0.0009 [−0.0018, −0.0003], 0/94/6; moving 0.8008 against 0.3997, 80/0/0; uneven 0.8105 against 0.4736, 34/6/0.
   Your grid on moving pieces was 0.3992. The saved times are rounded to 0.1 ms, which can tip a mark at the edge of 70 ms: the likely cause, not traced further. Table, figure, bullets, "1.00" where the
   tempo is right, output, provenance and research.md section 17 are changed, and the page says that the cut was made equal after the first scoring. "Seems to lose" is said only of that first scoring.
   The six pieces still behind are the six whose tempo was halved. The first answers are kept as `runs/beats-first-scoring.json`.
2. **GapFigure.** True bins 0.05 wide, one of them centred on zero; within a bar the pieces are stacked by who is ahead.
3. **Practice 3.** Onsets are now 6,0,0,1,3,0,2,0,0,5. All allowed paths were listed by brute force for weights 0.5 to 20 in steps of 0.05: one best path each time, 0, 4, 6, 9 below w = 3.89 and 0, 3, 6, 9 above; every From entry has one best source.
   The same search on the traced example in section 4 found one tie, From[11] = 8 or 7; the table caption says so. Practice 4's ties are meant and named. Practice 6 allows several splits and says so.
4. **Recording Academy.** The sentence about critics is gone.
5. **Ellis.** The page says what 58.8% averages over and gives 86.6% for the 43% of cases with matching tempo. The inference is gone.
6. **Lines through labels.** Fold lines start below the numbers, "folded into one octave" stands under the names, the chance line breaks at each title. A new test samples every line of every drawing against every label.
7. **One sound.** The song registers itself; starting it stops a lab sound, starting a lab sound pauses it. All 27 orders of three starts from song, ticks and chord: 81 starts, never two sounds, never none.

**From the coordinator:** the opening story is a plain paragraph after the route note, visible, outside any closed panel.

**Minor, all seven:** librosa explained exactly, and `with_librosa.py` now shows it (19, then 31 with the blur, then 33 of 33 with one rule for the last beat); extra marks instead of "losing the thread"; the grid's 4% called the widest tried;
FoldFigure numbers all overtones and its bars use the shared fold; practice 6 says that r6 alone leaves folk only; "slightly shorter" for Beat This!; labels of G♯ and A♯ stand 4 units further out.

**Retested on the final build**

- `final.mjs`, 390 and 1280 wide at 16 px, 390, 768 and 1280 at 32 px: no page overflow, no overlapping labels, no line through a label, no broken words or links, no page errors. Seven shown outputs equal their saved files. Changed drawings looked at in all of these sizes except 1280 at 32 px.
- `sweep.mjs`, 390 at 32 px: 112 beat states and 2,990 chord states agree with the model.
- `sound.mjs`: AudioContext missing, throwing, suspended and refusing, and the song blocked, each give the line of text. `two.mjs`: 81 starts, one sound each time.
- `check:content` passes (it reads articles, not this lesson); the comma-text finder reports nothing.

**Not checked:** nobody listened; no screen reader; no full site build; Edge only. The page does not say that Ellis chose his weight on the same excerpts. `run_chords.py` and `run_genre.py` were not run again, as nothing in them changed.

- **Ellis, added by the coordinator (24 December 2026):** line 178 now says that the weight behind 58.8% was chosen on the same excerpts.

## Closure (round 2)

Same reviewer, 24 December 2026, fresh production build (port 7353). Verdict: **ACCEPT**. All seven blocking defects and all seven minors of round 1 are repaired. No new blocking defect.

### Blocking

None.

### Minor

- `mir.jsx` line 172: "finds 92% of the true beats", "1.3 marks for every true beat, so only three marks in four are right". The first two numbers give 0.92 / 1.31 = 0.70, and over all marks together 70% are right. 75% is the average over pieces (my round 1 gave 74% in that sense without saying so). Fix: "so only about seven marks in ten are right"; the same in research.md section 17.
- `GapFigure`, steady: the six pieces behind are a sliver at the foot of the grey bar, and one of them stands almost unseen at −0.05. The count 0 : 94 : 6 beside it carries the fact. Nothing needs to change.

### Checked and sound

- **Equal cuts**, own matching and own resampling on the new saved answers: steady 0.8957 against 0.8967, −0.0009 [−0.0018, −0.0003], 0 / 94 / 6; moving 0.8008 against 0.3997, +0.401 [0.379, 0.423], 80 / 0 / 0; uneven 0.8105 against 0.4736, +0.337 [0.282, 0.390], 34 / 6 / 0.
  Everything except the path is the same as in the first run in 220 of 220 pieces, and every new path is a cut of the old one. The six pieces behind (40, 44, 52, 60, 67, 87) are exactly the six at half tempo. Right tempo: 69 pieces, both 1.000; the others 0.664. The page says that the first scoring was unequal and was replaced.
- **0.3992 against 0.3997** is traced: one pair of marks in moving piece 0 is 70.02 ms apart exactly and 70.0 ms after rounding to 0.1 ms. That piece goes from 0.484 to 0.516, the average by 0.0004. Harmless; the page shows 0.40 either way.
- **GapFigure**: the page's differences equal mine, bins and stacking are right. **FoldFigure, WorldsFigure**: no line through a label in any drawing at 390/32 and 1280/16 by own test, at 768/32 by the round 1 test that had found them; both looked at by eye at 390/32 and 1280/16.
- **Practice 3**: all allowed paths listed. At w = 2 one best path, 0, 4, 6, 9, with 14.97; from w = 3.89 on 0, 3, 6, 9; one best path at every weight tried from 0.05 to 20. Best and From right, no second source for any frame. Not given away in the body. The traced example has one tie, From[11] = 7 or 8, as its caption says.
- **Recording Academy**: the sentence about critics is gone from page and files. **Ellis**: the paper gives 58.8% as the best score, at α = 680, on the same 20 excerpts, so the added clause is right; so are 40 listeners, 43% and 86.6%.
- **Sound**: 81 starts in all 27 orders of song, ticks and chord, at both sizes: always exactly one sound, and the one just started. The plain line appears for AudioContext missing, throwing, refusing and suspended, and for the blocked song.
- **Opening story**: visible, outside any closed panel, directly above the first drawing; section 1 reads on from it.
- Every changed sentence was read against the first version. Labs at 768/32: 178 states, no wrong readout, and dots no longer touch G♯ and A♯. No page overflow, KaTeX or console error at the three sizes. 30 ledger hashes right.

### Not checked

- Nobody listened; no screen reader.
- `run_beats.py` was not run again by me: its answers equal the cut I computed myself in round 1. `with_librosa.py` was not run, since librosa does not start here with the installed NumPy; its new line, 33 of 33, equals what my rebuilt tracker gave in round 1.
- The full sweep of the labs was not repeated; the model file did not need to change. 390/16 was not run.

## After acceptance (coordinator, 24 December 2026)

Section 5, line 172: "three marks in four" became "about seven marks in ten" (closure round 2, minor 1). research.md section 17 says the same.

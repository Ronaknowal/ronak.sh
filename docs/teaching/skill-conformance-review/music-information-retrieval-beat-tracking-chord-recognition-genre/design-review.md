# Music Information Retrieval (Beat Tracking, Chord Recognition, Genre): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The outline is good and the hand traces are right. Two comparisons are not yet fair (the rigid grid, the artist split), the chord test cannot show steadying fail, and one source with known errors is still used for a result.

**Opened by the reviewer:** the design; all pilot scripts; the author's text copies of Ellis 2007, Flexer 2007, Sturm 2013, Koops 2019, McKay & Fujinaga, Beat This!, arXiv 2605.12287 and 2610.14817, searched for the quoted figures; the repository pages of MTG-Jamendo, Beat This! and madmom, Essentia's model page, the errata page for Holzapfel 2014 and arXiv 2502.07328v3, through a page-reading tool.

**Run by the reviewer** (`<scratchpad>/nlpcv-rev/mir/`, new seeds 5100 and 5200, short runs): all traces; a fairly tuned rigid grid; chords that change faster; 60 worlds with meaningless labels.

## Decisions

| Question | Decision |
|---|---|
| "Shelf" | **Drop it.** It is a metaphor to learn, and it hides the plain word. Say "genre" for real labels and "made-up genre A, B, C" for ours |
| Lab C | **Cut.** Trace G already shows all of it. Add one drawing of matched taps at 60 and 80 ms. Labs A and B stay |
| `w` | Free enough: keep it, for this lesson only |
| `P` | Rename to `P_beat`: P is a matrix in the camera lessons and a probability elsewhere |
| Sections | **Nine** (change 5) |
| Outline without a brief | Fits the title. Two small additions (change 7), nothing to move elsewhere |

## Recomputed

| Trace | Result |
|---|---|
| A onset curve | 18, 30, 18, 0, 0 and the plain sum: right |
| B repeated peaks | 1.47, 2.25, 1.54, 2.75, 2.75; equal beat 2.25 at every multiple; sums 63, 54, 45, 36: right |
| C best path | both tables, both paths and the tie at 2.235: right. `w = 0` gives 0, 2, 4, … 12: right |
| D folding | 0.76 and 0.70; 0.96, 0.78, 0.65, 0.60; 0.83 and 0.80; four notes 0.83: right |
| E shared notes | right |
| F steadying | flips at 0.05 (an exact tie there); cost 3 gives A throughout: right |
| G tolerance | 0.68, 0.67, 0, 1.00, 0, 0.97, 0.26: right. I did not recompute the run columns |
| librosa bridge | 100 × (ln 2)² = 48.05: right |

**Rigid grid** (F, 70 ms). The author's grid uses a whole number of 10 ms frames as its period and starts at one loud onset. A rounding of a few milliseconds per beat adds up to more than 70 ms within a piece. My fair version searches the start and the period within one frame, on the onset curve only.

| Pieces | Best path | Author's grid | Best start | Best start and fine period |
|---|---|---|---|---|
| 10 steady | 0.898 | 0.694 | 0.780 | **0.886** |
| 8 speeding and slowing by 30% | 0.614 | 0.265 | 0.291 | 0.349 |

**Chords**, 6 pieces per row, share of time with the right name, by switch cost:

| Chord lasts | 0 | 0.1 | 0.2 | 0.4 | 0.8 | 1.6 |
|---|---|---|---|---|---|---|
| 4 beats | 0.69 | 0.77 | 0.82 | 0.85 | **0.87** | 0.83 |
| 2 beats | 0.72 | 0.78 | 0.81 | **0.82** | 0.73 | 0.60 |
| 1 beat | 0.59 | 0.61 | **0.62** | 0.60 | 0.46 | 0.33 |

**Meaningless labels, strong artist sound**, 60 worlds of simple random features, 3 genres × 8 artists × 5 songs, chance 0.333:

| Split | Mean | Spread of one world | 95% half width with 20 worlds |
|---|---|---|---|
| Random songs | 0.814 | 0.063 | 0.028 |
| Artists held out, author's splitter | **0.300** | 0.086 | 0.038 |
| Artists held out, same number per genre | 0.328 | 0.101 | 0.044 |

## REQUIRED

1. **Tune the rigid grid as carefully as the path.** On steady music, nearly all of the 0.95 against 0.82 comes from our own rounding. With a fine period and the best start, the grid reaches 0.886 against 0.898 in my run. Use that grid in Run 1, choose its settings on the validation pieces, and give the path the same estimated tempo. The honest result will probably read: "On steady pieces a well-fitted grid is almost as good. The path earns its place when the tempo moves." Make the moving-tempo set the main comparison, or name both as main. The old grid may stay as an example of rounding error.

2. **Separate what is built in from what is found.**
   - Built in: tempos centred near the tracker's preferred 120, notes within 6 ms, every beat with a sound, chord changes on bars only, six chords of one key.
   - Report tempo results by thirds, as planned, with half and double shown apart. A fixed 120 click with its best start gave 0.32 to 0.36, not 0.27: use the generous one.
   - The five-beat set changes no spacing between beats, so it **cannot** show failure of a beat tracker. Drop it from the results, or replace it with uneven beats (2+2+3 at a fixed pulse), where equal steps are the wrong assumption. The two moving-tempo sets can and do show failure (0.61 to 0.66).
   - Beside our numbers: Ellis's published 58.8%, with "a different score on real music".

3. **Chords: a test that steadying can lose.** The plan's separate validation pieces are right; the pilot's 0.88 was the best of the costs tried and must not be quoted. But every test piece keeps a chord for four beats, which favours steadying. Add a test set with chords of two beats and one of one beat, using the **same frozen cost**. In my run the cost that is best for slow chords (0.8) gives no gain at two beats and does harm at one beat (0.46 against 0.59). That is misconception 6 shown with data.
   - Say what folding throws away, with one line each: which octave, **which note is lowest** (C–E–G and E–G–C give identical scores), the instrument, and how many times a note is played. Overtones add notes nobody played. Mistuning moves energy into the neighbouring class.
   - Six chords of one key share many notes. State it beside the "shared notes" error figure, as planned.

4. **Artist split.**
   - Balance it: hold out two artists of each genre in every fold. The author's splitter ignores genre, so the training songs lean away from the genre being tested, and meaningless labels score 0.30 instead of 0.33. Without this the leak looks larger than it is.
   - 20 worlds are enough for a gap of about 0.2: the mean is then known to about ±0.04. They are not enough to call a gap of 0.03 real. Resample worlds, not songs.
   - Both control conditions are right. Print chance (0.33) as a line on every plot and in every table, and chance 0.04 for naming the artist.
   - The page may conclude: "An artist's sound can raise the score on a random split, even when the labels mean nothing." It may not give a size for real collections. The evidence for those: Flexer 2007 (75.7% to 58.5%, and 69.0% to 61.2%; found in the text) and Sturm 2013.
   - Add a hand trace, since genre is a third of the title and has none: six songs, two artists per genre, one nearest neighbour, with and without the artist's other song.

5. **Nine sections.** Merge 6 and 7 (fold, then compare), and 10 and 11. Do not make other traditions the content of a late "unexpected music" section:
   - State each assumption where it is made: steady beats and a middling tempo in 3 and 4; twelve equal steps in 6; one label per song in the genre section.
   - Use an example of music with free tempo, uneven beats or in-between pitches there, as music with its own rules that the method does not model.
   - Last section: "What the methods assume, and what you may use".
   - Short route: 1 to 7 and the genre section, without the deeper blocks.

6. **Sources.**
   - **Holzapfel 2014: drop it, corpus sizes included.** The authors' errata page says that part of the results were inflated by a fault in the model and were run again. It does not show, on the page itself, whether the gain from adapting to a style remains. The design still states that gain. The arXiv paper 2610.14817 carries the point: 78.9 on pure 4/4, 54.4 on other steady metres, 36.4 on changing ones (found in the author's text copy).
   - **McKay & Fujinaga:** either "as reported by McKay & Fujinaga (2006); we did not read the original studies", or leave out both figures. The 72% is there, in the text, with ten genres.
   - Koops: 76% for root notes and 73% for major/minor are in the text copy. The third figure needs a better name: the paper's text gives 59% for the most complex names, and its table gives 0.60 for four-note chords and 0.54 for the same **with the lowest note counted**. Say "54% when four-note chords and the lowest note must also match". All are averages over pairs of annotators.
   - The 5.7% is a share of **hours**, and its list of regions leaves out East Asia. Say both, and that it covers sets used for generating music.
   - **MTG-Jamendo:** the page adds that the set is only for non-commercial research and academic use. The design omits this. Beat This!, madmom and Essentia's models are as the design states.
   - madmom's repository shows no release; the date rests on PyPI, which I did not open.

7. **Two additions that the title calls for.**
   - One paragraph and one drawing on how today's systems work: a trained network replaces the onset curve or the chroma templates, and a best path or a simple peak rule often follows. No training run.
   - One plain definition of "downbeat" and "metre" at first use, since the dated results use them.

8. **A reader who plays no instrument.** Give pitch numbers (C = 48, neighbours differ by 1) beside every note name, and a small labelled keyboard at first use. "Key", "root", "bar", "octave", "metre", "melody" and "four-note chord" need their own sentence at first use; the terms table leaves out bar, octave, metre and melody. Practice 4 must give notes as numbers. With that, every practice can be done without an instrument.

9. **A learner who cannot hear.** The labs, drawings and tables carry everything already. Change the opening: "A phone hears twenty seconds of a song. Mark the beats, name the chord, give it a genre." Define a beat as a moment people mark by tapping, nodding, clapping or watching a flash. In practice 7 the route by video or waveform comes first in the same list, not as an exception. Lab A gets a moving marker, so that the path can be followed in time without sound.

10. **Labels that offend or erase.** The Recording Academy example is enough. Add who gives labels (shops, uploaders, students, artists), that one song may carry several, and that a list with "Other" erases what it does not name. GTZAN's label list is a fact about one collection, not about music.

## Checked and sound

- **Taper:** every transform in the pilot uses a Hann window, with 256 ms for chords. I found no cut without a taper. The rigid grid's rounding was the fault of ours that made a method look bad.
- **Sounds:** generated, chords drawn at random from six common ones. Short loops of common chords are shared material across many songs, and the melody is random notes, so no tune is copied. Keep "drawn at random" on the page, and keep the seeds of any sound that ships so it can be checked once by its note list.
- **Overlap:** Viterbi is recalled from Hidden Markov Models, Dynamic Programming is linked, sound events and their tolerance belong to Audio Classification, making music to Audio & Music Generation (planned). Pitch by repeated peaks also appears in Speech Emotion Recognition; here the same tool runs on the onset curve. One linking sentence each way.
- The scorer is the author's own and is named so. Unlisted tools are marked "not run here".
- Seeds for the final runs differ from the pilot's and from mine.

## Not checked

- Humphrey & Bello, Müller's notebooks, mir_eval's rules, FMA, BTC, arXiv 2604.24386 and 2611.34277, the EU directive, the Recording Academy article, PyPI pages, Essentia's library licence.
- Whole papers: I searched for figures only. Sturm's 7 to 25 points are in the text.
- The author's own-sound genre worlds: not run again; my test used simple random features.
- Tuning correction, librosa comparison and the run-length scores: not run again.
- Nothing is built, and nobody has listened to any sound.
- My runs are small (6 to 10 pieces). They show the direction, and must not be printed on the page.

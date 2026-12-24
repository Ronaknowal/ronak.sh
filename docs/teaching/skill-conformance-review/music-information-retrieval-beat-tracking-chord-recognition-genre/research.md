# Music Information Retrieval (Beat Tracking, Chord Recognition, Genre): research and design record

Stage 1 (design), 23–24 December 2026. Nothing is built. Author's scratch folder: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/mir/` (scripts, sources in `src/`).

## 1. Blueprint and scope

The curriculum plan holds only the title (position 44, Speech & Audio, intermediate). No topic note and no approved blueprint exist, so this blueprint is the author's draft and needs review.

**Who it is for.** A reader who plays no instrument, has met frames and spectrograms, and can read a short NumPy program. A reader who cannot hear must be able to complete everything from drawings, numbers and text.

**By the end the reader can:** (1) turn a spectrogram into an onset curve by hand; (2) read a tempo from repeated peaks and explain why half and double both fit; (3) trace a best beat path and predict what its weight does; (4) fold pitches into twelve classes and name a chord by comparison; (5) steady chord names over time; (6) choose a score and a baseline for each task; (7) say what a genre score measured, and redesign a split that leaks.

**Question that carries the lesson.** A phone hears twenty seconds of a song. Tap along, name the chord, file it on a shelf. Three jobs that look alike ("listen and label"), but the truth behind them differs: a tap can be checked against other people's taps, a chord name against the notes, and a shelf only against whoever labelled the shelves. The lesson returns to this at each score.

| Topic | Owner | Here |
| --- | --- | --- |
| Frames, window, hop, spectrogram, mel bands, decibels, time of a column | Audio Sampling (published, accepted) | recalled in two sentences and linked; only the *longer window for chords* is new |
| Viterbi, states, transitions | Hidden Markov Models (published) | recalled as "keep the best way to reach each state, then walk back"; same table, new scores |
| Dynamic programming in general | Dynamic Programming (published) | linked once |
| Clip tagging, event detection, event scoring | Audio Classification (in the manifest, still being built) | one sentence, link without anchor; tolerance for beats is taught here in its own terms |
| Split rule, source, swap test | Image Classification (planned) and ML Problem Formulation (published) | the wording is reused: "choose the source a new song will not share"; here the source is the artist |
| Precision, recall, F1 | Evaluation Metrics (published) | recalled in one line |
| Logistic regression | Linear & Logistic Regression (published) | used as the plain model |
| Making music | Audio & Music Generation (planned) | out of scope |
| Repeated peaks (autocorrelation) as a tempo tool | nobody | **taught here** |
| Chroma, templates, tuning, tempo levels | nobody | **taught here** |

Out of scope, named in one line each: melody and transcription to notes, song identification, separation of instruments, recommendation, downbeats in depth (defined, one sentence on why harder).

**Prerequisites (exact titles).** Audio Sampling, Spectrograms & Speech Data Pipelines; Hidden Markov Models (HMM); Linear & Logistic Regression; Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE); ML Problem Formulation, Baselines & Data Leakage. Dynamic Programming: States, Transitions & Optimization is helpful, not required.

## 2. Terms and symbols (proposed for nlpcv-terms.md)

Frames, `f_s`, `H`, `N`, `m`, `k` and centre-of-window time as already fixed there. Spectrograms are (frequency, time).

| Word or symbol | Meaning, given at first use |
| --- | --- |
| beat | one of the regular moments at which a listener taps |
| tempo | beats per minute; `60 f_s / (P H)` for a period of `P` frames |
| onset | the moment a sound begins |
| onset curve `o[m]` | how much energy is new in frame `m`; papers also say novelty or onset strength |
| lag | how far a curve is slid, in frames, before being compared with itself |
| `P` | frames between beats (clash: `P(...)` for probability is not used in this lesson) |
| `w` | steadiness weight. Papers write alpha, lambda or "tightness"; those letters are taken elsewhere in the module |
| `Best[m]`, `From[m]` | best total for a path that ends on frame `m`, and the beat before it. Written as names, not letters |
| level of tapping | tapping every beat, every second beat, or twice a beat; papers say metrical level |
| pitch class | a pitch with its octave removed, 0 = C … 11 = B |
| chroma `v[c, m]` | energy of pitch class `c` in frame `m` (12 numbers per frame) |
| overtone | a weaker pitch at a whole multiple of a note's lowest frequency |
| cent | one hundredth of the step between neighbouring piano keys |
| chord; major, minor | notes heard together; here three pitch classes: root, root+4 or +3, root+7 |
| key | the set of pitch classes a piece mostly draws on |
| template | the 12 numbers an ideal chord would give |
| switch cost | what a change of chord costs the path |
| tolerance | allowed timing error of a beat, here 70 ms (papers: window) |
| shelf | our word for a genre label in the generated world, to keep it apart from real genres |

## 3. Generated music (the only music on the page)

`make_music.py` writes pieces from sine tones and shaped noise with a seeded generator. Bass, three-note chords, a sparse melody and optional drums. Overtone strength falls as `1/h^d`, with `d` drawn per piece. Chords are drawn at random, bar by bar, from six chords of a random key, so no existing song is copied; melody notes are random too. Because we place every note, true beats and chords are known exactly.

**Built in, and said on the page beside results:** equal temperament, one chord per bar, notes within about 6 ms of the beat, a chord change only on a bar, tempo 60–180 in the main set, clean sound. **Left out:** voices, recorded instruments, effects, expressive timing by people, chords with four or more notes, ambiguous harmony, mixing, disagreement between listeners. A result here shows how a method behaves; it does not estimate performance on real music.

Why no real recording: none with a documented licence and suitable labels is on this machine, downloads are not allowed for this work, and the brief asked for generated music. Real evidence comes from published results (section 11), and a project asks readers to use a recording of their own.

Sounds in the labs are rebuilt at the browser's own rate, peak about 0.15, 20 ms fades, started only by a button, with a plain line when the audio context is missing, throws or stays suspended. They are measured (peak, level, onsets, pitches), not listened to; the page says so and never describes how they sound.

## 4. Reading order

Eleven sections. **(D)** marks deeper parts that the short route skips.

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | Three jobs, twenty seconds | nothing | beat, chord, shelf; what counts as truth for each | What in the sound tells you where to tap? |
| 2 | What is new in this frame? | spectrogram | onset curve: keep rises, drop falls, add over bands | The curve has peaks. Which spacing is the beat? |
| 3 | Slide the curve over itself | onset curve | lag, repeated peaks, tempo; half and double; a stated preference | We know the spacing, not the places. |
| 4 | The best beat path | tempo, Viterbi recalled | reward for onsets, cost for uneven steps, `Best`, walk back; what `w` does | How good is it? |
| 5 | Was that tap right? | beat path | tolerance, F, longest correct run, other levels, steady click | Now the notes. |
| 6 | Fold the piano into twelve | spectrogram, longer window | pitch class, chroma, overtones, tuning, what folding loses | Which chord is this column? |
| 7 | Compare with 24 templates | chroma | major, minor, cosine comparison, shared notes | Names flicker from frame to frame. |
| 8 | Changing your mind costs something | templates, best path | switch cost, overlap in time, commonest-chord baseline, too many pieces | Which shelf? |
| 9 | Who labelled the shelves? | logistic regression, split rule | artist leak, experiment, what GTZAN scores measured, contested names | What about music unlike this? |
| 10 | Music the method did not expect | all | free tempo, other metres, other tunings, more than one right answer | May I use this collection? |
| 11 | Tools, collections, permission | all | dated table, licences of code / weights / audio as three questions, checklist | practice |

**(D):** the exact pull between the two paths (4), other-level scores (5), tuning estimate as an average direction (6), the 48-to-1 conversion with librosa (4).

**First-pass route:** 1, 2, 3, 4 (trace only), 5 (F and the click), 6, 7, 8, 9. Every term used in these is defined in them.

**Opening bridge.** "A spectrogram shows where the energy is. It does not say when to tap." Links to `#6-read-a-spectrogram` and `#9-when-is-column-m` in Audio Sampling.
**Ending.** Both best paths and the leak in one summary; links to Hidden Markov Models, ML Problem Formulation, Audio Classification (no anchor), and Audio & Music Generation "(planned)" with no link. No position language.

### Coverage against canonical treatments

| Point in Müller's FMP chapters 3, 5, 6 / Ellis 2007 / mir_eval | Here |
| --- | --- |
| Energy, spectral, phase and complex-domain novelty | spectral only; others named in one line |
| Tempogram by Fourier and by autocorrelation; cyclic tempogram | autocorrelation taught; others named |
| Beat tracking by best path | taught, traced, built, compared with library |
| Log-frequency spectrogram, chroma, tuning, compression | taught; compression one sentence |
| Templates, HMM chord recognition | taught; HMM link explained: equal switch cost = a transition table with one large diagonal value |
| Beat scores F, continuity; chord overlap and segmentation | taught; information gain and others named |
| Genre with artist filter | taught and tested |
| Neural trackers and chord models | one dated paragraph and table, no training |

## 5. Hand traces (computed by `hand.py` and `trace.py`)

**A. Onset curve.** Three bands (rows), six frames, decibels:

`[10 10 40 34 28 22]`, `[12 30 30 30 30 12]`, `[8 8 8 26 20 14]`.
Differences between frames: `[0 30 −6 −6 −6]`, `[18 0 0 0 −18]`, `[0 0 18 −6 −6]`.
Rises only, summed: **18, 30, 18, 0, 0** for frames 1–5. Ordinary sum: 18, 30, 12, −12, −30, so the third note is partly hidden by the first one fading, and an ending counts as a negative event. The held note in band 2 adds nothing while it lasts. Frame 0 has no earlier frame, so it gets 0.

**B. Repeated peaks.** Pattern `4 0 1 0 2 0 1 0`, four times. Average product at lag 2: 1.47; lag 4: 2.25; lag 6: 1.54; lag 8: **2.75**; lag 16: 2.75. With a plain equal beat `3 0 0 0`, lags 4, 8, 12 and 16 all average exactly 2.25: the curve alone cannot choose. Two people who tap at lag 4 and lag 8 have both followed the music. So: not an arithmetic mistake, but a disagreement about level; it counts as wrong only against a chosen reference. Code uses averages, not sums, and says why (sums shrink with lag because fewer frames overlap: 63, 54, 45, 36).

**C. Best path.** `o = [5 0 0 0 4 0 3 0 0 0 0 0 5]`, `P = 4`. Steps of 2 to 8 frames allowed. Cost of a step `g`: `w (log2(g/4))²`, that is `w` times 1, 0.172, 0, 0.104, 0.342, 0.652, 1 for g = 2…8.

- Always the nearest strong peaks: 0, 4, 6, 12. Onset total 17, cost 1.342 `w`.
- Steady: 0, 4, 8, 12. Onset total 14, cost 0; frame 8 is silent but still a beat.
- They tie at `w = 3/1.342 = 2.235`.

| m | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Best, w=6 | 5 | 0 | 0 | 3.97 | 9 | 4.38 | 6 | 7.97 | 9 | 8.38 | 6.95 | 7.97 | 14 |
| From, w=6 | – | – | – | 0 | 0 | 0 | 4 | 4 | 4 | 4 | 4 | 8 | 8 |
| Best, w=2 | 5 | 0 | 3 | 4.66 | 9 | 4.79 | 10 | 8.66 | 9 | 9.66 | 10 | 9.79 | 14.32 |
| From, w=2 | – | – | 0 | 0 | 0 | 0 | 4 | 4 | 4 | 6 | 6 | 6 | 6 |

A path may start afresh when every earlier total is at or below zero. With `w = 0` the path takes 0, 2, 4, 6 … : allowed steps cost nothing. The limit of a very large `w` is a rigid grid.

**D. Folding.** `round(69 + 12 log2(f/440)) mod 12`. One C at 130.8 Hz: multiples 1–8 fall on C, C, G (+2 cents), C, E (−14), G (+2), A♯ (−31), C. So a *single* C with overtones at `1/h` already resembles C major (0.76) more than C minor (0.70).
For C–E–G with the same overtones: C 0.96, E minor 0.78, C minor 0.65, A minor 0.60. For C–G without the middle note: C 0.83, C minor 0.80: the third decides, and it is missing. Adding A♯ to C–E–G (a four-note chord) is still filed as C, 0.83, because the list has no better name.
Lost by folding: octave, which note is lowest, which instrument.

**E. Shared notes.** Plain templates of C major have similarity 2/3 with A minor, E minor and C minor (two notes shared), 1/3 with nine others, 0 with eleven.

**F. Steadying.** Two chords, seven frames; C `[.9 .9 .6 .9 .3 .3 .2]`, Am `[.5 .4 .7 .5 .8 .9 .9]`. Frame by frame: C C A C A A A (3 switches). Path C C C C A A A totals 5.9 with one switch; frame-by-frame totals 6.0 with three. The single switch wins as soon as a switch costs more than 0.05. A cost of 3 gives A throughout: a real change has been erased.

**G. Beat scores.** Sixteen beats, 0.5 s apart, tolerance 70 ms.

| Answer | F | longest correct run | longest run, other levels allowed |
| --- | --- | --- | --- |
| exact | 1.00 | 1.00 | 1.00 |
| twice as many (31) | 0.68 | 0 | 1.00 |
| every second (8) | 0.67 | 0 | 1.00 |
| all between the beats | 0 | 0 | 1.00 |
| every tap 60 ms late | 1.00 | 1.00 | 1.00 |
| every tap 80 ms late | **0** | **1.00** | 1.00 |
| one missing in the middle | 0.97 | 0.44 | 0.44 |
| click every 0.52 s | 0.26 | 0.31 | 0.40 |

The 80 ms row is the surprise: F uses a fixed 70 ms, the run measure 17.5% of a beat (87.5 ms here). One number never says enough. The scorer is our own, following mir_eval's published rules; mir_eval itself is not installed and was not run.

## 6. Pilot results (design evidence only, not for the page)

Seeds: beats `[9100, i]`, chords `[9200–9202, i]`, library `[9400, i]`, genre worlds `[9300, i]`. None may be used again.

**Beats.** "Click" = 120 per minute from time 0. "Rigid" = our estimated tempo, started at the strongest onset of the first two seconds.

| Pieces | tempo right / half / double | F path | F click | F rigid |
| --- | --- | --- | --- | --- |
| 24 with drums | 0.88 / 0 / 0.12 | 0.952 | 0.270 | 0.820 |
| 20 without drums | 0.95 / 0.05 / 0 | 0.980 | 0.274 | 0.829 |
| 14 five-beat bars | 0.79 / 0 / 0.21 | 0.929 | 0.275 | 0.786 |
| 14 slowing down (steps grow by a third) | no single tempo | 0.660 | 0.208 | 0.226 |
| 14 speeding and slowing by 30%, no drums | no single tempo | 0.664 | 0.252 | 0.227 |

Without the preference for middling tempos, tempo was right in 0.50 of drum pieces. **That gain is built in**: our tempos are centred near the preferred 120. The page must show the preference on slow and fast pieces separately. Five-beat bars did not hurt *beat* finding; the harder task for odd metres is finding the bar, which we do not test. Our simplified tracker is therefore not evidence about metres.

**Chords.** Share of labelled time with the right name / number of pieces (true: 8), by switch cost.

| Set | commonest chord | cost 0 | 0.1 | 0.4 | 0.8 | 1.6 |
| --- | --- | --- | --- | --- | --- | --- |
| 12 with drums | 0.293 | 0.661 / 53 | 0.750 / 23 | 0.876 / 12 | 0.867 / 8 | 0.792 / 6 |
| 10 without | 0.350 | 0.714 / 47 | 0.787 / 23 | 0.882 / 11 | 0.924 / 8 | 0.886 / 7 |
| 7, 40 cents sharp | 0.377 | 0.623 / 63 | 0.772 / 18 | 0.843 / 9 | 0.841 / 8 | 0.654 / 5 |
| the same 7, tuning corrected | 0.377 | 0.694 / 46 | 0.788 / 21 | 0.886 / 10 | 0.898 / 8 | 0.859 / 7 |

Estimated tuning: 38.7–39.3 cents for a true 40. Of wrong time at cost 0.1, 56–62% went to chords sharing two notes, although only 3 of 23 alternatives do. Caution: our key uses six chords that share many notes, so part of that is built in.

**Library (librosa 0.11.0, NumPy 2.3.5 from an existing copy on PYTHONPATH).** Eight pieces: beat F ours / librosa: 0.66/0.67, 1.00/0.98, 1.00/0.98, 0.67/1.00, 0.67/0.67, 0.97/1.00, 1.00/1.00, 0.67/0.67. They chose different levels on one. Chroma mean cosine 0.85–0.90, so not equal: different pitch weights and compression, to be explained, not hidden. librosa's `estimate_tuning` gave 0.39 of a step for a true 0.40.
Exact bridge: librosa's beat cost is `tightness × (ln ratio)²`, default 100. Ours uses log2, so 100 there is `w = 48.0` here, on a curve scaled to standard deviation 1. Defaults read in the installed source and docs: `start_bpm=120`, `tightness=100`, `trim=True`.

**Genre leak.** Two worlds each, 3 shelves × 8 artists × 5 songs, logistic regression:

| World | random songs | whole artists held out | naming the artist (chance 0.04) |
| --- | --- | --- | --- |
| artists have their own sound | 0.61 | 0.43 | 0.93 |
| artists have none | 0.66 | 0.60 | 0.03 |
| own sound, shelves meaningless (chance 0.33) | 0.63 | 0.49 | 0.93 |

Two worlds are far too few: the last row's 0.49 should be about 0.33 and shows the noise. The run needs at least 20 worlds.

## 7. Experiment plan (fixed before scoring)

General: one pre-written `plan.md` with these values; validation pieces choose settings; test seeds are generated and scored once, after settings are frozen. Every answer is saved per piece. Intervals: 95% bootstrap, 10,000 draws, resampling pieces (beats, chords) or worlds (genre). An interval that includes zero is reported as "no difference found", with counts of pieces that lean each way. No outcome is a reason to rerun.

**Run 1, beats.** Validation seeds `[9500, 0–39]`, test `[9600, 0–99]` drums and steady; stress sets `[9601…9604, 0–39]`: no drums, slowing, breathing, five-beat bars.
Settings tried on validation: `w` in 5, 20, 50, 100, 300; preference on/off. Hop 10 ms, window 64 ms, 40 mel bands.
Main comparison: F of best path minus F of rigid grid **with the same estimated tempo**, on the main test set. Second: the same on "breathing". Also: 120 click with its best starting point for each piece (generous, and said to be), true tempo given, other-level scores, tempo right by thirds of tempo (60–87, 87–125, 125–180). Descriptive: librosa on the same pieces.

**Run 2, chords.** Validation `[9510, 0–29]`, test `[9610, 0–59]`; mistuned copies `[9611, 0–29]`, same notes at 0 and 40 cents.
Settings on validation: switch cost in 0.05, 0.1, 0.2, 0.4, 0.8, 1.6. Window 256 ms, hop 100 ms.
Main: overlap of steadied minus frame-by-frame. Second: 40 cents corrected minus uncorrected, paired. Baselines: one fixed name for every piece (the commonest chord in the validation pieces) and commonest chord **inside each piece** (uses the answer; labelled as a ceiling for constant answers). Error share by number of shared notes, beside the share expected if wrong names were drawn evenly from the piece's own other chords.

**Run 3, shelves.** 20 worlds, seeds `[9620, 0–19]`, each 3 shelves × 8 artists × 5 songs, three conditions as in the pilot. Features: average and spread per mel band and tempo. Logistic regression, `C = 0.1`, never tuned; same 4 folds count for both splits.
Main: random-song minus held-out-artist accuracy with own sound. Null: the same gap where artists have no sound, expected near zero. Checks: tempo alone as a classifier; naming the artist; meaningless shelves, where held-out artists should sit at 1/3. Swap check: give test artists another artist's sound and count how many answers change.
Said beside it: each artist's sound is a smooth curve added per frequency band, equal to a filter on the recording; a real artist also differs in much else. The size of the gap follows from the strength we chose. It shows that the leak can arise, not how large it is in real collections.

Cost, single process, one processor thread: Run 1 about 5 min, Run 2 about 3 min, Run 3 about 10 min (measured 19 s for 2 worlds), all under 500 MB, no graphics card. Start runs through the shared heavy-job queue if memory is short.

## 8. Foundational drawings (9)

1. **Three jobs on one strip.** Waveform of a generated piece, taps under it, chord names as coloured spans with letters, an empty shelf tag. Same time axis throughout.
2. **Only what rises.** The 3 × 6 table as a drawn spectrogram; up arrows filled, down arrows hollow; bars of the onset curve beneath.
3. **Slide and compare.** The curve above a copy of itself at lags 3, 4 and 8; touching peaks joined by lines; average product at right.
4. **Two people, one drum.** Same strip, taps at every beat and every second beat, both landing on peaks. Tempo in numbers.
5. **Two paths.** The 13-frame curve with the two arcs, arc height showing stretch, totals below; tie at `w = 2.24`.
6. **The walk back.** `Best` and `From` table with arrows 12→8→4→0. It reads left to right, scrolls inside its own box at 390 px.
7. **A keyboard rolled onto a ring.** Several C keys landing on one of twelve positions; overtones of one C as shrinking dots on C, G, E, A♯.
8. **Same notes, near neighbours.** C major with A minor, E minor and C minor drawn on the ring, shared notes solid.
9. **Two ways to divide the same shelf.** Songs as marks shaped by artist; random split places the same shape on both sides, artist split does not.

Results figures: beats by set with every piece as a dot; chord name strips (true, raw, steadied); gap by world. Labels at least 12 px; meaning never by colour alone; each drawing has a text version.

## 9. Labs (3; useful result shown first, no guessing step)

**Lab A, "Pull and steadiness" (after section 4).** Question: when does the path skip a loud moment? Model: the exact 13-frame recursion, plus a choice of four short curves. Controls: `w` (0, 1, 2, 3, 6, 20, 100), beat spacing (3–6), curve. Opens on `w = 6` with the steady path. Shows path, onset total, cost, and total. Null case: an evenly spaced curve, where every `w` above zero gives the same path. Button plays soft ticks for onsets and higher ticks for the path; the same information is in the drawing and a text list. JavaScript checked against Python on every setting.

**Lab B, "Fold and name" (after section 7).** Question: what does the chord name rest on? Pick up to four of twelve piano keys on two octaves; controls: overtone strength (none, some, strong), tuning (0–50 cents), "correct tuning" switch. Shows ring, twelve bars and the five closest names. Opens on C–E–G. Null case: overtones off, in tune, moving a note by an octave changes nothing. Four equal notes and silence have defined results: ties are listed as ties, silence says "no chord". Optional play button.

**Lab C, "Same taps, three scores" (after section 5).** Question: which mistake does which score notice? Controls: kind of answer (exact, double, half, between, one missing, faster click), shift (−120 to 120 ms), tolerance (30, 70, 120 ms). Shows matched pairs and three scores. Null case: exact with zero shift gives 1 in all. Unlike the practice, uses a 0.6 s beat.

Sweep before release: every combination in all labs, keyboard use, 390 px at 32 px font, audio missing/throwing/suspended.

## 10. Programmes (7) and practice (7)

| File | Teaches | Data | Expected |
| --- | --- | --- | --- |
| `make_music.py` | writes pieces, true beats and chords | generated | seconds |
| `onset_tempo.py` | onset curve and lag table from scratch | hand table, one piece | seconds |
| `beat_path.py` | recursion, walk back, rigid grid | trace C, one piece | seconds |
| `chroma_chords.py` | folding, tuning, templates, switch cost | traces D–F, one piece | seconds |
| `scores.py` | beat and chord scores; refuses empty, unsorted, NaN input clearly | table G | seconds |
| `with_librosa.py` | same steps by library, settings matched one at a time, remaining differences listed | one piece | about 1 min |
| `shelves.py` | random against artist split, three conditions | generated worlds | about 10 min; `--quick` for 2 worlds, labelled as too few |

The full run scripts and saved answers ship beside them. mir_eval and Beat This! usage is shown as short code labelled "not run here".

Practice setups (answers only in the disclosures, not in labs, outputs or alt text):
1. A new 2-band, 5-frame table: compute the onset curve; say what a fading note did.
2. An onset pattern and frame rate: list tempos that fit, and convert lags to beats per minute.
3. A 9-frame best path at `P = 3`: fill `Best` and `From`; find the weight at which the path changes.
4. Three keys and one overtone each: fold, compare with two given templates, name the ambiguity.
5. Repair a scorer that credits one true beat to two taps. Several valid repairs, all shown.
6. A song table with artist, album, version and label: design the split and name what it still cannot detect.
7. Project: 30 seconds of your own playing, tapping or an openly licensed recording. Tap it twice yourself, compare your two sets of taps, then the tracker. A route by waveform and by counting frames in a video is given for readers who do not hear.

## 11. Claim ledger (sources opened 23–24 December 2026)

| Claim | Source and part read |
| --- | --- |
| Best-path beat tracking, cost and recursion, search from half to twice the period; preference near 120; best agreement 58.8%; where the system's tempo matched the annotator's (43% of cases) 86.6%; poor fit for large tempo changes | Ellis 2007, J. New Music Research 36(1), §§2–4 |
| All 20 released excerpts gave two groups of tapping speeds, a factor 2 or 3 apart | Ellis 2007, same |
| Peaks repeat at multiples of a lag; templates, HMM smoothing, tuning, waltz example where the method fails at bar level | Müller, FMP notebooks C3S1, C5S2, C5S3, C6S1–S3 |
| ±70 ms, 17.5%, other levels, first five seconds dropped; duration-weighted chord overlap; MIT licence | mir_eval documentation and `beat.py`; version 0.8.2, 25 Feb 2025 (PyPI) |
| Four experts on 50 songs: average agreement 76% on root notes, 73% major/minor, 54% on the most detailed names; best systems pass this level, a sign of fitting one annotator's habits | Koops et al. 2019, J. New Music Research 48(3), abstract and §7 |
| Human references for chords can both be right | Humphrey & Bello, ISMIR 2015, abstract and §4.4 |
| Students matched record-company labels 72% of the time from 0.3 s; another study found 76% agreement between listeners at 30 s, with "Other" as one of six labels | McKay & Fujinaga, ISMIR 2006 §3, **reporting two earlier studies not opened** |
| Artist filter: 75.7% → 58.5% (one model per song), 69.0% → 61.2% (one per genre); the methods' order was significant before, not after | Flexer, ISMIR 2007, Tables 2–3 |
| GTZAN: 1,000 half-minute excerpts, 10 labels, used in 100 of 467 surveyed works; 50 exact repetitions, 21 repeated recordings, 13 versions; 100 blues excerpts from 9 artists; more than a third of reggae by one artist; correcting for artists lowered all five systems by 7–25 points and changed their order | Sturm 2013, arXiv 1306.1461v2 |
| FMA: 106,574 tracks, 16,341 artists, 161 genres, chosen by the artists; artist-disjoint split | arXiv 1612.01840v3 and README |
| MTG-Jamendo: over 55,000 tracks, 195 tags, tags by uploaders; code Apache 2.0, metadata CC BY-NC-SA 4.0, audio by per-track CC licence | repository README |
| Turkish, Cretan and Carnatic corpora (82, 42, 118 excerpts); adapting the model to a style improved tracking in 7/8 and 9/8 | Holzapfel et al., ISMIR 2014, abstract, §3. The authors' page reports errata: **quote no figures** |
| 5.7% of hours in surveyed music data sets come from non-Western genres. The survey concerns sets used for *generation* | Mehta et al. 2025, arXiv 2502.07328v3 |
| Beat This!: GTZAN beat F 89.1, downbeat 78.3; "beat tracking is not a solved problem"; code and weights MIT, some training recordings fully copyrighted | arXiv 2407.21658, README |
| On the hard SMC set, 21% of tracks are slower than the common tracker's lower limit of 55 per minute, which forces double tempo | arXiv 2605.12287 (May 2026) |
| Downbeat score (correct run) of Beat This! falls from 78.9 on pure 4/4 to 54.4 on other steady metres and 36.4 on changing ones; 4/4 is 75.7% of the pieces | arXiv 2610.14817 (October 2026), Table 3 |
| Online tracker, GTZAN beat F 86.7 | arXiv 2611.34277 (November 2026) |
| Chord model by segments; too many short segments still a known problem | arXiv 2604.24386 (April 2026) |
| madmom: code BSD-style, models CC BY-NC-SA 4.0; last release 0.16.1, Nov 2018 (PyPI) | LICENSE, PyPI |
| Essentia: library AGPLv3, MTG models CC BY-NC-SA 4.0 | essentia.upf.edu/models.html (first part of the page) and the GitHub README |
| EU: text and data mining allowed for research bodies with lawful access (Art. 3); for others unless rights are expressly reserved (Art. 4(3)) | Directive 2019/790, WIPO Lex text |
| The Recording Academy renamed "World Music" to "Global Music" in November 2020 to leave behind colonial associations. The article quotes one critic from a Guardian column of July 2019, before the renaming; not used on the page | grammy.com article, 10 November 2020 |

Wording limits: legal lines are "one region's rule, not advice"; national law differs. "Licence of the code", "licence of the weights" and "permission for the recordings" are three separate questions. GTZAN's terms: MARBLE (arXiv 2306.10548) reports no commercial licence.

## 12. Misconceptions and where they are met

| Belief | Met in |
| --- | --- |
| A beat is wherever something loud happens | 4: silent frame 8 is a beat |
| Double tempo is simply an error | 3, 5 |
| A high F means steady tapping | 5: one missing beat; 80 ms row |
| Chroma shows the notes that were played | 6: one C lights up G and E |
| Shared notes make confused chords equally wrong in use | 7: score gives no partial credit; mention scores that do |
| More steadying is always better | 8: the real change is erased |
| A high genre score proves the model learned the genre | 9 |
| Genre is in the sound | 9: labels come from people, shops, uploaders |
| Free tempo or another tuning is "wrong" music | 10: the method's assumption is what fails |
| Open code means the music was free to use | 11 |

## 13. Limits

- All own numbers are from tidy generated pieces. The best-path tracker scores far above its published level on real music for that reason; the page puts the published 58.8% beside it (a different score, and said so).
- No sound has been listened to by anyone. No claim about how anything sounds.
- mir_eval, madmom, Essentia and Beat This! were not run.
- Another tuning system cannot be judged from a 40-cent shift: that is the same scale moved. Section 10 says folding to 12 equal steps has no place for in-between pitches, and shows it with one 24-step example by hand, without naming a tradition's music as generated here.
- Music traditions are named only through the sources that studied them. Offensive label history is one sourced example, without repeating slurs.

## 14. Questions for the reviewer

1. Is the word "shelf" helpful for generated genres, or does it add a term?
2. Three labs with Lab C after section 5: keep, or replace by a table and a drawing?
3. Is `w` for the steadiness weight free in the module? `P` for the beat period?
4. Should section 11 merge with 10 to shorten the page?

## 15. How each required change was resolved (24 December 2026)

Where this section and an earlier one differ, this section holds.

| Change | Resolution |
| --- | --- |
| 1 Rigid grid | `rigid_grid` in `beat_path.py` gets the same estimated tempo, a period searched in steps of 0.02 frames and every start. How far it may search (1, 2 or 4%) is chosen on the validation pieces. Ends are trimmed for grid and click. Steady and moving tempo are both main comparisons |
| 2 Built in or found | Section 1 and `data-provenance.md` name what is built in. The tempo results come by thirds with right, half, double and other apart. The click uses its best start, chosen with the true beats. The five-beat set is replaced by beats of 2, 2 and 3 pulses. Ellis's 58.8% stands beside our numbers as a different score |
| 3 Chords | Tests with chords of 4, 2 and 1 beats, one switch cost chosen on separate 4-beat pieces. Section 6 lists what folding throws away, the lowest note included; the lab has a button for it |
| 4 Artist split | Two whole artists per genre in every fold. Both controls kept, chance drawn as a line. Worlds are resampled. The swap of sounds was dropped before scoring, because the controls answer it. Six-song trace: section 8 and `genre_split.py`. Two coordinates of the six songs were changed so that the held-out score is 2 of 6 and not an exaggerated 0 of 6 |
| 5 Sections | Nine, then practice. Each assumption stands where it is made, with music that follows its own rules. Table at the start of section 9 only collects them |
| 6 Sources | Holzapfel is out, corpus sizes included. McKay & Fujinaga: one figure (76%), "report a study", and that we did not read the study. Koops as asked, averaged over pairs. 5.7% as a share of hours, for sets used to train generators, regions without East Asia. MTG-Jamendo's terms added. 2610.14817 carries the metre point. madmom's version rests on PyPI, no date is printed |
| 7 Additions | Drawing and paragraphs on trained systems open section 9; metre, bar and downbeat are defined there, at first use |
| 8 No instrument | Pitch numbers beside names, keyboard drawing at first use, own sentence for octave, root, chord. "Key" is used only for piano keys; the six chords are "six common ones". "Melody" appears for the song's higher notes. Practice 4 uses numbers |
| 9 No hearing | Opening and definition of a beat as asked. Marker in Lab A; with reduced motion it only steps. Practice 7 starts with the drawing of the waveform |
| 10 Labels | Sources of labels, several per song, "other", and one sourced renaming |

Decisions table: "shelf" dropped, Lab C cut, `P_beat`, `w` kept.

**Changed while building**

- The lesson's song is seed 23, the first seed from 1 whose key is C.
- The comparison with librosa first showed only 19 of 34 beats on the same frame with the same curve and tempo. The cause was read in
  the installed source: librosa divides by the standard deviation and blurs the curve first, and picks the last beat by another rule.
  With the same blur 31 of 34 agree. The page prints both counts.
- FMA, GTZAN and other terms are as opened on 23 and 24 December 2026.

## 16. Results used on the page

One run each, seeds and settings of `experiment-plan.md`. Every answer is in `runs/`; complete outputs are `run_beats.py.stdout.txt`,
`run_chords.py.stdout.txt` and `genre_split.py.stdout.txt`. The averages, intervals and counts on the page were recomputed from the saved answers.

- **Beats (first scoring, replaced by section 17).** Chosen: w = 5 (the smallest value tried, said on the page), grid period within 4% (the largest tried). Path minus grid: steady −0.006
  [−0.008, −0.005], ahead/level/behind 0/61/39; moving +0.396 [+0.373, +0.418], 80/0/0; uneven +0.333 [+0.277, +0.387], 34/2/4.
- **An unevenness in our own setup, found after scoring.** The grid and the click are cut to the sounding stretch, the path is not. In all 39 steady pieces where the
  grid is ahead, the path has one or two beats more, late in 38 of them. The page says so. The run was not repeated.
- **Tempo.** Right on 69 of 100 steady pieces with the preference and 43 without; on slow ones 3 against 20 of 28.
- **Chords.** Chosen: switch cost 0.8. 4 beats +0.238, 60/0/0; 2 beats +0.063 [+0.015, +0.108], 22/1/7; 1 beat −0.098 [−0.135, −0.066], 4/0/26.
  Correcting 40 cents: +0.053 [+0.016, +0.095], ahead 13, behind 11.
- **Genres.** Song split minus artist split: own sound +0.210 [+0.176, +0.246], 20 of 20 worlds; no own sound +0.010 [−0.009, +0.028], 12 ahead, 6 behind; meaningless
  genres +0.213 [+0.183, +0.245]; the last one under the artist split 0.340, chance 0.333. Tempo alone beats all 81 numbers for unmet artists in 17 of 20 worlds.

**Changed after the runs, without effect on them:** the demonstrations on the lesson's song in `beat_path.py` and `chroma_chords.py` now use the chosen values (w = 5, cost 0.8);
the running times in two docstrings. Input checks were added to `onset_tempo.py` and `beat_path.py` before the runs started.

## 17. Beats scored again with equal cuts (24 December 2026)

After the first scoring and its closure review, `run_beats.py` cuts the path with the same rule as grid and click, in the validation too. Music, seeds, settings to try,
grid, click and estimated periods are the same (220 of 220 pieces, compared in the saved answers). Validation chose the same values: w = 5 (0.862), grid 4% (0.661).
The first answers and output are kept as `runs/beats-first-scoring.json` and `.stdout.txt`; the page uses `runs/beats.json`.

| Pieces | Path | Grid | Path minus grid | Ahead / level / behind |
| --- | --- | --- | --- | --- |
| steady, 100 | 0.8957 | 0.8967 | −0.0009 [−0.0018, −0.0003] | 0 / 94 / 6 |
| moving, 80 | 0.8008 | 0.3997 | +0.401 [+0.378, +0.423] | 80 / 0 / 0 |
| uneven, 40 | 0.8105 | 0.4736 | +0.337 [+0.282, +0.390] | 34 / 6 / 0 |

These agree with the reviewer's own figures except the grid on moving pieces, 0.3997 against 0.3992. The saved times are rounded to 0.1 ms, and a mark at the very edge of the 70 ms
window can fall on either side; that is the likely cause and was not traced further. The ends of the intervals differ by 0.001 because of the random draws.
On steady pieces with the right tempo (69) both reach 1.000. The six pieces where the path is behind are the six whose tempo was halved: one or two marks too many.
Uneven beats: the path finds 92% of the true beats, sets 1.31 marks per true beat, and 70% of all its marks together are on a beat (75% is the average over the pieces).

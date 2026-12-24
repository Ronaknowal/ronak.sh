# Speech Emotion Recognition & Paralinguistics: design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The central idea is right and carefully worded, the hand traces are right, and the law is accurate and dated. Four things must change: Sam's hearing must not explain the generated loud voice, the page must say what the generator decides, one practice task has two answers, and the short route must contain Sam's own result.

**Opened by the reviewer:** the design; the pilot scripts; AI Act Articles 5, 50 and 113 on the Commission's service desk and its policy page (updated 27 November 2026), through a page-reading tool; the author's text copies of the Commission Guidelines (paragraphs 249, 254, 266), Narain and others, and Barrett and others (passages only); Coppock and others 2212.08570, first 100,000 of 120,119 characters, through the tool; two papers on loudness and hearing loss, through the tool; the published Data Annotation, Evaluation Metrics and Audio Sampling sources, searched.

**Run by the reviewer** (`<scratchpad>/nlpcv-rev/ser/`): all traces and practice values; the author's pilot scored again with a plain rule; three habit sizes on 24 new generated speakers. Each run took under a minute.

## Decisions

| Question | Decision |
|---|---|
| 1. A loud voice for a hard-of-hearing caller | **No.** Sam keeps the loud voice, without a health reason (change 1) |
| 2. Fleiss' kappa | Keep as a short deeper block: no published lesson computes agreement for more than two raters, and papers quote it. Main route: pairwise agreement only |
| 3. Speaker row without an effect | Report it whatever it shows. It is planned, so it stays |
| 4. Sections | **Nine** (change 6) |
| 5. Terms | Settled in nlpcv-terms.md, "Voice beyond the words" |

## Recomputed

| Item | Result |
|---|---|
| Votes | 10, 4, 4, 6, 10, 2; mean 0.60; chance 0.473; kappa 0.24: right |
| Pitch by the shifted copy | lag 4: 51 over 12 = 4.25; lag 8: 40 over 8 = 5.00: right. The sum picks 200 Hz, the mean 100 Hz |
| Distance | 12.0 dB; 4.0 dB weaker: right |
| Semitones | +7.0, −5.0; practice +3.0: right |
| Class counts, rare flags | 0.85 and 0.65; 16 of 114 = 14%: right |
| Practice 2, 4, 6 | 0.525; 2.0 dB; 0.717 and 0.50: right |
| **Practice 3** | sum: lag 3 (84). **Mean: lags 3 and 6 tie at 14.0** (change 5) |

**Splits, author's two pilot worlds, my own allocations (3 each), five nearest clips.** Recall averaged over the two classes, with the range over the six:

| World | Rule that sees only the group's name, random clips | Random clips | Split on the true cause |
|---|---|---|---|
| nothing | – | 0.82 | – |
| speaker | 0.90 | 0.84 (0.81–0.88) | 0.77 (0.71–0.80) |
| sentence | **0.91** | 0.89 (0.87–0.92) | 0.75 (0.61–0.80) |
| room | 0.90 | 0.84 (0.76–0.89) | 0.69 (0.59–0.80) |

The order of the pilot holds. The size moves a lot between allocations: the design's 0.71 for new sentences became 0.75 here.

**A habitually loud voice.** 8 new speakers per size, 64 usual and 64 raised calls:

| Habit | Absolute: false flags | Own baseline: false flags | Own baseline, but recorded while raised: raised calls caught |
|---|---|---|---|
| 0 dB | 9 of 64 | 0 of 64 | **0 of 64** |
| 3 dB | 37 of 64 | 0 of 64 | **0 of 64** |
| 6 dB | 56 of 64 | 1 of 64 | **0 of 64** |

With a usual baseline all 64 raised calls were caught. With a raised baseline none was.

## REQUIRED

1. **Take the hearing loss out of the cause.** The only source is a blog, and studies do not support a clearly louder voice:
   - Hengen and others 2025 (Trends in Hearing 29, PMC11873921): men with hearing loss spoke at about 60 dB against 57 dB for controls; for women the difference was not significant.
   - A 2025 review (Di Stadio and others, J. Clin. Med. 14:1428): the only comparison with a control group that the tool found in its table goes the other way, 79 against 84 dB (Lee 2012).
   - The generated habit is 6 dB. Tying it to hearing loss would invent a fact about people.

   New line for Sam: **"I have always had a loud voice. I'm not angry."** No reason, group, age, gender or accent. This also fits "own usual voice", which a noisy line would not: noise changes today's call, not Sam's habit. Name the noisy line once as another cause that a stored baseline does not repair.
   Hearing loss may appear once, near the end, as evidence and not as an example: "Loudness does not tell you whether someone hears well. One study measured about 3 dB more in men and no clear difference in women; another found quieter speech." The author must open both papers first. Otherwise leave it out. Drop the blog.

2. **Keep the person and the generated sound apart.** Sam is a drawing and a sentence. The sounds are "generated voice 7, setting usual". Never "Sam's voice" or "Sam's call" on a player, plot or table. The six vote rows are invented and must say so, and must not be attached to any generated sound.

3. **Say what is built in, beside the split table and the group table.**
   - By construction: the label goes with the sentence 90% of the time, so a rule that knows only the sentence already scores about 0.90 on random clips. Print that rule as a row. Print the majority rule, the level-only rule and the length-only rule too.
   - By construction: a louder habit nearly equal to the raised setting causes false flags. The number of false flags says nothing about real callers.
   - Finding, about this method on these sounds: the model reaches about the same score from the sound alone, and the split on the true cause shows the drop.
   - Real evidence stands beside it, with its limits: Atmaja & Sasou's 89.40 against 62.35.
   - Allowed: "In our made-up world…". Not allowed: "models learn sentences", or any size carried over to real systems.

4. **The own baseline is not a cure.** My three sizes show that the absolute method is poor for a louder habit (37 of 64 already at 3 dB), while the own baseline stays near zero because the generator makes a person's habit constant. So the three sizes do **not** show where the advantage ends. What ends it is a bad baseline: recorded during a raised call, it missed all 64. Show that row. Say what a baseline needs: a known caller, stored voice data with a legal ground, several earlier calls, and somebody to say that those were usual. A first-time caller gives none of these.
   - Count speakers as well as calls. In the pilot, 13 of the 14 false flags in the "no habit" group came from two of its eight speakers, so 14 of 64 is not 64 separate facts. Use at least 20 speakers per size and resample speakers.

5. **Repair practice 3.** With the mean, which the lesson recommends, lags 3 and 6 tie. Add the rule "take the shortest lag when several tie", or use a list without a tie. Add one line on why a repeat at twice the period always fits: it is the octave error in the other direction. Test the lab for the same tie.

6. **Nine sections, and Sam's result on the short route.**

   | New | From |
   |---|---|
   | 1 One loud call | 1 |
   | 2 Where labels come from | 2 |
   | 3 Five listeners | 3 |
   | 4 What can be measured | 4, with 5 as a deeper block |
   | 5 High for whom? | 6 |
   | 6 The split decides the score | 7 |
   | 7 Count each class, then each person | 8 |
   | 8 Pretrained models, words, and health claims | 9 |
   | 9 What the science and the law say, and what to build | 10 + 11 |

   Break after 5. Short route: 1 to 7 and 9. The author's route leaves out old section 8, where the reader learns what happens to Sam. Fold `own_pitch.py` into `measure_clip.py`. Three labs are right.

7. **Law.** Checked at the source: Article 5(1)(f), work and education, with the medical and safety exception; Article 50(3), people must be told; Annex III systems from 2 December 2027 after the 2026 amendment (in force 27 July 2026); Guidelines paragraph 254, tracking a call centre's **customers'** anger is not prohibited by this article, tracking its **employees** is. Changes:
   - Paragraph 266 also says such customer systems count as high-risk and may break other rules. Put it in the same sentence as "not prohibited".
   - Article 50(3) also requires handling personal data under data protection law, and has an exception for uses permitted by law against crime. Add both in a few words.
   - Give the date read, "this is not legal advice", and "the Guidelines are the Commission's view and are not binding".
   - **UK regulator (ICO):** its page refused me too, and the Welsh copy returned 404. Only news pages are left. **Drop it**, with every other statement that rests on a news page.
   - Do not say that the July 2026 guidelines on Article 50 support anything: nobody has read them.

8. **Science of expression: give both sides from what was read.** Barrett and others is about **faces**. Its text says people scowl when angry more than chance would give, but not reliably or only then. Cowen and others was read in part. Each side gets one sentence in its own terms, plus: "Neither shows that a program can tell what a caller feels." Do not carry the face result over to voices. The voice claim (Laukka & Elfenbein) rests on pages that nobody could open: open it or drop it.

9. **Health.** Coppock and others is readable at arxiv.org/html/2212.08570, so it can be the main example. The author must read it in full. What I saw: 67,842 people; 0.846 with a random split, 0.619 after matching on age, gender, symptoms and recruitment channel; in a simulated general population a symptom list alone gave 0.757 against 0.733 for sound alone. The authors do not call the remaining 0.62 conclusive. Drop the depression paper unless it is read; one good example is enough. The page names no condition as audible.

10. **Real evidence for groups.** Narain and others replaces any invented group. The text confirms the claim: Odyssey and Emotion2Vec predicted "sad" more often for more atypical speech, and the Speechbrain model went the other way. Say "speech rated as less typical", give the counts (434 speakers), and add the authors' own limit: the spontaneous clips had no emotion labels, so this shows a change in predictions and not a measured error.

## Checked and sound

- Overlap: votes, Cohen's kappa and adjudication belong to Data Annotation; balanced accuracy to Evaluation Metrics; false flags by group link to the fairness lessons; clips, tagging and sound events to Audio Classification; who speaks to Speaker Diarization (planned). Pitch by autocorrelation is new: Audio Sampling does not teach it.
- No sound is called angry or sad, labs have no guessing step, and there are no real voices.
- **Reader who cannot hear:** each sound has a waveform or pitch track, numbers and a description, and no task needs listening. Add a plain line at each play button when sound is unavailable, and never write "just listen" or "as you can hear". If hearing is mentioned: "people who are hard of hearing" or "deaf people", never "suffer" or "impaired".
- Plan of new seeds, fixed measures and paired differences. Add the three plain rules of change 3 and the raised baseline of change 4 to the dated plan before the first run.
- The simulated listeners assume that the spread means something. Say so beside the result, and make no claim about real listeners.

## Not checked

- Cowen, Jürgens, Busso, Chou, Atmaja & Sasou, Baah-Mensah & Owusu, Antoniou, INTERSPEECH 2009, Boersma, Wagner and LISTEN. LISTEN's table must still be reread by the author, as the design says.
- The last 20,000 characters of Coppock and others; Lee 2012 itself; the whole of the two hearing papers.
- Annex III 1(c) and Article 3(39) at the source; Article 50 guidelines of July 2026.
- The vote simulation was read, not run again. Labs and sounds: nothing is built, and nobody has listened.

## Suggestions

- End with what Sam gets: the company measures waiting time and repeat calls, and asks "Was this call helpful?". It needs no reading of the voice.

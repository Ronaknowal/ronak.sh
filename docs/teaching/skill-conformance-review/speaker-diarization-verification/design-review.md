# Speaker Diarization & Verification: design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The scope, the order and every hand number are sound. The changes concern a phone-line example that the lesson itself argues against, one unfair step for the network, the unit of the intervals, what the generated voices give away, and two claims about sources. The lesson also becomes shorter: ten sections, three labs, four trainings.

**Opened by the reviewer:** the author's local texts of DIHARD III, NIST SRE24, EEND, x-vector, ECAPA-TDNN and Hutiri & Ding, searched and read at the quoted places. Through a page reader: both Aalto chapters (canonical treatment), the pyannote.metrics reference, the community-1 model card, EU AI Act Annex III, the Vice article, the abstract of 2310.13025. **Refused or timed out again:** the Illinois statute, the ICO guidance, the law firm's page about the lawsuit.

**Run by the reviewer** (processor, own seeds 9060 to 9081, the author's generator, saved pilot network): all hand cases with an exact interval scorer; microphone trials; identity settings removed one group at a time; 18 development and 36 test conversations with the design's grid; intervals by voice, by trial and by recording.

## Decisions

| Author's question | Answer |
|---|---|
| 1. May section 9 fold into 8? | Yes. "By recording before the mean" becomes the second half of 8. |
| 2. LDA without a lesson | Hand case: divide by the spread within speakers, with the numbers in required change 3. LDA is the program and is described in two sentences: it also handles measurements that move together. |
| 3. Is one microphone per voice worth three trainings? | Keep the experiment, not the three trainings. LDA shows it clearly without a network. Use LDA on five sets of training voices, plus one network as a check. |
| 4. No end-to-end model trained | Accepted. The order case and the paper's two opposite results carry the point. |
| 5. Words | **tolerance**, with "papers and tools: collar" once, and in table headings copied from papers. **stretch** for one person's unbroken speech, since "turn" belongs to Dialogue Systems. "Piece" stays for the fixed 1.5 s cut. |
| 6. The "13 times" finding | Print the table's rows with their speaker counts, not the single largest one. See required change 8. |
| 7. The lawsuit | Leave it out. It is an allegation, I could not open the page, and no lesson point needs it. |

## Recomputed

| Item | Result |
|---|---|
| Pooling, margin, best order, 7 classes | agree: 1.63, 1.41; 0.986 and 0.943, losses 0.014 and 0.058; 1.163 and 0.166 |
| Fifteen trials, 1,000 calls, searches | agree. Note that 0.60 beats 0.50 on the same scores: same false rejects, fewer false accepts. Use this against "equal error is the best place to stand" |
| Tree | joins at 0.20, 0.25, 0.35, 0.767: agree |
| DER | 21.1, 17.6, 14.3%: agree. With tolerance 0.25 s the overlap rule changes nothing further |
| JER | 26.7, 28.6, mean 27.6%; quiet member 0, 10, 100, mean 36.7%: agree with DIHARD's definition |
| One voice for everything / nothing | DER 50% and 100%: agree |
| Practice 2, 3, 4, 7 | agree (735 refused; 15 or 0 let in; 0.28, 0.545, 0.70; 42.9% and 56.7%; 18%) |

**What the generated voices give away** (30 new voices, 6 clips each, pilot network and LDA, equal error rate):

| Settings that differ between voices | LDA | Network |
|---|---|---|
| all | 10.9% | 3.4% |
| all but hiss place and fixed fourth resonance | 13.6% | 7.8% |
| throat and pitch only | 14.0% | 9.3% |
| all but throat | 29.6% | 13.3% |
| pitch only | 41.2% | 40.0% |
| none | 48.0% | 49.1% |

"None" sits at chance, so nothing leaks from the way clips are made. But hiss place and the fourth resonance are fixed for each voice for ever, and without them the network makes more than twice as many errors (3.4% against 7.8%). It was trained with them, so part of that loss is the change itself.

**Microphones** (40 new voices, 8 microphones, equal error rate):

| Vector | Random trials | Hard: other microphone against same microphone | Careless |
|---|---|---|---|
| plain mean and spread | 44.1% | 62.7% | 22.3% |
| LDA, 100 voices, varied microphones | 11.5% | 15.9% | 7.4% |
| LDA, 100 voices, one microphone each | 34.1% | **57.3%** | **5.6%** |
| network, varied microphones | 4.2% | 5.4% | 2.5% |
| LDA on spreads only (each band's mean removed) | 21.4% | 36.0% | 11.2% |

**Conversations** (cut chosen on 18 development recordings, 36 new test recordings, true speech times, one network seed, overlap 8% of speech):

| Vector | Cut | DER, count unknown | Neighbouring cuts | DER, count given |
|---|---|---|---|---|
| LDA | 0.70 | 21.7% | 23.1 / 22.8 | 18.7% |
| network, as designed | 0.30 | 16.9% | 22.7 / 16.4 | 12.6% |
| network, average training vector subtracted | 0.65 | 15.0% | 15.6 / 14.4 | 12.5% |

Differences in points, count unknown, recordings resampled within 2, 3 and 4 voices: network minus LDA -4.6 (95% -8.6 to -1.1); centred network minus LDA -6.8 (-10.4 to -3.2); centred minus plain network -1.9 (-3.6 to -0.6).

## REQUIRED

1. **Do not present the two methods as changing places.** That came from the pilot's grid. With the design's grid the network led in both conditions. The grid from 0.05 to 1.20 is wide enough. Its step is too coarse for the network's steep part, where one step cost 6 points: use 0.025. Remove "LDA equals or beats the network" as the expected story; keep it only as a possible outcome.
2. **Give the network the same preparation as LDA.** LDA subtracts the average of the training data; the network's vectors are compared raw. Subtract the mean training vector before the cosine. The x-vector paper also centres its vectors. This moves the best cut to 0.65 and makes it less delicate. State that LDA had 12 settings tried and the network one.
3. **Use these numbers in section 3.** Two measurements, clips A (1, 2) and (2, 8), B (4, 3) and (5, 9), C (7, 1) and (8, 7). Voice means (1.5, 5), (4.5, 6), (7.5, 4). Spread within voices 0.5 and 3; spread of the voice means 2.45 and 0.82. Raw distances: the first A clip is 6.08 from its own partner and 3.16 from a clip of B. All six clips have a nearest neighbour of another voice. Divide each measurement by its within spread: 2.83 against 6.01, and all six are right.
4. **Say what the voices are made of, beside the numbers.** Print the table "what the generated voices give away" (new run, final seeds) or remove hiss place and the fourth resonance as identity settings. Every results table carries: "Generated voices with fixed settings; these rates say nothing about real people." The words "voices", "microphone" and "speaker" in a results sentence need "generated" at first use in each section. Keep all planned giveaway rows.
5. **Reduce the microphone experiment.** Five LDA fits on five sets of training voices, and one network. Four network trainings in all: three seeds with varied microphones, one with one microphone per voice. Do not run a paired interval on a single network. The strong result to show is that careless trials look best (5.6%) exactly where hard trials are worse than guessing (57%).
6. **Add the standard remedy.** Subtracting each band's mean over time cancels a fixed microphone. The Aalto chapter names it, and published systems do it. Add one row with it for LDA and for the plain vector, and say what it costs: the mean also carries the voice. Without this row the page would suggest that varied training data is the only remedy.
7. **Resample voices, not trials.** 25,200 trials come from 60 voices. For each draw, pick 60 voices with replacement; a voice drawn w times gives its same-voice trials weight w, and a trial between voices i and j gets weight w_i times w_j. Leave out pairs of a voice with its own copy. In my check the interval was 2.9 to 5.3% by voices and 3.6 to 4.8% by trials, so counting trials makes it about half as wide. For diarization, resample recordings within each number of voices and recompute total error over total speaker time. 36 recordings can show a difference of about 4 points or more, not one of 1 or 2: say so. State that neither interval covers new training voices or the choice of threshold.
8. **Correct the Hutiri & Ding claim.** The figures are in Table 5, not 4, and are ratios to the overall rate: false accepts 13.0 times and false rejects 1.25 times for the subgroup labelled Indian female, 11 speakers. The same table gives UK female, 88 speakers, 7.9 times the false accepts with 0.62 times the false rejects. Print both rows with their counts. The second is the firmer evidence. The test pairs share gender and nationality, the labels come from Wikipedia. The caption does not name which of the two open models it describes: find that before print.
9. **Change the role of the phone line.** Section 11 argues against voice as a gate, yet the running example has an association doing exactly that. Keep the meeting minutes as the main example. Let the phone line be a proposal that somebody makes to the association; the lesson works out its mistakes and ends with the recommendation not to use a voice alone. The numbers stay as they are.
10. **Repair the short route.** The ladder says that 7 needs 6 and that 8 leads to 10. Put on it the first page of 6 (the microphone trap) and the first page of 10 (one label must miss one of two voices). With 9 folded into 8 the route is 1 to 5, 6 first part, 7, 8, 9 first part, 10.
11. **Hand tests for the scorer.** `der.py` must pass these before any score is printed:

| Case | Expected DER |
|---|---|
| names exchanged: truth A 0-4, B 4-8; output B 0-4, A 4-8 | 0% |
| greedy matching fails: truth A 0-4, B 4-13; output 1 at 0-9, 2 at 9-13 | 38.5% (greedy gives 61.5%) |
| a second output voice over a single speaker: A 0-4; 1 at 0-4, 2 at 1-3 | 50%, all false |
| touching stretches: A 0-2, A 2-4, B 5-6; 1 at 0-4, 2 at 5-6 | 0% |
| three voices, two outputs: A 0-2, B 1-4, C 3-6; 1 at 0-2, 2 at 2-6 | 37.5% (missed 2, confused 1, of 8) |
| the ten-second case under its three rules | 21.1, 17.6, 14.3% |
| no output; empty truth | 100%; refused in words |

   Matching is made once for each recording, never over the whole set. State whether the matching is made before or after the tolerance is cut out.
12. **pyannote's collar.** The reference page says only "duration of collars removed around boundaries" for DER; the half-before, half-after wording stands with other metrics. Quote the exact place that supports "0.5 means 0.25 s on each side", or write it as our reading.
13. **Law and cases.**
    - Nothing rests on the Illinois law or the ICO. Drop both names; the GDPR article and the AI Act entry carry the section.
    - Annex III is confirmed: systems whose sole purpose is to confirm a claimed identity are excluded from that point. Give the reading date and no date of application unless it is read.
    - The bank case: the journalist copied their own voice and also needed a date of birth, and several tries failed first. The bank called the voice check optional and said it knew of no such fraud against customers. Print these limits.
    - The community-1 card asks users to log in and share contact details before download. Add this to the tools table.

## Size

Ten sections, ten drawings, three labs, eight programmes, seven practices. Remove drawing 5's second half (names cut off) by joining it to drawing 3, or drop drawing 8 if the lab already shows errors by voice. Merge practices 5 and 6 into one diagnosis with two reports. Keep all three labs: each answers a different question.

## Overlap

- *Source Separation* teaches the best output order for waves; here it is used on yes/no labels, which is a new case. Keep it short and link.
- *Evaluation Metrics* owns thresholds and costs; trials, enrolment and the count of voices are new here.
- *K-Means & Hierarchical Clustering* owns the tree; the cut as a count of people is new here.
- *Speech Emotion* shares the rule that calls of one speaker are not independent: use the same words.
- *Voice Cloning* will need speaker vector, enrolment and "a copy can pass the check". *Speech Recognition* will need stretch, voice label and DER. All are in the shared terms.
- LDA as a missing lesson: agreed as a gap to note, not a blocker.

## Checked and sound

- Both canonical chapters are covered. Their claim that i-vectors are the state of the art is out of date and must not be copied.
- NIST costs and priors, DIHARD's scoring rule, EEND's four pairs of figures and the community-1 table agree with the sources. For the EEND phone-call result add the paper's own explanation: 5.8% overlap in training against 11.8% in the test.
- x-vector: 9.40 to 6.00 and 8.00 to 5.86 appear in the column order of the extract. I could not read the printed table either; the builder must.
- The final generator lets a voice continue, which removes the pilot's giveaway. Consent stands in sections 1, 5, 6 and the last one.

## Not checked

- The Vice article beyond the reader's summary, 2509.26177, ASVspoof 5, Sortformer, VBx, the VoxCeleb notice, Art. 3 of the AI Act and the GDPR pages.
- Network seeds other than the pilot's, the energy speech detector, clip lengths, the second-voice limit, and any listening.
- My conversations have 8% overlap, not the planned 12%. All my runs use pilot weights and are not results for the page.
